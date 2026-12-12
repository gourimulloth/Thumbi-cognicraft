import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTodayDate } from '../public/date.js';

test('large date display uses only the selected language and the local weekday', () => {
  const now = new Date(2026, 11, 12, 10, 0);
  assert.equal(formatTodayDate('en', now), 'Saturday, December 12, 2026');
  assert.equal(formatTodayDate('ml', now), 'ശനി, ഡിസംബർ 12, 2026');
});

test('date and weekday roll over correctly after midnight', () => {
  assert.equal(formatTodayDate('en', new Date(2026, 11, 13, 0, 0)), 'Sunday, December 13, 2026');
  assert.equal(formatTodayDate('ml', new Date(2027, 0, 1, 0, 0)), 'വെള്ളി, ജനുവരി 1, 2027');
});
