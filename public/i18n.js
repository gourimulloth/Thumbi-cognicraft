import { renderTodayDate, startDateClock } from './date.js';

const STORAGE_KEY = 'thumbi-lang';
const LEGACY_STORAGE_KEY = 'thuna-lang';

export const SHARED_COPY = {
  ml: {
    skipMic: 'മൈക്കിലേക്ക് പോകാം',
    skipFamily: 'കുടുംബ പേജിലേക്ക് പോകാം',
    skipAbout: 'തുമ്പിയെക്കുറിച്ച് വായിക്കാം',
    tagline: 'തുമ്പി ഒന്നും മറക്കില്ല. എന്നും കൂടെ.',
    navTalk: 'സംസാരിക്കാം',
    navFamily: 'കുടുംബം',
    navCaregiver: 'പരിപാലകർ',
    navAbout: 'തുമ്പിയെക്കുറിച്ച്',
    footerNote: 'സമ്മതത്തോടെയുള്ള വിവരങ്ങൾ മാത്രം · വൈദ്യോപദേശമോ അടിയന്തര സേവനമോ അല്ല',
    footerFamily: 'ഈ കമ്പ്യൂട്ടറിലെ കണക്കുകൾ മാത്രം · രോഗനിർണയമല്ല',
  },
  en: {
    skipMic: 'Skip to microphone',
    skipFamily: 'Skip to Family form',
    skipAbout: 'Skip to About Thumbi',
    tagline: 'Thumbi never forgets. Always by your side.',
    navTalk: 'Talk',
    navFamily: 'Family',
    navCaregiver: 'Caregiver',
    navAbout: 'About',
    footerNote: 'Use with consent · Not medical advice or emergency care',
    footerFamily: 'Local aggregate observations · Not a diagnosis',
  },
};

export function getSavedLanguage() {
  const shared = typeof window === 'undefined' ? null : window.thumbiLanguage?.get?.();
  if (shared === 'ml' || shared === 'en') return shared;
  try {
    const value = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (value === 'ml' || value === 'en') return value;
  } catch {}
  const preferred = typeof navigator !== 'undefined' ? navigator.language : '';
  return /^ml(?:-|$)/i.test(preferred || '') ? 'ml' : 'en';
}

export function saveLanguage(language) {
  const next = language === 'en' ? 'en' : 'ml';
  if (typeof window !== 'undefined' && window.thumbiLanguage?.set) return window.thumbiLanguage.set(next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {}
  return next;
}

export function localizePhoto(photo, language) {
  if (!photo) return null;
  const localized = photo[language];
  if (photo.languageScoped) {
    return { ...photo, name: localized?.name || '', relationship: localized?.relationship || '', story: localized?.story || '' };
  }
  return {
    ...photo,
    name: localized?.name || photo.name,
    relationship: localized?.relationship || photo.relationship,
    story: localized?.story || photo.story,
  };
}

export function applyLanguageCopy(language, extraCopy = {}) {
  if (typeof window !== 'undefined') window.thumbiLanguage?.apply?.(language);
  document.documentElement.lang = language;
  if (document.documentElement.dataset) document.documentElement.dataset.language = language;
  const merged = { ...SHARED_COPY[language], ...(extraCopy[language] || {}) };
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (key in merged) el.textContent = merged[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (key in merged) el.placeholder = merged[key];
  });
  const mlBtn = document.getElementById('lang-ml');
  const enBtn = document.getElementById('lang-en');
  if (mlBtn) mlBtn.setAttribute('aria-pressed', String(language === 'ml'));
  if (enBtn) enBtn.setAttribute('aria-pressed', String(language === 'en'));
  renderTodayDate(language);
  startDateClock();
}

export function finishLanguageBoot() {
  if (typeof window !== 'undefined' && window.thumbiLanguage?.reveal) window.thumbiLanguage.reveal();
  else document.documentElement.classList?.remove('language-pending');
}

// A page can outlive a language choice made in another tab or screen (bfcache).
// Reconcile only actual changes; focus/restore must not restart the same chat.
export function watchSavedLanguage(getLanguage, onChange) {
  const sync = () => {
    if (document.hidden) return;
    const saved = getSavedLanguage();
    if (saved !== getLanguage()) onChange(saved);
  };
  const storageChanged = event => {
    if (event.key === STORAGE_KEY || event.key === LEGACY_STORAGE_KEY || event.key === null) sync();
  };
  // Run before existing resume handlers so they also see the selected language.
  window.addEventListener('storage', storageChanged, true);
  window.addEventListener('pageshow', sync, true);
  window.addEventListener('focus', sync, true);
  document.addEventListener('visibilitychange', sync, true);
}
