export const ROUTINE_KEY = 'thumbi-daily-routine';

export const ROUTINE_COPY = {
  ml: {
    heading: 'ദിവസചര്യ',
    note: 'ഇത് അലാറമല്ല; വിവരങ്ങൾ ഈ ബ്രൗസറിൽ മാത്രം സൂക്ഷിക്കും. കാര്യം തിരഞ്ഞെടുത്ത ഭാഷയിൽ എഴുതൂ. മറ്റേ ഭാഷയിലും പേര് വേണമെങ്കിൽ അതിലേക്ക് മാറി തിരുത്താം.',
    unnamed: 'ദിവസചര്യയിലെ കാര്യം',
    titleLabel: 'എന്താണ് ചെയ്യേണ്ടത്?',
    titlePlaceholder: 'ഉദാ: നടക്കാൻ പോകുക',
    timeLabel: 'സമയം',
    add: 'ദിവസചര്യ ചേർക്കൂ',
    save: 'മാറ്റം സൂക്ഷിക്കൂ',
    cancel: 'വേണ്ട',
    edit: 'തിരുത്തൂ',
    remove: 'നീക്കൂ',
    sample: 'മാതൃക',
    empty: 'ദിവസചര്യ ഇനങ്ങളില്ല. ഒരു കാര്യം ചേർക്കാം.',
    added: 'ദിവസചര്യ ചേർത്തു.',
    saved: 'മാറ്റം സൂക്ഷിച്ചു.',
    removed: 'ദിവസചര്യ നീക്കി.',
    invalid: 'ഒരു കാര്യവും സമയവും നൽകൂ.',
    storageError: 'ഈ ബ്രൗസറിൽ മാറ്റം സൂക്ഷിക്കാനായില്ല.',
    cardTitle: 'ഇപ്പോൾ / അടുത്തത്',
    now: 'ഇപ്പോൾ',
    next: 'അടുത്തത്',
    noCurrent: 'ഇപ്പോൾ നിശ്ചയിച്ച കാര്യമില്ല',
    noNext: 'അടുത്ത കാര്യമില്ല',
    tomorrow: 'നാളെ',
    tap: 'കേൾക്കാൻ ഈ കാർഡിൽ തൊടൂ',
    noRoutineSpeech: 'ദിവസചര്യയിൽ ഇനങ്ങളില്ല.',
    readNow: 'ഇപ്പോൾ',
    readNext: 'അടുത്തത്',
    noCurrentSpeech: 'ഇപ്പോൾ നിശ്ചയിച്ച കാര്യമില്ല.',
    noNextSpeech: 'അടുത്ത കാര്യമില്ല.',
  },
  en: {
    heading: 'Daily routine',
    note: 'Not an alarm; items stay in this browser. Write the activity in the selected language. To name it in the other language too, switch languages and edit it.',
    unnamed: 'Routine item',
    titleLabel: 'What is the activity?',
    titlePlaceholder: 'e.g. Go for a walk',
    timeLabel: 'Time',
    add: 'Add routine item',
    save: 'Save changes',
    cancel: 'Cancel',
    edit: 'Edit',
    remove: 'Delete',
    sample: 'Sample',
    empty: 'No routine items yet. Add one to get started.',
    added: 'Routine item added.',
    saved: 'Routine item updated.',
    removed: 'Routine item deleted.',
    invalid: 'Please enter an activity and a time.',
    storageError: 'Could not save this change in the browser.',
    cardTitle: 'Now / Next',
    now: 'Now',
    next: 'Next',
    noCurrent: 'Nothing scheduled right now',
    noNext: 'No next item',
    tomorrow: 'Tomorrow',
    tap: 'Tap this card to hear it',
    noRoutineSpeech: 'There are no routine items.',
    readNow: 'Now',
    readNext: 'Next',
    noCurrentSpeech: 'Nothing is scheduled right now.',
    noNextSpeech: 'There is no next item.',
  },
};

const SAMPLE_ROUTINES = [
  { id: 'sample-breakfast', label: { ml: 'പ്രഭാതഭക്ഷണം', en: 'Breakfast' }, time: '08:00', sample: true },
  { id: 'sample-tablet', label: { ml: 'ഗുളിക', en: 'Tablet' }, time: '09:00', sample: true },
  { id: 'sample-walk', label: { ml: 'നടത്തം', en: 'Walk' }, time: '17:00', sample: true },
  { id: 'sample-family-call', label: { ml: 'വീട്ടുകാരെ വിളിക്കുക', en: 'Call family' }, time: '20:00', sample: true },
];

const validTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const validLabel = value => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 80;
const copySamples = () => SAMPLE_ROUTINES.map(item => ({ ...item, label: { ...item.label } }));

export function normalizeRoutineItems(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.filter(item => {
    const valid = item && typeof item.id === 'string' && item.id.length > 0 && item.id.length <= 100
      && validTime(item.time) && !seen.has(item.id) && (item.label && typeof item.label === 'object'
        && (validLabel(item.label.ml) || validLabel(item.label.en)));
    if (valid) seen.add(item.id);
    return valid;
  })
    .map(item => {
      const label = {
        ml: validLabel(item.label.ml) ? item.label.ml.trim() : '',
        en: validLabel(item.label.en) ? item.label.en.trim() : '',
      };
      return { id: item.id, label, time: item.time, sample: item.sample === true };
    })
    .sort((a, b) => a.time.localeCompare(b.time) || labelForRoutine(a, 'en').localeCompare(labelForRoutine(b, 'en')));
}

export function labelForRoutine(item, language = 'en') {
  const selected = language === 'en' ? 'en' : 'ml';
  return item?.label?.[selected] || ROUTINE_COPY[selected].unnamed;
}

export function readRoutineItems(storage = globalThis.localStorage) {
  try {
    const saved = storage?.getItem(ROUTINE_KEY);
    if (saved === null || saved === undefined) {
      const samples = copySamples();
      storage?.setItem(ROUTINE_KEY, JSON.stringify(samples));
      return samples;
    }
    return normalizeRoutineItems(JSON.parse(saved));
  } catch {
    return copySamples();
  }
}

export function writeRoutineItems(items, storage = globalThis.localStorage) {
  const normalized = normalizeRoutineItems(items);
  try {
    if (!storage) return { ok: false, items: normalized };
    storage.setItem(ROUTINE_KEY, JSON.stringify(normalized));
    return { ok: true, items: normalized };
  } catch {
    return { ok: false, items: normalized };
  }
}

export function formatRoutineTime(value, language = 'en') {
  if (!validTime(value)) return '';
  const [hours, minutes] = value.split(':').map(Number);
  if (language === 'ml') {
    const period = hours < 6 ? 'പുലർച്ചെ' : hours < 12 ? 'രാവിലെ' : hours < 16 ? 'ഉച്ചയ്ക്ക്' : hours < 19 ? 'വൈകിട്ട്' : 'രാത്രി';
    return `${period} ${hours % 12 || 12}:${String(minutes).padStart(2, '0')}`;
  }
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(new Date(2020, 0, 1, hours, minutes));
}

export function getNowNext(items, date = new Date()) {
  const list = normalizeRoutineItems(items);
  if (!list.length) return { now: null, next: null, nextTomorrow: false };
  const currentMinutes = date.getHours() * 60 + date.getMinutes();
  const itemMinutes = item => Number(item.time.slice(0, 2)) * 60 + Number(item.time.slice(3));
  const earlier = list.filter(item => itemMinutes(item) <= currentMinutes);
  const upcoming = list.find(item => itemMinutes(item) > currentMinutes);
  return {
    now: earlier.at(-1) || null,
    next: upcoming || list[0],
    nextTomorrow: !upcoming,
  };
}

export function routineSpeechText(items, date = new Date(), language = 'en') {
  const copy = ROUTINE_COPY[language === 'en' ? 'en' : 'ml'];
  const { now, next, nextTomorrow } = getNowNext(items, date);
  if (!now && !next) return copy.noRoutineSpeech;
  const describe = item => `${labelForRoutine(item, language)}${item.sample ? `, ${copy.sample}` : ''}, ${formatRoutineTime(item.time, language)}`;
  const nowText = now ? describe(now) : copy.noCurrentSpeech;
  const nextText = next
    ? `${nextTomorrow ? `${copy.tomorrow}, ` : ''}${describe(next)}`
    : copy.noNextSpeech;
  return `${copy.readNow}: ${nowText.replace(/[.।]+$/, '')}. ${copy.readNext}: ${nextText.replace(/[.।]+$/, '')}.`;
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `routine-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function initFamilyRoutine({ language = 'ml', document: doc = document, storage = globalThis.localStorage, window: win = window } = {}) {
  const $ = id => doc.getElementById(id);
  const titleInput = $('routine-title');
  const timeInput = $('routine-time');
  const form = $('routine-form');
  const listElement = $('routine-list');
  if (!titleInput || !timeInput || !form || !listElement) return { setLanguage() {}, render() {}, get items() { return []; } };

  let currentLanguage = language === 'en' ? 'en' : 'ml';
  let items = readRoutineItems(storage);
  let editingId = null;
  const copy = () => ROUTINE_COPY[currentLanguage];

  function updateCopy() {
    $('routine-heading').textContent = copy().heading;
    $('routine-note').textContent = copy().note;
    $('routine-title-label').textContent = copy().titleLabel;
    titleInput.placeholder = copy().titlePlaceholder;
    $('routine-time-label').textContent = copy().timeLabel;
    $('routine-submit').textContent = editingId ? copy().save : copy().add;
    $('routine-cancel').textContent = copy().cancel;
    $('routine-cancel').classList.toggle('hidden', !editingId);
  }

  function resetForm() {
    editingId = null;
    titleInput.value = '';
    timeInput.value = '';
    updateCopy();
  }

  function render() {
    listElement.replaceChildren();
    if (!items.length) {
      const empty = doc.createElement('p');
      empty.className = 'routine-empty';
      empty.textContent = copy().empty;
      listElement.appendChild(empty);
      return;
    }
    for (const item of items) {
      const row = doc.createElement('article');
      row.className = 'routine-item';
      const info = doc.createElement('div');
      info.className = 'routine-item-info';
      const name = doc.createElement('strong');
      name.className = 'routine-item-name';
      name.textContent = labelForRoutine(item, currentLanguage);
      const time = doc.createElement('span');
      time.className = 'routine-item-time';
      time.textContent = formatRoutineTime(item.time, currentLanguage);
      info.append(name, time);
      if (item.sample) {
        const badge = doc.createElement('span');
        badge.className = 'sample-pill';
        badge.textContent = copy().sample;
        info.appendChild(badge);
      }
      row.appendChild(info);

      const actions = doc.createElement('div');
      actions.className = 'routine-item-actions';
      const edit = doc.createElement('button');
      edit.type = 'button';
      edit.className = 'action-button routine-edit';
      edit.textContent = copy().edit;
      edit.setAttribute('aria-label', `${copy().edit}: ${labelForRoutine(item, currentLanguage)}`);
      edit.addEventListener('click', () => {
        editingId = item.id;
        titleInput.value = item.label[currentLanguage] || '';
        timeInput.value = item.time;
        $('routine-status').textContent = '';
        updateCopy();
        titleInput.focus();
      });
      const remove = doc.createElement('button');
      remove.type = 'button';
      remove.className = 'action-button danger routine-delete';
      remove.textContent = copy().remove;
      remove.setAttribute('aria-label', `${copy().remove}: ${labelForRoutine(item, currentLanguage)}`);
      remove.addEventListener('click', () => {
        const result = writeRoutineItems(items.filter(candidate => candidate.id !== item.id), storage);
        if (result.ok) {
          items = result.items;
          if (editingId === item.id) resetForm();
        }
        $('routine-status').textContent = result.ok ? copy().removed : copy().storageError;
        render();
      });
      actions.append(edit, remove);
      row.appendChild(actions);
      listElement.appendChild(row);
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const label = titleInput.value.trim();
    const time = timeInput.value;
    if (!validLabel(label) || !validTime(time)) {
      $('routine-status').textContent = copy().invalid;
      return;
    }
    const wasEditing = Boolean(editingId);
    const updated = wasEditing
      ? items.map(item => item.id === editingId ? { ...item, label: { ...item.label, [currentLanguage]: label }, time, sample: false } : item)
      : [...items, { id: makeId(), label: { [currentLanguage]: label }, time, sample: false }];
    const result = writeRoutineItems(updated, storage);
    if (result.ok) { items = result.items; resetForm(); }
    $('routine-status').textContent = result.ok ? (wasEditing ? copy().saved : copy().added) : copy().storageError;
    render();
  });

  $('routine-cancel').addEventListener('click', resetForm);
  win.addEventListener('storage', event => {
    if (event.key === ROUTINE_KEY || event.key === null) {
      items = readRoutineItems(storage);
      resetForm();
      render();
    }
  });
  updateCopy();
  render();
  return {
    get items() { return items.map(item => ({ ...item })); },
    setLanguage(next) {
      currentLanguage = next === 'en' ? 'en' : 'ml';
      resetForm();
      $('routine-status').textContent = '';
      render();
    },
    render,
  };
}

export function initTalkRoutine({ getLanguage, speak, document: doc = document, storage = globalThis.localStorage, window: win = window, clock = () => new Date() } = {}) {
  const $ = id => doc.getElementById(id);
  const button = $('routine-card-button');
  if (!button) return { setLanguage() {}, render() {}, setBusy() {}, destroy() {} };

  let currentLanguage = getLanguage?.() === 'en' ? 'en' : 'ml';
  let items = readRoutineItems(storage);
  const copy = () => ROUTINE_COPY[currentLanguage];

  function setSlot(prefix, item, emptyText, tomorrow = false) {
    const name = $(`${prefix}-name`);
    const time = $(`${prefix}-time`);
    const sample = $(`${prefix}-sample`);
    name.textContent = item ? labelForRoutine(item, currentLanguage) : emptyText;
    time.textContent = item ? `${tomorrow ? `${copy().tomorrow} · ` : ''}${formatRoutineTime(item.time, currentLanguage)}` : '';
    sample.textContent = copy().sample;
    sample.classList.toggle('hidden', !item?.sample);
  }

  function render() {
    const { now, next, nextTomorrow } = getNowNext(items, clock());
    $('routine-card-title').textContent = copy().cardTitle;
    $('routine-now-label').textContent = copy().now;
    $('routine-next-label').textContent = copy().next;
    $('routine-card-hint').textContent = copy().tap;
    setSlot('routine-now', now, copy().noCurrent);
    setSlot('routine-next', next, copy().noNext, nextTomorrow);
    const spoken = routineSpeechText(items, clock(), currentLanguage);
    button.setAttribute('aria-label', `${copy().cardTitle}. ${spoken} ${copy().tap}.`);
    button.dataset.speech = spoken;
  }

  function refresh() { items = readRoutineItems(storage); render(); }
  function onStorage(event) {
    if (event.key === ROUTINE_KEY || event.key === null) {
      refresh();
    }
  }
  function onVisible() { if (!doc.hidden) refresh(); }
  button.addEventListener('click', () => { refresh(); speak?.(routineSpeechText(items, clock(), currentLanguage)); });
  win.addEventListener('storage', onStorage);
  win.addEventListener('pageshow', refresh);
  doc.addEventListener('visibilitychange', onVisible);
  let timer = win.setInterval(render, 60_000);
  win.addEventListener('pagehide', () => { win.clearInterval(timer); timer = null; });
  win.addEventListener('pageshow', () => { if (timer === null) timer = win.setInterval(render, 60_000); });
  render();
  return {
    setLanguage(next) { currentLanguage = next === 'en' ? 'en' : 'ml'; render(); },
    render,
    setBusy(busy) { button.disabled = Boolean(busy); },
  };
}
