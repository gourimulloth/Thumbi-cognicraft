import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../public/language-boot.js', import.meta.url), 'utf8');

function runBoot({ saved = null, legacy = null, storageBlocked = false, languages = ['en-US'], pathname = '/about' } = {}) {
  const values = new Map();
  if (saved) values.set('thumbi-lang', saved);
  if (legacy) values.set('thuna-lang', legacy);
  const classes = new Set();
  const root = {
    lang: 'ml', dataset: {},
    classList: { add: value => classes.add(value), remove: value => classes.delete(value), contains: value => classes.has(value) },
  };
  const document = { documentElement: root, title: 'pre-bootstrap title' };
  const window = {};
  const localStorage = {
    getItem: key => { if (storageBlocked) throw new Error('storage blocked'); return values.get(key) ?? null; },
    setItem: (key, value) => { if (storageBlocked) throw new Error('storage blocked'); values.set(key, value); },
  };
  vm.runInNewContext(source, {
    document, window, localStorage, location: { pathname },
    navigator: { languages, language: languages[0] || '' },
  });
  return { document, root, window, values, classes };
}

test('synchronous bootstrap selects the stored language before content and shares updates', () => {
  for (const language of ['en', 'ml']) {
    const { document, root, window, values, classes } = runBoot({ saved: language, languages: [language === 'en' ? 'ml-IN' : 'en-US'], pathname: '/family' });
    assert.equal(root.lang, language);
    assert.equal(root.dataset.language, language);
    assert.equal(window.thumbiLanguage.get(), language);
    assert.equal(classes.has('language-pending'), true, 'content stays hidden until its labels are translated');
    assert.equal(document.title, language === 'en' ? 'Caregiver — തുമ്പി / Thumbi' : 'പരിപാലകർ — തുമ്പി / Thumbi');
    window.thumbiLanguage.set(language === 'en' ? 'ml' : 'en');
    assert.equal(root.lang, language === 'en' ? 'ml' : 'en');
    assert.equal(values.get('thumbi-lang'), language === 'en' ? 'ml' : 'en');
    values.set('thumbi-lang', language);
    assert.equal(window.thumbiLanguage.get(), language, 'another tab’s stored change is read from the same shared setting');
    window.thumbiLanguage.reveal();
    assert.equal(classes.has('language-pending'), false);
    assert.equal(root.dataset.languageReady, 'true');
  }
});

test('first visit uses the browser language rather than silently defaulting to Malayalam', () => {
  assert.equal(runBoot({ languages: ['en-GB'] }).root.lang, 'en');
  assert.equal(runBoot({ languages: ['ml-IN', 'en-US'] }).root.lang, 'ml');
  assert.equal(runBoot({ languages: ['fr-FR'] }).root.lang, 'en');
});

test('legacy selections are retained and blocked storage keeps the in-page shared choice', () => {
  assert.equal(runBoot({ legacy: 'en', languages: ['ml-IN'] }).root.lang, 'en');
  assert.equal(runBoot({ legacy: 'ml', languages: ['en-IN'] }).root.lang, 'ml');
  assert.equal(runBoot({ saved: 'en', legacy: 'ml' }).root.lang, 'en');
  const { window, root, classes } = runBoot({ storageBlocked: true });
  assert.equal(root.lang, 'en');
  assert.equal(classes.has('language-pending'), true);
  window.thumbiLanguage.set('ml');
  assert.equal(window.thumbiLanguage.get(), 'ml');
  window.thumbiLanguage.reveal();
  assert.equal(classes.has('language-pending'), false);
});

test('all pages load the blocking bootstrap before styles and module localization', async () => {
  for (const page of ['index', 'family', 'about']) {
    const html = await readFile(new URL(`../public/${page}.html`, import.meta.url), 'utf8');
    const boot = html.indexOf('<script src="/language-boot.js"></script>');
    const styles = html.indexOf('<link rel="stylesheet" href="/styles.css">');
    const module = html.indexOf('<script type="module"');
    assert.ok(boot >= 0 && styles > boot && module > styles, `${page}: boot must execute before styles and app modules`);
    assert.match(html, /<html lang="ml">/, `${page}: synchronous bootstrap replaces the static fallback before rendering`);
  }
  const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
  assert.match(css, /html\.language-pending body\s*\{\s*visibility:\s*hidden;/);
  for (const module of ['app', 'family', 'about']) {
    const code = await readFile(new URL(`../public/${module}.js`, import.meta.url), 'utf8');
    const initialization = module === 'family' ? 'chooseLanguage(language, false);' : 'applyLanguage(language, { persist: false });';
    assert.ok(code.includes(`${initialization}\nfinishLanguageBoot();`), `${module} reveals only after applying its initial language`);
  }
});
