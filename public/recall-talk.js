import { createRecallFlow, RECALL_COPY } from './recall.js';

export function initRecallDemo({ getLanguage, getPhoto, getInputCopy = () => ({}), prepare, setReply, play, document: doc = document, clock }) {
  const flow = createRecallFlow({ clock });
  const $ = id => doc.getElementById(id);
  const copy = () => RECALL_COPY[getLanguage()];
  let completed = false;

  function render() {
    const text = copy();
    $('recall-heading').textContent = text.heading;
    $('recall-privacy').textContent = text.privacy;
    $('recall-progress').textContent = flow.active ? text.progress(flow.step) : completed ? text.discarded : '';
    $('recall-note').textContent = flow.active ? [flow.question.note, text.inputHint].filter(Boolean).join(' ') : '';
    $('recall-demo').textContent = text.tryDemo;
    $('recall-demo').classList.toggle('hidden', flow.active);
    $('recall-skip').textContent = text.skip;
    $('recall-skip').classList.toggle('hidden', !flow.active);
    $('recall-dashboard').textContent = text.dashboard;
    $('ask-photo-button').disabled = flow.active;
    const inputCopy = getInputCopy();
    $('message-input-label').textContent = flow.active ? flow.question.text : (inputCopy.prompt || '');
    $('message-input').placeholder = flow.active ? text.answerPlaceholder : (inputCopy.placeholder || '');
  }

  function showQuestion() {
    render();
    const text = flow.question.text;
    setReply(text);
    // Start timing after question speech finishes (or its visual fallback is ready).
    play(text, () => flow.markReady());
  }

  function start() {
    prepare();
    completed = false;
    flow.start(getLanguage(), getPhoto());
    showQuestion();
    $('reply-text')?.scrollIntoView?.({ block: 'center', behavior: 'auto' });
  }

  function finish() {
    prepare();
    flow.clear();
    completed = true;
    render();
    setReply(copy().done);
    play(copy().done);
  }

  $('recall-demo').addEventListener('click', () => start());
  $('recall-skip').addEventListener('click', finish);
  render();
  return {
    get active() { return flow.active; },
    afterChat: start,
    answer(raw) {
      if (!flow.active) return false;
      prepare();
      const result = flow.submit(raw);
      if (!result) return true;
      // Indicators are demo-only and discarded here, never sent to the server or Family page.
      if (result.complete) finish();
      else showQuestion();
      return true;
    },
    markReady: () => flow.markReady(),
    clear() { flow.clear(); completed = false; render(); },
    render,
  };
}
