import test from 'node:test';
import assert from 'node:assert/strict';
import { localizePhoto } from '../public/i18n.js';
import { initFamilyWhosWho, initTalkWhosWho, normalizeWhoCards, WHOS_WHO_COPY, WHOS_WHO_DAY_KEY, WHOS_WHO_KEY } from '../public/whos-who.js';

class Element extends EventTarget {
  constructor() {
    super(); this.textContent = ''; this.value = ''; this.children = []; this.disabled = false; this.attributes = {}; this.classes = new Set();
    this.classList = {
      add: key => this.classes.add(key), remove: key => this.classes.delete(key), contains: key => this.classes.has(key),
      toggle: (key, force) => { const on = force ?? !this.classes.has(key); if (on) this.classes.add(key); else this.classes.delete(key); return on; },
    };
  }
  append(...items) { this.children.push(...items); }
  appendChild(item) { this.children.push(item); }
  replaceChildren(...items) { this.children = items; }
  setAttribute(key, value) { this.attributes[key] = value; }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  submit() { this.dispatchEvent(new Event('submit', { cancelable: true })); }
}
const makeDocument = () => {
  const ids = ['whos-who-card', 'whos-who-talk-heading', 'whos-who-question', 'whos-who-show', 'whos-who-empty',
    'whos-who-status', 'whos-who-photo-frame', 'whos-who-image', 'whos-who-sample', 'whos-who-answer',
    'whos-who-name', 'whos-who-relationship', 'whos-who-warm'];
  const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
  return { elements, getElementById: id => elements[id] };
};
const photoSamples = [
  { id: 'sample-meera', imageData: 'data:image/svg+xml,meera', isSample: true, en: { name: 'Meera', relationship: 'granddaughter' }, ml: { name: 'മീര', relationship: 'ചെറുമകൾ' } },
  { id: 'sample-arun', imageData: 'data:image/svg+xml,arun', isSample: true, en: { name: 'Arun', relationship: 'son' }, ml: { name: 'അരുണ്', relationship: 'മകൻ' } },
];
const storageFor = map => ({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) });

test('Talk reveals one sample gently, keeps the same card and reveal across reload/language, and hides it in calm mode', () => {
  const saved = new Map(), storage = storageFor(saved), doc = makeDocument(), win = new EventTarget(), spoken = [];
  let now = new Date('2026-12-12T10:00:00+05:30'), calm = false;
  const manager = initTalkWhosWho({ language: 'en', document: doc, window: win, storage, clock: () => now, getCalmMode: () => calm, play: text => spoken.push(text) });
  manager.setPhotos(photoSamples);
  const elements = doc.elements;
  const firstState = JSON.parse(saved.get(WHOS_WHO_DAY_KEY));
  assert.equal(JSON.parse(saved.get(WHOS_WHO_KEY)).length, 2);
  assert.equal(JSON.parse(saved.get(WHOS_WHO_KEY))[0].sample, true);
  assert.equal(elements['whos-who-card'].classList.contains('hidden'), false);
  assert.equal(elements['whos-who-question'].textContent, 'Do you know who this is?');
  assert.equal(elements['whos-who-sample'].textContent, 'Sample');
  assert.equal(elements['whos-who-answer'].classList.contains('hidden'), true);
  assert.equal(elements['whos-who-image'].src, photoSamples.find(photo => `sample-who-${photo.id}` === firstState.cardId).imageData);
  assert.equal(spoken.length, 0, 'the question does not interrupt with automatic speech');

  elements['whos-who-show'].click();
  assert.equal(JSON.parse(saved.get(WHOS_WHO_DAY_KEY)).revealed, true);
  assert.equal(elements['whos-who-answer'].classList.contains('hidden'), false);
  assert.equal(elements['whos-who-show'].classList.contains('hidden'), true);
  assert.equal(spoken.length, 1);
  assert.match(spoken[0], /^This is (?:Meera, your granddaughter|Arun, your son)\./);
  assert.doesNotMatch(spoken[0], /your your/);
  elements['whos-who-show'].click();
  assert.equal(spoken.length, 1, 'one daily reveal has no grading or repeat action');

  const identityEn = elements['whos-who-name'].textContent;
  manager.setLanguage('ml');
  assert.equal(JSON.parse(saved.get(WHOS_WHO_DAY_KEY)).cardId, firstState.cardId);
  assert.notEqual(elements['whos-who-name'].textContent, identityEn);
  assert.match(elements['whos-who-relationship'].textContent, /^നിങ്ങളുടെ /);
  assert.doesNotMatch(elements['whos-who-name'].textContent, /[A-Za-z]/);
  assert.equal(elements['whos-who-answer'].classList.contains('hidden'), false);

  calm = true; manager.setCalmMode();
  assert.equal(elements['whos-who-card'].classList.contains('hidden'), true);
  calm = false; manager.setCalmMode();
  assert.equal(elements['whos-who-card'].classList.contains('hidden'), false);
  assert.equal(JSON.parse(saved.get(WHOS_WHO_DAY_KEY)).revealed, true);

  now = new Date('2026-12-13T10:00:00+05:30');
  manager.render();
  const nextDay = JSON.parse(saved.get(WHOS_WHO_DAY_KEY));
  assert.equal(nextDay.day, '2026-12-13');
  assert.notEqual(nextDay.cardId, firstState.cardId);
  assert.equal(nextDay.revealed, false);
});

test('a persisted empty Who\'s Who list does not reseed sample cards', () => {
  const saved = new Map([[WHOS_WHO_KEY, '[]']]), doc = makeDocument();
  const manager = initTalkWhosWho({ document: doc, window: new EventTarget(), storage: storageFor(saved) });
  manager.setPhotos(photoSamples);
  assert.deepEqual(JSON.parse(saved.get(WHOS_WHO_KEY)), []);
  assert.equal(doc.elements['whos-who-empty'].classList.contains('hidden'), false);
  assert.equal(saved.has(WHOS_WHO_DAY_KEY), false);
});

test('card normalization removes invalid and duplicate identifiers and caps the browser list', () => {
  const cards = Array.from({ length: 25 }, (_, index) => ({ id: `who-${index}`, photoId: `photo-${index}`, name: { en: `Name ${index}`, ml: `പേര് ${index}` }, relationship: { en: 'son', ml: 'മകൻ' }, sample: index < 2 }));
  cards.push({ ...cards[0], photoId: 'duplicate-photo' }, { id: 'bad id', photoId: 'photo-bad', name: { en: 'Bad' }, relationship: { en: 'son' } });
  assert.equal(normalizeWhoCards(cards).length, 20);
  assert.equal(normalizeWhoCards(cards)[0].id, 'who-0');
});

test('daily identity survives a new controller and rotates at the IST month boundary', () => {
  const saved = new Map(), storage = storageFor(saved), doc = makeDocument();
  let now = new Date('2026-12-31T18:29:59Z');
  const manager = initTalkWhosWho({ language: 'en', document: doc, window: new EventTarget(), storage, clock: () => now });
  manager.setPhotos(photoSamples);
  doc.elements['whos-who-show'].click();
  const yesterday = JSON.parse(saved.get(WHOS_WHO_DAY_KEY));
  assert.equal(yesterday.day, '2026-12-31');
  const fresh = makeDocument();
  const reloaded = initTalkWhosWho({ language: 'ml', document: fresh, window: new EventTarget(), storage, clock: () => now });
  reloaded.setPhotos(photoSamples);
  assert.equal(fresh.elements['whos-who-answer'].classList.contains('hidden'), false);
  assert.equal(JSON.parse(saved.get(WHOS_WHO_DAY_KEY)).cardId, yesterday.cardId);
  assert.doesNotMatch(fresh.elements['whos-who-name'].textContent, /[A-Za-z]/);
  now = new Date('2026-12-31T18:30:00Z'); reloaded.render();
  const today = JSON.parse(saved.get(WHOS_WHO_DAY_KEY));
  assert.equal(today.day, '2027-01-01');
  assert.notEqual(today.cardId, yesterday.cardId);
  assert.equal(today.revealed, false);
  assert.equal(fresh.elements['whos-who-name'].textContent, '', 'previous identity is cleared before the next reveal');
  assert.deepEqual([...saved.keys()].sort(), [WHOS_WHO_KEY, WHOS_WHO_DAY_KEY].sort(), 'no answer or completion store exists');
});

test('reveal yields to busy activity and calm mode, and does not duplicate your in relationships', () => {
  const saved = new Map(), doc = makeDocument(), spoken = [];
  let ready = false, calm = false;
  const manager = initTalkWhosWho({ language: 'en', document: doc, window: new EventTarget(), storage: storageFor(saved),
    canReveal: () => ready, getCalmMode: () => calm, play: text => spoken.push(text) });
  manager.setPhotos([{ ...photoSamples[1], en: { name: 'Arun', relationship: 'your son' } }]);
  assert.equal(doc.elements['whos-who-show'].disabled, true);
  doc.elements['whos-who-show'].dispatchEvent(new Event('click'));
  assert.equal(JSON.parse(saved.get(WHOS_WHO_DAY_KEY)).revealed, false);
  ready = true; calm = true; manager.render();
  doc.elements['whos-who-show'].dispatchEvent(new Event('click'));
  assert.equal(JSON.parse(saved.get(WHOS_WHO_DAY_KEY)).revealed, false);
  assert.equal(spoken.length, 0);
  calm = false; manager.render(); doc.elements['whos-who-show'].click();
  assert.equal(doc.elements['whos-who-relationship'].textContent, 'Your son');
  assert.match(spoken[0], /^This is Arun, your son\./);
  assert.doesNotMatch(spoken[0], /wrong|your your/i);
});

test('Family adds an uploaded photo card in one step and removes the photo if card storage fails', async () => {
  const settle = async () => { for (let i = 0; i < 10; i++) await new Promise(resolve => setImmediate(resolve)); };
  const ids = ['whos-who-heading', 'whos-who-note', 'whos-who-photo-label', 'whos-who-photo', 'whos-who-upload',
    'whos-who-upload-row', 'whos-who-file', 'whos-who-preview', 'whos-who-preview-box', 'whos-who-story-label',
    'whos-who-story', 'whos-who-name-label', 'whos-who-relationship-label', 'whos-who-name',
    'whos-who-relationship', 'whos-who-submit', 'whos-who-cancel', 'whos-who-status', 'whos-who-list', 'whos-who-form'];
  const makeDocument = () => {
    const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
    const doc = { getElementById: id => elements[id], createElement: () => new Element() };
    return { elements, doc };
  };
  const makeWindow = () => new EventTarget();
  const photo = { id: 'real-photo-id', imageData: 'data:image/jpeg;base64,AA==', name: 'Arun', relationship: 'son', story: '', languageScoped: true, en: { name: 'Arun', relationship: 'son', story: '' } };

  const saved = new Map([[WHOS_WHO_KEY, '[]']]), { elements, doc } = makeDocument(), changed = [];
  let payload;
  const manager = initFamilyWhosWho({ language: 'en', document: doc, window: makeWindow(), storage: storageFor(saved),
    prepareImage: async () => 'data:image/jpeg;base64,AA==',
    uploadPhoto: async value => { payload = value; return photo; },
    onPhotosChanged: photos => changed.push(photos),
  });
  manager.setPhotos(photoSamples);
  elements['whos-who-file'].files = [{ name: 'family.gif', type: 'image/gif' }];
  elements['whos-who-file'].dispatchEvent(new Event('change'));
  await settle();
  assert.equal(elements['whos-who-status'].textContent, WHOS_WHO_COPY.en.uploadError);
  assert.equal(elements['whos-who-preview-box'].classList.contains('hidden'), true);
  elements['whos-who-file'].files = [{ name: 'arun.JPG', type: 'image/jpeg' }];
  elements['whos-who-file'].dispatchEvent(new Event('change'));
  await settle();
  assert.equal(elements['whos-who-preview-box'].classList.contains('hidden'), false);
  assert.equal(elements['whos-who-preview'].src, 'data:image/jpeg;base64,AA==');
  elements['whos-who-name'].value = 'Arun';
  elements['whos-who-relationship'].value = 'son';
  elements['whos-who-story'].value = '';
  elements['whos-who-form'].submit();
  await settle();
  assert.deepEqual(payload, { name: 'Arun', relationship: 'son', story: '', imageData: 'data:image/jpeg;base64,AA==', language: 'en' });
  assert.equal(manager.cards.length, 1);
  assert.equal(manager.cards[0].photoId, photo.id);
  assert.equal(elements['whos-who-list'].children.length, 1, 'the new card renders immediately');
  assert.equal(changed.length, 1, 'the saved-photo list receives the upload without a page refresh');
  assert.equal(localizePhoto(photo, 'ml').name, '');
  assert.equal(localizePhoto(photo, 'ml').story, '', 'the other-language story is not used as fallback');

  const failing = { getItem: key => key === WHOS_WHO_KEY ? '[]' : null, setItem() { throw new Error('quota'); } };
  const rollbackDom = makeDocument(); let deleted = '', updated = false;
  const rollback = initFamilyWhosWho({ language: 'ml', document: rollbackDom.doc, window: makeWindow(), storage: failing,
    prepareImage: async () => 'data:image/jpeg;base64,AA==', uploadPhoto: async () => photo,
    removePhoto: async id => { deleted = id; return true; }, onPhotosChanged: () => { updated = true; },
  });
  rollback.setPhotos([]);
  rollbackDom.elements['whos-who-file'].files = [{ name: 'family.png', type: 'image/png' }];
  rollbackDom.elements['whos-who-file'].dispatchEvent(new Event('change'));
  await settle();
  rollbackDom.elements['whos-who-name'].value = 'അരുണ്';
  rollbackDom.elements['whos-who-relationship'].value = 'മകൻ';
  rollbackDom.elements['whos-who-form'].submit();
  await settle();
  assert.equal(deleted, photo.id, 'a saved photo is compensated when card storage fails');
  assert.equal(rollback.cards.length, 0, 'no false card appears');
  assert.equal(updated, false, 'the photo library is not refreshed as if the card were saved');
  assert.equal(rollbackDom.elements['whos-who-status'].textContent, WHOS_WHO_COPY.ml.uploadError);
  assert.match(WHOS_WHO_COPY.ml.uploadError, /ചിത്രം വലുതാണ്/);
  assert.doesNotMatch(WHOS_WHO_COPY.ml.uploadError.replace('JPG', '').replace('PNG', ''), /[A-Za-z]/);
});

test('missing translations are not eligible; failed persistence keeps the reveal visible only in page memory', () => {
  const custom = { id: 'who-custom', photoId: photoSamples[0].id, name: { en: 'Meera' }, relationship: { en: 'granddaughter' } };
  const doc = makeDocument(), stored = new Map([[WHOS_WHO_KEY, JSON.stringify([custom])]]);
  const incomplete = initTalkWhosWho({ language: 'en', document: doc, window: new EventTarget(), storage: storageFor(stored) });
  incomplete.setPhotos(photoSamples);
  assert.equal(doc.elements['whos-who-empty'].classList.contains('hidden'), false);
  assert.equal(stored.has(WHOS_WHO_DAY_KEY), false);

  const fallback = makeDocument();
  const manager = initTalkWhosWho({ language: 'en', document: fallback, window: new EventTarget(),
    storage: { getItem: () => null, setItem() { throw new Error('unavailable'); } } });
  manager.setPhotos(photoSamples); fallback.elements['whos-who-show'].click(); manager.render();
  assert.equal(fallback.elements['whos-who-answer'].classList.contains('hidden'), false);
  assert.match(fallback.elements['whos-who-status'].textContent, /could not remember today/);
});
