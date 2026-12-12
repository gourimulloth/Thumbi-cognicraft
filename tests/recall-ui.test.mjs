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
  const flow = initRecallDemo({
    document: doc, getLanguage: () => language, getPhoto: () => ({ name: 'Meera' }),
    getInputCopy: () => ({ prompt: 'Normal chat prompt', placeholder: 'Normal chat placeholder' }),
    prepare() {}, setReply: text => { reply = text; },
    play: (text, onReady) => { played.push(text); onReady?.(); },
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
  assert.match(doc.getElementById('recall-note').textContent, /not marked right or wrong/);
  flow.answer('fictional rice');
  assert.equal(flow.active, false);
  assert.match(reply, /Thank you/);
  assert.ok(!/correct|incorrect|score/i.test(reply));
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
  assert.equal(doc.getElementById('recall-heading').textContent, 'ഓർമ്മ ചോദ്യങ്ങളുടെ മാതൃക');
  doc.getElementById('recall-demo').click();
  assert.equal(reply, 'ഇന്ന് ഏത് ദിവസമാണ്?');
  assert.equal(played.at(-1), reply);
});

test('Family renders fictional records, accessible numeric color bars, and immediate one-language-at-a-time copy', () => {
  const doc = makeDoc();
  renderRecallDashboard('en', doc);
  assert.match(doc.getElementById('dashboard-sample').textContent, /Fictional sample records only/);
  assert.equal(doc.getElementById('dashboard-disclaimer').textContent, 'changes to discuss with a doctor, not a diagnosis.');
  const bars = doc.getElementById('recall-chart').children;
  assert.equal(bars.length, 7);
  assert.equal(bars[0].children[1].value, 100);
  assert.match(bars[0].children[1].attributes['aria-label'], /Monday.*100.*Green/);
  assert.equal(doc.getElementById('sample-records').children.length, 7);
  assert.equal(doc.getElementById('sample-records').children.flatMap(day => day.children.slice(1)).length, 21);
  renderRecallDashboard('ml', doc);
  assert.equal(doc.getElementById('recall-chart').children.length, 7);
  assert.ok(!/[A-Za-z]/.test(doc.getElementById('chart-legend').textContent));
  assert.match(doc.getElementById('dashboard-disclaimer').textContent, /രോഗനിർണയമല്ല/);
  assert.match(doc.getElementById('recall-chart').children[0].children[0].textContent, /തിങ്കൾ.*പച്ച/);
});
