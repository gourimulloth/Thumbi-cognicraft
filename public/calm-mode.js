export const CALM_TIME_KEY = 'thumbi-calm-start-time';
export const CALM_PREVIEW_KEY = 'thumbi-calm-preview';
export const DEFAULT_CALM_TIME = '16:00';
export const CALM_RATE = 0.7;
export const CALM_VOLUME = 0.65;

export const CALM_COPY = {
  en: {
    startLabel: 'Calm mode start time',
    settingNote: 'From this time each evening, Thumbi speaks slower and softer, with shorter sentences and no recall questions. Uses this device’s local time.',
    saved: 'Calm mode time saved on this browser.',
    invalid: 'Please choose a valid time.',
    saveFailed: 'Could not save the time in this browser.',
    preview: 'Preview calm mode',
    previewNote: 'Opens Talk in calm mode for this visit only. Your saved start time stays unchanged.',
    previewFailed: 'Could not open a temporary preview in this browser.',
    heading: 'Evening calm mode',
    previewHeading: 'Calm mode preview',
    question: 'Would you like music or to look at photos?',
    music: 'Music', photos: 'Photos',
    musicUnavailable: 'Music is not available yet. We can look at photos instead.',
    photosUnavailable: 'No family photo is available yet.',
  },
  ml: {
    startLabel: 'ശാന്തമായി സംസാരിക്കാൻ തുടങ്ങുന്ന സമയം',
    settingNote: 'ഈ സമയം മുതൽ വൈകുന്നേരങ്ങളിൽ തുമ്പി പതുക്കെ, മൃദുവായി, ചെറിയ വാക്യങ്ങളിൽ സംസാരിക്കും. ഓർമ്മ ചോദ്യങ്ങൾ ചോദിക്കില്ല. ഈ ഉപകരണത്തിലെ സമയമാണ് ഉപയോഗിക്കുന്നത്.',
    saved: 'സമയം ഈ ബ്രൗസറിൽ സൂക്ഷിച്ചു.',
    invalid: 'ശരിയായ സമയം തിരഞ്ഞെടുക്കൂ.',
    saveFailed: 'സമയം ഈ ബ്രൗസറിൽ സൂക്ഷിക്കാനായില്ല.',
    preview: 'ശാന്തമായ സംസാരം പരീക്ഷിക്കൂ',
    previewNote: 'ഇപ്പോൾ സംസാര പേജിൽ ശാന്തമായ സംസാരം പരീക്ഷിക്കാം. പേജ് വിടുന്നതുവരെ മാത്രം. സൂക്ഷിച്ച സമയം മാറില്ല.',
    previewFailed: 'ഈ ബ്രൗസറിൽ പരീക്ഷണം തുറക്കാനായില്ല.',
    heading: 'വൈകുന്നേരത്തെ ശാന്തമായ സംസാരം',
    previewHeading: 'ശാന്തമായ സംസാരത്തിന്റെ പരീക്ഷണം',
    question: 'പാട്ട് കേൾക്കണോ, അതോ ഫോട്ടോകൾ നോക്കണോ?',
    music: 'പാട്ട്', photos: 'ഫോട്ടോകൾ',
    musicUnavailable: 'പാട്ട് ഇപ്പോൾ ലഭ്യമല്ല. പകരം ഫോട്ടോകൾ നോക്കാം.',
    photosUnavailable: 'കുടുംബ ചിത്രം ഇതുവരെ ലഭ്യമല്ല.',
  },
};

export function validCalmTime(time) {
  return typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function getCalmTime(storage = globalThis.localStorage) {
  try {
    const time = storage?.getItem(CALM_TIME_KEY);
    return validCalmTime(time) ? time : DEFAULT_CALM_TIME;
  } catch { return DEFAULT_CALM_TIME; }
}

export function saveCalmTime(time, storage = globalThis.localStorage) {
  if (!validCalmTime(time)) return false;
  try { storage.setItem(CALM_TIME_KEY, time); return true; }
  catch { return false; }
}

// Calm mode lasts from the selected local minute until midnight each day.
export function isCalmTime(time, date = new Date()) {
  const [hours, minutes] = (validCalmTime(time) ? time : DEFAULT_CALM_TIME).split(':').map(Number);
  return date.getHours() * 60 + date.getMinutes() >= hours * 60 + minutes;
}

export function calmVoiceSettings(active, settings) {
  return active ? { ...settings, rate: CALM_RATE, volume: Math.min(settings.volume ?? 1, CALM_VOLUME) } : settings;
}

export function requestCalmPreview(storage = globalThis.sessionStorage, now = Date.now()) {
  try { storage.setItem(CALM_PREVIEW_KEY, String(now)); return true; }
  catch { return false; }
}

export function consumeCalmPreview(storage = globalThis.sessionStorage, now = Date.now()) {
  try {
    const value = storage.getItem(CALM_PREVIEW_KEY);
    storage.removeItem(CALM_PREVIEW_KEY);
    const started = Number(value);
    return value !== null && Number.isFinite(started) && now >= started && now - started < 300000;
  } catch { return false; }
}
