import { MUSIC_COPY, MUSIC_KEY, musicEmbed, musicLink, readSongs, songTitle } from './music.js';

export function initTalkMusic({ document: doc = document, window: win = window, getLanguage, canOpen = () => true, prepare = () => {}, onState = () => {} } = {}) {
  const $ = id => doc.getElementById(id), dialog = $('music-dialog');
  let selected = null, songs = [], loadError = false;
  const copy = () => MUSIC_COPY[getLanguage() === 'en' ? 'en' : 'ml'];
  function stop() {
    $('music-player').replaceChildren(); selected = null;
    $('music-fallback').classList.add('hidden'); $('music-fallback').setAttribute('href', '');
    $('music-stop').disabled = true; $('music-play-status').textContent = copy().choose;
    for (const button of $('music-song-buttons').children) button.setAttribute('aria-pressed', 'false');
  }
  function close() { stop(); if (dialog.open) dialog.close(); onState(); }
  function play(song, index) {
    if (!dialog.open || !canOpen()) return;
    const link = musicLink(song.url); if (!link) return;
    stop(); selected = song.id;
    const title = songTitle(song, getLanguage(), index), embed = musicEmbed(song.url, getLanguage());
    const fallback = $('music-fallback'); fallback.href = link.url; fallback.classList.remove('hidden');
    $('music-stop').disabled = false; $('music-play-status').textContent = copy().selected(title);
    for (const button of $('music-song-buttons').children) button.setAttribute('aria-pressed', String(button.dataset.songId === song.id));
    if (embed) {
      const frame = doc.createElement('iframe');
      frame.setAttribute('title', `${copy().player}: ${title}`);
      frame.setAttribute('allow', 'autoplay; encrypted-media; fullscreen');
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('src', embed);
      $('music-player').appendChild(frame);
    } else {
      // Other services own their player. No arbitrary external page is embedded.
      win.open(link.url, '_blank', 'noopener,noreferrer');
    }
  }
  function render() {
    for (const [id, key] of Object.entries({ 'music-open': 'heading', 'music-dialog-heading': 'heading', 'music-listen-note': 'listenNote', 'music-close': 'close', 'music-stop': 'stop', 'music-fallback': 'fallback' })) $(id).textContent = copy()[key];
    $('music-load-status').textContent = loadError ? copy().loadError : '';
    const list = $('music-song-buttons'); list.replaceChildren();
    if (!songs.length) { const p = doc.createElement('p'); p.textContent = copy().empty; list.appendChild(p); }
    songs.forEach((song, index) => {
      const button = doc.createElement('button'); button.type = 'button'; button.className = 'music-song-button';
      button.dataset.songId = song.id; button.setAttribute('aria-pressed', String(selected === song.id));
      const title = doc.createElement('strong'); title.textContent = songTitle(song, getLanguage(), index); title.dir = 'auto';
      button.appendChild(title);
      if (song.sample) { const badge = doc.createElement('span'); badge.className = 'sample-pill'; badge.textContent = copy().sample; button.appendChild(badge); }
      button.addEventListener('click', () => play(song, index)); list.appendChild(button);
    });
    if (!selected) $('music-play-status').textContent = copy().choose;
  }
  function open() {
    if (doc.hidden || dialog.open || !canOpen()) return;
    prepare(); const loaded = readSongs(); songs = loaded.songs; loadError = loaded.error;
    stop(); render(); dialog.showModal(); onState();
  }
  $('music-open').addEventListener('click', open);
  $('calm-music').addEventListener('click', open);
  $('music-stop').addEventListener('click', stop);
  $('music-close').addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => { stop(); onState(); });
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) close(); });
  win.addEventListener('pagehide', close);
  win.addEventListener('storage', event => {
    if (event.key === MUSIC_KEY || event.key === null) {
      const loaded = readSongs(); songs = loaded.songs; loadError = loaded.error;
      stop(); render();
    }
  });
  stop(); render();
  return { open, close, render, get active() { return dialog.open; }, setLanguage() { close(); render(); } };
}
