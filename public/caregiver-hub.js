import { MOOD_KEY, MOOD_LABELS, moodDay, moodStorage } from './mood.js';
import { LOCAL_RECALL_KEY, isPublishedLink, readLocalGlance } from './glance-data.js';

export const HUB_COPY = {
  en: {
    hub: 'Caregiver hub', prototypeBanner: 'Sample data and prototype only. Not medical care.',
    glance: 'Today at a glance', open: 'Open', viewDetails: 'View details', back: '← Back',
    sample: 'Sample', demo: 'Demo', demoWarning: 'Tests may send Telegram messages; the fall test waits 30 seconds.',
    routineTitle: 'Routine and reminders', routineDescription: 'Schedules and alerts',
    importantTitle: 'Important things', importantDescription: 'Three short facts',
    photosTitle: 'Family photos and Who’s who', photosDescription: 'Stories and familiar faces',
    musicTitle: 'Music', musicDescription: 'Up to five song links',
    notesTitle: 'My Day notes', notesDescription: 'A fictional day’s notes',
    settingsTitle: 'Calm time, voice and volume', settingsDescription: 'Calm and audio controls',
    profileTitle: 'Profile and emergency contacts', profileDescription: 'Read-only sample details',
    summaryTitle: 'Family summary and Telegram status', summaryDescription: 'Reporting and delivery',
    privacyTitle: 'Data and privacy', memoryTitle: 'Memory details', security: 'Security', calmTime: 'Calm time',
    moodLabel: 'Mood today', medicinesLabel: 'Medicines confirmed', memoryLabel: 'Memory indicator', summaryLabel: 'Summary status',
    moodCaption: 'Today’s selected mood', medicinesCaption: 'Not verified taken', memoryCaption: 'Weekly, not a diagnosis', summaryCaption: 'Daily Telegram message',
    notRecorded: 'Not recorded', unknown: 'Unknown', notAssessed: 'Not assessed', notSent: 'Not sent', sent: 'Sent',
    failed: 'Not sent', uncertain: 'Uncertain', sending: 'Sending', retrying: 'Pending', loading: 'Loading', unavailable: 'Unavailable',
    notRecordedToday: 'Not recorded today', noReminders: 'No reminders today', noChecks: 'No checks yet',
    confirmedCount: (confirmed, total) => `${confirmed} of ${total} confirmed`,
    telegramUnavailable: 'Telegram not available on this link', sentToday: 'Sent today', notSentToday: 'Not sent today',
    unavailableCaption: 'Local reporting is unavailable', loadingCaption: 'Checking existing records',
    green: 'Green', yellow: 'Yellow', red: 'Red', memoryCaution: 'Changes to discuss with a doctor, not a diagnosis.',
    locked: 'Locked', autoLock: time => `Auto-lock after ${time} idle`,
  },
  ml: {
    hub: 'പരിപാലക കേന്ദ്രം', prototypeBanner: 'മാതൃകാ വിവരങ്ങളും പരീക്ഷണവും മാത്രം. വൈദ്യപരിചരണമല്ല.',
    glance: 'ഇന്നത്തെ വിവരങ്ങൾ', open: 'തുറക്കൂ', viewDetails: 'വിശദമായി കാണൂ', back: '← മടങ്ങൂ',
    sample: 'മാതൃക', demo: 'പരീക്ഷണം', demoWarning: 'പരീക്ഷണങ്ങൾ ടെലഗ്രാം സന്ദേശം അയച്ചേക്കാം; വീഴ്ച പരീക്ഷണം 30 സെക്കൻഡ് കാത്തിരിക്കും.',
    routineTitle: 'ദിനചര്യയും ഓർമ്മിപ്പിക്കലും', routineDescription: 'സമയവും ഓർമ്മിപ്പിക്കലും',
    importantTitle: 'ഓർക്കേണ്ട കാര്യങ്ങൾ', importantDescription: 'മൂന്ന് ചെറിയ കാര്യങ്ങൾ',
    photosTitle: 'ചിത്രങ്ങളും ആളുകളും', photosDescription: 'ഓർമ്മകളും മുഖങ്ങളും',
    musicTitle: 'പാട്ട്', musicDescription: 'അഞ്ച് പാട്ടുകളുടെ കണ്ണികൾ',
    notesTitle: 'എന്റെ ദിവസക്കുറിപ്പ്', notesDescription: 'ദിവസത്തെ കുറിപ്പുകൾ',
    settingsTitle: 'ശാന്തസമയം, ശബ്ദം', settingsDescription: 'ശാന്തതയും ശബ്ദവും',
    profileTitle: 'വിവരം, അടിയന്തര ബന്ധങ്ങൾ', profileDescription: 'സാങ്കൽപ്പിക വിവരങ്ങൾ',
    summaryTitle: 'കുടുംബ വിവരം, ടെലഗ്രാം', summaryDescription: 'സന്ദേശം അയച്ച നില',
    privacyTitle: 'വിവരങ്ങളും സ്വകാര്യതയും', memoryTitle: 'ഓർമ്മ സൂചകത്തിന്റെ വിശദാംശങ്ങൾ', security: 'സുരക്ഷ', calmTime: 'ശാന്തസമയം',
    moodLabel: 'ഇന്നത്തെ മനോഭാവം', medicinesLabel: 'മരുന്ന് സ്ഥിരീകരണങ്ങൾ', memoryLabel: 'ഓർമ്മ സൂചകം', summaryLabel: 'സന്ദേശത്തിന്റെ നില',
    moodCaption: 'ഇന്നത്തെ തിരഞ്ഞെടുപ്പ്', medicinesCaption: 'കഴിച്ചതിന്റെ തെളിവല്ല', memoryCaption: 'രോഗനിർണയമല്ല', summaryCaption: 'ദിവസേനയുള്ള ടെലഗ്രാം വിവരം',
    notRecorded: 'രേഖപ്പെടുത്തിയിട്ടില്ല', unknown: 'അറിയില്ല', notAssessed: 'വിലയിരുത്തിയിട്ടില്ല', notSent: 'അയച്ചിട്ടില്ല', sent: 'അയച്ചു',
    failed: 'അയച്ചിട്ടില്ല', uncertain: 'ഉറപ്പില്ല', sending: 'അയയ്ക്കുന്നു', retrying: 'കാത്തിരിക്കുന്നു', loading: 'വിവരം നോക്കുന്നു', unavailable: 'ലഭ്യമല്ല',
    notRecordedToday: 'ഇന്ന് രേഖപ്പെടുത്തിയിട്ടില്ല', noReminders: 'ഇന്ന് ഓർമ്മിപ്പിക്കലുകളില്ല', noChecks: 'ഇതുവരെ ചോദ്യക്കൂട്ടങ്ങളില്ല',
    confirmedCount: (confirmed, total) => `${total} എണ്ണത്തിൽ ${confirmed} സ്ഥിരീകരിച്ചു`,
    telegramUnavailable: 'ഈ കണ്ണിയിൽ ടെലഗ്രാം ലഭ്യമല്ല', sentToday: 'ഇന്ന് അയച്ചു', notSentToday: 'ഇന്ന് അയച്ചിട്ടില്ല',
    unavailableCaption: 'ഈ കമ്പ്യൂട്ടറിലെ വിവര സേവനം ലഭ്യമല്ല', loadingCaption: 'നിലവിലുള്ള രേഖകൾ നോക്കുന്നു',
    green: 'പച്ച', yellow: 'മഞ്ഞ', red: 'ചുവപ്പ്', memoryCaution: 'ഡോക്ടറുമായി ചർച്ച ചെയ്യേണ്ട മാറ്റങ്ങൾ; രോഗനിർണയമല്ല.',
    locked: 'പൂട്ടിയിരിക്കുന്നു', autoLock: time => `${time} ഒന്നും ചെയ്യാതിരുന്നാൽ പൂട്ടും`,
  },
};

// Display saved browser choices/counts and existing server status. Never claim a test is daily delivery.
export function caregiverGlance(language, state, { loading = false, error = false, local = {}, published = false } = {}) {
  const copy = HUB_COPY[language === 'en' ? 'en' : 'ml'];
  const weekly = !error && state?.weekly || local.weekly;
  const color = weekly && ['green', 'yellow', 'red'].includes(weekly.color) && Number.isFinite(weekly.score) ? weekly.color : null;
  const moodValue = local.mood || (!error && state?.today?.mood);
  const mood = MOOD_LABELS[language === 'en' ? 'en' : 'ml'][moodValue];
  const face = { good: '☺', okay: '😐', low: '☹' }[moodValue];
  const medicines = local.medicines || { confirmed: 0, total: 0 };
  const status = !error && state?.summary?.status;
  const telegram = !published && !error && state?.configured && state?.storageReady;
  const summary = published ? copy.telegramUnavailable : status === 'sent' && telegram ? copy.sentToday
    : telegram && ['uncertain', 'sending', 'retrying'].includes(status) ? copy[status] : copy.notSentToday;
  return {
    mood: { value: mood ? `${face} ${mood}` : copy.notRecordedToday, caption: copy.moodCaption },
    medicines: { value: medicines.total ? copy.confirmedCount(medicines.confirmed, medicines.total) : copy.noReminders, caption: copy.medicinesCaption },
    memory: { value: color ? `${weekly.score}/100` : local.checks ? copy.notAssessed : copy.noChecks,
      caption: color ? `${copy[color]} · ${copy.memoryCaption}` : copy.memoryCaption, indicator: color || 'unknown' },
    summary: { value: summary, caption: loading && !published ? copy.loadingCaption : !telegram && !published ? copy.unavailableCaption : copy.summaryCaption,
      indicator: summary === copy.sentToday ? 'green' : 'unknown' },
  };
}

export function initCaregiverHub({ getLanguage, getGate, document: doc = document, window: win = window,
  storage = moodStorage(), clock = () => new Date() } = {}) {
  const $ = id => doc.getElementById(id);
  const sections = [...doc.querySelectorAll('[data-hub-section]')];
  const openers = [...doc.querySelectorAll('[data-hub-open]')];
  const panel = $('hub-panel'), scrim = $('hub-panel-scrim');
  let active = '', opener = null, state = null, status = { loading: true }, timer = null;
  const copy = () => HUB_COPY[getLanguage() === 'en' ? 'en' : 'ml'];
  const title = name => copy()[`${name}Title`] || copy().hub;
  function positionPanel() {
    const toolbar = $('hub-toolbar');
    if (panel.open && toolbar?.getBoundingClientRect && panel.style) panel.style.top = `${Math.max(8, toolbar.getBoundingClientRect().bottom + 12)}px`;
  }
  function renderTimer() {
    const gate = getGate();
    const seconds = gate?.remainingIdleSeconds ?? 120;
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    $('hub-lock-timer').textContent = gate?.unlocked ? copy().autoLock(time) : copy().locked;
    positionPanel();
  }
  function render() {
    for (const node of doc.querySelectorAll('[data-hub-copy]')) {
      const value = copy()[node.dataset.hubCopy];
      if (typeof value === 'string') node.textContent = value;
    }
    for (const node of openers) {
      const name = node.dataset.hubOpen;
      node.setAttribute('aria-label', `${name === 'memory' ? copy().viewDetails : copy().open}: ${title(name)}`);
    }
    $('hub-panel-title').textContent = title(active);
    renderGlance();
    renderTimer();
  }
  function renderGlance() {
    const date = clock();
    const current = state?.day && state.day !== moodDay(date) ? null : state;
    const glance = caregiverGlance(getLanguage(), current, { ...status, local: readLocalGlance(storage, date),
      published: isPublishedLink(win.location?.hostname) });
    for (const [name, item] of Object.entries(glance)) {
      $(`hub-${name}-value`).textContent = item.value;
      $(`hub-${name}-caption`).textContent = item.caption;
      $(`hub-${name}-caption`).setAttribute('title', item.caption);
      $(`hub-${name}-card`).setAttribute('data-indicator', item.indicator || 'unknown');
    }
  }
  function close({ restoreFocus = true } = {}) {
    if (panel.open) panel.close();
    scrim.classList.add('hidden');
    for (const section of sections) section.classList.add('hidden');
    for (const node of openers) node.setAttribute('aria-expanded', 'false');
    active = '';
    if (restoreFocus && getGate()?.unlocked) opener?.focus({ preventScroll: true });
    opener = null;
  }
  const blockingDialog = () => ['caregiver-dialog', 'caregiver-reset-dialog', 'reminder-dialog', 'fall-dialog'].some(id => $(id)?.open);
  function open(name, button) {
    if (!getGate()?.unlocked || blockingDialog() || !sections.some(section => section.dataset.hubSection === name)) return;
    active = name; opener = button;
    for (const section of sections) section.classList.toggle('hidden', section.dataset.hubSection !== name);
    for (const node of openers) node.setAttribute('aria-expanded', String(node === button));
    render(); scrim.classList.remove('hidden');
    $('hub-toolbar')?.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    if (!panel.open) panel.show(); // Modeless: the sticky Pause/Lock toolbar remains available.
    positionPanel();
    $('hub-panel-title').focus({ preventScroll: true });
  }
  for (const node of openers) node.addEventListener('click', () => open(node.dataset.hubOpen, node));
  $('hub-panel-back').addEventListener('click', () => close());
  scrim.addEventListener('click', () => close());
  doc.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && panel.open && !blockingDialog()) { event.preventDefault(); close(); }
  });
  function startTimer() { if (timer === null) timer = setInterval(() => { renderTimer(); if (!doc.hidden) renderGlance(); }, 1000); }
  win.addEventListener('pagehide', () => { close({ restoreFocus: false }); clearInterval(timer); timer = null; });
  win.addEventListener('pageshow', () => { render(); startTimer(); });
  win.addEventListener('storage', event => { if ([MOOD_KEY, LOCAL_RECALL_KEY, 'thumbi-reminders', 'thumbi-reminders-taken', null].includes(event.key)) renderGlance(); });
  win.addEventListener('thumbi-local-care-change', renderGlance);
  win.addEventListener('focus', renderGlance);
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) renderGlance(); });
  win.addEventListener('resize', positionPanel);
  win.addEventListener('scroll', positionPanel, { passive: true });
  render(); startTimer();
  return { render, close, get activeSection() { return active; }, update(next, options = {}) { state = next; status = options; render(); } };
}
