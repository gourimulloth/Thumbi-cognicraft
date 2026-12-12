import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createCareService, createJsonCareStore, createMemoryCareStore } from '../server/care.mjs';

const TEST_TOKEN = 'test-token-never-sent';
const TEST_CHAT = 'test-chat';
const makeClock = (instant = '2026-12-12T14:00:00.000Z') => {
  let millis = Date.parse(instant);
  return { clock: () => new Date(millis), set: value => { millis = typeof value === 'number' ? value : Date.parse(value); }, advance: ms => { millis += ms; } };
};
const evt = (type, value, language = 'en') => ({ id: randomUUID(), type, language, value });

function serviceOptions(clock, extra = {}) {
  return {
    store: createMemoryCareStore(), clock: clock.clock, token: TEST_TOKEN, chatId: TEST_CHAT,
    transport: async () => ({ kind: 'sent' }), ...extra,
  };
}

test('care events reduce recall immediately to counters, deduplicate IDs, and reject raw or extra fields', async () => {
  const time = makeClock();
  const service = createCareService(serviceOptions(time));
  await service.init();
  const mood = evt('mood', 'good');
  assert.deepEqual(await service.event(mood), { ok: true });
  assert.deepEqual(await service.event(mood), { ok: true });
  await service.event(evt('speech', { seconds: null }));
  await service.event(evt('speech', { seconds: 12.5 }));
  await service.event(evt('recall', { records: [
    { question: 'day', correct: true, delaySeconds: 3, repeated: false },
    { question: 'family', correct: null, delaySeconds: 14, repeated: true },
    { question: 'meal', correct: false, delaySeconds: 11, repeated: false },
  ] }));
  const result = await service.status();
  assert.equal(result.today.mood, 'good');
  assert.equal(result.today.speechSeconds, 12.5);
  assert.equal(result.today.speechKnown, false, 'unknown timing must not become a fabricated total');
  assert.deepEqual(result.week.at(-1).recall, {
    total: 3, scored: 2, matches: 1, timely: 1, repeated: 1, delayTotal: 28, checks: 1,
  });
  assert.equal(result.week.at(-1).score.score, 48);
  assert.equal(result.week.at(-1).score.color, 'red');
  assert.equal(result.week.length, 7);
  assert.equal(result.week[0].day, '2026-12-06');
  assert.equal(result.week.at(-1).day, '2026-12-12');

  const invalid = [
    { ...evt('mood', 'good'), transcript: 'this must never persist' },
    evt('mood', 'great'),
    evt('speech', { seconds: 0, transcript: 'raw text' }),
    evt('recall', { records: [
      { question: 'day', correct: true, delaySeconds: 0, repeated: false, answer: 'Saturday' },
      { question: 'family', correct: true, delaySeconds: 0, repeated: false },
      { question: 'meal', correct: null, delaySeconds: 0, repeated: false },
    ] }),
    evt('recall', { records: [] }),
    evt('language', 'ml', 'en'),
  ];
  for (const body of invalid) await assert.rejects(service.event(body), { code: 'invalid-request' });
  await service.close();
});

test('reminder snapshots count only due unconfirmed medicines and preserve due occurrences while cancelling removed future ones', async () => {
  const time = makeClock();
  const service = createCareService(serviceOptions(time));
  await service.init();
  const occurrence = (id, dueAt, taken = false, kind = 'medicine') => ({ id, kind, dueAt, taken });
  await service.event(evt('reminders', { occurrences: [
    occurrence('due', '2026-12-12T12:30:00.000Z'),
    occurrence('future', '2026-12-12T14:45:00.000Z'),
    occurrence('taken', '2026-12-12T13:00:00.000Z', true),
    occurrence('meal', '2026-12-12T13:00:00.000Z', false, 'meal'),
  ] }));
  let result = await service.status();
  assert.deepEqual(result.today.medicines, { confirmed: 1, unconfirmed: 1, total: 3, known: true });
  assert.equal(result.today.reminderSyncAt, '2026-12-12T14:00:00.000Z');

  await service.event(evt('reminders', { occurrences: [] }));
  result = await service.status();
  assert.deepEqual(result.today.medicines, { confirmed: 1, unconfirmed: 1, total: 2, known: true });
  time.advance(60 * 60 * 1000);
  result = await service.status();
  assert.deepEqual(result.today.medicines, { confirmed: 1, unconfirmed: 1, total: 2, known: true });
  await service.close();
});

test('daily summary sends once after 20:00 IST, includes only aggregate indicators, and keeps stable deduplication', async () => {
  const time = makeClock('2026-12-12T14:30:00.000Z');
  const sent = [];
  const service = createCareService(serviceOptions(time, { transport: async (text, meta) => { sent.push({ text, meta }); return { kind: 'sent' }; } }));
  await service.init();
  await service.event(evt('mood', 'low'));
  await service.event(evt('speech', { seconds: 30 }));
  await service.event(evt('speech', { seconds: 30 }));
  await service.event(evt('recall', { records: [
    { question: 'day', correct: true, delaySeconds: 5, repeated: false },
    { question: 'family', correct: true, delaySeconds: 5, repeated: false },
    { question: 'meal', correct: true, delaySeconds: 5, repeated: false },
  ] }));
  await service.tick();
  await service.tick();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].meta.kind, 'summary');
  assert.match(sent[0].text, /daily summary \(2026-12-12\)/);
  assert.match(sent[0].text, /Self-reported mood: Sad/);
  assert.match(sent[0].text, /Speech activity: 1\.0 minutes/);
  assert.match(sent[0].text, /not a diagnosis/);
  assert.ok(!sent[0].text.includes(TEST_TOKEN));
  assert.equal((await service.status()).summary.status, 'sent');
  assert.equal((await service.status()).summary.attempts, 1);
  await service.close();
});

test('known 429 failures retry only within bounds and honor retry_after; ambiguous outcomes are uncertain and never resent', async () => {
  const time = makeClock('2026-12-12T14:30:00.000Z');
  let calls = 0;
  const service = createCareService(serviceOptions(time, { transport: async () => {
    calls += 1;
    return calls === 1 ? { kind: 'retry', status: 429, retryAfterSeconds: 2 } : { kind: 'sent' };
  } }));
  await service.init();
  await service.tick();
  assert.equal((await service.status()).summary.status, 'retrying');
  assert.equal((await service.status()).summary.attempts, 1);
  time.advance(1999);
  await service.tick();
  assert.equal(calls, 1);
  time.advance(1);
  await service.tick();
  assert.equal(calls, 2);
  assert.equal((await service.status()).summary.status, 'sent');
  await service.close();

  const uncertainTime = makeClock('2026-12-12T14:30:00.000Z');
  let ambiguousCalls = 0;
  const uncertain = createCareService(serviceOptions(uncertainTime, { transport: async () => { ambiguousCalls += 1; return { kind: 'uncertain' }; } }));
  await uncertain.init();
  await uncertain.tick();
  await uncertain.tick();
  assert.equal(ambiguousCalls, 1);
  assert.equal((await uncertain.status()).summary.status, 'uncertain');
  await uncertain.close();
});

test('fall start is idempotent, acknowledgement is server-deadline bounded, and timeout sends a simulation notice', async () => {
  const time = makeClock();
  const sent = [];
  const service = createCareService(serviceOptions(time, { transport: async (text, meta) => { sent.push({ text, meta }); return { kind: 'sent' }; } }));
  await service.init();
  const requestId = randomUUID();
  const first = await service.startFall({ language: 'ml', requestId });
  const duplicate = await service.startFall({ language: 'en', requestId });
  assert.deepEqual(duplicate, first);
  await assert.rejects(service.startFall({ language: 'en' }), { code: 'conflict' });
  const acknowledged = await service.acknowledgeFall(first.fall.id);
  assert.equal(acknowledged.fall.status, 'acknowledged');
  time.advance(31_000);
  await service.tick();
  assert.equal(sent.length, 0);
  await service.close();

  const secondTime = makeClock();
  const timeoutSent = [];
  const timeoutService = createCareService(serviceOptions(secondTime, { transport: async (text, meta) => { timeoutSent.push({ text, meta }); return { kind: 'sent' }; } }));
  await timeoutService.init();
  const pending = await timeoutService.startFall({ language: 'en' });
  await timeoutService.tick();
  assert.equal(timeoutSent.length, 0, 'starting a test does not send a Telegram alert');
  secondTime.advance(29_999);
  await timeoutService.tick();
  assert.equal(timeoutSent.length, 0, 'no alert is sent before the full 30-second deadline');
  secondTime.advance(1);
  await assert.rejects(timeoutService.acknowledgeFall(pending.fall.id), { code: 'conflict' });
  await timeoutService.tick();
  assert.equal(timeoutSent.length, 1);
  assert.equal(timeoutSent[0].meta.kind, 'fall');
  assert.match(timeoutSent[0].text, /SIMULATION — no response/);
  assert.equal((await timeoutService.status()).fall.status, 'sent');
  await timeoutService.close();
});

test('restart converts a persisted in-flight send to uncertain instead of resending', async () => {
  const time = makeClock();
  const sharedStore = createMemoryCareStore();
  const hanging = createCareService(serviceOptions(time, { store: sharedStore, transport: () => new Promise(() => {}) }));
  await hanging.init();
  await hanging.startFall({ language: 'en' });
  time.advance(30_000);
  void hanging.tick();
  await new Promise(resolve => setImmediate(resolve));
  const restartedSends = [];
  const restarted = createCareService(serviceOptions(time, { store: sharedStore, transport: async (...args) => { restartedSends.push(args); return { kind: 'sent' }; } }));
  await restarted.init();
  assert.equal((await restarted.status()).fall.status, 'uncertain');
  await restarted.tick();
  assert.equal(restartedSends.length, 0);
  await restarted.close();
  await hanging.close();
});

test('corrupt state disables writes and delivery without overwriting the store', async () => {
  let saves = 0;
  const store = { async load() { throw new SyntaxError('broken JSON'); }, async save() { saves += 1; } };
  const time = makeClock();
  const service = createCareService(serviceOptions(time, { store }));
  await service.init();
  assert.equal((await service.status()).storageReady, false);
  assert.equal(saves, 0);
  await assert.rejects(service.event(evt('mood', 'good')), { status: 503 });
  await assert.rejects(service.startFall({ language: 'en' }), { status: 503 });
  await service.tick();
  assert.equal(saves, 0);
  await service.close();
});

test('file store persists atomic JSON in the supplied temporary directory', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'thumbi-care-'));
  try {
    const filePath = join(directory, 'care.json');
    const time = makeClock();
    const service = createCareService({ filePath, clock: time.clock, token: '', chatId: '', transport: async () => ({ kind: 'sent' }) });
    await service.init();
    await service.event(evt('mood', 'okay'));
    await service.close();
    const contents = await readFile(filePath, 'utf8');
    assert.match(contents, /"version":1/);
    assert.match(contents, /"mood":"okay"/);
    assert.ok(!contents.includes(TEST_TOKEN));
    const restored = createCareService({ store: createJsonCareStore(filePath), clock: time.clock, token: '', chatId: '' });
    await restored.init();
    assert.equal((await restored.status()).today.mood, 'okay');
    await restored.close();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test('Telegram summaries and fall alerts use only the selected language; idle timer ticks do not rewrite state', async () => {
  const time = makeClock();
  const memory = createMemoryCareStore();
  let saves = 0;
  const sent = [];
  const service = createCareService(serviceOptions(time, {
    store: { load: memory.load, save: async state => { saves++; await memory.save(state); } },
    transport: async text => { sent.push(text); return { kind: 'sent' }; },
  }));
  await service.init();
  const initialSaves = saves;
  await service.tick(); await service.tick();
  assert.equal(saves, initialSaves, 'idle pre-summary timers should not write each second');
  await service.event(evt('language', null, 'ml'));
  await service.event(evt('reminders', { occurrences: [] }, 'ml'));
  await service.event(evt('recall', { records: [
    { question: 'day', correct: true, delaySeconds: 2.5, repeated: false },
    { question: 'family', correct: null, delaySeconds: 4.2, repeated: false },
    { question: 'meal', correct: null, delaySeconds: 8.1, repeated: false },
  ] }, 'ml'));
  time.set('2026-12-12T14:30:00Z');
  await service.tick();
  assert.ok(!/[A-Za-z]/.test(sent[0]), sent[0]);
  const afterSent = saves;
  await service.tick(); await service.tick();
  assert.equal(saves, afterSent, 'already-sent summaries should not rewrite every 15 seconds');
  await service.startFall({ language: 'ml' }); time.advance(30000); await service.tick();
  assert.ok(!/[A-Za-z]/.test(sent[1]));
  assert.match(sent[1], /പരീക്ഷണം/);
  await service.close();
});

test('test summaries reuse localized aggregate content without changing daily summary state and replay across restart', async () => {
  const time = makeClock();
  const store = createMemoryCareStore();
  const sent = [];
  const options = serviceOptions(time, { store, transport: async (text, meta) => { sent.push({ text, meta }); return { kind: 'sent' }; } });
  const service = createCareService(options);
  await service.init();
  await service.event(evt('mood', 'low'));
  const requestId = randomUUID();
  const first = await service.testSummary({ requestId, language: 'en' });
  assert.deepEqual(Object.keys(first), ['status', 'at', 'requestId', 'retryAfterSeconds']);
  assert.equal(first.status, 'sent');
  assert.equal(first.retryAfterSeconds, 60);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].meta.kind, 'test-summary');
  assert.deepEqual(Object.keys(sent[0].meta), ['kind', 'language']);
  assert.match(sent[0].text, /^Thumbi — TEST SUMMARY \(2026-12-12\)/);
  assert.match(sent[0].text, /Self-reported mood: Sad/);
  assert.equal((await service.status()).summary, null);
  assert.deepEqual(await service.testSummary({ requestId, language: 'ml' }), first);
  assert.equal(sent.length, 1, 'replaying a request ID must not resend, even with a different language');
  await assert.rejects(service.testSummary({ requestId: randomUUID(), language: 'en' }), { code: 'rate-limit', status: 429 });

  time.advance(60_000);
  const nextId = randomUUID();
  const second = await service.testSummary({ requestId: nextId, language: 'ml' });
  assert.equal(second.status, 'sent');
  assert.equal(sent.length, 2);
  assert.equal(sent[1].meta.language, 'ml');
  assert.match(sent[1].text, /^തുമ്പി — പരീക്ഷണ സംഗ്രഹം \(2026-12-12\)/);
  assert.equal((await service.status()).summary, null);
  assert.equal((await service.status()).testSummary.requestId, nextId);
  await service.close();

  const restored = createCareService(options);
  await restored.init();
  const replayAfterRestart = await restored.testSummary({ requestId, language: 'en' });
  assert.equal(replayAfterRestart.status, 'sent');
  assert.equal(replayAfterRestart.requestId, requestId);
  assert.equal(sent.length, 2);
  await restored.close();
});

test('test-summary sends serialize concurrent requests and uncertain outcomes stay uncertain without resend', async () => {
  const time = makeClock();
  const store = createMemoryCareStore();
  let sendStarted;
  const started = new Promise(resolve => { sendStarted = resolve; });
  let finishSend;
  let calls = 0;
  const options = serviceOptions(time, {
    store,
    transport: async () => {
      calls += 1;
      sendStarted();
      return new Promise(resolve => { finishSend = resolve; });
    },
  });
  const service = createCareService(options);
  await service.init();
  const requestId = randomUUID();
  const pending = service.testSummary({ requestId, language: 'en' });
  await started;
  const duplicateInFlight = await service.testSummary({ requestId, language: 'ml' });
  assert.equal(duplicateInFlight.status, 'sending');
  assert.equal(calls, 1);
  await assert.rejects(service.testSummary({ requestId: randomUUID(), language: 'en' }), { code: 'conflict', status: 409 });
  finishSend({ kind: 'uncertain' });
  assert.equal((await pending).status, 'uncertain');
  await service.close();

  time.advance(61_000);
  const restartedOptions = serviceOptions(time, { store, transport: async () => { calls += 1; return { kind: 'sent' }; } });
  const restarted = createCareService(restartedOptions);
  await restarted.init();
  assert.equal((await restarted.status()).testSummary.status, 'uncertain');
  assert.equal((await restarted.testSummary({ requestId, language: 'en' })).status, 'uncertain');
  assert.equal(calls, 1, 'uncertain result must not be resent after restart or cooldown');
  await restarted.close();
});

test('malformed persisted test-summary state disables delivery instead of resetting deduplication', async () => {
  let saves = 0;
  const store = {
    async load() {
      return {
        version: 1, language: 'en', days: {}, eventIds: {}, falls: [], fallRequests: {},
        testSummaries: [{ requestId: 'not-a-uuid', language: 'en', status: 'sent', at: '2026-12-12T14:00:00.000Z', startedAt: '2026-12-12T14:00:00.000Z' }],
      };
    },
    async save() { saves += 1; },
  };
  const time = makeClock();
  const service = createCareService(serviceOptions(time, { store }));
  await service.init();
  assert.equal((await service.status()).storageReady, false);
  assert.equal(saves, 0);
  await assert.rejects(service.testSummary({ requestId: randomUUID(), language: 'en' }), { status: 503 });
  await service.close();
});
