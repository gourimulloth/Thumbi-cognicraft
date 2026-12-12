import { renderTodayDate } from './date.js';

const STORAGE_KEY = 'thuna-lang';

export const SHARED_COPY = {
  ml: {
    skipMic: 'മൈക്കിലേക്ക് പോകാം',
    skipFamily: 'കുടുംബ പേജിലേക്ക് പോകാം',
    skipAbout: 'തുണയെക്കുറിച്ച് വായിക്കാം',
    tagline: 'എന്നും കൂടെ',
    navTalk: 'സംസാരിക്കാം',
    navFamily: 'കുടുംബം',
    navAbout: 'തുണയെക്കുറിച്ച്',
    footerNote: 'മാതൃകാ വിവരങ്ങൾ മാത്രം · വൈദ്യോപദേശമല്ല',
    footerFamily: 'മാതൃകാ വിവരങ്ങൾ മാത്രം · യഥാർത്ഥ രോഗികളുടെ വിവരങ്ങൾ നൽകരുത്',
  },
  en: {
    skipMic: 'Skip to microphone',
    skipFamily: 'Skip to Family form',
    skipAbout: 'Skip to About Thuna',
    tagline: 'Always by your side',
    navTalk: 'Talk',
    navFamily: 'Family',
    navAbout: 'About',
    footerNote: 'Sample data only · A warm companion, not medical diagnosis',
    footerFamily: 'Sample data only · Do not upload real patient records',
  },
};

export function getSavedLanguage() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'ml' || value === 'en') return value;
  } catch {}
  return null;
}

export function saveLanguage(language) {
  const next = language === 'en' ? 'en' : 'ml';
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {}
  return next;
}

export function applyLanguageCopy(language, extraCopy = {}) {
  document.documentElement.lang = language;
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
}

export function initWelcomeScreen(onChoose) {
  const overlay = document.getElementById('welcome-overlay');
  const saved = getSavedLanguage();
  if (!overlay) return saved || 'ml';

  if (saved) {
    overlay.classList.add('hidden');
    return saved;
  }

  overlay.classList.remove('hidden');
  const choose = lang => {
    const picked = saveLanguage(lang);
    overlay.classList.add('hidden');
    onChoose(picked);
  };
  document.getElementById('welcome-ml')?.addEventListener('click', () => choose('ml'));
  document.getElementById('welcome-en')?.addEventListener('click', () => choose('en'));
  return 'ml';
}
