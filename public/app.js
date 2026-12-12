import {
  DEFAULT_PITCH,
  DEFAULT_RATE,
  clampPitch,
  listen,
  listVoices,
  recognitionSupported,
  speak,
} from './speech.js';
import { renderTodayDate } from './date.js';

const STATES = {
  ready: { ml: 'സംസാരിക്കാൻ തയ്യാറാണ്', en: 'Ready to talk', micMl: 'സംസാരിക്കാൻ തൊടൂ', micEn: 'Tap to talk' },
  listening: { ml: 'കേൾക്കുന്നുണ്ട്… പതുക്കെ പറയൂ', en: 'Listening… take your time', micMl: 'നിർത്താൻ വീണ്ടും തൊടൂ', micEn: 'Tap again when done' },
  thinking: { ml: 'തുണ ആലോചിക്കുകയാണ്…', en: 'Thuna is thinking…', micMl: 'ഒരു നിമിഷം…', micEn: 'One moment…' },
  speaking: { ml: 'തുണ സംസാരിക്കുകയാണ്…', en: 'Thuna is speaking…', micMl: 'വീണ്ടും സംസാരിക്കാൻ തൊടൂ', micEn: 'Tap to speak again' },
};

const ERRORS = {
  unsupported: 'ഈ ബ്രൗസറിൽ മൈക്ക് കേൾക്കാനാവില്ല. “എഴുതി പറയാം” ഉപയോഗിക്കൂ. / Speech listening is not supported in this browser. Please use “Type instead”.',
  'not-allowed': 'മൈക്കിന് അനുമതി നൽകൂ, പിന്നെ വീണ്ടും തൊടൂ. / Please allow microphone access, then tap again.',
  'service-not-allowed': 'ശബ്ദ സേവനം ലഭ്യമല്ല. എഴുതി പറയാം. / Speech service is unavailable. You can type instead.',
  'audio-capture': 'മൈക്ക് കണ്ടെത്താനായില്ല. എഴുതി പറയാം. / No microphone found. You can type instead.',
  'no-speech': 'നന്നായി കേൾക്കാനായില്ല. സാരമില്ല, വീണ്ടും തൊട്ട് പറയൂ. / I did not catch that. That is okay, please tap and try again.',
  network: 'ഇന്റർനെറ്റ് ബന്ധത്തിൽ ബുദ്ധിമുട്ടുണ്ട്. വീണ്ടും ശ്രമിക്കൂ. / Connection trouble. Please check your internet and try again.',
  'language-not-supported': 'ഈ ഭാഷ ഇവിടെ കേൾക്കാനായില്ല. എഴുതി പറയാം. / This browser cannot listen in this language. Please type instead.',
  'recognition-error': 'ഇപ്പോൾ കേൾക്കാനായില്ല. വീണ്ടും തൊടൂ. / Could not hear just now. Please tap again.',
  'not-configured': 'AI കീ ഇതുവരെ ചേർത്തിട്ടില്ല. / Gemini API key is not configured yet.',
  'provider-configuration': 'AI കീ പരിശോധിക്കൂ. / Please check the Gemini API key configuration.',
  'model-unavailable': 'ഈ AI മോഡൽ ലഭ്യമല്ല. / This Gemini model is currently unavailable.',
  quota: 'സൗജന്യ പരിധി ഇപ്പോൾ കഴിഞ്ഞു. അല്പം കഴിഞ്ഞ് ശ്രമിക്കൂ. / Free limit reached for now. Please try again later.',
  'rate-limit': 'ഒരു ചെറിയ ഇടവേള എടുക്കാം. ഒരു മിനിറ്റ് കഴിഞ്ഞ് ശ്രമിക്കൂ. / Let us pause for a minute and try again.',
  timeout: 'മറുപടിക്ക് അല്പം സമയമെടുക്കുന്നു. വീണ്ടും ശ്രമിക്കൂ. / The reply took too long. Please try again.',
  'provider-unavailable': 'AI ഇപ്പോൾ ലഭ്യമല്ല. അല്പം കഴിഞ്ഞ് ശ്രമിക്കൂ. / Gemini is unavailable right now. Please try again soon.',
  'empty-reply': 'ഇപ്പോൾ മറുപടി കിട്ടിയില്ല. വീണ്ടും ശ്രമിക്കൂ. / Could not get a reply just now. Please try again.',
  'blocked-reply': 'മറ്റൊരു കാര്യം സംസാരിക്കാം. / Let us talk about something else.',
  'invalid-request': 'ദയവായി ഒരു ചെറിയ സന്ദേശം പറയൂ. / Please send a short message.',
  'too-long': 'സന്ദേശം അല്പം നീളമുള്ളതാണ്. / That message is a little too long.',
  'missing-voice': 'ഈ ഉപകരണത്തിൽ ആ ഭാഷയുടെ ശബ്ദമില്ല. മറുപടി ഇവിടെ വായിക്കാം, അല്ലെങ്കിൽ ശബ്ദ ക്രമീകരണത്തിൽ മറ്റൊരു ശബ്ദം തിരഞ്ഞെടുക്കാം. / No voice found for this language on this device. You can read the reply here or pick another voice in Voice settings.',
  'speech-unsupported': 'ഈ ബ്രൗസറിൽ വായിച്ചു കേൾപ്പിക്കാനാവില്ല. / This browser cannot read aloud.',
  'speech-error': 'ശബ്ദം കേൾപ്പിക്കാനായില്ല. “വായിച്ചു കേൾക്കാം” വീണ്ടും തൊടൂ. / Could not play speech. Tap “Read aloud” to try again.',
  'server-error': 'ഒരു ചെറിയ ബുദ്ധിമുട്ടുണ്ടായി. വീണ്ടും ശ്രമിക്കൂ. / Something went wrong. Please try again.',
};

const $ = id => document.getElementById(id);
const mic = $('mic-button');

let language = 'ml';
let phase = 'ready';
let history = [];
let allPhotos = [];
let sessionPhoto = null;
let currentReply = '';
let recognition = null;
let requestController = null;
let speechController = null;
let epoch = 0;

let voiceURI = '';
let voicePitch = DEFAULT_PITCH;

function loadVoicePrefs() {
  try {
    voiceURI = localStorage.getItem('thuna-voice-uri') || '';
    const savedPitch = localStorage.getItem('thuna-voice-pitch');
    voicePitch = savedPitch ? clampPitch(savedPitch) : DEFAULT_PITCH;
  } catch {
    voiceURI = '';
    voicePitch = DEFAULT_PITCH;
  }
  $('pitch-range').value = String(voicePitch);
  $('pitch-value').textContent = voicePitch.toFixed(1);
}

function saveVoicePrefs() {
  try {
    localStorage.setItem('thuna-voice-uri', voiceURI);
    localStorage.setItem('thuna-voice-pitch', String(voicePitch));
  } catch {}
}

function openingGreeting() {
  if (sessionPhoto) {
    return language === 'ml'
      ? 'നമസ്കാരം, ഞാൻ തുണയാണ്. ഈ ചിത്രത്തിൽ കാണുന്നത് ആരാണ്? ഇത് എപ്പോൾ എടുത്തതാണെന്ന് ഓർമ്മയുണ്ടോ?'
      : 'Hello, I am Thuna. Who is this in the photo? Do you remember when this was taken?';
  }
  return language === 'ml'
    ? 'നമസ്കാരം, ഞാൻ തുണയാണ്. ഇന്ന് സുഖമാണോ?'
    : 'Hello, I am Thuna. How are you feeling today?';
}

function photoContextPayload() {
  if (!sessionPhoto) return null;
  return {
    name: sessionPhoto.name,
    relationship: sessionPhoto.relationship,
    story: sessionPhoto.story,
  };
}

function notice(code) {
  const el = $('notice');
  el.textContent = code ? (ERRORS[code] || ERRORS['server-error']) : '';
  el.classList.toggle('hidden', !code);
}

function setPhase(next) {
  phase = next;
  const info = STATES[next] || STATES.ready;
  const busy = next === 'thinking' || next === 'listening';
  $('avatar-frame').setAttribute('data-phase', next);
  $('state-badge').setAttribute('data-phase', next);
  $('status-ml').textContent = info.ml;
  $('status-en').textContent = info.en;
  $('mic-ml').textContent = info.micMl;
  $('mic-en').textContent = info.micEn;
  $('mic-icon').classList.toggle('hidden', next === 'listening');
  $('stop-icon').classList.toggle('hidden', next !== 'listening');
  mic.disabled = next === 'thinking';
  mic.setAttribute('aria-pressed', String(next === 'listening'));
  $('replay-button').disabled = next !== 'ready' || !currentReply;
  $('stop-speaking').classList.toggle('hidden', next !== 'speaking');
  $('ask-photo-button').disabled = busy;
  $('send-button').disabled = busy;
  $('message-input').disabled = busy;
  $('thinking-dots').classList.toggle('hidden', next !== 'thinking');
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

function renderSessionPhoto() {
  const card = $('memory-card');
  if (!sessionPhoto) {
    card.classList.add('hidden');
    return;
  }
  $('memory-image').src = sessionPhoto.imageData;
  $('memory-image').alt = `Family photo of ${sessionPhoto.name}`;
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
    const savedId = sessionStorage.getItem('thuna-session-photo-id');
    const savedIdx = allPhotos.findIndex(p => p.id === savedId);
    if (advance && savedIdx !== -1) {
      chosen = allPhotos[(savedIdx + 1) % allPhotos.length];
    } else if (savedIdx !== -1) {
      chosen = allPhotos[savedIdx];
    } else {
      chosen = allPhotos[0];
    }
    sessionStorage.setItem('thuna-session-photo-id', chosen.id);
  } catch {
    chosen = allPhotos[0];
  }
  sessionPhoto = chosen;
  renderSessionPhoto();
}

function resetConversation(advancePhoto = false) {
  cancelActivity();
  if (advancePhoto && allPhotos.length > 1) {
    pickSessionPhoto(true);
  }
  history = [];
  currentReply = openingGreeting();
  $('reply-text').textContent = currentReply;
  $('user-text').textContent = '';
  $('you-block').classList.add('hidden');
  $('message-input').value = '';
  notice(null);
  setPhase('ready');
}

function switchLanguage(next) {
  if (next !== 'ml' && next !== 'en') return;
  language = next;
  document.documentElement.lang = language;
  $('lang-ml').setAttribute('aria-pressed', String(language === 'ml'));
  $('lang-en').setAttribute('aria-pressed', String(language === 'en'));
  try { sessionStorage.setItem('thuna-lang', language); } catch {}
  resetConversation(false);
}

function playText(text) {
  if (!text || phase === 'listening' || phase === 'thinking') return;
  stopAudio();
  notice(null);
  const token = epoch;
  const controller = new AbortController();
  speechController = controller;
  setPhase('speaking');
  speak({
    text,
    language,
    voiceURI,
    pitch: voicePitch,
    rate: DEFAULT_RATE,
    signal: controller.signal,
    onFinish: () => {
      if (token !== epoch || controller.signal.aborted) return;
      speechController = null;
      setPhase('ready');
    },
    onError: code => {
      if (token !== epoch || controller.signal.aborted) return;
      speechController = null;
      setPhase('ready');
      notice(code);
    },
  }).catch(() => {
    if (token !== epoch || controller.signal.aborted) return;
    setPhase('ready');
    notice('speech-error');
  });
}

async function sendMessage(raw, { hideUserText = false } = {}) {
  const message = raw.trim();
  if (!message || message.length > 1200) { notice('invalid-request'); return; }
  if (phase === 'thinking') return;
  recognition?.abort();
  recognition = null;
  stopAudio();
  notice(null);
  if (!hideUserText) {
    $('you-block').classList.remove('hidden');
    $('user-text').textContent = message;
  }
  $('reply-text').textContent = language === 'ml' ? 'തുണ ആലോചിക്കുകയാണ്…' : 'Thuna is thinking…';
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
      }),
      signal: controller.signal,
    });
    const data = await response.json();
    if (token !== epoch) return;
    if (!response.ok || typeof data.reply !== 'string' || !data.reply.trim()) {
      throw new Error(data.error || 'empty-reply');
    }
    history = [...history, { role: 'user', text: message }, { role: 'assistant', text: data.reply }].slice(-8);
    currentReply = data.reply;
    $('reply-text').textContent = data.reply;
    $('message-input').value = '';
    setPhase('ready');
    playText(currentReply);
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

async function populateVoiceSelect() {
  const select = $('voice-select');
  const voices = await listVoices();
  select.innerHTML = '';
  const autoOpt = document.createElement('option');
  autoOpt.value = '';
  autoOpt.textContent = 'Auto — Female Malayalam / Indian English preferred';
  select.appendChild(autoOpt);
  for (const voice of voices) {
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

function toggleDrawer(buttonId, panelId) {
  const panel = $(panelId);
  const open = panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !open);
  $(buttonId).setAttribute('aria-expanded', String(open));
  if (open) panel.scrollIntoView({ behavior: 'auto', block: 'nearest' });
  return open;
}

mic.addEventListener('click', () => {
  if (phase === 'thinking') return;
  if (phase === 'listening') { recognition?.stop(); return; }
  stopAudio();
  if (!recognitionSupported()) {
    setPhase('ready');
    notice('unsupported');
    if ($('type-form').classList.contains('hidden')) toggleDrawer('type-toggle', 'type-form');
    return;
  }
  notice(null);
  const token = ++epoch;
  setPhase('listening');
  try {
    recognition = listen({
      language,
      onPartial: text => {
        if (token !== epoch) return;
        $('you-block').classList.toggle('hidden', !text);
        $('user-text').textContent = text;
      },
      onComplete: text => {
        if (token !== epoch) return;
        recognition = null;
        if (!text) { setPhase('ready'); notice('no-speech'); return; }
        sendMessage(text);
      },
      onError: code => {
        if (token !== epoch) return;
        recognition = null;
        setPhase('ready');
        notice(code);
      },
    });
  } catch {
    setPhase('ready');
    notice('recognition-error');
  }
});

$('lang-ml').addEventListener('click', () => switchLanguage('ml'));
$('lang-en').addEventListener('click', () => switchLanguage('en'));
$('replay-button').addEventListener('click', () => playText(currentReply));
$('stop-speaking').addEventListener('click', () => { stopAudio(); setPhase('ready'); });
$('reset-button').addEventListener('click', () => resetConversation(true));

$('ask-photo-button').addEventListener('click', () => {
  if (!sessionPhoto) return;
  const prompt = language === 'ml'
    ? 'ഈ കുടുംബ ചിത്രത്തെക്കുറിച്ച് എന്നോട് സ്നേഹത്തോടെ ഒരു ചോദ്യം ചോദിക്കൂ.'
    : 'Please ask me gently about this family photo, like who is in it or if I remember when it was taken.';
  sendMessage(prompt, { hideUserText: true });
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
  const sampleText = language === 'ml'
    ? 'നമസ്കാരം, ഞാൻ തുണയാണ്. എന്നും കൂടെയുണ്ട്.'
    : 'Hello, I am Thuna, always by your side.';
  playText(sampleText);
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
  if (phase === 'speaking') { stopAudio(); setPhase('ready'); }
  if (toggleDrawer('type-toggle', 'type-form') && phase !== 'thinking') $('message-input').focus();
});

$('type-form').addEventListener('submit', event => {
  event.preventDefault();
  sendMessage($('message-input').value);
});

$('help-toggle').addEventListener('click', () => {
  toggleDrawer('help-toggle', 'help-panel');
});

window.addEventListener('pagehide', cancelActivity);

renderTodayDate();
loadVoicePrefs();
populateVoiceSelect();

try {
  const savedLang = sessionStorage.getItem('thuna-lang');
  if (savedLang === 'en' || savedLang === 'ml') language = savedLang;
} catch {}
document.documentElement.lang = language;
$('lang-ml').setAttribute('aria-pressed', String(language === 'ml'));
$('lang-en').setAttribute('aria-pressed', String(language === 'en'));

currentReply = openingGreeting();
$('reply-text').textContent = currentReply;
setPhase('ready');

fetch('/api/photos')
  .then(res => res.json())
  .then(data => {
    allPhotos = Array.isArray(data.photos) ? data.photos : [];
    pickSessionPhoto(false);
    if (!history.length && phase === 'ready') {
      currentReply = openingGreeting();
      $('reply-text').textContent = currentReply;
      $('replay-button').disabled = !currentReply;
    }
  })
  .catch(() => {});

fetch('/api/health')
  .then(res => res.json())
  .then(data => {
    if (!data.geminiConfigured && phase === 'ready') notice('not-configured');
  })
  .catch(() => { if (phase === 'ready') notice('network'); });
