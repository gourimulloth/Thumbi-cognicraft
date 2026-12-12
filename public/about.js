import {
  applyLanguageCopy,
  getSavedLanguage,
  saveLanguage,
} from './i18n.js';

const PAGE_COPY = {
  ml: {
    title: 'തുമ്പിയെക്കുറിച്ച് — തുമ്പി / Thumbi',
    aboutHeading: 'തുമ്പിയെക്കുറിച്ച്',
    backToTalk: 'തുമ്പിയുമായി സംസാരിക്കാം',
  },
  en: {
    title: 'About Thumbi — തുമ്പി / Thumbi',
    aboutHeading: 'About Thumbi',
    backToTalk: 'Talk with Thumbi',
  },
};

function applyLanguage(next, { persist = true } = {}) {
  const language = next === 'en' ? 'en' : 'ml';
  if (persist) saveLanguage(language);
  applyLanguageCopy(language, PAGE_COPY);
  document.title = PAGE_COPY[language].title;
  document.getElementById('about-passage-ml')?.classList.toggle('hidden', language !== 'ml');
  document.getElementById('about-passage-en')?.classList.toggle('hidden', language !== 'en');
}

document.getElementById('lang-ml')?.addEventListener('click', () => applyLanguage('ml'));
document.getElementById('lang-en')?.addEventListener('click', () => applyLanguage('en'));

applyLanguage(getSavedLanguage(), { persist: false });
