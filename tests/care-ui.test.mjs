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
    assert.match(doc.getElementById('mood-status').textContent, /Happy/);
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
    assert.equal(doc.getElementById('fall-result').textContent, '');
    await controller.refresh();
    assert.equal(doc.getElementById('fall-dialog').open, false);
    assert.ok(!/[A-Za-z]/.test(Object.values(CARE_COPY.ml).filter(value => typeof value === 'string').join('')));
  } finally {
    controller?.destroy(); globalThis.setInterval = originalInterval; globalThis.clearInterval = originalClear;
  }
});


test('reloaded fall UI dismisses restored timers and results on load and language change', async () => {
  const doc = documentStub();
  doc.getElementById('fall-dialog').open = true;
  doc.getElementById('fall-result').textContent = 'Saved test result';
  doc.getElementById('fall-countdown').textContent = '20 seconds left';
  const originals = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval };
  globalThis.setInterval = () => 1; globalThis.clearInterval = () => {};
  let state = initialState();
  const now = Date.parse('2026-12-12T10:30:10Z');
  state.fall = { id: 'existing-test', status: 'waiting', startedAt: '2026-12-12T10:30:00Z', deadline: '2026-12-12T10:30:30Z' };
  const posts = [];
  const client = {
    status: async () => structuredClone(state),
    post: async (path, body) => { posts.push({ path, body }); if (path.endsWith('/ack')) throw new Error('offline'); return { ok: true }; },
  };
  let controller;
  try {
    controller = initCare({ language: 'en', document: doc, clock: () => now, client });
    assert.equal(doc.getElementById('fall-dialog').open, false, 'restored DOM is closed before status loads');
    assert.equal(doc.getElementById('fall-result').textContent, '');
    await settle();
    assert.equal(doc.getElementById('fall-dialog').open, false);
    assert.equal(doc.getElementById('fall-countdown').textContent, '');
    assert.equal(controller.active, true, 'the server test continues without reopening its dialog');
    assert.equal(posts.some(item => item.path.endsWith('/api/care/fall') || item.path.endsWith('/ack')), false);
    await controller.refresh();
    assert.equal(doc.getElementById('fall-dialog').open, false);
    state.fall.status = 'sent'; await controller.refresh();
    assert.equal(doc.getElementById('fall-dialog').open, false, 'a persisted result is not reopened');
    assert.equal(doc.getElementById('fall-result').textContent, '');
    controller.setLanguage('ml'); await settle();
    assert.equal(doc.getElementById('fall-dialog').open, false, 'language changes never open a dismissed test');
    assert.equal(posts.some(item => item.path.endsWith('/ack')), false, 'reload and localization never acknowledge the test');
  } finally {
    controller?.destroy(); globalThis.setInterval = originals.setInterval; globalThis.clearInterval = originals.clearInterval;
  }
});


test('page navigation closes the locally opened dialog without acknowledging or cancelling the server timer', async () => {
  const doc = documentStub();
  const originals = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval,
    addEventListener: globalThis.addEventListener, removeEventListener: globalThis.removeEventListener };
  globalThis.setInterval = () => 1; globalThis.clearInterval = () => {};
  let pagehide;
  globalThis.addEventListener = (type, callback) => { if (type === 'pagehide') pagehide = callback; };
  globalThis.removeEventListener = () => {};
  const state = initialState();
  const posts = [];
  const client = {
    status: async () => structuredClone(state),
    post: async (path, body) => {
      posts.push({ path, body });
      if (path === '/api/care/fall') state.fall = { id: 'local-test', status: 'waiting', startedAt: '2026-12-12T10:30:00.000Z', deadline: '2026-12-12T10:30:30.000Z' };
      return { fall: state.fall };
    },
  };
  let controller;
  try {
    controller = initCare({ language: 'en', document: doc, client }); await settle();
    doc.getElementById('simulate-fall').click(); await settle();
    assert.equal(doc.getElementById('fall-dialog').open, true, 'an explicit Family test press opens the dialog');
    pagehide();
    assert.equal(doc.getElementById('fall-dialog').open, false);
    assert.equal(state.fall.status, 'waiting', 'navigation does not acknowledge or cancel the server timer');
    assert.equal(posts.some(item => item.path.endsWith('/ack')), false);
  } finally {
    controller?.destroy();
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
    }
  }
});


test('manual test summary is explicit, flushes updates, blocks double presses and shows localized acceptance', async () => {
  const doc = documentStub();
  const originals = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval };
  globalThis.setInterval = () => 1; globalThis.clearInterval = () => {};
  const now = Date.parse('2026-12-12T10:30:10Z');
  const state = initialState();
  const posts = [];
  let release;
  const client = {
    status: async () => structuredClone(state),
    post: async (path, body) => {
      posts.push({ path, body });
      if (path === '/api/care/summary/test') {
        await new Promise(resolve => { release = resolve; });
        state.testSummary = { requestId: body.requestId, status: 'sent', at: new Date(now).toISOString() };
        return { testSummary: state.testSummary };
      }
      return { ok: true };
    },
  };
  let controller;
  try {
    controller = initCare({ language: 'en', document: doc, client, clock: () => now });
    await settle();
    assert.equal(posts.filter(item => item.path.endsWith('/test')).length, 0);
    doc.getElementById('mood-good').click();
    doc.getElementById('send-test-summary').click();
    doc.getElementById('send-test-summary').click();
    await settle();
    const tests = posts.filter(item => item.path.endsWith('/test'));
    assert.equal(tests.length, 1);
    assert.deepEqual(Object.keys(tests[0].body), ['requestId', 'language']);
    assert.equal(tests[0].body.language, 'en');
    assert.match(tests[0].body.requestId, /^[0-9a-f-]{36}$/);
    assert.ok(posts.findIndex(item => item.body.type === 'mood') < posts.findIndex(item => item.path.endsWith('/test')));
    assert.equal(doc.getElementById('send-test-summary').disabled, true);
    release(); await settle();
    assert.match(doc.getElementById('test-summary-status').textContent, /Telegram accepted the TEST SUMMARY/);
    assert.equal(doc.getElementById('send-test-summary').disabled, true);
    assert.equal(state.summary, null, 'manual test must not consume daily summary');
    controller.setLanguage('ml'); await settle();
    assert.match(doc.getElementById('test-summary-status').textContent, /ടെലഗ്രാം സ്വീകരിച്ചു/);
    assert.ok(!/[A-Za-z]/.test(doc.getElementById('test-summary-status').textContent));
  } finally {
    controller?.destroy(); globalThis.setInterval = originals.setInterval; globalThis.clearInterval = originals.clearInterval;
  }
});

test('uncertain manual request is never automatically resent and a deliberate retry reuses the same UUID', async () => {
  const doc = documentStub();
  const originals = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval, sessionStorage: globalThis.sessionStorage };
  globalThis.setInterval = () => 1; globalThis.clearInterval = () => {};
  const storage = new Map();
  globalThis.sessionStorage = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
  const requests = [];
  const client = {
    status: async () => initialState(),
    post: async (path, body) => {
      if (path.endsWith('/test')) { requests.push(body); throw new Error('network-outcome-unknown'); }
      return { ok: true };
    },
  };
  let controller;
  try {
    controller = initCare({ language: 'en', document: doc, client }); await settle();
    doc.getElementById('send-test-summary').click(); await settle();
    assert.match(doc.getElementById('test-summary-status').textContent, /Could not confirm delivery/);
    await controller.refresh(); await settle();
    assert.equal(requests.length, 1);
    const requestId = requests[0].requestId;
    controller.destroy();
    controller = initCare({ language: 'en', document: doc, client }); await settle();
    assert.equal(requests.length, 1);
    doc.getElementById('send-test-summary').click(); await settle();
    assert.equal(requests.length, 2);
    assert.equal(requests[1].requestId, requestId);
  } finally {
    controller?.destroy();
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
    }
  }
});


test('Talk recordMood accepts only enums, retries unchanged payloads, and never retries yesterday’s mood as today’s', async () => {
  const doc = documentStub();
  const originals = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval };
  let timer;
  globalThis.setInterval = callback => { timer = callback; return 1; }; globalThis.clearInterval = () => {};
  let now = Date.parse('2026-12-12T10:30:00Z'), offline = false;
  const state = initialState(), posts = [];
  const controller = initCare({ document: doc, language: 'en', clock: () => now, client: {
    status: async () => structuredClone(state),
    post: async (path, body) => {
      posts.push({ path, body: structuredClone(body) });
      if (offline) throw new Error('test-offline');
      if (body.type === 'mood') state.today.mood = body.value;
      return { ok: true };
    },
  } });
  try {
    await settle();
    for (const invalid of ['happy', 'sad', 'text', { mood: 'good', text: 'private' }, null]) controller.recordMood(invalid);
    await settle(); assert.equal(posts.filter(item => item.body.type === 'mood').length, 0);
    offline = true; controller.recordMood('okay'); await settle();
    let moods = posts.filter(item => item.body.type === 'mood');
    assert.equal(moods.length, 1); assert.deepEqual(Object.keys(moods[0].body), ['id', 'type', 'language', 'value']);
    offline = false; timer(); await settle();
    moods = posts.filter(item => item.body.type === 'mood');
    assert.equal(moods.length, 2); assert.deepEqual(moods[1].body, moods[0].body);
    assert.match(doc.getElementById('mood-status').textContent, /Okay/);
    offline = true; controller.recordMood('low'); await settle();
    const before = posts.filter(item => item.body.type === 'mood').length;
    now = Date.parse('2026-12-12T18:30:00Z'); state.day = '2026-12-13'; state.today.mood = null;
    offline = false; timer(); await settle();
    assert.equal(posts.filter(item => item.body.type === 'mood').length, before, 'old queued mood is dropped at India midnight');
    assert.equal(state.today.mood, null);
  } finally { controller.destroy(); globalThis.setInterval = originals.setInterval; globalThis.clearInterval = originals.clearInterval; }
});

test('disabled Telegram demo buttons explain environment, cooldown and active-test reasons in the chosen language', async () => {
  const doc = documentStub(), oldSet = globalThis.setInterval, oldClear = globalThis.clearInterval;
  globalThis.setInterval = () => 1; globalThis.clearInterval = () => {};
  let available = false; const now = Date.parse('2026-12-12T10:30:10Z'), state = initialState();
  let controller;
  try {
    controller = initCare({ language: 'en', document: doc, clock: () => now,
      client: { status: async () => { if (!available) throw new Error('local-only'); return structuredClone(state); }, post: async () => ({ ok: true }) } });
    await settle();
    for (const id of ['send-test-summary', 'simulate-fall']) {
      assert.equal(doc.getElementById(id).disabled, true);
      assert.equal(doc.getElementById(`${id}-reason`).textContent, 'Needs the Telegram preview environment');
    }
    available = true; await controller.refresh();
    assert.equal(doc.getElementById('send-test-summary-reason').textContent, '');
    assert.equal(doc.getElementById('simulate-fall-reason').textContent, '');
    state.testSummary = { status: 'sent', at: new Date(now).toISOString() };
    state.fall = { id: 'existing', status: 'waiting', deadline: new Date(now + 20000).toISOString() };
    await controller.refresh();
    assert.equal(doc.getElementById('send-test-summary').disabled, true);
    assert.match(doc.getElementById('send-test-summary-reason').textContent, /one minute/);
    assert.match(doc.getElementById('simulate-fall-reason').textContent, /current fall test/);
    assert.equal(doc.getElementById('fall-dialog').open, false, 'status refresh never opens a simulation');
    controller.setLanguage('ml'); await settle();
    for (const id of ['send-test-summary-reason', 'simulate-fall-reason']) assert.doesNotMatch(doc.getElementById(id).textContent, /[A-Za-z]/);
  } finally { controller?.destroy(); globalThis.setInterval = oldSet; globalThis.clearInterval = oldClear; }
});
