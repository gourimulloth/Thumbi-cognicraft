import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PITCH,
  DEFAULT_RATE,
  chooseVoice,
  clampPitch,
  transcriptFromResults,
  listen,
} from '../public/speech.js';

function result(text, isFinal) {
  const entry = [{ transcript: text }];
  entry.isFinal = isFinal;
  return entry;
}

test('voice defaults use pitch 1.0 and rate 0.85 and clamp user pitch safely', () => {
  assert.equal(DEFAULT_PITCH, 1.0);
  assert.equal(DEFAULT_RATE, 0.85);
  assert.equal(clampPitch(1.6), 1.6);
  assert.equal(clampPitch(9), 2);
  assert.equal(clampPitch(0.1), 0.5);
  assert.equal(clampPitch('bad'), 1.0);
});

test('voice selection prefers female Malayalam or Indian English voices, honors user override, and never substitutes English for Malayalam', () => {
  const englishMale = { lang: 'en-IN', name: 'Microsoft Ravi - English (India)', voiceURI: 'ravi' };
  const englishFemale = { lang: 'en-IN', name: 'Microsoft Heera - English (India)', voiceURI: 'heera' };
  const englishUS = { lang: 'en-US', name: 'Microsoft Zira', voiceURI: 'zira' };
  const mlMale = { lang: 'ml-IN', name: 'Microsoft Midhun - Malayalam', voiceURI: 'midhun' };
  const mlFemale = { lang: 'ml-IN', name: 'Microsoft Sobhana - Malayalam', voiceURI: 'sobhana' };

  assert.equal(chooseVoice([englishMale, englishFemale, englishUS], 'en'), englishFemale);
  assert.equal(chooseVoice([mlMale, mlFemale, englishUS], 'ml'), mlFemale);
  assert.equal(chooseVoice([englishMale, englishFemale], 'en', 'ravi'), englishMale);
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
    assert.equal(native.continuous, true);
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

test('Malayalam waits eight seconds after the latest speech result before ending the turn', () => {
  let native;
  let now = 0;
  let nextId = 1;
  const timers = new Map();
  const previousWindow = globalThis.window;
  const previousSetTimeout = globalThis.setTimeout;
  const previousClearTimeout = globalThis.clearTimeout;
  globalThis.setTimeout = (callback, delay = 0) => {
    const id = nextId++;
    timers.set(id, { at: now + Number(delay), callback });
    return id;
  };
  globalThis.clearTimeout = id => timers.delete(id);
  class Recognition {
    constructor() { native = this; }
    start() { this.started = true; }
    stop() { this.stopped = true; this.onend?.(); }
    abort() {}
  }
  globalThis.window = { SpeechRecognition: Recognition };
  try {
    const completed = [];
    const errors = [];
    listen({ language: 'ml', clock: () => now, onPartial: () => {}, onComplete: value => completed.push(value), onError: value => errors.push(value) });
    const advance = milliseconds => {
      const target = now + milliseconds;
      while (true) {
        const next = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > target) break;
        timers.delete(next[0]);
        now = next[1].at;
        next[1].callback();
      }
      now = target;
    };
    advance(7999);
    assert.equal(native.stopped, undefined);
    native.onresult({ results: [result('ഞാൻ ചായ കുടിച്ചു', false)] });
    advance(7999);
    assert.equal(native.stopped, undefined);
    advance(1);
    assert.deepEqual(completed, ['ഞാൻ ചായ കുടിച്ചു']);
    assert.deepEqual(errors, []);

    listen({ language: 'ml', clock: () => now, onPartial: () => {}, onComplete: value => completed.push(value), onError: value => errors.push(value) });
    native.onresult({ results: [result('ഒരു മറുപടി', true)] });
    native.onend(); advance(250);
    native.onend(); advance(250);
    native.onend(); advance(250);
    native.onend();
    advance(7249);
    assert.equal(completed.length, 1);
    advance(1);
    assert.deepEqual(completed, ['ഞാൻ ചായ കുടിച്ചു', 'ഒരു മറുപടി']);
    assert.deepEqual(errors, []);
  } finally {
    globalThis.window = previousWindow;
    globalThis.setTimeout = previousSetTimeout;
    globalThis.clearTimeout = previousClearTimeout;
  }
});

test('Malayalam gives a no-speech error at eight seconds and caps premature native restarts', () => {
  let native;
  let now = 0;
  let nextId = 1;
  const timers = new Map();
  const previousWindow = globalThis.window;
  const previousSetTimeout = globalThis.setTimeout;
  const previousClearTimeout = globalThis.clearTimeout;
  globalThis.setTimeout = (callback, delay = 0) => {
    const id = nextId++;
    timers.set(id, { at: now + Number(delay), callback });
    return id;
  };
  globalThis.clearTimeout = id => timers.delete(id);
  class Recognition {
    constructor() { native = this; }
    start() { this.starts = (this.starts || 0) + 1; }
    stop() { this.onend?.(); }
    abort() {}
  }
  globalThis.window = { SpeechRecognition: Recognition };
  try {
    const advance = milliseconds => {
      const target = now + milliseconds;
      while (true) {
        const next = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > target) break;
        timers.delete(next[0]);
        now = next[1].at;
        next[1].callback();
      }
      now = target;
    };
    let emptyError = '';
    listen({ language: 'ml', clock: () => now, onPartial: () => {}, onComplete: () => assert.fail('no transcript expected'), onError: value => { emptyError = value; } });
    advance(8000);
    assert.equal(emptyError, 'no-speech');

    let restartError = '';
    listen({ language: 'ml', clock: () => now, onPartial: () => {}, onComplete: () => assert.fail('no transcript expected'), onError: value => { restartError = value; } });
    native.onend(); advance(250);
    native.onend(); advance(250);
    native.onend(); advance(250);
    native.onend();
    assert.equal(native.starts, 4);
    assert.equal(restartError, 'recognition-error');
  } finally {
    globalThis.window = previousWindow;
    globalThis.setTimeout = previousSetTimeout;
    globalThis.clearTimeout = previousClearTimeout;
  }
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
