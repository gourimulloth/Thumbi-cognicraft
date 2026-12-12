import test from 'node:test';
import assert from 'node:assert/strict';
import { answerMatches, createRecallFlow, createRecallQuestions, getSampleWeek, normalizeAnswer, RECALL_COPY, scoreRecallRecords } from '../public/recall.js';

const photo = { name: 'Sample Name', en: { name: 'Meera' }, ml: { name: 'മീര' } };
const saturday = new Date(2026, 11, 12, 12);

test('three localized questions use the current weekday and selected photo without inventing meals', () => {
  for (const language of ['ml', 'en']) {
    const questions = createRecallQuestions(language, photo, saturday);
    assert.deepEqual(questions.map(question => question.id), ['day', 'family', 'meal']);
    assert.equal(questions[0].text, RECALL_COPY[language].day);
    assert.equal(answerMatches(language === 'en' ? 'Today is Saturday.' : 'ഇന്ന് ശനിയാഴ്ചയാണ്.', questions[0].accepted), true);
    assert.equal(answerMatches(language === 'en' ? 'Her name is MEERA.' : 'മീരയാണ്', questions[1].accepted), true);
    assert.equal(answerMatches('unknown meal', questions[2].accepted), null);
    assert.ok(questions[2].note);
  }
  const missing = createRecallQuestions('en', null, saturday)[1];
  assert.equal(answerMatches('Someone', missing.accepted), null);
  const fictionalPhoto = createRecallQuestions('en', { ...photo, isSample: true }, saturday)[1];
  assert.equal(answerMatches('Meera', fictionalPhoto.accepted), null);
  assert.equal(answerMatches('NotSaturday', ['Saturday']), false);
  assert.equal(normalizeAnswer('  MEERA!  '), 'meera');
});

test('transient flow measures delay after readiness, detects repeated answers, and erases itself after three questions', () => {
  let time = 1000;
  const flow = createRecallFlow({ clock: () => time });
  flow.start('en', photo, saturday);
  assert.equal(flow.active, true);
  assert.equal(flow.submit('   '), null);
  assert.equal(flow.step, 1);
  time = 9000; // Prompt playback time must not count.
  flow.markReady();
  time = 11500;
  const day = flow.submit('Saturday');
  assert.deepEqual(day, { complete: false, indicator: { question: 'day', correct: true, delaySeconds: 2.5, repeated: false } });
  time = 15000;
  assert.equal(flow.submit('Saturday!').indicator.repeated, true);
  assert.equal(flow.question.id, 'meal');
  time = 18000;
  const meal = flow.submit('Rice');
  assert.equal(meal.indicator.correct, null);
  assert.equal(meal.complete, true);
  assert.equal(flow.active, false);
  assert.equal(flow.question, null);
  assert.equal(flow.submit('Rice'), null);
  flow.start('en', photo, saturday);
  assert.equal(flow.submit('Saturday').indicator.repeated, false);
  flow.clear();
  assert.equal(flow.active, false);
  assert.equal(flow.question, null);
});

test('fictional weekly scores expose all three colors and aggregate the 21 independent sample records', () => {
  const week = getSampleWeek();
  assert.equal(week.length, 7);
  assert.equal(week.flatMap(day => day.records).length, 21);
  assert.deepEqual(new Set(week.map(day => day.color)), new Set(['green', 'yellow', 'red']));
  assert.ok(week.every(day => day.records.every(record => record.isSample === true)));
  const total = scoreRecallRecords(week.flatMap(day => day.records));
  assert.equal(total.matches, 17);
  assert.equal(total.repeated, 2);
  assert.equal(total.score, 80);
  assert.equal(scoreRecallRecords([]), null);
  assert.equal(scoreRecallRecords([{ correct: null, delaySeconds: 5, repeated: false }]), null);
  week[0].records[0].correct = false;
  assert.equal(getSampleWeek()[0].records[0].correct, true);
  assert.equal(RECALL_COPY.en.disclaimer, 'changes to discuss with a doctor, not a diagnosis.');
  assert.match(RECALL_COPY.en.legend, /not clinical cutoffs/);
  assert.ok(!/[A-Za-z]/.test(Object.values(RECALL_COPY.ml).filter(value => typeof value === 'string').join(' ')));
});
