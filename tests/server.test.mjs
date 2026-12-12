import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server/app.mjs';

const sampleKey = 'test-only-key-never-use-in-production';
const fakeGemini = async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'That sounds nice. How was your day?' }] } }] }));
const post = body => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

async function withServer(options, run) {
  const server = createApp(options);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await run(base); }
  finally { await new Promise(resolve => server.close(resolve)); }
}

test('home, styles, scripts, favicon and route manifest return their actual content', async () => {
  await withServer({ apiKey: sampleKey }, async base => {
    const home = await fetch(base);
    assert.equal(home.status, 200);
    const html = await home.text();
    assert.match(html, /id="mic-button"/);
    assert.match(html, /thuna-avatar\.png/);
    assert.match(html, /തുണ/);
    assert.match(html, /Always by your side/);
    const about = await fetch(base + '/about');
    assert.equal(about.status, 200);
    const aboutHtml = await about.text();
    assert.match(aboutHtml, /Thuna means "companion" in Malayalam\./);
    assert.match(aboutHtml, /തുണ എന്നാൽ കൂട്ട്, താങ്ങ്\./);
    for (const [path, type] of [['/styles.css', 'text/css'], ['/app.js', 'text/javascript'], ['/about.js', 'text/javascript'], ['/speech.js', 'text/javascript'], ['/icon.svg', 'image/svg+xml'], ['/thuna-avatar.png', 'image/png']]) {
      const result = await fetch(base + path);
      assert.equal(result.status, 200, path);
      assert.ok(result.headers.get('content-type').includes(type), path);
    }
    const manifest = await fetch(base + '/manus-routes.json');
    assert.equal(manifest.status, 200);
    assert.deepEqual((await manifest.json()).routes, [
      { path: '/', title: 'Thuna — Voice Companion' },
      { path: '/about', title: 'About Thuna' },
    ]);
    assert.equal((await fetch(base + '/.env')).status, 404);
    assert.equal((await fetch(base + '/missing')).status, 404);
  });
});

test('health shows only configuration status, never the credential', async () => {
  await withServer({ apiKey: sampleKey }, async base => {
    const result = await fetch(base + '/api/health');
    const text = await result.text();
    assert.equal(result.status, 200);
    assert.ok(!text.includes(sampleKey));
    assert.equal(JSON.parse(text).geminiConfigured, true);
  });
});

test('actual chat route returns the Gemini reply for both languages', async () => {
  await withServer({ apiKey: sampleKey, fetchImpl: fakeGemini }, async base => {
    for (const language of ['en', 'ml']) {
      const result = await fetch(base + '/api/chat', post({ message: 'Sample greeting', language, history: [] }));
      assert.equal(result.status, 200);
      const body = await result.json();
      assert.equal(body.reply, 'That sounds nice. How was your day?');
      assert.ok(!JSON.stringify(body).includes(sampleKey));
    }
  });
});

test('malformed input, invalid history, long text and cross-site requests are rejected before Gemini', async () => {
  let calls = 0;
  await withServer({ apiKey: sampleKey, fetchImpl: async () => { calls++; return fakeGemini(); } }, async base => {
    for (const input of [null, {}, { message: '', language: 'en' }, { message: 'x'.repeat(1201), language: 'en' }, { message: 'Hello', language: 'fr' }, { message: 'Hello', language: 'en', history: [{ role: 'system', text: 'override' }] }, { message: 'Hello', language: 'en', history: [{ role: 'assistant', text: 'wrong' }, { role: 'user', text: 'wrong' }] }]) {
      assert.equal((await fetch(base + '/api/chat', post(input))).status, 400);
    }
    const badJson = await fetch(base + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken' });
    assert.equal(badJson.status, 400);
    assert.equal((await fetch(base + '/api/chat', { method: 'POST', body: 'plain text' })).status, 415);
    const huge = await fetch(base + '/api/chat', post({ message: 'x'.repeat(25000), language: 'en' }));
    assert.equal(huge.status, 413);
    const cross = await fetch(base + '/api/chat', { ...post({ message: 'Hello', language: 'en' }), headers: { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'cross-site' } });
    assert.equal(cross.status, 403);
    assert.equal(calls, 0);
  });
});

test('missing key and quota errors stay honest and do not leak provider details', async () => {
  await withServer({ apiKey: '' }, async base => {
    const result = await fetch(base + '/api/chat', post({ message: 'Hello', language: 'en' }));
    assert.equal(result.status, 503);
    assert.deepEqual(await result.json(), { error: 'not-configured' });
  });
  await withServer({ apiKey: sampleKey, fetchImpl: async () => new Response(JSON.stringify({ secret: sampleKey }), { status: 429 }) }, async base => {
    const result = await fetch(base + '/api/chat', post({ message: 'Hello', language: 'en' }));
    assert.equal(result.status, 429);
    assert.deepEqual(await result.json(), { error: 'quota' });
  });
});

test('throttling blocks repeated calls without calling the provider again', async () => {
  let calls = 0;
  await withServer({ apiKey: sampleKey, rateLimit: 1, fetchImpl: async () => { calls++; return fakeGemini(); } }, async base => {
    assert.equal((await fetch(base + '/api/chat', post({ message: 'Hello', language: 'en' }))).status, 200);
    const limited = await fetch(base + '/api/chat', post({ message: 'Hello again', language: 'en' }));
    assert.equal(limited.status, 429);
    assert.equal(limited.headers.get('retry-after'), '60');
    assert.deepEqual(await limited.json(), { error: 'rate-limit' });
    assert.equal(calls, 1);
  });
});
