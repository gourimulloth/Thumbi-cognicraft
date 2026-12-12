import test from 'node:test';
import assert from 'node:assert/strict';
import { CALM_COPY, CALM_TIME_KEY, CALM_PREVIEW_KEY, DEFAULT_CALM_TIME, CALM_RATE, CALM_VOLUME, validCalmTime, getCalmTime, saveCalmTime, isCalmTime, calmVoiceSettings, requestCalmPreview, consumeCalmPreview } from '../public/calm-mode.js';

function memoryStorage() {
  const data = new Map();
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
}

test('calm time defaults to 4 PM, accepts only HH:mm, and preserves unrelated storage', () => {
  const storage = memoryStorage();
  storage.setItem('thumbi-daily-routine', 'unchanged');
  assert.equal(DEFAULT_CALM_TIME, '16:00');
  assert.equal(getCalmTime(storage), '16:00');
  for (const time of ['00:00', '16:00', '23:59']) assert.equal(validCalmTime(time), true);
  for (const time of ['', '4:00', '24:00', '16:60', 1600, null]) {
    assert.equal(saveCalmTime(time, storage), false);
  }
  assert.equal(saveCalmTime('17:30', storage), true);
  assert.equal(getCalmTime(storage), '17:30');
  assert.equal(storage.getItem('thumbi-daily-routine'), 'unchanged');
  storage.setItem(CALM_TIME_KEY, 'invalid');
  assert.equal(getCalmTime(storage), '16:00');
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(getCalmTime(blocked), '16:00');
  assert.equal(saveCalmTime('17:30', blocked), false);
});

test('calm mode starts at the saved local minute and resets after midnight', () => {
  const at = (hours, minutes) => new Date(2026, 11, 12, hours, minutes);
  assert.equal(isCalmTime('16:00', at(15, 59)), false);
  assert.equal(isCalmTime('16:00', at(16, 0)), true);
  assert.equal(isCalmTime('16:00', at(23, 59)), true);
  assert.equal(isCalmTime('16:00', at(0, 0)), false);
  assert.equal(isCalmTime('17:30', at(17, 29)), false);
  assert.equal(isCalmTime('17:30', at(17, 30)), true);
  assert.equal(isCalmTime('bad', at(16, 0)), true);
});

test('preview is one-time, expires safely, and cannot change the saved schedule', () => {
  const storage = memoryStorage();
  storage.setItem(CALM_TIME_KEY, '17:30');
  assert.equal(requestCalmPreview(storage, 1000000), true);
  assert.equal(consumeCalmPreview(storage, 1000001), true);
  assert.equal(storage.getItem(CALM_PREVIEW_KEY), null);
  assert.equal(consumeCalmPreview(storage, 1000002), false);
  assert.equal(storage.getItem(CALM_TIME_KEY), '17:30');
  requestCalmPreview(storage, 1000000);
  assert.equal(consumeCalmPreview(storage, 1300000), false);
  requestCalmPreview(storage, 1000000);
  assert.equal(consumeCalmPreview(storage, 999999), false);
  storage.setItem(CALM_PREVIEW_KEY, 'bad');
  assert.equal(consumeCalmPreview(storage, 1000000), false);
  assert.equal(requestCalmPreview({ setItem() { throw new Error('blocked'); } }), false);
});

test('calm voice overrides rate and volume only, without mutating normal preferences', () => {
  const settings = { voiceURI: 'chosen', pitch: 1.3, rate: 0.85 };
  assert.equal(calmVoiceSettings(false, settings), settings);
  assert.deepEqual(calmVoiceSettings(true, settings), { voiceURI: 'chosen', pitch: 1.3, rate: CALM_RATE, volume: CALM_VOLUME });
  assert.equal(settings.rate, 0.85);
  assert.ok(!('volume' in settings));
  assert.ok(CALM_RATE < 0.85 && CALM_VOLUME < 1);
});

test('all calm-mode copy follows one language at a time', () => {
  assert.equal(CALM_COPY.en.question, 'Would you like music or to look at photos?');
  assert.equal(CALM_COPY.en.preview, 'Preview calm mode');
  assert.deepEqual(Object.keys(CALM_COPY.en), Object.keys(CALM_COPY.ml));
  assert.ok(Object.values(CALM_COPY.ml).every(text => !/[A-Za-z]/.test(text)));
  assert.ok(Object.values(CALM_COPY.en).every(text => !/[\u0d00-\u0d7f]/.test(text)));
});
