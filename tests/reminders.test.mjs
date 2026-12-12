import test from 'node:test';
import assert from 'node:assert/strict';
import { createTakenRecord, getOccurrenceKey, isReminderDue, normalizeReminders } from '../public/reminders.js';

const reminder = { id: 'r1', kind: 'medicine', time: '08:30', enabled: true };
const todayAt = (hours, minutes) => new Date(2026, 11, 12, hours, minutes, 0);

test('normalizes reminders, sorts by time, and rejects invalid entries', () => {
  const entries = normalizeReminders([
    { id: 'meal', kind: 'meal', time: '12:00' },
    reminder,
    { id: 'bad-kind', kind: 'water', time: '09:00' },
    { id: 'bad-time', kind: 'meal', time: '25:00' },
    null,
  ]);
  assert.deepEqual(entries.map(item => item.id), ['r1', 'meal']);
});

test('reminder becomes due only during its configured local minute', () => {
  assert.equal(isReminderDue(reminder, todayAt(8, 30)), true);
  assert.equal(isReminderDue(reminder, todayAt(8, 31)), false);
  assert.equal(isReminderDue({ ...reminder, enabled: false }, todayAt(8, 30)), false);
});

test('each reminder occurrence can fire only once per local calendar day', () => {
  const now = todayAt(8, 30);
  const key = getOccurrenceKey(reminder.id, now);
  assert.equal(isReminderDue(reminder, now, []), true);
  assert.equal(isReminderDue(reminder, now, [key]), false);
  const tomorrow = new Date(2026, 11, 13, 8, 30, 0);
  assert.notEqual(key, getOccurrenceKey(reminder.id, tomorrow));
  assert.equal(isReminderDue(reminder, tomorrow, [key]), true);
});

test('taken acknowledgement creates a local date and time record for the selected reminder', () => {
  const record = createTakenRecord({ ...reminder, time: '08:30' }, todayAt(8, 34));
  assert.deepEqual(record, {
    reminderId: 'r1',
    kind: 'medicine',
    time: '08:30',
    day: '2026-12-12',
    takenAt: '08:34',
  });
  assert.equal(createTakenRecord({ ...reminder, kind: 'water' }, todayAt(8, 34)), null);
});
