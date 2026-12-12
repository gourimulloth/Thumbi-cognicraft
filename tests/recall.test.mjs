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
    assert.equal(answerMatches(language === 'en' ? 'Today is Saturday.' : 'ഇന്ന് ശനിയാഴ്ചയാണ്.', questions[0].accepted), language === 'ml' ? null : true);
    assert.equal(answerMatches(language === 'en' ? 'Her name is MEERA.' : 'മീരയാണ്', questions[1].accepted), language === 'ml' ? null : true);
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

test('Malayalam uses the exact spoken copy and completes any non-empty answer without matching or retaining it', () => {
  assert.equal(RECALL_COPY.ml.intro, 'ചെറിയ മൂന്ന് ചോദ്യങ്ങൾ ചോദിക്കട്ടെ? ഇഷ്ടമില്ലെങ്കിൽ വേണ്ടാട്ടോ.');
  assert.deepEqual(createRecallQuestions('ml', photo, saturday).map(question => question.text), [
    'ഇന്ന് ഏത് ദിവസമാണെന്ന് ഓർമ്മയുണ്ടോ?',
    'ഈ ഫോട്ടോയിൽ ആരാണെന്ന് പറയാമോ?',
    'ഇന്ന് രാവിലെ എന്താണ് കഴിച്ചത്?',
  ]);
  assert.equal(RECALL_COPY.ml.thanks, 'നന്നായി, നന്ദി!');
  assert.equal(RECALL_COPY.ml.skipped, 'സാരമില്ല, നമുക്ക് അടുത്തതിലേക്ക് പോകാം.');
  assert.equal(RECALL_COPY.ml.noSpeech, 'കേട്ടില്ലല്ലോ, ഒന്നുകൂടി പറയാമോ?');
  assert.equal(RECALL_COPY.ml.done, 'എല്ലാം കഴിഞ്ഞു. നന്നായി പറഞ്ഞു, നന്ദി!');

  let time = 1000;
  const flow = createRecallFlow({ clock: () => time });
  flow.start('ml', photo, saturday);
  assert.equal(flow.submit('   '), null);
  const records = [];
  for (const [index, answer] of ['ബുധനാഴ്ച', 'തെറ്റായ പേര്', 'ഭക്ഷണം'].entries()) {
    time += 2500;
    const result = flow.submit(answer);
    records.push(result.indicator);
    assert.equal(result.indicator.question, ['day', 'family', 'meal'][index]);
    assert.equal(result.indicator.correct, null);
    assert.equal(result.indicator.repeated, false);
    assert.equal(JSON.stringify(result).includes(answer), false);
  }
  assert.equal(flow.active, false);
  assert.equal(scoreRecallRecords(records), null);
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
