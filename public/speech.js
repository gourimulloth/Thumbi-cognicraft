export function recognitionSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function chooseVoice(voices, language) {
  const requested = language === 'ml' ? 'ml-IN' : 'en-IN';
  const normalized = value => value.toLowerCase().replaceAll('_', '-');
  return voices.find(voice => normalized(voice.lang) === normalized(requested))
    || voices.find(voice => normalized(voice.lang).split('-')[0] === language)
    || null; // Never read Malayalam with an English voice.
}

export function transcriptFromResults(results, finalOnly = false) {
  return Array.from(results)
    .filter(result => !finalOnly || result.isFinal)
    .map(result => result[0]?.transcript || '')
    .join(' ').trim();
}

export function listen({ language, onPartial, onComplete, onError }) {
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

  const cleanup = () => {
    clearTimeout(timer);
    recognition.onresult = null;
    recognition.onend = null;
    recognition.onerror = null;
  };
  const fail = code => {
    if (finished) return;
    finished = true;
    cleanup();
    try { recognition.abort(); } catch { /* Already stopped. */ }
    onError(code);
  };
  recognition.onresult = event => {
    finalText = transcriptFromResults(event.results, true);
    latestText = transcriptFromResults(event.results);
    onPartial(latestText);
  };
  recognition.onerror = event => fail(event.error || 'recognition-error');
  recognition.onend = () => {
    if (finished) return;
    finished = true;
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
      cleanup();
      try { recognition.abort(); } catch { /* Already stopped. */ }
    },
  };
}

async function availableVoices(synth, signal) {
  const voices = synth.getVoices();
  if (voices.length || signal.aborted) return voices;
  return new Promise(resolve => {
    let timer;
    const finish = () => {
      clearTimeout(timer);
      synth.removeEventListener('voiceschanged', finish);
      signal.removeEventListener('abort', finish);
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', finish);
    signal.addEventListener('abort', finish, { once: true });
    timer = setTimeout(finish, 1500);
  });
}

export async function speak({ text, language, signal, onFinish, onError }) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    onError('speech-unsupported'); return;
  }
  const synth = window.speechSynthesis;
  const voices = await availableVoices(synth, signal);
  if (signal.aborted) return;
  const voice = chooseVoice(voices, language);
  if (!voice) { onError('missing-voice'); return; }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = language === 'ml' ? 'ml-IN' : 'en-IN';
  utterance.rate = 0.85;
  utterance.pitch = 1;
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
