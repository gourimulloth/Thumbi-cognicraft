import test from 'node:test';
import assert from 'node:assert/strict';
import { CARE_COPY, createCareClient, initCare, reminderOccurrences } from '../public/care.js';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.open = false; this.disabled = false; this.children = []; this.attributes = {};
    this.classes = new Set(); this.dataset = {};
    this.classList = { toggle: (key, on) => on ? this.classes.add(key) : this.classes.delete(key) };
  }
  setAttribute(key, value) { this.attributes[key] = value; }
  removeAttribute(key) { delete this.attributes[key]; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
}
const settle = async () => { for (let i = 0; i < 8; i++) await new Promise(resolve => setImmediate(resolve)); };
function documentStub() {
  const elements = new Map();
  const doc = new EventTarget();
  doc.getElementById = key => { if (!elements.has(key)) elements.set(key, new Element()); return elements.get(key); };
  doc.querySelectorAll = () => [];
  doc.hidden = false;
  return doc;
}
const initialState = () => ({
  csrfToken: 'browser-capability', configured: true, storageReady: true,
  day: '2026-12-12', language: 'en', today: { mood: null, reminderSyncAt: null }, summary: null, fall: null,
});

test('care client uses a same-origin capability, never sends a bot secret or a caller-controlled chat', async () => {
  const requests = [];
  const client = createCareClient({ fetchImpl: async (url, options) => {
    requests.push({ url, options });
    return Response.json(url === '/api/care' ? initialState() : { ok: true });
  } });
  await client.post('/api/care/events', { id: 'event-1', type: 'mood', language: 'en', value: 'good' });
  assert.equal(requests[0].url, '/api/care');
  assert.equal(requests[1].options.headers['X-Thumbi-Care'], 'browser-capability');
  assert.ok(!JSON.stringify(requests).includes('TELEGRAM_BOT_TOKEN'));
  assert.ok(!JSON.stringify(requests).includes('chat_id'));
});

test('reminder snapshot uses actual dated local instants, explicit acknowledgements, no names or doses', () => {
  const now = new Date(2026, 11, 12, 14, 0);
  const snapshot = {
    reminders: [{ id: 'r1', kind: 'medicine', time: '08:30' }, { id: 'r2', kind: 'meal', time: '18:00' }],
    log: [{ reminderId: 'r1', kind: 'medicine', time: '08:30', day: '2026-12-12', takenAt: '08:45' },
      { reminderId: 'old', kind: 'medicine', time: '07:00', day: '2026-12-11' }],
  };
  const occurrences = reminderOccurrences(snapshot, now);
  assert.equal(occurrences.length, 2);
  assert.equal(occurrences[0].id, '2026-12-12:r1');
  assert.equal(occurrences[0].taken, true);
  assert.equal(occurrences[1].taken, false);
  assert.equal(occurrences[0].dueAt, new Date(2026, 11, 12, 8, 30).toISOString());
  assert.deepEqual(Object.keys(occurrences[0]), ['id', 'kind', 'dueAt', 'taken']);
});

test('fall UI uses server deadline, does not acknowledge on Escape/language change, and confirms only on explicit press', async () => {
  const doc = documentStub();
  const originalInterval = globalThis.setInterval;
  const originalClear = globalThis.clearInterval;
  let timer;
  globalThis.setInterval = callback => { timer = callback; return 1; };
  globalThis.clearInterval = () => {};
  let now = Date.parse('2026-12-12T10:30:00Z');
  let state = initialState();
  const posts = [];
  const spoken = [];
  let interrupted = 0;
  const client = {
    status: async () => structuredClone(state),
    post: async (path, body) => {
      posts.push({ path, body });
      if (path === '/api/care/fall') state.fall = { id: 'fall-1', status: 'waiting', startedAt: new Date(now).toISOString(), deadline: new Date(now + 30000).toISOString() };
      if (path === '/api/care/fall/ack') state.fall.status = 'acknowledged';
      if (body.type === 'mood') state.today.mood = body.value;
      return { fall: state.fall };
    },
  };
  let controller;
  try {
    controller = initCare({ language: 'en', document: doc, clock: () => now, client,
      beforeFall: () => { interrupted++; }, playPrompt: text => spoken.push(text) });
    await settle();
    assert.equal(doc.getElementById('simulate-fall').disabled, false);
    doc.getElementById('mood-good').click();
    await settle();
    assert.match(doc.getElementById('mood-status').textContent, /Good/);
    doc.getElementById('simulate-fall').click();
    await settle();
    assert.equal(controller.active, true);
    assert.equal(doc.getElementById('fall-dialog').open, true);
    assert.equal(spoken.at(-1), 'Are you okay?');
    assert.ok(interrupted >= 1);
    const deadline = state.fall.deadline;
    const escape = new Event('cancel', { cancelable: true });
    doc.getElementById('fall-dialog').dispatchEvent(escape);
    assert.equal(escape.defaultPrevented, true);
    controller.setLanguage('ml');
    await settle();
    assert.equal(state.fall.deadline, deadline);
    assert.equal(posts.filter(item => item.path.endsWith('/ack')).length, 0);
    assert.equal(spoken.at(-1), CARE_COPY.ml.question);
    now += 11000; timer(); await settle();
    assert.match(doc.getElementById('fall-countdown').textContent, /19/);
    doc.getElementById('fall-fine').click();
    await settle();
    assert.equal(posts.filter(item => item.path.endsWith('/ack')).length, 1);
    assert.equal(controller.active, false);
    assert.equal(state.fall.status, 'acknowledged');
    doc.getElementById('fall-close').click();
    assert.equal(doc.getElementById('fall-dialog').open, false);
    assert.ok(!/[A-Za-z]/.test(Object.values(CARE_COPY.ml).filter(value => typeof value === 'string').join('')));
  } finally {
    controller?.destroy(); globalThis.setInterval = originalInterval; globalThis.clearInterval = originalClear;
  }
});


test('reloaded fall UI restores server timer and retains failed-ack warning through status refresh', async () => {
  const doc = documentStub();
  const originals = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval };
  globalThis.setInterval = () => 1; globalThis.clearInterval = () => {};
  let state = initialState();
  const now = Date.parse('2026-12-12T10:30:10Z');
  state.fall = { id: 'existing-test', status: 'waiting', startedAt: '2026-12-12T10:30:00Z', deadline: '2026-12-12T10:30:30Z' };
  const client = {
    status: async () => structuredClone(state),
    post: async path => { if (path.endsWith('/ack')) throw new Error('offline'); return { ok: true }; },
  };
  let controller;
  try {
    controller = initCare({ language: 'en', document: doc, clock: () => now, client });
    await settle();
    assert.equal(doc.getElementById('fall-dialog').open, true);
    assert.match(doc.getElementById('fall-countdown').textContent, /20/);
    doc.getElementById('fall-fine').click(); await settle();
    assert.match(doc.getElementById('fall-result').textContent, /did not reach the server/);
    assert.equal(state.fall.status, 'waiting');
    await controller.refresh();
    assert.match(doc.getElementById('care-status').textContent, /did not reach the server/);
    state.fall.status = 'sent'; await controller.refresh();
    assert.match(doc.getElementById('fall-result').textContent, /SIMULATION alert/);
    assert.equal(doc.getElementById('fall-fine').disabled, true);
    assert.equal(doc.getElementById('fall-close').classes.has('hidden'), false);
  } finally {
    controller?.destroy(); globalThis.setInterval = originals.setInterval; globalThis.clearInterval = originals.clearInterval;
  }
});
