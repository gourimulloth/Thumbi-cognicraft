import {
  DEFAULT_PITCH,
  DEFAULT_RATE,
  clampPitch,
  listen,
  listVoices,
  recognitionSupported,
  speak,
} from './speech.js';
import {
  applyLanguageCopy,
  finishLanguageBoot,
  getSavedLanguage,
  localizePhoto,
  saveLanguage,
  watchSavedLanguage,
} from './i18n.js';
import { initReminders } from './reminders.js';
import { initRecallDemo } from './recall-talk.js';
import { initCare } from './care.js';
import { initTalkRoutine } from './routine.js';
import { CALM_COPY, CALM_TIME_KEY, calmVoiceSettings, consumeCalmPreview, getCalmTime, isCalmTime } from './calm-mode.js';
import { initMoodCheckIn } from './mood.js';
import { initTalkImportantThings } from './important-talk.js';
import { initTalkMusic } from './music-talk.js';
import { initTalkWhosWho } from './whos-who.js';
import { CAREGIVER_COPY, initCaregiverGate } from './caregiver.js';
import { VOLUME_KEY, getVoiceVolume, isThumbiPaused, watchThumbiPause } from './quiet-mode.js';

const PAGE_COPY = {
  ml: {
    title: 'തുമ്പി / Thumbi — തുമ്പി ഒന്നും മറക്കില്ല. എന്നും കൂടെ.',
    todayPhoto: 'ഇന്നത്തെ കുടുംബ ചിത്രം',
    talkAboutPhoto: 'ഈ ചിത്രത്തെക്കുറിച്ച് സംസാരിക്കാം',
    you: 'നിങ്ങൾ',
    companionName: 'തുമ്പി',
    readAloud: 'വായിച്ചു കേൾക്കാം',
    stop: 'നിർത്തൂ',
    newChat: 'പുതിയ സംഭാഷണം',
    voiceSettings: 'ശബ്ദ ക്രമീകരണം',
    typeInstead: 'എഴുതി പറയാം',
    help: 'സഹായം',
    history: 'മുൻ സംഭാഷണം',
    closeHistory: 'അടയ്ക്കൂ',
    historyNote: 'ഈ സംഭാഷണത്തിലെ അടുത്തകാല സന്ദേശങ്ങൾ മാത്രം. പുതുതായി തുടങ്ങുമ്പോഴോ പേജ് വിടുമ്പോഴോ മായും. ഓർമ്മ ചോദ്യങ്ങളുടെ ഉത്തരങ്ങൾ ഇവിടെ വരില്ല.',
    historyEmpty: 'ഇതുവരെ സംഭാഷണമില്ല.',
    chooseVoice: 'ശബ്ദം തിരഞ്ഞെടുക്കൂ',
    autoVoice: 'സ്വയം തിരഞ്ഞെടുത്ത മലയാള ശബ്ദം',
    voicePitch: 'ശബ്ദത്തിന്റെ പിച്ച് (സാധാരണ 1.0)',
    testVoice: 'ശബ്ദം കേൾക്കാം',
    resetVoice: 'പഴയതുപോലെ (1.0)',
    typePrompt: 'എന്താണ് പറയാൻ ആഗ്രഹിക്കുന്നത്?',
    typePlaceholder: 'ഇന്നത്തെ വിശേഷങ്ങൾ പറയൂ…',
    send: 'അയയ്ക്കൂ',
    helpText: 'മൈക്ക് ബട്ടൺ തൊട്ട് പതുക്കെ സംസാരിക്കൂ. തീരുമ്പോൾ വീണ്ടും തൊടൂ. കുടുംബ ചിത്രങ്ങൾ ചേർക്കാൻ മുകളിലെ പരിപാലക പേജ് നമ്പർ നൽകി തുറക്കാം.',
    greeting: 'നമസ്കാരം, ഞാൻ തുമ്പിയാണ്. ഇന്ന് സുഖമാണോ?',
    sampleVoice: 'നമസ്കാരം, ഞാൻ തുമ്പിയാണ്. തുമ്പി ഒന്നും മറക്കില്ല. എന്നും കൂടെ.',
    photoAskPrompt: 'ഈ കുടുംബ ചിത്രത്തെക്കുറിച്ച് എന്നോട് സ്നേഹത്തോടെ ഒരു ചോദ്യം ചോദിക്കൂ.',
    states: {
      ready: { status: 'സംസാരിക്കാൻ തയ്യാറാണ്', mic: 'സംസാരിക്കാൻ തൊടൂ' },
      listening: { status: 'കേൾക്കുന്നു…', mic: 'നിർത്താൻ വീണ്ടും തൊടൂ' },
      thinking: { status: 'തുമ്പി ആലോചിക്കുകയാണ്…', mic: 'ഒരു നിമിഷം…' },
      speaking: { status: 'തുമ്പി സംസാരിക്കുകയാണ്…', mic: 'വീണ്ടും സംസാരിക്കാൻ തൊടൂ' },
    },
    errors: {
      unsupported: 'ഈ ബ്രൗസറിൽ മൈക്ക് കേൾക്കാനാവില്ല. “എഴുതി പറയാം” ഉപയോഗിക്കൂ.',
      'not-allowed': 'മൈക്കിന് അനുമതി നൽകൂ, പിന്നെ വീണ്ടും തൊടൂ.',
      'service-not-allowed': 'ശബ്ദ സേവനം ലഭ്യമല്ല. എഴുതി പറയാം.',
      'audio-capture': 'മൈക്ക് കണ്ടെത്താനായില്ല. എഴുതി പറയാം.',
      'no-speech': 'കേട്ടില്ലല്ലോ, ഒന്നുകൂടി പറയാമോ?',
      network: 'ഇന്റർനെറ്റ് ബന്ധത്തിൽ ബുദ്ധിമുട്ടുണ്ട്. വീണ്ടും ശ്രമിക്കൂ.',
      'language-not-supported': 'ഈ ബ്രൗസറിന് മലയാളം കേൾക്കാനായില്ല. എഴുതി പറയാം.',
      'recognition-error': 'ഇപ്പോൾ കേൾക്കാനായില്ല. വീണ്ടും തൊടൂ.',
      'not-configured': 'സേവന കീ ഇതുവരെ ചേർത്തിട്ടില്ല.',
      'provider-configuration': 'സേവന കീ പരിശോധിക്കൂ.',
      'model-unavailable': 'ഈ മോഡൽ ഇപ്പോൾ ലഭ്യമല്ല.',
      quota: 'സൗജന്യ പരിധി ഇപ്പോൾ കഴിഞ്ഞു. അല്പം കഴിഞ്ഞ് ശ്രമിക്കൂ.',
      'rate-limit': 'ഒരു ചെറിയ ഇടവേള എടുക്കാം. ഒരു മിനിറ്റ് കഴിഞ്ഞ് ശ്രമിക്കൂ.',
      timeout: 'മറുപടിക്ക് അല്പം സമയമെടുക്കുന്നു. വീണ്ടും ശ്രമിക്കൂ.',
      'provider-unavailable': 'സേവനം ഇപ്പോൾ ലഭ്യമല്ല. അല്പം കഴിഞ്ഞ് ശ്രമിക്കൂ.',
      'empty-reply': 'ഇപ്പോൾ മറുപടി കിട്ടിയില്ല. വീണ്ടും ശ്രമിക്കൂ.',
      'blocked-reply': 'നമുക്ക് മറ്റൊരു കാര്യം സംസാരിക്കാം.',
      'invalid-request': 'ദയവായി ഒരു ചെറിയ സന്ദേശം പറയൂ.',
      'too-long': 'സന്ദേശം അല്പം നീളമുള്ളതാണ്. ചെറുതായി പറയൂ.',
      'missing-voice': 'ഈ ഉപകരണത്തിൽ മലയാള ശബ്ദമില്ല. മറുപടി ഇവിടെ വായിക്കാം, അല്ലെങ്കിൽ ശബ്ദ ക്രമീകരണത്തിൽ മറ്റൊരു ശബ്ദം തിരഞ്ഞെടുക്കാം.',
      'speech-unsupported': 'ഈ ബ്രൗസറിൽ വായിച്ചു കേൾപ്പിക്കാനാവില്ല. മറുപടി ഇവിടെ വായിക്കാം.',
      'speech-error': 'മലയാള ശബ്ദം തുടങ്ങാനായില്ല. വീണ്ടും ശ്രമിക്കാമോ?',
      'server-error': 'ഒരു ചെറിയ ബുദ്ധിമുട്ടുണ്ടായി. വീണ്ടും ശ്രമിക്കൂ.',
    },
  },
  en: {
    title: 'തുമ്പി / Thumbi — Thumbi never forgets. Always by your side.',
    todayPhoto: 'Today’s family photo',
    talkAboutPhoto: 'Talk about this photo',
    you: 'You',
    companionName: 'Thumbi',
    readAloud: 'Read aloud',
    stop: 'Stop',
    newChat: 'New chat',
    voiceSettings: 'Voice settings',
    typeInstead: 'Type instead',
    help: 'Help',
    history: 'History',
    closeHistory: 'Close',
    historyNote: 'Recent messages in this chat only. Cleared on new chat or leaving the page. Recall answers never appear here.',
    historyEmpty: 'No conversation yet.',
    chooseVoice: 'Choose voice',
    autoVoice: 'Auto (Recommended gentle English voice)',
    voicePitch: 'Voice pitch (default 1.0)',
    testVoice: 'Test voice',
    resetVoice: 'Reset (1.0)',
    typePrompt: 'What would you like to say?',
    typePlaceholder: 'Tell me about your day…',
    send: 'Send',
    helpText: 'Tap the large microphone button and speak naturally. Tap again when done. A caregiver can unlock the Caregiver page above to add photos.',
    greeting: 'Hello, I am Thumbi. How are you feeling today?',
    sampleVoice: 'Hello, I am Thumbi. Thumbi never forgets. Always by your side.',
    photoAskPrompt: 'Please ask me gently about this family photo.',
    states: {
      ready: { status: 'Ready to talk', mic: 'Tap to talk' },
      listening: { status: 'Listening… take your time', mic: 'Tap again when done' },
      thinking: { status: 'Thumbi is thinking…', mic: 'One moment…' },
      speaking: { status: 'Thumbi is speaking…', mic: 'Tap to speak again' },
    },
    errors: {
      unsupported: 'Speech listening is not supported in this browser. Please use “Type instead”.',
      'not-allowed': 'Please allow microphone access, then tap again.',
      'service-not-allowed': 'Speech service is unavailable. You can type instead.',
      'audio-capture': 'No microphone found. You can type instead.',
      'no-speech': 'I did not catch that. That is okay, please tap and try again.',
      network: 'Connection trouble. Please check your internet and try again.',
      'language-not-supported': 'This browser cannot listen in this language. Please type instead.',
      'recognition-error': 'Could not hear just now. Please tap again.',
      'not-configured': 'API key is not configured yet.',
      'provider-configuration': 'Please check the API key configuration.',
      'model-unavailable': 'This model is currently unavailable.',
      quota: 'Free limit reached for now. Please try again later.',
      'rate-limit': 'Let us pause for a minute and try again.',
      timeout: 'The reply took too long. Please try again.',
      'provider-unavailable': 'Service is unavailable right now. Please try again soon.',
      'empty-reply': 'Could not get a reply just now. Please try again.',
      'blocked-reply': 'Let us talk about something else.',
      'invalid-request': 'Please send a short message.',
      'too-long': 'That message is a little too long.',
      'missing-voice': 'No voice found for this language on this device. You can read the reply here or pick another voice in Voice settings.',
      'speech-unsupported': 'This browser cannot read aloud. You can read the reply here.',
      'speech-error': 'Could not play speech. Tap “Read aloud” to try again.',
      'server-error': 'Something went wrong. Please try again.',
    },
  },
};

const $ = id => document.getElementById(id);
const mic = $('mic-button');
const avatar = $('avatar-frame');

let language = getSavedLanguage();
let phase = 'ready';
let history = [];
let allPhotos = [];
let sessionPhoto = null;
let currentReply = '';
let recognition = null;
let requestController = null;
let speechController = null;
let epoch = 0;
let speechRetry = null;

let voiceSelectRequest = 0;
let calmPreview = consumeCalmPreview();
let calmActive = calmPreview || isCalmTime(getCalmTime());
let calmCardStatus = '';
let calmTimer = null;
let voiceURI = '';
let voicePitch = DEFAULT_PITCH;
let careManager = null;
let moodManager = null;
let importantManager = null;
let musicManager = null;
let whosWhoManager = null;
const routineManager = initTalkRoutine({
  getLanguage: () => language,
  speak: text => {
    if (recallDemo.active || importantManager?.active || $('reminder-dialog').open || $('fall-dialog').open) return;
    playText(text);
  },
});
const recallDemo = initRecallDemo({
  getLanguage: () => language,
  getPhoto: () => sessionPhoto,
  canStart: () => !isThumbiPaused() && !$('caregiver-dialog').open && !calmActive && !isCalmTime(getCalmTime()) && !importantManager?.active && !musicManager?.active,
  getInputCopy: () => ({ prompt: PAGE_COPY[language].typePrompt, placeholder: PAGE_COPY[language].typePlaceholder }),
  prepare: () => {
    cancelActivity();
    $('user-text').textContent = '';
    $('you-block').classList.add('hidden');
    $('message-input').value = '';
    notice(null);
    setPhase('ready');
  },
  setReply: text => { currentReply = text; $('reply-text').textContent = text; },
  play: (text, onReady) => { refreshCalmMode(); if (!calmActive) playText(text, { onReady }); },
  onComplete: records => careManager?.recordRecall(records),
  onEnd: () => importantManager?.afterRecall(),
});
const reminderManager = initReminders({
  language,
  getVoiceSettings: () => calmVoiceSettings(calmPreview || isCalmTime(getCalmTime()), { voiceURI, pitch: voicePitch, rate: DEFAULT_RATE, volume: getVoiceVolume() }),
  beforeAlert: cancelForInterruption,
  onChange: () => careManager?.syncReminders(),
  canAlert: () => !$('caregiver-dialog').open && !careManager?.active && !$('fall-dialog').open,
});
moodManager = initMoodCheckIn({
  getLanguage: () => language,
  isQuiet: isThumbiPaused,
  canChoose: () => !isThumbiPaused() && !$('caregiver-dialog').open && phase === 'ready' && !recallDemo.active && !importantManager?.active && !careManager?.active
    && !$('reminder-dialog').open && !$('fall-dialog').open && !musicManager?.active && !document.hidden,
  reportMood: value => careManager?.recordMood(value),
  respond: text => {
    currentReply = text;
    $('reply-text').textContent = text;
    playText(text);
  },
});
careManager = initCare({
  language,
  getReminders: () => reminderManager.snapshot(),
  beforeFall: cancelForInterruption,
  onFallEnd: () => { cancelForInterruption(); reminderManager.check(); },
  playPrompt: (text, onError) => playText(text, { onSpeechError: onError }),
  onStatus: (state, options) => moodManager.onStatus(state, options),
});

importantManager = initTalkImportantThings({
  getLanguage: () => language,
  canStart: () => !isThumbiPaused() && !$('caregiver-dialog').open && phase === 'ready' && !recallDemo.active && !careManager?.active
    && !document.hidden && !$('reminder-dialog').open && !$('fall-dialog').open
    && !$('history-dialog').open && !musicManager?.active && !$('message-input').value.trim(),
  isCalm: () => isThumbiPaused() || calmActive || isCalmTime(getCalmTime()),
  prepare: () => {
    cancelActivity();
    $('user-text').textContent = '';
    $('you-block').classList.add('hidden');
    $('message-input').value = '';
    notice(null);
    setPhase('ready');
  },
  setReply: text => { currentReply = text; $('reply-text').textContent = text; },
  play: (text, onReady) => playText(text, { onReady }),
  onState: () => { recallDemo.render(); setPhase(phase); importantManager?.render(); },
});

musicManager = initTalkMusic({
  getLanguage: () => language,
  canOpen: () => phase !== 'listening' && phase !== 'thinking' && !recallDemo.active && !importantManager?.active
    && !careManager?.active && !$('reminder-dialog').open && !$('fall-dialog').open && !$('history-dialog').open,
  prepare: () => { cancelActivity(); setPhase('ready'); },
  onState: () => setPhase(phase),
});
whosWhoManager = initTalkWhosWho({
  language,
  getCalmMode: () => isThumbiPaused() || calmActive || isCalmTime(getCalmTime()),
  canReveal: () => phase === 'ready' && !recallDemo.active && !importantManager?.active && !careManager?.active
    && !musicManager?.active && !$('reminder-dialog').open && !$('fall-dialog').open && !$('history-dialog').open,
  play: text => playText(text),
});

const voiceKey = lang => `thumbi-voice-uri-${lang}`;

function loadVoicePrefs() {
  try {
    voiceURI = localStorage.getItem(voiceKey(language)) || '';
    const savedPitch = localStorage.getItem('thumbi-voice-pitch');
    if (savedPitch && Number(savedPitch) === 1.1) {
      voicePitch = DEFAULT_PITCH;
      localStorage.setItem('thumbi-voice-pitch', String(DEFAULT_PITCH));
    } else {
      voicePitch = savedPitch ? clampPitch(savedPitch) : DEFAULT_PITCH;
    }
  } catch {
    voiceURI = '';
    voicePitch = DEFAULT_PITCH;
  }
  $('pitch-range').value = String(voicePitch);
  $('pitch-value').textContent = voicePitch.toFixed(1);
}

function saveVoicePrefs() {
  try {
    localStorage.setItem(voiceKey(language), voiceURI);
    localStorage.setItem('thumbi-voice-pitch', String(voicePitch));
  } catch {}
}

function photoContextPayload() {
  if (!sessionPhoto) return null;
  const localized = localizePhoto(sessionPhoto, language);
  return {
    name: localized.name,
    relationship: localized.relationship,
    story: localized.story,
  };
}

function notice(code) {
  const el = $('notice');
  const dict = PAGE_COPY[language].errors;
  el.textContent = code ? (dict[code] || dict['server-error']) : '';
  el.classList.toggle('hidden', !code);
  if (!code) speechRetry = null;
  $('ml-speech-retry').classList.toggle('hidden', language !== 'ml' || !speechRetry);
}

function speechFailure(code, retry) {
  if (importantManager?.active && language === 'en') {
    notice(code);
    if ($('type-form').classList.contains('hidden')) toggleDrawer('type-toggle', 'type-form');
    $('message-input').focus();
    return;
  }
  if (language !== 'ml') { notice(code); return; }
  speechRetry = retry;
  if (code === 'no-speech') recallDemo.noSpeech();
  if ($('type-form').classList.contains('hidden')) toggleDrawer('type-toggle', 'type-form');
  notice(code);
  $('message-input').focus();
}

function setPhase(next) {
  phase = next;
  const info = PAGE_COPY[language].states[next] || PAGE_COPY[language].states.ready;
  const busy = next === 'thinking' || next === 'listening';
  const importantSpeaking = importantManager?.active && !importantManager.acceptingAnswer;
  routineManager.setBusy(busy || recallDemo.active || importantManager?.active);
  avatar.setAttribute('data-phase', next);
  avatar.disabled = next === 'thinking' || importantSpeaking;
  avatar.setAttribute('aria-pressed', String(next === 'listening'));
  avatar.setAttribute('aria-label', `${PAGE_COPY[language].companionName}. ${info.mic}`);
  $('state-badge').setAttribute('data-phase', next);
  $('status-text').textContent = info.status;
  $('thumbi-resting').textContent = CAREGIVER_COPY[language].paused;
  $('thumbi-resting').classList.toggle('hidden', !isThumbiPaused());
  $('mic-label').textContent = info.mic;
  $('mic-icon').classList.toggle('hidden', next === 'listening');
  $('stop-icon').classList.toggle('hidden', next !== 'listening');
  mic.disabled = next === 'thinking' || importantSpeaking;
  mic.setAttribute('aria-pressed', String(next === 'listening'));
  mic.setAttribute('aria-label', info.mic);
  $('replay-button').disabled = next !== 'ready' || !currentReply;
  $('stop-speaking').classList.toggle('hidden', next !== 'speaking');
  $('ask-photo-button').disabled = busy || recallDemo.active || importantManager?.active;
  $('recall-demo').disabled = isThumbiPaused() || busy || calmActive || importantManager?.active;
  $('send-button').disabled = busy || importantSpeaking;
  $('message-input').disabled = busy || importantSpeaking;
  $('thinking-dots').classList.toggle('hidden', next !== 'thinking');
  $('music-open').disabled = busy || recallDemo.active || importantManager?.active || musicManager?.active;
  $('calm-music').disabled = $('music-open').disabled;
  moodManager?.render();
  importantManager?.render();
  whosWhoManager?.render();
}

function stopAudio() {
  speechController?.abort();
  speechController = null;
  window.speechSynthesis?.cancel();
}

function cancelActivity() {
  epoch += 1;
  recognition?.abort();
  recognition = null;
  requestController?.abort();
  requestController = null;
  stopAudio();
}

function cancelForInterruption() {
  musicManager?.close();
  const wasRecall = recallDemo.active;
  const wasImportant = importantManager?.active;
  importantManager?.interrupt();
  cancelActivity();
  recallDemo.clear();
  if (wasRecall || wasImportant) {
    currentReply = PAGE_COPY[language].greeting;
    $('reply-text').textContent = currentReply;
    $('user-text').textContent = '';
    $('you-block').classList.add('hidden');
    $('message-input').value = '';
  }
  setPhase('ready');
}

function renderCalmCard() {
  const copy = CALM_COPY[language];
  $('calm-card').classList.toggle('hidden', !calmActive);
  $('calm-card-title').textContent = calmPreview ? copy.previewHeading : copy.heading;
  $('calm-card-question').textContent = copy.question;
  $('calm-music').textContent = copy.music;
  $('calm-photos').textContent = copy.photos;
  $('calm-card-status').textContent = copy[calmCardStatus] || '';
}

function refreshCalmMode() {
  const next = calmPreview || isCalmTime(getCalmTime());
  const changed = next !== calmActive;
  calmActive = next;
  if (changed && next) {
    if (recallDemo.active || importantManager?.active) cancelForInterruption();
    else if (phase === 'thinking') {
      cancelForInterruption();
      currentReply = PAGE_COPY[language].greeting;
      $('reply-text').textContent = currentReply;
    }
    else if (phase === 'speaking') { stopAudio(); setPhase('ready'); }
  }
  renderCalmCard();
  whosWhoManager?.setCalmMode(calmActive);
  if (changed) { recallDemo.render(); setPhase(phase); }
}

function startCalmTimer() {
  if (calmTimer !== null) return;
  calmTimer = setInterval(refreshCalmMode, 15000);
}

function renderHistory() {
  const list = $('history-list');
  list.replaceChildren();
  const items = history.length ? history : [{ role: 'empty', text: PAGE_COPY[language].historyEmpty }];
  for (const item of items) {
    const row = document.createElement('li');
    if (item.role !== 'empty') {
      const speaker = document.createElement('strong');
      speaker.textContent = PAGE_COPY[language][item.role === 'user' ? 'you' : 'companionName'];
      row.appendChild(speaker);
    }
    const text = document.createElement('p');
    text.dir = 'auto';
    text.textContent = item.text;
    row.appendChild(text);
    list.appendChild(row);
  }
}

function renderSessionPhoto() {
  const card = $('memory-card');
  if (!sessionPhoto) {
    card.classList.add('hidden');
    return;
  }
  const localized = localizePhoto(sessionPhoto, language);
  $('memory-image').src = localized.imageData;
  $('memory-image').alt = localized.name;
  card.classList.remove('hidden');
}

function pickSessionPhoto(advance = false) {
  if (!allPhotos.length) {
    sessionPhoto = null;
    renderSessionPhoto();
    return;
  }
  let chosen = null;
  try {
    const savedId = sessionStorage.getItem('thumbi-session-photo-id');
    const savedIdx = allPhotos.findIndex(p => p.id === savedId);
    if (advance && savedIdx !== -1) {
      chosen = allPhotos[(savedIdx + 1) % allPhotos.length];
    } else if (savedIdx !== -1) {
      chosen = allPhotos[savedIdx];
    } else {
      chosen = allPhotos[0];
    }
    sessionStorage.setItem('thumbi-session-photo-id', chosen.id);
  } catch {
    chosen = allPhotos[0];
  }
  sessionPhoto = chosen;
  renderSessionPhoto();
}

function resetConversation(advancePhoto = false) {
  importantManager?.interrupt();
  cancelActivity();
  recallDemo.clear();
  if (advancePhoto && allPhotos.length > 1) {
    pickSessionPhoto(true);
  }
  history = [];
  renderHistory();
  currentReply = PAGE_COPY[language].greeting;
  $('reply-text').textContent = currentReply;
  $('user-text').textContent = '';
  $('you-block').classList.add('hidden');
  $('message-input').value = '';
  notice(null);
  setPhase('ready');
  moodManager?.greeting();
}

async function populateVoiceSelect() {
  const select = $('voice-select');
  const requestedLanguage = language;
  const request = ++voiceSelectRequest;
  const voices = await listVoices();
  if (request !== voiceSelectRequest || requestedLanguage !== language) return;
  const matching = voices.filter(v => (v.lang || '').toLowerCase().startsWith(language));
  const pool = matching;
  select.innerHTML = '';
  const autoOpt = document.createElement('option');
  autoOpt.value = '';
  autoOpt.textContent = PAGE_COPY[language].autoVoice;
  select.appendChild(autoOpt);
  for (const voice of pool) {
    const opt = document.createElement('option');
    opt.value = voice.voiceURI || voice.name;
    opt.textContent = `${voice.name} (${voice.lang})`;
    select.appendChild(opt);
  }
  select.value = voiceURI;
  if (select.value !== voiceURI) {
    voiceURI = '';
    select.value = '';
  }
}

function applyLanguage(next, { persist = true } = {}) {
  const selected = next === 'en' ? 'en' : 'ml';
  if (persist && selected === language) return;
  // Invalidate old callbacks before any manager renders or starts new audio.
  cancelActivity();
  language = selected;
  if (persist) saveLanguage(language);
  loadVoicePrefs();
  applyLanguageCopy(language, PAGE_COPY);
  reminderManager.setLanguage(language);
  routineManager.setLanguage(language);
  document.title = PAGE_COPY[language].title;
  musicManager?.setLanguage();
  whosWhoManager?.setLanguage(language);
  renderSessionPhoto();
  populateVoiceSelect();
  resetConversation(false);
  importantManager?.setLanguage();
  careManager?.setLanguage(language);
  caregiverGate?.render();
  refreshCalmMode();
}

function playText(text, { onReady, onSpeechError } = {}) {
  refreshCalmMode();
  if (!text || phase === 'listening' || phase === 'thinking') return;
  stopAudio();
  notice(null);
  const token = epoch;
  const controller = new AbortController();
  speechController = controller;
  setPhase('speaking');
  const playbackFailed = code => {
    if (token !== epoch || controller.signal.aborted) return;
    speechController = null;
    setPhase('ready');
    if (language === 'ml') {
      // A visible prompt is ready even when audio is unavailable. Advance first,
      // then preserve the notice/retry for the current prompt, not stale audio.
      onSpeechError?.();
      onReady?.();
      speechFailure(code, () => playText(currentReply || text, { onReady: () => { recallDemo.markReady(); importantManager?.markReady(); }, onSpeechError }));
    } else {
      notice(code);
      onSpeechError?.();
      onReady?.();
    }
  };
  speak({
    text,
    language,
    ...calmVoiceSettings(calmActive, { voiceURI, pitch: voicePitch, rate: DEFAULT_RATE, volume: getVoiceVolume() }),
    signal: controller.signal,
    onFinish: () => {
      if (token !== epoch || controller.signal.aborted) return;
      speechController = null;
      setPhase('ready');
      onReady?.();
    },
    onError: playbackFailed,
  }).catch(() => playbackFailed('speech-error'));
}

async function sendMessage(raw, { hideUserText = false } = {}) {
  const wasRecall = recallDemo.active;
  const wasImportant = importantManager?.active;
  refreshCalmMode();
  // Discard an in-flight recall answer if the scheduled mode just started.
  if ((wasRecall || wasImportant) && (calmActive || isThumbiPaused())) return;
  const message = raw.trim();
  if (!message || message.length > 1200) { notice('invalid-request'); return; }
  if (phase === 'thinking') return;
  // Important things consumes answers locally, before ordinary chat/history/reporting.
  if (importantManager?.active) { importantManager.answer(message); return; }
  // Recall answers must never enter chat history, /api/chat, or persistent storage.
  if (recallDemo.active) { recallDemo.answer(message); return; }
  recognition?.abort();
  recognition = null;
  stopAudio();
  notice(null);
  if (!hideUserText) {
    $('you-block').classList.remove('hidden');
    $('user-text').textContent = message;
  }
  $('reply-text').textContent = PAGE_COPY[language].states.thinking.status;
  currentReply = '';
  setPhase('thinking');
  const token = epoch;
  const controller = new AbortController();
  requestController = controller;
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        language,
        history,
        photoContext: photoContextPayload(),
        calmMode: calmActive,
      }),
      signal: controller.signal,
    });
    const data = await response.json();
    if (token !== epoch) return;
    if (!response.ok || typeof data.reply !== 'string' || !data.reply.trim()) {
      throw new Error(data.error || 'empty-reply');
    }
    history = [...history, { role: 'user', text: message }, { role: 'assistant', text: data.reply }].slice(-8);
    renderHistory();
    currentReply = data.reply;
    $('reply-text').textContent = data.reply;
    $('message-input').value = '';
    setPhase('ready');
    playText(currentReply, { onReady: () => { refreshCalmMode(); recallDemo.afterChat(); } });
  } catch (error) {
    if (token !== epoch) return;
    currentReply = '';
    $('reply-text').textContent = '';
    if (!hideUserText) $('message-input').value = message;
    setPhase('ready');
    const code = controller.signal.aborted ? 'timeout' : error instanceof TypeError ? 'network' : error.message;
    notice(code);
  } finally {
    clearTimeout(timeout);
    if (requestController === controller) requestController = null;
  }
}

function toggleDrawer(buttonId, panelId) {
  const panel = $(panelId);
  const open = panel.classList.contains('hidden');
  for (const [button, drawer] of [['voice-toggle', 'voice-panel'], ['type-toggle', 'type-form'], ['help-toggle', 'help-panel']]) {
    if (drawer === panelId) continue;
    $(drawer).classList.add('hidden');
    $(button).setAttribute('aria-expanded', 'false');
  }
  panel.classList.toggle('hidden', !open);
  $(buttonId).setAttribute('aria-expanded', String(open));
  if (open) panel.scrollIntoView({ behavior: 'auto', block: 'nearest' });
  return open;
}

mic.addEventListener('click', () => {
  refreshCalmMode();
  if (phase === 'thinking') return;
  if (phase === 'listening') { recognition?.stop(); return; }
  if (phase === 'speaking' && recallDemo.active) recallDemo.markReady();
  if (phase === 'speaking' && importantManager?.active) importantManager.markReady();
  stopAudio();
  if (!recognitionSupported()) {
    setPhase('ready');
    if (language === 'ml') speechFailure('unsupported', () => mic.click());
    else {
      notice('unsupported');
      if ($('type-form').classList.contains('hidden')) toggleDrawer('type-toggle', 'type-form');
    }
    return;
  }
  notice(null);
  const token = ++epoch;
  setPhase('listening');
  try {
    recognition = listen({
      language,
      onActivity: seconds => careManager?.recordSpeech(seconds),
      onPartial: text => {
        if (token !== epoch) return;
        if (importantManager?.active) return;
        if (language === 'ml' && recallDemo.active) return;
        $('you-block').classList.toggle('hidden', !text);
        $('user-text').textContent = text;
      },
      onComplete: text => {
        if (token !== epoch) return;
        recognition = null;
        if (!text) { setPhase('ready'); speechFailure('no-speech', () => mic.click()); return; }
        sendMessage(text);
      },
      onError: code => {
        if (token !== epoch) return;
        recognition = null;
        setPhase('ready');
        speechFailure(code, () => mic.click());
      },
    });
  } catch {
    setPhase('ready');
    speechFailure('recognition-error', () => mic.click());
  }
});

avatar.addEventListener('click', () => mic.click());
$('ml-speech-retry').addEventListener('click', () => {
  if (language === 'ml' && speechRetry) { const retry = speechRetry; notice(null); retry(); }
});

$('lang-ml').addEventListener('click', () => applyLanguage('ml'));
$('lang-en').addEventListener('click', () => applyLanguage('en'));
$('replay-button').addEventListener('click', () => playText(currentReply, { onReady: () => { recallDemo.markReady(); importantManager?.markReady(); } }));
$('stop-speaking').addEventListener('click', () => { stopAudio(); setPhase('ready'); recallDemo.markReady(); importantManager?.markReady(); });
$('reset-button').addEventListener('click', () => { resetConversation(true); $('history-dialog').close(); });
$('history-toggle').addEventListener('click', () => { renderHistory(); $('history-dialog').showModal(); });
$('history-close').addEventListener('click', () => $('history-dialog').close());

$('ask-photo-button').addEventListener('click', () => {
  if (!sessionPhoto) return;
  sendMessage(PAGE_COPY[language].photoAskPrompt, { hideUserText: true });
});

$('voice-toggle').addEventListener('click', () => {
  if (toggleDrawer('voice-toggle', 'voice-panel')) populateVoiceSelect();
});

$('voice-select').addEventListener('change', event => {
  voiceURI = event.target.value;
  saveVoicePrefs();
});

$('pitch-range').addEventListener('input', event => {
  voicePitch = clampPitch(event.target.value);
  $('pitch-value').textContent = voicePitch.toFixed(1);
  saveVoicePrefs();
});

$('test-voice-button').addEventListener('click', () => {
  if (importantManager?.active) return;
  playText(PAGE_COPY[language].sampleVoice);
});

$('reset-voice-button').addEventListener('click', () => {
  voiceURI = '';
  voicePitch = DEFAULT_PITCH;
  $('voice-select').value = '';
  $('pitch-range').value = String(DEFAULT_PITCH);
  $('pitch-value').textContent = DEFAULT_PITCH.toFixed(1);
  saveVoicePrefs();
});

$('type-toggle').addEventListener('click', () => {
  if (phase === 'listening') { epoch += 1; recognition?.abort(); recognition = null; setPhase('ready'); }
  if (phase === 'speaking') { stopAudio(); setPhase('ready'); recallDemo.markReady(); importantManager?.markReady(); }
  if (toggleDrawer('type-toggle', 'type-form') && phase !== 'thinking') $('message-input').focus();
});

$('type-form').addEventListener('submit', event => {
  event.preventDefault();
  sendMessage($('message-input').value);
});

$('help-toggle').addEventListener('click', () => {
  toggleDrawer('help-toggle', 'help-panel');
});

$('calm-photos').addEventListener('click', () => {
  calmCardStatus = sessionPhoto ? '' : 'photosUnavailable';
  renderCalmCard();
  if (sessionPhoto) {
    renderSessionPhoto();
    $('memory-card').scrollIntoView({ behavior: 'auto', block: 'start' });
    $('ask-photo-button').focus({ preventScroll: true });
  }
});
window.addEventListener('storage', event => {
  if (event.key === CALM_TIME_KEY || event.key === null) refreshCalmMode();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshCalmMode(); });
window.addEventListener('pageshow', () => { refreshCalmMode(); startCalmTimer(); moodManager.resume(); importantManager.resume(); });
window.addEventListener('pagehide', () => {
  clearInterval(calmTimer);
  calmTimer = null;
  importantManager.pause();
  calmPreview = false;
  calmActive = isCalmTime(getCalmTime());
  resetConversation(false);
  renderCalmCard();
  moodManager.pause();
});

const caregiverGate = initCaregiverGate({ getLanguage: () => language, beforeOpen: cancelForInterruption });
let quietActive = isThumbiPaused();
watchThumbiPause(next => {
  if (next && !quietActive) cancelForInterruption();
  quietActive = next; reminderManager.check(); recallDemo.render(); importantManager.render(); setPhase(phase);
});
window.addEventListener('storage', event => {
  if (event.key === VOLUME_KEY || event.key?.startsWith('thumbi-voice-') || event.key === null) { loadVoicePrefs(); populateVoiceSelect(); }
});
watchSavedLanguage(() => language, next => applyLanguage(next, { persist: false }));
applyLanguage(language, { persist: false });
finishLanguageBoot();
importantManager.resume();
startCalmTimer();

fetch('/api/photos')
  .then(res => res.json())
  .then(data => {
    allPhotos = Array.isArray(data.photos) ? data.photos : [];
    pickSessionPhoto(false);
    whosWhoManager?.setPhotos(allPhotos);
  })
  .catch(() => {});

fetch('/api/health')
  .then(res => res.json())
  .then(data => {
    if (!data.geminiConfigured && phase === 'ready') notice('not-configured');
  })
  .catch(() => { if (phase === 'ready') notice('network'); });
