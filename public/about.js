const COPY = {
  en: {
    talkLink: 'Talk',
    aboutLink: 'About',
    languageLabel: 'Let’s talk in',
    aboutEyebrow: 'ABOUT THUNA',
    aboutHeading: 'About Thuna',
    backToTalk: 'Talk with Thuna',
    sampleOnly: 'Sample conversations only · Nothing saved by Thuna',
    medicalNote: 'A companion, not medical advice or emergency care.',
    title: 'About Thuna — Always by your side',
  },
  ml: {
    talkLink: 'സംസാരിക്കാം',
    aboutLink: 'തുണയെക്കുറിച്ച്',
    languageLabel: 'ഭാഷ',
    aboutEyebrow: 'തുണയെക്കുറിച്ച്',
    aboutHeading: 'തുണയെക്കുറിച്ച്',
    backToTalk: 'തുണയുമായി സംസാരിക്കാം',
    sampleOnly: 'മാതൃകാ സംഭാഷണങ്ങൾ മാത്രം · തുണ സംഭാഷണം സൂക്ഷിക്കില്ല',
    medicalNote: 'ഒരു കൂട്ടുകാരൻ മാത്രം. ചികിത്സയ്ക്കോ അടിയന്തര സഹായത്തിനോ അല്ല.',
    title: 'തുണയെക്കുറിച്ച് — എന്നും കൂടെ',
  },
};

const $ = id => document.getElementById(id);

function setLanguage(language) {
  const next = language === 'ml' ? 'ml' : 'en';
  document.documentElement.lang = next;
  const copy = COPY[next];
  document.querySelectorAll('[data-copy]').forEach(element => {
    element.textContent = copy[element.dataset.copy] || '';
  });
  $('lang-en').setAttribute('aria-pressed', String(next === 'en'));
  $('lang-ml').setAttribute('aria-pressed', String(next === 'ml'));
  document.title = copy.title;

  const container = $('about-passages');
  const enCard = $('about-card-en');
  const mlCard = $('about-card-ml');
  if (next === 'ml') {
    container.prepend(mlCard);
  } else {
    container.prepend(enCard);
  }
  mlCard.classList.toggle('is-primary', next === 'ml');
  enCard.classList.toggle('is-primary', next === 'en');

  try { sessionStorage.setItem('thuna-lang', next); } catch {}
}

$('lang-en').addEventListener('click', () => setLanguage('en'));
$('lang-ml').addEventListener('click', () => setLanguage('ml'));

let saved = 'en';
try {
  if (sessionStorage.getItem('thuna-lang') === 'ml') saved = 'ml';
} catch {}
setLanguage(saved);
