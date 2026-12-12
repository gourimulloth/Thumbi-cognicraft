import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseVoice, transcriptFromResults, listen } from '../public/speech.js';

function result(text, isFinal) {
  const entry = [{ transcript: text }];
  entry.isFinal = isFinal;
  return entry;
}

test('voice selection prefers the exact locale and never substitutes English for Malayalam', () => {
  const englishUS = { lang: 'en-US', name: 'US' };
  const englishIndia = { lang: 'en-IN', name: 'India' };
  const malayalam = { lang: 'ml-IN', name: 'Malayalam' };
  assert.equal(chooseVoice([englishUS, englishIndia, malayalam], 'en'), englishIndia);
  assert.equal(chooseVoice([englishUS, malayalam], 'ml'), malayalam);
  assert.equal(chooseVoice([englishUS], 'ml'), null);
  assert.equal(chooseVoice([], 'en'), null);
});

test('interim speech is shown but only final speech is sent', () => {
  const results = [result('I had tea.', true), result('It was', false)];
  assert.equal(transcriptFromResults(results), 'I had tea. It was');
  assert.equal(transcriptFromResults(results, true), 'I had tea.');
});

test('real recognition wrapper uses ml-IN, emits one final utterance and aborts cleanly', () => {
  let native;
  let completed = [];
  let partial = [];
  class Recognition {
    constructor() { native = this; }
    start() { this.started = true; }
    stop() { this.stopped = true; this.onend?.(); }
    abort() { this.aborted = true; }
  }
  const previous = globalThis.window;
  globalThis.window = { SpeechRecognition: Recognition };
  try {
    const control = listen({ language: 'ml', onPartial: text => partial.push(text), onComplete: text => completed.push(text), onError: code => assert.fail(code) });
    assert.equal(native.lang, 'ml-IN');
    assert.equal(native.continuous, false);
    assert.equal(native.started, true);
    native.onresult({ results: [result('ചായ കുടിച്ചു', true)] });
    control.stop();
    assert.deepEqual(partial, ['ചായ കുടിച്ചു']);
    assert.deepEqual(completed, ['ചായ കുടിച്ചു']);
    control.abort();
    assert.equal(native.onresult, null);
    assert.equal(native.onend, null);
    assert.equal(native.aborted, true);
  } finally { globalThis.window = previous; }
});

test('denied microphone access produces a clear error and no final transcript', () => {
  let native;
  class Recognition {
    constructor() { native = this; }
    start() {}
    abort() {}
  }
  const previous = globalThis.window;
  globalThis.window = { SpeechRecognition: Recognition };
  try {
    let code;
    listen({ language: 'en', onPartial: () => {}, onComplete: () => assert.fail('must not send'), onError: value => { code = value; } });
    native.onerror({ error: 'not-allowed' });
    assert.equal(code, 'not-allowed');
    assert.equal(native.onend, null);
  } finally { globalThis.window = previous; }
});
