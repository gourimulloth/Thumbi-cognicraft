import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CAREGIVER_KEY, CAREGIVER_HANDOFF_KEY, CAREGIVER_COPY, createCaregiverLock, validPin, requestCaregiverHandoff, consumeCaregiverHandoff, initCaregiverGate } from '../public/caregiver.js';
import { resetCaregiverDefaults } from '../public/caregiver-settings.js';
import { PAUSE_KEY, VOLUME_KEY, isThumbiPaused, setThumbiPaused, getVoiceVolume } from '../public/quiet-mode.js';
const store = (map = new Map()) => ({ map, getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) });
class Element extends EventTarget {
  constructor() { super(); this.value = ''; this.textContent = ''; this.open = false; this.disabled = false; this.classes = new Set(); this.classList = { add: x => this.classes.add(x), remove: x => this.classes.delete(x) }; }
  showModal() { this.open = true; } close() { this.open = false; } focus() {} click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
}
test('PIN accepts exactly four digits and locks all controllers for a full minute after 3 wrong attempts', () => {
  const storage = store(); let now = 1000;
  const lock = createCaregiverLock({ storage, clock: () => now });
  for (const value of ['', '12', '12345', 'abcd', 1234]) assert.equal(validPin(value), false);
  assert.equal(lock.verify('12').error, 'invalid'); assert.equal(lock.state().attempts, 0);
  assert.equal(lock.verify('0000').left, 2); assert.equal(lock.verify('0000').left, 1);
  assert.equal(lock.verify('0000').error, 'locked');
  const reloaded = createCaregiverLock({ storage, clock: () => now });
  assert.equal(reloaded.verify('1234').error, 'locked'); now += 59999;
  assert.equal(reloaded.verify('1234').seconds, 1); now++;
  assert.equal(reloaded.verify('1234').ok, true); assert.equal(lock.state().attempts, 0);
});
test('PIN changes require the current PIN and a matching four-digit new PIN, survive reload and reset attempts on success', () => {
  const storage = store(), lock = createCaregiverLock({ storage });
  assert.equal(lock.changePin('1234', '5678', '5679').error, 'mismatch');
  assert.equal(lock.changePin('0000', '5678', '5678').error, 'wrong');
  assert.equal(lock.changePin('1234', '5678', '5678').ok, true);
  assert.equal(createCaregiverLock({ storage }).verify('1234').ok, false);
  assert.equal(createCaregiverLock({ storage }).verify('5678').ok, true);
});
test('Talk handoff is one-use, expires after 30 seconds and rejects lockout and changed PIN', () => {
  const storage = store(), session = store(), lock = createCaregiverLock({ storage, clock: () => 1000 });
  assert.equal(requestCaregiverHandoff(lock, session, 1000), true); assert.equal(consumeCaregiverHandoff(lock, session, 1000), true);
  assert.equal(consumeCaregiverHandoff(lock, session, 1000), false);
  requestCaregiverHandoff(lock, session, 1000); assert.equal(consumeCaregiverHandoff(lock, session, 31000), false);
  requestCaregiverHandoff(lock, session, 1000); lock.changePin('1234', '5678', '5678'); assert.equal(consumeCaregiverHandoff(lock, session, 1000), false);
  requestCaregiverHandoff(lock, session, 1000); for (let i = 0; i < 3; i++) lock.verify('0000'); assert.equal(consumeCaregiverHandoff(lock, session, 1000), false);
  assert.equal(session.map.has(CAREGIVER_HANDOFF_KEY), false);
});
test('reset requires both PIN and confirmation and preserves content, language, mood and reminder/historical records', () => {
  const storage = store(new Map([['thumbi-lang', 'ml'], ['thumbi-daily-routine', '["sample"]'], ['thumbi-reminders', '["sample"]'], ['thumbi-reminders-taken', '["sample-history"]'], ['thumbi-daily-mood', '{"mood":"okay"}'], ['thumbi-music-songs', '[]'], ['thumbi-important-facts', '[]'], ['thumbi-whos-who-cards', '[]'], [PAUSE_KEY, 'true'], [VOLUME_KEY, '0.2']]));
  const lock = createCaregiverLock({ storage }); lock.changePin('1234', '5678', '5678');
  const before = new Map(storage.map);
  assert.equal(resetCaregiverDefaults({ lock, pin: '5678', confirmed: false, storage }).error, 'confirmNeeded');
  assert.deepEqual(storage.map, before);
  assert.equal(resetCaregiverDefaults({ lock, pin: '1234', confirmed: true, storage }).ok, false);
  assert.equal(storage.getItem(PAUSE_KEY), 'true');
  assert.equal(resetCaregiverDefaults({ lock, pin: '5678', confirmed: true, storage }).ok, true);
  assert.equal(lock.verify('1234').ok, true); assert.equal(storage.getItem(PAUSE_KEY), 'false');
  assert.equal(storage.getItem(VOLUME_KEY), '1'); assert.equal(storage.getItem('thumbi-calm-start-time'), '16:00');
  for (const [key, value] of before) if (![CAREGIVER_KEY, PAUSE_KEY, VOLUME_KEY].includes(key)) assert.equal(storage.getItem(key), value, key);
});
test('Pause and volume are browser-local validated settings, with honest persistence failure', () => {
  const storage = store(), win = new EventTarget(); let changed = 0; win.addEventListener('thumbi-pause-change', () => changed++);
  assert.equal(setThumbiPaused(true, storage, win), true); assert.equal(isThumbiPaused(storage), true);
  assert.equal(changed, 1); assert.equal(setThumbiPaused(false, storage, win), true); assert.equal(isThumbiPaused(storage), false);
  assert.equal(getVoiceVolume(storage), 1); storage.setItem(VOLUME_KEY, '0.3'); assert.equal(getVoiceVolume(storage), 0.3);
  storage.setItem(VOLUME_KEY, '9'); assert.equal(getVoiceVolume(storage), 1);
  assert.equal(setThumbiPaused(true, { setItem() { throw new Error('denied'); } }, win), false);
  const lock = createCaregiverLock({ storage: null }); assert.equal(lock.state().storageError, true); assert.equal(lock.verify('1234').ok, true);
});
test('both-language actual gate covers direct Family access, wrong attempts, manual lock and exact inactivity including wake-up', () => {
  const originalInterval = globalThis.setInterval, originalClear = globalThis.clearInterval;
  globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};
  try {
    for (const language of ['en', 'ml']) {
      let now = 1000, enters = 0, destination = '';
      const ids = ['caregiver-dialog','caregiver-pin-heading','caregiver-pin-label','caregiver-unlock','caregiver-cancel','caregiver-demo-note','caregiver-security-note','caregiver-pin-status','caregiver-storage-note','caregiver-pin','caregiver-pin-form','caregiver-lock-now','family-main'];
      const elements = Object.fromEntries(ids.map(id => [id, new Element()])); elements['family-main'].classes.add('hidden');
      const doc = new EventTarget(); doc.getElementById = id => elements[id];
      const win = new EventTarget(); win.location = { assign: value => destination = value };
      const gate = initCaregiverGate({ mode: 'family', getLanguage: () => language, document: doc, window: win, session: store(), clock: () => now, lock: createCaregiverLock({ storage: store(), clock: () => now }), onUnlock: () => enters++ });
      assert.equal(gate.unlocked, false); assert.equal(elements['caregiver-dialog'].open, true); assert.equal(elements['family-main'].classes.has('hidden'), true);
      assert.equal(elements['caregiver-pin-heading'].textContent, CAREGIVER_COPY[language].heading);
      assert.match(elements['caregiver-demo-note'].textContent, /1234/);
      if (language === 'ml') for (const id of ['caregiver-pin-heading','caregiver-demo-note','caregiver-security-note','caregiver-cancel']) assert.doesNotMatch(elements[id].textContent, /[A-Za-z]/);
      elements['caregiver-pin'].value = '0000'; elements['caregiver-pin-form'].submit(); assert.equal(enters, 0);
      elements['caregiver-pin'].value = '1234'; elements['caregiver-pin-form'].submit(); assert.equal(enters, 1); assert.equal(elements['caregiver-pin'].value, ''); assert.equal(gate.unlocked, true);
      assert.equal(gate.remainingIdleSeconds, 120);
      now += 60000; assert.equal(gate.remainingIdleSeconds, 60);
      assert.equal(gate.remainingIdleSeconds, 60, 'reading the display cannot renew activity');
      now += 59999; gate.check(); assert.equal(destination, ''); doc.dispatchEvent(new Event('keydown'));
      now += 119999; gate.check(); assert.equal(destination, ''); now++; gate.check(); assert.equal(destination, '/'); assert.equal(gate.unlocked, false); assert.equal(elements['family-main'].classes.has('hidden'), true);
      destination = ''; elements['caregiver-pin'].value = '1234'; elements['caregiver-pin-form'].submit();
      now += 120000; doc.dispatchEvent(new Event('pointerdown')); assert.equal(destination, '/', 'late wake-up activity cannot extend an expired session');
      destination = ''; elements['caregiver-pin'].value = '1234'; elements['caregiver-pin-form'].submit(); elements['caregiver-lock-now'].click(); assert.equal(destination, '/');
      gate.destroy();
    }
  } finally { globalThis.setInterval = originalInterval; globalThis.clearInterval = originalClear; }
});
test('demo profile, notes and contacts have no editable fields or real-data storage; UI includes no credential fields', async () => {
  const html = await readFile(new URL('../public/family.html', import.meta.url), 'utf8');
  for (const id of ['care-profile-example', 'my-day-example', 'emergency-example']) assert.match(html, new RegExp(`<p id="${id}"`));
  assert.match(html, /<nav class="caregiver-sections" aria-labelledby="caregiver-hub-heading">/);
  assert.doesNotMatch(html, /<(?:input|textarea)[^>]*(?:profile|my-day|emergency|token|chat-id|api-key)/i);
  const settings = await readFile(new URL('../public/caregiver-settings.js', import.meta.url), 'utf8');
  assert.doesNotMatch(settings, /setItem\([^\n]*(?:profile|notes|contact)/i);
  const talk = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.match(talk, /id="caregiver-open"/); assert.doesNotMatch(talk.match(/<nav class="nav-bar"[\s\S]*?<\/nav>/)[0], /href="\/family"/);
  assert.match(talk, /thumbi-avatar\.png\?v=mascot-restored/);
});
