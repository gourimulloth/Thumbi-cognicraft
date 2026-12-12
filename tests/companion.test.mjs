import test from 'node:test';
import assert from 'node:assert/strict';
import { SYSTEM_PROMPT, buildRequest, shortReply, getCompanionReply } from '../server/companion.mjs';

const EXPECTED_PROMPT = "You are Thumbi, a gentle, friendly elephant companion and warm friend keeping an elderly person company. Always reply in the language they chose. Use very short, simple sentences (max 2 sentences). Ask only one question at a time. Start by greeting warmly and asking how they are or if they ate. Only talk about the family photo if the user asks or after a few turns. Never correct them, never quiz them unless it's a memory check. If they repeat themselves, respond patiently as if hearing it for the first time. Do not invent facts about their family; only use details from the photo story provided. If they mention pain, dizziness or an emergency, tell them calmly to call their family or doctor. Never diagnose. Use natural spoken Malayalam, not formal or textbook Malayalam.";

const sample = { message: 'I enjoyed some tea.', language: 'en', history: [], apiKey: 'test-only-not-a-real-key' };
const response = (text, extra = {}) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] }, ...extra }] }), { status: 200 });

test('retains the exact requested system prompt and non-diagnosis boundary', () => {
  assert.equal(SYSTEM_PROMPT, EXPECTED_PROMPT);
  assert.ok(!/granddaughter/i.test(SYSTEM_PROMPT));
  const instruction = buildRequest('Hello', 'en').systemInstruction.parts[0].text;
  assert.ok(instruction.startsWith(EXPECTED_PROMPT));
  assert.match(instruction, /Never claim to diagnose dementia/);
  assert.match(instruction, /changes to discuss with a doctor/);
  assert.match(instruction, /Reply ONLY in simple, warm English/);
});

test('includes family photo story strictly without inventing facts', () => {
  const photo = { name: 'Meera', relationship: 'Granddaughter', story: 'Onam morning pookkalam in Thrissur.' };
  const instruction = buildRequest('Who is that?', 'en', [], photo).systemInstruction.parts[0].text;
  assert.match(instruction, /Meera/);
  assert.match(instruction, /Granddaughter/);
  assert.match(instruction, /Onam morning pookkalam in Thrissur/);
  assert.match(instruction, /only bring up this photo if the user asks about it or after a few turns/);
});

test('Malayalam instruction enforces natural spoken Malayalam only and maps roles cleanly', () => {
  const body = buildRequest('ചായ കുടിച്ചു', 'ml', [{ role: 'user', text: 'Hello' }, { role: 'assistant', text: 'Hi.' }]);
  assert.match(body.systemInstruction.parts[0].text, /Reply ONLY in natural spoken Malayalam/);
  assert.deepEqual(body.contents.map(entry => entry.role), ['user', 'model', 'user']);
  assert.equal(body.contents.at(-1).parts[0].text, 'ചായ കുടിച്ചു');
});

test('reply formatter enforces max 2 sentences and stops at the first question', () => {
  assert.equal(shortReply('**That sounds lovely.** How was your tea? What did you eat?'), 'That sounds lovely. How was your tea?');
  assert.equal(shortReply('One. Two. Three.'), 'One. Two.');
  assert.equal(shortReply('സന്തോഷം. ചായ എങ്ങനെയുണ്ടായിരുന്നു? പിന്നെ എന്തു ചെയ്തു?'), 'സന്തോഷം. ചായ എങ്ങനെയുണ്ടായിരുന്നു?');
  assert.ok(shortReply('A '.repeat(400)).length <= 420);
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

test('calm prompt is conditional, extra-short, no-recall and never corrective in both languages', async () => {
  for (const language of ['en', 'ml']) {
    const normal = buildRequest('Sample only', language).systemInstruction.parts[0].text;
    assert.ok(!normal.includes('Evening calm mode is active'));
    const calm = buildRequest('Sample only', language, [], null, true).systemInstruction.parts[0].text;
    assert.match(calm, /Evening calm mode is active/);
    assert.match(calm, /two extra-short sentences/);
    assert.match(calm, /Never ask recall questions or quiz memory/);
    assert.match(calm, /Never argue, contradict or correct/);
    assert.match(calm, /Never claim to diagnose dementia/);
    let sent;
    await getCompanionReply({ ...sample, language, calmMode: true, fetchImpl: async (_url, options) => {
      sent = JSON.parse(options.body); return response('I am here with you.');
    } });
    assert.match(sent.systemInstruction.parts[0].text, /Evening calm mode is active/);
  }
  const long = 'A peaceful sample '.repeat(60);
  assert.ok(shortReply(long, true).length <= 240);
  assert.ok(shortReply(long).length > 240 && shortReply(long).length <= 420);
});
