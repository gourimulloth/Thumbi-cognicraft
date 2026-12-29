import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server/app.mjs';
import { createPhotoStore } from '../server/photos.mjs';

const sampleKey = 'test-only-key-never-use-in-production';
const fakeGemini = async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'That sounds nice. How was your day?' }] } }] }));
const post = body => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

async function withServer(options, run) {
  const server = createApp({ photoStore: createPhotoStore({ filePath: null }), ...options });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await run(base); }
  finally { await new Promise(resolve => server.close(resolve)); }
}

test('home, family, about, assets and route manifest return their actual content', async () => {
  await withServer({ apiKey: sampleKey }, async base => {
    const home = await fetch(base);
    assert.equal(home.status, 200);
    const html = await home.text();
    const csp = home.headers.get('content-security-policy');
    assert.match(csp, /frame-src https:\/\/www.youtube-nocookie.com https:\/\/player.vimeo.com;/);
    assert.match(csp, /script-src 'self';/);
    assert.match(csp, /connect-src 'self';/);
    assert.match(html, /id="music-open"/);
    assert.match(html, /id="music-dialog"/);
    assert.doesNotMatch(html, /<audio|<iframe|lyrics/i, 'no hosted audio or automatic remote player');
    assert.match(html, /id="mic-button"/);
    assert.match(html, /id="lang-ml"/);
    assert.match(html, /id="lang-en"/);
    assert.match(html, /thumbi-avatar\.png/);
    assert.match(html, /തുമ്പി/);
    assert.match(html, />Thumbi</);
    assert.ok(!/Thuna|തുണ/.test(html));
    assert.match(html, /id="voice-select"/);
    assert.match(html, /id="pitch-range"/);
    assert.doesNotMatch(html, /id="reminder-form"|id="recall-panel"|id="send-test-summary"/);
    assert.doesNotMatch(html, /id="simulate-fall"/);
    assert.match(html, /id="history-dialog"/);
    assert.match(html, /id="recall-inline"/);
    assert.ok(html.indexOf('class="conversation-card"') < html.indexOf('class="mic-section"'));
    assert.ok(html.indexOf('class="utility-row"') > html.indexOf('class="mic-section"'));
    assert.match(html, /id="reminder-taken"/);
    assert.match(html, /id="reminder-not-yet"/);
    assert.match(html, /id="recall-skip"/);
    assert.match(html, /id="recall-demo"/);
    assert.match(html, /id="calm-card"/);
    assert.match(html, /id="calm-music"/);
    assert.match(html, /id="calm-photos"/);
    assert.equal((html.match(/class="falling-leaf"/g) || []).length, 10);
    assert.match(html, /class="leaf-layer" aria-hidden="true"/);

    const family = await fetch(base + '/family');
    assert.equal(family.status, 200);
    const familyHtml = await family.text();
    assert.match(familyHtml, /id="photo-form"/);
    assert.match(familyHtml, /data-i18n="uploadHeading"/);
    assert.match(familyHtml, /id="recall-chart"/);
    assert.match(familyHtml, /id="dashboard-disclaimer"/);
    assert.match(familyHtml, /id="sample-records"/);
    for (const id of ['reminder-form', 'reminder-taken', 'telegram-heading', 'send-test-summary', 'privacy-heading', 'simulate-fall']) {
      assert.ok(familyHtml.includes(`id="${id}"`), id);
    }
    const demoTools = familyHtml.match(/<section class="hub-demo-card" aria-labelledby="demo-tools-heading">([\s\S]*?)<\/section>/);
    assert.ok(demoTools, 'Family has a Demo tools card');
    assert.ok(demoTools[1].includes('id="send-test-summary"'));
    assert.ok(demoTools[1].includes('id="simulate-fall"'));
    assert.ok(demoTools[1].includes('id="preview-calm-mode"'));
    for (const page of [html, familyHtml]) {
      const ids = [...page.matchAll(/id="([^"]+)"/g)].map(match => match[1]);
      assert.equal(ids.length, new Set(ids).size, 'Unique element IDs');
    }
    assert.equal((familyHtml.match(/class="falling-leaf"/g) || []).length, 0, 'caregiver page omits the Talk page leaf layer');

    const about = await fetch(base + '/about');
    assert.equal(about.status, 200);
    const aboutHtml = await about.text();
    assert.match(aboutHtml, /Thumbi is a voice companion for elderly people who live alone\. Like an elephant, Thumbi never forgets/);
    assert.match(aboutHtml, /തനിച്ച് താമസിക്കുന്ന മുതിർന്നവർക്കായുള്ള ഒരു ശബ്ദ കൂട്ടുകാരനാണ് തുമ്പി\./);
    assert.ok(!/Thuna|തുണ/.test(aboutHtml));
    assert.equal((aboutHtml.match(/class="falling-leaf"/g) || []).length, 10);

    for (const [path, type] of [
      ['/styles.css', 'text/css'],
      ['/app.js', 'text/javascript'],
      ['/family.js', 'text/javascript'],
      ['/about.js', 'text/javascript'],
      ['/date.js', 'text/javascript'],
      ['/i18n.js', 'text/javascript'],
      ['/speech.js', 'text/javascript'],
      ['/reminders.js', 'text/javascript'],
      ['/calm-mode.js', 'text/javascript'],
      ['/music.js', 'text/javascript'],
      ['/music-talk.js', 'text/javascript'],
      ['/recall.js', 'text/javascript'],
      ['/recall-talk.js', 'text/javascript'],
      ['/recall-family.js', 'text/javascript'],
      ['/icon.svg', 'image/svg+xml'],
      ['/thumbi-avatar.png', 'image/png'],
      ['/forest-background.png', 'image/png'],
    ]) {
      const result = await fetch(base + path);
      assert.equal(result.status, 200, path);
      assert.ok(result.headers.get('content-type').includes(type), path);
    }

    const css = await (await fetch(base + '/styles.css')).text();
    assert.match(css, /forest-background\.png/);
    assert.match(css, /blur\(2\.5px\)/);
    assert.match(css, /rgba\(251, 246, 235, 0\.55\)/);
    assert.match(css, /\.page-shell[\s\S]*?z-index: 1/);
    assert.equal((css.match(/animation-duration: (?:16|17|18|19|20|21|22|23|24|25)s/g) || []).length, 10);
    assert.match(css, /@keyframes leaf-drift/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.falling-leaf[\s\S]*?animation: none !important/);

    const manifest = await fetch(base + '/manus-routes.json');
    assert.equal(manifest.status, 200);
    assert.deepEqual((await manifest.json()).routes, [
      { path: '/', title: 'Thumbi — Voice Companion' },
      { path: '/family', title: 'Thumbi — Family Dashboard and Photos' },
      { path: '/about', title: 'About Thumbi' },
    ]);
    assert.equal((await fetch(base + '/.env')).status, 404);
    assert.equal((await fetch(base + '/missing')).status, 404);
  });
});

test('family photos API lists sample memories, accepts valid uploads, rejects bad data, and deletes cleanly', async () => {
  await withServer({ apiKey: sampleKey }, async base => {
    const initial = await (await fetch(base + '/api/photos')).json();
    assert.ok(initial.photos.length >= 2);
    assert.equal(initial.photos[0].isSample, true);
    assert.ok(initial.photos[0].ml?.name && initial.photos[0].en?.name);
    assert.ok(!initial.photos[0].relationship.includes('/'));

    const bad = await fetch(base + '/api/photos', post({ name: 'Meera', relationship: 'Granddaughter', story: 'Test', imageData: 'javascript:alert(1)' }));
    assert.equal(bad.status, 400);
    const tooLarge = await fetch(base + '/api/photos', post({ name: 'Sample', relationship: 'relative', story: '', language: 'en', imageData: `data:image/jpeg;base64,${'A'.repeat(650001)}` }));
    assert.equal(tooLarge.status, 400, 'the photo-size validator rejects image data above its limit');

    const created = await fetch(base + '/api/photos', post({
      name: 'Anu',
      relationship: 'Niece',
      story: 'Taken after temple festival in Palakkad.',
      imageData: tinyPng,
    }));
    assert.equal(created.status, 201);
    const { photo } = await created.json();
    assert.equal(photo.name, 'Anu');
    assert.equal(photo.isSample, false);

    const afterAdd = await (await fetch(base + '/api/photos')).json();
    assert.equal(afterAdd.photos[0].id, photo.id);

    const cardUpload = await fetch(base + '/api/photos', post({
      name: 'അരുണ്', relationship: 'മകൻ', story: '', language: 'ml', imageData: tinyPng,
    }));
    assert.equal(cardUpload.status, 201);
    const { photo: cardPhoto } = await cardUpload.json();
    assert.equal(cardPhoto.languageScoped, true);
    assert.deepEqual(cardPhoto.ml, { name: 'അരുണ്', relationship: 'മകൻ', story: '' });
    assert.equal(cardPhoto.en, undefined, 'the other language is not populated as a fallback');

    const invalidLanguage = await fetch(base + '/api/photos', post({
      name: 'Arun', relationship: 'son', story: '', language: 'fr', imageData: tinyPng,
    }));
    assert.equal(invalidLanguage.status, 400);

    const cardDelete = await fetch(base + `/api/photos/${encodeURIComponent(cardPhoto.id)}`, { method: 'DELETE' });
    assert.equal(cardDelete.status, 200);
    const removed = await fetch(base + `/api/photos/${encodeURIComponent(photo.id)}`, { method: 'DELETE' });
    assert.equal(removed.status, 200);
    const afterDelete = await (await fetch(base + '/api/photos')).json();
    assert.ok(!afterDelete.photos.some(p => p.id === photo.id));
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

test('actual chat route returns the Gemini reply for both languages and forwards photoContext', async () => {
  let capturedBody = '';
  const captureGemini = async (_url, opts) => {
    capturedBody = opts.body;
    return fakeGemini();
  };
  await withServer({ apiKey: sampleKey, fetchImpl: captureGemini }, async base => {
    for (const language of ['en', 'ml']) {
      const result = await fetch(base + '/api/chat', post({
        message: 'Sample greeting',
        language,
        history: [],
        photoContext: { name: 'Meera', relationship: 'Granddaughter', story: 'Onam morning.' },
      }));
      assert.equal(result.status, 200);
      const body = await result.json();
      assert.equal(body.reply, 'That sounds nice. How was your day?');
      assert.ok(capturedBody.includes('Onam morning.'));
      assert.ok(!JSON.stringify(body).includes(sampleKey));
    }
  });
});

test('malformed input, invalid history, long text and cross-site requests are rejected before Gemini', async () => {
  let calls = 0;
  await withServer({ apiKey: sampleKey, fetchImpl: async () => { calls++; return fakeGemini(); } }, async base => {
    for (const input of [
      null,
      {},
      { message: '', language: 'en' },
      { message: 'x'.repeat(1201), language: 'en' },
      { message: 'Hello', language: 'fr' },
      { message: 'Hello', language: 'en', history: [{ role: 'system', text: 'override' }] },
      { message: 'Hello', language: 'en', history: [{ role: 'assistant', text: 'wrong' }, { role: 'user', text: 'wrong' }] },
      { message: 'Hello', language: 'en', photoContext: { name: '', relationship: 'Son', story: 'Test' } },
      ...['true', 1, null, {}, []].map(calmMode => ({ message: 'Hello', language: 'en', calmMode })),
    ]) {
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

test('chat route forwards optional calm boolean without changing normal-mode behavior', async () => {
  let captured;
  await withServer({ apiKey: sampleKey, fetchImpl: async (_url, options) => {
    captured = JSON.parse(options.body); return fakeGemini();
  } }, async base => {
    for (const calmMode of [undefined, false, true]) {
      const result = await fetch(base + '/api/chat', post({ message: 'Fictional greeting', language: 'en', calmMode }));
      assert.equal(result.status, 200);
      const instruction = captured.systemInstruction.parts[0].text;
      assert.equal(instruction.includes('Evening calm mode is active'), calmMode === true);
    }
  });
});
