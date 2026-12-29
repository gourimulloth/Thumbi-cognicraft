// Who's Who references existing family photos; it stores labels and daily reveal state only.
export const WHOS_WHO_KEY = 'thumbi-whos-who-cards';
export const WHOS_WHO_DAY_KEY = 'thumbi-whos-who-today';
export const WHOS_WHO_LIMIT = 20;

export const WHOS_WHO_COPY = {
  en: {
    heading: "Who's who",
    note: 'Choose a saved photo or upload one here, then add the person’s name and relationship. A short story is optional. Switch languages to add a translation. Sample cards are ready for the demo.',
    photo: 'Family photo', name: 'Name', relationship: 'Relationship', upload: 'Upload photo',
    story: 'Short story (optional)', storyPlaceholder: 'Add a short memory if you wish', previewAlt: 'Selected family photo',
    namePlaceholder: 'e.g. Arun', relationshipPlaceholder: 'e.g. son',
    add: 'Add person card', save: 'Save changes', cancel: 'Cancel', edit: 'Edit', remove: 'Delete', sample: 'Sample',
    empty: 'No person cards yet. Save a family photo above, then add it here.',
    noPhotos: 'Save a family photo above first.', choosePhoto: 'Choose a family photo',
    saved: 'Person card saved.', updated: 'Person card updated.', deleted: 'Person card deleted.',
    invalid: 'Choose a saved photo and enter a name and relationship in this language.',
    limit: 'You can save up to 20 person cards.',
    missingName: 'Name not added in this language', missingRelationship: 'Relationship not added in this language',
    genericPhoto: index => `Saved family photo ${index + 1}`,
    question: 'Do you know who this is?', show: 'Show me',
    emptyTalk: 'No card is ready in this language yet. Ask Family to add the name and relationship.',
    photoAlt: 'Family photo',
    warmLine: (name, relationship) => `This is ${name}, ${relationship}. It is lovely to look at familiar faces together.`,
    warm: 'It is lovely to look at familiar faces together.',
    storageError: 'Could not save in this browser. This change was not saved.',
    uploadError: 'Photo too large or storage full. Please choose a smaller JPG or PNG.',
    loadError: 'Could not read the saved person cards. Browser storage may be unavailable.',
    dailyStorageError: 'This browser could not remember today’s card. It may change after a refresh.',
  },
  ml: {
    heading: 'ആരാണിത്?',
    note: 'മുകളിൽ സൂക്ഷിച്ച ചിത്രം തിരഞ്ഞെടുക്കുകയോ ഇവിടെ പുതിയ ചിത്രം അപ്‌ലോഡ് ചെയ്യുകയോ ചെയ്യാം. പേരും ബന്ധവും എഴുതൂ; ചെറിയ ഓർമ്മ വേണമെങ്കിൽ ചേർക്കാം. മറ്റേ ഭാഷയിലെ പേരും ചേർക്കാൻ ഭാഷ മാറ്റൂ. മാതൃകാ കാർഡുകളും തയ്യാറാണ്.',
    photo: 'കുടുംബ ചിത്രം', name: 'പേര്', relationship: 'ബന്ധം', upload: 'ചിത്രം അപ്‌ലോഡ് ചെയ്യൂ',
    story: 'ചെറിയ ഓർമ്മ (വേണമെങ്കിൽ)', storyPlaceholder: 'ആഗ്രഹമുണ്ടെങ്കിൽ ചെറിയൊരു ഓർമ്മ എഴുതാം', previewAlt: 'തിരഞ്ഞെടുത്ത കുടുംബ ചിത്രം',
    namePlaceholder: 'ഉദാ: അരുണ്', relationshipPlaceholder: 'ഉദാ: മകൻ',
    add: 'ആളുടെ കാർഡ് ചേർക്കൂ', save: 'മാറ്റം സൂക്ഷിക്കൂ', cancel: 'വേണ്ട', edit: 'തിരുത്തൂ', remove: 'നീക്കൂ', sample: 'മാതൃക',
    empty: 'ആളുകളുടെ കാർഡുകൾ ഇതുവരെ ചേർത്തിട്ടില്ല. മുകളിൽ കുടുംബ ചിത്രം ചേർത്ത ശേഷം ഇവിടെ ചേർക്കാം.',
    noPhotos: 'ആദ്യം മുകളിൽ കുടുംബ ചിത്രം ചേർക്കൂ.', choosePhoto: 'കുടുംബ ചിത്രം തിരഞ്ഞെടുക്കൂ',
    saved: 'ആളുടെ കാർഡ് സൂക്ഷിച്ചു.', updated: 'ആളുടെ കാർഡ് തിരുത്തി.', deleted: 'ആളുടെ കാർഡ് നീക്കി.',
    invalid: 'സൂക്ഷിച്ച ചിത്രം തിരഞ്ഞെടുത്ത് ഈ ഭാഷയിൽ പേരും ബന്ധവും നൽകൂ.',
    limit: 'ഇരുപത് ആളുടെ കാർഡുകൾ വരെ സൂക്ഷിക്കാം.',
    missingName: 'ഈ ഭാഷയിൽ പേര് ചേർത്തിട്ടില്ല', missingRelationship: 'ഈ ഭാഷയിൽ ബന്ധം ചേർത്തിട്ടില്ല',
    genericPhoto: index => `കുടുംബ ചിത്രം ${index + 1}`,
    question: 'ഇവരെ അറിയാമോ?', show: 'പേര് കാണിക്കൂ',
    emptyTalk: 'ഈ ഭാഷയിൽ കാർഡ് തയ്യാറല്ല. വീട്ടുകാർ പേര്, ബന്ധം ചേർക്കട്ടെ.',
    photoAlt: 'കുടുംബ ചിത്രം',
    warmLine: (name, relationship) => `ഇത് ${name}, ${relationship}. ഒരുമിച്ച് പരിചയമുള്ള മുഖങ്ങൾ നോക്കുന്നത് സന്തോഷമാണ്.`,
    warm: 'ഒരുമിച്ച് പരിചയമുള്ള മുഖങ്ങൾ നോക്കുന്നത് സന്തോഷമാണ്.',
    storageError: 'ഈ ബ്രൗസറിൽ മാറ്റം സൂക്ഷിക്കാനായില്ല. മാറ്റം സൂക്ഷിച്ചിട്ടില്ല.',
    uploadError: 'ചിത്രം വലുതാണ്, അല്ലെങ്കിൽ സൂക്ഷിക്കാൻ ഇടമില്ല. കുറച്ച് വലിപ്പമുള്ള JPG അല്ലെങ്കിൽ PNG തിരഞ്ഞെടുക്കൂ.',
    loadError: 'സൂക്ഷിച്ച ആളുടെ കാർഡുകൾ വായിക്കാനായില്ല. ബ്രൗസറിൽ സൂക്ഷിക്കാൻ കഴിയുന്നില്ലായിരിക്കാം.',
    dailyStorageError: 'ഇന്നത്തെ കാർഡ് ഈ ബ്രൗസറിൽ സൂക്ഷിക്കാനായില്ല. പുതുക്കുമ്പോൾ മാറിയേക്കാം.',
  },
};

function defaultStorage() { try { return globalThis.localStorage; } catch { return null; } }
const validText = value => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 80;

function relationshipLabel(value, language) {
  return language === 'en' ? `your ${value.replace(/^(?:your\s+)+/i, '')}`
    : `നിങ്ങളുടെ ${value.replace(/^(?:നിങ്ങളുടെ\s+)+/, '')}`;
}

export function normalizeWhoCards(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set(), cards = [];
  for (const item of value) {
    if (typeof item?.id !== 'string' || !/^[\w-]{1,120}$/.test(item.id) || seen.has(item.id)
      || typeof item.photoId !== 'string' || !item.photoId || item.photoId.length > 160) continue;
    const name = { en: validText(item.name?.en) ? item.name.en.trim() : '', ml: validText(item.name?.ml) ? item.name.ml.trim() : '' };
    const relationship = { en: validText(item.relationship?.en) ? item.relationship.en.trim() : '', ml: validText(item.relationship?.ml) ? item.relationship.ml.trim() : '' };
    if (!Object.values(name).some(Boolean) || !Object.values(relationship).some(Boolean)) continue;
    seen.add(item.id);
    cards.push({ id: item.id, photoId: item.photoId, name, relationship, sample: item.sample === true });
    if (cards.length === WHOS_WHO_LIMIT) break;
  }
  return cards;
}

function readCards(storage) {
  if (!storage) return { cards: [], error: true, missing: true };
  try {
    const raw = storage.getItem(WHOS_WHO_KEY);
    if (raw === null) return { cards: [], error: false, missing: true };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { cards: [], error: true, missing: false };
    return { cards: normalizeWhoCards(parsed), error: false, missing: false };
  } catch { return { cards: [], error: true, missing: true }; }
}

function samplesFromPhotos(photos) {
  return photos.filter(photo => photo?.isSample === true && typeof photo.id === 'string'
    && validText(photo.en?.name) && validText(photo.ml?.name)
    && validText(photo.en?.relationship) && validText(photo.ml?.relationship))
    .slice(0, 2)
    .map(photo => ({
      id: `sample-who-${photo.id}`, photoId: photo.id, sample: true,
      name: { en: photo.en.name.trim(), ml: photo.ml.name.trim() },
      relationship: { en: photo.en.relationship.trim(), ml: photo.ml.relationship.trim() },
    }));
}

function istDay(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function readDaily(storage) {
  if (!storage) return { state: null, error: true };
  try {
    const raw = storage.getItem(WHOS_WHO_DAY_KEY);
    if (raw === null) return { state: null, error: false };
    const value = JSON.parse(raw);
    if (!value || typeof value.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.day)
      || typeof value.cardId !== 'string' || typeof value.revealed !== 'boolean') return { state: null, error: true };
    return { state: { day: value.day, cardId: value.cardId, revealed: value.revealed }, error: false };
  } catch { return { state: null, error: true }; }
}

function saveJson(storage, key, value) {
  try { if (!storage) throw new Error('storage-unavailable'); storage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}

export function initFamilyWhosWho({ language = 'ml', document: doc = document, window: win = window, storage = defaultStorage(),
  prepareImage = async () => '', uploadPhoto = async () => null, removePhoto = async () => false, onPhotosChanged = () => {} } = {}) {
  const $ = id => doc.getElementById(id);
  let lang = language === 'en' ? 'en' : 'ml';
  let photos = [], loaded = readCards(storage), cards = loaded.cards, editing = null, status = '';
  let uploadFile = null, uploadImageData = '', working = false;
  const copy = () => WHOS_WHO_COPY[lang];
  const photoById = id => photos.find(photo => photo.id === id);
  function clearUpload() {
    uploadFile = null; uploadImageData = '';
    $('whos-who-file').value = '';
    $('whos-who-preview').src = '';
    $('whos-who-preview-box').classList.add('hidden');
  }
  function resetForm() {
    editing = null; clearUpload(); $('whos-who-photo').value = ''; $('whos-who-name').value = '';
    $('whos-who-relationship').value = ''; $('whos-who-story').value = '';
  }
  function persist(next) {
    const normalized = normalizeWhoCards(next);
    if (!saveJson(storage, WHOS_WHO_KEY, normalized)) { loaded.error = true; status = 'storageError'; return false; }
    cards = normalized; loaded.error = false; loaded.missing = false; status = ''; return true;
  }
  function renderOptions() {
    const select = $('whos-who-photo'); select.replaceChildren();
    const placeholder = doc.createElement('option'); placeholder.value = ''; placeholder.textContent = photos.length ? copy().choosePhoto : copy().noPhotos; placeholder.disabled = true;
    select.appendChild(placeholder);
    const available = photos.filter(photo => !cards.some(card => card.photoId === photo.id && card.id !== editing));
    available.forEach((photo, index) => {
      const option = doc.createElement('option'); option.value = photo.id;
      option.textContent = photo[lang]?.name || (photo.isSample ? copy().photoAlt : copy().genericPhoto(index));
      select.appendChild(option);
    });
    if (editing) select.value = cards.find(card => card.id === editing)?.photoId || '';
    else select.value = '';
    select.disabled = !available.length;
  }
  function renderList() {
    const list = $('whos-who-list'); list.replaceChildren();
    if (!cards.length) { const empty = doc.createElement('p'); empty.textContent = copy().empty; list.appendChild(empty); return; }
    for (const card of cards) {
      const row = doc.createElement('article'); row.className = 'whos-who-person';
      const photo = photoById(card.photoId), image = doc.createElement('img');
      image.className = 'whos-who-thumb'; image.src = photo?.imageData || ''; image.alt = copy().photoAlt;
      const info = doc.createElement('div'); info.className = 'whos-who-person-info';
      const name = doc.createElement('strong'); name.textContent = card.name[lang] || copy().missingName; name.dir = 'auto';
      const relationship = doc.createElement('p'); relationship.textContent = card.relationship[lang] || copy().missingRelationship; relationship.dir = 'auto';
      info.append(name, relationship);
      if (card.sample) { const badge = doc.createElement('span'); badge.className = 'sample-pill'; badge.textContent = copy().sample; info.appendChild(badge); }
      const actions = doc.createElement('div'); actions.className = 'button-row';
      for (const action of ['edit', 'remove']) {
        const button = doc.createElement('button'); button.type = 'button'; button.className = `action-button${action === 'remove' ? ' danger' : ''}`;
        button.textContent = copy()[action]; button.setAttribute('aria-label', `${copy()[action]}: ${card.name[lang] || copy().missingName}`);
        button.addEventListener('click', () => {
          if (action === 'edit') {
            editing = card.id; $('whos-who-photo').value = card.photoId; $('whos-who-name').value = card.name[lang] || '';
            $('whos-who-relationship').value = card.relationship[lang] || ''; status = ''; render(); $('whos-who-name').focus(); return;
          }
          const next = cards.filter(item => item.id !== card.id);
          if (persist(next)) { if (editing === card.id) resetForm(); status = 'deleted'; }
          render();
        });
        actions.appendChild(button);
      }
      row.append(image, info, actions); list.appendChild(row);
    }
  }
  function render() {
    const text = copy();
    $('whos-who-heading').textContent = text.heading; $('whos-who-note').textContent = text.note;
    $('whos-who-photo-label').textContent = text.photo; $('whos-who-name-label').textContent = text.name;
    $('whos-who-relationship-label').textContent = text.relationship;
    $('whos-who-upload').textContent = text.upload; $('whos-who-story-label').textContent = text.story;
    $('whos-who-story').placeholder = text.storyPlaceholder; $('whos-who-preview').alt = text.previewAlt;
    $('whos-who-upload-row').classList.toggle('hidden', Boolean(editing));
    $('whos-who-name').placeholder = text.namePlaceholder; $('whos-who-relationship').placeholder = text.relationshipPlaceholder;
    $('whos-who-submit').textContent = text[editing ? 'save' : 'add'];
    $('whos-who-cancel').textContent = text.cancel; $('whos-who-cancel').classList.toggle('hidden', !editing);
    $('whos-who-submit').disabled = working || (!editing && cards.length >= WHOS_WHO_LIMIT);
    $('whos-who-status').textContent = text[status] || (loaded.error ? text.loadError : '');
    renderOptions(); renderList();
  }
  $('whos-who-upload').addEventListener('click', () => { if (!editing && !working) $('whos-who-file').click(); });
  $('whos-who-photo').addEventListener('change', () => {
    if ($('whos-who-photo').value) { clearUpload(); status = ''; render(); }
  });
  $('whos-who-file').addEventListener('change', async event => {
    const file = event.target.files?.[0];
    clearUpload(); status = '';
    if (!file) { render(); return; }
    $('whos-who-photo').value = '';
    const supported = /\.(?:jpe?g|png|heic|heif)$/i.test(file.name || '')
      || ['image/jpeg', 'image/png', 'image/heic', 'image/heif'].includes(file.type);
    if (!supported) { status = 'uploadError'; render(); return; }
    uploadFile = file;
    try {
      uploadImageData = await prepareImage(file);
      if (typeof uploadImageData !== 'string' || uploadImageData.length > 640000
        || !/^data:image\/(?:jpeg|png|webp);base64,/.test(uploadImageData)) throw new Error('image-unavailable');
      $('whos-who-preview').src = uploadImageData;
      $('whos-who-preview-box').classList.remove('hidden');
      $('whos-who-photo').value = '';
    } catch {
      uploadFile = null; uploadImageData = ''; status = 'uploadError';
      $('whos-who-preview').src = ''; $('whos-who-preview-box').classList.add('hidden');
    }
    render();
  });
  $('whos-who-form').addEventListener('submit', event => {
    event.preventDefault();
    const name = $('whos-who-name').value.trim(), relationship = $('whos-who-relationship').value.trim();
    const existing = cards.find(card => card.id === editing);
    let photoId = $('whos-who-photo').value;
    const isUpload = !existing && Boolean(uploadFile);
    const duplicate = photoId && cards.some(card => card.photoId === photoId && card.id !== editing);
    if ((!isUpload && (!photoById(photoId) || duplicate)) || !validText(name) || !validText(relationship)
      || (isUpload && !uploadImageData)) { status = isUpload ? 'uploadError' : 'invalid'; render(); return; }
    if (!existing && cards.length >= WHOS_WHO_LIMIT) { status = 'limit'; render(); return; }
    const save = async () => {
      let uploaded = null;
      if (isUpload) {
        working = true; render();
        try {
          uploaded = await uploadPhoto({ name, relationship, story: $('whos-who-story').value.trim(), imageData: uploadImageData, language: lang });
          if (!uploaded?.id) throw new Error('photo-save-failed');
          photoId = uploaded.id;
        } catch {
          working = false; status = 'uploadError'; render(); return;
        }
      }
      const item = {
        id: existing?.id || `who-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        photoId, sample: false,
        name: { ...existing?.name, [lang]: name }, relationship: { ...existing?.relationship, [lang]: relationship },
      };
      const wasEditing = Boolean(existing);
      const saved = persist(wasEditing ? cards.map(card => card.id === editing ? item : card) : [...cards, item]);
      if (!saved && uploaded) {
        let removed = false;
        try { removed = await removePhoto(uploaded.id); } catch {}
        if (!removed) {
          photos = [uploaded, ...photos.filter(photo => photo.id !== uploaded.id)];
          onPhotosChanged(photos);
        }
        status = 'uploadError';
      }
      if (saved && uploaded) {
        const nextPhotos = [uploaded, ...photos.filter(photo => photo.id !== uploaded.id)];
        photos = nextPhotos; onPhotosChanged(nextPhotos);
      }
      working = false;
      if (saved) { resetForm(); status = wasEditing ? 'updated' : 'saved'; }
      render();
    };
    void save();
  });
  $('whos-who-cancel').addEventListener('click', () => { resetForm(); status = ''; render(); });
  function setPhotos(value) {
    photos = Array.isArray(value) ? value.filter(photo => photo && typeof photo.id === 'string') : [];
    if (loaded.missing) {
      const samples = samplesFromPhotos(photos);
      if (samples.length) {
        cards = samples;
        if (saveJson(storage, WHOS_WHO_KEY, cards)) { loaded.missing = false; loaded.error = false; }
        else { loaded.missing = false; loaded.error = true; }
      }
    }
    render();
  }
  function reload() {
    const next = readCards(storage); loaded = next; cards = next.cards; editing = null; status = ''; render();
  }
  win.addEventListener('storage', event => { if (event.key === WHOS_WHO_KEY || event.key === null) reload(); });
  win.addEventListener('pageshow', reload);
  render();
  return { render, setPhotos, setLanguage(next) { lang = next === 'en' ? 'en' : 'ml'; resetForm(); status = ''; render(); }, get cards() { return normalizeWhoCards(cards); } };
}

export function initTalkWhosWho({ language = 'ml', getCalmMode = () => false, canReveal = () => true, play = () => {}, document: doc = document, window: win = window, storage = defaultStorage(), clock = () => new Date() } = {}) {
  const $ = id => doc.getElementById(id);
  let lang = language === 'en' ? 'en' : 'ml', photos = [], loaded = readCards(storage), cards = loaded.cards;
  let daily = readDaily(storage).state, dailyStorageError = false;
  const copy = () => WHOS_WHO_COPY[lang];
  const photoById = id => photos.find(photo => photo.id === id);
  function eligibleCards() {
    return cards.filter(card => validText(card.name.en) && validText(card.name.ml)
      && validText(card.relationship.en) && validText(card.relationship.ml) && photoById(card.photoId))
      .slice().sort((a, b) => a.id.localeCompare(b.id));
  }
  function ensureDaily(candidates) {
    const day = istDay(clock());
    const read = readDaily(storage);
    if (!read.error && read.state && !dailyStorageError) daily = read.state;
    else dailyStorageError = true;
    if (daily?.day === day && candidates.some(card => card.id === daily.cardId)) return daily;
    if (!candidates.length) { daily = null; return null; }
    const index = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000) % candidates.length;
    daily = { day, cardId: candidates[index].id, revealed: false };
    if (!saveJson(storage, WHOS_WHO_DAY_KEY, daily)) dailyStorageError = true;
    else dailyStorageError = false;
    return daily;
  }
  function render() {
    const card = $('whos-who-card');
    if (getCalmMode()) { card.classList.add('hidden'); return; }
    card.classList.remove('hidden');
    const text = copy(), candidates = eligibleCards();
    $('whos-who-talk-heading').textContent = text.heading;
    $('whos-who-question').textContent = text.question;
    $('whos-who-show').textContent = text.show;
    $('whos-who-empty').classList.toggle('hidden', candidates.length > 0);
    $('whos-who-empty').textContent = text.emptyTalk;
    $('whos-who-status').textContent = dailyStorageError ? text.dailyStorageError : loaded.error ? text.loadError : '';
    if (!candidates.length) {
      $('whos-who-photo-frame').classList.add('hidden'); $('whos-who-sample').classList.add('hidden');
      $('whos-who-question').classList.add('hidden'); $('whos-who-show').classList.add('hidden'); $('whos-who-answer').classList.add('hidden');
      return;
    }
    const state = ensureDaily(candidates), person = candidates.find(item => item.id === state?.cardId);
    if (!person) return;
    const photo = photoById(person.photoId);
    $('whos-who-photo-frame').classList.remove('hidden');
    $('whos-who-image').src = photo.imageData; $('whos-who-image').alt = text.photoAlt;
    $('whos-who-sample').classList.toggle('hidden', !person.sample); $('whos-who-sample').textContent = text.sample;
    $('whos-who-question').classList.remove('hidden');
    $('whos-who-answer').classList.toggle('hidden', !state.revealed);
    $('whos-who-show').classList.toggle('hidden', state.revealed);
    $('whos-who-show').disabled = !state.revealed && !canReveal();
    if (state.revealed) {
      const name = person.name[lang], relationship = person.relationship[lang];
      const label = relationshipLabel(relationship, lang);
      $('whos-who-name').textContent = name;
      $('whos-who-relationship').textContent = lang === 'en' ? label.replace(/^your /, 'Your ') : label;
      $('whos-who-warm').textContent = text.warm;
    }
    else {
      $('whos-who-name').textContent = ''; $('whos-who-relationship').textContent = ''; $('whos-who-warm').textContent = '';
    }
    $('whos-who-status').textContent = dailyStorageError ? text.dailyStorageError : loaded.error ? text.loadError : '';
  }
  $('whos-who-show').addEventListener('click', () => {
    if (getCalmMode() || !canReveal()) { render(); return; }
    const candidates = eligibleCards(), state = ensureDaily(candidates), person = candidates.find(item => item.id === state?.cardId);
    if (!person || state.revealed || !canReveal()) return;
    daily = { ...state, revealed: true };
    dailyStorageError = !saveJson(storage, WHOS_WHO_DAY_KEY, daily);
    render();
    play(copy().warmLine(person.name[lang], relationshipLabel(person.relationship[lang], lang)));
  });
  function setPhotos(value) {
    photos = Array.isArray(value) ? value.filter(photo => photo && typeof photo.id === 'string') : [];
    if (loaded.missing) {
      const samples = samplesFromPhotos(photos);
      if (samples.length) {
        cards = samples;
        if (saveJson(storage, WHOS_WHO_KEY, cards)) { loaded.missing = false; loaded.error = false; }
        else { loaded.missing = false; loaded.error = true; }
      }
    }
    render();
  }
  function reload() {
    const next = readCards(storage); if (!next.error || !cards.length) { loaded = next; cards = next.cards; }
    const state = readDaily(storage); if (!state.error) daily = state.state; else dailyStorageError = true;
    render();
  }
  win.addEventListener('storage', event => {
    if (event.key === WHOS_WHO_KEY || event.key === WHOS_WHO_DAY_KEY || event.key === null) reload();
  });
  win.addEventListener('pageshow', reload);
  render();
  return {
    render, setPhotos,
    setLanguage(next) { lang = next === 'en' ? 'en' : 'ml'; render(); },
    setCalmMode() { render(); },
  };
}
