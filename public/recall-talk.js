import { createRecallFlow, RECALL_COPY } from './recall.js';

export function initRecallDemo({ getLanguage, getPhoto, getInputCopy = () => ({}), canStart = () => true, prepare, setReply, play, onComplete = () => {}, onEnd = () => {}, document: doc = document, clock }) {
  const flow = createRecallFlow({ clock });
  const $ = id => doc.getElementById(id);
  const copy = () => RECALL_COPY[getLanguage()];
  let completed = false;
  let indicators = [];
  let generation = 0;
  let pendingNext = null;

  function render() {
    const text = copy();
    const visible = flow.active || Boolean(pendingNext);
    $('recall-privacy').textContent = text.shortPrivacy;
    $('recall-inline').classList.toggle('hidden', !visible);
    $('recall-progress').textContent = flow.active ? text.progress(flow.step) : completed ? text.discarded : '';
    $('recall-demo').textContent = text.tryDemo;
    $('recall-demo').classList.toggle('hidden', visible || !canStart());
    $('recall-skip').textContent = text.skip;
    $('recall-skip').classList.toggle('hidden', !flow.active);
    $('recall-dashboard').textContent = text.dashboard;
    $('ask-photo-button').disabled = visible;
    const inputCopy = getInputCopy();
    $('message-input-label').textContent = flow.active ? flow.question.text : (inputCopy.prompt || '');
    $('message-input').placeholder = flow.active ? text.answerPlaceholder : (inputCopy.placeholder || '');
  }

  function sayThen(text, next) {
    const token = generation;
    pendingNext = () => {
      if (token !== generation || !pendingNext) return;
      pendingNext = null;
      render();
      next();
    };
    const ready = pendingNext;
    render();
    setReply(text);
    play(text, ready);
  }

  function showQuestion() {
    render();
    const text = flow.question.text;
    const token = generation;
    setReply(text);
    // Start timing after question speech finishes (or its visual fallback is ready).
    play(text, () => { if (token === generation) flow.markReady(); });
  }

  function start() {
    if (!canStart()) return;
    generation++;
    pendingNext = null;
    prepare();
    completed = false;
    indicators = [];
    flow.start(getLanguage(), getPhoto());
    if (getLanguage() === 'ml') { render(); sayThen(copy().intro, showQuestion); }
    else showQuestion();
    $('reply-text')?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
  }

  function finish(skipped = false) {
    generation++;
    pendingNext = null;
    prepare();
    flow.clear();
    indicators = [];
    completed = true;
    render();
    const text = skipped && getLanguage() === 'ml' ? copy().skipped : copy().done;
    setReply(text);
    const token = generation;
    play(text, () => { if (!skipped && token === generation) onEnd(); });
  }

  $('recall-demo').addEventListener('click', () => start());
  $('recall-skip').addEventListener('click', () => finish(true));
  render();
  return {
    get active() { return flow.active || Boolean(pendingNext); },
    afterChat: start,
    answer(raw) {
      if (!flow.active && !pendingNext) return false;
      if (pendingNext) {
        pendingNext();
        if (!flow.active) { prepare(); return true; }
      }
      generation++;
      prepare();
      const result = flow.submit(raw);
      if (!result) return true;
      // No raw answer is in this record. Send only after a whole check completes.
      indicators.push(result.indicator);
      if (result.complete) onComplete(indicators.map(item => ({ ...item })));
      render();
      const next = () => {
        if (result.complete) {
          finish();
        } else showQuestion();
      };
      if (getLanguage() === 'ml') sayThen(copy().thanks, next);
      else next();
      return true;
    },
    markReady() { if (pendingNext) pendingNext(); flow.markReady(); },
    noSpeech() { if (getLanguage() === 'ml' && flow.active) { setReply(copy().noSpeech); render(); } },
    clear() { generation++; pendingNext = null; flow.clear(); indicators = []; completed = false; render(); },
    render,
  };
}
