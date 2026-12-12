// Fictional facts only. This module never sends data to an API.
export const IMPORTANT_FACTS_KEY = 'thumbi-important-facts';
export const IMPORTANT_PROGRESS_KEY = 'thumbi-important-progress';
export const IMPORTANT_DEMO_KEY = 'thumbi-important-demo';
export const IMPORTANT_GAPS = [60_000, 300_000, 7_200_000];
export const IMPORTANT_DEMO_GAPS = [10_000, 30_000];
export const IMPORTANT_COPY = {
  en: {
    heading: 'Important things', sample: 'Sample',
    note: 'Fictional sample facts only, never real family or medical details. Add up to 3 short facts in the selected language. Switch languages and edit to add a translation.',
    timing: 'Thumbi shares each fact, then asks after 1 minute, 5 more minutes, and 2 hours later that day. Keep Talk open. Busy activities delay prompts; evening calm mode suppresses them. This is not a medical assessment.',
    privacy: 'Sample facts and completion flags stay in this browser. Answers are never saved, added to History, or sent to Gemini, care reporting or Telegram. Browser speech services may process microphone audio.',
    label: 'Short fictional fact', placeholder: 'e.g. Your son Arun calls at 8 pm',
    add: 'Add sample fact', save: 'Save changes', cancel: 'Cancel', edit: 'Edit', remove: 'Delete',
    empty: 'No sample facts yet.', missing: 'No sample fact in this language. Edit to add one.',
    invalid: 'Enter one short fictional fact, up to 160 characters.', limit: 'You can save up to 3 sample facts.',
    added: 'Sample fact saved.', saved: 'Sample fact updated.', removed: 'Sample fact deleted.',
    storageError: 'Could not save this change in the browser.',
    demo: 'Run important things now',
    demoNote: 'Opens Talk for a sample-only demo with 10-second and 30-second gaps. Uses your saved facts in this language, or a fictional Arun example if none exist. Calm mode still takes priority. Demo results are not saved.',
    demoError: 'Could not start this one-time demo in the browser.',
    start: 'Start important things', stop: 'Stop important things', skip: 'Skip this question', unsure: 'Not sure',
    shortPrivacy: 'Sample only. Only prompt completion is saved, never your answer.',
    demoPrivacy: 'Sample demo. Answers and demo results are not saved.',
    teach: fact => `Let us share a sample together. ${fact}`,
    repeat: fact => `Thank you for sharing. ${fact}`,
    question: 'What do you remember about the sample we shared?',
    placeholderAnswer: 'Say what comes to mind…',
    progress: (index, count, round, rounds) => `Sample ${index + 1} of ${count} · Question ${round + 1} of ${rounds}`,
    teaching: 'Let us share these samples gently.',
    waiting: 'We can talk while we wait for the next sample question.',
    done: 'Thank you for spending this time with me.',
    stopped: 'That is okay. We can just talk.',
    calm: 'Important things rests during calm mode.',
    saveError: 'Completion could not be saved in this browser. It stays only for this visit.',
  },
  ml: {
    heading: 'ഓർത്തുവെക്കേണ്ട കാര്യങ്ങൾ', sample: 'മാതൃക',
    note: 'സാങ്കൽപ്പിക മാതൃകാ കാര്യങ്ങൾ മാത്രം എഴുതൂ; യഥാർത്ഥ കുടുംബവിവരങ്ങളോ ചികിത്സാവിവരങ്ങളോ വേണ്ട. തിരഞ്ഞെടുത്ത ഭാഷയിൽ മൂന്ന് ചെറിയ കാര്യങ്ങൾ വരെ ചേർക്കാം. മറ്റേ ഭാഷയിലേക്ക് മാറി തിരുത്തിയാൽ അതിലും എഴുതാം.',
    timing: 'തുമ്പി ആദ്യം ഓരോ കാര്യവും പറയും. ഒരു മിനിറ്റ് കഴിഞ്ഞും, പിന്നെ അഞ്ച് മിനിറ്റ് കഴിഞ്ഞും, അതേ ദിവസം രണ്ട് മണിക്കൂർ കഴിഞ്ഞും ചോദിക്കും. സംസാര പേജ് തുറന്നിരിക്കണം. മറ്റൊരു കാര്യം നടക്കുമ്പോൾ കാത്തിരിക്കും; ശാന്തമായ സമയത്ത് ചോദിക്കില്ല. ഇത് വൈദ്യപരിശോധനയല്ല.',
    privacy: 'മാതൃകാ കാര്യങ്ങളും ചോദ്യം പൂർത്തിയായോ എന്ന വിവരവും ഈ ബ്രൗസറിൽ മാത്രം. ഉത്തരങ്ങൾ സൂക്ഷിക്കുകയോ മുൻ സംഭാഷണത്തിൽ ചേർക്കുകയോ സംഭാഷണ സേവനത്തിലേക്കോ വീട്ടുകാരുടെ സംഗ്രഹത്തിലേക്കോ അയയ്ക്കുകയോ ഇല്ല. ബ്രൗസറിന്റെ ശബ്ദ സേവനം മൈക്ക് ശബ്ദം കൈകാര്യം ചെയ്തേക്കാം.',
    label: 'ചെറിയ സാങ്കൽപ്പിക കാര്യം', placeholder: 'ഉദാ: മകൻ അരുൺ രാത്രി എട്ടിന് വിളിക്കും',
    add: 'മാതൃകാ കാര്യം ചേർക്കൂ', save: 'മാറ്റം സൂക്ഷിക്കൂ', cancel: 'വേണ്ട', edit: 'തിരുത്തൂ', remove: 'നീക്കൂ',
    empty: 'മാതൃകാ കാര്യങ്ങൾ ഇതുവരെ ചേർത്തിട്ടില്ല.', missing: 'ഈ ഭാഷയിൽ കാര്യം എഴുതിയിട്ടില്ല. തിരുത്തി ചേർക്കാം.',
    invalid: 'നൂറ്റിയറുപത് അക്ഷരങ്ങളിൽ ഒതുങ്ങുന്ന ഒരു ചെറിയ സാങ്കൽപ്പിക കാര്യം എഴുതൂ.', limit: 'മൂന്ന് മാതൃകാ കാര്യങ്ങൾ വരെ സൂക്ഷിക്കാം.',
    added: 'മാതൃകാ കാര്യം സൂക്ഷിച്ചു.', saved: 'മാതൃകാ കാര്യം തിരുത്തി.', removed: 'മാതൃകാ കാര്യം നീക്കി.',
    storageError: 'ഈ ബ്രൗസറിൽ മാറ്റം സൂക്ഷിക്കാനായില്ല.',
    demo: 'ഓർത്തുവെക്കേണ്ട കാര്യങ്ങൾ ഇപ്പോൾ പരീക്ഷിക്കൂ',
    demoNote: 'സംസാര പേജിൽ മാതൃകാ പരീക്ഷണം തുറക്കും. പത്ത് സെക്കൻഡും പിന്നെ മുപ്പത് സെക്കൻഡും കഴിഞ്ഞ് ചോദിക്കും. ഈ ഭാഷയിൽ ചേർത്ത കാര്യങ്ങൾ ഉപയോഗിക്കും; ഇല്ലെങ്കിൽ അരുണിന്റെ സാങ്കൽപ്പിക ഉദാഹരണം. ശാന്തമായ സമയത്ത് ചോദിക്കില്ല. പരീക്ഷണഫലം സൂക്ഷിക്കില്ല.',
    demoError: 'ഈ ബ്രൗസറിൽ താൽക്കാലിക പരീക്ഷണം തുടങ്ങാനായില്ല.',
    start: 'ഓർത്തുവെക്കേണ്ട കാര്യങ്ങൾ തുടങ്ങാം', stop: 'ഈ കാര്യങ്ങൾ നിർത്താം', skip: 'ഈ ചോദ്യം ഒഴിവാക്കാം', unsure: 'ഓർമ്മ വരുന്നില്ല',
    shortPrivacy: 'മാതൃക മാത്രം. ചോദ്യം പൂർത്തിയായോ എന്ന് മാത്രം സൂക്ഷിക്കും; ഉത്തരം സൂക്ഷിക്കില്ല.',
    demoPrivacy: 'മാതൃകാ പരീക്ഷണം. ഉത്തരമോ പരീക്ഷണഫലമോ സൂക്ഷിക്കില്ല.',
    teach: fact => `ഒരു മാതൃകാ കാര്യം സ്നേഹത്തോടെ പറയാം. ${fact}`,
    repeat: fact => `പറഞ്ഞതിന് നന്ദി. ${fact}`,
    question: 'നമ്മൾ പറഞ്ഞ മാതൃകാ കാര്യം ഓർമ്മ വരുന്നുണ്ടോ?',
    placeholderAnswer: 'മനസ്സിൽ വരുന്നത് പറഞ്ഞാൽ മതി…',
    progress: (index, count, round, rounds) => `മാതൃക ${index + 1} / ${count} · ചോദ്യം ${round + 1} / ${rounds}`,
    teaching: 'മാതൃകാ കാര്യങ്ങൾ പതുക്കെ പറയാം.',
    waiting: 'അടുത്ത ചോദ്യം വരെ നമുക്ക് സംസാരിക്കാം.',
    done: 'എന്നോടൊപ്പം സമയം ചെലവഴിച്ചതിന് നന്ദി.',
    stopped: 'സാരമില്ല. നമുക്ക് സംസാരിക്കാം.',
    calm: 'ശാന്തമായ സമയത്ത് ഈ കാര്യങ്ങൾ ചോദിക്കില്ല.',
    saveError: 'പൂർത്തിയായ വിവരം ഈ ബ്രൗസറിൽ സൂക്ഷിക്കാനായില്ല. ഈ സന്ദർശനത്തിൽ മാത്രം ഓർത്തുവെക്കാം.',
  },
};
export const IMPORTANT_SAMPLE = {
  id: 'sample-arun', sample: true,
  text: { en: 'Your son Arun lives in Dubai and calls at 8 pm.', ml: 'മകൻ അരുൺ ദുബായിലാണ് താമസം; രാത്രി എട്ടിന് വിളിക്കും.' },
};
const validText = text => typeof text === 'string' && text.trim().length > 0 && text.trim().length <= 160;
export function normalizeImportantFacts(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.filter(item => {
    const valid = item?.sample === true && typeof item.id === 'string' && /^[\w-]{1,100}$/.test(item.id)
      && !seen.has(item.id) && (validText(item.text?.en) || validText(item.text?.ml));
    if (valid) seen.add(item.id);
    return valid;
  }).slice(0, 3).map(item => ({ id: item.id, sample: true, text: {
    en: validText(item.text.en) ? item.text.en.trim() : '', ml: validText(item.text.ml) ? item.text.ml.trim() : '',
  } }));
}
export function readImportantFacts(storage = globalThis.localStorage) {
  try { return normalizeImportantFacts(JSON.parse(storage?.getItem(IMPORTANT_FACTS_KEY) || '[]')); }
  catch { return []; }
}
export function writeImportantFacts(items, storage = globalThis.localStorage) {
  const facts = normalizeImportantFacts(items);
  try { storage.setItem(IMPORTANT_FACTS_KEY, JSON.stringify(facts)); return { ok: true, facts }; }
  catch { return { ok: false, facts }; }
}
export function importantDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function importantQuestion(fact, language) {
  if (language === 'en') {
    const match = fact.match(/(?:your\s+(?:son|daughter|friend|brother|sister)\s+)([A-Za-z]{1,30})\b.*?\bcalls?\b/i);
    if (match) return `Do you remember when ${match[1]} calls?`;
  } else if (/അരുൺ.*വിളി/.test(fact)) return 'അരുൺ എപ്പോഴാണ് വിളിക്കുന്നതെന്ന് ഓർമ്മ വരുന്നുണ്ടോ?';
  return IMPORTANT_COPY[language === 'en' ? 'en' : 'ml'].question;
}
export function requestImportantDemo(storage = globalThis.sessionStorage, now = Date.now()) {
  try { storage.setItem(IMPORTANT_DEMO_KEY, String(now)); return true; } catch { return false; }
}
export function consumeImportantDemo(storage = globalThis.sessionStorage, now = Date.now()) {
  try {
    const value = storage.getItem(IMPORTANT_DEMO_KEY);
    storage.removeItem(IMPORTANT_DEMO_KEY);
    const time = Number(value);
    return value !== null && Number.isFinite(time) && time <= now && now - time < 300_000;
  } catch { return false; }
}

export function initFamilyImportantThings({ language = 'ml', document: doc = document, window: win = window, storage = globalThis.localStorage } = {}) {
  const $ = id => doc.getElementById(id);
  let lang = language === 'en' ? 'en' : 'ml', facts = readImportantFacts(storage), editing = null, status = '';
  const copy = () => IMPORTANT_COPY[lang];
  function reset() { editing = null; $('important-fact').value = ''; status = ''; }
  function render() {
    for (const [id, key] of Object.entries({ 'important-heading': 'heading', 'important-note': 'note', 'important-timing': 'timing', 'important-privacy': 'privacy',
      'important-fact-label': 'label', 'important-cancel': 'cancel', 'run-important-things': 'demo', 'important-demo-note': 'demoNote' })) $(id).textContent = copy()[key];
    $('important-fact').placeholder = copy().placeholder;
    $('important-submit').textContent = copy()[editing ? 'save' : 'add'];
    $('important-cancel').classList.toggle('hidden', !editing);
    $('important-submit').disabled = !editing && facts.length >= 3;
    $('important-status').textContent = copy()[status] || '';
    const list = $('important-list'); list.replaceChildren();
    if (!facts.length) { const p = doc.createElement('p'); p.textContent = copy().empty; list.appendChild(p); }
    for (const item of facts) {
      const row = doc.createElement('article'); row.className = 'important-item';
      const text = doc.createElement('strong'); text.textContent = item.text[lang] || copy().missing;
      const badge = doc.createElement('span'); badge.className = 'sample-pill'; badge.textContent = copy().sample;
      const actions = doc.createElement('div'); actions.className = 'button-row';
      const edit = doc.createElement('button'); edit.type = 'button'; edit.className = 'action-button'; edit.textContent = copy().edit;
      edit.setAttribute('aria-label', `${copy().edit}: ${text.textContent}`);
      edit.addEventListener('click', () => { editing = item.id; $('important-fact').value = item.text[lang] || ''; status = ''; render(); $('important-fact').focus(); });
      const remove = doc.createElement('button'); remove.type = 'button'; remove.className = 'action-button danger'; remove.textContent = copy().remove;
      remove.setAttribute('aria-label', `${copy().remove}: ${text.textContent}`);
      remove.addEventListener('click', () => {
        const result = writeImportantFacts(facts.filter(fact => fact.id !== item.id), storage);
        if (result.ok) { facts = result.facts; if (editing === item.id) reset(); }
        status = result.ok ? 'removed' : 'storageError'; render();
      });
      actions.append(edit, remove); row.append(text, badge, actions); list.appendChild(row);
    }
  }
  $('important-form').addEventListener('submit', event => {
    event.preventDefault();
    const value = $('important-fact').value.trim();
    if (!validText(value)) { status = 'invalid'; render(); return; }
    if (!editing && facts.length >= 3) { status = 'limit'; render(); return; }
    const old = facts.find(item => item.id === editing);
    // A changed fact gets a new identity so old prompt completion cannot describe new content.
    const item = { id: globalThis.crypto?.randomUUID?.() || `fact-${Date.now()}-${Math.random().toString(36).slice(2)}`, sample: true, text: { ...old?.text, [lang]: value } };
    const result = writeImportantFacts(editing ? facts.map(fact => fact.id === editing ? item : fact) : [...facts, item], storage);
    const wasEditing = Boolean(editing);
    if (result.ok) { facts = result.facts; reset(); }
    status = result.ok ? (wasEditing ? 'saved' : 'added') : 'storageError'; render();
  });
  $('important-cancel').addEventListener('click', () => { reset(); render(); });
  $('run-important-things').addEventListener('click', () => {
    if (requestImportantDemo()) win.location.assign('/#important-inline');
    else $('important-demo-status').textContent = copy().demoError;
  });
  win.addEventListener('storage', event => {
    if (event.key === IMPORTANT_FACTS_KEY || event.key === null) { facts = readImportantFacts(storage); reset(); render(); }
  });
  render();
  return { render, get facts() { return normalizeImportantFacts(facts); }, setLanguage(next) { lang = next === 'en' ? 'en' : 'ml'; reset(); $('important-demo-status').textContent = ''; render(); } };
}
