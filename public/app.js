import { listen, speak, recognitionSupported } from './speech.js';

const COPY = {
  en: {
    talkLink: 'Talk', aboutLink: 'About', languageLabel: 'Let’s talk in',
    eyebrow: 'A LITTLE COMPANY, ANYTIME', greeting: 'Hello.\nI’m here for you.',
    intro: 'We can talk about your day.\nOr anything on your mind.',
    tapToTalk: 'Tap to talk', micInstruction: 'One tap. Take your time.',
    typeInstead: 'Type instead', help: 'How it works', inputLabel: 'What would you like to say?',
    inputPlaceholder: 'Tell me about your day…', typeHint: 'Your words are welcome here.', send: 'Send message',
    conversationTitle: 'Our conversation', sessionLabel: 'JUST YOU & THUNA', you: 'YOU', thuna: 'THUNA',
    greetingReply: 'It’s lovely to have you here.\nHow are you feeling today?',
    readAgain: 'Read aloud', stopSpeaking: 'Stop speaking', newConversation: 'New conversation',
    gentleNote: 'No rush. No right or wrong answers.\nJust a little conversation.',
    sampleOnly: 'Sample conversations only · Nothing saved by Thuna',
    medicalNote: 'A companion, not medical advice or emergency care.',
    helpTitle: 'A simple way to talk',
    helpSteps: 'Choose your language. Tap the microphone and allow access when asked. Speak naturally; tap again to finish, or pause and Thuna will reply. You can also type.',
    helpBrowser: 'Voice recognition works best in a supported Chrome browser with internet access. Malayalam playback needs a Malayalam voice installed on the device. If it is missing, replies stay on screen.',
    helpPrivacy: 'Use sample conversations only. Your browser may send audio to its speech service. Your words and recent chat are sent to Gemini. Thuna itself does not save recordings or conversations; the free-tier provider may use submitted data to improve its products.',
    ready: 'Ready when you are', listening: 'Listening… take your time', thinking: 'Thuna is thinking…', speaking: 'Thuna is speaking…',
    listeningTitle: 'I’m listening', finishInstruction: 'Tap again when you’re done.', thinkingTitle: 'A little moment…', thinkingInstruction: 'I’m thinking about your words.',
    speakingTitle: 'I’m here with you', speakingInstruction: 'Tap to say something else.',
    startLabel: 'Start listening', finishLabel: 'Finish speaking and send', interruptLabel: 'Stop reply and start listening',
    errors: {
      unsupported: 'This browser cannot listen to speech. Open Thuna in a supported Chrome browser, or use “Type instead” below.',
      'not-allowed': 'Please allow microphone access in your browser’s site settings, then tap the microphone again. You can also type.',
      'service-not-allowed': 'Your browser’s speech service is unavailable. Please try a supported Chrome browser or type instead.',
      'audio-capture': 'I couldn’t find a microphone. Please connect one, or use “Type instead”.',
      'no-speech': 'I didn’t catch that. That’s okay. Tap the microphone and try again, or type your words.',
      network: 'The connection is having trouble. Please check your internet and try again.',
      'language-not-supported': 'This browser cannot recognize this language. Try a supported Chrome browser or type your words.',
      'recognition-error': 'I couldn’t hear you just now. Please tap again, or type your words.',
      'not-configured': 'Gemini is not connected yet. Ask the person setting up Thuna to add the protected API key.',
      'provider-configuration': 'Gemini could not accept the API key or request. Ask the person setting up Thuna to check the key and free-tier access.',
      'model-unavailable': 'This Gemini model is not available for this key. Ask the person setting up Thuna to check the free-tier model.',
      quota: 'Gemini’s free limit has been reached for now. Please try again later. No paid fallback is used.',
      'rate-limit': 'Let’s take a little pause. Please try again in a minute.',
      timeout: 'The reply is taking a little too long. Please try again.',
      'provider-unavailable': 'Gemini is not available just now. Please try again in a little while.',
      'empty-reply': 'I couldn’t get a reply just now. Please try again.',
      'blocked-reply': 'I couldn’t get a reply to that. We can try talking about something else.',
      'invalid-request': 'Please send a short message of up to 1,200 characters.',
      'too-long': 'That message is a little long. Please try a shorter one.',
      'missing-voice': 'This device has no voice for the selected language. You can read the reply here. A family member can help add a matching voice in the device’s speech settings.',
      'speech-unsupported': 'This browser cannot read aloud. The reply is here for you to read.',
      'speech-error': 'I couldn’t play the voice. The reply is still here. Please tap “Read aloud” to try again.',
      'server-error': 'Something went wrong. Please try again in a moment.',
    },
  },
  ml: {
    talkLink: 'സംസാരിക്കാം', aboutLink: 'തുണയെക്കുറിച്ച്', languageLabel: 'സംസാരിക്കാം',
    eyebrow: 'എപ്പോഴും ഒരു കൂട്ട്', greeting: 'നമസ്കാരം.\nഞാൻ കൂടെയുണ്ട്.',
    intro: 'ഇന്നത്തെ വിശേഷങ്ങൾ പറയാം.\nമനസ്സിലുള്ളതും പറയാം.',
    tapToTalk: 'സംസാരിക്കാൻ തൊടൂ', micInstruction: 'പതുക്കെ പറഞ്ഞാൽ മതി.',
    typeInstead: 'എഴുതി പറയാം', help: 'എങ്ങനെ ഉപയോഗിക്കാം', inputLabel: 'എന്താണ് പറയാൻ ആഗ്രഹിക്കുന്നത്?',
    inputPlaceholder: 'ഇന്നത്തെ വിശേഷങ്ങൾ പറയൂ…', typeHint: 'നിങ്ങളുടെ വാക്കുകൾ കേൾക്കാൻ ഞാനുണ്ട്.', send: 'അയയ്ക്കൂ',
    conversationTitle: 'നമ്മുടെ സംഭാഷണം', sessionLabel: 'നിങ്ങളും തുണയും', you: 'നിങ്ങൾ', thuna: 'തുണ',
    greetingReply: 'നിങ്ങൾ വന്നതിൽ സന്തോഷം.\nഇന്ന് എങ്ങനെയുണ്ട്?',
    readAgain: 'വായിച്ചു കേൾക്കാം', stopSpeaking: 'ശബ്ദം നിർത്തൂ', newConversation: 'പുതിയ സംഭാഷണം',
    gentleNote: 'ധൃതിയില്ല. ശരിയും തെറ്റുമില്ല.\nനമുക്ക് കുറച്ചു സംസാരിക്കാം.',
    sampleOnly: 'മാതൃകാ സംഭാഷണങ്ങൾ മാത്രം · തുണ സംഭാഷണം സൂക്ഷിക്കില്ല',
    medicalNote: 'ഒരു കൂട്ടുകാരൻ മാത്രം. ചികിത്സയ്ക്കോ അടിയന്തര സഹായത്തിനോ അല്ല.',
    helpTitle: 'എളുപ്പത്തിൽ സംസാരിക്കാം',
    helpSteps: 'ഭാഷ തിരഞ്ഞെടുക്കൂ. മൈക്ക് തൊട്ട് അനുമതി നൽകൂ. പതുക്കെ സംസാരിക്കൂ. തീരുമ്പോൾ വീണ്ടും തൊടാം. അല്ലെങ്കിൽ ഒന്നു നിർത്തുമ്പോൾ തുണ മറുപടി പറയും. എഴുതി പറയാനും കഴിയും.',
    helpBrowser: 'ഇന്റർനെറ്റും അനുയോജ്യമായ Chrome ബ്രൗസറും ഉപയോഗിക്കൂ. മലയാളം കേൾക്കാൻ ഉപകരണത്തിൽ മലയാള ശബ്ദം വേണം. അതില്ലെങ്കിൽ മറുപടി സ്ക്രീനിൽ വായിക്കാം.',
    helpPrivacy: 'മാതൃകാ സംഭാഷണങ്ങൾ മാത്രം ഉപയോഗിക്കൂ. ബ്രൗസർ ശബ്ദം അതിന്റെ സേവനത്തിലേക്ക് അയച്ചേക്കാം. നിങ്ങളുടെ വാക്കുകളും സമീപകാല സംഭാഷണവും Gemini-ലേക്ക് അയക്കും. തുണ ശബ്ദമോ സംഭാഷണമോ സൂക്ഷിക്കില്ല. സൗജന്യ സേവനദാതാവ് ഈ വിവരങ്ങൾ സേവനം മെച്ചപ്പെടുത്താൻ ഉപയോഗിച്ചേക്കാം.',
    ready: 'നിങ്ങൾ തയ്യാറാകുമ്പോൾ പറയാം', listening: 'കേൾക്കുന്നുണ്ട്… പതുക്കെ പറയൂ', thinking: 'തുണ ആലോചിക്കുകയാണ്…', speaking: 'തുണ സംസാരിക്കുകയാണ്…',
    listeningTitle: 'ഞാൻ കേൾക്കുന്നുണ്ട്', finishInstruction: 'തീരുമ്പോൾ വീണ്ടും തൊടൂ.', thinkingTitle: 'ഒരു നിമിഷം…', thinkingInstruction: 'നിങ്ങളുടെ വാക്കുകൾ ആലോചിക്കുകയാണ്.',
    speakingTitle: 'ഞാൻ കൂടെയുണ്ട്', speakingInstruction: 'വീണ്ടും പറയാൻ മൈക്ക് തൊടൂ.',
    startLabel: 'കേൾക്കാൻ തുടങ്ങൂ', finishLabel: 'സംസാരം തീർത്ത് അയയ്ക്കൂ', interruptLabel: 'മറുപടി നിർത്തി സംസാരിക്കൂ',
    errors: {
      unsupported: 'ഈ ബ്രൗസറിൽ ശബ്ദം കേൾക്കാനാവില്ല. അനുയോജ്യമായ Chrome ബ്രൗസർ ഉപയോഗിക്കൂ. അല്ലെങ്കിൽ താഴെ എഴുതി പറയാം.',
      'not-allowed': 'ബ്രൗസറിന്റെ സൈറ്റ് ക്രമീകരണത്തിൽ മൈക്കിന് അനുമതി നൽകൂ. പിന്നെ വീണ്ടും തൊടൂ. എഴുതി പറയാനും കഴിയും.',
      'service-not-allowed': 'ബ്രൗസറിന്റെ ശബ്ദ സേവനം ലഭ്യമല്ല. അനുയോജ്യമായ Chrome ബ്രൗസർ ഉപയോഗിക്കൂ, അല്ലെങ്കിൽ എഴുതി പറയൂ.',
      'audio-capture': 'മൈക്ക് കണ്ടെത്താനായില്ല. മൈക്ക് ബന്ധിപ്പിക്കൂ, അല്ലെങ്കിൽ എഴുതി പറയൂ.',
      'no-speech': 'നന്നായി കേൾക്കാനായില്ല. സാരമില്ല. വീണ്ടും തൊട്ട് പറയൂ. എഴുതി പറയാനും കഴിയും.',
      network: 'ഇന്റർനെറ്റ് ബന്ധത്തിൽ ബുദ്ധിമുട്ടുണ്ട്. ബന്ധം പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കൂ.',
      'language-not-supported': 'ഈ ബ്രൗസറിന് ഈ ഭാഷ കേൾക്കാനാവില്ല. അനുയോജ്യമായ Chrome ഉപയോഗിക്കൂ, അല്ലെങ്കിൽ എഴുതി പറയൂ.',
      'recognition-error': 'ഇപ്പോൾ കേൾക്കാനായില്ല. വീണ്ടും തൊടൂ, അല്ലെങ്കിൽ എഴുതി പറയൂ.',
      'not-configured': 'Gemini ബന്ധിപ്പിച്ചിട്ടില്ല. തുണ ഒരുക്കുന്ന ആളോട് സുരക്ഷിതമായി API കീ ചേർക്കാൻ പറയൂ.',
      'provider-configuration': 'Gemini-ന് ഈ കീ അല്ലെങ്കിൽ അഭ്യർത്ഥന സ്വീകരിക്കാനായില്ല. തുണ ഒരുക്കുന്ന ആളോട് കീയും സൗജന്യ സേവനവും പരിശോധിക്കാൻ പറയൂ.',
      'model-unavailable': 'ഈ കീയ്ക്ക് Gemini മോഡൽ ലഭ്യമല്ല. തുണ ഒരുക്കുന്ന ആളോട് സൗജന്യ മോഡൽ പരിശോധിക്കാൻ പറയൂ.',
      quota: 'Gemini-യുടെ സൗജന്യ പരിധി ഇപ്പോൾ കഴിഞ്ഞു. പിന്നീട് ശ്രമിക്കൂ. പണം വേണ്ട മറ്റൊരു സേവനം ഉപയോഗിക്കില്ല.',
      'rate-limit': 'ഒരു ചെറിയ ഇടവേള എടുക്കാം. ഒരു മിനിറ്റ് കഴിഞ്ഞ് ശ്രമിക്കൂ.',
      timeout: 'മറുപടിക്ക് കുറച്ചു സമയമെടുക്കുന്നു. വീണ്ടും ശ്രമിക്കൂ.',
      'provider-unavailable': 'Gemini ഇപ്പോൾ ലഭ്യമല്ല. കുറച്ചു കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കൂ.',
      'empty-reply': 'ഇപ്പോൾ മറുപടി കിട്ടിയില്ല. വീണ്ടും ശ്രമിക്കൂ.',
      'blocked-reply': 'അതിന് മറുപടി കിട്ടിയില്ല. മറ്റൊരു കാര്യം സംസാരിക്കാം.',
      'invalid-request': '1,200 അക്ഷരങ്ങളിൽ താഴെയുള്ള ചെറിയ സന്ദേശം അയയ്ക്കൂ.',
      'too-long': 'സന്ദേശം കുറച്ചു നീളമുള്ളതാണ്. ചെറുതാക്കി വീണ്ടും പറയൂ.',
      'missing-voice': 'ഈ ഉപകരണത്തിൽ തിരഞ്ഞെടുത്ത ഭാഷയുടെ ശബ്ദമില്ല. മറുപടി ഇവിടെ വായിക്കാം. ശബ്ദ ക്രമീകരണത്തിൽ ആ ഭാഷ ചേർക്കാൻ വീട്ടിലുള്ള ഒരാളുടെ സഹായം തേടാം.',
      'speech-unsupported': 'ഈ ബ്രൗസറിൽ വായിച്ചു കേൾപ്പിക്കാനാവില്ല. മറുപടി ഇവിടെ വായിക്കാം.',
      'speech-error': 'ശബ്ദം കേൾപ്പിക്കാനായില്ല. മറുപടി ഇവിടെ ഉണ്ട്. വായിച്ചു കേൾക്കാം എന്ന ബട്ടൺ വീണ്ടും തൊടൂ.',
      'server-error': 'ഒരു ചെറിയ ബുദ്ധിമുട്ടുണ്ടായി. അല്പം കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കൂ.',
    },
  },
};

const $ = id => document.getElementById(id);
const mic = $('mic-button');
let language = 'en';
let phase = 'ready';
let history = [];
let currentReply = COPY.en.greetingReply.replaceAll('\n', ' ');
let recognition = null;
let requestController = null;
let speechController = null;
let epoch = 0; // Invalidates stale callbacks after reset or language change.

function notice(code) {
  const element = $('notice');
  element.textContent = code ? (COPY[language].errors[code] || COPY[language].errors['server-error']) : '';
  element.classList.toggle('hidden', !code);
}

function setPhase(next) {
  phase = next;
  const copy = COPY[language];
  const busy = next === 'thinking' || next === 'listening';
  $('status-text').textContent = copy[next];
  $('status-dot').classList.toggle('busy', next !== 'ready');
  $('mic-area').classList.toggle('listening', next === 'listening');
  $('companion-avatar')?.setAttribute('data-phase', next);
  $('mic-icon').classList.toggle('hidden', next === 'listening');
  $('stop-icon').classList.toggle('hidden', next !== 'listening');
  $('mic-title').textContent = next === 'ready' ? copy.tapToTalk : copy[`${next}Title`];
  $('mic-instruction').textContent = next === 'ready' ? copy.micInstruction
    : next === 'listening' ? copy.finishInstruction : copy[`${next}Instruction`];
  mic.disabled = next === 'thinking';
  mic.setAttribute('aria-pressed', String(next === 'listening'));
  mic.setAttribute('aria-label', next === 'listening' ? copy.finishLabel : next === 'speaking' ? copy.interruptLabel : copy.startLabel);
  $('replay-button').disabled = next !== 'ready' || !currentReply;
  $('stop-speaking').classList.toggle('hidden', next !== 'speaking');
  $('send-button').disabled = busy;
  $('message-input').disabled = busy;
  $('thinking-indicator').classList.toggle('hidden', next !== 'thinking');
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
  currentReply = COPY[language].greetingReply.replaceAll('\n', ' ');
  $('reply-text').textContent = COPY[language].greetingReply;
  $('user-text').textContent = '';
  $('you-block').classList.add('hidden');
  $('message-input').value = '';
  notice(null);
  setPhase('ready');
}

function switchLanguage(next) {
  if (next === language) return;
  language = next;
  document.documentElement.lang = language;
  const copy = COPY[language];
  document.querySelectorAll('[data-copy]').forEach(element => {
    element.textContent = copy[element.dataset.copy] || '';
  });
  $('message-input').placeholder = copy.inputPlaceholder;
  $('lang-en').setAttribute('aria-pressed', String(language === 'en'));
  $('lang-ml').setAttribute('aria-pressed', String(language === 'ml'));
  $('help-panel').setAttribute('aria-label', copy.helpTitle);
  document.title = language === 'ml' ? 'തുണ — എന്നും കൂടെ' : 'Thuna — Always by your side';
  try { sessionStorage.setItem('thuna-lang', language); } catch {}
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
  notice(null);
  const token = epoch;
  const controller = new AbortController();
  speechController = controller;
  setPhase('speaking');
  speak({
    text: currentReply, language, signal: controller.signal,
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

async function sendMessage(raw) {
  const message = raw.trim();
  if (!message || message.length > 1200) { notice('invalid-request'); return; }
  if (phase === 'thinking') return;
  recognition?.abort();
  recognition = null;
  stopAudio();
  notice(null);
  $('you-block').classList.remove('hidden');
  $('user-text').textContent = message;
  $('reply-text').textContent = COPY[language].thinking;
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
    $('reply-text').textContent = data.reply; // Never render provider text as HTML.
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
    notice(code);
    showTyping(); // Preserve the words so the user can resend without repeating.
  } finally {
    clearTimeout(timeout);
    if (requestController === controller) requestController = null;
  }
}

mic.addEventListener('click', () => {
  if (phase === 'thinking') return;
  if (phase === 'listening') { recognition?.stop(); return; }
  stopAudio();
  if (!recognitionSupported()) {
    setPhase('ready'); notice('unsupported'); showTyping(); return;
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
    setPhase('ready'); notice('recognition-error');
  }
});

$('lang-en').addEventListener('click', () => switchLanguage('en'));
$('lang-ml').addEventListener('click', () => switchLanguage('ml'));
$('reset-button').addEventListener('click', resetConversation);
$('replay-button').addEventListener('click', playReply);
$('stop-speaking').addEventListener('click', () => { stopAudio(); setPhase('ready'); });
$('type-toggle').addEventListener('click', () => {
  if (phase === 'listening') { epoch += 1; recognition?.abort(); recognition = null; setPhase('ready'); }
  if (phase === 'speaking') { stopAudio(); setPhase('ready'); }
  const open = $('type-form').classList.contains('hidden');
  $('type-form').classList.toggle('hidden', !open);
  $('type-toggle').setAttribute('aria-expanded', String(open));
  if (open && phase !== 'thinking') $('message-input').focus();
});
$('type-form').addEventListener('submit', event => { event.preventDefault(); sendMessage($('message-input').value); });
$('help-button').addEventListener('click', () => {
  const open = $('help-panel').classList.contains('hidden');
  $('help-panel').classList.toggle('hidden', !open);
  $('help-button').setAttribute('aria-expanded', String(open));
  if (open) $('help-panel').scrollIntoView({ behavior: 'auto', block: 'nearest' });
});
window.addEventListener('pagehide', cancelActivity);

try {
  if (sessionStorage.getItem('thuna-lang') === 'ml') switchLanguage('ml');
} catch {}
setPhase('ready');
fetch('/api/health').then(response => response.json()).then(data => {
  if (!data.geminiConfigured && phase === 'ready') notice('not-configured');
}).catch(() => { if (phase === 'ready') notice('network'); });
