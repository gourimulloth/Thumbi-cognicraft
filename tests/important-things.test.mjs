import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { IMPORTANT_COPY, IMPORTANT_FACTS_KEY, IMPORTANT_PROGRESS_KEY, IMPORTANT_DEMO_KEY, IMPORTANT_SAMPLE,
  IMPORTANT_GAPS, IMPORTANT_DEMO_GAPS, normalizeImportantFacts, readImportantFacts, writeImportantFacts,
  importantQuestion, importantDay, requestImportantDemo, consumeImportantDemo, initFamilyImportantThings } from '../public/important-things.js';
import { initTalkImportantThings, readImportantProgress } from '../public/important-talk.js';
const at = (hour = 10, minute = 0, day = 12) => new Date(2026, 11, day, hour, minute).getTime();
function memory(entries = []) {
  const data = new Map(entries);
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
}
class Element extends EventTarget {
  constructor() { super(); this.children = []; this.textContent = ''; this.value = ''; this.classes = new Set(); this.disabled = false; this.attributes = {};
    this.classList = { toggle: (key, force) => force ? this.classes.add(key) : this.classes.delete(key) }; }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  setAttribute(key, value) { this.attributes[key] = value; }
  focus() { this.focused = true; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
}
async function dom(page = 'index.html') {
  const html = await readFile(new URL(`../public/${page}`, import.meta.url), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, new Element()]));
  const document = new EventTarget(); document.getElementById = id => elements[id]; document.createElement = () => new Element(); document.hidden = false;
  const window = new EventTarget(); window.location = { assign: value => { window.destination = value; } };
  return { elements, document, window };
}
const textOf = node => [node.textContent, ...node.children.map(textOf)].join(' ');
async function fixture({ samples = [IMPORTANT_SAMPLE], progress, demo = false, blockedStorage = false } = {}) {
  const env = await dom(); let now = at(), language = 'en', busy = false, calm = false;
  const storage = memory([[IMPORTANT_FACTS_KEY, JSON.stringify(samples)]]);
  if (progress) storage.setItem(IMPORTANT_PROGRESS_KEY, JSON.stringify(progress));
  const session = memory(); if (demo) requestImportantDemo(session, now);
  if (blockedStorage) storage.setItem = () => { throw new Error('blocked'); };
  const said = []; let reply = '', prepared = 0;
  const controller = initTalkImportantThings({ ...env, storage, session, getLanguage: () => language,
    clock: () => new Date(now), canStart: () => !busy, isCalm: () => calm,
    prepare: () => { prepared++; env.elements['message-input'].value = ''; },
    setReply: value => { reply = value; }, play: (text, ready) => said.push({ text, ready }) });
  return { ...env, storage, session, said, controller,
    get reply() { return reply; }, get prepared() { return prepared; }, get now() { return now; },
    advance(ms) { now += ms; controller.tick(); }, date(value) { now = value; controller.tick(); },
    ready(index = said.length - 1) { said[index].ready?.(); },
    busy(value) { busy = value; }, calm(value) { calm = value; controller.tick(); },
    language(value) { language = value; controller.setLanguage(); } };
}

test('fact configuration is sample-only, bounded to three, normalized and separate from other data', () => {
  const storage = memory([['thumbi-daily-routine', 'untouched']]);
  assert.deepEqual(readImportantFacts(storage), []);
  const facts = normalizeImportantFacts([null, { ...IMPORTANT_SAMPLE, sample: false },
    IMPORTANT_SAMPLE, IMPORTANT_SAMPLE, ...['two', 'three', 'four'].map(id => ({ id, sample: true, text: { en: ` ${id} ` }, answer: 'discarded' }))]);
  assert.equal(facts.length, 3); assert.deepEqual(facts.map(fact => fact.id), ['sample-arun', 'two', 'three']);
  assert.ok(facts.every(fact => fact.sample && Object.keys(fact).length === 3));
  assert.equal(facts[1].text.en, 'two'); assert.equal(facts[1].text.ml, '');
  assert.equal(writeImportantFacts(facts, storage).ok, true);
  assert.deepEqual(readImportantFacts(storage), facts);
  assert.equal(storage.getItem('thumbi-daily-routine'), 'untouched');
  assert.equal(writeImportantFacts([], storage).ok, true); assert.deepEqual(readImportantFacts(storage), []);
  assert.deepEqual(normalizeImportantFacts([{ id: 'bad', sample: true, text: { en: 'x'.repeat(161) } }]), []);
});

test('actual Family form labels samples, enforces three/length, edits translations, cancels and deletes', async () => {
  const env = await dom('family.html'); const storage = memory();
  const manager = initFamilyImportantThings({ ...env, storage, language: 'en' }); const e = env.elements;
  assert.equal(e['important-heading'].textContent, 'Important things');
  assert.match(e['important-note'].textContent, /never real family/);
  e['important-fact'].value = ' '; e['important-form'].submit(); assert.match(e['important-status'].textContent, /160/);
  e['important-fact'].value = 'x'.repeat(161); e['important-form'].submit(); assert.equal(manager.facts.length, 0);
  for (const fact of ['Sample call', 'Sample walk', 'Sample breakfast']) { e['important-fact'].value = fact; e['important-form'].submit(); }
  assert.equal(manager.facts.length, 3); assert.equal(e['important-submit'].disabled, true);
  e['important-fact'].value = 'Fourth'; e['important-form'].submit(); assert.equal(manager.facts.length, 3); assert.match(e['important-status'].textContent, /up to 3/);
  assert.equal(e['important-list'].children[0].children[1].textContent, 'Sample');
  const oldId = manager.facts[0].id;
  e['important-list'].children[0].children[2].children[0].click(); assert.equal(e['important-submit'].disabled, false);
  e['important-fact'].value = 'Cancelled'; e['important-cancel'].click(); assert.equal(manager.facts[0].id, oldId);
  manager.setLanguage('ml'); assert.doesNotMatch(textOf(e['important-list']), /[A-Za-z]/);
  e['important-list'].children[0].children[2].children[0].click(); assert.equal(e['important-fact'].value, '');
  e['important-fact'].value = 'മാതൃകാ വിളി'; e['important-form'].submit();
  assert.equal(manager.facts[0].text.en, 'Sample call'); assert.equal(manager.facts[0].text.ml, 'മാതൃകാ വിളി'); assert.notEqual(manager.facts[0].id, oldId);
  for (const id of ['important-heading', 'important-note', 'important-timing', 'important-privacy', 'important-demo-note', 'run-important-things']) assert.doesNotMatch(e[id].textContent, /[A-Za-z]/);
  manager.setLanguage('en'); assert.doesNotMatch(textOf(e['important-list']), /[\u0d00-\u0d7f]/);
  while (manager.facts.length) e['important-list'].children[0].children[2].children[1].click();
  assert.deepEqual(readImportantFacts(storage), []);
  const event = new Event('storage'); event.key = IMPORTANT_FACTS_KEY;
  writeImportantFacts([IMPORTANT_SAMPLE], storage); env.window.dispatchEvent(event); assert.equal(manager.facts.length, 1);
});

test('Family storage failure preserves input and reports failure rather than claiming save', async () => {
  const env = await dom('family.html'); const storage = { getItem: () => '[]', setItem() { throw new Error('blocked'); } };
  const manager = initFamilyImportantThings({ ...env, storage, language: 'en' });
  env.elements['important-fact'].value = 'Fictional sample'; env.elements['important-form'].submit();
  assert.equal(manager.facts.length, 0); assert.equal(env.elements['important-fact'].value, 'Fictional sample');
  assert.match(env.elements['important-status'].textContent, /Could not save/);
});

test('local questions support the call example and generic arbitrary facts without grading', () => {
  assert.equal(importantQuestion(IMPORTANT_SAMPLE.text.en, 'en'), 'Do you remember when Arun calls?');
  assert.match(importantQuestion(IMPORTANT_SAMPLE.text.ml, 'ml'), /അരുൺ/);
  assert.equal(importantQuestion('The sample garden has a blue gate.', 'en'), IMPORTANT_COPY.en.question);
  assert.doesNotMatch(importantQuestion('മാതൃകയിലെ പൂന്തോട്ടം', 'ml'), /[A-Za-z]/);
  assert.deepEqual(IMPORTANT_GAPS, [60_000, 300_000, 7_200_000]); assert.deepEqual(IMPORTANT_DEMO_GAPS, [10_000, 30_000]);
});

test('normal retrieval teaches first; gaps start at speech/fallback completion and save only completed flags', async () => {
  const f = await fixture(); const c = f.controller;
  c.tick(); assert.equal(f.said.length, 0, 'no unsolicited teaching on fresh load');
  c.afterRecall(); assert.match(f.reply, /Let us share a sample together/); assert.equal(c.acceptingAnswer, false);
  f.advance(100_000); assert.equal(f.said.length, 1, 'wait for teaching audio or fallback');
  f.ready(); assert.equal(c.active, false);
  f.advance(59_999); assert.equal(c.active, false); f.advance(1); assert.equal(c.acceptingAnswer, true);
  assert.equal(f.reply, 'Do you remember when Arun calls?'); f.ready();
  assert.equal(c.answer('private-wrong-answer'), true); assert.match(f.reply, /Thank you for sharing/); assert.match(f.reply, /8 pm/); assert.doesNotMatch(f.reply, /wrong/i);
  let value = JSON.parse(f.storage.getItem(IMPORTANT_PROGRESS_KEY)); assert.deepEqual(value.items[0].completed, [true]);
  f.advance(400_000); assert.equal(c.acceptingAnswer, false, 'feedback must finish before next gap'); f.ready();
  f.advance(299_999); assert.equal(c.active, false); f.advance(1); assert.equal(c.acceptingAnswer, true);
  f.elements['important-unsure'].click(); f.ready(); value = JSON.parse(f.storage.getItem(IMPORTANT_PROGRESS_KEY)); assert.deepEqual(value.items[0].completed, [true, true]);
  f.advance(7_199_999); assert.equal(c.active, false); f.advance(1); assert.equal(c.acceptingAnswer, true);
  f.elements['important-skip'].click(); f.ready(); value = JSON.parse(f.storage.getItem(IMPORTANT_PROGRESS_KEY)); assert.deepEqual(value.items[0].completed, [true, true, false]);
  assert.deepEqual(Object.keys(value).sort(), ['day', 'items', 'stopped']);
  assert.deepEqual(Object.keys(value.items[0]).sort(), ['completed', 'dueAt', 'id', 'taught']);
  assert.ok(!JSON.stringify([...f.storage.data]).includes('private-wrong-answer'));
  assert.doesNotMatch(JSON.stringify(value), /Arun|answer|correct|score/);
  f.advance(60_000); assert.equal(c.active, false); c.afterRecall(); assert.equal(c.active, false, 'completed day does not repeat');
});

test('three facts teach separately and overdue questions never burst or interrupt busy activity', async () => {
  const samples = ['one', 'two', 'three'].map(id => ({ id, sample: true, text: { en: `Sample ${id}.` } }));
  const f = await fixture({ samples }); f.controller.start(); f.ready(); f.ready(); f.ready();
  assert.equal(f.said.length, 3); f.busy(true); f.advance(500_000); assert.equal(f.said.length, 3);
  f.busy(false); f.controller.tick(); assert.equal(f.controller.acceptingAnswer, true);
  f.controller.answer('answer-one'); f.ready(); f.controller.tick(); assert.equal(f.controller.active, false);
  f.advance(59_999); assert.equal(f.controller.active, false); f.advance(1); assert.equal(f.controller.acceptingAnswer, true);
  assert.match(f.elements['important-talk-progress'].textContent, /Sample 2 of 3/);
});

test('demo uses 10/30 second gaps and cannot overwrite normal completion or replay a consumed marker', async () => {
  const normal = { day: importantDay(new Date(at())), stopped: false, items: [{ id: IMPORTANT_SAMPLE.id, taught: true, dueAt: at() + 60_000, completed: [true] }] };
  const f = await fixture({ demo: true, progress: normal }); const original = f.storage.getItem(IMPORTANT_PROGRESS_KEY);
  f.controller.setLanguage(); f.controller.tick(); assert.match(f.reply, /Let us share/); assert.equal(f.session.getItem(IMPORTANT_DEMO_KEY), null);
  f.ready(); f.advance(9_999); assert.equal(f.controller.active, false); f.advance(1); assert.equal(f.controller.acceptingAnswer, true);
  f.controller.answer('private-demo-first'); f.ready(); f.advance(29_999); assert.equal(f.controller.active, false); f.advance(1); assert.equal(f.controller.acceptingAnswer, true);
  f.controller.answer('private-demo-second'); f.ready(); f.advance(100_000); assert.equal(f.controller.active, false);
  assert.equal(f.storage.getItem(IMPORTANT_PROGRESS_KEY), original); assert.ok(!JSON.stringify([...f.storage.data, ...f.session.data]).includes('private-demo'));
  assert.equal(consumeImportantDemo(f.session, f.now), false);
});

test('demo has a fictional fallback without saving facts, and ends on language change or exit', async () => {
  const f = await fixture({ samples: [], demo: true }); f.controller.tick(); assert.match(f.reply, /Arun/); f.ready();
  assert.equal(f.storage.getItem(IMPORTANT_FACTS_KEY), '[]'); f.language('ml'); f.advance(100_000); assert.equal(f.controller.active, false);
  const g = await fixture({ demo: true }); g.controller.tick(); g.ready(); g.controller.pause(); g.controller.resume(); g.advance(100_000);
  assert.equal(g.controller.active, false, 'back/forward must not revive demo'); g.controller.pause();
  assert.equal(g.storage.getItem(IMPORTANT_PROGRESS_KEY), null);
});

test('refresh resumes normal scheduling with minimum delay and never re-asks a completed round', async () => {
  const day = importantDay(new Date(at()));
  const progress = { day, stopped: false, items: [{ id: IMPORTANT_SAMPLE.id, taught: true, dueAt: at() - 100_000, completed: [true] }] };
  const f = await fixture({ progress }); f.controller.tick(); assert.equal(f.controller.active, false);
  f.advance(59_999); assert.equal(f.controller.active, false); f.advance(1); assert.equal(f.controller.acceptingAnswer, true);
  assert.match(f.elements['important-talk-progress'].textContent, /Question 2 of 3/);
  f.controller.answer('private-refresh-answer'); f.ready();
  assert.deepEqual(JSON.parse(f.storage.getItem(IMPORTANT_PROGRESS_KEY)).items[0].completed, [true, true]);
});

test('interruptions clear input and invalidate stale callbacks without completing a prompt', async () => {
  const f = await fixture(); f.controller.start(); const staleTeaching = f.said[0].ready;
  f.controller.interrupt(); staleTeaching(); assert.equal(f.controller.active, false);
  assert.equal(JSON.parse(f.storage.getItem(IMPORTANT_PROGRESS_KEY)).items[0].taught, false);
  f.controller.tick(); f.ready(); f.advance(60_000); const staleQuestion = f.said.at(-1).ready;
  f.elements['message-input'].value = 'private-unsent'; f.controller.interrupt(); staleQuestion();
  assert.equal(f.elements['message-input'].value, ''); assert.deepEqual(JSON.parse(f.storage.getItem(IMPORTANT_PROGRESS_KEY)).items[0].completed, []);
  f.advance(60_000); assert.equal(f.controller.acceptingAnswer, true);
  f.elements['important-stop'].click(); f.advance(100_000); assert.equal(f.controller.active, false);
  assert.equal(JSON.parse(f.storage.getItem(IMPORTANT_PROGRESS_KEY)).stopped, true);
  f.controller.afterRecall(); assert.equal(f.controller.active, false, 'a stopped run cannot restart automatically');
});

test('calm mode, hidden pages, midnight and missing translations cannot leak an active answer into completion', async () => {
  const f = await fixture(); f.controller.start(); f.ready(); f.advance(60_000); f.calm(true);
  assert.equal(f.controller.active, false); f.advance(400_000); assert.equal(f.controller.active, false);
  f.calm(false); f.controller.tick(); assert.equal(f.controller.acceptingAnswer, true);
  f.document.hidden = true; f.document.dispatchEvent(new Event('visibilitychange')); assert.equal(f.controller.active, false);
  f.document.hidden = false; f.document.dispatchEvent(new Event('visibilitychange')); f.advance(59_999); assert.equal(f.controller.active, false);
  f.advance(1); assert.equal(f.controller.acceptingAnswer, true); f.date(at(0, 0, 13)); assert.equal(f.controller.active, false);
  f.advance(100_000); assert.equal(f.controller.active, false, 'new day awaits a new start');
  assert.deepEqual(JSON.parse(f.storage.getItem(IMPORTANT_PROGRESS_KEY)).items[0].completed, []);
  const g = await fixture({ samples: [{ id: 'english', sample: true, text: { en: 'English sample.' } }] });
  g.language('ml'); g.controller.start(); assert.equal(g.controller.active, false); assert.equal(g.elements['important-start'].classes.has('hidden'), true);
});

test('normal storage failure keeps completion in memory and exposes an honest localized error', async () => {
  const f = await fixture({ blockedStorage: true }); f.controller.start(); f.ready(); f.advance(60_000); f.controller.answer('private-unsaved'); f.ready();
  assert.equal(f.storage.getItem(IMPORTANT_PROGRESS_KEY), null); assert.match(f.elements['important-talk-status'].textContent, /could not be saved/);
  f.language('ml'); assert.doesNotMatch(f.elements['important-talk-status'].textContent, /[A-Za-z]/);
});

test('progress rejects raw, extra, malformed and old-day data; demo markers expire and are consumed', () => {
  const day = importantDay(new Date(at())); const storage = memory();
  const valid = { day, stopped: false, items: [{ id: 'one', taught: true, dueAt: at(), completed: [true, false] }] };
  storage.setItem(IMPORTANT_PROGRESS_KEY, JSON.stringify(valid)); assert.deepEqual(readImportantProgress(storage, day), valid);
  for (const invalid of [{ ...valid, raw: 'private' }, { ...valid, items: [{ ...valid.items[0], answer: 'private' }] }, { ...valid, items: [{ ...valid.items[0], completed: ['private'] }] }, { ...valid, day: '2026-12-11' }]) {
    storage.setItem(IMPORTANT_PROGRESS_KEY, JSON.stringify(invalid)); assert.equal(readImportantProgress(storage, day), null);
  }
  const session = memory(); assert.equal(requestImportantDemo(session, at()), true); assert.equal(consumeImportantDemo(session, at() + 300_000), false);
  session.setItem(IMPORTANT_DEMO_KEY, String(at() + 1)); assert.equal(consumeImportantDemo(session, at()), false); assert.equal(session.getItem(IMPORTANT_DEMO_KEY), null);
});
