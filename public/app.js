import { listen, speak, recognitionSupported } from './speech.js';

const STATES = {
  ready: {
    statusMl: 'തയ്യാറാണ് — സംസാരിക്കാം',
    statusEn: 'Ready — let’s talk',
    micMl: 'സംസാരിക്കാൻ തൊടൂ',
    micEn: 'Tap to talk',
    aria: 'സംസാരിക്കാൻ തൊടൂ — Tap to talk',
  },
  listening: {
    statusMl: 'കേൾക്കുന്നു… പതുക്കെ പറയൂ',
    statusEn: 'Listening… take your time',
    micMl: 'നിർത്താൻ വീണ്ടും തൊടൂ',
    micEn: 'Tap again when done',
    aria: 'സംസാരം നിർത്തി അയയ്ക്കൂ — Finish speaking and send',
  },
  thinking: {
    statusMl: 'ഓർമ്മ ആലോചിക്കുകയാണ്…',
    statusEn: 'Ormma is thinking…',
    micMl: 'ഒരു നിമിഷം…',
    micEn: 'One moment…',
    aria: 'ഓർമ്മ ആലോചിക്കുകയാണ് — Ormma is thinking',
  },
  speaking: {
    statusMl: 'ഓർമ്മ സംസാരിക്കുന്നു…',
    statusEn: 'Ormma is speaking…',
    micMl: 'വീണ്ടും പറയാൻ തൊടൂ',
    micEn: 'Tap to speak again',
    aria: 'മറുപടി നിർത്തി സംസാരിക്കൂ — Stop reply and start listening',
  },
};

const GREETINGS = {
  ml: {
    main: 'നമസ്കാരം. ഞാൻ കൂടെയുണ്ട്. ഇന്ന് എങ്ങനെയുണ്ട്?',
    sub: 'Hello. I’m here with you. How are you today?',
  },
  en: {
    main: 'Hello. I’m here with you. How are you feeling today?',
    sub: 'നമസ്കാരം. ഞാൻ കൂടെയുണ്ട്. ഇന്ന് എങ്ങനെയുണ്ട്?',
  },
};

const ERRORS = {
  unsupported: {
    ml: 'ഈ ബ്രൗസറിൽ ശബ്ദം കേൾക്കാനാവില്ല. Chrome ഉപയോഗിക്കൂ, അല്ലെങ്കിൽ “എഴുതി പറയാം” തൊടൂ.',
    en: 'This browser cannot listen to speech. Use Chrome, or tap “Type instead” below.',
  },
  'not-allowed': {
    ml: 'ബ്രൗസറിൽ മൈക്കിന് അനുമതി നൽകൂ. പിന്നെ വീണ്ടും തൊടൂ.',
    en: 'Please allow microphone access in your browser, then tap the mic again.',
  },
  'service-not-allowed': {
    ml: 'ബ്രൗസറിന്റെ ശബ്ദ സേവനം ലഭ്യമല്ല. Chrome ഉപയോഗിക്കൂ അല്ലെങ്കിൽ എഴുതി പറയൂ.',
    en: 'Browser speech service is unavailable. Try Chrome or type instead.',
  },
  'audio-capture': {
    ml: 'മൈക്ക് കണ്ടെത്താനായില്ല. മൈക്ക് ബന്ധിപ്പിക്കൂ അല്ലെങ്കിൽ എഴുതി പറയൂ.',
    en: 'No microphone was found. Connect a mic or type instead.',
  },
  'no-speech': {
    ml: 'നന്നായി കേൾക്കാനായില്ല. സാരമില്ല, വീണ്ടും തൊട്ട് പറയൂ.',
    en: 'I didn’t catch that. That’s okay—tap the mic and try again.',
  },
  network: {
    ml: 'ഇന്റർനെറ്റ് ബന്ധത്തിൽ തടസ്സമുണ്ട്. പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കൂ.',
    en: 'Connection trouble. Please check your internet and try again.',
  },
  'language-not-supported': {
    ml: 'ഈ ബ്രൗസറിന് ഈ ഭാഷ കേൾക്കാനാവില്ല. എഴുതി പറയാം.',
    en: 'This browser cannot recognize this language. You can type instead.',
  },
  'recognition-error': {
    ml: 'ഇപ്പോൾ കേൾക്കാനായില്ല. വീണ്ടും തൊടൂ, അല്ലെങ്കിൽ എഴുതി പറയൂ.',
    en: 'I couldn’t hear you just now. Please tap again or type.',
  },
  'not-configured': {
    ml: 'Gemini കീ ചേർത്തിട്ടില്ല. സജ്ജീകരിക്കുന്ന ആളോട് API കീ ചേർക്കാൻ പറയൂ.',
    en: 'Gemini is not connected yet. Ask your helper to add the API key.',
  },
  'provider-configuration': {
    ml: 'Gemini കീ പരിശോധിക്കേണ്ടതുണ്ട്. സജ്ജീകരിക്കുന്ന ആളോട് ചോദിക്കൂ.',
    en: 'Gemini could not accept the API key. Ask your helper to check it.',
  },
  'model-unavailable': {
    ml: 'ഈ Gemini മോഡൽ ഇപ്പോൾ ലഭ്യമല്ല. സജ്ജീകരിക്കുന്ന ആളോട് പരിശോധിക്കാൻ പറയൂ.',
    en: 'This Gemini model is unavailable right now. Ask your helper to check.',
  },
  quota: {
    ml: 'Gemini-യുടെ സൗജന്യ പരിധി ഇപ്പോൾ കഴിഞ്ഞു. പിന്നീട് ശ്രമിക്കൂ.',
    en: 'Gemini’s free limit is reached for now. Please try again later.',
  },
  'rate-limit': {
    ml: 'ഒരു ചെറിയ ഇടവേള എടുക്കാം. ഒരു മിനിറ്റ് കഴിഞ്ഞ് ശ്രമിക്കൂ.',
    en: 'Let’s take a short pause. Please try again in a minute.',
  },
  timeout: {
    ml: 'മറുപടിക്ക് കുറച്ചു സമയമെടുക്കുന്നു. വീണ്ടും ശ്രമിക്കൂ.',
    en: 'The reply took too long. Please try again.',
  },
  'provider-unavailable': {
    ml: 'Gemini ഇപ്പോൾ ലഭ്യമല്ല. അല്പം കഴിഞ്ഞ് ശ്രമിക്കൂ.',
    en: 'Gemini is unavailable right now. Please try again soon.',
  },
  'empty-reply': {
    ml: 'ഇപ്പോൾ മറുപടി കിട്ടിയില്ല. വീണ്ടും ശ്രമിക്കൂ.',
    en: 'I couldn’t get a reply just now. Please try again.',
  },
  'blocked-reply': {
    ml: 'അതിന് മറുപടി കിട്ടിയില്ല. മറ്റൊരു കാര്യം സംസാരിക്കാം.',
    en: 'I couldn’t answer that. Let’s talk about something else.',
  },
  'invalid-request': {
    ml: 'ചെറിയ ഒരു സന്ദേശം അയയ്ക്കൂ.',
    en: 'Please send a shorter message.',
  },
  'too-long': {
    ml: 'സന്ദേശം കുറച്ചു നീളമുള്ളതാണ്. ചെറുതാക്കി പറയൂ.',
    en: 'That message is a bit long. Please try a shorter one.',
  },
  'missing-voice': {
    ml: 'ഈ ഉപകരണത്തിൽ ഈ ഭാഷയുടെ ശബ്ദമില്ല. മറുപടി ഇവിടെ വായിക്കാം.',
    en: 'This device has no voice for this language. You can read the reply here.',
  },
  'speech-unsupported': {
    ml: 'ഈ ബ്രൗസറിൽ വായിച്ചു കേൾപ്പിക്കാനാവില്ല. മറുപടി ഇവിടെ വായിക്കാം.',
    en: 'This browser cannot read aloud. The reply is shown here.',
  },
  'speech-error': {
    ml: 'ശബ്ദം കേൾപ്പിക്കാനായില്ല. “വായിച്ചു കേൾക്കാം” വീണ്ടും തൊടൂ.',
    en: 'Could not play audio. Tap “Read aloud” to try again.',
  },
  'server-error': {
    ml: 'ഒരു ചെറിയ തടസ്സമുണ്ടായി. അല്പം കഴിഞ്ഞ് ശ്രമിക്കൂ.',
    en: 'Something went wrong. Please try again in a moment.',
  },
};

const $ = id => document.getElementById(id);
const mic = $('mic-button');

let language = 'ml';
let phase = 'ready';
let history = [];
let currentReply = GREETINGS.ml.main;
let recognition = null;
let requestController = null;
let speechController = null;
let epoch = 0;

function updateDateHeader() {
  const now = new Date();
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  try {
    $('date-ml').textContent = new Intl.DateTimeFormat('ml-IN', options).format(now);
  } catch {
    $('date-ml').textContent = now.toDateString();
  }
  try {
    $('date-en').textContent = new Intl.DateTimeFormat('en-IN', options).format(now);
  } catch {
    $('date-en').textContent = now.toDateString();
  }
}

function showNotice(code) {
  const box = $('notice');
  if (!code) {
    box.classList.add('hidden');
    $('notice-ml').textContent = '';
    $('notice-en').textContent = '';
    return;
  }
  const entry = ERRORS[code] || ERRORS['server-error'];
  $('notice-ml').textContent = entry.ml;
  $('notice-en').textContent = entry.en;
  box.classList.remove('hidden');
}

function setPhase(next) {
  phase = next;
  const info = STATES[next];
  const busy = next === 'thinking' || next === 'listening';

  $('avatar-stage').dataset.state = next;
  $('status-ml').textContent = info.statusMl;
  $('status-en').textContent = info.statusEn;
  $('status-dot').className = `status-dot ${next}`;
  $('thinking-dots').classList.toggle('hidden', next !== 'thinking');

  $('mic-area').classList.toggle('listening', next === 'listening');
  $('mic-icon').classList.toggle('hidden', next === 'listening');
  $('stop-icon').classList.toggle('hidden', next !== 'listening');
  $('mic-label-ml').textContent = info.micMl;
  $('mic-label-en').textContent = info.micEn;

  mic.disabled = next === 'thinking';
  mic.setAttribute('aria-pressed', String(next === 'listening'));
  mic.setAttribute('aria-label', info.aria);

  $('replay-button').disabled = next !== 'ready' || !currentReply;
  $('stop-speaking').classList.toggle('hidden', next !== 'speaking');
  $('send-button').disabled = busy;
  $('message-input').disabled = busy;
  $('conversation-heading').setAttribute('aria-busy', String(next === 'thinking'));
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

function resetConversation() {
  cancelActivity();
  history = [];
  const greeting = GREETINGS[language];
  currentReply = greeting.main;
  $('reply-text').textContent = greeting.main;
  $('reply-sub').textContent = greeting.sub;
  $('reply-sub').classList.remove('hidden');
  $('user-text').textContent = '';
  $('you-block').classList.add('hidden');
  $('message-input').value = '';
  showNotice(null);
  setPhase('ready');
}

function switchLanguage(next) {
  if (next === language) return;
  language = next;
  document.documentElement.lang = language;
  $('lang-ml').setAttribute('aria-pressed', String(language === 'ml'));
  $('lang-en').setAttribute('aria-pressed', String(language === 'en'));
  resetConversation();
}

function showTyping() {
  $('type-form').classList.remove('hidden');
  $('type-toggle').setAttribute('aria-expanded', 'true');
  $('message-input').focus();
}

function playReply() {
  if (!currentReply || phase === 'listening' || phase === 'thinking') return;
  stopAudio();
  showNotice(null);
  const token = epoch;
  const controller = new AbortController();
  speechController = controller;
  setPhase('speaking');

  speak({
    text: currentReply,
    language,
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
      showNotice(code);
    },
  }).catch(() => {
    if (token !== epoch || controller.signal.aborted) return;
    setPhase('ready');
    showNotice('speech-error');
  });
}

async function sendMessage(raw) {
  const message = raw.trim();
  if (!message || message.length > 1200) {
    showNotice('invalid-request');
    return;
  }
  if (phase === 'thinking') return;

  recognition?.abort();
  recognition = null;
  stopAudio();
  showNotice(null);

  $('you-block').classList.remove('hidden');
  $('user-text').textContent = message;
  $('reply-text').textContent = language === 'ml' ? 'ഓർമ്മ ആലോചിക്കുകയാണ്…' : 'Ormma is thinking…';
  $('reply-sub').textContent = '';
  $('reply-sub').classList.add('hidden');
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
      body: JSON.stringify({ message, language, history }),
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
    playReply();
  } catch (error) {
    if (token !== epoch) return;
    currentReply = '';
    $('reply-text').textContent = '';
    $('message-input').value = message;
    setPhase('ready');
    const code = controller.signal.aborted ? 'timeout' : error instanceof TypeError ? 'network' : error.message;
    showNotice(code);
    showTyping();
  } finally {
    clearTimeout(timeout);
    if (requestController === controller) requestController = null;
  }
}

mic.addEventListener('click', () => {
  if (phase === 'thinking') return;
  if (phase === 'listening') {
    recognition?.stop();
    return;
  }
  stopAudio();
  if (!recognitionSupported()) {
    setPhase('ready');
    showNotice('unsupported');
    showTyping();
    return;
  }
  showNotice(null);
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
        if (!text) {
          setPhase('ready');
          showNotice('no-speech');
          return;
        }
        sendMessage(text);
      },
      onError: code => {
        if (token !== epoch) return;
        recognition = null;
        setPhase('ready');
        showNotice(code);
      },
    });
  } catch {
    setPhase('ready');
    showNotice('recognition-error');
  }
});

$('lang-ml').addEventListener('click', () => switchLanguage('ml'));
$('lang-en').addEventListener('click', () => switchLanguage('en'));
$('reset-button').addEventListener('click', resetConversation);
$('replay-button').addEventListener('click', playReply);
$('stop-speaking').addEventListener('click', () => {
  stopAudio();
  setPhase('ready');
});
$('type-toggle').addEventListener('click', () => {
  if (phase === 'listening') {
    epoch += 1;
    recognition?.abort();
    recognition = null;
    setPhase('ready');
  }
  if (phase === 'speaking') {
    stopAudio();
    setPhase('ready');
  }
  const open = $('type-form').classList.contains('hidden');
  $('type-form').classList.toggle('hidden', !open);
  $('type-toggle').setAttribute('aria-expanded', String(open));
  if (open && phase !== 'thinking') $('message-input').focus();
});
$('type-form').addEventListener('submit', event => {
  event.preventDefault();
  sendMessage($('message-input').value);
});
$('help-button').addEventListener('click', () => {
  const open = $('help-panel').classList.contains('hidden');
  $('help-panel').classList.toggle('hidden', !open);
  $('help-button').setAttribute('aria-expanded', String(open));
  if (open) $('help-panel').scrollIntoView({ behavior: 'auto', block: 'nearest' });
});
window.addEventListener('pagehide', cancelActivity);

updateDateHeader();
setInterval(updateDateHeader, 60000);
setPhase('ready');

fetch('/api/health')
  .then(response => response.json())
  .then(data => {
    if (!data.geminiConfigured && phase === 'ready') showNotice('not-configured');
  })
  .catch(() => {
    if (phase === 'ready') showNotice('network');
  });
