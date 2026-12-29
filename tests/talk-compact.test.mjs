import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../public/', import.meta.url);

test('Talk compact styles keep readable minimums, caregiver-style cards and responsive phone rules', async () => {
  const css = await readFile(new URL('styles.css', root), 'utf8');
  const html = await readFile(new URL('index.html', root), 'utf8');
  const marker = '/* User-requested Talk-only compact typography and caregiver-style cards. */';
  const compact = css.slice(css.indexOf(marker));
  assert.ok(css.includes(marker), 'scoped Talk overrides are present');
  assert.match(compact, /\.talk-page \.page-shell \{ max-width: 1100px/);
  assert.match(compact, /\.talk-page \.reply-text \{ font-size: 20px/);
  assert.match(compact, /\.talk-page \.routine-slot-label, \.talk-page \.routine-slot-name \{ font-size: 20px/);
  assert.match(compact, /\.talk-page \.action-button,[\s\S]*?font-size: 18px/);
  assert.match(compact, /\.talk-page \.mic-button \{ min-height: 64px/);
  assert.match(compact, /\.talk-page \.routine-slot-time, \.talk-page \.routine-card-hint \{ font-size: 16px/);
  assert.match(compact, /border-radius: 16px;[\s\S]*?background: var\(--card\);[\s\S]*?box-shadow:/);
  assert.match(compact, /@media \(max-width: 640px\)/);
  assert.match(compact, /\.talk-page \.page-shell \{ padding: 6px 12px 20px; \}/);
  assert.match(css, /\.stage \.avatar-frame \{[\s\S]*?height: min\(40vh, 480px\)/, 'the existing large elephant sizing remains in place');
  assert.match(html, /id="avatar-frame"[\s\S]*?<img src="\/thumbi-avatar\.png/);
});
