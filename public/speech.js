export const DEFAULT_PITCH = 1.1;
export const DEFAULT_RATE = 0.9;

const FEMALE_HINT = /\b(female|woman|sobhana|neerja|heera|veena|priya|kavya|lekha|swara|aditi|kajal|ananya|zira|aria|jenny|sonia|samantha|ava|susan|natasha|libby|clara|emma|olivia|victoria|karen|moira|tessa|fiona)\b/i;
const MALE_HINT = /\b(male|man|midhun|prabhat|ravi|rishi|madhur|david|mark|george|daniel|ryan|guy|christopher|alex|thomas|james)\b/i;

export function recognitionSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isLikelyFemaleVoice(voice) {
  return Boolean(voice?.name && FEMALE_HINT.test(voice.name));
}

export function isLikelyMaleVoice(voice) {
  return Boolean(voice?.name && MALE_HINT.test(voice.name) && !FEMALE_HINT.test(voice.name));
}

export function chooseVoice(voices, language, preferredVoiceURI = '') {
  if (preferredVoiceURI) {
    const chosen = voices.find(voice => voice.voiceURI === preferredVoiceURI || voice.name === preferredVoiceURI);
    if (chosen) return chosen;
  }
  const requested = language === 'ml' ? 'ml-IN' : 'en-IN';
  const normalized = value => (value || '').toLowerCase().replaceAll('_', '-');
  const exact = voices.filter(voice => normalized(voice.lang) === normalized(requested));
  const byPrefix = voices.filter(voice => normalized(voice.lang).split('-')[0] === language);

  const pickBest = pool =>
    pool.find(isLikelyFemaleVoice)
    || pool.find(voice => !isLikelyMaleVoice(voice))
    || pool[0]
    || null;

  return pickBest(exact) || pickBest(byPrefix) || null; // Never read Malayalam with an English voice automatically.
}

export function clampPitch(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_PITCH;
  return Math.min(2, Math.max(0.5, Math.round(num * 10) / 10));
}

export function transcriptFromResults(results, finalOnly = false) {
  return Array.from(results)
    .filter(result => !finalOnly || result.isFinal)
    .map(result => result[0]?.transcript || '')
    .join(' ').trim();
}

export function listen({ language, onPartial, onComplete, onError, onActivity = () => {}, clock = () => performance.now() }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) throw new Error('unsupported');
  const recognition = new Recognition();
  recognition.lang = language === 'ml' ? 'ml-IN' : 'en-IN';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  let finalText = '';
  let latestText = '';
  let finished = false;
  let timer;
  let speechStarted = null;
  let speechMilliseconds = 0;
  let timingKnown = false;
  let activityReported = false;
  const finishSegment = () => {
    if (speechStarted === null) return;
    speechMilliseconds += Math.max(0, clock() - speechStarted);
    speechStarted = null;
  };
  const reportActivity = () => {
    if (activityReported) return;
    activityReported = true;
    finishSegment();
    onActivity(timingKnown ? Math.min(35, Math.round(speechMilliseconds / 100) / 10) : null);
  };

  const cleanup = () => {
    clearTimeout(timer);
    recognition.onresult = null;
    recognition.onend = null;
    recognition.onerror = null;
    recognition.onspeechstart = null;
    recognition.onspeechend = null;
  };
  const fail = code => {
    if (finished) return;
    finished = true;
    reportActivity();
    cleanup();
    try { recognition.abort(); } catch { /* Already stopped. */ }
    onError(code);
  };
  recognition.onspeechstart = () => {
    timingKnown = true;
    if (speechStarted === null) speechStarted = clock();
  };
  recognition.onspeechend = finishSegment;
  recognition.onresult = event => {
    finalText = transcriptFromResults(event.results, true);
    latestText = transcriptFromResults(event.results);
    onPartial(latestText);
  };
  recognition.onerror = event => fail(event.error || 'recognition-error');
  recognition.onend = () => {
    if (finished) return;
    finished = true;
    reportActivity();
    cleanup();
    onComplete(finalText || latestText);
  };
  timer = setTimeout(() => fail('no-speech'), 35000);
  try { recognition.start(); }
  catch (error) { fail(error.name === 'NotAllowedError' ? 'not-allowed' : 'recognition-error'); }

  return {
    stop() {
      if (finished) return;
      clearTimeout(timer);
      timer = setTimeout(() => fail('no-speech'), 6000);
      try { recognition.stop(); } catch { fail('recognition-error'); }
    },
    abort() {
      finished = true;
      reportActivity();
      cleanup();
      try { recognition.abort(); } catch { /* Already stopped. */ }
    },
  };
}

async function availableVoices(synth, signal) {
  const voices = synth.getVoices();
  if (voices.length || signal?.aborted) return voices;
  return new Promise(resolve => {
    let timer;
    const finish = () => {
      clearTimeout(timer);
      synth.removeEventListener('voiceschanged', finish);
      signal?.removeEventListener('abort', finish);
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', finish);
    signal?.addEventListener('abort', finish, { once: true });
    timer = setTimeout(finish, 1500);
  });
}

export async function listVoices() {
  if (!('speechSynthesis' in window)) return [];
  const voices = await availableVoices(window.speechSynthesis);
  return [...voices].sort((a, b) => {
    const score = v => {
      const lang = (v.lang || '').toLowerCase();
      if (lang.startsWith('ml')) return isLikelyFemaleVoice(v) ? 0 : 1;
      if (lang === 'en-in') return isLikelyFemaleVoice(v) ? 2 : 3;
      if (lang.startsWith('en')) return isLikelyFemaleVoice(v) ? 4 : 5;
      return 6;
    };
    return score(a) - score(b) || a.name.localeCompare(b.name);
  });
}

export async function speak({
  text,
  language,
  voiceURI = '',
  pitch = DEFAULT_PITCH,
  rate = DEFAULT_RATE,
  signal,
  onFinish,
  onError,
}) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    onError('speech-unsupported'); return;
  }
  const synth = window.speechSynthesis;
  const voices = await availableVoices(synth, signal);
  if (signal.aborted) return;
  const voice = chooseVoice(voices, language, voiceURI);
  if (!voice) { onError('missing-voice'); return; }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang || (language === 'ml' ? 'ml-IN' : 'en-IN');
  utterance.rate = rate;
  utterance.pitch = clampPitch(pitch);
  utterance.volume = 1;
  let finished = false;
  let startTimer;
  let endTimer;
  const cleanup = () => {
    clearTimeout(startTimer);
    clearTimeout(endTimer);
    signal.removeEventListener('abort', cancel);
    utterance.onstart = null;
    utterance.onend = null;
    utterance.onerror = null;
  };
  const cancel = () => {
    finished = true;
    cleanup();
    synth.cancel();
  };
  const fail = code => {
    if (finished || signal.aborted) return;
    finished = true;
    cleanup();
    synth.cancel();
    onError(code);
  };
  utterance.onstart = () => {
    clearTimeout(startTimer);
    endTimer = setTimeout(() => fail('speech-error'), 90000);
  };
  utterance.onend = () => {
    if (finished || signal.aborted) return;
    finished = true;
    cleanup();
    onFinish();
  };
  utterance.onerror = () => fail('speech-error');
  signal.addEventListener('abort', cancel, { once: true });
  startTimer = setTimeout(() => fail('speech-error'), 5000);
  try { synth.cancel(); synth.speak(utterance); }
  catch { fail('speech-error'); }
}
