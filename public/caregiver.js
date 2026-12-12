// Convenience UI lock for a sample-only hackathon demo, NOT authentication.
export const CAREGIVER_KEY = 'thumbi-caregiver-lock';
export const CAREGIVER_HANDOFF_KEY = 'thumbi-caregiver-handoff';
export const LOCKOUT_MS = 60_000;
export const INACTIVITY_MS = 120_000;
export const DEFAULT_PIN = '1234';
export const validPin = value => typeof value === 'string' && /^\d{4}$/.test(value);
function browserStore(name) { try { return globalThis[name]; } catch { return null; } }
export const CAREGIVER_COPY = {
  en: {
    heading: 'Caregiver', pin: 'Enter the 4-digit PIN', unlock: 'Unlock caregiver mode', cancel: 'Back to Talk',
    demo: 'Demo PIN, change it in settings. First-use PIN: 1234.',
    security: 'Demo convenience lock only—not secure authentication. It can be bypassed on this device. Do not use it to protect private information.',
    invalid: 'Enter exactly 4 digits.', wrong: left => `That PIN did not match. ${left} attempts left.`,
    locked: seconds => `Too many attempts. Try again in ${seconds} seconds.`,
    storageError: 'Browser storage is unavailable. PIN changes and lockout may not survive a refresh.',
    handoffError: 'Could not pass the unlock to the caregiver page. Open it and enter the PIN there.',
    lockNow: 'Lock and return to Talk', inactivity: 'Caregiver mode locks after 2 minutes with no activity.',
    hub: 'Caregiver hub', sample: 'Sample only',
    sampleNote: 'Fictional demo examples only. Do not enter real profile, notes, contacts or patient details. These three example cards are read-only and never saved or sent.',
    profile: 'Care profile', profileText: 'Sample companion: Devaki. Preferred language: choose above. Enjoys gentle conversation, music and family photos. Fictional example—not a care plan.',
    notes: 'My Day notes', notesText: 'Sample day: enjoyed looking at a family photo and listening to quiet music. Fictional example only, not an observation about anyone.',
    contacts: 'Emergency contact examples', contactsText: 'Sample family contact: 00000 00000. Sample backup contact: 00000 00000. These are placeholders, not callable numbers. This demo is not emergency care.',
    settings: 'Caregiver settings', pause: 'Pause Thumbi',
    pauseNote: 'While on, reminders wait and mood, recall, Important things and Who’s who prompts rest. Explicit conversation, photos and music remain available. Due reminders resume while this page is open; closed-app delivery is not guaranteed. Telegram scheduling and an already-started fall test are unchanged.',
    paused: 'Thumbi is resting', resumed: 'Thumbi is ready for prompts again.',
    voice: 'Voice and volume', chooseVoice: 'Choose voice', autoVoice: 'Automatic voice for this language', pitch: 'Voice pitch', volume: 'Volume',
    voiceNote: 'Uses the same browser voice settings as Talk. Evening calm mode caps the volume and slows speech. Actual audio depends on your browser and device.',
    saved: 'Settings saved in this browser.', saveFailed: 'Could not save this change in the browser.',
    pinSettings: 'Change caregiver PIN', currentPin: 'Current PIN', newPin: 'New 4-digit PIN', repeatPin: 'Repeat new PIN', changePin: 'Change PIN',
    mismatch: 'Enter the same 4-digit new PIN twice.', pinChanged: 'PIN changed in this browser. Keep it somewhere safe; this is still only a demo lock.',
    reset: 'Reset to defaults', resetHeading: 'Reset caregiver settings?',
    resetScope: 'Restores demo PIN 1234, automatic voices, pitch 1.0, full volume, calm time 4 PM and Pause off. Keeps language, photos, routines, reminders, music, Important things, Who’s who, mood and historical records. Telegram secrets and running tests are untouched.',
    confirmReset: 'I confirm this settings-only reset.', resetDone: 'Caregiver settings reset. The PIN is now 1234.', confirmNeeded: 'Confirm the settings-only reset first.',
    telegramPrivacy: 'Only setup and delivery status appears here. Bot tokens, chat IDs and API keys remain in project secrets and are never displayed.',
  },
  ml: {
    heading: 'പരിപാലകർ', pin: 'നാലക്ക രഹസ്യനമ്പർ നൽകൂ', unlock: 'പരിപാലക പേജ് തുറക്കൂ', cancel: 'സംസാര പേജിലേക്ക്',
    demo: 'പരീക്ഷണ രഹസ്യനമ്പർ ക്രമീകരണത്തിൽ മാറ്റാം. ആദ്യ നമ്പർ: 1234.',
    security: 'പരീക്ഷണത്തിന് മാത്രമുള്ള പൂട്ടാണ്; സുരക്ഷിത പ്രവേശന സംവിധാനമല്ല. ഈ ഉപകരണത്തിൽ മറികടക്കാം. സ്വകാര്യവിവരങ്ങൾ സംരക്ഷിക്കാൻ ഉപയോഗിക്കരുത്.',
    invalid: 'കൃത്യം നാല് അക്കങ്ങൾ നൽകൂ.', wrong: left => `നമ്പർ ഒത്തില്ല. ഇനി ${left} ശ്രമങ്ങൾ ബാക്കി.`,
    locked: seconds => `ശ്രമങ്ങൾ കൂടുതലായി. ${seconds} സെക്കൻഡ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കൂ.`,
    storageError: 'ഈ ബ്രൗസറിൽ സൂക്ഷിക്കാൻ കഴിയുന്നില്ല. പുതുക്കുമ്പോൾ നമ്പറോ താൽക്കാലിക പൂട്ടോ നിലനിൽക്കണമെന്നില്ല.',
    handoffError: 'തുറന്ന വിവരം പരിപാലക പേജിലേക്ക് നൽകാനായില്ല. അവിടെ നമ്പർ നൽകി തുറക്കാം.',
    lockNow: 'പൂട്ടി സംസാര പേജിലേക്ക്', inactivity: 'രണ്ട് മിനിറ്റ് ഒന്നും ചെയ്യാതിരുന്നാൽ പൂട്ടി സംസാര പേജിലേക്ക് മടങ്ങും.',
    hub: 'പരിപാലക കേന്ദ്രം', sample: 'മാതൃക മാത്രം',
    sampleNote: 'സാങ്കൽപ്പിക മാതൃകകൾ മാത്രം. യഥാർത്ഥ വ്യക്തിവിവരങ്ങളോ കുറിപ്പുകളോ ഫോൺ നമ്പറുകളോ രോഗിവിവരങ്ങളോ നൽകരുത്. ഈ മൂന്ന് ഉദാഹരണ കാർഡുകൾ വായിക്കാൻ മാത്രം; സൂക്ഷിക്കുകയോ അയയ്ക്കുകയോ ഇല്ല.',
    profile: 'പരിചരണ മാതൃക', profileText: 'മാതൃകയിലെ കൂട്ടുകാരി: ദേവകി. ഇഷ്ടമുള്ള ഭാഷ മുകളിൽ തിരഞ്ഞെടുക്കാം. സൗമ്യമായ സംസാരം, പാട്ട്, കുടുംബ ചിത്രങ്ങൾ ഇഷ്ടമാണ്. സാങ്കൽപ്പിക ഉദാഹരണം; പരിചരണ നിർദേശമല്ല.',
    notes: 'എന്റെ ദിവസത്തെ കുറിപ്പുകൾ', notesText: 'മാതൃകാ ദിവസം: കുടുംബ ചിത്രം നോക്കിയും ശാന്തമായ പാട്ട് കേട്ടും സമയം ചെലവഴിച്ചു. സാങ്കൽപ്പിക ഉദാഹരണം മാത്രം; ആരെയും കുറിച്ചുള്ള നിരീക്ഷണമല്ല.',
    contacts: 'അടിയന്തര ബന്ധങ്ങളുടെ മാതൃക', contactsText: 'മാതൃകാ കുടുംബ ബന്ധം: 00000 00000. മറ്റൊരു മാതൃകാ ബന്ധം: 00000 00000. ഇവ ഉദാഹരണങ്ങൾ മാത്രം; വിളിക്കാവുന്ന നമ്പറുകളല്ല. ഇത് അടിയന്തര സഹായ സേവനമല്ല.',
    settings: 'പരിപാലക ക്രമീകരണങ്ങൾ', pause: 'തുമ്പിക്ക് വിശ്രമം',
    pauseNote: 'ഇത് ഓണായാൽ ഓർമ്മിപ്പിക്കലുകൾ കാത്തിരിക്കും; മനോഭാവം, ഓർമ്മ, ഓർത്തുവെക്കേണ്ട കാര്യങ്ങൾ, ആളുകളുടെ കാർഡുകൾ എന്നിവ ചോദിക്കില്ല. നിങ്ങൾ തുടങ്ങുന്ന സംസാരം, ഫോട്ടോ, പാട്ട് ലഭ്യമാണ്. വിശ്രമം ഓഫ് ചെയ്യുമ്പോൾ ഈ ദിവസം കാത്തിരുന്ന ഓർമ്മിപ്പിക്കലുകൾ വരാം. പേജ് അടച്ചിരിക്കുമ്പോൾ ഉറപ്പില്ല. ടെലഗ്രാം സമയവും തുടങ്ങിയ വീഴ്ച പരീക്ഷണവും മാറില്ല.',
    paused: 'തുമ്പി വിശ്രമിക്കുകയാണ്', resumed: 'തുമ്പി വീണ്ടും സംസാരിക്കാൻ തയ്യാറാണ്.',
    voice: 'ശബ്ദവും ശബ്ദനിലയും', chooseVoice: 'ശബ്ദം തിരഞ്ഞെടുക്കൂ', autoVoice: 'ഈ ഭാഷയിലെ ശബ്ദം സ്വയം തിരഞ്ഞെടുക്കാം', pitch: 'ശബ്ദത്തിന്റെ പിച്ച്', volume: 'ശബ്ദനില',
    voiceNote: 'സംസാര പേജിലെ അതേ ബ്രൗസർ ശബ്ദ ക്രമീകരണങ്ങൾ. വൈകുന്നേരത്തെ ശാന്തമായ സമയത്ത് ശബ്ദം കുറച്ചും പതുക്കെയും സംസാരിക്കും. ശബ്ദം ബ്രൗസറും ഉപകരണവും അനുസരിച്ചിരിക്കും.',
    saved: 'ക്രമീകരണങ്ങൾ ഈ ബ്രൗസറിൽ സൂക്ഷിച്ചു.', saveFailed: 'ഈ മാറ്റം ബ്രൗസറിൽ സൂക്ഷിക്കാനായില്ല.',
    pinSettings: 'പരിപാലക രഹസ്യനമ്പർ മാറ്റാം', currentPin: 'ഇപ്പോഴത്തെ രഹസ്യനമ്പർ', newPin: 'പുതിയ നാലക്ക നമ്പർ', repeatPin: 'പുതിയ നമ്പർ വീണ്ടും', changePin: 'നമ്പർ മാറ്റൂ',
    mismatch: 'ഒരേ പുതിയ നാലക്ക നമ്പർ രണ്ടുതവണ നൽകൂ.', pinChanged: 'ഈ ബ്രൗസറിലെ നമ്പർ മാറ്റി. സുരക്ഷിതമായി ഓർത്തുവെക്കൂ; ഇത് പരീക്ഷണ പൂട്ടു മാത്രമാണ്.',
    reset: 'പഴയ ക്രമീകരണങ്ങളിലേക്ക്', resetHeading: 'പരിപാലക ക്രമീകരണങ്ങൾ പഴയതാക്കണോ?',
    resetScope: 'നമ്പർ 1234, സ്വയം തിരഞ്ഞെടുക്കുന്ന ശബ്ദം, പിച്ച് 1.0, പൂർണ്ണ ശബ്ദനില, ശാന്തസമയം വൈകിട്ട് നാല്, വിശ്രമം ഓഫ് എന്നിങ്ങനെ മടങ്ങും. ഭാഷ, ഫോട്ടോ, ദിവസചര്യ, ഓർമ്മിപ്പിക്കൽ, പാട്ട്, ഓർത്തുവെക്കേണ്ട കാര്യങ്ങൾ, ആളുടെ കാർഡ്, മനോഭാവം, പഴയ രേഖകൾ എന്നിവ നിലനിൽക്കും. ടെലഗ്രാം രഹസ്യവിവരങ്ങളും തുടങ്ങിയ പരീക്ഷണങ്ങളും മാറില്ല.',
    confirmReset: 'ക്രമീകരണങ്ങൾ മാത്രം പഴയതാക്കാൻ സമ്മതിക്കുന്നു.', resetDone: 'പരിപാലക ക്രമീകരണങ്ങൾ പഴയതാക്കി. നമ്പർ ഇനി 1234.', confirmNeeded: 'ആദ്യം ക്രമീകരണങ്ങൾ മാത്രം പഴയതാക്കാൻ സമ്മതിക്കൂ.',
    telegramPrivacy: 'ഒരുക്കവും അയച്ചതിന്റെ വിവരവും മാത്രം ഇവിടെ കാണിക്കും. ബോട്ടിന്റെ രഹസ്യവിവരങ്ങളും ചാറ്റ് തിരിച്ചറിയൽ നമ്പറും സേവന കീകളും പദ്ധതിയുടെ രഹസ്യങ്ങളിൽ മാത്രം; ഇവിടെ കാണിക്കില്ല.',
  },
};

export function createCaregiverLock({ storage = browserStore('localStorage'), clock = () => Date.now() } = {}) {
  let memory = { pin: DEFAULT_PIN, attempts: 0, lockedUntil: 0 };
  let storageError = !storage;
  function state() {
    try {
      const raw = storage?.getItem(CAREGIVER_KEY);
      if (raw !== null && raw !== undefined) {
        const value = JSON.parse(raw);
        if (validPin(value?.pin) && Number.isInteger(value.attempts) && value.attempts >= 0 && value.attempts <= 3
          && Number.isFinite(value.lockedUntil) && value.lockedUntil >= 0) memory = { pin: value.pin, attempts: value.attempts, lockedUntil: value.lockedUntil };
      }
    } catch { storageError = true; }
    if (memory.lockedUntil && clock() >= memory.lockedUntil) { memory = { ...memory, attempts: 0, lockedUntil: 0 }; save(); }
    return { ...memory, storageError };
  }
  function save() {
    try { if (!storage) throw new Error('unavailable'); storage.setItem(CAREGIVER_KEY, JSON.stringify(memory)); storageError = false; return true; }
    catch { storageError = true; return false; }
  }
  function verify(pin) {
    const current = state();
    if (current.lockedUntil > clock()) return { ok: false, error: 'locked', seconds: Math.ceil((current.lockedUntil - clock()) / 1000) };
    if (!validPin(pin)) return { ok: false, error: 'invalid' };
    if (pin === current.pin) { memory = { ...memory, attempts: 0, lockedUntil: 0 }; save(); return { ok: true }; }
    memory.attempts++;
    if (memory.attempts >= 3) memory.lockedUntil = clock() + LOCKOUT_MS;
    save();
    return memory.lockedUntil ? { ok: false, error: 'locked', seconds: 60 } : { ok: false, error: 'wrong', left: 3 - memory.attempts };
  }
  return {
    state, verify,
    changePin(current, next, repeat) {
      if (!validPin(next) || next !== repeat) return { ok: false, error: 'mismatch' };
      const result = verify(current); if (!result.ok) return result;
      memory.pin = next; return save() ? { ok: true } : { ok: false, error: 'saveFailed' };
    },
    restoreDefault() { memory = { pin: DEFAULT_PIN, attempts: 0, lockedUntil: 0 }; return save(); },
  };
}
export function requestCaregiverHandoff(lock, session = browserStore('sessionStorage'), now = Date.now()) {
  try { session.setItem(CAREGIVER_HANDOFF_KEY, JSON.stringify({ at: now, pin: lock.state().pin })); return true; }
  catch { return false; }
}
export function consumeCaregiverHandoff(lock, session = browserStore('sessionStorage'), now = Date.now()) {
  try {
    const raw = session.getItem(CAREGIVER_HANDOFF_KEY); session.removeItem(CAREGIVER_HANDOFF_KEY);
    const value = JSON.parse(raw || 'null'), current = lock.state();
    return Boolean(value && current.lockedUntil <= now && value.pin === current.pin && value.at <= now && now - value.at < 30_000);
  } catch { return false; }
}
export function pinResultText(result, language) {
  const copy = CAREGIVER_COPY[language === 'en' ? 'en' : 'ml'];
  return typeof copy[result.error] === 'function' ? copy[result.error](result.seconds ?? result.left) : copy[result.error] || '';
}

export function initCaregiverGate({ mode = 'talk', getLanguage = () => 'ml', beforeOpen = () => {}, onUnlock = () => {}, onLock = () => {},
  document: doc = document, window: win = window, lock = createCaregiverLock(), session = browserStore('sessionStorage'), clock = () => Date.now() } = {}) {
  const $ = id => doc.getElementById(id), dialog = $('caregiver-dialog');
  let unlocked = false, lastActivity = clock(), message = '', dead = false;
  const copy = () => CAREGIVER_COPY[getLanguage() === 'en' ? 'en' : 'ml'];
  function render() {
    for (const [id, key] of Object.entries({ 'caregiver-pin-heading': 'heading', 'caregiver-pin-label': 'pin', 'caregiver-unlock': 'unlock',
      'caregiver-cancel': 'cancel', 'caregiver-demo-note': 'demo', 'caregiver-security-note': 'security', 'caregiver-lock-now': 'lockNow' })) if ($(id)) $(id).textContent = copy()[key];
    const state = lock.state(), seconds = Math.ceil((state.lockedUntil - clock()) / 1000);
    $('caregiver-pin-status').textContent = seconds > 0 ? copy().locked(seconds) : message;
    $('caregiver-unlock').disabled = seconds > 0; $('caregiver-pin').disabled = seconds > 0;
    $('caregiver-storage-note').textContent = state.storageError ? copy().storageError : '';
  }
  function open() {
    beforeOpen(); $('caregiver-pin').value = ''; message = ''; render();
    if (!dialog.open) dialog.showModal(); $('caregiver-pin').focus();
  }
  function leave() {
    unlocked = false; if ($('family-main')) $('family-main').classList.add('hidden');
    onLock(); if (dialog.open) dialog.close(); $('caregiver-pin').value = '';
    win.location.assign('/');
  }
  function check() {
    if (dead) return;
    if (unlocked && (clock() - lastActivity >= INACTIVITY_MS || lock.state().lockedUntil > clock())) { leave(); return; }
    if (dialog.open) render();
  }
  function activity() {
    if (!unlocked) return;
    // Check the old deadline BEFORE accepting activity, including waking from sleep.
    if (clock() - lastActivity >= INACTIVITY_MS) { leave(); return; }
    lastActivity = clock();
  }
  function enter() {
    if (mode === 'talk') {
      if (!requestCaregiverHandoff(lock, session, clock())) { message = copy().handoffError; render(); return; }
      dialog.close(); win.location.assign('/family'); return;
    }
    unlocked = true; lastActivity = clock(); dialog.close(); $('caregiver-pin').value = '';
    $('family-main')?.classList.remove('hidden'); onUnlock();
  }
  $('caregiver-pin-form').addEventListener('submit', event => {
    event.preventDefault(); const result = lock.verify($('caregiver-pin').value); $('caregiver-pin').value = '';
    if (result.ok) enter(); else { message = result.error === 'locked' ? '' : pinResultText(result, getLanguage()); render(); }
  });
  $('caregiver-open')?.addEventListener('click', open);
  $('recall-dashboard')?.addEventListener('click', event => { event.preventDefault(); open(); });
  $('caregiver-cancel').addEventListener('click', () => { if (mode === 'family') leave(); else dialog.close(); });
  dialog.addEventListener('cancel', event => { if (mode === 'family') { event.preventDefault(); leave(); } });
  $('caregiver-lock-now')?.addEventListener('click', leave);
  for (const event of ['pointerdown', 'keydown', 'input', 'scroll']) doc.addEventListener(event, activity, { capture: true, passive: true });
  doc.addEventListener('visibilitychange', check);
  win.addEventListener('storage', event => { if (event.key === CAREGIVER_KEY || event.key === null) check(); });
  win.addEventListener('pagehide', () => { if (mode === 'family') { unlocked = false; $('family-main')?.classList.add('hidden'); onLock(); } });
  win.addEventListener('pageshow', event => { if (mode === 'family' && event.persisted) open(); });
  const timer = setInterval(check, 1000);
  render();
  if (mode === 'family') {
    $('family-main')?.classList.add('hidden');
    if (consumeCaregiverHandoff(lock, session, clock())) enter(); else open();
  }
  return { lock, render() { message = ''; render(); }, check, leave, get unlocked() { return unlocked; },
    get remainingIdleSeconds() { return unlocked ? Math.max(0, Math.ceil((INACTIVITY_MS - (clock() - lastActivity)) / 1000)) : 0; },
    destroy() { dead = true; clearInterval(timer); } };
}
