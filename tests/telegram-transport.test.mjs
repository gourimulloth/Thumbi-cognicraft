import test from 'node:test';
import assert from 'node:assert/strict';
import { createTelegramTransport } from '../server/care.mjs';

test('Telegram transport sends only fixed destination text and treats malformed or network outcomes as uncertain', async () => {
  const captured = [];
  let response = Response.json({ ok: true, result: { message_id: 1 } });
  const send = createTelegramTransport({ token: 'fake-bot-token', chatId: 'fake-family-chat', fetchImpl: async (url, options) => {
    captured.push({ url, options }); return response;
  } });
  assert.deepEqual(await send('Fictional test message'), { kind: 'sent' });
  assert.equal(captured[0].url, 'https://api.telegram.org/botfake-bot-token/sendMessage');
  assert.deepEqual(JSON.parse(captured[0].options.body), { chat_id: 'fake-family-chat', text: 'Fictional test message', disable_web_page_preview: true });
  response = new Response('gateway incomplete', { status: 200 });
  assert.equal((await send('test')).kind, 'uncertain');
  response = new Response('gateway error', { status: 502 });
  assert.equal((await send('test')).kind, 'uncertain');
  response = Response.json({ ok: false, error_code: 429, parameters: { retry_after: 7 } }, { status: 429 });
  assert.deepEqual(await send('test'), { kind: 'retry', status: 429, retryAfterSeconds: 7 });
  response = Response.json({ ok: false, error_code: 403 }, { status: 403 });
  assert.equal((await send('test')).kind, 'failed');
  const offline = createTelegramTransport({ token: 'fake', chatId: 'fake', fetchImpl: async () => { throw new TypeError('offline'); } });
  assert.equal((await offline('test')).kind, 'uncertain');
});
