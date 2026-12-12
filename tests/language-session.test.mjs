import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.value = ''; this.children = []; this.open = false; this.disabled = false;
    this.dataset = {}; this.attributes = {}; this.options = []; this.classes = new Set();
    this.classList = {
      add: name => this.classes.add(name), remove: name => this.classes.delete(name), contains: name => this.classes.has(name),
      toggle: (name, force) => { const on = force ?? !this.classes.has(name); if (on) this.classes.add(name); else this.classes.delete(name); return on; },
    };
  }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  set innerHTML(value) { if (!value) this.children = []; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
  focus() {}
  scrollIntoView() {}
}
const settle = async () => { for (let i = 0; i < 8; i++) await new Promise(resolve => setImmediate(resolve)); };
const storage = map => ({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) });

async function setup(page) {
  const keys = ['document', 'window', 'localStorage', 'sessionStorage', 'fetch', 'SpeechSynthesisUtterance', 'setInterval', 'clearInterval'];
  const originals = Object.fromEntries(keys.map(key => [key, globalThis[key]]));
  const html = await readFile(new URL(`../public/${page}.html`, import.meta.url), 'utf8');
  const elements = {}, nodes = [];
  for (const match of html.matchAll(/<[a-z][\w-]*\b([^>]*?)>/g)) {
    const node = new Element();
    for (const [, name, value] of match[1].matchAll(/([\w-]+)="([^"]*)"/g)) {
      if (name === 'id') elements[value] = node;
      if (name === 'class') for (const key of value.split(/\s+/)) node.classes.add(key);
      if (name.startsWith('data-')) node.dataset[name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
    }
    nodes.push(node);
  }
  const doc = new EventTarget(), win = new EventTarget();
  doc.getElementById = id => elements[id]; doc.createElement = () => new Element();
  doc.querySelectorAll = selector => {
    const key = selector.slice(6, -1).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    return nodes.filter(node => key in node.dataset);
  };
  doc.documentElement = { lang: 'ml' }; doc.hidden = false;
  const stored = new Map([['thumbi-lang', 'ml']]), session = new Map();
  const requests = [], pending = [], spoken = [], recordings = [];
  class Recognition {
    constructor() { recordings.push(this); this.aborted = false; }
    start() {}
    stop() { this.onend?.(); }
    abort() { this.aborted = true; }
  }
  class Utterance { constructor(text) { this.text = text; } }
  win.SpeechRecognition = Recognition; win.SpeechSynthesisUtterance = Utterance;
  win.setInterval = () => 0; win.clearInterval = () => {};
  win.speechSynthesis = { getVoices: () => [
    { name: 'Google Malayalam', voiceURI: 'ml-voice', lang: 'ml-IN' },
    { name: 'Google English', voiceURI: 'en-voice', lang: 'en-IN' },
  ], cancel() {}, speak: utterance => spoken.push(utterance) };
  Object.assign(globalThis, { document: doc, window: win, localStorage: storage(stored), sessionStorage: storage(session),
    SpeechSynthesisUtterance: Utterance, setInterval: () => 0, clearInterval: () => {},
    fetch: async (url, options) => {
      requests.push({ url, body: options?.body, signal: options?.signal });
      if (url === '/api/health') return Response.json({ geminiConfigured: true });
      if (url === '/api/photos') return Response.json({ photos: [] });
      if (url === '/api/care') return Response.json({ csrfToken: 'sample-only', configured: false, storageReady: true, today: {}, fall: null });
      if (url === '/api/care/events') return Response.json({ ok: true });
      if (url === '/api/chat') return new Promise(resolve => pending.push(reply => resolve(Response.json({ reply }))));
      throw new Error(`Unexpected request: ${url}`);
    },
  });
  const changed = (language, eventName = 'storage', key = 'thumbi-lang') => {
    stored.set('thumbi-lang', language);
    const event = new Event(eventName); if (eventName === 'storage') event.key = key;
    (eventName === 'visibilitychange' ? doc : win).dispatchEvent(event);
  };
  return { elements, nodes, doc, win, stored, session, requests, pending, spoken, recordings, changed,
    restore() { win.dispatchEvent(new Event('pagehide')); for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
    } },
  };
}

test('Talk preserves same-language sessions and reconciles language across tabs and restored pages', async () => {
  const env = await setup('index');
  const { elements: el, doc, stored, session, requests, pending, recordings, spoken, changed } = env;
  try {
    await import('../public/app.js'); await settle();
    el['message-input'].value = 'മാതൃക സന്ദേശം';
    el['lang-ml'].click();
    assert.equal(el['message-input'].value, 'മാതൃക സന്ദേശം', 'already-selected Malayalam must not clear the session');
    el['mic-button'].click();
    const old = recordings.at(-1), latePartial = old.onresult;
    assert.equal(old.lang, 'ml-IN');
    el['lang-ml'].click();
    assert.equal(old.aborted, false, 'same-language tap must not stop the mic');
    assert.equal(el['status-text'].textContent, 'കേൾക്കുന്നു…');
    el['lang-en'].click();
    assert.equal(old.aborted, true);
    const result = [{ transcript: 'പഴയ മാതൃക' }]; result.isFinal = true;
    latePartial({ results: [result] });
    assert.equal(el['user-text'].textContent, '');
    assert.equal(el['status-text'].textContent, 'Ready to talk');

    el['message-input'].value = 'Fictional pending message'; el['type-form'].submit(); await settle();
    const chat = requests.filter(item => item.url === '/api/chat').at(-1);
    assert.equal(JSON.parse(chat.body).language, 'en');
    el['lang-ml'].click(); await settle();
    assert.equal(chat.signal.aborted, true);
    pending.shift()('Stale English reply.'); await settle();
    assert.equal(el['reply-text'].textContent, 'നമസ്കാരം, ഞാൻ തുമ്പിയാണ്. ഇന്ന് സുഖമാണോ?');
    assert.equal(spoken.length, 0, 'old replies must not speak in the new session');
    assert.equal(el['message-input'].disabled, false);

    changed('en'); await settle();
    assert.equal(doc.documentElement.lang, 'en');
    assert.equal(el['routine-card-title'].textContent, 'Now / Next');
    changed('ml', 'pageshow'); await settle();
    assert.equal(doc.documentElement.lang, 'ml');
    assert.equal(el['routine-card-title'].textContent, 'ഇപ്പോൾ / അടുത്തത്');
    assert.equal(el['mic-label'].textContent, 'സംസാരിക്കാൻ തൊടൂ');
    el['message-input'].value = 'keep this draft';
    changed('ml', 'focus');
    assert.equal(el['message-input'].value, 'keep this draft', 'unchanged language on focus must not reset');
    doc.hidden = true; changed('en', 'visibilitychange');
    assert.equal(doc.documentElement.lang, 'ml', 'hidden pages defer resync until return');
    doc.hidden = false; doc.dispatchEvent(new Event('visibilitychange')); await settle();
    assert.equal(doc.documentElement.lang, 'en');
    changed('ml', 'storage', null); await settle();
    assert.equal(doc.documentElement.lang, 'ml');
    assert.ok(!JSON.stringify([...stored, ...session]).includes('Fictional pending message'));
    assert.ok(!requests.some(item => /\/fall|\/test/.test(item.url)), 'language switches never trigger demo alerts or sends');
  } finally { env.restore(); }
});

test('About follows language changes from another session and on page restoration', async () => {
  const env = await setup('about');
  const { elements: el, doc, changed } = env;
  try {
    await import('../public/about.js');
    changed('en');
    assert.equal(doc.documentElement.lang, 'en');
    assert.equal(el['about-passage-ml'].classes.has('hidden'), true);
    assert.equal(el['about-passage-en'].classes.has('hidden'), false);
    changed('ml', 'pageshow');
    assert.equal(doc.documentElement.lang, 'ml');
    assert.equal(el['about-passage-ml'].classes.has('hidden'), false);
    assert.equal(el['about-passage-en'].classes.has('hidden'), true);
  } finally { env.restore(); }
});
