import { CAREGIVER_COPY, pinResultText } from './caregiver.js';
import { DEFAULT_PITCH, clampPitch, listVoices } from './speech.js';
import { CALM_TIME_KEY, DEFAULT_CALM_TIME } from './calm-mode.js';
import { PAUSE_KEY, VOLUME_KEY, PAUSE_EVENT, getVoiceVolume, isThumbiPaused, setThumbiPaused } from './quiet-mode.js';

// Deliberately no editable profile, notes, phone fields, or persistence for those examples.
export function resetCaregiverDefaults({ lock, pin, confirmed, storage = globalThis.localStorage, win = globalThis.window } = {}) {
  if (confirmed !== true) return { ok: false, error: 'confirmNeeded' };
  const result = lock.verify(pin); if (!result.ok) return result;
  try {
    storage.setItem('thumbi-voice-uri-en', ''); storage.setItem('thumbi-voice-uri-ml', '');
    storage.setItem('thumbi-voice-pitch', String(DEFAULT_PITCH)); storage.setItem(VOLUME_KEY, '1');
    storage.setItem(CALM_TIME_KEY, DEFAULT_CALM_TIME); storage.setItem(PAUSE_KEY, 'false');
    if (!lock.restoreDefault()) throw new Error('unavailable');
    win?.dispatchEvent(new Event(PAUSE_EVENT));
    return { ok: true };
  } catch { return { ok: false, error: 'saveFailed' }; }
}
export function initCaregiverSettings({ getLanguage, gate, onReset = () => {}, document: doc = document, window: win = window,
  storage = globalThis.localStorage } = {}) {
  const $ = id => doc.getElementById(id), copy = () => CAREGIVER_COPY[getLanguage() === 'en' ? 'en' : 'ml'];
  let status = '', pinStatus = '', resetStatus = '', voiceGeneration = 0;
  const textMap = {
    'caregiver-hub-heading': 'hub', 'caregiver-inactivity': 'inactivity', 'caregiver-sample-note': 'sampleNote',
    'care-profile-heading': 'profile', 'care-profile-example': 'profileText', 'my-day-heading': 'notes', 'my-day-example': 'notesText',
    'emergency-heading': 'contacts', 'emergency-example': 'contactsText', 'caregiver-settings-heading': 'settings',
    'pause-thumbi-label': 'pause', 'pause-thumbi-note': 'pauseNote', 'caregiver-voice-heading': 'voice',
    'caregiver-voice-label': 'chooseVoice', 'caregiver-pitch-label': 'pitch', 'caregiver-volume-label': 'volume', 'caregiver-voice-note': 'voiceNote',
    'caregiver-pin-settings-heading': 'pinSettings', 'current-pin-label': 'currentPin', 'new-pin-label': 'newPin', 'repeat-pin-label': 'repeatPin', 'change-pin': 'changePin',
    'caregiver-reset': 'reset', 'caregiver-reset-heading': 'resetHeading', 'caregiver-reset-scope': 'resetScope',
    'caregiver-reset-pin-label': 'currentPin', 'caregiver-reset-confirm-label': 'confirmReset', 'caregiver-reset-submit': 'reset', 'caregiver-reset-cancel': 'cancel',
    'telegram-secret-note': 'telegramPrivacy',
  };
  function clearPins() { for (const id of ['current-pin', 'new-pin', 'repeat-pin', 'caregiver-reset-pin']) $(id).value = ''; }
  function savedValue(key, fallback) { try { return storage.getItem(key) || fallback; } catch { return fallback; } }
  async function voices() {
    const generation = ++voiceGeneration, lang = getLanguage(), select = $('caregiver-voice');
    select.replaceChildren(); const auto = doc.createElement('option'); auto.value = ''; auto.textContent = copy().autoVoice; select.appendChild(auto);
    let available = [];
    try { available = await listVoices(); } catch { /* Automatic/browser fallback remains available. */ }
    if (generation !== voiceGeneration || lang !== getLanguage()) return;
    for (const voice of available.filter(item => item.lang?.toLowerCase().startsWith(lang))) {
      const option = doc.createElement('option'); option.value = voice.voiceURI || voice.name; option.textContent = voice.name; select.appendChild(option);
    }
    select.value = savedValue(`thumbi-voice-uri-${lang}`, '');
  }
  function render() {
    for (const [id, key] of Object.entries(textMap)) $(id).textContent = copy()[key];
    for (const node of doc.querySelectorAll('[data-caregiver-sample]')) node.textContent = copy().sample;
    const links = { profile: copy().profile, notes: copy().notes, contacts: copy().contacts, voice: copy().voice,
      en: { routine: 'Routine', important: 'Important things', music: 'Music', who: 'Who’s who', calm: 'Calm time', telegram: 'Telegram status', demo: 'Demo tools' },
      ml: { routine: 'ദിവസചര്യ', important: 'ഓർത്തുവെക്കേണ്ട കാര്യങ്ങൾ', music: 'പാട്ട്', who: 'ആരാണിത്?', calm: 'ശാന്തസമയം', telegram: 'ടെലഗ്രാം വിവരം', demo: 'പരീക്ഷണ ഉപകരണങ്ങൾ' } };
    for (const node of doc.querySelectorAll('[data-caregiver-link]')) node.textContent = links[node.dataset.caregiverLink] || links[getLanguage()][node.dataset.caregiverLink];
    $('pause-thumbi').checked = isThumbiPaused(storage);
    $('pause-thumbi-status').textContent = copy()[status] || ($('pause-thumbi').checked ? copy().paused : '');
    const pitch = clampPitch(savedValue('thumbi-voice-pitch', DEFAULT_PITCH));
    $('caregiver-pitch').value = String(pitch); $('caregiver-pitch-value').textContent = pitch.toFixed(1);
    $('caregiver-volume').value = String(getVoiceVolume(storage)); $('caregiver-volume-value').textContent = `${Math.round(getVoiceVolume(storage) * 100)}%`;
    $('caregiver-voice-status').textContent = copy()[status] || '';
    $('caregiver-pin-change-status').textContent = pinStatus;
    $('caregiver-reset-status').textContent = resetStatus;
    $('caregiver-reset-dialog-status').textContent = resetStatus;
    voices();
  }
  function save(key, value) {
    if (!gate.unlocked) return;
    try { storage.setItem(key, value); status = 'saved'; } catch { status = 'saveFailed'; }
    $('caregiver-voice-status').textContent = copy()[status];
  }
  $('pause-thumbi').addEventListener('change', () => {
    if (!gate.unlocked) return;
    status = setThumbiPaused($('pause-thumbi').checked, storage, win) ? ($('pause-thumbi').checked ? 'paused' : 'resumed') : 'saveFailed'; render();
  });
  $('caregiver-voice').addEventListener('change', () => save(`thumbi-voice-uri-${getLanguage()}`, $('caregiver-voice').value));
  $('caregiver-pitch').addEventListener('input', () => {
    const value = clampPitch($('caregiver-pitch').value); save('thumbi-voice-pitch', String(value)); $('caregiver-pitch-value').textContent = value.toFixed(1);
  });
  $('caregiver-volume').addEventListener('input', () => {
    const value = Math.min(1, Math.max(0, Number($('caregiver-volume').value))); save(VOLUME_KEY, String(value)); $('caregiver-volume-value').textContent = `${Math.round(value * 100)}%`;
  });
  $('caregiver-change-pin-form').addEventListener('submit', event => {
    event.preventDefault(); if (!gate.unlocked) return;
    const result = gate.lock.changePin($('current-pin').value, $('new-pin').value, $('repeat-pin').value); clearPins();
    pinStatus = result.ok ? copy().pinChanged : pinResultText(result, getLanguage()); render(); gate.check();
  });
  $('caregiver-reset').addEventListener('click', () => {
    if (!gate.unlocked) return; clearPins(); resetStatus = ''; $('caregiver-reset-confirm').checked = false; render(); $('caregiver-reset-dialog').showModal();
  });
  $('caregiver-reset-cancel').addEventListener('click', () => { clearPins(); $('caregiver-reset-dialog').close(); });
  $('caregiver-reset-dialog').addEventListener('close', clearPins);
  $('caregiver-reset-form').addEventListener('submit', event => {
    event.preventDefault(); if (!gate.unlocked) return;
    const result = resetCaregiverDefaults({ lock: gate.lock, pin: $('caregiver-reset-pin').value, confirmed: $('caregiver-reset-confirm').checked, storage, win });
    clearPins(); resetStatus = result.ok ? copy().resetDone : pinResultText(result, getLanguage());
    if (result.ok) { status = ''; pinStatus = ''; $('caregiver-reset-dialog').close(); onReset(); }
    render(); gate.check();
  });
  win.addEventListener('storage', event => { if ([PAUSE_KEY, VOLUME_KEY, 'thumbi-voice-pitch', `thumbi-voice-uri-${getLanguage()}`].includes(event.key) || event.key === null) render(); });
  render();
  return { render, setLanguage() { status = ''; pinStatus = ''; resetStatus = ''; clearPins(); $('caregiver-reset-confirm').checked = false; render(); }, clear() { clearPins(); $('caregiver-reset-dialog').close(); } };
}
