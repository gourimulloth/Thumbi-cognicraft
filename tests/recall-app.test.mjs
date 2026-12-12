import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.value = ''; this.children = []; this.open = false; this.disabled = false;
    this.classes = new Set(); this.attributes = {}; this.options = []; this.dataset = {};
    this.classList = {
      add: name => this.classes.add(name), remove: name => this.classes.delete(name),
      contains: name => this.classes.has(name),
      toggle: (name, force) => { const on = force ?? !this.classes.has(name); if (on) this.classes.add(name); else this.classes.delete(name); return on; },
    };
  }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  setAttribute(key, value) { this.attributes[key] = value; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
  reset() {}
  focus() {}
  scrollIntoView() {}
}
const settle = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)); };

test('actual app intercepts raw recall, sends only complete aggregate indicators, and clears interrupted checks', async () => {
  const keys = ['document', 'window', 'localStorage', 'sessionStorage', 'fetch', 'SpeechSynthesisUtterance', 'setInterval', 'clearInterval', 'Date'];
  const originals = Object.fromEntries(keys.map(key => [key, globalThis[key]]));
  const NativeDate = Date;
  const daytime = new NativeDate(2026, 11, 12, 10, 0).getTime();
  globalThis.Date = class extends NativeDate {
    constructor(...args) { super(...(args.length ? args : [daytime])); }
    static now() { return daytime; }
  };
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(match => [match[1], new Element()]));
  const doc = new EventTarget();
  doc.getElementById = id => elements[id];
  doc.createElement = () => new Element();
  doc.querySelectorAll = () => [];
  doc.documentElement = { lang: 'en' };
  const stored = new Map([['thumbi-lang', 'en']]);
  const session = new Map();
  const storage = map => ({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) });
  const requests = [];
  let failChat = false;
  let failSpeech = false;
  let recording;
  const spoken = [];
  class Recognition {
    constructor() { recording = this; }
    start() {}
    stop() { this.onend?.(); }
    abort() {}
  }
  class Utterance { constructor(text) { this.text = text; } }
  const win = new EventTarget();
  win.setInterval = () => 0;
  win.clearInterval = () => {};
  win.SpeechRecognition = Recognition;
  win.SpeechSynthesisUtterance = Utterance;
  win.speechSynthesis = {
    getVoices: () => [{ name: 'Heera', voiceURI: 'en-voice', lang: 'en-IN' }, { name: 'Sobhana', voiceURI: 'ml-voice', lang: 'ml-IN' }],
    cancel() {},
    speak(utterance) {
      spoken.push(utterance);
      queueMicrotask(() => {
        if (failSpeech) utterance.onerror?.();
        else { utterance.onstart?.(); utterance.onend?.(); }
      });
    },
  };
  globalThis.document = doc;
  globalThis.window = win;
  globalThis.SpeechSynthesisUtterance = Utterance;
  globalThis.localStorage = storage(stored);
  globalThis.sessionStorage = storage(session);
  globalThis.setInterval = () => 0;
  globalThis.clearInterval = () => {};
  globalThis.fetch = async (url, options) => {
    requests.push({ url, body: options?.body });
    if (url === '/api/care') return Response.json({ csrfToken: 'test-only-csrf', configured: true, storageReady: true, today: {}, fall: null });
    if (url === '/api/care/events') return Response.json({ ok: true });
    if (url === '/api/photos') return Response.json({ photos: [{ id: 'sample', name: 'Meera', relationship: 'Granddaughter', story: 'Sample only.', imageData: 'data:image/png;base64,AA==', ml: { name: 'മീര' }, en: { name: 'Meera' } }] });
    if (url === '/api/health') return Response.json({ geminiConfigured: true });
    if (url === '/api/chat') return failChat ? Response.json({ error: 'quota' }, { status: 429 }) : Response.json({ reply: JSON.parse(options.body).language === 'en' ? 'I am glad to hear from you.' : 'പറഞ്ഞത് കേട്ടതിൽ സന്തോഷം.' });
    throw new Error(`Unexpected request: ${url}`);
  };
  const type = async value => { elements['message-input'].value = value; elements['type-form'].submit(); await settle(); };
  const chatRequests = () => requests.filter(request => request.url === '/api/chat');
  try {
    await import('../public/app.js');
    await settle();
    assert.equal(elements['reminder-form'], undefined);
    assert.equal(elements['recall-panel'], undefined);
    assert.equal(elements['routine-card-title'].textContent, 'Now / Next');
    assert.equal(spoken.length, 0, 'routine must not speak on load');
    for (const panel of ['voice-panel', 'type-form', 'help-panel']) elements[panel].classList.add('hidden');
    elements['type-toggle'].click();
    assert.equal(elements['type-form'].classes.has('hidden'), false);
    elements['help-toggle'].click();
    assert.equal(elements['type-form'].classes.has('hidden'), true);
    assert.equal(elements['help-panel'].classes.has('hidden'), false);
    assert.equal(elements['avatar-frame'].attributes['aria-label'], 'Thumbi. Tap to talk');
    elements['avatar-frame'].click();
    assert.equal(recording.lang, 'en-IN');
    assert.equal(elements['avatar-frame'].attributes['data-phase'], 'listening');
    assert.equal(elements['routine-card-button'].disabled, true);
    assert.equal(elements['avatar-frame'].attributes['aria-pressed'], 'true');
    elements['mic-button'].click();
    assert.equal(elements['avatar-frame'].attributes['data-phase'], 'ready');
    assert.equal(chatRequests().length, 0);
    await type('A fictional greeting');
    assert.equal(chatRequests().length, 1);
    assert.equal(spoken[0].text, 'I am glad to hear from you.');
    assert.equal(spoken[1].text, 'What day is it today?');
    assert.equal(elements['reply-text'].textContent, 'What day is it today?');
    assert.equal(elements['recall-inline'].classes.has('hidden'), false);
    const speechBeforeRecallTap = spoken.length;
    elements['routine-card-button'].click(); await settle();
    assert.equal(spoken.length, speechBeforeRecallTap, 'routine must not interrupt recall');
    assert.match(elements['recall-privacy'].textContent, /Raw answers are not saved; summary indicators are stored/);
    elements['history-toggle'].click();
    assert.equal(elements['history-dialog'].open, true);
    assert.equal(elements['history-list'].children.length, 2);
    assert.match(JSON.stringify(elements['history-list'].children), /A fictional greeting/);
    elements['history-close'].click();
    assert.equal(elements['history-dialog'].open, false);
    await type('private-demo-answer-1');
    assert.match(elements['reply-text'].textContent, /person in this photo/);
    assert.equal(elements['message-input'].value, '');
    elements['avatar-frame'].click();
    assert.equal(recording.lang, 'en-IN');
    const result = [{ transcript: 'private-demo-answer-2' }]; result.isFinal = true;
    recording.onresult({ results: [result] });
    recording.onend();
    await settle();
    assert.match(elements['reply-text'].textContent, /last meal/);
    await type('private-demo-answer-3');
    assert.equal(chatRequests().length, 1);
    assert.equal(elements['user-text'].textContent, '');
    assert.match(elements['reply-text'].textContent, /Thank you/);
    const recallEvents = requests.filter(request => request.url === '/api/care/events' && JSON.parse(request.body).type === 'recall');
    assert.equal(recallEvents.length, 1);
    assert.equal(JSON.parse(recallEvents[0].body).value.records.length, 3);
    assert.ok(!JSON.stringify([...stored, ...session]).includes('private-demo-answer'));
    assert.ok(!JSON.stringify(elements['history-list'].children).includes('private-demo-answer'));
    assert.equal(elements['recall-inline'].classes.has('hidden'), true);

    await type('Another fictional greeting');
    const payload = JSON.parse(chatRequests()[1].body);
    assert.equal(payload.history.length, 2);
    assert.ok(!JSON.stringify(payload).includes('private-demo-answer'));
    elements['message-input'].value = 'private-demo-answer-unsent';
    elements['lang-ml'].click();
    await settle();
    assert.equal(elements['message-input'].value, '');
    assert.equal(elements['user-text'].textContent, '');
    assert.equal(elements['recall-progress'].textContent, '');
    assert.equal(elements['routine-card-title'].textContent, 'ഇപ്പോൾ / അടുത്തത്');
    assert.match(elements['recall-privacy'].textContent, /ഉത്തരങ്ങൾ സൂക്ഷിക്കില്ല/);
    assert.equal(elements['history-list'].children.length, 1);
    assert.equal(elements['avatar-frame'].attributes['aria-label'], 'തുമ്പി. സംസാരിക്കാൻ തൊടൂ');
    elements['avatar-frame'].click();
    assert.equal(recording.lang, 'ml-IN');
    elements['avatar-frame'].click();
    assert.equal(elements['avatar-frame'].attributes['aria-pressed'], 'false');
    assert.equal(elements['type-form'].classes.has('hidden'), false);
    assert.equal(elements['notice'].textContent, 'കേട്ടില്ലല്ലോ, ഒന്നുകൂടി പറയാമോ?');
    assert.equal(elements['ml-speech-retry'].classes.has('hidden'), false);
    elements['ml-speech-retry'].click();
    assert.equal(recording.lang, 'ml-IN');
    recording.onerror({ error: 'network' });
    assert.equal(elements['type-form'].classes.has('hidden'), false);
    assert.equal(elements['notice'].textContent, 'ഇന്റർനെറ്റ് ബന്ധത്തിൽ ബുദ്ധിമുട്ടുണ്ട്. വീണ്ടും ശ്രമിക്കൂ.');
    assert.equal(elements['ml-speech-retry'].classes.has('hidden'), false);

    elements['recall-demo'].click();
    await new Promise(resolve => setTimeout(resolve, 320));
    await settle();
    assert.equal(elements['reply-text'].textContent, 'ഇന്ന് ഏത് ദിവസമാണെന്ന് ഓർമ്മയുണ്ടോ?');
    assert.equal(spoken.slice(-3, -1).map(item => item.text).join(' '), 'ചെറിയ മൂന്ന് ചോദ്യങ്ങൾ ചോദിക്കട്ടെ? ഇഷ്ടമില്ലെങ്കിൽ വേണ്ടാട്ടോ.');
    assert.equal(spoken.at(-1).lang, 'ml-IN');
    elements['avatar-frame'].click();
    assert.equal(elements['status-text'].textContent, 'കേൾക്കുന്നു…');
    elements['avatar-frame'].click();
    assert.equal(elements['reply-text'].textContent, 'കേട്ടില്ലല്ലോ, ഒന്നുകൂടി പറയാമോ?');
    assert.equal(elements['message-input-label'].textContent, 'ഇന്ന് ഏത് ദിവസമാണെന്ന് ഓർമ്മയുണ്ടോ?');
    assert.equal(elements['type-form'].classes.has('hidden'), false);
    const mlAnswers = ['വേറൊരു മറുപടി', 'വേറൊരു മറുപടി', 'രാവിലെ ഭക്ഷണം'];
    await type(mlAnswers[0]);
    assert.equal(spoken.at(-2).text, 'നന്നായി, നന്ദി!');
    assert.equal(elements['reply-text'].textContent, 'ഈ ഫോട്ടോയിൽ ആരാണെന്ന് പറയാമോ?');
    await type(mlAnswers[1]);
    assert.equal(elements['reply-text'].textContent, 'ഇന്ന് രാവിലെ എന്താണ് കഴിച്ചത്?');
    await type(mlAnswers[2]);
    assert.equal(elements['reply-text'].textContent, 'എല്ലാം കഴിഞ്ഞു. നന്നായി പറഞ്ഞു, നന്ദി!');
    const allRecallEvents = requests.filter(request => request.url === '/api/care/events' && JSON.parse(request.body).type === 'recall');
    assert.equal(allRecallEvents.length, 2);
    const mlRecords = JSON.parse(allRecallEvents[1].body).value.records;
    assert.ok(mlRecords.every(record => record.correct === null));
    assert.equal(mlRecords[1].repeated, true);
    assert.ok(!JSON.stringify(requests).includes(mlAnswers[0]));
    assert.ok(!JSON.stringify([...stored, ...session]).includes(mlAnswers[0]));
    assert.ok(!JSON.stringify(elements['history-list'].children).includes(mlAnswers[0]));

    elements['recall-demo'].click();
    await settle();
    elements['recall-skip'].click();
    await settle();
    assert.equal(elements['reply-text'].textContent, 'സാരമില്ല, നമുക്ക് അടുത്തതിലേക്ക് പോകാം.');
    assert.ok(elements['recall-skip'].classes.has('hidden'));

    // A failed Malayalam engine must leave a usable visual prompt, not a stuck intro.
    failSpeech = true;
    elements['recall-demo'].click();
    await settle();
    assert.equal(elements['reply-text'].textContent, 'ഇന്ന് ഏത് ദിവസമാണെന്ന് ഓർമ്മയുണ്ടോ?');
    assert.equal(elements['notice'].textContent, 'മലയാള ശബ്ദം തുടങ്ങാനായില്ല. വീണ്ടും ശ്രമിക്കാമോ?');
    assert.equal(elements['ml-speech-retry'].classes.has('hidden'), false);
    assert.equal(elements['type-form'].classes.has('hidden'), false);
    assert.equal(elements['message-input'].disabled, false);
    await type('private-demo-answer-no-voice-1');
    assert.equal(elements['reply-text'].textContent, 'ഈ ഫോട്ടോയിൽ ആരാണെന്ന് പറയാമോ?');
    await type('private-demo-answer-no-voice-2');
    assert.equal(elements['reply-text'].textContent, 'ഇന്ന് രാവിലെ എന്താണ് കഴിച്ചത്?');
    await type('private-demo-answer-no-voice-3');
    assert.equal(elements['reply-text'].textContent, 'എല്ലാം കഴിഞ്ഞു. നന്നായി പറഞ്ഞു, നന്ദി!');
    const beforeRetry = requests.filter(request => request.url === '/api/care/events' && JSON.parse(request.body).type === 'recall').length;
    failSpeech = false;
    elements['ml-speech-retry'].click();
    await settle();
    assert.equal(elements['ml-speech-retry'].classes.has('hidden'), true);
    assert.equal(requests.filter(request => request.url === '/api/care/events' && JSON.parse(request.body).type === 'recall').length, beforeRetry);
    elements['lang-en'].click();
    assert.equal(elements['reply-text'].textContent, 'Hello, I am Thumbi. How are you feeling today?');
    assert.equal(elements['avatar-frame'].attributes['aria-label'], 'Thumbi. Tap to talk');
    elements['lang-ml'].click();
    assert.equal(elements['reply-text'].textContent, 'നമസ്കാരം, ഞാൻ തുമ്പിയാണ്. ഇന്ന് സുഖമാണോ?');

    const chatBeforeRoutine = chatRequests().length;
    const recallBeforeRoutine = requests.filter(request => request.url === '/api/care/events' && JSON.parse(request.body).type === 'recall').length;
    let speechBeforeRoutine = spoken.length;
    elements['routine-card-button'].click();
    await new Promise(resolve => setTimeout(resolve, 320)); await settle();
    assert.ok(spoken.length > speechBeforeRoutine);
    assert.ok(spoken.slice(speechBeforeRoutine).every(item => item.lang === 'ml-IN' && item.pitch === 1.0 && item.rate === 0.85));
    assert.ok(!/[A-Za-z]/.test(spoken.slice(speechBeforeRoutine).map(item => item.text).join(' ')));
    assert.equal(elements['reply-text'].textContent, 'നമസ്കാരം, ഞാൻ തുമ്പിയാണ്. ഇന്ന് സുഖമാണോ?');
    elements['lang-en'].click();
    speechBeforeRoutine = spoken.length;
    elements['routine-card-button'].click();
    await new Promise(resolve => setTimeout(resolve, 320)); await settle();
    assert.ok(spoken.slice(speechBeforeRoutine).every(item => item.lang === 'en-IN'));
    assert.ok(!/[\u0d00-\u0d7f]/.test(spoken.slice(speechBeforeRoutine).map(item => item.text).join(' ')));
    assert.equal(chatRequests().length, chatBeforeRoutine);
    assert.equal(requests.filter(request => request.url === '/api/care/events' && JSON.parse(request.body).type === 'recall').length, recallBeforeRoutine);
    elements['lang-ml'].click();

    // A due reminder takes priority and clears the unfinished recall flow.
    elements['recall-demo'].click();
    await settle();
    elements['message-input'].value = 'private-demo-answer-interrupted';
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    stored.set('thumbi-reminders', JSON.stringify([{ id: 'from-family', kind: 'meal', time, enabled: true }]));
    const storageEvent = new Event('storage');
    storageEvent.key = 'thumbi-reminders';
    win.dispatchEvent(storageEvent);
    await settle();
    assert.equal(elements['reminder-dialog'].open, true);
    assert.equal(elements['message-input'].value, '');
    assert.ok(elements['recall-skip'].classes.has('hidden'));
    elements['reminder-not-yet'].click();
    await settle();

    elements['recall-demo'].click();
    await settle();
    elements['message-input'].value = 'private-demo-answer-exit';
    win.dispatchEvent(new Event('pagehide'));
    assert.equal(elements['message-input'].value, '');
    assert.ok(elements['recall-skip'].classes.has('hidden'));
    failChat = true;
    await type('Fictional failed chat');
    assert.ok(elements['recall-skip'].classes.has('hidden'));
    assert.ok(!JSON.stringify(requests).includes('private-demo-answer'));
    assert.ok(!JSON.stringify([...stored, ...session]).includes('private-demo-answer'));
  } finally {
    win.dispatchEvent(new Event('pagehide'));
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
    }
  }
});
