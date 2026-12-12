import test from 'node:test';
import assert from 'node:assert/strict';
import { listen } from '../public/speech.js';

test('speech activity excludes recognition wait, supports segments, and reports once on abort', () => {
  const original = globalThis.window;
  let recognition;
  class Recognition {
    constructor() { recognition = this; }
    start() {} stop() {} abort() {}
  }
  globalThis.window = { SpeechRecognition: Recognition };
  let now = 0;
  const durations = [];
  let session;
  try {
    session = listen({ language: 'en', clock: () => now, onActivity: value => durations.push(value), onPartial() {}, onComplete() {}, onError() {} });
    now = 10000; recognition.onspeechstart();
    now = 12500; recognition.onspeechend();
    now = 18000; recognition.onspeechstart();
    now = 19200; session.abort();
    session.abort();
    assert.deepEqual(durations, [3.7]);
    assert.equal(recognition.lang, 'en-IN');
    const unknown = [];
    session = listen({ language: 'ml', onActivity: value => unknown.push(value), onPartial() {}, onComplete() {}, onError() {} });
    recognition.onend();
    assert.deepEqual(unknown, [null]);
    assert.equal(recognition.lang, 'ml-IN');
  } finally { session?.abort(); if (original === undefined) delete globalThis.window; else globalThis.window = original; }
});
