import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  ROUTINE_KEY, ROUTINE_COPY, normalizeRoutineItems, readRoutineItems, writeRoutineItems,
  labelForRoutine, formatRoutineTime, getNowNext, routineSpeechText, initFamilyRoutine, initTalkRoutine,
} from '../public/routine.js';

const activity = (id, time, en = id, ml = 'നടത്തം') => ({ id, time, label: { en, ml }, sample: false });
const at = (hour, minute = 0) => new Date(2026, 11, 12, hour, minute);
function memory(initial = []) {
  const data = new Map(initial);
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}
class Element extends EventTarget {
  constructor() {
    super(); this.children = []; this.textContent = ''; this.value = ''; this.attributes = {}; this.dataset = {};
    this.disabled = false; this.classes = new Set();
    this.classList = { toggle: (key, force) => force ? this.classes.add(key) : this.classes.delete(key) };
  }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  setAttribute(name, value) { this.attributes[name] = value; }
  focus() { this.focused = true; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
}
async function dom(filename) {
  const html = await readFile(new URL(`../public/${filename}`, import.meta.url), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, new Element()]));
  const document = new EventTarget();
  document.getElementById = id => elements[id]; document.createElement = () => new Element();
  document.hidden = false;
  const window = new EventTarget();
  const timers = new Map(); let timerId = 0;
  window.setInterval = callback => { const id = ++timerId; timers.set(id, callback); return id; };
  window.clearInterval = id => timers.delete(id);
  return { document, window, elements, timers };
}
const textOf = element => [element.textContent, ...element.children.map(textOf)].join(' ');
function storageEvent(window, key = ROUTINE_KEY) {
  const event = new Event('storage'); event.key = key; window.dispatchEvent(event);
}

test('routines seed localized fictional samples once and keep an explicitly empty schedule empty', () => {
  const storage = memory([['thumbi-reminders', '[{"id":"untouched"}]']]);
  const samples = readRoutineItems(storage);
  assert.equal(samples.length, 4);
  assert.ok(samples.every(item => item.sample && item.label.ml && item.label.en));
  assert.equal(samples.at(-1).time, '20:00');
  assert.equal(labelForRoutine(samples[0], 'en'), 'Breakfast');
  assert.equal(labelForRoutine(samples[0], 'ml'), 'പ്രഭാതഭക്ഷണം');
  assert.deepEqual(readRoutineItems(storage), samples);
  assert.equal(writeRoutineItems([], storage).ok, true);
  assert.deepEqual(readRoutineItems(storage), []);
  assert.equal(storage.getItem('thumbi-reminders'), '[{"id":"untouched"}]');
  assert.deepEqual([...storage.data.keys()].sort(), [ROUTINE_KEY, 'thumbi-reminders'].sort());
});

test('routines validate times and names, discard duplicate IDs, trim labels and order daily times', () => {
  const items = normalizeRoutineItems([
    activity('later', '20:00'), activity('early', '08:00', ' Breakfast '), activity('early', '12:00'),
    activity('bad-hour', '24:00'), activity('bad-minute', '08:60'), activity('short', '8:00'),
    activity('blank', '12:00', ' ', ' '), activity('long', '12:00', 'x'.repeat(81), ''), null,
  ]);
  assert.deepEqual(items.map(item => item.id), ['early', 'later']);
  assert.equal(items[0].label.en, 'Breakfast');
  assert.deepEqual(normalizeRoutineItems({}), []);
  assert.equal(formatRoutineTime('25:01', 'en'), '');
});

test('Now/Next handles before-first, exact-time, between-items, single-item, midnight and tomorrow wrap', () => {
  const items = [activity('call', '20:00'), activity('walk', '17:00'), activity('breakfast', '08:00')];
  let result = getNowNext(items, at(7));
  assert.equal(result.now, null); assert.equal(result.next.id, 'breakfast'); assert.equal(result.nextTomorrow, false);
  result = getNowNext(items, at(8));
  assert.equal(result.now.id, 'breakfast'); assert.equal(result.next.id, 'walk');
  result = getNowNext(items, at(18));
  assert.equal(result.now.id, 'walk'); assert.equal(result.next.id, 'call');
  result = getNowNext(items, at(23, 59));
  assert.equal(result.now.id, 'call'); assert.equal(result.next.id, 'breakfast'); assert.equal(result.nextTomorrow, true);
  result = getNowNext(items, at(0));
  assert.equal(result.now, null); assert.equal(result.next.id, 'breakfast'); assert.equal(result.nextTomorrow, false);
  result = getNowNext([items[0]], at(20));
  assert.equal(result.now.id, 'call'); assert.equal(result.next.id, 'call'); assert.equal(result.nextTomorrow, true);
  assert.deepEqual(getNowNext([], at(12)), { now: null, next: null, nextTomorrow: false });
});

test('routine speech, time and missing custom translations never fall back to the other language', () => {
  const items = readRoutineItems(memory());
  assert.match(routineSpeechText(items, at(18), 'en'), /Now: Walk, Sample, 5:00 pm\. Next: Call family, Sample, 8:00 pm/i);
  assert.doesNotMatch(routineSpeechText(items, at(18), 'en'), /[\u0d00-\u0d7f]/);
  assert.doesNotMatch(routineSpeechText(items, at(18), 'ml'), /[A-Za-z]/);
  assert.match(routineSpeechText(items, at(21), 'en'), /Tomorrow/);
  assert.match(routineSpeechText(items, at(21), 'ml'), /നാളെ/);
  assert.equal(routineSpeechText([], at(12), 'ml'), ROUTINE_COPY.ml.noRoutineSpeech);
  assert.equal(labelForRoutine({ label: { en: 'Sample call' } }, 'ml'), ROUTINE_COPY.ml.unnamed);
  assert.doesNotMatch(formatRoutineTime('20:00', 'ml'), /[A-Za-z]/);
});

test('Family actual form renders samples, validates, adds, edits in each language, cancels and deletes persistently', async () => {
  const { document, window, elements: e } = await dom('family.html');
  const storage = memory();
  const manager = initFamilyRoutine({ language: 'en', document, window, storage });
  assert.equal(e['routine-list'].children.length, 4);
  assert.match(textOf(e['routine-list']), /Sample/);
  e['routine-title'].value = ''; e['routine-time'].value = '11:00'; e['routine-form'].submit();
  assert.match(e['routine-status'].textContent, /enter an activity/);
  assert.equal(manager.items.length, 4);
  e['routine-title'].value = 'Fictional call'; e['routine-time'].value = '19:30'; e['routine-form'].submit();
  assert.equal(manager.items.length, 5);
  assert.equal(e['routine-title'].value, '');
  const id = manager.items.find(item => item.label.en === 'Fictional call').id;
  const rowFor = name => e['routine-list'].children.find(row => row.children[0].children[0].textContent === name);
  rowFor('Fictional call').children[1].children[0].click();
  assert.equal(e['routine-title'].value, 'Fictional call'); assert.equal(e['routine-title'].focused, true);
  assert.equal(e['routine-submit'].textContent, 'Save changes');
  e['routine-title'].value = 'Fictional evening call'; e['routine-time'].value = '20:30'; e['routine-form'].submit();
  assert.equal(manager.items.length, 5);
  assert.equal(manager.items.find(item => item.id === id).time, '20:30');
  rowFor('Breakfast').children[1].children[0].click();
  e['routine-title'].value = 'Cancelled edit'; e['routine-cancel'].click();
  assert.equal(manager.items[0].label.en, 'Breakfast');
  assert.equal(e['routine-submit'].textContent, 'Add routine item');
  manager.setLanguage('ml');
  assert.doesNotMatch(textOf(e['routine-list']), /[A-Za-z]/);
  assert.equal(e['routine-status'].textContent, '');
  rowFor(ROUTINE_COPY.ml.unnamed).children[1].children[0].click();
  assert.equal(e['routine-title'].value, '');
  e['routine-title'].value = 'മാതൃക വിളി'; e['routine-form'].submit();
  assert.equal(manager.items.find(item => item.id === id).label.en, 'Fictional evening call');
  assert.equal(manager.items.find(item => item.id === id).label.ml, 'മാതൃക വിളി');
  assert.doesNotMatch(textOf(e['routine-list']), /[A-Za-z]/);
  manager.setLanguage('en');
  assert.doesNotMatch(textOf(e['routine-list']), /[\u0d00-\u0d7f]/);
  rowFor('Breakfast').children[1].children[0].click();
  e['routine-title'].value = 'Sample breakfast edit'; e['routine-form'].submit();
  assert.equal(manager.items[0].sample, false);
  while (manager.items.length) e['routine-list'].children[0].children[1].children[1].click();
  assert.deepEqual(readRoutineItems(storage), []);
  assert.match(textOf(e['routine-list']), /No routine items/);
  writeRoutineItems([activity('cross-tab', '12:00')], storage); storageEvent(window);
  assert.equal(manager.items[0].id, 'cross-tab');
});

test('Family storage failure reports an error and keeps unsaved inputs rather than claiming success', async () => {
  const { document, window, elements: e } = await dom('family.html');
  const storage = { getItem: () => '[]', setItem: () => { throw new Error('storage blocked'); } };
  const manager = initFamilyRoutine({ language: 'en', document, window, storage });
  e['routine-title'].value = 'Unsaved sample'; e['routine-time'].value = '12:00'; e['routine-form'].submit();
  assert.equal(manager.items.length, 0);
  assert.equal(e['routine-title'].value, 'Unsaved sample');
  assert.match(e['routine-status'].textContent, /Could not save/);
});

test('Talk actual card only speaks on tap and refreshes by minute, storage, foreground, pageshow and language', async () => {
  const { document, window, elements: e, timers } = await dom('index.html');
  const storage = memory(); const spoken = []; let now = at(18);
  const manager = initTalkRoutine({ getLanguage: () => 'en', speak: text => spoken.push(text), document, window, storage, clock: () => now });
  assert.equal(e['routine-card-title'].textContent, 'Now / Next');
  assert.equal(e['routine-now-name'].textContent, 'Walk');
  assert.equal(e['routine-next-name'].textContent, 'Call family');
  assert.equal(e['routine-now-sample'].classes.has('hidden'), false);
  assert.equal(spoken.length, 0);
  e['routine-card-button'].click(); assert.match(spoken[0], /Now: Walk/);
  manager.setLanguage('ml');
  assert.equal(e['routine-card-title'].textContent, 'ഇപ്പോൾ / അടുത്തത്');
  assert.equal(e['routine-now-sample'].textContent, 'മാതൃക');
  assert.doesNotMatch(e['routine-card-button'].attributes['aria-label'], /[A-Za-z]/);
  e['routine-card-button'].click(); assert.doesNotMatch(spoken[1], /[A-Za-z]/);
  manager.setBusy(true); e['routine-card-button'].click(); assert.equal(spoken.length, 2);
  manager.setBusy(false); now = at(21); [...timers.values()][0]();
  assert.match(e['routine-next-time'].textContent, /നാളെ/); assert.equal(spoken.length, 2);
  writeRoutineItems([], storage); storageEvent(window, 'thumbi-reminders');
  assert.equal(e['routine-now-name'].textContent, 'വീട്ടുകാരെ വിളിക്കുക', 'unrelated storage event is ignored');
  storageEvent(window); assert.equal(e['routine-now-name'].textContent, ROUTINE_COPY.ml.noCurrent);
  assert.equal(e['routine-now-sample'].classes.has('hidden'), true);
  writeRoutineItems([activity('foreground', '20:00')], storage);
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(e['routine-now-name'].textContent, 'നടത്തം');
  window.dispatchEvent(new Event('pagehide')); assert.equal(timers.size, 0);
  now = at(0); window.dispatchEvent(new Event('pageshow')); assert.equal(timers.size, 1);
  assert.equal(e['routine-now-name'].textContent, ROUTINE_COPY.ml.noCurrent);
  assert.equal(e['routine-next-time'].textContent.includes('നാളെ'), false);
  assert.equal(spoken.length, 2);
  window.dispatchEvent(new Event('pagehide'));
});
