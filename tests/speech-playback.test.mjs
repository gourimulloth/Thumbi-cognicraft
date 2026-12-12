import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chooseVoice,
  listVoices,
  SENTENCE_PAUSE_MS,
  speak,
  splitSentences,
} from '../public/speech.js';

test('automatic choice prefers Google, Natural, or Online within the selected language', () => {
  const englishSystem = { lang: 'en-IN', name: 'Microsoft Heera', voiceURI: 'system-en' };
  const englishGoogle = { lang: 'en-IN', name: 'Google English', voiceURI: 'google-en' };
  const mlSystem = { lang: 'ml-IN', name: 'Microsoft Sobhana', voiceURI: 'system-ml' };
  const mlNatural = { lang: 'ml-IN', name: 'Malayalam Natural Voice', voiceURI: 'natural-ml' };
  const mlOnline = { lang: 'ml-IN', name: 'Malayalam Online Voice', voiceURI: 'online-ml' };

  assert.equal(chooseVoice([englishSystem, englishGoogle], 'en'), englishGoogle);
  assert.equal(chooseVoice([mlSystem, mlNatural], 'ml'), mlNatural);
  assert.equal(chooseVoice([mlSystem, mlOnline], 'ml'), mlOnline);
  assert.equal(chooseVoice([mlOnline, englishGoogle], 'ml', 'google-en'), mlOnline);
  assert.equal(chooseVoice([englishGoogle], 'ml'), null);
});

test('voice menu ranks preferred provider labels ahead of system voices within a language', async () => {
  const voices = [
    { lang: 'en-IN', name: 'Microsoft Heera', voiceURI: 'heera' },
    { lang: 'en-IN', name: 'Google English', voiceURI: 'google-en' },
    { lang: 'ml-IN', name: 'Microsoft Sobhana', voiceURI: 'sobhana' },
    { lang: 'ml-IN', name: 'Online Malayalam', voiceURI: 'online-ml' },
  ];
  const previous = globalThis.window;
  globalThis.window = { speechSynthesis: { getVoices: () => voices } };
  try {
    assert.deepEqual((await listVoices()).map(voice => voice.voiceURI), ['online-ml', 'sobhana', 'google-en', 'heera']);
  } finally {
    globalThis.window = previous;
  }
});

test('sentence splitter retains punctuation and supports Malayalam sentence endings', () => {
  assert.deepEqual(splitSentences('Hello. How are you? Fine!'), ['Hello.', 'How are you?', 'Fine!']);
  assert.deepEqual(splitSentences('സുഖമാണോ? സുഖമാണ്।'), ['സുഖമാണോ?', 'സുഖമാണ്।']);
  assert.deepEqual(splitSentences('Wait… “Hello.” Then go.'), ['Wait…', '“Hello.”', 'Then go.']);
  assert.deepEqual(splitSentences('3.14 is pi. Still here'), ['3.14 is pi.', 'Still here']);
  assert.deepEqual(splitSentences(''), []);
});

test('speech queues sentences with a short pause and applies the requested defaults', async () => {
  const previousWindow = globalThis.window;
  const previousUtterance = globalThis.SpeechSynthesisUtterance;
  const spoken = [];
  const voice = { lang: 'en-IN', name: 'Google English', voiceURI: 'google-en' };
  const synth = { getVoices: () => [voice], cancel() {}, speak: utterance => spoken.push(utterance) };
  class Utterance { constructor(text) { this.text = text; } }
  globalThis.SpeechSynthesisUtterance = Utterance;
  globalThis.window = { SpeechSynthesisUtterance: Utterance, speechSynthesis: synth };

  try {
    let finished = 0;
    let error;
    await speak({
      text: 'First sentence. Second sentence.', language: 'en', signal: new AbortController().signal,
      onFinish: () => { finished += 1; }, onError: code => { error = code; },
    });
    assert.deepEqual(spoken.map(item => item.text), ['First sentence.']);
    assert.equal(spoken[0].pitch, 1.0);
    assert.equal(spoken[0].rate, 0.85);
    spoken[0].onstart();
    spoken[0].onend();
    assert.equal(spoken.length, 1);
    await new Promise(resolve => setTimeout(resolve, SENTENCE_PAUSE_MS + 30));
    assert.equal(spoken.length, 2);
    spoken[1].onstart();
    spoken[1].onend();
    assert.equal(finished, 1);
    assert.equal(error, undefined);
  } finally {
    globalThis.window = previousWindow;
    globalThis.SpeechSynthesisUtterance = previousUtterance;
  }
});

test('aborting during the pause cancels the next sentence without finishing or reporting an error', async () => {
  const previousWindow = globalThis.window;
  const previousUtterance = globalThis.SpeechSynthesisUtterance;
  const spoken = [];
  let cancelCount = 0;
  const voice = { lang: 'ml-IN', name: 'Google Malayalam', voiceURI: 'google-ml' };
  const synth = { getVoices: () => [voice], cancel: () => { cancelCount += 1; }, speak: utterance => spoken.push(utterance) };
  class Utterance { constructor(text) { this.text = text; } }
  globalThis.SpeechSynthesisUtterance = Utterance;
  globalThis.window = { SpeechSynthesisUtterance: Utterance, speechSynthesis: synth };

  try {
    const controller = new AbortController();
    let finished = 0;
    let errored = false;
    await speak({
      text: 'ആദ്യ വാക്യം. രണ്ടാം വാക്യം.', language: 'ml', signal: controller.signal,
      onFinish: () => { finished += 1; }, onError: () => { errored = true; },
    });
    spoken[0].onstart();
    spoken[0].onend();
    controller.abort();
    await new Promise(resolve => setTimeout(resolve, SENTENCE_PAUSE_MS + 30));
    assert.equal(spoken.length, 1);
    assert.ok(cancelCount >= 2);
    assert.equal(finished, 0);
    assert.equal(errored, false);
  } finally {
    globalThis.window = previousWindow;
    globalThis.SpeechSynthesisUtterance = previousUtterance;
  }
});

test('sentence playback preserves synthesis error reporting', async () => {
  const previousWindow = globalThis.window;
  const previousUtterance = globalThis.SpeechSynthesisUtterance;
  let utterance;
  const voice = { lang: 'en-IN', name: 'Google English', voiceURI: 'google-en' };
  const synth = { getVoices: () => [voice], cancel() {}, speak: value => { utterance = value; } };
  class Utterance { constructor(text) { this.text = text; } }
  globalThis.SpeechSynthesisUtterance = Utterance;
  globalThis.window = { SpeechSynthesisUtterance: Utterance, speechSynthesis: synth };

  try {
    let error;
    await speak({
      text: 'One sentence.', language: 'en', signal: new AbortController().signal,
      onFinish: () => assert.fail('must not finish after an error'), onError: code => { error = code; },
    });
    utterance.onerror();
    assert.equal(error, 'speech-error');
  } finally {
    globalThis.window = previousWindow;
    globalThis.SpeechSynthesisUtterance = previousUtterance;
  }
});
