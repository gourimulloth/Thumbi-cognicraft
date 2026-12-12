import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request as httpRequest } from 'node:http';
import { randomUUID } from 'node:crypto';
import { createApp } from '../server/app.mjs';
import { createCareService, createMemoryCareStore } from '../server/care.mjs';
import { createCareClient } from '../public/care.js';

const clock = () => new Date('2026-12-12T14:00:00.000Z');
const post = (body, csrf, headers = {}) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(csrf ? { 'X-Thumbi-Care': csrf } : {}), ...headers },
  body: JSON.stringify(body),
});

async function withServer(careService, run) {
  const server = createApp({ careService, photoStore: { list: async () => [], add: async () => ({}), remove: async () => false } });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await run(base); }
  finally { await new Promise(resolve => server.close(resolve)); }
}

function rawRequest(base, headers = {}) {
  const url = new URL(base);
  return new Promise((resolve, reject) => {
    const req = httpRequest({ hostname: '127.0.0.1', port: Number(url.port), path: '/api/care', method: 'GET', headers }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({ status: response.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    req.end();
  });
}

function makeCare() {
  return createCareService({
    store: createMemoryCareStore(), clock, token: 'fake-token', chatId: 'fake-chat',
    transport: async () => ({ kind: 'sent' }),
  });
}

test('GET /api/care returns only the exact public status contract and blocks foreign requests', async () => {
  const care = makeCare();
  await care.init();
  await withServer(care, async base => {
    const response = await fetch(`${base}/api/care`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.deepEqual(Object.keys(body), ['csrfToken', 'configured', 'storageReady', 'day', 'language', 'today', 'week', 'weekly', 'summary', 'testSummary', 'fall']);
    assert.equal(body.day, '2026-12-12');
    assert.equal(body.configured, true);
    assert.equal(body.storageReady, true);
    assert.deepEqual(Object.keys(body.today), ['mood', 'speechSeconds', 'speechKnown', 'reminderSyncAt', 'medicines']);
    assert.deepEqual(body.today.medicines, { confirmed: 0, unconfirmed: 0, total: 0, known: false });
    assert.equal(body.week.length, 7);
    assert.deepEqual(Object.keys(body.week[0]), ['day', 'recall', 'score']);
    assert.deepEqual(Object.keys(body.week[0].recall), ['total', 'scored', 'matches', 'timely', 'repeated', 'delayTotal', 'checks']);
    assert.equal(body.weekly, null);
    assert.equal(body.summary, null);
    assert.equal(body.testSummary, null);
    assert.equal(body.fall, null);

    const crossSite = await fetch(`${base}/api/care`, { headers: { 'Sec-Fetch-Site': 'cross-site' } });
    assert.equal(crossSite.status, 403);
    const foreignOrigin = await fetch(`${base}/api/care`, { headers: { Origin: 'http://attacker.invalid' } });
    assert.equal(foreignOrigin.status, 403);
    const rebindingHost = await rawRequest(base, { Host: 'thumbi.attacker.invalid' });
    assert.equal(rebindingHost.status, 403);
    assert.ok(!rebindingHost.body.includes(body.csrfToken));
  });
  await care.close();
});

test('POST care events require CSRF, strictly validate payloads, and deduplicate ids', async () => {
  const care = makeCare();
  await care.init();
  await withServer(care, async base => {
    const get = await (await fetch(`${base}/api/care`)).json();
    const event = { id: randomUUID(), type: 'mood', language: 'en', value: 'okay' };
    assert.equal((await fetch(`${base}/api/care/events`, post(event))).status, 403);
    const saved = await fetch(`${base}/api/care/events`, post(event, get.csrfToken));
    assert.equal(saved.status, 200);
    assert.deepEqual(await saved.json(), { ok: true });
    assert.equal((await fetch(`${base}/api/care/events`, post(event, get.csrfToken))).status, 200);
    const status = await (await fetch(`${base}/api/care`)).json();
    assert.equal(status.today.mood, 'okay');

    const raw = { id: randomUUID(), type: 'speech', language: 'en', value: { seconds: 3 }, answer: 'should-not-store' };
    assert.equal((await fetch(`${base}/api/care/events`, post(raw, get.csrfToken))).status, 400);
    const extraRecord = {
      id: randomUUID(), type: 'recall', language: 'en', value: { records: [
        { question: 'day', correct: true, delaySeconds: 1, repeated: false, answer: 'Saturday' },
        { question: 'family', correct: true, delaySeconds: 1, repeated: false },
        { question: 'meal', correct: null, delaySeconds: 1, repeated: false },
      ] },
    };
    assert.equal((await fetch(`${base}/api/care/events`, post(extraRecord, get.csrfToken))).status, 400);
    assert.equal((await fetch(`${base}/api/care/events`, post({ ...event, value: 'excellent' }, get.csrfToken))).status, 400);
    assert.equal((await fetch(`${base}/api/care/events`, post({ ...event, id: randomUUID(), value: { mood: 'good', text: 'must never store' } }, get.csrfToken))).status, 400);
    assert.equal((await fetch(`${base}/api/care/events`, post({ ...event, id: randomUUID(), text: 'warm reply' }, get.csrfToken))).status, 400);
  });
  await care.close();
});

test('fall HTTP endpoints return idempotent server deadline data and only accept valid acknowledgements', async () => {
  const care = makeCare();
  await care.init();
  await withServer(care, async base => {
    const csrfToken = (await (await fetch(`${base}/api/care`)).json()).csrfToken;
    const requestId = randomUUID();
    const firstResponse = await fetch(`${base}/api/care/fall`, post({ language: 'en', requestId }, csrfToken));
    assert.equal(firstResponse.status, 200);
    const first = await firstResponse.json();
    assert.deepEqual(Object.keys(first), ['fall']);
    assert.equal(first.fall.status, 'waiting');
    assert.equal(first.fall.deadline, '2026-12-12T14:00:30.000Z');
    const retry = await fetch(`${base}/api/care/fall`, post({ language: 'ml', requestId }, csrfToken));
    assert.deepEqual(await retry.json(), first);
    const ack = await fetch(`${base}/api/care/fall/ack`, post({ id: first.fall.id }, csrfToken));
    assert.equal(ack.status, 200);
    assert.equal((await ack.json()).fall.status, 'acknowledged');
    const extra = await fetch(`${base}/api/care/fall/ack`, post({ id: first.fall.id, safe: true }, csrfToken));
    assert.equal(extra.status, 400);
  });
  await care.close();
});

test('test-summary HTTP endpoint uses local guards, strict input, request replay, and cooldown', async () => {
  const sent = [];
  const care = createCareService({
    store: createMemoryCareStore(), clock, token: 'fake-token', chatId: 'fake-chat',
    transport: async (text, meta) => { sent.push({ text, meta }); return { kind: 'sent' }; },
  });
  await care.init();
  await withServer(care, async base => {
    const status = await (await fetch(`${base}/api/care`)).json();
    const path = `${base}/api/care/summary/test`;
    const requestId = randomUUID();
    const body = { requestId, language: 'en' };
    assert.equal((await fetch(path, post(body))).status, 403, 'mutation capability is required');
    assert.equal((await fetch(path, post(body, status.csrfToken, { 'Sec-Fetch-Site': 'cross-site' }))).status, 403);

    const response = await fetch(path, post(body, status.csrfToken));
    assert.equal(response.status, 200);
    const first = await response.json();
    assert.deepEqual(Object.keys(first), ['testSummary']);
    assert.deepEqual(first.testSummary, {
      status: 'sent', at: '2026-12-12T14:00:00.000Z', requestId, retryAfterSeconds: 60,
    });
    assert.equal(sent.length, 1);
    assert.equal(sent[0].meta.kind, 'test-summary');
    assert.deepEqual(Object.keys(sent[0].meta), ['kind', 'language']);
    assert.match(sent[0].text, /^Thumbi — TEST SUMMARY/);

    const replay = await fetch(path, post({ requestId, language: 'ml' }, status.csrfToken));
    assert.deepEqual(await replay.json(), first);
    assert.equal(sent.length, 1, 'replay does not send again');
    assert.equal((await fetch(path, post({ requestId: randomUUID(), language: 'en', text: 'caller content' }, status.csrfToken))).status, 400);
    assert.equal((await fetch(path, post({ requestId: randomUUID(), language: 'xx' }, status.csrfToken))).status, 400);
    const cooledDown = await fetch(path, post({ requestId: randomUUID(), language: 'en' }, status.csrfToken));
    assert.equal(cooledDown.status, 429);
    assert.deepEqual(await cooledDown.json(), { error: 'rate-limit' });
    assert.equal(sent.length, 1);

    const redacted = await (await fetch(`${base}/api/care`)).json();
    assert.deepEqual(Object.keys(redacted.testSummary), ['status', 'at', 'requestId', 'retryAfterSeconds']);
    assert.equal(redacted.testSummary.status, 'sent');
    assert.ok(!JSON.stringify(redacted.testSummary).includes('fake-token'));
    assert.ok(!JSON.stringify(redacted.testSummary).includes('chat'));
  });
  await care.close();
});

test('care API stays unavailable when createApp receives no care service', async () => {
  await withServer(null, async base => {
    assert.equal((await fetch(`${base}/api/care`)).status, 404);
    assert.equal((await fetch(`${base}/api/care/events`, { method: 'POST' })).status, 404);
  });
});

test('real browser client contract accepts startup language and fractional completed-check timing', async () => {
  const care = makeCare();
  await care.init();
  await withServer(care, async base => {
    const client = createCareClient({ fetchImpl: (url, options) => fetch(base + url, options) });
    await client.post('/api/care/events', { id: randomUUID(), type: 'language', language: 'ml', value: null });
    await client.post('/api/care/events', { id: randomUUID(), type: 'reminders', language: 'ml', value: { occurrences: [
      { id: 'fictional-medicine', kind: 'medicine', dueAt: '2026-12-12T12:00:00.000Z', taken: true },
    ] } });
    await client.post('/api/care/events', { id: randomUUID(), type: 'recall', language: 'ml', value: { records: [
      { question: 'day', correct: true, delaySeconds: 2.5, repeated: false },
      { question: 'family', correct: null, delaySeconds: 8.7, repeated: false },
      { question: 'meal', correct: null, delaySeconds: 11.1, repeated: false },
    ] } });
    await client.post('/api/care/events', { id: randomUUID(), type: 'mood', language: 'ml', value: 'good' });
    const status = await client.status();
    assert.equal(status.language, 'ml');
    assert.equal(status.today.mood, 'good');
    assert.equal(status.today.medicines.confirmed, 1);
    assert.equal(status.week.at(-1).recall.checks, 1);
    assert.equal(Math.round(status.week.at(-1).recall.delayTotal * 10), 223);
    assert.ok(!JSON.stringify(status).includes('answer'));
  });
  await care.close();
});
