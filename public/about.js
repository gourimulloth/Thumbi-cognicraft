import {
  applyLanguageCopy,
  initWelcomeScreen,
  saveLanguage,
} from './i18n.js';

const PAGE_COPY = {
  ml: {
    title: 'തുണയെക്കുറിച്ച് — തുണ / Thuna',
    aboutHeading: 'തുണയെക്കുറിച്ച്',
    backToTalk: 'തുണയുമായി സംസാരിക്കാം',
  },
  en: {
    title: 'About Thuna — തുണ / Thuna',
    aboutHeading: 'About Thuna',
    backToTalk: 'Talk with Thuna',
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

const initialLang = initWelcomeScreen(picked => applyLanguage(picked, { persist: false }));
applyLanguage(initialLang, { persist: false });
