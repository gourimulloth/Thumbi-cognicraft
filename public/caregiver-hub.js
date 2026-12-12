import { MOOD_LABELS } from './mood.js';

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
    unavailableCaption: 'ഈ കമ്പ്യൂട്ടറിലെ വിവര സേവനം ലഭ്യമല്ല', loadingCaption: 'നിലവിലുള്ള രേഖകൾ നോക്കുന്നു',
    green: 'പച്ച', yellow: 'മഞ്ഞ', red: 'ചുവപ്പ്', memoryCaution: 'ഡോക്ടറുമായി ചർച്ച ചെയ്യേണ്ട മാറ്റങ്ങൾ; രോഗനിർണയമല്ല.',
    locked: 'പൂട്ടിയിരിക്കുന്നു', autoLock: time => `${time} ഒന്നും ചെയ്യാതിരുന്നാൽ പൂട്ടും`,
  },
};

// Display existing status only. No scoring, storage, requests or fabricated records.
export function caregiverGlance(language, state, { loading = false, error = false } = {}) {
  const copy = HUB_COPY[language === 'en' ? 'en' : 'ml'];
  const names = ['mood', 'medicines', 'memory', 'summary'];
  if (loading || error || !state) return Object.fromEntries(names.map(name => [name, {
    value: loading ? copy.loading : copy.unavailable,
    caption: loading ? copy.loadingCaption : copy.unavailableCaption, indicator: 'unknown',
  }]));
  const weekly = state.weekly;
  const color = weekly && ['green', 'yellow', 'red'].includes(weekly.color) && Number.isFinite(weekly.score) ? weekly.color : null;
  const mood = MOOD_LABELS[language === 'en' ? 'en' : 'ml'][state.today?.mood];
  const medicines = state.today?.medicines;
  const status = state.summary?.status;
  return {
    mood: { value: mood || copy.notRecorded, caption: copy.moodCaption },
    medicines: { value: medicines?.known && Number.isFinite(medicines.confirmed) ? String(medicines.confirmed) : copy.unknown, caption: copy.medicinesCaption },
    memory: { value: color ? `${weekly.score}/100` : copy.notAssessed, caption: color ? `${copy[color]} · ${copy.memoryCaption}` : copy.memoryCaption, indicator: color || 'unknown' },
    summary: { value: copy[status] || copy.notSent, caption: copy.summaryCaption, indicator: status === 'sent' ? 'green' : 'unknown' },
  };
}

export function initCaregiverHub({ getLanguage, getGate, document: doc = document, window: win = window } = {}) {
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
    const glance = caregiverGlance(getLanguage(), state, status);
    for (const [name, item] of Object.entries(glance)) {
      $(`hub-${name}-value`).textContent = item.value;
      $(`hub-${name}-caption`).textContent = item.caption;
      $(`hub-${name}-caption`).setAttribute('title', item.caption);
      $(`hub-${name}-card`).setAttribute('data-indicator', item.indicator || 'unknown');
    }
    renderTimer();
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
  function startTimer() { if (timer === null) timer = setInterval(renderTimer, 1000); }
  win.addEventListener('pagehide', () => { close({ restoreFocus: false }); clearInterval(timer); timer = null; });
  win.addEventListener('pageshow', () => { renderTimer(); startTimer(); });
  win.addEventListener('resize', positionPanel);
  win.addEventListener('scroll', positionPanel, { passive: true });
  render(); startTimer();
  return { render, close, get activeSection() { return active; }, update(next, options = {}) { state = next; status = options; render(); } };
}
