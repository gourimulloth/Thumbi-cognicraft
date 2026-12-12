import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { MUSIC_KEY, MUSIC_SAMPLES, MUSIC_COPY, musicLink, musicEmbed, normalizeSongs, readSongs, writeSongs, songTitle, initFamilyMusic } from '../public/music.js';
import { initTalkMusic } from '../public/music-talk.js';
const storage = map => ({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) });
class Element extends EventTarget {
  constructor() { super(); this.textContent = ''; this.value = ''; this.children = []; this.attributes = {}; this.dataset = {}; this.open = false; this.disabled = false; this.classes = new Set();
    this.classList = { add: key => this.classes.add(key), remove: key => this.classes.delete(key), contains: key => this.classes.has(key), toggle: (key, on) => { if (on) this.classes.add(key); else this.classes.delete(key); } }; }
  appendChild(child) { this.children.push(child); } replaceChildren() { this.children = []; }
  setAttribute(key, value) { this.attributes[key] = value; }
  showModal() { this.open = true; } close() { this.open = false; this.dispatchEvent(new Event('close')); }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); } focus() {}
}
async function dom(page) {
  const html = await readFile(new URL(`../public/${page}`, import.meta.url), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, new Element()]));
  const doc = new EventTarget(); doc.hidden = false; doc.getElementById = id => elements[id]; doc.createElement = () => new Element();
  return { doc, elements, win: new EventTarget() };
}

test('two instrumental samples have bilingual titles and valid external YouTube links', () => {
  assert.equal(MUSIC_SAMPLES.length, 2);
  for (const song of MUSIC_SAMPLES) { assert.equal(song.sample, true); assert.ok(song.title.en && song.title.ml); assert.equal(musicLink(song.url).provider, 'youtube'); }
  assert.equal(readSongs(storage(new Map())).songs.length, 2);
});
test('YouTube variants are normalized to a strict ID and privacy-enhanced click-to-play URL', () => {
  for (const url of ['https://youtu.be/jmrvDx4okis?si=sample', 'https://www.youtube.com/watch?v=jmrvDx4okis&list=ignored', 'https://music.youtube.com/watch?v=jmrvDx4okis', 'https://www.youtube.com/shorts/jmrvDx4okis']) {
    assert.equal(musicLink(url).url, MUSIC_SAMPLES[0].url);
    assert.match(musicEmbed(url, 'ml'), /^https:\/\/www.youtube-nocookie.com\/embed\/jmrvDx4okis\?autoplay=1/);
    assert.match(musicEmbed(url, 'ml'), /hl=ml$/);
  }
});
test('Vimeo uses only its public remote player; other HTTPS services are external links', () => {
  assert.equal(musicLink('https://vimeo.com/123456789').provider, 'vimeo');
  assert.equal(musicEmbed('https://player.vimeo.com/video/123456789'), 'https://player.vimeo.com/video/123456789?autoplay=1&dnt=1');
  assert.equal(musicLink('https://open.spotify.com/track/sample').provider, 'external');
  assert.equal(musicEmbed('https://open.spotify.com/track/sample'), null);
});
test('unsafe schemes, credentials, malformed IDs and deceptive provider URLs cannot become a player', () => {
  for (const url of ['javascript:alert(1)', 'data:audio/mp3;base64,AA==', 'http://youtu.be/jmrvDx4okis', 'https://person:secret@youtube.com/watch?v=jmrvDx4okis', 'https://youtube.com/watch?v=short', 'https://youtu.be/jmrvDx4okis/extra', 'https://vimeo.com/not-a-video', 'https://localhost/music', 'https://youtube.com:8443/watch?v=jmrvDx4okis']) assert.equal(musicLink(url), null, url);
  assert.equal(musicEmbed('https://youtube.com.evil.example/watch?v=jmrvDx4okis'), null);
});
test('song storage contains only title/link configuration and is capped at five unique valid entries', () => {
  const input = Array.from({ length: 7 }, (_, i) => ({ ...MUSIC_SAMPLES[0], id: `song-${i}`, lyrics: 'not retained', audio: 'not retained', played: true }));
  const songs = normalizeSongs(input); assert.equal(songs.length, 5);
  assert.deepEqual(Object.keys(songs[0]).sort(), ['id', 'sample', 'title', 'url']);
  assert.equal(normalizeSongs([input[0], input[0]]).length, 1);
  assert.doesNotMatch(JSON.stringify(songs), /not retained|played/);
});
test('deleting all songs persists an empty list and samples never reappear on refresh', () => {
  const map = new Map(), store = storage(map); assert.equal(writeSongs([], store).ok, true);
  assert.deepEqual(readSongs(store).songs, []);
  assert.equal(map.get(MUSIC_KEY), '[]');
  assert.equal(readSongs({ getItem() { throw new Error('unavailable'); } }).error, true);
  assert.equal(writeSongs(MUSIC_SAMPLES, { setItem() { throw new Error('unavailable'); } }).ok, false);
});
test('missing translations never display the other language title', () => {
  const song = { ...MUSIC_SAMPLES[0], title: { en: 'Fictional title', ml: '' } };
  assert.equal(songTitle(song, 'ml', 2), 'പാട്ട് 3');
  assert.equal(songTitle(song, 'en'), 'Fictional title');
});
test('actual Family Music manager adds up to five, edits translations, deletes and validates without any API', async () => {
  const { doc, elements: el, win } = await dom('family.html'); const map = new Map();
  const manager = initFamilyMusic({ document: doc, window: win, language: 'en', storage: storage(map) });
  assert.equal(manager.songs.length, 2); assert.equal(el['music-list'].children[0].children[1].textContent, 'Sample');
  for (let i = 0; i < 3; i++) { el['music-title'].value = `Sample choice ${i}`; el['music-link'].value = MUSIC_SAMPLES[0].url; el['music-form'].submit(); }
  assert.equal(manager.songs.length, 5); assert.equal(el['music-submit'].disabled, true);
  el['music-title'].value = 'Sixth'; el['music-link'].value = MUSIC_SAMPLES[0].url; el['music-form'].submit();
  assert.match(el['music-status'].textContent, /up to 5/); assert.equal(manager.songs.length, 5);
  manager.setLanguage('ml'); assert.equal(el['music-heading'].textContent, 'പാട്ട്');
  const row = el['music-list'].children[2]; assert.doesNotMatch(row.children[0].textContent, /[A-Za-z]/);
  row.children.at(-1).children[0].click(); el['music-title'].value = 'മാതൃകാ പാട്ട്'; el['music-form'].submit();
  assert.equal(manager.songs[2].title.en, 'Sample choice 0'); assert.equal(manager.songs[2].title.ml, 'മാതൃകാ പാട്ട്');
  assert.equal(el['music-submit'].disabled, true);
  el['music-list'].children[0].children.at(-1).children[1].click(); assert.equal(manager.songs.length, 4);
  assert.equal(el['music-submit'].disabled, false);
  el['music-title'].value = 'മാതൃക'; el['music-link'].value = 'javascript:alert(1)'; el['music-form'].submit(); assert.equal(manager.songs.length, 4);
  assert.equal(JSON.parse(map.get(MUSIC_KEY)).length, 4);
  while (manager.songs.length) el['music-list'].children[0].children.at(-1).children[1].click();
  win.dispatchEvent(new Event('pageshow')); assert.equal(manager.songs.length, 0);
});
test('failed Family save leaves its previous list intact and reports failure honestly', async () => {
  const { doc, elements: el, win } = await dom('family.html');
  const manager = initFamilyMusic({ document: doc, window: win, language: 'en', storage: { getItem: () => null, setItem() { throw new Error('full'); } } });
  el['music-title'].value = 'Fictional choice'; el['music-link'].value = MUSIC_SAMPLES[0].url; el['music-form'].submit();
  assert.equal(manager.songs.length, 2); assert.match(el['music-status'].textContent, /not saved/);
});
test('actual Music chooser loads only on selection and clears remote playback on Stop, Close, Escape, language and hidden page', async () => {
  const original = globalThis.localStorage; globalThis.localStorage = storage(new Map());
  try {
    const { doc, elements: el, win } = await dom('index.html'); let language = 'en', allowed = true, preparations = 0;
    const manager = initTalkMusic({ document: doc, window: win, getLanguage: () => language, canOpen: () => allowed, prepare: () => preparations++ });
    assert.equal(el['music-player'].children.length, 0); assert.equal(manager.active, false);
    allowed = false; el['music-open'].click(); assert.equal(manager.active, false);
    allowed = true; el['music-open'].click(); assert.equal(manager.active, true); assert.equal(preparations, 1);
    assert.equal(el['music-song-buttons'].children.length, 2); assert.equal(el['music-player'].children.length, 0);
    const choose = () => el['music-song-buttons'].children[0].click();
    choose(); assert.equal(el['music-player'].children.length, 1); assert.match(el['music-player'].children[0].attributes.src, /youtube-nocookie/);
    assert.equal(el['music-fallback'].href, MUSIC_SAMPLES[0].url); assert.equal(el['music-stop'].disabled, false);
    assert.match(el['music-play-status'].textContent, /Selected:/); assert.doesNotMatch(el['music-play-status'].textContent, /Playing/);
    el['music-stop'].click(); assert.equal(el['music-player'].children.length, 0); assert.equal(manager.active, true);
    choose(); el['music-close'].click(); assert.equal(manager.active, false); assert.equal(el['music-player'].children.length, 0);
    el['calm-music'].click(); choose(); el['music-dialog'].dispatchEvent(new Event('cancel', { cancelable: true })); assert.equal(manager.active, false);
    manager.open(); choose(); language = 'ml'; manager.setLanguage(); assert.equal(manager.active, false); assert.equal(el['music-player'].children.length, 0);
    for (const id of ['music-open', 'music-dialog-heading', 'music-listen-note', 'music-close', 'music-stop', 'music-fallback']) assert.doesNotMatch(el[id].textContent, /[A-Za-z]/, id);
    manager.open(); choose(); doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); assert.equal(manager.active, false);
    assert.equal(el['music-player'].children.length, 0); assert.equal(globalThis.localStorage.getItem(MUSIC_KEY), null, 'no listening records or writes');
    doc.hidden = false; manager.open(); choose(); win.dispatchEvent(new Event('pagehide')); assert.equal(manager.active, false);
  } finally { if (original === undefined) delete globalThis.localStorage; else globalThis.localStorage = original; }
});
test('other music services open a safe external tab, never an arbitrary iframe', async () => {
  const original = globalThis.localStorage;
  globalThis.localStorage = storage(new Map([[MUSIC_KEY, JSON.stringify([{ ...MUSIC_SAMPLES[0], id: 'sample-external', url: 'https://open.spotify.com/track/sample' }])]]));
  try {
    const { doc, elements: el, win } = await dom('index.html'); const opened = []; win.open = (...args) => opened.push(args);
    const manager = initTalkMusic({ document: doc, window: win, getLanguage: () => 'en' });
    manager.open(); el['music-song-buttons'].children[0].click();
    assert.deepEqual(opened[0], ['https://open.spotify.com/track/sample', '_blank', 'noopener,noreferrer']);
    assert.equal(el['music-player'].children.length, 0); assert.equal(el['music-fallback'].classes.has('hidden'), false);
  } finally { if (original === undefined) delete globalThis.localStorage; else globalThis.localStorage = original; }
});
