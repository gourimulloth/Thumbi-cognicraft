import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.value = ''; this.children = []; this.open = false; this.disabled = false;
    this.dataset = {}; this.attributes = {}; this.options = []; this.classes = new Set();
    this.classList = {
      add: key => this.classes.add(key), remove: key => this.classes.delete(key), contains: key => this.classes.has(key),
      toggle: (key, force) => { const on = force ?? !this.classes.has(key); if (on) this.classes.add(key); else this.classes.delete(key); return on; },
    };
  }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  set innerHTML(value) { if (!value) this.children = []; }
  setAttribute(key, value) { this.attributes[key] = value; }
  removeAttribute(key) { delete this.attributes[key]; }
  show() { this.open = true; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  reset() {}
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  focus() {}
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
}
const settle = async () => { for (let i = 0; i < 10; i++) await new Promise(resolve => setImmediate(resolve)); };

test('actual Family controller shares summary/chart state, configures reminders and instantly localizes all cards', async () => {
  const keys = ['document', 'window', 'localStorage', 'sessionStorage', 'fetch', 'SpeechSynthesisUtterance', 'setInterval', 'clearInterval'];
  const originals = Object.fromEntries(keys.map(key => [key, globalThis[key]]));
  const html = await readFile(new URL('../public/family.html', import.meta.url), 'utf8');
  const elements = {};
  const nodes = [...html.matchAll(/<[a-z][\w-]*\b([^>]*?)>/g)].map(match => {
    const node = new Element();
    const attrs = [...match[1].matchAll(/([\w-]+)="([^"]*)"/g)];
    for (const [, name, value] of attrs) {
      if (name === 'id') elements[value] = node;
      if (name === 'class') for (const key of value.split(/\s+/)) node.classes.add(key);
      if (name.startsWith('data-')) node.dataset[name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
    }
    return node;
  });
  const doc = new EventTarget();
  doc.getElementById = id => elements[id]; doc.createElement = () => new Element();
  doc.querySelectorAll = selector => {
    const key = selector.slice(6, -1).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    return nodes.filter(node => key in node.dataset);
  };
  doc.documentElement = { lang: 'en' }; doc.hidden = false;
  const stored = new Map([['thumbi-lang', 'en']]);
  const now = new Date(), day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  stored.set('thumbi-reminders', JSON.stringify([{ id: 'r1', kind: 'medicine', time: '00:01' }, { id: 'r2', kind: 'medicine', time: '23:58' }]));
  stored.set('thumbi-reminders-taken', JSON.stringify([{ reminderId: 'r1', kind: 'medicine', time: '00:01', day, takenAt: '00:02' }]));
  const storage = map => ({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) });
  const state = {
    csrfToken: 'test-only-capability', configured: true, storageReady: true,
    today: { mood: 'low', medicines: { confirmed: 1, unconfirmed: 1, known: true }, speechKnown: true, speechSeconds: 90 },
    week: [], weekly: null, summary: null, testSummary: null, fall: null,
  };
  const requests = [];
  globalThis.document = doc;
  globalThis.localStorage = storage(stored); globalThis.sessionStorage = storage(new Map());
  const win = new EventTarget();
  let destination = '';
  win.location = { assign: value => { destination = value; } };
  win.setInterval = () => 0;
  win.speechSynthesis = { getVoices: () => [], cancel() {} };
  globalThis.window = win;
  globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};
  globalThis.fetch = async (url, options) => {
    requests.push({ url, body: options?.body });
    if (url === '/api/care') return Response.json(state);
    if (url === '/api/care/events') {
      const body = JSON.parse(options.body);
      if (body.type === 'mood') state.today.mood = body.value;
      return Response.json({ ok: true });
    }
    if (url === '/api/photos') return Response.json({ photos: [
      { id: 'sample', name: 'Meera', relationship: 'Granddaughter', story: 'Fictional only.', imageData: 'data:image/png;base64,AA==', isSample: true, ml: { name: 'മീര', relationship: 'ചെറുമകൾ', story: 'മാതൃക മാത്രം.' }, en: { name: 'Meera', relationship: 'Granddaughter', story: 'Fictional sample only.' } },
      { id: 'fictional-photo', name: 'Arun', relationship: 'Son', story: 'Fictional sample only.', imageData: 'data:image/png;base64,AA==', isSample: false },
    ] });
    throw new Error(`Unexpected request: ${url}`);
  };
  try {
    await import('../public/family.js'); await settle();
    assert.equal(elements['family-main'].classes.has('hidden'), true);
    assert.equal(elements['caregiver-dialog'].open, true);
    assert.equal(requests.length, 0, 'locked Family initializes no photo or care requests');
    elements['caregiver-pin'].value = '1234'; elements['caregiver-pin-form'].submit(); await settle();
    assert.equal(elements['family-main'].classes.has('hidden'), false);
    assert.equal(elements['caregiver-dialog'].open, false);
    assert.match(elements['family-medicine-status'].textContent, /1 confirmed; 1 overdue/);
    assert.equal(elements['hub-medicines-value'].textContent, '1 of 2 confirmed');
    assert.equal(elements['hub-mood-value'].textContent, '☹ Sad');
    assert.equal(elements['hub-memory-value'].textContent, 'No checks yet');
    assert.equal(elements['hub-summary-value'].textContent, 'Not sent today');
    const beforePanels = requests.length, beforePanelStorage = JSON.stringify([...stored]);
    for (const name of ['routine', 'important', 'photos', 'music', 'notes', 'settings', 'profile', 'summary']) {
      elements[`hub-open-${name}`].click();
      assert.equal(elements['hub-panel'].open, true);
      assert.equal(elements[`hub-section-${name}`].classes.has('hidden'), false);
      assert.equal(nodes.filter(node => node.dataset.hubSection && !node.classes.has('hidden')).length, 1);
      elements['hub-panel-back'].click();
      assert.equal(elements['hub-panel'].open, false);
    }
    elements['hub-memory-details'].click();
    assert.equal(elements['hub-section-memory'].classes.has('hidden'), false);
    elements['hub-panel-back'].click();
    elements['hub-privacy-open'].click();
    assert.equal(elements['hub-section-privacy'].classes.has('hidden'), false);
    elements['hub-panel-back'].click();
    assert.equal(requests.length, beforePanels, 'opening panels sends no requests');
    assert.equal(JSON.stringify([...stored]), beforePanelStorage, 'panel navigation does not write feature data');
    assert.match(elements['family-speech-status'].textContent, /1.5 minutes/);
    assert.match(elements['family-memory-status'].textContent, /Not assessed/);
    assert.equal(elements['mood-status'].textContent, 'Today’s mood: Sad.');
    assert.equal(elements['send-test-summary'].disabled, false);
    assert.equal(elements['photo-list'].children.length, 2);
    const privacy = nodes.find(node => node.dataset.i18n === 'recallPrivacy');
    assert.match(privacy.textContent, /not saved or sent to the chat AI/);
    assert.match(privacy.textContent, /counts and timing are saved locally/);
    assert.equal(requests.filter(item => item.url.endsWith('/test')).length, 0, 'no send on load');
    assert.equal(elements['calm-start-time'].value, '16:00');
    assert.equal(elements['calm-start-label'].textContent, 'Calm mode start time');
    assert.equal(elements['preview-calm-mode'].textContent, 'Preview calm mode');
    const requestsBeforeCalm = requests.length;
    elements['calm-start-time'].value = '17:30';
    elements['calm-start-time'].dispatchEvent(new Event('change'));
    assert.equal(stored.get('thumbi-calm-start-time'), '17:30');
    assert.match(elements['calm-setting-status'].textContent, /saved/);
    elements['calm-start-time'].value = '';
    elements['calm-start-time'].dispatchEvent(new Event('change'));
    assert.equal(stored.get('thumbi-calm-start-time'), '17:30');
    assert.match(elements['calm-setting-status'].textContent, /valid time/);
    assert.equal(requests.length, requestsBeforeCalm);

    assert.equal(elements['routine-list'].children.length, 4);
    assert.equal(elements['routine-heading'].textContent, 'Daily routine');
    const requestsBeforeRoutine = requests.length;
    elements['routine-title'].value = 'Sample rest'; elements['routine-time'].value = '14:00';
    elements['routine-form'].submit(); await settle();
    assert.equal(JSON.parse(stored.get('thumbi-daily-routine')).length, 5);
    assert.equal(elements['routine-list'].children.length, 5);
    assert.equal(requests.length, requestsBeforeRoutine, 'routine must not send care or Telegram events');

    assert.equal(elements['important-heading'].textContent, 'Important things');
    assert.equal(elements['run-important-things'].textContent, 'Run important things now');
    assert.match(elements['important-note'].textContent, /Fictional sample facts only/);
    const requestsBeforeImportant = requests.length;
    elements['important-fact'].value = 'Your son Arun calls at 8 pm.';
    elements['important-form'].submit(); await settle();
    const facts = JSON.parse(stored.get('thumbi-important-facts'));
    assert.equal(facts.length, 1); assert.equal(facts[0].sample, true);
    assert.equal(elements['important-list'].children[0].children[1].textContent, 'Sample');
    assert.equal(requests.length, requestsBeforeImportant, 'fictional facts stay outside all API payloads');

    assert.equal(elements['music-heading'].textContent, 'Music');
    assert.equal(elements['music-list'].children.length, 2);
    assert.equal(elements['music-list'].children[0].children[1].textContent, 'Sample');
    const requestsBeforeMusic = requests.length;
    elements['music-title'].value = 'Fictional music choice';
    elements['music-link'].value = 'https://youtu.be/jmrvDx4okis';
    elements['music-form'].submit(); await settle();
    assert.equal(JSON.parse(stored.get('thumbi-music-songs')).length, 3);
    assert.equal(elements['music-list'].children.length, 3);
    assert.equal(requests.length, requestsBeforeMusic, 'songs never enter any API payload');

    assert.equal(elements['whos-who-heading'].textContent, "Who's who");
    assert.equal(elements['whos-who-list'].children.length, 1);
    assert.equal(elements['whos-who-list'].children[0].children[1].children[2].textContent, 'Sample');
    const requestsBeforeWho = requests.length;
    elements['whos-who-photo'].value = 'fictional-photo';
    elements['whos-who-name'].value = 'Arun'; elements['whos-who-relationship'].value = 'son';
    elements['whos-who-form'].submit(); await settle();
    let whoCards = JSON.parse(stored.get('thumbi-whos-who-cards'));
    assert.equal(whoCards.length, 2);
    assert.equal(whoCards[1].sample, false);
    assert.equal(elements['whos-who-list'].children.length, 2);
    assert.ok(!requests.slice(requestsBeforeWho).some(item => /\/api\/chat|\/api\/care\/events/.test(item.url)));
    assert.ok(!JSON.stringify(requests).includes('fictional-photo'));

    elements['reminder-kind'].value = 'medicine'; elements['reminder-time'].value = '23:59';
    elements['reminder-form'].submit(); await settle();
    assert.equal(JSON.parse(stored.get('thumbi-reminders')).length, 3);
    assert.equal(elements['reminder-list'].children.length, 3);
    assert.ok(requests.some(item => item.url.endsWith('/events') && JSON.parse(item.body).type === 'reminders'));
    elements['mood-good'].click(); await settle();
    assert.match(elements['mood-status'].textContent, /Happy/);
    elements['lang-ml'].click(); await settle();
    assert.equal(stored.get('thumbi-lang'), 'ml');
    assert.equal(doc.documentElement.lang, 'ml');
    assert.ok(!/[A-Za-z]/.test(privacy.textContent));
    assert.equal(elements['hub-mood-value'].textContent, '☺ സന്തോഷം');
    for (const node of nodes.filter(node => node.dataset.hubCopy)) assert.doesNotMatch(node.textContent, /[A-Za-z]/);
    assert.equal(elements['mood-status'].textContent, 'ഇന്നത്തെ മനോഭാവം: സന്തോഷം.');
    assert.equal(elements['routine-heading'].textContent, 'ദിവസചര്യ');
    assert.equal(elements['routine-status'].textContent, '');
    assert.equal(elements['routine-list'].children[0].children[0].children[0].textContent, 'പ്രഭാതഭക്ഷണം');
    const customWhoRow = elements['whos-who-list'].children[1];
    assert.equal(customWhoRow.children[1].children[0].textContent, 'ഈ ഭാഷയിൽ പേര് ചേർത്തിട്ടില്ല');
    assert.equal(customWhoRow.children[1].children[1].textContent, 'ഈ ഭാഷയിൽ ബന്ധം ചേർത്തിട്ടില്ല');
    assert.doesNotMatch(customWhoRow.children[1].textContent, /Arun|son/i, 'other-language names stay hidden');
    customWhoRow.children[2].children[0].click();
    elements['whos-who-name'].value = 'അരുണ്'; elements['whos-who-relationship'].value = 'മകൻ';
    elements['whos-who-form'].submit(); await settle();
    whoCards = JSON.parse(stored.get('thumbi-whos-who-cards'));
    assert.deepEqual(whoCards[1].name, { en: 'Arun', ml: 'അരുണ്' });
    assert.deepEqual(whoCards[1].relationship, { en: 'son', ml: 'മകൻ' });
    assert.equal(elements['whos-who-list'].children[1].children[1].children[0].textContent, 'അരുണ്');
    elements['whos-who-list'].children[1].children[2].children[1].click();
    assert.equal(JSON.parse(stored.get('thumbi-whos-who-cards')).length, 1, 'Family can delete a person card');
    for (const id of ['music-heading', 'music-note', 'music-title-label', 'music-link-label', 'music-submit', 'music-status']) {
      assert.doesNotMatch(elements[id].textContent, /[A-Za-z]/, id);
    }
    assert.doesNotMatch(elements['music-list'].children[0].children[0].textContent, /[A-Za-z]/);
    assert.doesNotMatch(elements['music-list'].children[2].children[0].textContent, /[A-Za-z]/, 'missing translation stays localized');
    for (const id of ['important-heading', 'important-note', 'important-timing', 'important-privacy', 'run-important-things', 'important-demo-note']) {
      assert.ok(!/[A-Za-z]/.test(elements[id].textContent), id);
    }
    assert.ok(!/[A-Za-z]/.test(elements['important-list'].children[0].children[0].textContent), 'missing translation never displays English');
    assert.match(elements['family-speech-status'].textContent, /മിനിറ്റ്/);
    assert.match(elements['send-test-summary'].textContent, /പരീക്ഷണ സംഗ്രഹം/);
    assert.match(elements['photo-list'].children[0].children[0].children[1].children[0].textContent, /മീര/);
    assert.equal(requests.filter(item => item.url.endsWith('/test')).length, 0);
    assert.equal(elements['calm-start-time'].value, '17:30');
    for (const id of ['calm-start-label', 'calm-setting-note', 'calm-setting-status', 'preview-calm-mode', 'calm-preview-note']) {
      assert.ok(!/[A-Za-z]/.test(elements[id].textContent), id);
    }
    const requestsBeforePreview = requests.length;
    elements['preview-calm-mode'].click();
    assert.equal(destination, '/#calm-card');
    assert.ok(globalThis.sessionStorage.getItem('thumbi-calm-preview'));
    assert.equal(stored.get('thumbi-calm-start-time'), '17:30');
    assert.equal(requests.length, requestsBeforePreview, 'preview sends no request itself');
    assert.equal(elements['fall-dialog'].open, false);
    const requestsBeforeDemo = requests.length;
    elements['run-important-things'].click();
    assert.equal(destination, '/#important-inline');
    assert.ok(globalThis.sessionStorage.getItem('thumbi-important-demo'));
    assert.equal(stored.has('thumbi-important-progress'), false, 'Family does not create prompt results');
    assert.equal(requests.length, requestsBeforeDemo, 'demo handoff sends no request');
    assert.equal(elements['fall-dialog'].open, false);
    assert.ok(!JSON.stringify(requests).includes('Arun'));
    stored.set('thumbi-lang', 'en');
    const languageEvent = new Event('storage'); languageEvent.key = 'thumbi-lang';
    win.dispatchEvent(languageEvent); await settle();
    assert.equal(doc.documentElement.lang, 'en');
    assert.equal(elements['routine-heading'].textContent, 'Daily routine');
    assert.equal(elements['family-main'].classes.has('hidden'), false, 'language sync does not unlock or lock the active caregiver');
    elements['hub-open-settings'].click();
    assert.equal(elements['hub-panel'].open, true);
    win.dispatchEvent(new Event('pagehide'));
    assert.equal(elements['hub-panel'].open, false, 'locking closes the presentation panel');
    stored.set('thumbi-lang', 'ml');
    const restored = new Event('pageshow'); restored.persisted = true;
    win.dispatchEvent(restored); await settle();
    assert.equal(doc.documentElement.lang, 'ml');
    assert.equal(elements['routine-heading'].textContent, 'ദിവസചര്യ');
    assert.equal(elements['family-main'].classes.has('hidden'), true, 'restored caregiver still needs a PIN');
    assert.equal(elements['caregiver-dialog'].open, true);
    assert.equal(elements['fall-dialog'].open, false);
    elements['hub-open-profile'].click();
    assert.equal(elements['hub-panel'].open, false, 'a tile cannot bypass the restored PIN gate');
    assert.equal(requests.filter(item => item.url.endsWith('/test')).length, 0);
    elements['caregiver-pin'].value = '1234'; elements['caregiver-pin-form'].submit(); await settle();
    elements['hub-privacy-open'].click(); assert.equal(elements['hub-panel'].open, true);
    elements['caregiver-lock-now'].click();
    assert.equal(destination, '/'); assert.equal(elements['family-main'].classes.has('hidden'), true);
    assert.equal(elements['hub-panel'].open, false); assert.equal(elements['fall-dialog'].open, false);
    assert.equal(requests.filter(item => item.url.endsWith('/test')).length, 0);
  } finally {
    win.dispatchEvent(new Event('pagehide'));
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
    }
  }
});
