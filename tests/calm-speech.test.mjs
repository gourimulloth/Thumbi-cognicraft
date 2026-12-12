import test from 'node:test';
import assert from 'node:assert/strict';
import { speak } from '../public/speech.js';

test('actual speech wrapper honors softer volume and slower rate with safe unchanged defaults', async () => {
  const previousWindow = globalThis.window;
  const previousUtterance = globalThis.SpeechSynthesisUtterance;
  const spoken = [];
  class Utterance { constructor(text) { this.text = text; } }
  globalThis.SpeechSynthesisUtterance = Utterance;
  globalThis.window = { SpeechSynthesisUtterance: Utterance, speechSynthesis: {
    getVoices: () => [{ name: 'Google English', lang: 'en-IN' }], cancel() {},
    speak(utterance) { spoken.push(utterance); queueMicrotask(() => { utterance.onstart?.(); utterance.onend?.(); }); },
  } };
  const play = settings => new Promise((resolve, reject) => {
    speak({ text: 'I am here.', language: 'en', signal: new AbortController().signal, onFinish: resolve, onError: reject, ...settings }).catch(reject);
  });
  try {
    await play({});
    assert.equal(spoken.at(-1).rate, 0.85); assert.equal(spoken.at(-1).volume, 1);
    await play({ rate: 0.7, volume: 0.65, pitch: 1.3 });
    assert.equal(spoken.at(-1).rate, 0.7); assert.equal(spoken.at(-1).volume, 0.65); assert.equal(spoken.at(-1).pitch, 1.3);
    await play({ volume: 3 }); assert.equal(spoken.at(-1).volume, 1);
    await play({ volume: -1 }); assert.equal(spoken.at(-1).volume, 0);
    await play({ volume: NaN }); assert.equal(spoken.at(-1).volume, 1);
  } finally { globalThis.window = previousWindow; globalThis.SpeechSynthesisUtterance = previousUtterance; }
});
