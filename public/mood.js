// Mood is an explicit choice, never inferred from speech or sent to the chat AI.
export const MOOD_KEY = 'thumbi-daily-mood';
export const MOOD_VALUES = ['good', 'okay', 'low'];
export const MOOD_LABELS = {
  en: { good: 'Happy', okay: 'Okay', low: 'Sad' },
  ml: { good: 'സന്തോഷം', okay: 'കുഴപ്പമില്ല', low: 'സങ്കടം' },
};
export const MOOD_COPY = {
  en: {
    heading: 'How are you feeling today?',
    note: 'Optional. Only your mood choice is saved for the family summary.',
    saving: 'Saving your mood for the family summary…',
    pending: 'Your choice is saved here; family reporting is not confirmed yet. Keep this page open to retry.',
    unavailable: 'Your choice could not be saved in this browser; family reporting is not confirmed yet.',
    replies: { good: 'I am glad you feel happy today.', okay: 'I am here to keep you company today.', low: 'I am here with you, even on a sad day.' },
  },
  ml: {
    heading: 'ഇന്ന് മനസ്സ് എങ്ങനെയുണ്ട്?',
    note: 'ഇഷ്ടമുണ്ടെങ്കിൽ മാത്രം പറയൂ; വീട്ടുകാർക്കായി മനോഭാവം മാത്രം സൂക്ഷിക്കും.',
    saving: 'വീട്ടുകാർക്കായി മനോഭാവം സൂക്ഷിക്കുന്നു…',
    pending: 'നിങ്ങളുടെ മനോഭാവം ഇവിടെ സൂക്ഷിച്ചു; വീട്ടുകാർക്കുള്ള രേഖയിൽ എത്തിയോ എന്ന് ഉറപ്പില്ല, വീണ്ടും ശ്രമിക്കാൻ പേജ് തുറന്നുവെക്കൂ.',
    unavailable: 'ഈ ബ്രൗസറിൽ സൂക്ഷിക്കാനായില്ല; വീട്ടുകാർക്കുള്ള രേഖയിൽ എത്തിയോ എന്ന് ഉറപ്പില്ല.',
    replies: { good: 'ഇന്ന് സന്തോഷമാണെന്ന് കേട്ടതിൽ എനിക്കും സന്തോഷം.', okay: 'ഇന്ന് കൂട്ടിന് ഞാൻ കൂടെയുണ്ട്.', low: 'സങ്കടമുള്ള ദിവസവും ഞാൻ കൂടെയുണ്ട്.' },
  },
};

export function moodDay(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function moodStorage() { try { return globalThis.localStorage; } catch { return null; } }

export function readMoodChoice(storage = moodStorage(), date = new Date()) {
  try {
    const saved = JSON.parse(storage?.getItem(MOOD_KEY) || 'null');
    return saved && Object.keys(saved).length === 2 && saved.day === moodDay(date)
      && MOOD_VALUES.includes(saved.mood) ? saved.mood : null;
  } catch { return null; }
}

export function saveMoodChoice(mood, storage = moodStorage(), date = new Date()) {
  if (!MOOD_VALUES.includes(mood)) return false;
  try {
    storage.setItem(MOOD_KEY, JSON.stringify({ day: moodDay(date), mood }));
    globalThis.window?.dispatchEvent(new Event('thumbi-local-care-change'));
    return true;
  } catch { return false; }
}

export function initMoodCheckIn({ getLanguage = () => 'ml', canChoose = () => true,
  respond = () => {}, reportMood = () => {}, isQuiet = () => false, document: doc = document,
  storage = moodStorage(), clock = () => new Date() } = {}) {
  const $ = key => doc.getElementById(key);
  let day = moodDay(clock());
  let greetedDay = '';
  let mood = null;
  let pending = false;
  let reported = false;
  let synced = false;
  let savedHere = false;
  let failed = false;
  let paused = false;
  let timer = null;

  function load() {
    mood = null; pending = false; reported = false; synced = false; savedHere = false; failed = false;
    mood = readMoodChoice(storage, clock());
    savedHere = Boolean(mood);
  }
  function save() {
    savedHere = saveMoodChoice(mood, storage, clock());
  }
  function refreshDay() {
    const next = moodDay(clock());
    if (next !== day) { day = next; greetedDay = ''; load(); }
  }
  function render() {
    refreshDay();
    const lang = getLanguage() === 'en' ? 'en' : 'ml';
    const copy = MOOD_COPY[lang];
    const visible = !paused && !isQuiet() && greetedDay === day && (!mood || !synced);
    $('mood-check-in').classList.toggle('hidden', !visible);
    $('mood-check-heading').textContent = copy.heading;
    $('mood-check-note').textContent = copy.note;
    $('mood-check-choices').classList.toggle('hidden', Boolean(mood));
    $('mood-check-heading').classList.toggle('hidden', Boolean(mood));
    $('mood-check-note').classList.toggle('hidden', Boolean(mood));
    $('mood-check-status').textContent = !mood || synced ? '' : failed ? copy[savedHere ? 'pending' : 'unavailable'] : copy.saving;
    for (const value of MOOD_VALUES) {
      $('mood-check-' + value).disabled = paused || Boolean(mood) || !canChoose();
      $('mood-label-' + value).textContent = MOOD_LABELS[lang][value];
    }
  }
  function report() {
    if (!mood || reported) return;
    reported = true; pending = true;
    reportMood(mood);
  }
  function choose(value) {
    refreshDay();
    if (paused || isQuiet() || greetedDay !== day || mood || !MOOD_VALUES.includes(value) || !canChoose()) return;
    mood = value; save(); report(); render();
    respond(MOOD_COPY[getLanguage() === 'en' ? 'en' : 'ml'].replies[value]);
  }
  function onStatus(state, { error = false, moodPending = false } = {}) {
    refreshDay();
    // Never use yesterday's server response as today's mood.
    if (!error && state?.day === day && MOOD_VALUES.includes(state?.today?.mood)) {
      if (!pending || state.today.mood === mood) {
        mood = state.today.mood; pending = false; synced = true; failed = false; save();
      }
      else failed = moodPending;
    } else if (mood) {
      failed = error || moodPending;
      report();
    }
    render();
  }
  for (const value of MOOD_VALUES) $('mood-check-' + value).addEventListener('click', () => choose(value));
  const visible = () => { if (!doc.hidden) render(); };
  const stored = event => { if (event.key === MOOD_KEY || event.key === null) { load(); render(); } };
  doc.addEventListener('visibilitychange', visible);
  globalThis.window?.addEventListener('storage', stored);
  function resume() { paused = false; if (timer === null) timer = setInterval(visible, 15000); render(); }
  load(); resume();
  return {
    greeting() { refreshDay(); greetedDay = day; render(); },
    render, onStatus, resume,
    pause() { paused = true; clearInterval(timer); timer = null; render(); },
    destroy() {
      this.pause(); doc.removeEventListener('visibilitychange', visible);
      globalThis.window?.removeEventListener('storage', stored);
    },
  };
}
