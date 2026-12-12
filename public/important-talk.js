import { IMPORTANT_COPY, IMPORTANT_FACTS_KEY, IMPORTANT_PROGRESS_KEY, IMPORTANT_GAPS, IMPORTANT_DEMO_GAPS,
  IMPORTANT_SAMPLE, readImportantFacts, importantDay, importantQuestion, consumeImportantDemo } from './important-things.js';

// No raw answer or correctness value is retained, even temporarily between prompts.
export function readImportantProgress(storage, day) {
  try {
    const value = JSON.parse(storage?.getItem(IMPORTANT_PROGRESS_KEY) || 'null');
    if (!value || value.day !== day || Object.keys(value).sort().join() !== 'day,items,stopped'
      || typeof value.stopped !== 'boolean' || !Array.isArray(value.items) || value.items.length > 3) return null;
    const seen = new Set();
    if (value.items.some(item => {
      const bad = !item || Object.keys(item).sort().join() !== 'completed,dueAt,id,taught'
        || typeof item.id !== 'string' || !/^[\w-]{1,100}$/.test(item.id) || seen.has(item.id)
        || typeof item.taught !== 'boolean' || !(item.dueAt === null || (Number.isFinite(item.dueAt) && item.dueAt >= 0))
        || !Array.isArray(item.completed) || item.completed.length > 3 || item.completed.some(flag => typeof flag !== 'boolean');
      if (!bad) seen.add(item.id);
      return bad;
    })) return null;
    return value;
  } catch { return null; }
}
export function initTalkImportantThings({ getLanguage, canStart = () => true, isCalm = () => false,
  prepare = () => {}, setReply = () => {}, play = (_text, ready) => ready?.(), onState = () => {},
  document: doc = document, window: win = window, storage = globalThis.localStorage,
  session = globalThis.sessionStorage, clock = () => new Date() } = {}) {
  const $ = id => doc.getElementById(id);
  const timestamp = () => clock().getTime();
  let lang = getLanguage() === 'en' ? 'en' : 'ml';
  let day = importantDay(clock());
  let facts = readImportantFacts(storage);
  let run = readImportantProgress(storage, day);
  let armed = Boolean(run && !run.stopped);
  let demo = consumeImportantDemo(session, timestamp());
  let demoPending = demo;
  let active = null, pendingReady = null, generation = 0, timer = null, paused = false, saveFailed = false;
  let notBefore = timestamp() + IMPORTANT_GAPS[0];
  const copy = () => IMPORTANT_COPY[lang];
  const gaps = () => demo ? IMPORTANT_DEMO_GAPS : IMPORTANT_GAPS;
  const available = () => facts.filter(fact => fact.text[lang]);
  const newItem = id => ({ id, taught: false, dueAt: null, completed: [] });
  function persist() {
    if (demo || !run) return;
    try { storage.setItem(IMPORTANT_PROGRESS_KEY, JSON.stringify(run)); saveFailed = false; }
    catch { saveFailed = true; }
  }
  function syncItems() {
    if (!run) return;
    const old = new Map(run.items.map(item => [item.id, item]));
    run.items = facts.map(fact => old.get(fact.id) || newItem(fact.id));
  }
  function render() {
    $('important-start').textContent = copy().start;
    $('important-start').classList.toggle('hidden', !available().length || isCalm() || Boolean(active));
    $('important-start').disabled = !canStart() || Boolean(run && !run.stopped && armed);
    $('important-inline').classList.toggle('hidden', !active);
    $('important-talk-heading').textContent = copy().heading;
    $('important-talk-privacy').textContent = demo ? copy().demoPrivacy : copy().shortPrivacy;
    $('important-stop').textContent = copy().stop;
    $('important-skip').textContent = copy().skip;
    $('important-unsure').textContent = copy().unsure;
    const asking = active?.kind === 'question';
    $('important-skip').classList.toggle('hidden', !asking);
    $('important-unsure').classList.toggle('hidden', !asking);
    $('important-talk-progress').textContent = asking
      ? copy().progress(available().findIndex(fact => fact.id === active.id), available().length, active.round, gaps().length)
      : copy().teaching;
    $('important-talk-status').textContent = saveFailed ? copy().saveError : '';
    $('important-talk-status').classList.toggle('hidden', !saveFailed);
    if (active) {
      $('message-input-label').textContent = asking ? active.text : copy().teaching;
      $('message-input').placeholder = copy().placeholderAnswer;
    }
  }
  function say(text, next) {
    const token = generation;
    pendingReady = () => {
      if (token !== generation || !pendingReady || paused) return;
      pendingReady = null;
      next?.();
    };
    setReply(text); render(); onState();
    play(text, pendingReady);
  }
  function release() {
    active = null; pendingReady = null; render(); onState();
  }
  function teach(item, fact) {
    generation++; prepare();
    active = { kind: 'teach', id: item.id, text: copy().teach(fact.text[lang]) };
    say(active.text, () => {
      item.taught = true; item.dueAt = timestamp() + gaps()[0]; persist(); release(); tick();
    });
  }
  function ask(item, fact) {
    generation++; prepare();
    active = { kind: 'question', id: item.id, round: item.completed.length, text: importantQuestion(fact.text[lang], lang) };
    say(active.text, () => {});
  }
  function refreshDay() {
    const next = importantDay(clock());
    if (next === day) return false;
    if (active) prepare();
    generation++; release(); day = next; demo = false; demoPending = false;
    run = null; armed = false; saveFailed = false; notBefore = timestamp() + IMPORTANT_GAPS[0];
    // Yesterday's run is not carried into a new day or overwritten as today's results.
    return true;
  }
  function tick() {
    if (paused) return;
    refreshDay();
    if (isCalm()) { if (active) interrupt(); render(); return; }
    if (active || !canStart() || doc.hidden) { render(); return; }
    if (demoPending) {
      demoPending = false; demo = true;
      if (!available().length) facts = [{ ...IMPORTANT_SAMPLE, text: { ...IMPORTANT_SAMPLE.text } }];
      run = { day, stopped: false, items: available().map(fact => newItem(fact.id)) };
      armed = true; notBefore = timestamp();
    }
    if (!armed || !run || run.stopped) { render(); return; }
    const selected = new Map(available().map(fact => [fact.id, fact]));
    const untaught = run.items.find(item => selected.has(item.id) && !item.taught);
    if (untaught) { teach(untaught, selected.get(untaught.id)); return; }
    if (timestamp() < notBefore) { render(); return; }
    const due = run.items.filter(item => selected.has(item.id) && item.completed.length < gaps().length
      && item.dueAt !== null && item.dueAt <= timestamp()).sort((a, b) => a.dueAt - b.dueAt)[0];
    if (due) ask(due, selected.get(due.id));
    else render();
  }
  function start() {
    refreshDay();
    if (paused || isCalm() || active || !canStart() || !available().length) return;
    if (!run || run.stopped) { run = { day, stopped: false, items: facts.map(fact => newItem(fact.id)) }; }
    syncItems(); armed = true; notBefore = timestamp(); persist(); tick();
  }
  function answer(raw, skipped = false) {
    if (!active) return false;
    if (refreshDay() || isCalm()) { interrupt(); return true; }
    if (active.kind !== 'question') { prepare(); pendingReady?.(); return true; }
    if (!skipped && !(typeof raw === 'string' && raw.trim())) return true;
    const item = run.items.find(item => item.id === active.id);
    const fact = available().find(fact => fact.id === active.id);
    if (!item || !fact) { interrupt(); return true; }
    generation++; pendingReady = null; prepare();
    item.completed.push(!skipped); item.dueAt = null; persist();
    active = { kind: 'feedback', id: item.id, text: copy().repeat(fact.text[lang]) };
    // Repeat kindly for every answer, including unsure. No matching, grade or raw-answer cache.
    say(active.text, () => {
      if (item.completed.length < gaps().length) item.dueAt = timestamp() + gaps()[item.completed.length];
      notBefore = timestamp() + gaps()[0]; persist(); release();
    });
    return true;
  }
  function interrupt() {
    if (!active) return;
    const item = run?.items.find(item => item.id === active.id);
    if (item?.taught && item.completed.length < gaps().length) item.dueAt = timestamp() + gaps()[0];
    generation++; pendingReady = null; prepare(); persist(); release(); notBefore = timestamp() + gaps()[0];
  }
  function stop() {
    if (!active) return;
    generation++; pendingReady = null; prepare();
    if (run) run.stopped = true;
    armed = false; demoPending = false; persist(); release();
    setReply(copy().stopped); play(copy().stopped);
  }
  $('important-start').addEventListener('click', start);
  $('important-stop').addEventListener('click', stop);
  $('important-skip').addEventListener('click', () => answer('', true));
  $('important-unsure').addEventListener('click', () => answer(copy().unsure));
  const stored = event => {
    if (event.key === IMPORTANT_FACTS_KEY || event.key === null) {
      interrupt(); facts = readImportantFacts(storage);
      if (demo) { demo = false; demoPending = false; run = readImportantProgress(storage, day); armed = Boolean(run && !run.stopped); }
      syncItems(); persist(); render();
    }
  };
  win.addEventListener('storage', stored);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) interrupt(); else { notBefore = timestamp() + gaps()[0]; tick(); } });
  render();
  return {
    get active() { return Boolean(active); },
    get acceptingAnswer() { return active?.kind === 'question'; },
    render, tick, start, answer, interrupt,
    afterRecall() { refreshDay(); if (!run?.stopped) start(); },
    markReady() { pendingReady?.(); },
    setLanguage() {
      interrupt();
      const next = getLanguage() === 'en' ? 'en' : 'ml';
      if (demo && next !== lang) { demo = false; demoPending = false; facts = readImportantFacts(storage); run = readImportantProgress(storage, day); armed = Boolean(run && !run.stopped); }
      lang = next;
      notBefore = timestamp() + IMPORTANT_GAPS[0]; render();
    },
    resume() { paused = false; if (timer === null) timer = setInterval(tick, 1000); tick(); },
    pause() {
      interrupt(); paused = true; clearInterval(timer); timer = null;
      if (demo) { facts = readImportantFacts(storage); run = readImportantProgress(storage, day); armed = Boolean(run && !run.stopped); }
      demo = false; demoPending = false; render();
    },
  };
}
