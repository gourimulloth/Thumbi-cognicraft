import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { createApp } from '../server/app.mjs';
import { createPhotoStore } from '../server/photos.mjs';

const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');

test('Talk mascot and shared logo/favicon URLs serve the existing elephant PNG assets', async () => {
  const server = createApp({ apiKey: '', photoStore: createPhotoStore({ filePath: null }) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const home = await (await fetch(base)).text();
    const mascot = home.match(/<button id="avatar-frame"[\s\S]*?<img src="([^"]+)"/);
    assert.ok(mascot, 'Talk retains the tappable mascot button and image');
    assert.match(mascot[1], /^\/thumbi-avatar\.png\?v=/);
    for (const path of [mascot[1], '/mascot-icon.png']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 200, path);
      assert.match(response.headers.get('content-type'), /^image\/png/);
      const bytes = Buffer.from(await response.arrayBuffer());
      assert.deepEqual(bytes.subarray(0, 8), pngSignature);
      assert.ok(bytes.readUInt32BE(16) >= 256 && bytes.readUInt32BE(20) >= 256);
    }
    for (const route of ['/', '/family', '/about']) {
      const html = await (await fetch(base + route)).text();
      assert.match(html, /<img class="brand-mark" src="\/mascot-icon\.png" alt=""/);
      assert.match(html, /<link rel="icon" href="\/mascot-icon\.png" type="image\/png">/);
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('configured app icon uses the same elephant PNG as the visible logo', async () => {
  const config = await readFile(new URL('../app.config.ts', import.meta.url), 'utf8');
  assert.match(config, /logoUrl: "\.\/assets\/images\/icon\.png"/);
  const appIcon = await readFile(new URL('../assets/images/icon.png', import.meta.url));
  const logoIcon = await readFile(new URL('../public/mascot-icon.png', import.meta.url));
  assert.deepEqual(appIcon, logoIcon);
  assert.deepEqual(appIcon.subarray(0, 8), pngSignature);
  assert.equal(appIcon.readUInt32BE(16), 512);
  assert.equal(appIcon.readUInt32BE(20), 512);
});
