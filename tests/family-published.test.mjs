import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { moodDay, MOOD_KEY } from '../public/mood.js';
import { saveLocalRecall } from '../public/glance-data.js';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.value = ''; this.children = []; this.open = false; this.disabled = false;
    this.dataset = {}; this.attributes = {}; this.options = []; this.classes = new Set();
    this.classList = { add: key => this.classes.add(key), remove: key => this.classes.delete(key),
      contains: key => this.classes.has(key), toggle: (key, on) => on ? this.classes.add(key) : this.classes.delete(key) };
  }
  append(...items) { this.children.push(...items); } appendChild(item) { this.children.push(item); }
  replaceChildren(...items) { this.children = items; } set innerHTML(value) { if (!value) this.children = []; }
  setAttribute(key, value) { this.attributes[key] = value; } removeAttribute(key) { delete this.attributes[key]; }
  show() { this.open = true; } showModal() { this.open = true; } close() { this.open = false; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); } focus() {} reset() {}
}
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(resolve => setImmediate(resolve)); };
test('published Family uses saved browser values and explains Telegram-only buttons without changing send routes', async () => {
  const keys = ['document', 'window', 'localStorage', 'sessionStorage', 'fetch', 'setInterval', 'clearInterval'];
  const before = Object.fromEntries(keys.map(key => [key, globalThis[key]]));
  const html = await readFile(new URL('../public/family.html', import.meta.url), 'utf8');
  const elements = {}, nodes = [...html.matchAll(/<[a-z][\w-]*\b([^>]*?)>/g)].map(match => {
    const node = new Element();
    for (const [, name, value] of match[1].matchAll(/([\w-]+)="([^"]*)"/g)) {
      if (name === 'id') elements[value] = node;
      if (name === 'class') value.split(/\s+/).forEach(key => node.classes.add(key));
      if (name.startsWith('data-')) node.dataset[name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
    }
    return node;
  });
  const doc = new EventTarget(), win = new EventTarget();
  doc.getElementById = id => elements[id]; doc.createElement = () => new Element(); doc.hidden = false;
  doc.documentElement = { lang: 'en' }; doc.querySelectorAll = selector => nodes.filter(node => selector.slice(6, -1).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) in node.dataset);
  win.location = { hostname: 'thunavoice-6tiwjepx.manus.space', assign() {} }; win.speechSynthesis = { getVoices: () => [], cancel() {} };
  win.setInterval = () => 0;
  const map = new Map([['thumbi-lang', 'en']]);
  const storage = values => ({ getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) });
  const now = new Date(), localDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  map.set(MOOD_KEY, JSON.stringify({ day: moodDay(now), mood: 'okay' }));
  map.set('thumbi-reminders', JSON.stringify([{ id: 'r1', kind: 'medicine', time: '00:01' }, { id: 'r2', kind: 'medicine', time: '23:58' }]));
  map.set('thumbi-reminders-taken', JSON.stringify([{ reminderId: 'r1', kind: 'medicine', time: '00:01', day: localDay, takenAt: '00:02' }]));
  globalThis.document = doc; globalThis.window = win; globalThis.localStorage = storage(map); globalThis.sessionStorage = storage(new Map());
  globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, body: options?.body });
    return url === '/api/photos' ? Response.json({ photos: [] }) : Response.json({ error: 'local-only' }, { status: 404 });
  };
  try {
    await import('../public/family.js'); await settle();
    assert.equal(requests.length, 0, 'caregiver gate stays intact');
    elements['caregiver-pin'].value = '1234'; elements['caregiver-pin-form'].submit(); await settle();
    assert.equal(elements['hub-mood-value'].textContent, '😐 Okay');
    assert.equal(elements['hub-medicines-value'].textContent, '1 of 2 confirmed');
    assert.equal(elements['hub-memory-value'].textContent, 'No checks yet');
    assert.equal(elements['hub-summary-value'].textContent, 'Telegram not available on this link');
    for (const id of ['send-test-summary', 'simulate-fall']) {
      assert.equal(elements[id].disabled, true); assert.equal(elements[`${id}-reason`].textContent, 'Needs the Telegram preview environment');
      elements[id].click();
    }
    assert.equal(elements['run-important-things'].disabled, false); assert.equal(elements['preview-calm-mode'].disabled, false);
    assert.equal(requests.some(item => /summary\/test|care\/fall/.test(item.url)), false);
    elements['mood-good'].click(); await settle();
    assert.deepEqual(JSON.parse(map.get(MOOD_KEY)), { day: moodDay(now), mood: 'good' });
    assert.equal(elements['hub-mood-value'].textContent, '☺ Happy');
    win.dispatchEvent(new Event('pageshow')); await settle();
    assert.equal(elements['hub-mood-value'].textContent, '☺ Happy', 'saved local choice survives page status refresh');
    saveLocalRecall(['day', 'family', 'meal'].map(question => ({ question, correct: question === 'day' ? true : null, delaySeconds: 5, repeated: false })), globalThis.localStorage, now);
    assert.equal(elements['hub-memory-value'].textContent, '100/100');
    elements['lang-ml'].click(); await settle();
    for (const id of ['hub-mood-value', 'hub-medicines-value', 'hub-memory-value', 'hub-summary-value', 'send-test-summary-reason', 'simulate-fall-reason']) assert.doesNotMatch(elements[id].textContent, /[A-Za-z]/, id);
    map.set(MOOD_KEY, JSON.stringify({ day: '2020-01-01', mood: 'low' }));
    const changed = new Event('storage'); changed.key = MOOD_KEY; win.dispatchEvent(changed);
    assert.equal(elements['hub-mood-value'].textContent, 'ഇന്ന് രേഖപ്പെടുത്തിയിട്ടില്ല');
    assert.equal(elements['fall-dialog'].open, false); assert.equal(requests.some(item => /summary\/test|care\/fall/.test(item.url)), false);
  } finally {
    win.dispatchEvent(new Event('pagehide'));
    for (const [key, value] of Object.entries(before)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  }
});
