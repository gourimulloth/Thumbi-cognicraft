import test from 'node:test';
import assert from 'node:assert/strict';
import { SYSTEM_PROMPT, buildRequest, shortReply, getCompanionReply } from '../server/companion.mjs';

const sample = { message: 'I enjoyed some tea.', language: 'en', history: [], apiKey: 'test-only-not-a-real-key' };
const response = (text, extra = {}) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] }, ...extra }] }), { status: 200 });

test('retains Thuna granddaughter personality and non-diagnosis boundary', () => {
  assert.match(SYSTEM_PROMPT, /warm, kind granddaughter/);
  assert.match(SYSTEM_PROMPT, /Ask one question at a time/);
  assert.match(SYSTEM_PROMPT, /Never correct them/);
  const instruction = buildRequest('Hello', 'en').systemInstruction.parts[0].text;
  assert.ok(instruction.startsWith(SYSTEM_PROMPT));
  assert.match(instruction, /Never claim to diagnose dementia/);
  assert.match(instruction, /changes to discuss with a doctor/);
  assert.match(instruction, /simple, natural English/);
});

test('includes family photo story gently as reminiscence background when provided', () => {
  const photo = { name: 'Meera', relationship: 'Granddaughter', story: 'Onam morning pookkalam in Thrissur.' };
  const instruction = buildRequest('Who is that?', 'en', [], photo).systemInstruction.parts[0].text;
  assert.match(instruction, /Meera/);
  assert.match(instruction, /Granddaughter/);
  assert.match(instruction, /Onam morning pookkalam in Thrissur/);
  assert.match(instruction, /never quiz harshly/);
});

test('Malayalam instruction and bounded conversation map to Gemini roles', () => {
  const body = buildRequest('ചായ കുടിച്ചു', 'ml', [{ role: 'user', text: 'Hello' }, { role: 'assistant', text: 'Hi.' }]);
  assert.match(body.systemInstruction.parts[0].text, /Malayalam script/);
  assert.deepEqual(body.contents.map(entry => entry.role), ['user', 'model', 'user']);
  assert.equal(body.contents.at(-1).parts[0].text, 'ചായ കുടിച്ചു');
});

test('reply formatter preserves the first question and excludes additional questions', () => {
  assert.equal(shortReply('**That sounds lovely.** How was your tea? What did you eat?'), 'That sounds lovely. How was your tea?');
  assert.equal(shortReply('സന്തോഷം. ചായ എങ്ങനെയുണ്ടായിരുന്നു? പിന്നെ എന്തു ചെയ്തു?'), 'സന്തോഷം. ചായ എങ്ങനെയുണ്ടായിരുന്നു?');
  assert.ok(shortReply('A '.repeat(400)).length <= 500);
});

test('actual provider call uses only the server key header and a plain Gemini request', async () => {
  let request;
  const reply = await getCompanionReply({ ...sample, fetchImpl: async (url, options) => {
    request = { url, options };
    return response('That sounds peaceful. Did you enjoy it?');
  } });
  assert.equal(reply, 'That sounds peaceful. Did you enjoy it?');
  assert.match(request.url, /gemini-3\.5-flash-lite:generateContent$/);
  assert.ok(!request.url.includes(sample.apiKey));
  assert.equal(request.options.headers['x-goog-api-key'], sample.apiKey);
  assert.ok(!request.options.body.includes(sample.apiKey));
});

test('never fabricates a reply when Gemini is missing, rate-limited, blocked or unavailable', async () => {
  await assert.rejects(getCompanionReply({ ...sample, apiKey: '' }), error => error.code === 'not-configured');
  await assert.rejects(getCompanionReply({ ...sample, fetchImpl: async () => new Response('{}', { status: 429 }) }), error => error.code === 'quota');
  await assert.rejects(getCompanionReply({ ...sample, fetchImpl: async () => response('Filtered', { finishReason: 'SAFETY' }) }), error => error.code === 'blocked-reply');
  await assert.rejects(getCompanionReply({ ...sample, fetchImpl: async () => { throw new TypeError('network'); } }), error => error.code === 'network');
  await assert.rejects(getCompanionReply({ ...sample, fetchImpl: async () => { throw new DOMException('Timed out', 'TimeoutError'); } }), error => error.code === 'timeout');
  await assert.rejects(getCompanionReply({ ...sample, fetchImpl: async () => response('') }), error => error.code === 'empty-reply');
});

test('thinking text is never exposed as the spoken reply', async () => {
  const fetchImpl = async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ thought: true, text: 'Private thinking' }, { text: 'I’m here with you.' }] } }] }));
  assert.equal(await getCompanionReply({ ...sample, fetchImpl }), 'I’m here with you.');
});
