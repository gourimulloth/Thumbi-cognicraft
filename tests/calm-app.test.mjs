import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CALM_TIME_KEY, CALM_PREVIEW_KEY } from '../public/calm-mode.js';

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
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolled = true; }
}
const settle = async () => { for (let i = 0; i < 10; i++) await new Promise(resolve => setImmediate(resolve)); };
const storage = map => ({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) });

test('actual Talk calm preview and schedule suppress recall, clear interruptions, localize and use softer speech', async () => {
  const keys = ['document', 'window', 'localStorage', 'sessionStorage', 'fetch', 'SpeechSynthesisUtterance', 'setInterval', 'clearInterval', 'Date'];
  const originals = Object.fromEntries(keys.map(key => [key, globalThis[key]]));
  const NativeDate = Date;
  let now = new NativeDate(2026, 11, 12, 10, 0).getTime();
  globalThis.Date = class extends NativeDate {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  };
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(match => [match[1], new Element()]));
  const doc = new EventTarget();
  doc.getElementById = id => elements[id]; doc.createElement = () => new Element(); doc.querySelectorAll = () => [];
  doc.documentElement = { lang: 'en' }; doc.hidden = false;
  const stored = new Map([['thumbi-lang', 'en']]);
  const session = new Map([[CALM_PREVIEW_KEY, String(now)]]);
  const spoken = [], requests = [], timers = new Map();
  let timerId = 0, holdChat = false, releaseChat;
  const win = new EventTarget();
  win.setInterval = () => 0; win.clearInterval = () => {};
  class Utterance { constructor(text) { this.text = text; } }
  win.SpeechSynthesisUtterance = Utterance;
  win.speechSynthesis = {
    getVoices: () => [{ name: 'Google English', lang: 'en-IN' }, { name: 'Google Malayalam', lang: 'ml-IN' }],
    cancel() {}, speak: utterance => { spoken.push(utterance); queueMicrotask(() => { utterance.onstart?.(); utterance.onend?.(); }); },
  };
  globalThis.document = doc; globalThis.window = win; globalThis.SpeechSynthesisUtterance = Utterance;
  globalThis.localStorage = storage(stored); globalThis.sessionStorage = storage(session);
  globalThis.setInterval = (callback, delay) => { const id = ++timerId; timers.set(id, { callback, delay }); return id; };
  globalThis.clearInterval = id => timers.delete(id);
  globalThis.fetch = async (url, options) => {
    requests.push({ url, body: options?.body, signal: options?.signal });
    if (url === '/api/care') return Response.json({ csrfToken: 'sample-only', configured: false, storageReady: true, today: {}, fall: null });
    if (url === '/api/care/events') return Response.json({ ok: true });
    if (url === '/api/photos') return Response.json({ photos: [{ id: 'sample', name: 'Meera', relationship: 'Granddaughter', story: 'Fictional only.', imageData: 'data:image/png;base64,AA==', isSample: true,
      en: { name: 'Meera', relationship: 'granddaughter', story: 'Fictional only.' }, ml: { name: 'മീര', relationship: 'ചെറുമകൾ', story: 'മാതൃക മാത്രം.' } }] });
    if (url === '/api/health') return Response.json({ geminiConfigured: true });
    if (url === '/api/chat') {
      if (holdChat) return new Promise(resolve => { releaseChat = () => resolve(Response.json({ reply: 'Old response.' })); });
      return Response.json({ reply: JSON.parse(options.body).language === 'en' ? 'I am here with you.' : 'ഞാൻ കൂടെയുണ്ട്.' });
    }
    throw new Error(`Unexpected request: ${url}`);
  };
  const chat = () => requests.filter(item => item.url === '/api/chat');
  const type = async text => { elements['message-input'].value = text; elements['type-form'].submit(); await settle(); };
  const storageEvent = () => { const event = new Event('storage'); event.key = CALM_TIME_KEY; win.dispatchEvent(event); };
  try {
    await import('../public/app.js'); await settle();
    const initialCalmTimer = [...timers.keys()].at(-1);
    assert.equal(timers.get(initialCalmTimer).delay, 15000);
    assert.equal(session.has(CALM_PREVIEW_KEY), false);
    assert.equal(stored.has(CALM_TIME_KEY), false, 'preview never changes daily start time');
    assert.equal(elements['calm-card-title'].textContent, 'Calm mode preview');
    assert.equal(elements['calm-card-question'].textContent, 'Would you like music or to look at photos?');
    assert.equal(elements['calm-card'].classes.has('hidden'), false);
    assert.equal(elements['recall-demo'].disabled, true);
    assert.equal(elements['whos-who-card'].classes.has('hidden'), true, 'preview hides Who’s Who entirely');
    elements['whos-who-show'].click();
    assert.equal(stored.has('thumbi-whos-who-today'), false, 'hidden preview card cannot reveal');
    assert.equal(spoken.length, 0, 'no automatic preview speech');
    assert.equal(chat().length, 0, 'no automatic preview chat');
    await type('Sample greeting');
    assert.equal(JSON.parse(chat().at(-1).body).calmMode, true);
    assert.equal(elements['reply-text'].textContent, 'I am here with you.');
    assert.equal(elements['recall-inline'].classes.has('hidden'), true);
    assert.ok(spoken.every(item => item.rate === 0.7 && item.volume === 0.65 && item.pitch === 1));
    const beforeManual = spoken.length;
    elements['recall-demo'].click(); await settle();
    assert.equal(spoken.length, beforeManual);
    elements['calm-music'].click();
    assert.equal(elements['music-dialog'].open, true);
    assert.equal(elements['music-song-buttons'].children.length, 2);
    assert.equal(elements['music-player'].children.length, 0, 'opening never autoplays');
    elements['music-close'].click();
    elements['calm-photos'].click();
    assert.equal(elements['memory-card'].scrolled, true);
    assert.equal(elements['ask-photo-button'].focused, true);
    assert.equal(elements['calm-card-status'].textContent, '');
    elements['lang-ml'].click(); await settle();
    elements['calm-music'].click();
    for (const id of ['calm-card-title', 'calm-card-question', 'calm-music', 'calm-photos', 'calm-card-status']) assert.ok(!/[A-Za-z]/.test(elements[id].textContent), id);
    assert.equal(elements['music-dialog'].open, true);
    assert.doesNotMatch(elements['music-dialog-heading'].textContent, /[A-Za-z]/);
    elements['music-close'].click();
    await type('മാതൃക മാത്രം');
    assert.equal(spoken.at(-1).lang, 'ml-IN');
    assert.equal(spoken.at(-1).rate, 0.7);
    assert.equal(elements['recall-inline'].classes.has('hidden'), true);

    // Leaving clears only preview. Back/forward return resumes normal daytime.
    win.dispatchEvent(new Event('pagehide'));
    assert.equal(elements['calm-card'].classes.has('hidden'), true);
    assert.equal(timers.has(initialCalmTimer), false, 'calm timer removed; reminder timer stays unchanged');
    win.dispatchEvent(new Event('pageshow'));
    assert.ok([...timers.values()].some(timer => timer.delay === 15000));
    elements['lang-en'].click(); await settle();
    assert.equal(elements['whos-who-card'].classes.has('hidden'), false);
    assert.equal(elements['whos-who-question'].textContent, 'Do you know who this is?');
    assert.equal(elements['whos-who-sample'].textContent, 'Sample');
    assert.equal(elements['whos-who-answer'].classes.has('hidden'), true);
    const requestsBeforeReveal = requests.length;
    elements['whos-who-show'].click(); await settle();
    assert.equal(elements['whos-who-answer'].classes.has('hidden'), false);
    assert.equal(elements['whos-who-name'].textContent, 'Meera');
    assert.equal(JSON.parse(stored.get('thumbi-whos-who-today')).revealed, true);
    assert.equal(requests.length, requestsBeforeReveal, 'reveal makes no AI or care request');
    await type('Daytime sample');
    assert.equal(JSON.parse(chat().at(-1).body).calmMode, false);
    assert.equal(spoken.at(-1).rate, 0.85);
    assert.equal(spoken.at(-1).volume, 1);
    assert.equal(elements['recall-inline'].classes.has('hidden'), false);
    elements['message-input'].value = 'private-unfinished-recall';
    now = new NativeDate(2026, 11, 12, 16, 0).getTime();
    for (const timer of timers.values()) if (timer.delay === 15000) timer.callback();
    await settle();
    assert.equal(elements['message-input'].value, '');
    assert.equal(elements['recall-inline'].classes.has('hidden'), true);
    assert.equal(elements['calm-card-title'].textContent, 'Evening calm mode');
    assert.equal(elements['whos-who-card'].classes.has('hidden'), true, 'scheduled calm hides Who’s Who');
    const beforeCalmChat = spoken.length;
    await type('Evening sample');
    assert.equal(JSON.parse(chat().at(-1).body).calmMode, true);
    assert.equal(spoken.length, beforeCalmChat + 1, 'no recall after calm chat');
    assert.equal(spoken.at(-1).volume, 0.65);
    assert.ok(!JSON.stringify(requests).includes('private-unfinished-recall'));
    assert.equal(requests.filter(item => item.url === '/api/care/events' && JSON.parse(item.body).type === 'recall').length, 0);
    assert.ok(!requests.some(item => /\/test|\/fall/.test(item.url)), 'calm controls never start care tests');

    // Midnight leaves scheduled mode; old AI requests are cancelled at entry.
    now = new NativeDate(2026, 11, 13, 10, 0).getTime(); storageEvent();
    assert.equal(elements['calm-card'].classes.has('hidden'), true);
    holdChat = true;
    await type('Sample pending request');
    assert.equal(elements['status-text'].textContent, 'Thumbi is thinking…');
    now = new NativeDate(2026, 11, 13, 16, 0).getTime(); storageEvent();
    assert.equal(chat().at(-1).signal.aborted, true);
    releaseChat(); await settle();
    assert.notEqual(elements['reply-text'].textContent, 'Old response.');
    assert.equal(elements['recall-demo'].disabled, true);
    assert.equal(elements['reply-text'].textContent, 'Hello, I am Thumbi. How are you feeling today?');
    assert.equal(elements['status-text'].textContent, 'Ready to talk');
    elements['music-open'].click();
    elements['music-song-buttons'].children[0].click();
    assert.equal(elements['music-player'].children.length, 1);
    stored.set('thumbi-reminders', JSON.stringify([{ id: 'sample-meal', kind: 'meal', time: '16:00', enabled: true }]));
    const reminderEvent = new Event('storage'); reminderEvent.key = 'thumbi-reminders';
    win.dispatchEvent(reminderEvent); await settle();
    assert.equal(elements['reminder-dialog'].open, true, 'reminders continue in calm mode');
    assert.equal(elements['music-dialog'].open, false, 'reminder closes Music first');
    assert.equal(elements['music-player'].children.length, 0, 'reminder stops remote playback');
    assert.equal(spoken.at(-1).rate, 0.7);
    assert.equal(spoken.at(-1).volume, 0.65);
    elements['reminder-not-yet'].click();

    // Quiet hours suppress prompts, not an explicitly requested conversation.
    holdChat = false;
    now = new NativeDate(2026, 11, 14, 10, 0).getTime(); storageEvent();
    stored.set('thumbi-paused', 'true');
    const pauseEvent = new Event('storage'); pauseEvent.key = 'thumbi-paused'; win.dispatchEvent(pauseEvent);
    assert.equal(elements['thumbi-resting'].textContent, 'Thumbi is resting');
    assert.equal(elements['thumbi-resting'].classes.has('hidden'), false);
    assert.equal(elements['whos-who-card'].classes.has('hidden'), true);
    assert.equal(elements['mood-check-in'].classes.has('hidden'), true);
    const quietSpeech = spoken.length;
    elements['recall-demo'].click(); elements['important-start'].click(); elements['whos-who-show'].click(); await settle();
    assert.equal(spoken.length, quietSpeech, 'no prompt speech while paused');
    await type('Explicit sample conversation');
    assert.equal(spoken.length, quietSpeech + 1, 'explicit conversation remains available');
    assert.equal(elements['recall-inline'].classes.has('hidden'), true);
    elements['lang-ml'].click(); await settle();
    assert.equal(elements['thumbi-resting'].textContent, 'തുമ്പി വിശ്രമിക്കുകയാണ്');
    elements['lang-en'].click(); await settle();
    stored.set('thumbi-paused', 'false'); win.dispatchEvent(pauseEvent);
    assert.equal(elements['thumbi-resting'].classes.has('hidden'), true);
    assert.equal(elements['whos-who-card'].classes.has('hidden'), false);
    await type('Start sample recall');
    assert.equal(elements['recall-inline'].classes.has('hidden'), false);
    stored.set('thumbi-paused', 'true'); win.dispatchEvent(pauseEvent);
    assert.equal(elements['recall-inline'].classes.has('hidden'), true, 'pause discards an unfinished recall');
    assert.equal(elements['important-inline'].classes.has('hidden'), true);
  } finally {
    win.dispatchEvent(new Event('pagehide'));
    for (const [key, value] of Object.entries(originals)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  }
});
