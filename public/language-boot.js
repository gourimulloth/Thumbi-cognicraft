(() => {
  const root = document.documentElement;
  root.classList.add('language-pending');
  const readSaved = () => {
    try {
      const saved = localStorage.getItem('thumbi-lang') || localStorage.getItem('thuna-lang');
      return saved === 'ml' || saved === 'en' ? saved : null;
    } catch { return null; }
  };
  const preferredLanguage = () => {
    const preferences = [...(navigator.languages || []), navigator.language || ''];
    if (preferences.some(value => /^ml(?:-|$)/i.test(value))) return 'ml';
    return 'en';
  };
  let language = readSaved() || preferredLanguage();
  const apply = value => {
    language = value === 'en' ? 'en' : 'ml';
    root.lang = language;
    root.dataset.language = language;
    return language;
  };
  const titles = {
    ml: {
      talk: 'തുമ്പി / Thumbi — തുമ്പി ഒന്നും മറക്കില്ല. എന്നും കൂടെ.',
      family: 'പരിപാലകർ — തുമ്പി / Thumbi',
      about: 'തുമ്പിയെക്കുറിച്ച് — തുമ്പി / Thumbi',
    },
    en: {
      talk: 'തുമ്പി / Thumbi — Thumbi never forgets. Always by your side.',
      family: 'Caregiver — തുമ്പി / Thumbi',
      about: 'About Thumbi — തുമ്പി / Thumbi',
    },
  };
  apply(language);
  const pathname = location.pathname.replace(/\/$/, '') || '/';
  document.title = titles[language][pathname === '/about' ? 'about' : pathname === '/family' ? 'family' : 'talk'];
  window.thumbiLanguage = Object.freeze({
    get() {
      const saved = readSaved();
      if (saved) language = saved;
      return apply(language);
    },
    apply,
    set(value) {
      const next = apply(value);
      try { localStorage.setItem('thumbi-lang', next); } catch {}
      return next;
    },
    reveal() {
      root.classList.remove('language-pending');
      root.dataset.languageReady = 'true';
    },
  });
})();
