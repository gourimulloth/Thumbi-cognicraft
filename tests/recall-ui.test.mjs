import test from 'node:test';
import assert from 'node:assert/strict';
import { initRecallDemo } from '../public/recall-talk.js';
import { renderRecallDashboard } from '../public/recall-family.js';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.children = []; this.attributes = {}; this.classes = new Set();
    this.classList = { toggle: (name, on) => on ? this.classes.add(name) : this.classes.delete(name) };
  }
  append(...children) { this.children.push(...children); }
  replaceChildren() { this.children = []; }
  setAttribute(key, value) { this.attributes[key] = value; }
  click() { this.dispatchEvent(new Event('click')); }
}
function makeDoc() {
  const elements = new Map();
  return { getElementById: id => { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); }, createElement: () => new Element() };
}

test('Talk recall progresses locally, thanks without grading, supports skip, and rerenders after language cancellation', () => {
  const doc = makeDoc();
  let language = 'en';
  let reply = '';
  const played = [];
  const completed = [];
  const flow = initRecallDemo({
    document: doc, getLanguage: () => language, getPhoto: () => ({ name: 'Meera' }),
    getInputCopy: () => ({ prompt: 'Normal chat prompt', placeholder: 'Normal chat placeholder' }),
    prepare() {}, setReply: text => { reply = text; },
    play: (text, onReady) => { played.push(text); onReady?.(); },
    onComplete: records => completed.push(records),
  });
  flow.afterChat();
  assert.equal(flow.active, true);
  assert.equal(reply, 'What day is it today?');
  assert.equal(doc.getElementById('ask-photo-button').disabled, true);
  assert.equal(doc.getElementById('message-input-label').textContent, reply);
  flow.answer('Saturday');
  assert.equal(reply, 'What is the name of the person in this photo?');
  assert.equal(doc.getElementById('message-input-label').textContent, reply);
  flow.answer('Meera');
  assert.equal(reply, 'What did you have for your last meal?');
  assert.match(doc.getElementById('recall-privacy').textContent, /Raw answers are not saved; summary indicators are stored/);
  assert.equal(doc.getElementById('recall-inline').classes.has('hidden'), false);
  flow.answer('fictional rice');
  assert.equal(flow.active, false);
  assert.match(reply, /Thank you/);
  assert.ok(!/correct|incorrect|score/i.test(reply));
  assert.equal(completed.length, 1);
  assert.equal(completed[0].length, 3);
  assert.ok(!JSON.stringify(completed).includes('fictional rice'));
  assert.match(doc.getElementById('recall-progress').textContent, /cleared/);
  assert.equal(doc.getElementById('message-input-label').textContent, 'Normal chat prompt');
  assert.equal(doc.getElementById('message-input').placeholder, 'Normal chat placeholder');
  doc.getElementById('recall-demo').click();
  doc.getElementById('recall-skip').click();
  assert.equal(flow.active, false);
  flow.afterChat();
  language = 'ml';
  flow.clear();
  assert.equal(flow.active, false);
  assert.equal(completed.length, 1);
  assert.match(doc.getElementById('recall-privacy').textContent, /ഉത്തരങ്ങൾ സൂക്ഷിക്കില്ല/);
  assert.equal(doc.getElementById('recall-inline').classes.has('hidden'), true);
  doc.getElementById('recall-demo').click();
  assert.equal(played.at(-1), 'ഇന്ന് ഏത് ദിവസമാണെന്ന് ഓർമ്മയുണ്ടോ?');
  assert.equal(reply, 'ഇന്ന് ഏത് ദിവസമാണെന്ന് ഓർമ്മയുണ്ടോ?');
  assert.ok(played.includes('ചെറിയ മൂന്ന് ചോദ്യങ്ങൾ ചോദിക്കട്ടെ? ഇഷ്ടമില്ലെങ്കിൽ വേണ്ടാട്ടോ.'));
  flow.answer('എന്തും പറയാം');
  assert.equal(reply, 'ഈ ഫോട്ടോയിൽ ആരാണെന്ന് പറയാമോ?');
  assert.equal(played.at(-2), 'നന്നായി, നന്ദി!');
  flow.answer('ഉത്തരം രണ്ട്');
  assert.equal(reply, 'ഇന്ന് രാവിലെ എന്താണ് കഴിച്ചത്?');
  flow.answer('ഉത്തരം മൂന്ന്');
  assert.equal(reply, 'എല്ലാം കഴിഞ്ഞു. നന്നായി പറഞ്ഞു, നന്ദി!');
  assert.ok(completed.at(-1).every(record => record.correct === null));
  assert.equal(played.at(-1), reply);
});

test('pending Malayalam intro and feedback cannot revive a cleared check after switching language', () => {
  const doc = makeDoc();
  let language = 'ml';
  let reply = '';
  const played = [];
  const completed = [];
  const flow = initRecallDemo({
    document: doc, getLanguage: () => language, getPhoto: () => null,
    prepare() {}, setReply: text => { reply = text; },
    play: (text, ready) => played.push({ text, ready }),
    onComplete: records => completed.push(records),
  });
  flow.afterChat();
  assert.equal(reply, 'ചെറിയ മൂന്ന് ചോദ്യങ്ങൾ ചോദിക്കട്ടെ? ഇഷ്ടമില്ലെങ്കിൽ വേണ്ടാട്ടോ.');
  const oldIntro = played.at(-1).ready;
  assert.equal(flow.answer('private-fictional-typed-answer'), true);
  assert.equal(reply, 'നന്നായി, നന്ദി!');
  const oldThanks = played.at(-1).ready;
  language = 'en';
  flow.clear();
  flow.afterChat();
  assert.equal(reply, 'What day is it today?');
  oldIntro(); oldThanks();
  assert.equal(reply, 'What day is it today?');
  assert.deepEqual(completed, []);
  assert.ok(!JSON.stringify(played).includes('private-fictional-typed-answer'));
});

test('Family renders real aggregate data, leaves missing days unassessed, and changes language immediately', () => {
  const doc = makeDoc();
  const score = { score: 100, color: 'green', matches: 2, scored: 2, total: 3, repeated: 0, averageDelay: 5 };
  const week = Array.from({ length: 7 }, (_, i) => ({ day: `2026-12-${String(i + 6).padStart(2, '0')}`, score: i === 6 ? score : null,
    recall: i === 6 ? { total: 3, matches: 2, scored: 2, repeated: 0, delayTotal: 15, checks: 1 } : { total: 0 } }));
  const state = { weekly: score, week };
  renderRecallDashboard('en', doc, state);
  assert.match(doc.getElementById('dashboard-sample').textContent, /Real local aggregate/);
  assert.equal(doc.getElementById('dashboard-disclaimer').textContent, 'changes to discuss with a doctor, not a diagnosis.');
  const bars = doc.getElementById('recall-chart').children;
  assert.equal(bars.length, 7);
  assert.equal(bars[0].children.length, 1);
  assert.match(bars[0].children[0].textContent, /Not assessed/);
  assert.equal(bars[6].children[1].value, 100);
  assert.match(bars[6].children[1].attributes['aria-label'], /Saturday.*100.*Green/);
  assert.equal(doc.getElementById('sample-records').children.length, 7);
  renderRecallDashboard('ml', doc, state);
  assert.equal(doc.getElementById('recall-chart').children.length, 7);
  assert.ok(!/[A-Za-z]/.test(doc.getElementById('chart-legend').textContent));
  assert.match(doc.getElementById('dashboard-disclaimer').textContent, /രോഗനിർണയമല്ല/);
  assert.match(doc.getElementById('recall-chart').children[6].children[0].textContent, /പച്ച/);
  renderRecallDashboard('en', doc, null, { error: true });
  assert.equal(doc.getElementById('recall-chart').children.length, 0);
  assert.match(doc.getElementById('dashboard-load-status').textContent, /No sample data/);
});
