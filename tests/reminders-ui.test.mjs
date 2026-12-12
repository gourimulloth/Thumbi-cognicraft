import test from 'node:test';
import assert from 'node:assert/strict';
import { initReminders } from '../public/reminders.js';
import { DEFAULT_PITCH, DEFAULT_RATE } from '../public/speech.js';

// Minimal browser boundary: exercise the actual reminder controller and handlers.
class Element extends EventTarget {
  constructor() {
    super();
    this.children = [];
    this.textContent = '';
    this.value = '';
    this.open = false;
    this.classes = new Set();
    this.classList = { add: name => this.classes.add(name), remove: name => this.classes.delete(name) };
    this.dataset = {};
    this.options = [];
  }
  append(...children) { this.children.push(...children); }
  replaceChildren() { this.children = []; }
  setAttribute() {}
  showModal() { this.open = true; }
  close() { this.open = false; }
  reset() {}
  click() { this.dispatchEvent(new Event('click')); }
}

test('scheduled alerts queue, speak, record only explicit confirmation, and persist across reload', async () => {
  const originals = Object.fromEntries(['document', 'localStorage', 'window', 'SpeechSynthesisUtterance', 'Date'].map(key => [key, globalThis[key]]));
  const RealDate = Date;
  let now = new RealDate(2026, 11, 12, 8, 30).getTime();
  globalThis.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  };
  const ids = ['reminder-form', 'reminder-kind', 'reminder-time', 'reminder-dialog', 'reminder-alert-title', 'reminder-alert-text', 'reminder-taken', 'reminder-not-yet', 'reminder-list', 'reminder-log', 'reminder-audio-note'];
  const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
  const doc = new EventTarget();
  doc.getElementById = id => elements[id];
  doc.createElement = () => new Element();
  doc.querySelectorAll = () => [];
  doc.hidden = false;
  globalThis.document = doc;
  const stored = new Map();
  globalThis.localStorage = {
    getItem: key => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
  };
  const schedules = [
    { id: 'medicine', kind: 'medicine', time: '08:30', enabled: true },
    { id: 'meal', kind: 'meal', time: '08:30', enabled: true },
  ];
  localStorage.setItem('thumbi-reminders', JSON.stringify(schedules));
  const spoken = [];
  const englishVoice = { name: 'Heera', voiceURI: 'heera', lang: 'en-IN' };
  class Utterance { constructor(text) { this.text = text; } }
  globalThis.SpeechSynthesisUtterance = Utterance;
  globalThis.window = {
    SpeechSynthesisUtterance: Utterance,
    speechSynthesis: {
      getVoices: () => [englishVoice],
      cancel() {},
      speak: utterance => {
        spoken.push(utterance);
        queueMicrotask(() => { utterance.onstart?.(); utterance.onend?.(); });
      },
    },
  };
  let manager;
  try {
    manager = initReminders({ language: 'en' });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(elements['reminder-dialog'].open, true);
    assert.equal(elements['reminder-taken'].textContent, 'I took it');
    assert.equal(spoken[0].lang, 'en-IN');
    assert.equal(spoken[0].pitch, DEFAULT_PITCH);
    assert.equal(spoken[0].rate, DEFAULT_RATE);

    // Confirmation after the original due minute still reveals the queued meal.
    now += 2 * 60000;
    elements['reminder-taken'].click();
    await new Promise(resolve => setImmediate(resolve));
    const records = JSON.parse(stored.get('thumbi-reminders-taken'));
    assert.equal(records.length, 1);
    assert.equal(records[0].kind, 'medicine');
    assert.equal(records[0].takenAt, '08:32');
    assert.match(elements['reminder-log'].children[0].textContent, /8:32/);
    assert.equal(elements['reminder-taken'].textContent, 'I ate');
    assert.match(spoken[1].text, /meal/);
    elements['reminder-not-yet'].click();
    assert.equal(elements['reminder-dialog'].open, false);
    assert.equal(JSON.parse(stored.get('thumbi-reminders-taken')).length, 1);
    manager.check();
    assert.equal(elements['reminder-dialog'].open, false);
    assert.equal(JSON.parse(stored.get('thumbi-reminders')).length, 2);

    manager.destroy();
    for (const id of ids) elements[id] = new Element();
    now = new RealDate(2026, 11, 12, 8, 30).getTime();
    manager = initReminders({ language: 'en' });
    assert.equal(elements['reminder-dialog'].open, false);
    assert.equal(elements['reminder-list'].children.length, 2);
    assert.match(elements['reminder-log'].children[0].textContent, /8:32/);

    // No English fallback is spoken when switching the next day's alert to Malayalam.
    now = new RealDate(2026, 11, 13, 8, 30).getTime();
    manager.setLanguage('ml');
    manager.check();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(elements['reminder-taken'].textContent, 'ഞാൻ മരുന്ന് കഴിച്ചു');
    assert.match(elements['reminder-audio-note'].textContent, /മലയാള ശബ്ദമില്ല/);
    assert.equal(spoken.length, 2);
    elements['reminder-not-yet'].click(); elements['reminder-not-yet'].click();
    manager.destroy();
    for (const id of ids) elements[id] = new Element();
    now = new RealDate(2026, 11, 14, 8, 30).getTime();
    stored.set('thumbi-paused', 'true');
    manager = initReminders({ language: 'en' });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(elements['reminder-dialog'].open, false);
    assert.equal(spoken.length, 2, 'paused due reminders never speak');
    assert.equal(JSON.parse(stored.get('thumbi-reminders-pending')).length, 2);
    assert.equal(JSON.parse(stored.get('thumbi-reminders-taken')).length, 1, 'pause never confirms medicine');
    manager.destroy();
    for (const id of ids) elements[id] = new Element();
    now += 60000;
    manager = initReminders({ language: 'en' });
    assert.equal(elements['reminder-dialog'].open, false, 'pause survives reload');
    stored.set('thumbi-paused', 'false'); manager.check();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(elements['reminder-dialog'].open, true, 'same-day pending reminder resumes after due minute');
    assert.equal(elements['reminder-taken'].textContent, 'I took it');
    assert.equal(spoken.length, 3);
    stored.set('thumbi-paused', 'true'); manager.check();
    assert.equal(elements['reminder-dialog'].open, false, 'pause closes an active reminder without confirmation');
    assert.equal(JSON.parse(stored.get('thumbi-reminders-pending')).length, 2);
    stored.set('thumbi-paused', 'false'); manager.check();
    elements['reminder-not-yet'].click(); elements['reminder-not-yet'].click();
    assert.equal(JSON.parse(stored.get('thumbi-reminders-pending')).length, 0);
  } finally {
    manager?.destroy();
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
