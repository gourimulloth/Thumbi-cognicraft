export const DEFAULT_PITCH = 1.0;
export const DEFAULT_RATE = 0.85;

const FEMALE_HINT = /\b(female|woman|sobhana|neerja|heera|veena|priya|kavya|lekha|swara|aditi|kajal|ananya|zira|aria|jenny|sonia|samantha|ava|susan|natasha|libby|clara|emma|olivia|victoria|karen|moira|tessa|fiona)\b/i;
const MALE_HINT = /\b(male|man|midhun|prabhat|ravi|rishi|madhur|david|mark|george|daniel|ryan|guy|christopher|alex|thomas|james)\b/i;
const PREFERRED_PROVIDER_HINT = /\b(google|natural|online)\b/i;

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
    const chosen = voices.find(voice => (voice.voiceURI === preferredVoiceURI || voice.name === preferredVoiceURI)
      && (voice.lang || '').toLowerCase().replaceAll('_', '-').split('-')[0] === language);
    if (chosen) return chosen;
  }
  const requested = language === 'ml' ? 'ml-IN' : 'en-IN';
  const normalized = value => (value || '').toLowerCase().replaceAll('_', '-');
  const exact = voices.filter(voice => normalized(voice.lang) === normalized(requested));
  const byPrefix = voices.filter(voice => normalized(voice.lang).split('-')[0] === language);

  const pickBest = pool => {
    const preferredProviders = pool.filter(voice => PREFERRED_PROVIDER_HINT.test(voice.name || ''));
    const candidates = preferredProviders.length ? preferredProviders : pool;
    return candidates.find(isLikelyFemaleVoice)
      || candidates.find(voice => !isLikelyMaleVoice(voice))
      || candidates[0]
      || null;
  };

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

// Browser engines may end a session early; Malayalam keeps the same listening
// turn alive until eight seconds of silence, an explicit stop, or the hard cap.
function listenMalayalam({ onPartial, onComplete, onError, onActivity, clock }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) throw new Error('unsupported');
  const recognition = new Recognition();
  recognition.lang = 'ml-IN';
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  let finished = false;
  let stopping = false;
  let running = false;
  let savedText = '';
  let sessionText = '';
  let silenceTimer;
  let restartTimer;
  let stopTimer;
  let restartCount = 0;
  let speechStarted = null;
  let speechMilliseconds = 0;
  let timingKnown = false;
  const finishSegment = () => {
    if (speechStarted === null) return;
    speechMilliseconds += Math.max(0, clock() - speechStarted);
    speechStarted = null;
  };
  const text = () => [savedText, sessionText].filter(Boolean).join(' ').trim();
  const cleanup = () => {
    for (const timer of [silenceTimer, restartTimer, stopTimer, hardTimer]) clearTimeout(timer);
    recognition.onresult = recognition.onend = recognition.onerror = null;
    recognition.onspeechstart = recognition.onspeechend = null;
  };
  const end = (error, cancelled = false) => {
    if (finished) return;
    finished = true;
    const answer = text();
    finishSegment();
    cleanup();
    try { recognition.abort(); } catch { /* Already stopped. */ }
    onActivity(timingKnown ? Math.min(35, Math.round(speechMilliseconds / 100) / 10) : null);
    savedText = sessionText = '';
    if (cancelled) return;
    if (error || !answer) onError(error || 'no-speech');
    else onComplete(answer);
  };
  const armSilence = () => {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => stop(), 8000);
  };
  const startSession = () => {
    if (finished || stopping) return;
    try { running = true; recognition.start(); }
    catch (error) { end(error.name === 'NotAllowedError' ? 'not-allowed' : 'recognition-error'); }
  };
  const stop = () => {
    if (finished || stopping) return;
    stopping = true;
    clearTimeout(silenceTimer);
    clearTimeout(restartTimer);
    if (!running) { end(); return; }
    stopTimer = setTimeout(() => end(), 1500);
    try { recognition.stop(); } catch { end('recognition-error'); }
  };
  recognition.onspeechstart = () => {
    timingKnown = true;
    clearTimeout(silenceTimer);
    if (speechStarted === null) speechStarted = clock();
  };
  recognition.onspeechend = () => { finishSegment(); if (!stopping) armSilence(); };
  recognition.onresult = event => {
    sessionText = transcriptFromResults(event.results);
    onPartial(text());
    if (!stopping) armSilence();
  };
  recognition.onerror = event => {
    // Some engines report no-speech before their native onend; keep the app's
    // silence timer rather than shortening the elderly person's turn.
    if (event.error !== 'no-speech') end(event.error || 'recognition-error');
  };
  recognition.onend = () => {
    if (finished) return;
    running = false;
    const wasSpeaking = speechStarted !== null;
    finishSegment();
    savedText = text();
    sessionText = '';
    if (stopping) { end(); return; }
    if (wasSpeaking) armSilence();
    if (restartCount >= 3) {
      if (!savedText) end('recognition-error');
      return; // A heard answer still gets its full silence window.
    }
    restartCount += 1;
    restartTimer = setTimeout(startSession, 250);
  };
  const hardTimer = setTimeout(() => end(), 35000);
  armSilence();
  startSession();
  return { stop, abort: () => end(null, true) };
}

export function listen({ language, onPartial, onComplete, onError, onActivity = () => {}, clock = () => performance.now() }) {
  if (language === 'ml') return listenMalayalam({ onPartial, onComplete, onError, onActivity, clock });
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
      const languagePriority = lang === 'ml-in' ? 0 : lang.startsWith('ml') ? 10
        : lang === 'en-in' ? 20 : lang.startsWith('en') ? 30 : 40;
      const providerPriority = PREFERRED_PROVIDER_HINT.test(v.name || '') ? 0 : 4;
      const voicePriority = isLikelyFemaleVoice(v) ? 0 : isLikelyMaleVoice(v) ? 2 : 1;
      return languagePriority + providerPriority + voicePriority;
    };
    return score(a) - score(b) || a.name.localeCompare(b.name);
  });
}

export const SENTENCE_PAUSE_MS = 280;

const SENTENCE_TERMINATORS = new Set(['.', '!', '?', '।', '…']);
const CLOSING_QUOTES = new Set(['"', "'", '”', '’', ')', ']', '}']);

export function splitSentences(text) {
  const source = String(text ?? '').trim();
  if (!source) return [];
  const sentences = [];
  let start = 0;

  for (let index = 0; index < source.length; index += 1) {
    if (!SENTENCE_TERMINATORS.has(source[index])) continue;
    if (source[index] === '.' && /\d/.test(source[index - 1] || '') && /\d/.test(source[index + 1] || '')) continue;

    let end = index + 1;
    while (SENTENCE_TERMINATORS.has(source[end])) end += 1;
    while (CLOSING_QUOTES.has(source[end])) end += 1;
    if (end < source.length && !/\s/u.test(source[end])) continue;

    const sentence = source.slice(start, end).trim();
    if (sentence) sentences.push(sentence);
    while (end < source.length && /\s/u.test(source[end])) end += 1;
    start = end;
    index = end - 1;
  }

  const remainder = source.slice(start).trim();
  if (remainder) sentences.push(remainder);
  return sentences;
}

export async function speak({
  text,
  language,
  voiceURI = '',
  pitch = DEFAULT_PITCH,
  rate = DEFAULT_RATE,
  volume = 1,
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
  const sentences = splitSentences(text);
  if (!sentences.length) { onFinish?.(); return; }
  let finished = false;
  let utterance = null;
  let sentenceIndex = 0;
  let startTimer;
  let endTimer;
  let pauseTimer;
  const cleanup = () => {
    clearTimeout(startTimer);
    clearTimeout(endTimer);
    clearTimeout(pauseTimer);
    signal.removeEventListener('abort', cancel);
    if (utterance) {
      utterance.onstart = null;
      utterance.onend = null;
      utterance.onerror = null;
    }
  };
  const cancel = () => {
    if (finished) return;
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

  const finish = () => {
    if (finished || signal.aborted) return;
    finished = true;
    cleanup();
    onFinish?.();
  };

  const speakNext = () => {
    if (finished || signal.aborted) return;
    if (sentenceIndex >= sentences.length) { finish(); return; }
    utterance = new SpeechSynthesisUtterance(sentences[sentenceIndex]);
    sentenceIndex += 1;
    utterance.voice = voice;
    utterance.lang = voice.lang || (language === 'ml' ? 'ml-IN' : 'en-IN');
    utterance.rate = rate;
    utterance.pitch = clampPitch(pitch);
    utterance.volume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 1;
    const currentUtterance = utterance;
    currentUtterance.onstart = () => {
      clearTimeout(startTimer);
      endTimer = setTimeout(() => fail('speech-error'), 90000);
    };
    currentUtterance.onend = () => {
      if (finished || signal.aborted) return;
      clearTimeout(startTimer);
      clearTimeout(endTimer);
      currentUtterance.onstart = null;
      currentUtterance.onend = null;
      currentUtterance.onerror = null;
      if (sentenceIndex < sentences.length) pauseTimer = setTimeout(speakNext, SENTENCE_PAUSE_MS);
      else finish();
    };
    currentUtterance.onerror = () => fail('speech-error');
    startTimer = setTimeout(() => fail('speech-error'), 5000);
    try { synth.speak(currentUtterance); }
    catch { fail('speech-error'); }
  };

  signal.addEventListener('abort', cancel, { once: true });
  try { synth.cancel(); speakNext(); }
  catch { fail('speech-error'); }
}
