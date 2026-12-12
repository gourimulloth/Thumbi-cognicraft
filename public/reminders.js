import { DEFAULT_PITCH, DEFAULT_RATE, speak } from './speech.js';
import { isThumbiPaused, watchThumbiPause } from './quiet-mode.js';

const REMINDERS_KEY = 'thumbi-reminders';
const FIRED_KEY = 'thumbi-reminders-fired';
const LOG_KEY = 'thumbi-reminders-taken';
const PENDING_KEY = 'thumbi-reminders-pending';

const COPY = {
  ml: {
    heading: 'മരുന്നും ഭക്ഷണവും ഓർമ്മിപ്പിക്കൽ',
    note: 'ഓർമ്മിപ്പിക്കലിനായി ഈ പേജ് തുറന്നും ശബ്ദം ഓണായും വേണം.',
    kindLabel: 'എന്ത് ഓർമ്മിപ്പിക്കണം?',
    medicine: 'മരുന്ന്',
    meal: 'ഭക്ഷണം',
    timeLabel: 'സമയം',
    add: 'ഓർമ്മിപ്പിക്കൽ ചേർക്കൂ',
    savedHeading: 'എന്റെ ഓർമ്മിപ്പിക്കലുകൾ',
    logHeading: 'ഇന്നത്തെ രേഖ',
    empty: 'ഇതുവരെ ഓർമ്മിപ്പിക്കലുകൾ ചേർത്തിട്ടില്ല.',
    remove: 'നീക്കം ചെയ്യൂ',
    noLog: 'ഇന്ന് ഒന്നും രേഖപ്പെടുത്തിയിട്ടില്ല.',
    takenMedicine: 'ഞാൻ മരുന്ന് കഴിച്ചു',
    takenMeal: 'ഞാൻ ഭക്ഷണം കഴിച്ചു',
    notYet: 'ഇപ്പോൾ വേണ്ട',
    alertTitle: 'ഓർമ്മിപ്പിക്കൽ',
    alertMedicine: 'മരുന്ന് കഴിക്കേണ്ട സമയമായി. കഴിച്ചോ?',
    alertMeal: 'ഭക്ഷണ സമയമായി. ഭക്ഷണം കഴിച്ചോ?',
    spokenMedicine: 'മരുന്ന് കഴിക്കേണ്ട സമയമായി. കഴിച്ചോ?',
    spokenMeal: 'ഭക്ഷണ സമയമായി. ഭക്ഷണം കഴിച്ചോ?',
    logMedicine: 'മരുന്ന് കഴിച്ചു',
    logMeal: 'ഭക്ഷണം കഴിച്ചു',
    speechError: 'ശബ്ദം കേൾപ്പിക്കാനായില്ല. ഓർമ്മിപ്പിക്കൽ ഇവിടെ വായിക്കാം.',
    missingVoice: 'ഈ ഉപകരണത്തിൽ മലയാള ശബ്ദമില്ല. ഓർമ്മിപ്പിക്കൽ ഇവിടെ വായിക്കാം.',
  },
  en: {
    heading: 'Medicine and meal reminders',
    note: 'Keep Thumbi open with sound on for reminders.',
    kindLabel: 'What should Thumbi remind you about?',
    medicine: 'Medicine',
    meal: 'Meal',
    timeLabel: 'Time',
    add: 'Add reminder',
    savedHeading: 'My reminders',
    logHeading: "Today's record",
    empty: 'No reminders added yet.',
    remove: 'Remove',
    noLog: 'Nothing recorded today.',
    takenMedicine: 'I took it',
    takenMeal: 'I ate',
    notYet: 'Not yet',
    alertTitle: 'Reminder',
    alertMedicine: "It's time for your medicine. Have you taken it?",
    alertMeal: "It's time for your meal. Have you eaten?",
    spokenMedicine: "It's time for your medicine. Have you taken it?",
    spokenMeal: "It's time for your meal. Have you eaten?",
    logMedicine: 'Medicine taken',
    logMeal: 'Meal eaten',
    speechError: 'Audio could not play. You can read the reminder here.',
    missingVoice: 'No compatible voice is available. You can read the reminder here.',
  },
};

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOccurrenceKey(reminderId, date = new Date()) {
  return `${localDateKey(date)}:${reminderId}`;
}

export function createTakenRecord(reminder, date = new Date()) {
  if (!reminder || !['medicine', 'meal'].includes(reminder.kind) || !/^\d{2}:\d{2}$/.test(reminder.time || '')) return null;
  return {
    reminderId: reminder.id,
    kind: reminder.kind,
    time: reminder.time,
    day: localDateKey(date),
    takenAt: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
  };
}

export function isReminderDue(reminder, date = new Date(), fired = []) {
  if (!reminder?.enabled || !/^([01]\d|2[0-3]):[0-5]\d$/.test(reminder.time || '')) return false;
  const now = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  return reminder.time === now && !fired.includes(getOccurrenceKey(reminder.id, date));
}

export function normalizeReminders(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(item => item && typeof item.id === 'string'
    && ['medicine', 'meal'].includes(item.kind)
    && /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)
    && item.enabled !== false)
    .map(item => ({ id: item.id, kind: item.kind, time: item.time, enabled: true }))
    .sort((a, b) => a.time.localeCompare(b.time));
}

function readArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function saveArray(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `rem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatTime(value, language) {
  const [hours, minutes] = value.split(':').map(Number);
  return new Intl.DateTimeFormat(language === 'ml' ? 'ml-IN' : 'en-IN', {
    hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(new Date(2000, 0, 1, hours, minutes));
}

function text(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value;
  return element;
}

export function initReminders({ language = 'ml', getVoiceSettings = () => ({ voiceURI: '', pitch: DEFAULT_PITCH, rate: DEFAULT_RATE }), beforeAlert = () => {}, onChange = () => {}, canAlert = () => true } = {}) {
  const $ = id => document.getElementById(id);
  const form = $('reminder-form');
  if (!$('reminder-dialog')) return { setLanguage() {}, check() {}, destroy() {}, snapshot: () => ({ reminders: [], log: [] }) };

  let currentLanguage = language === 'en' ? 'en' : 'ml';
  let reminders = normalizeReminders(readArray(REMINDERS_KEY));
  let log = readArray(LOG_KEY).filter(entry => entry && /^\d{4}-\d{2}-\d{2}$/.test(entry.day)
    && ['medicine', 'meal'].includes(entry.kind) && /^\d{2}:\d{2}$/.test(entry.time || '')
    && /^\d{2}:\d{2}$/.test(entry.takenAt || ''));
  let activeReminder = null;
  const pending = normalizeReminders(readArray(PENDING_KEY).filter(item => item.day === localDateKey(new Date())));
  const seen = new Set(readArray(FIRED_KEY));
  let audioToken = 0;
  let audioController = null;
  let displayedDay = localDateKey(new Date());
  const dialog = $('reminder-dialog');
  const timer = setInterval(check, 15000);

  function copy() { return COPY[currentLanguage]; }

  function updateCopy() {
    document.querySelectorAll('[data-reminder-copy]').forEach(el => {
      const key = el.dataset.reminderCopy;
      if (key in copy()) el.textContent = copy()[key];
    });
    const options = $('reminder-kind')?.options || [];
    for (const option of options) {
      if (option.value in copy()) option.textContent = copy()[option.value];
    }
    render();
  }

  function render() {
    const list = $('reminder-list');
    const logBox = $('reminder-log');
    if (!list || !logBox) return;
    list.replaceChildren();
    if (!reminders.length) list.append(text('p', 'reminder-empty', copy().empty));
    for (const reminder of reminders) {
      const row = document.createElement('article');
      row.className = 'reminder-item';
      const info = document.createElement('div');
      info.className = 'reminder-item-info';
      info.append(
        text('strong', 'reminder-item-kind', copy()[reminder.kind]),
        text('span', 'reminder-item-time', formatTime(reminder.time, currentLanguage)),
      );
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'action-button danger reminder-remove';
      remove.textContent = copy().remove;
      remove.setAttribute('aria-label', `${copy().remove}: ${copy()[reminder.kind]}, ${formatTime(reminder.time, currentLanguage)}`);
      remove.addEventListener('click', () => {
        reminders = reminders.filter(entry => entry.id !== reminder.id);
        for (let index = pending.length - 1; index >= 0; index--) {
          if (pending[index].id === reminder.id) pending.splice(index, 1);
        }
        saveArray(REMINDERS_KEY, reminders);
        savePending();
        render();
        onChange();
      });
      row.append(info, remove);
      list.append(row);
    }

    logBox.replaceChildren();
    const today = localDateKey(new Date());
    const todaysEntries = log.filter(entry => entry.day === today).sort((a, b) => a.takenAt.localeCompare(b.takenAt));
    if (!todaysEntries.length) logBox.append(text('p', 'reminder-empty', copy().noLog));
    for (const entry of todaysEntries) {
      const line = text('p', 'reminder-log-entry', `${formatTime(entry.takenAt, currentLanguage)} · ${copy()[entry.kind === 'medicine' ? 'logMedicine' : 'logMeal']}`);
      logBox.append(line);
    }
  }

  function reminderText(kind, prefix) {
    return copy()[`${prefix}${kind === 'medicine' ? 'Medicine' : 'Meal'}`];
  }

  function showAlert(reminder) {
    beforeAlert();
    activeReminder = reminder;
    $('reminder-alert-title').textContent = copy().alertTitle;
    $('reminder-alert-text').textContent = reminderText(reminder.kind, 'alert');
    $('reminder-taken').textContent = reminderText(reminder.kind, 'taken');
    $('reminder-not-yet').textContent = copy().notYet;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    speakAlert(reminder.kind);
  }

  async function speakAlert(kind) {
    if (isThumbiPaused()) return;
    audioController?.abort();
    audioController = new AbortController();
    const token = ++audioToken;
    const lang = currentLanguage;
    const settings = getVoiceSettings() || {};
    const note = $('reminder-audio-note');
    const showError = code => {
      if (token !== audioToken) return;
      note.textContent = code === 'missing-voice' ? copy().missingVoice : copy().speechError;
      note.classList.remove('hidden');
    };
    note.classList.add('hidden');
    try {
      await speak({
        text: reminderText(kind, 'spoken'), language: lang,
        voiceURI: settings.voiceURI || '', pitch: settings.pitch ?? DEFAULT_PITCH, rate: settings.rate ?? DEFAULT_RATE,
        volume: settings.volume ?? 1,
        signal: audioController.signal, onFinish: () => {}, onError: showError,
      });
    } catch { showError('speech-error'); }
  }

  function savePending(day = localDateKey(new Date())) { saveArray(PENDING_KEY, pending.map(item => ({ ...item, day }))); }
  function check(date = new Date()) {
    if (isThumbiPaused() && activeReminder) {
      pending.unshift(activeReminder); activeReminder = null;
      audioToken++; audioController?.abort(); window.speechSynthesis?.cancel();
      if (dialog.open) dialog.close();
    }
    const day = localDateKey(date);
    if (displayedDay !== day) {
      displayedDay = day;
      pending.length = 0;
      render();
    }
    const fired = [...new Set([...seen, ...readArray(FIRED_KEY)])]
      .filter(key => typeof key === 'string' && key.startsWith(`${day}:`));
    for (const reminder of reminders) {
      if (!isReminderDue(reminder, date, fired)) continue;
      const key = getOccurrenceKey(reminder.id, date);
      fired.push(key);
      seen.add(key);
      pending.push(reminder);
    }
    saveArray(FIRED_KEY, fired);
    if (!isThumbiPaused() && !activeReminder && pending.length && canAlert()) showAlert(pending.shift());
    savePending(day);
  }

  $('reminder-taken')?.addEventListener('click', () => {
    if (!activeReminder) return;
    log.push(createTakenRecord(activeReminder));
    saveArray(LOG_KEY, log.slice(-300));
    onChange();
    activeReminder = null;
    audioToken += 1;
    audioController?.abort();
    window.speechSynthesis?.cancel();
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    render();
    check();
  });

  function dismissWithoutRecord() {
    if (!activeReminder) return;
    activeReminder = null;
    audioToken += 1;
    audioController?.abort();
    window.speechSynthesis?.cancel();
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    check();
  }

  $('reminder-not-yet')?.addEventListener('click', dismissWithoutRecord);
  dialog?.addEventListener('cancel', () => {
    activeReminder = null;
    audioToken += 1;
    audioController?.abort();
    window.speechSynthesis?.cancel();
  });

  form?.addEventListener('submit', event => {
    event.preventDefault();
    const kind = $('reminder-kind').value;
    const time = $('reminder-time').value;
    if (!['medicine', 'meal'].includes(kind) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return;
    reminders = normalizeReminders([...reminders, { id: makeId(), kind, time, enabled: true }]);
    saveArray(REMINDERS_KEY, reminders);
    form.reset();
    onChange();
    render();
    check();
  });

  function setLanguage(next) {
    const changed = currentLanguage !== (next === 'en' ? 'en' : 'ml');
    currentLanguage = next === 'en' ? 'en' : 'ml';
    updateCopy();
    if (activeReminder) {
      $('reminder-alert-title').textContent = copy().alertTitle;
      $('reminder-alert-text').textContent = reminderText(activeReminder.kind, 'alert');
      $('reminder-taken').textContent = reminderText(activeReminder.kind, 'taken');
      $('reminder-not-yet').textContent = copy().notYet;
      if (changed) {
        audioToken += 1;
        audioController?.abort();
        window.speechSynthesis?.cancel();
        speakAlert(activeReminder.kind);
      }
    }
  }

  function reloadSchedules() {
    reminders = normalizeReminders(readArray(REMINDERS_KEY));
    log = readArray(LOG_KEY).filter(entry => entry && /^\d{4}-\d{2}-\d{2}$/.test(entry.day)
      && ['medicine', 'meal'].includes(entry.kind) && /^\d{2}:\d{2}$/.test(entry.time || '')
      && /^\d{2}:\d{2}$/.test(entry.takenAt || ''));
    render();
    check();
  }
  const visible = () => { if (!document.hidden) reloadSchedules(); };
  const storageChanged = event => {
    if ([REMINDERS_KEY, LOG_KEY, FIRED_KEY].includes(event.key)) reloadSchedules();
  };
  const unwatchPause = watchThumbiPause(() => check());
  function destroy() {
    unwatchPause();
    clearInterval(timer); audioToken += 1; audioController?.abort();
    document.removeEventListener('visibilitychange', visible);
    window.removeEventListener?.('storage', storageChanged);
  }
  document.addEventListener('visibilitychange', visible);
  window.addEventListener?.('storage', storageChanged);
  updateCopy();
  check();
  return { setLanguage, check, destroy, snapshot: () => ({ reminders: reminders.map(item => ({ ...item })), log: log.map(item => ({ ...item })) }) };
}
