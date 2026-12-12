import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { IMPORTANT_FACTS_KEY, IMPORTANT_PROGRESS_KEY, IMPORTANT_DEMO_KEY, IMPORTANT_SAMPLE } from '../public/important-things.js';
class Element extends EventTarget {
  constructor() { super(); this.textContent = ''; this.value = ''; this.children = []; this.open = false; this.disabled = false;
    this.classes = new Set(); this.attributes = {}; this.dataset = {}; this.options = [];
    this.classList = { add: key => this.classes.add(key), remove: key => this.classes.delete(key), contains: key => this.classes.has(key),
      toggle: (key, force) => { const on = force ?? !this.classes.has(key); if (on) this.classes.add(key); else this.classes.delete(key); return on; } }; }
  append(...children) { this.children.push(...children); } appendChild(child) { this.children.push(child); }
  replaceChildren() { this.children = []; } set innerHTML(value) { if (!value) this.children = []; }
  setAttribute(key, value) { this.attributes[key] = value; } showModal() { this.open = true; } close() { this.open = false; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); } submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
  focus() {} scrollIntoView() {}
}
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(resolve => setImmediate(resolve)); };
const storage = map => ({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) });

test('actual Talk demo, normal retrieval and mic answers stay local, gentle, language-safe and subordinate to alerts/calm', async () => {
  const keys = ['document', 'window', 'localStorage', 'sessionStorage', 'fetch', 'SpeechSynthesisUtterance', 'setInterval', 'clearInterval', 'Date'];
  const originals = Object.fromEntries(keys.map(key => [key, globalThis[key]])); const NativeDate = Date;
  let now = new NativeDate(2026, 11, 12, 10, 0).getTime();
  globalThis.Date = class extends NativeDate { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return now; } };
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, new Element()]));
  const doc = new EventTarget(); doc.getElementById = id => elements[id]; doc.createElement = () => new Element(); doc.querySelectorAll = () => [];
  doc.documentElement = { lang: 'en' }; doc.hidden = false;
  const stored = new Map([['thumbi-lang', 'en'], [IMPORTANT_FACTS_KEY, JSON.stringify([IMPORTANT_SAMPLE])]]);
  const session = new Map([[IMPORTANT_DEMO_KEY, String(now)]]); const requests = [], timers = new Map(); let timerId = 0, recording;
  const win = new EventTarget(); win.setInterval = () => 0; win.clearInterval = () => {};
  class Recognition { constructor() { recording = this; } start() {} stop() { this.onend?.(); } abort() {} }
  win.SpeechRecognition = Recognition;
  // Missing voices exercises the real visible fallback without audio/provider calls.
  class Utterance { constructor(text) { this.text = text; } }
  win.SpeechSynthesisUtterance = Utterance; globalThis.SpeechSynthesisUtterance = Utterance;
  win.speechSynthesis = { getVoices: () => [{ name: 'Fixture French', lang: 'fr-FR' }], cancel() {} };
  globalThis.document = doc; globalThis.window = win; globalThis.localStorage = storage(stored); globalThis.sessionStorage = storage(session);
  globalThis.setInterval = (callback, delay) => { const id = ++timerId; timers.set(id, { callback, delay }); return id; };
  globalThis.clearInterval = id => timers.delete(id);
  globalThis.fetch = async (url, options) => {
    requests.push({ url, body: options?.body });
    if (url === '/api/care') return Response.json({ csrfToken: 'sample-only', configured: false, storageReady: true, today: {}, fall: null });
    if (url === '/api/care/events') return Response.json({ ok: true });
    if (url === '/api/photos') return Response.json({ photos: [{ id: 'sample', name: 'Meera', relationship: 'Granddaughter', story: 'Fictional only.', imageData: 'data:image/png;base64,AA==', isSample: true }] });
    if (url === '/api/health') return Response.json({ geminiConfigured: true });
    if (url === '/api/chat') return Response.json({ reply: 'I am here with you.' });
    throw new Error(`Unexpected request: ${url}`);
  };
  const tick = async ms => { now += ms; for (const timer of [...timers.values()]) if (timer.delay === 1000) timer.callback(); await settle(); };
  const type = async text => { elements['message-input'].value = text; elements['type-form'].submit(); await settle(); };
  const question = () => assert.equal(elements['reply-text'].textContent, 'Do you remember when Arun calls?');
  try {
    await import('../public/app.js'); await settle();
    const importantTimer = [...timers.entries()].filter(([, timer]) => timer.delay === 1000).at(-1)[0];
    assert.match(elements['reply-text'].textContent, /Let us share a sample together/);
    assert.equal(session.has(IMPORTANT_DEMO_KEY), false); assert.equal(stored.has(IMPORTANT_PROGRESS_KEY), false);
    assert.equal(elements['important-inline'].classes.has('hidden'), true, 'teaching fallback completed');
    await tick(9999); assert.equal(elements['important-inline'].classes.has('hidden'), true); await tick(1); question();
    assert.equal(elements['routine-card-button'].disabled, true); assert.equal(elements['recall-demo'].disabled, true);
    assert.equal(elements['ask-photo-button'].disabled, true); assert.equal(elements['mood-check-good'].disabled, true);
    assert.equal(elements['music-open'].disabled, true);
    elements['music-open'].click(); assert.equal(elements['music-dialog'].open, false);
    assert.equal(elements['message-input-label'].textContent, 'Do you remember when Arun calls?');
    assert.equal(elements['mic-button'].disabled, false); assert.equal(elements['send-button'].disabled, false);
    elements['mic-button'].click(); assert.equal(recording.lang, 'en-IN');
    const result = [{ transcript: 'private-mic-important-answer' }]; result.isFinal = true;
    recording.onresult({ results: [result] }); assert.equal(elements['user-text'].textContent, ''); recording.onend(); await settle();
    assert.match(elements['reply-text'].textContent, /Thank you for sharing/); assert.doesNotMatch(elements['reply-text'].textContent, /wrong/i);
    assert.equal(elements['message-input'].value, '');
    await tick(29_999); assert.equal(elements['important-inline'].classes.has('hidden'), true); await tick(1); question();
    await type('private-unsure-important-answer');
    assert.equal(stored.has(IMPORTANT_PROGRESS_KEY), false, 'demo never persists normal results');
    assert.equal(requests.filter(item => item.url === '/api/chat').length, 0);
    assert.ok(!JSON.stringify(requests).includes('private-'));
    assert.ok(!JSON.stringify([...stored, ...session]).includes('private-'));
    assert.ok(!JSON.stringify(elements['history-list'].children).includes('private-'));

    // Ending temporary mode restores normal facts. Explicit Help start uses normal gaps.
    elements['lang-ml'].click(); await settle(); elements['lang-en'].click(); await settle();
    elements['important-start'].click(); await settle(); assert.match(elements['reply-text'].textContent, /Let us share/);
    const requestsBeforeMusic = requests.length;
    elements['music-open'].click();
    assert.equal(elements['music-dialog'].open, true);
    assert.equal(elements['music-song-buttons'].children.length, 2);
    assert.equal(elements['music-player'].children.length, 0);
    elements['music-song-buttons'].children[0].click();
    assert.match(elements['music-player'].children[0].attributes.src, /^https:\/\/www.youtube-nocookie.com\/embed\/jmrvDx4okis\?autoplay=1/);
    assert.equal(elements['mood-check-good'].disabled, true);
    await tick(60_000); assert.equal(elements['important-inline'].classes.has('hidden'), true, 'Music defers the due question');
    assert.ok(requests.slice(requestsBeforeMusic).every(item => item.url !== '/api/chat'), 'Music makes no AI request');
    assert.doesNotMatch(JSON.stringify(requests), /jmrvDx4okis|Warming Light|Beautiful Piano Music/, 'songs never enter any API payload');
    elements['music-close'].click();
    assert.equal(elements['music-dialog'].open, false); assert.equal(elements['music-player'].children.length, 0);
    await tick(1); question();
    elements['important-unsure'].click(); await settle();
    assert.deepEqual(JSON.parse(stored.get(IMPORTANT_PROGRESS_KEY)).items[0].completed, [true]);
    assert.equal(elements['message-input-label'].textContent, 'What would you like to say?');
    await tick(300_000); question();
    elements['message-input'].value = 'private-language-unsent'; elements['lang-ml'].click(); await settle();
    assert.equal(elements['message-input'].value, ''); assert.equal(elements['user-text'].textContent, '');
    assert.equal(elements['reply-text'].textContent, 'നമസ്കാരം, ഞാൻ തുമ്പിയാണ്. ഇന്ന് സുഖമാണോ?');
    for (const id of ['important-talk-heading', 'important-talk-privacy', 'important-stop', 'important-unsure', 'important-start']) assert.doesNotMatch(elements[id].textContent, /[A-Za-z]/);
    await tick(60_000); assert.match(elements['reply-text'].textContent, /അരുൺ/);
    assert.doesNotMatch(elements['reply-text'].textContent, /[A-Za-z]/);
    assert.equal(elements['ml-speech-retry'].classes.has('hidden'), false, 'real missing Malayalam voice leaves retry');
    assert.equal(elements['type-form'].classes.has('hidden'), false); assert.equal(elements['message-input'].disabled, false);
    elements['ml-speech-retry'].click(); await settle(); assert.equal(JSON.parse(stored.get(IMPORTANT_PROGRESS_KEY)).items[0].completed.length, 1);
    await type('മാതൃകാ സ്വകാര്യ മറുപടി');
    assert.deepEqual(JSON.parse(stored.get(IMPORTANT_PROGRESS_KEY)).items[0].completed, [true, true]);
    await tick(7_200_000); assert.match(elements['reply-text'].textContent, /അരുൺ/);
    elements['message-input'].value = 'private-reminder-unsent';
    const d = new Date(); const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    stored.set('thumbi-reminders', JSON.stringify([{ id: 'sample-priority', kind: 'meal', time, enabled: true }]));
    const event = new Event('storage'); event.key = 'thumbi-reminders'; win.dispatchEvent(event); await settle();
    assert.equal(elements['reminder-dialog'].open, true); assert.equal(elements['important-inline'].classes.has('hidden'), true);
    assert.equal(elements['message-input'].value, ''); assert.equal(JSON.parse(stored.get(IMPORTANT_PROGRESS_KEY)).items[0].completed.length, 2);
    elements['reminder-not-yet'].click(); await settle(); await tick(60_000); assert.match(elements['reply-text'].textContent, /അരുൺ/);
    elements['message-input'].value = 'private-calm-unsent'; now = new NativeDate(2026, 11, 12, 16, 0).getTime();
    const calm = new Event('storage'); calm.key = 'thumbi-calm-start-time'; win.dispatchEvent(calm); await settle();
    assert.equal(elements['important-inline'].classes.has('hidden'), true); assert.equal(elements['message-input'].value, '');
    await tick(100_000); assert.equal(elements['important-inline'].classes.has('hidden'), true);
    assert.equal(elements['calm-card'].classes.has('hidden'), false); assert.equal(JSON.parse(stored.get(IMPORTANT_PROGRESS_KEY)).items[0].completed.length, 2);
    assert.ok(!JSON.stringify(requests).includes('Arun')); assert.ok(!JSON.stringify(requests).includes('private-'));
    assert.ok(!JSON.stringify(requests).includes('മാതൃകാ സ്വകാര്യ മറുപടി'));
    assert.ok(!requests.some(item => /\/test|\/fall/.test(item.url)));
    now = new NativeDate(2026, 11, 13, 10, 0).getTime();
    elements['lang-en'].click(); await settle(); await tick(1);
    await type('Fictional morning greeting');
    assert.equal(elements['reply-text'].textContent, 'What day is it today?');
    await type('Sunday'); await type('Sample name'); await type('Sample meal');
    assert.match(elements['reply-text'].textContent, /Let us share a sample together/);
    assert.equal(JSON.parse(stored.get(IMPORTANT_PROGRESS_KEY)).items[0].taught, true);
    assert.equal(requests.filter(item => item.url === '/api/chat').length, 1, 'only ordinary chat reaches Gemini');
    assert.ok(!JSON.stringify(requests).includes('Arun'));
    assert.ok(!JSON.stringify(elements['history-list'].children).includes('Arun'));
    win.dispatchEvent(new Event('pagehide'));
    assert.equal(timers.has(importantTimer), false, 'Important things timer is removed');
  } finally {
    win.dispatchEvent(new Event('pagehide'));
    for (const [key, value] of Object.entries(originals)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  }
});
