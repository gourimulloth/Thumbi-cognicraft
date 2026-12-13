import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { caregiverGlance, HUB_COPY, initCaregiverHub } from '../public/caregiver-hub.js';

const care = () => ({ configured: true, storageReady: true, today: { mood: 'good', medicines: { known: true, confirmed: 2 } }, weekly: { color: 'green', score: 86 }, summary: { status: 'sent' } });
test('glance displays existing observations, never treats missing values as zero or test delivery as daily sent', () => {
  const state = care(), before = JSON.stringify(state);
  const local = { mood: 'good', medicines: { confirmed: 1, total: 2 } };
  const view = caregiverGlance('en', state, { local });
  assert.equal(view.mood.value, '☺ Happy'); assert.equal(view.medicines.value, '1 of 2 confirmed');
  assert.equal(view.memory.value, '86/100'); assert.equal(view.memory.indicator, 'green'); assert.match(view.memory.caption, /Green/);
  assert.equal(view.summary.value, 'Sent today'); assert.equal(JSON.stringify(state), before);
  state.today.mood = null; state.today.medicines = { known: false, confirmed: 99 }; state.weekly = null; state.summary = null; state.testSummary = { status: 'sent' };
  const empty = caregiverGlance('en', state);
  assert.equal(empty.mood.value, 'Not recorded today'); assert.equal(empty.medicines.value, 'No reminders today');
  assert.equal(empty.memory.value, 'No checks yet'); assert.equal(empty.memory.indicator, 'unknown'); assert.equal(empty.summary.value, 'Not sent today');
  for (const [color, score] of [['green', 80], ['yellow', 50], ['red', 0]]) {
    state.weekly = { color, score }; const memory = caregiverGlance('en', state).memory;
    assert.equal(memory.indicator, color); assert.equal(memory.value, `${score}/100`);
  }
  state.weekly = { color: 'red', score: null };
  assert.equal(caregiverGlance('en', state).memory.value, 'No checks yet');
  for (const [status, value] of [['sent', 'Sent today'], ['failed', 'Not sent today'], ['uncertain', 'Uncertain'], ['sending', 'Sending'], ['retrying', 'Pending']]) {
    state.summary = { status }; assert.equal(caregiverGlance('en', state).summary.value, value);
  }
  const published = caregiverGlance('en', null, { error: true, published: true, local: { ...local, weekly: { color: 'yellow', score: 62 }, checks: 1 } });
  assert.equal(published.mood.value, '☺ Happy'); assert.equal(published.medicines.value, '1 of 2 confirmed');
  assert.equal(published.memory.value, '62/100'); assert.equal(published.memory.indicator, 'yellow');
  assert.equal(published.summary.value, 'Telegram not available on this link');
  assert.equal(caregiverGlance('en', null, { loading: true }).memory.value, 'No checks yet');
  assert.equal(caregiverGlance('en', null, { local: { checks: 1 } }).memory.value, 'Not assessed', 'unscored checks remain unassessed');
  for (const value of Object.values(caregiverGlance('ml', care()))) { assert.doesNotMatch(value.value, /[A-Za-z]/); assert.doesNotMatch(value.caption, /[A-Za-z]/); }
  for (const value of Object.values(HUB_COPY.ml)) if (typeof value === 'string') assert.doesNotMatch(value, /[A-Za-z]/);
});

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.value = ''; this.dataset = {}; this.open = false; this.attrs = {}; this.classes = new Set(); this.focused = false;
    this.classList = { add: x => this.classes.add(x), remove: x => this.classes.delete(x), toggle: (x, on) => on ? this.classes.add(x) : this.classes.delete(x) };
  }
  setAttribute(key, value) { this.attrs[key] = value; }
  show() { this.open = true; }
  close() { this.open = false; }
  focus() { this.focused = true; }
  click() { this.dispatchEvent(new Event('click')); }
}
const html = await readFile(new URL('../public/family.html', import.meta.url), 'utf8');
function fixture() {
  const elements = {}, nodes = [...html.matchAll(/<[a-z][\w-]*\b([^>]*?)>/g)].map(match => {
    const node = new Element();
    for (const [, name, value] of match[1].matchAll(/([\w-]+)="([^"]*)"/g)) {
      if (name === 'id') elements[value] = node;
      if (name === 'class') for (const key of value.split(/\s+/)) node.classes.add(key);
      if (name.startsWith('data-')) node.dataset[name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
    }
    return node;
  });
  const doc = new EventTarget(), win = new EventTarget();
  doc.getElementById = id => elements[id];
  doc.querySelectorAll = selector => nodes.filter(node => selector.slice(6, -1).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) in node.dataset);
  return { doc, win, elements, nodes };
}
test('actual panel controller opens one section, restores focus, updates language and yields to security and alert dialogs', () => {
  const original = globalThis.setInterval, clear = globalThis.clearInterval;
  let tick, timerStarts = 0;
  globalThis.setInterval = callback => { tick = callback; return ++timerStarts; }; globalThis.clearInterval = () => {};
  const { doc, win, elements: e, nodes } = fixture();
  let language = 'en'; const gate = { unlocked: false, remainingIdleSeconds: 120 };
  try {
    const hub = initCaregiverHub({ getLanguage: () => language, getGate: () => gate, document: doc, window: win });
    e['hub-open-routine'].click(); assert.equal(e['hub-panel'].open, false, 'locked gate cannot be bypassed');
    gate.unlocked = true; hub.update(care());
    e['routine-title'].value = 'Fictional draft';
    for (const name of ['routine', 'important', 'photos', 'music', 'notes', 'settings', 'profile', 'summary', 'memory', 'privacy']) {
      e[name === 'memory' ? 'hub-memory-details' : name === 'privacy' ? 'hub-privacy-open' : `hub-open-${name}`].click();
      assert.equal(hub.activeSection, name); assert.equal(e['hub-panel'].open, true);
      assert.equal(nodes.filter(node => node.dataset.hubSection && !node.classes.has('hidden')).length, 1);
    }
    language = 'ml'; hub.render(); assert.equal(e['hub-panel-title'].textContent, HUB_COPY.ml.privacyTitle);
    assert.equal(e['hub-panel-back'].textContent, HUB_COPY.ml.back); assert.equal(e['hub-mood-value'].textContent, '☺ സന്തോഷം');
    e['hub-panel-back'].click(); assert.equal(e['hub-panel'].open, false); assert.equal(e['hub-privacy-open'].focused, true);
    assert.equal(e['routine-title'].value, 'Fictional draft', 'closing keeps feature form state');
    e['hub-open-settings'].click();
    for (const id of ['caregiver-reset-dialog', 'reminder-dialog', 'fall-dialog']) {
      e[id].open = true;
      const escape = new Event('keydown', { cancelable: true }); escape.key = 'Escape'; doc.dispatchEvent(escape);
      assert.equal(escape.defaultPrevented, false); assert.equal(hub.activeSection, 'settings'); assert.equal(e[id].open, true);
      e['hub-open-profile'].click(); assert.equal(hub.activeSection, 'settings', 'tile cannot interfere with native modal'); e[id].open = false;
    }
    const escape = new Event('keydown', { cancelable: true }); escape.key = 'Escape'; doc.dispatchEvent(escape);
    assert.equal(e['hub-panel'].open, false); assert.equal(escape.defaultPrevented, true);
    gate.remainingIdleSeconds = 61; tick(); assert.match(e['hub-lock-timer'].textContent, /1:01/); assert.equal(gate.remainingIdleSeconds, 61);
    e['hub-open-profile'].click(); e['hub-panel-scrim'].click(); assert.equal(e['hub-panel'].open, false);
    e['hub-open-profile'].click(); gate.unlocked = false; win.dispatchEvent(new Event('pagehide'));
    assert.equal(e['hub-panel'].open, false); assert.equal(hub.activeSection, '');
    win.dispatchEvent(new Event('pageshow')); assert.equal(timerStarts, 2);
    e['hub-open-profile'].click(); assert.equal(e['hub-panel'].open, false); assert.equal(e['fall-dialog'].open, false);
  } finally { win.dispatchEvent(new Event('pagehide')); globalThis.setInterval = original; globalThis.clearInterval = clear; }
});
test('overview has eight tiles and separate demo actions; all long feature sections are inside the initially closed panel', () => {
  const overview = html.slice(html.indexOf('<main'), html.indexOf('<dialog id="hub-panel"'));
  assert.equal([...overview.matchAll(/id="hub-open-/g)].length, 8);
  const panel = html.slice(html.indexOf('<dialog id="hub-panel"'), html.indexOf('<dialog id="caregiver-reset-dialog"'));
  assert.equal([...panel.matchAll(/data-hub-section=/g)].length, 10);
  for (const id of ['routine-form', 'photo-form', 'music-form', 'caregiver-change-pin-form', 'recall-chart', 'privacy-heading']) assert.ok(panel.includes(`id="${id}"`), id);
  for (const id of ['send-test-summary', 'simulate-fall', 'run-important-things', 'preview-calm-mode']) assert.ok(overview.includes(`id="${id}"`), id);
  assert.doesNotMatch(html, /<dialog[^>]*\sopen(?:\s|>)/);
  assert.match(html, /href="\/caregiver-hub.css"/);
});

test('published glance reads local storage after changes and drops yesterday mood at midnight without any API', () => {
  const oldSet = globalThis.setInterval, oldClear = globalThis.clearInterval;
  let tick; globalThis.setInterval = callback => { tick = callback; return 1; }; globalThis.clearInterval = () => {};
  const { doc, win, elements: e } = fixture();
  win.location = { hostname: 'thunavoice-6tiwjepx.manus.space' };
  const saved = new Map([['thumbi-daily-mood', JSON.stringify({ day: '2026-12-13', mood: 'low' })]]);
  let now = new Date('2026-12-13T23:59:00+05:30');
  try {
    const hub = initCaregiverHub({ getLanguage: () => 'en', getGate: () => ({ unlocked: true }), document: doc, window: win,
      clock: () => now, storage: { getItem: key => saved.get(key) ?? null } });
    hub.update(null, { error: true });
    assert.equal(e['hub-mood-value'].textContent, '☹ Sad');
    assert.equal(e['hub-summary-value'].textContent, 'Telegram not available on this link');
    saved.set('thumbi-daily-mood', JSON.stringify({ day: '2026-12-13', mood: 'good' }));
    const changed = new Event('storage'); changed.key = 'thumbi-daily-mood'; win.dispatchEvent(changed);
    assert.equal(e['hub-mood-value'].textContent, '☺ Happy');
    now = new Date('2026-12-14T00:01:00+05:30'); tick();
    assert.equal(e['hub-mood-value'].textContent, 'Not recorded today');
    assert.equal(e['hub-medicines-value'].textContent, 'No reminders today');
    assert.equal(e['hub-memory-value'].textContent, 'No checks yet');
  } finally { win.dispatchEvent(new Event('pagehide')); globalThis.setInterval = oldSet; globalThis.clearInterval = oldClear; }
});
