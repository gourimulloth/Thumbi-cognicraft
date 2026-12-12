import test from 'node:test';
import assert from 'node:assert/strict';
import { initMoodCheckIn, MOOD_KEY, MOOD_COPY, MOOD_VALUES, moodDay } from '../public/mood.js';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.disabled = false; this.classes = new Set();
    this.classList = { toggle: (key, force) => force ? this.classes.add(key) : this.classes.delete(key) };
  }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
}
function setup(options = {}) {
  const nodes = new Map();
  const doc = new EventTarget();
  doc.getElementById = key => { if (!nodes.has(key)) nodes.set(key, new Element()); return nodes.get(key); };
  doc.hidden = false;
  const stored = options.stored || new Map();
  const reports = [], replies = [];
  let language = 'en', allowed = true, now = new Date('2026-12-12T04:30:00Z');
  const original = globalThis.setInterval;
  globalThis.setInterval = () => 0;
  const controller = initMoodCheckIn({ document: doc, getLanguage: () => language, canChoose: () => allowed,
    storage: options.storage || { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) },
    clock: () => now, reportMood: value => reports.push(value), respond: text => replies.push(text) });
  globalThis.setInterval = original;
  return { controller, stored, reports, replies, node: key => doc.getElementById(key),
    language: value => { language = value; controller.render(); }, allow: value => { allowed = value; controller.render(); },
    time: value => { now = new Date(value); controller.render(); } };
}
const status = (mood = null, day = '2026-12-12') => ({ day, today: { mood } });

test('check-in follows greeting, one choice per India date, refresh/new chat/language changes never duplicate it', () => {
  const h = setup();
  try {
    assert.equal(h.node('mood-check-in').classes.has('hidden'), true);
    h.controller.greeting();
    assert.equal(h.node('mood-check-in').classes.has('hidden'), false);
    assert.equal(h.node('mood-label-good').textContent, 'Happy');
    h.language('ml');
    for (const key of ['mood-check-heading', 'mood-check-note', 'mood-label-good', 'mood-label-okay', 'mood-label-low']) {
      assert.ok(!/[A-Za-z]/.test(h.node(key).textContent));
    }
    h.node('mood-check-low').click();
    assert.deepEqual(h.reports, ['low']);
    assert.deepEqual(h.replies, [MOOD_COPY.ml.replies.low]);
    assert.deepEqual(JSON.parse(h.stored.get(MOOD_KEY)), { day: '2026-12-12', mood: 'low' });
    assert.ok(!JSON.stringify([...h.stored]).includes(h.replies[0]));
    h.controller.onStatus(status('low'));
    assert.equal(h.node('mood-check-in').classes.has('hidden'), true);
    h.controller.greeting(); h.language('en'); h.node('mood-check-good').click();
    assert.deepEqual(h.reports, ['low']);
    const reloaded = setup({ stored: h.stored });
    try {
      reloaded.controller.onStatus(status('low')); reloaded.controller.greeting();
      assert.equal(reloaded.node('mood-check-in').classes.has('hidden'), true);
      assert.deepEqual(reloaded.reports, []);
    } finally { reloaded.controller.destroy(); }
    h.time('2026-12-12T18:30:00Z');
    assert.equal(moodDay(new Date('2026-12-12T18:30:00Z')), '2026-12-13');
    assert.equal(h.node('mood-check-in').classes.has('hidden'), true, 'new day waits for its greeting');
    h.controller.onStatus(status('low', '2026-12-12'));
    h.controller.greeting();
    assert.equal(h.node('mood-check-in').classes.has('hidden'), false);
    h.node('mood-check-good').click();
    assert.deepEqual(h.reports, ['low', 'good']);
    assert.deepEqual(JSON.parse(h.stored.get(MOOD_KEY)), { day: '2026-12-13', mood: 'good' });
  } finally { h.controller.destroy(); }
});

test('all three moods use fixed one-sentence selected-language responses with no text in reports', () => {
  for (const lang of ['en', 'ml']) for (const value of MOOD_VALUES) {
    const h = setup();
    try {
      h.language(lang); h.controller.greeting(); h.node('mood-check-' + value).click();
      assert.deepEqual(h.reports, [value]);
      assert.equal(h.replies[0], MOOD_COPY[lang].replies[value]);
      assert.equal((h.replies[0].match(/[.!?]/g) || []).length, 1);
      assert.equal(lang === 'ml' ? /[A-Za-z]/.test(h.replies[0]) : /[\u0d00-\u0d7f]/.test(h.replies[0]), false);
      assert.deepEqual(Object.keys(JSON.parse(h.stored.get(MOOD_KEY))), ['day', 'mood']);
    } finally { h.controller.destroy(); }
  }
});

test('recall/listening/alert priority guards choices, and pause/resume prevents page-exit check-ins', () => {
  const h = setup();
  try {
    h.controller.greeting(); h.allow(false); h.node('mood-check-good').click();
    assert.deepEqual(h.reports, []); assert.deepEqual(h.replies, []);
    h.allow(true); h.controller.pause();
    assert.equal(h.node('mood-check-in').classes.has('hidden'), true);
    h.node('mood-check-good').click(); assert.deepEqual(h.reports, []);
    const original = globalThis.setInterval; globalThis.setInterval = () => 0;
    h.controller.resume(); globalThis.setInterval = original;
    h.node('mood-check-okay').click(); assert.deepEqual(h.reports, ['okay']);
  } finally { h.controller.destroy(); }
});

test('existing Family mood is authoritative; cached unsynced mood retries once and errors stay honest', () => {
  const h = setup({ stored: new Map([[MOOD_KEY, JSON.stringify({ day: '2026-12-12', mood: 'low' })]]) });
  try {
    h.controller.onStatus(status('good')); h.controller.greeting();
    assert.equal(h.node('mood-check-in').classes.has('hidden'), true);
    assert.deepEqual(h.reports, []);
    assert.equal(JSON.parse(h.stored.get(MOOD_KEY)).mood, 'good');
  } finally { h.controller.destroy(); }
  const retry = setup({ stored: new Map([[MOOD_KEY, JSON.stringify({ day: '2026-12-12', mood: 'okay' })]]) });
  try {
    retry.controller.greeting(); retry.controller.onStatus(null, { error: true });
    retry.controller.onStatus(null, { error: true });
    assert.deepEqual(retry.reports, ['okay']);
    assert.match(retry.node('mood-check-status').textContent, /not confirmed/);
    assert.equal(retry.node('mood-check-choices').classes.has('hidden'), true);
    retry.controller.onStatus(status(), { moodPending: true });
    assert.match(retry.node('mood-check-status').textContent, /not confirmed/);
    retry.controller.onStatus(status('okay'));
    assert.equal(retry.node('mood-check-in').classes.has('hidden'), true);
  } finally { retry.controller.destroy(); }
});

test('malformed cached text is ignored; blocked browser storage still allows a warm enum-only check-in', () => {
  const bad = setup({ stored: new Map([[MOOD_KEY, JSON.stringify({ day: '2026-12-12', mood: 'good', text: 'must not restore' })]]) });
  try {
    bad.controller.greeting(); assert.equal(bad.node('mood-check-choices').classes.has('hidden'), false);
  } finally { bad.controller.destroy(); }
  const h = setup({ storage: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } } });
  try {
    h.controller.greeting(); h.node('mood-check-good').click();
    assert.deepEqual(h.reports, ['good']); assert.equal(h.replies.length, 1);
    h.controller.onStatus(null, { error: true });
    assert.match(h.node('mood-check-status').textContent, /could not be saved/);
    h.controller.onStatus(status('good'));
    assert.equal(h.node('mood-check-in').classes.has('hidden'), true);
  } finally { h.controller.destroy(); }
});
