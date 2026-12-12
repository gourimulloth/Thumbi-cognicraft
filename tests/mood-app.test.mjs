import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createCareService, createMemoryCareStore } from '../server/care.mjs';
import { MOOD_KEY, MOOD_COPY } from '../public/mood.js';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.value = ''; this.children = []; this.open = false; this.disabled = false;
    this.classes = new Set(); this.attributes = {}; this.dataset = {}; this.options = [];
    this.classList = {
      add: key => this.classes.add(key), remove: key => this.classes.delete(key), contains: key => this.classes.has(key),
      toggle: (key, force) => { const on = force ?? !this.classes.has(key); if (on) this.classes.add(key); else this.classes.delete(key); return on; },
    };
  }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  set innerHTML(value) { if (!value) this.children = []; }
  setAttribute(key, value) { this.attributes[key] = value; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
  focus() {}
  scrollIntoView() {}
}
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(resolve => setImmediate(resolve)); };
const storage = map => ({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) });

test('actual Talk daily check-in stores only the choice, respects activity priority, and reaches Family/Telegram through existing care events', async () => {
  const keys = ['document', 'window', 'localStorage', 'sessionStorage', 'fetch', 'SpeechSynthesisUtterance', 'setInterval', 'clearInterval', 'Date'];
  const originals = Object.fromEntries(keys.map(key => [key, globalThis[key]]));
  const NativeDate = Date;
  let now = NativeDate.parse('2026-12-12T04:30:00Z');
  globalThis.Date = class extends NativeDate {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  };
  const sent = [];
  const service = createCareService({ store: createMemoryCareStore(), clock: () => new Date(now), token: 'fictional-test-token', chatId: 'fictional-test-chat',
    transport: async text => { sent.push(text); return { kind: 'sent' }; } });
  await service.init();
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(match => [match[1], new Element()]));
  const doc = new EventTarget();
  doc.getElementById = id => elements[id]; doc.createElement = () => new Element(); doc.querySelectorAll = () => [];
  doc.documentElement = { lang: 'en' }; doc.hidden = false;
  const stored = new Map([['thumbi-lang', 'en']]);
  const spoken = [], requests = [], timers = new Map();
  let timerId = 0, recording, holdChat = false, releaseChat;
  const win = new EventTarget();
  win.setInterval = () => 0; win.clearInterval = () => {};
  class Recognition { constructor() { recording = this; } start() {} stop() { this.onend?.(); } abort() {} }
  win.SpeechRecognition = Recognition;
  class Utterance { constructor(text) { this.text = text; } }
  win.SpeechSynthesisUtterance = Utterance;
  win.speechSynthesis = {
    getVoices: () => [{ name: 'Google English', lang: 'en-IN' }, { name: 'Google Malayalam', lang: 'ml-IN' }],
    cancel() {}, speak: utterance => { spoken.push(utterance); queueMicrotask(() => { utterance.onstart?.(); utterance.onend?.(); }); },
  };
  globalThis.document = doc; globalThis.window = win; globalThis.SpeechSynthesisUtterance = Utterance;
  globalThis.localStorage = storage(stored); globalThis.sessionStorage = storage(new Map());
  globalThis.setInterval = (callback, delay) => { const id = ++timerId; timers.set(id, { callback, delay }); return id; };
  globalThis.clearInterval = id => timers.delete(id);
  globalThis.fetch = async (url, options) => {
    requests.push({ url, body: options?.body });
    if (url === '/api/care') return Response.json(await service.status());
    if (url === '/api/care/events') return Response.json(await service.event(JSON.parse(options.body)));
    if (url === '/api/photos') return Response.json({ photos: [] });
    if (url === '/api/health') return Response.json({ geminiConfigured: true });
    if (url === '/api/chat') {
      if (holdChat) return new Promise(resolve => { releaseChat = () => resolve(Response.json({ reply: 'A fictional reply.' })); });
      return Response.json({ reply: 'A fictional reply.' });
    }
    throw new Error(`Unexpected request: ${url}`);
  };
  const moodEvents = () => requests.filter(item => item.url === '/api/care/events' && JSON.parse(item.body).type === 'mood');
  try {
    await import('../public/app.js'); await settle();
    assert.equal(elements['reply-text'].textContent, 'Hello, I am Thumbi. How are you feeling today?');
    assert.equal(elements['mood-check-in'].classes.has('hidden'), false);
    assert.equal(spoken.length, 0); assert.equal(sent.length, 0);
    assert.equal(elements['mood-label-good'].textContent, 'Happy');
    elements['mic-button'].click();
    assert.equal(recording.lang, 'en-IN');
    elements['mood-check-good'].click(); assert.equal(moodEvents().length, 0, 'listening has priority');
    elements['mic-button'].click(); await settle();
    elements['mood-check-good'].click(); elements['mood-check-low'].click(); await settle();
    assert.equal(moodEvents().length, 1);
    const event = JSON.parse(moodEvents()[0].body);
    assert.deepEqual(Object.keys(event), ['id', 'type', 'language', 'value']);
    assert.equal(event.value, 'good');
    assert.equal((await service.status()).today.mood, 'good', 'same status that Family polls');
    assert.deepEqual(JSON.parse(stored.get(MOOD_KEY)), { day: '2026-12-12', mood: 'good' });
    assert.equal(elements['reply-text'].textContent, MOOD_COPY.en.replies.good);
    assert.equal(spoken.at(-1).text, MOOD_COPY.en.replies.good);
    assert.equal(spoken.at(-1).rate, 0.85);
    assert.equal(elements['recall-inline'].classes.has('hidden'), true);
    assert.equal(elements['mood-check-in'].classes.has('hidden'), true);
    assert.equal(requests.filter(item => item.url === '/api/chat').length, 0);
    assert.equal(elements['history-list'].children.length, 1, 'no mood or warm response in chat history');
    elements['reset-button'].click(); elements['lang-ml'].click(); await settle();
    assert.equal(elements['reply-text'].textContent, 'നമസ്കാരം, ഞാൻ തുമ്പിയാണ്. ഇന്ന് സുഖമാണോ?');
    assert.equal(elements['mood-check-in'].classes.has('hidden'), true);
    assert.equal(moodEvents().length, 1);
    assert.ok(!JSON.stringify([...stored]).includes(MOOD_COPY.en.replies.good));

    // A new date waits for its greeting and does not interfere with a request, recall or reminder.
    now = NativeDate.parse('2026-12-13T04:30:00Z');
    for (const timer of [...timers.values()]) if (timer.delay === 15000) timer.callback();
    elements['lang-en'].click(); await settle();
    assert.equal(elements['mood-check-in'].classes.has('hidden'), false);
    holdChat = true;
    elements['message-input'].value = 'Fictional greeting'; elements['type-form'].submit(); await settle();
    elements['mood-check-okay'].click(); assert.equal(moodEvents().length, 1, 'thinking has priority');
    releaseChat(); await settle();
    assert.equal(elements['recall-inline'].classes.has('hidden'), false);
    elements['mood-check-okay'].click(); assert.equal(moodEvents().length, 1, 'recall has priority');
    elements['reset-button'].click();
    elements['reminder-dialog'].open = true;
    elements['mood-check-okay'].click(); assert.equal(moodEvents().length, 1, 'reminder has priority');
    elements['reminder-dialog'].open = false;
    elements['fall-dialog'].open = true;
    elements['mood-check-okay'].click(); assert.equal(moodEvents().length, 1, 'fall dialog has priority');
    elements['fall-dialog'].open = false;
    now = NativeDate.parse('2026-12-13T14:30:00Z');
    elements['lang-ml'].click(); await settle();
    elements['mood-check-low'].click(); await settle();
    assert.equal(moodEvents().length, 2);
    assert.equal(elements['reply-text'].textContent, MOOD_COPY.ml.replies.low);
    assert.equal(spoken.at(-1).lang, 'ml-IN'); assert.equal(spoken.at(-1).rate, 0.7); assert.equal(spoken.at(-1).volume, 0.65);
    assert.equal(elements['recall-inline'].classes.has('hidden'), true);
    assert.equal((await service.status()).today.mood, 'low');
    assert.equal(requests.filter(item => item.url === '/api/chat').length, 1);
    assert.equal(sent.length, 0, 'mood choice itself never triggers a Telegram send');
    await service.tick();
    assert.equal(sent.length, 1);
    assert.match(sent[0], /സ്വയം പറഞ്ഞ മനോഭാവം: സങ്കടം/);
    assert.ok(!/[A-Za-z]/.test(sent[0]));
    assert.ok(!sent[0].includes(MOOD_COPY.ml.replies.low));
    assert.deepEqual(JSON.parse(stored.get(MOOD_KEY)), { day: '2026-12-13', mood: 'low' });
  } finally {
    win.dispatchEvent(new Event('pagehide')); await service.close();
    for (const [key, value] of Object.entries(originals)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  }
});
