// Titles and links only: no lyrics, audio files, API calls or listening records.
export const MUSIC_KEY = 'thumbi-music-songs';
export const MUSIC_LIMIT = 5;
export const MUSIC_COPY = {
  en: {
    heading: 'Music', sample: 'Sample', title: 'Song title', link: 'Song link',
    note: 'Add up to 5 songs, including the samples. Use a YouTube, Vimeo or another music-service link. Titles and links stay in this browser only. Switch languages and edit to add a translated title.',
    titlePlaceholder: 'A short song title', linkPlaceholder: 'https://…',
    add: 'Add song', save: 'Save changes', cancel: 'Cancel', edit: 'Edit', remove: 'Delete',
    added: 'Song saved.', saved: 'Song updated.', removed: 'Song deleted.',
    empty: 'No songs yet. Family can add a title and link.', missing: 'No title in this language. Edit to add one.',
    invalid: 'Enter a short title (up to 80 characters) and a valid HTTPS song link.',
    limit: 'You can save up to 5 songs, including the samples.',
    storageError: 'Could not save in this browser. This change was not saved.',
    loadError: 'Could not read the saved songs. Browser storage may be unavailable.',
    openLink: 'Open song link',
    listenNote: 'Tap a title to play from the linked service. Internet is needed. The service may show ads or ask you to press Play. Thumbi does not store audio or lyrics.',
    close: 'Close music', stop: 'Stop music', choose: 'Choose a song.',
    fallback: 'Open on music service', player: 'Remote music player',
    selected: title => `Selected: ${title}. If it does not start, use the player’s Play button or open the music service.`,
    generic: index => `Song ${index + 1}`,
  },
  ml: {
    heading: 'പാട്ട്', sample: 'മാതൃക', title: 'പാട്ടിന്റെ പേര്', link: 'പാട്ടിന്റെ ലിങ്ക്',
    note: 'മാതൃകകൾ ഉൾപ്പെടെ അഞ്ച് പാട്ടുകൾ വരെ ചേർക്കാം. പാട്ട് സേവനത്തിലേക്കുള്ള ലിങ്ക് നൽകൂ. പേരും ലിങ്കും ഈ ബ്രൗസറിൽ മാത്രം സൂക്ഷിക്കും. മറ്റേ ഭാഷയിലേക്ക് മാറി തിരുത്തിയാൽ അതിലും പേര് എഴുതാം.',
    titlePlaceholder: 'പാട്ടിന്റെ ചെറിയ പേര്', linkPlaceholder: 'https://…',
    add: 'പാട്ട് ചേർക്കൂ', save: 'മാറ്റം സൂക്ഷിക്കൂ', cancel: 'വേണ്ട', edit: 'തിരുത്തൂ', remove: 'നീക്കൂ',
    added: 'പാട്ട് സൂക്ഷിച്ചു.', saved: 'പാട്ട് തിരുത്തി.', removed: 'പാട്ട് നീക്കി.',
    empty: 'പാട്ടുകൾ ഇതുവരെ ചേർത്തിട്ടില്ല. കുടുംബ പേജിൽ പേരും ലിങ്കും ചേർക്കാം.', missing: 'ഈ ഭാഷയിൽ പേരില്ല. തിരുത്തി ചേർക്കാം.',
    invalid: 'എൺപത് അക്ഷരങ്ങളിൽ ഒതുങ്ങുന്ന പേരും സുരക്ഷിതമായ പാട്ട് ലിങ്കും നൽകൂ.',
    limit: 'മാതൃകകൾ ഉൾപ്പെടെ അഞ്ച് പാട്ടുകൾ വരെ സൂക്ഷിക്കാം.',
    storageError: 'ഈ ബ്രൗസറിൽ മാറ്റം സൂക്ഷിക്കാനായില്ല. മാറ്റം സൂക്ഷിച്ചിട്ടില്ല.',
    loadError: 'സൂക്ഷിച്ച പാട്ടുകൾ വായിക്കാനായില്ല. ബ്രൗസറിൽ സൂക്ഷിക്കാൻ കഴിയുന്നില്ലായിരിക്കാം.',
    openLink: 'പാട്ടിന്റെ ലിങ്ക് തുറക്കൂ',
    listenNote: 'പാട്ട് കേൾക്കാൻ പേരിൽ തൊടൂ. ഇന്റർനെറ്റ് വേണം. പാട്ട് സേവനം പരസ്യം കാണിക്കുകയോ വീണ്ടും തുടങ്ങാൻ ആവശ്യപ്പെടുകയോ ചെയ്തേക്കാം. തുമ്പി ശബ്ദമോ വരികളോ സൂക്ഷിക്കില്ല.',
    close: 'പാട്ട് അടയ്ക്കൂ', stop: 'പാട്ട് നിർത്തൂ', choose: 'ഒരു പാട്ട് തിരഞ്ഞെടുക്കൂ.',
    fallback: 'പാട്ട് സേവനത്തിൽ തുറക്കൂ', player: 'പാട്ട് സേവനത്തിന്റെ പ്ലെയർ',
    selected: title => `തിരഞ്ഞെടുത്തത്: ${title}. തുടങ്ങുന്നില്ലെങ്കിൽ പ്ലെയറിൽ തൊടാം, അല്ലെങ്കിൽ പാട്ട് സേവനം തുറക്കാം.`,
    generic: index => `പാട്ട് ${index + 1}`,
  },
};
export const MUSIC_SAMPLES = [
  { id: 'sample-warming-light', sample: true, title: { en: 'Warming Light — Jonny Easton', ml: 'സൗമ്യമായ പിയാനോ — ജോണി ഈസ്റ്റൺ' }, url: 'https://www.youtube.com/watch?v=jmrvDx4okis' },
  { id: 'sample-peaceful-piano', sample: true, title: { en: 'Beautiful Piano Music — Peder B. Helland', ml: 'ശാന്തമായ പിയാനോ — പീറ്റർ ഹെല്ലാൻഡ്' }, url: 'https://www.youtube.com/watch?v=-b4BjxrIp8o' },
];
function browserStorage() { try { return globalThis.localStorage; } catch { return null; } }
const validTitle = value => typeof value === 'string' && Boolean(value.trim()) && value.trim().length <= 80;
export function musicLink(value) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !url.hostname.includes('.')
      || /[\s\\]/.test(value) || url.hostname === 'localhost' || url.hostname.endsWith('.localhost')) return null;
    const host = url.hostname.toLowerCase();
    let id;
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com', 'youtu.be', 'www.youtu.be'].includes(host)) {
      if (host.endsWith('youtu.be')) id = url.pathname.slice(1);
      else if (url.pathname === '/watch') id = url.searchParams.get('v');
      else id = url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)\/?$/)?.[1];
      if (!/^[\w-]{11}$/.test(id || '')) return null;
      return { url: `https://www.youtube.com/watch?v=${id}`, provider: 'youtube', id };
    }
    if (['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(host)) {
      id = url.pathname.match(/^\/(?:video\/)?(\d{1,12})\/?$/)?.[1];
      if (!id) return null;
      return { url: `https://vimeo.com/${id}`, provider: 'vimeo', id };
    }
    return { url: url.href, provider: 'external' };
  } catch { return null; }
}
export function musicEmbed(value, language = 'ml') {
  const link = musicLink(value);
  if (link?.provider === 'youtube') return `https://www.youtube-nocookie.com/embed/${link.id}?autoplay=1&playsinline=1&rel=0&hl=${language === 'en' ? 'en' : 'ml'}`;
  if (link?.provider === 'vimeo') return `https://player.vimeo.com/video/${link.id}?autoplay=1&dnt=1`;
  return null;
}
export function normalizeSongs(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const songs = [];
  for (const item of value) {
    const link = musicLink(item?.url);
    if (!link || typeof item.id !== 'string' || !/^[\w-]{1,100}$/.test(item.id) || seen.has(item.id)
      || (!validTitle(item.title?.en) && !validTitle(item.title?.ml))) continue;
    seen.add(item.id);
    songs.push({ id: item.id, sample: item.sample === true, title: {
      en: validTitle(item.title.en) ? item.title.en.trim() : '', ml: validTitle(item.title.ml) ? item.title.ml.trim() : '',
    }, url: link.url });
    if (songs.length === MUSIC_LIMIT) break;
  }
  return songs;
}
export function readSongs(storage = browserStorage()) {
  try {
    if (!storage) throw new Error('storage-unavailable');
    const value = storage.getItem(MUSIC_KEY);
    if (value === null) return { songs: normalizeSongs(MUSIC_SAMPLES), error: false };
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) throw new Error('invalid-storage');
    return { songs: normalizeSongs(parsed), error: false };
  } catch { return { songs: [], error: true }; }
}
export function writeSongs(items, storage = browserStorage()) {
  const songs = normalizeSongs(items);
  try { storage.setItem(MUSIC_KEY, JSON.stringify(songs)); return { ok: true, songs }; }
  catch { return { ok: false, songs }; }
}
export function songTitle(song, language, index = 0) {
  return song.title[language === 'en' ? 'en' : 'ml'] || MUSIC_COPY[language === 'en' ? 'en' : 'ml'].generic(index);
}

export function initFamilyMusic({ language = 'ml', document: doc = document, window: win = window, storage = browserStorage() } = {}) {
  const $ = id => doc.getElementById(id);
  let lang = language === 'en' ? 'en' : 'ml', editing = null, status = '';
  let loaded = readSongs(storage), songs = loaded.songs;
  const copy = () => MUSIC_COPY[lang];
  function reset() { editing = null; $('music-title').value = ''; $('music-link').value = ''; status = ''; }
  function render() {
    for (const [id, key] of Object.entries({ 'music-heading': 'heading', 'music-note': 'note', 'music-title-label': 'title', 'music-link-label': 'link', 'music-cancel': 'cancel' })) $(id).textContent = copy()[key];
    $('music-title').placeholder = copy().titlePlaceholder;
    $('music-link').placeholder = copy().linkPlaceholder;
    $('music-submit').textContent = copy()[editing ? 'save' : 'add'];
    $('music-submit').disabled = !editing && songs.length >= MUSIC_LIMIT;
    $('music-cancel').classList.toggle('hidden', !editing);
    $('music-status').textContent = copy()[status] || (loaded.error ? copy().loadError : '');
    const list = $('music-list'); list.replaceChildren();
    if (!songs.length) { const p = doc.createElement('p'); p.textContent = copy().empty; list.appendChild(p); }
    for (const item of songs) {
      const row = doc.createElement('article'); row.className = 'music-item';
      const title = doc.createElement('strong'); title.textContent = item.title[lang] || copy().missing; title.dir = 'auto';
      row.appendChild(title);
      if (item.sample) { const badge = doc.createElement('span'); badge.className = 'sample-pill'; badge.textContent = copy().sample; row.appendChild(badge); }
      const link = doc.createElement('a'); link.href = item.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = copy().openLink; row.appendChild(link);
      const actions = doc.createElement('div'); actions.className = 'button-row';
      for (const key of ['edit', 'remove']) {
        const button = doc.createElement('button'); button.type = 'button'; button.className = `action-button${key === 'remove' ? ' danger' : ''}`;
        button.textContent = copy()[key]; button.setAttribute('aria-label', `${copy()[key]}: ${title.textContent}`);
        button.addEventListener('click', () => {
          if (key === 'edit') { editing = item.id; $('music-title').value = item.title[lang] || ''; $('music-link').value = item.url; status = ''; render(); $('music-title').focus(); return; }
          const result = writeSongs(songs.filter(song => song.id !== item.id), storage);
          if (result.ok) { songs = result.songs; loaded.error = false; if (editing === item.id) reset(); }
          status = result.ok ? 'removed' : 'storageError'; render();
        });
        actions.appendChild(button);
      }
      row.appendChild(actions); list.appendChild(row);
    }
  }
  $('music-form').addEventListener('submit', event => {
    event.preventDefault();
    const title = $('music-title').value.trim(), link = musicLink($('music-link').value);
    if (!validTitle(title) || !link) { status = 'invalid'; render(); return; }
    if (!editing && songs.length >= MUSIC_LIMIT) { status = 'limit'; render(); return; }
    const old = songs.find(song => song.id === editing), wasEditing = Boolean(old);
    const item = { id: old?.id || globalThis.crypto.randomUUID(), sample: false, title: { ...old?.title, [lang]: title }, url: link.url };
    const result = writeSongs(wasEditing ? songs.map(song => song.id === editing ? item : song) : [...songs, item], storage);
    if (result.ok) { songs = result.songs; loaded.error = false; reset(); }
    status = result.ok ? (wasEditing ? 'saved' : 'added') : 'storageError'; render();
  });
  $('music-cancel').addEventListener('click', () => { reset(); render(); });
  const reload = () => { loaded = readSongs(storage); songs = loaded.songs; reset(); render(); };
  win.addEventListener('storage', event => { if (event.key === MUSIC_KEY || event.key === null) reload(); });
  win.addEventListener('pageshow', reload);
  render();
  return { render, get songs() { return normalizeSongs(songs); }, setLanguage(next) { lang = next === 'en' ? 'en' : 'ml'; reset(); render(); } };
}
