import test from 'node:test';
import assert from 'node:assert/strict';
import { MOOD_KEY, readMoodChoice, saveMoodChoice } from '../public/mood.js';
import { LOCAL_RECALL_KEY, isPublishedLink, readLocalGlance, saveLocalRecall } from '../public/glance-data.js';
import { scoreRecallRecords } from '../public/recall.js';
const now = new Date('2026-12-13T09:00:00+05:30');
const fixture = () => {
  const map = new Map();
  return { map, storage: { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) } };
};
const records = (correct = true) => ['day', 'family', 'meal'].map(question => ({ question, correct, delaySeconds: 5, repeated: false }));

test('mood persists by India date with enum-only content and no server dependency', () => {
  const { map, storage } = fixture();
  assert.equal(readMoodChoice(storage, now), null);
  for (const mood of ['good', 'okay', 'low']) {
    assert.equal(saveMoodChoice(mood, storage, now), true);
    assert.equal(readLocalGlance(storage, now).mood, mood);
    assert.equal(readMoodChoice({ getItem: key => map.get(key) }, now), mood, 'fresh reader sees saved value');
    assert.deepEqual(JSON.parse(map.get(MOOD_KEY)), { day: '2026-12-13', mood });
  }
  assert.equal(readMoodChoice(storage, new Date('2026-12-14T09:00:00+05:30')), null);
  map.set(MOOD_KEY, JSON.stringify({ day: '2026-12-13', mood: 'good', text: 'never restore' }));
  assert.equal(readMoodChoice(storage, now), null);
  assert.equal(saveMoodChoice('happy', storage, now), false, 'existing reporting enums are unchanged');
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(readMoodChoice(blocked, now), null); assert.equal(saveMoodChoice('good', blocked, now), false);
});

test('medicine counts use enabled schedules and unique confirmations today, not meal or old records', () => {
  const { map, storage } = fixture();
  assert.deepEqual(readLocalGlance(storage, now).medicines, { confirmed: 0, total: 0 });
  map.set('thumbi-reminders', JSON.stringify([
    { id: 'r1', kind: 'medicine', time: '08:00' }, { id: 'r2', kind: 'medicine', time: '20:00' },
    { id: 'meal', kind: 'meal', time: '12:00' }, { id: 'disabled', kind: 'medicine', time: '09:00', enabled: false },
  ]));
  const taken = { reminderId: 'r1', kind: 'medicine', time: '08:00', day: '2026-12-13', takenAt: '08:05' };
  map.set('thumbi-reminders-taken', JSON.stringify([taken, taken,
    { ...taken, reminderId: 'old', day: '2026-12-12' }, { ...taken, reminderId: 'meal', kind: 'meal' },
    { ...taken, reminderId: 'bad', time: '99:99' },
  ]));
  assert.deepEqual(readLocalGlance(storage, now).medicines, { confirmed: 1, total: 2 });
  map.set('thumbi-reminders', '[]');
  assert.deepEqual(readLocalGlance(storage, now).medicines, { confirmed: 1, total: 1 }, 'deleted schedule does not erase a real confirmation');
  assert.deepEqual(readLocalGlance(storage, new Date('2026-12-14T09:00:00+05:30')).medicines, { confirmed: 0, total: 0 });
});

test('only completed recall aggregates persist; weekly formula and unscored Malayalam stay unchanged', () => {
  const { map, storage } = fixture();
  assert.equal(saveLocalRecall(records().slice(0, 2), storage, now), false);
  assert.equal(readLocalGlance(storage, now).weekly, null);
  const complete = records(); complete[1].correct = null; complete[2].correct = null;
  assert.equal(saveLocalRecall(complete.map(item => ({ ...item, answer: 'must not persist' })), storage, now), true);
  assert.deepEqual(readLocalGlance(storage, now).weekly, scoreRecallRecords(complete));
  assert.equal(readLocalGlance(storage, now).checks, 1);
  assert.doesNotMatch(map.get(LOCAL_RECALL_KEY), /answer|question|must not persist|correct|delaySeconds/);
  const tomorrow = new Date('2026-12-14T09:00:00+05:30');
  assert.equal(saveLocalRecall(records(null), storage, tomorrow), true);
  assert.equal(readLocalGlance(storage, tomorrow).checks, 2);
  assert.deepEqual(readLocalGlance(storage, tomorrow).weekly, scoreRecallRecords([...complete, ...records(null)]));
  const later = new Date('2026-12-21T09:00:00+05:30');
  assert.equal(readLocalGlance(storage, later).weekly, null); assert.equal(readLocalGlance(storage, later).checks, 0);
  const ml = fixture(); saveLocalRecall(records(null), ml.storage, now);
  assert.equal(readLocalGlance(ml.storage, now).weekly, null); assert.equal(readLocalGlance(ml.storage, now).checks, 1);
  for (const [correct, delay, repeated, color] of [[true, 5, false, 'green'], [true, 20, false, 'green'], [false, 20, true, 'red']]) {
    const h = fixture(); const check = records(correct).map(item => ({ ...item, delaySeconds: delay, repeated }));
    saveLocalRecall(check, h.storage, now); assert.equal(readLocalGlance(h.storage, now).weekly.color, color);
  }
});

test('malformed local aggregates never fabricate a score and public hosts are clearly distinguished', () => {
  const { map, storage } = fixture();
  map.set(LOCAL_RECALL_KEY, JSON.stringify({ '2026-12-13': { total: 3, scored: 0, matches: 3 } }));
  assert.equal(readLocalGlance(storage, now).weekly, null);
  for (const host of ['localhost', '127.0.0.1', '::1', '[::1]', '']) assert.equal(isPublishedLink(host), false);
  assert.equal(isPublishedLink('thunavoice-6tiwjepx.manus.space'), true);
});
