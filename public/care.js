// Only enums, counts, timestamps and sanitized recall indicators cross this boundary.
import { MOOD_LABELS, MOOD_VALUES, moodDay, readMoodChoice, saveMoodChoice } from './mood.js';
import { saveLocalRecall } from './glance-data.js';

export const CARE_COPY = {
  en: {
    heading: 'How are you feeling today?', ...MOOD_LABELS.en,
    moodNote: 'Optional. Your choice is included in the family summary.',
    privacy: 'With permission, Thumbi saves local counts for up to 30 days and sends a family summary to Telegram. No recall answers, photos, stories or audio are sent in that summary.',
    telegramHeading: 'Family summary', schedule: 'Every day at 8:00 PM, India time. Keep this computer, Thumbi’s server and internet on. This is not emergency care.',
    connecting: 'Checking the local connection…', ready: 'Telegram credentials saved. Delivery has not been tested.',
    unavailable: 'Local care reporting is unavailable. Nothing is being reported as delivered.',
    notConfigured: 'Telegram is not configured. The family will not receive alerts.',
    stateError: 'Local records could not be opened safely. Sending is disabled.',
    syncing: 'Saving your update…', synced: 'Your update was saved on this computer.',
    syncFailed: 'The update was not saved. Keep this page open to retry. The family summary may be incomplete.',
    noMood: 'Mood: not recorded today.', moodSaved: label => `Today’s mood: ${label}.`,
    demoTools: 'Demo tools', simulate: 'Simulate fall (test)', fallHeading: 'Fall alert simulation',
    fallNote: 'Test only—not fall detection. If you do not respond in 30 seconds, a SIMULATION alert is sent to the family Telegram chat. Internet is needed for your response to reach the server.',
    needsPreview: 'Needs the Telegram preview environment', activeTest: 'Finish the current fall test first.',
    question: 'Are you okay?', fine: 'I’m fine', countdown: seconds => `${seconds} seconds left`,
    starting: 'Starting the test on this computer…', acknowledging: 'Sending your response…',
    startFailed: 'Could not confirm that the test started. Checking the server; do not assume an alert is cancelled.',
    ackFailed: 'Your response did not reach the server in time. An alert may still be sent. Check the status below.',
    reminderBusy: 'Please finish the current reminder before starting a fall test.',
    acknowledged: 'Your response reached the server. No simulation alert will be sent.',
    waiting: 'Waiting for “I’m fine”. Closing this page does not cancel the test.',
    sending: 'Sending the simulation alert…', sent: 'Telegram accepted the SIMULATION alert. This does not mean it was read.',
    failed: 'The simulation alert could not be delivered. Contact family directly if needed.',
    uncertain: 'Delivery is uncertain. Thumbi will not resend automatically. Check Telegram or contact family directly.',
    retrying: 'Telegram rejected delivery temporarily. A limited retry is pending.',
    close: 'Close test result', speechFallback: 'Audio could not play. Please read “Are you okay?” here.',
    summaryNone: 'No daily summary has been sent today.',
    summarySent: 'Telegram accepted today’s summary.', summaryFailed: 'Today’s summary failed. Check the bot and family chat setup.',
    summaryUncertain: 'Today’s summary delivery is uncertain; it will not be automatically resent.',
    summarySending: 'Today’s summary is being sent.', summaryRetrying: 'Today’s summary has a limited retry pending.',
    freshness: time => `Last reminder sync: ${time}.`, noSync: 'Reminder data has not synced today.',
    sendTest: 'Send test summary now',
    testNote: 'Sends a clearly labelled test with the current aggregate indicators to the configured family Telegram chat. At most once per minute; the 8 PM summary is unchanged.',
    testNone: 'No test summary sent today.', testSending: 'Sending the test summary…',
    testSent: 'Telegram accepted the TEST SUMMARY. This does not mean it was read.',
    testFailed: 'The test summary was not delivered. Check the bot and family chat setup.',
    testUncertain: 'Test delivery is uncertain. Check Telegram; it will not be resent automatically.',
    testUnknown: 'Could not confirm delivery. Check Telegram first. A further press reuses the same test request, not a new message.',
    testCooldown: 'Please wait one minute between test summaries.',
    testSyncFailed: 'Test not sent: current updates could not be saved. Keep Thumbi open to sync and try again.',
    medicineSummary: value => value?.known ? `Medicine reminders: ${value.confirmed} confirmed; ${value.unconfirmed} overdue without confirmation. This does not verify medicine-taking.` : 'Medicine reminders: Unknown; no sync today.',
    speechSummary: today => today?.speechKnown ? `Speaking time: approximately ${(today.speechSeconds / 60).toFixed(1)} minutes.` : 'Speaking time: Unknown; browser timing unavailable.',
    memorySummary: value => value ? `Weekly memory indicator: ${value.color} · ${value.score}/100. Changes to discuss with a doctor, not a diagnosis.` : 'Weekly memory indicator: Not assessed.',
  },
  ml: {
    heading: 'ഇന്ന് മനസ്സ് എങ്ങനെയുണ്ട്?', ...MOOD_LABELS.ml,
    moodNote: 'ഇഷ്ടമുണ്ടെങ്കിൽ മാത്രം പറയൂ. വീട്ടുകാർക്കുള്ള വിവരത്തിൽ ഇത് ഉൾപ്പെടും.',
    privacy: 'സമ്മതത്തോടെ, തുമ്പി മുപ്പത് ദിവസം വരെ ഈ കമ്പ്യൂട്ടറിൽ കണക്കുകൾ സൂക്ഷിച്ച് വീട്ടുകാർക്ക് ടെലഗ്രാമിൽ അയയ്ക്കും. ഓർമ്മ ചോദ്യങ്ങളുടെ ഉത്തരങ്ങളോ ചിത്രങ്ങളോ കഥകളോ ശബ്ദമോ അതിൽ അയയ്ക്കില്ല.',
    telegramHeading: 'വീട്ടുകാർക്കുള്ള വിവരം', schedule: 'ദിവസവും ഇന്ത്യൻ സമയം രാത്രി എട്ടിന്. ഈ കമ്പ്യൂട്ടറും തുമ്പിയുടെ സേവനവും ഇന്റർനെറ്റും പ്രവർത്തിക്കണം. ഇത് അടിയന്തര സഹായ സേവനമല്ല.',
    connecting: 'ഈ കമ്പ്യൂട്ടറിലെ ബന്ധം നോക്കുന്നു…', ready: 'ടെലഗ്രാമിനുള്ള വിവരങ്ങൾ സൂക്ഷിച്ചിട്ടുണ്ട്. സന്ദേശം ലഭിക്കുമോ എന്ന് പരീക്ഷിച്ചിട്ടില്ല.',
    unavailable: 'ഈ കമ്പ്യൂട്ടറിലെ വിവര സേവനം ലഭ്യമല്ല. സന്ദേശം അയച്ചതായി പറയുന്നില്ല.',
    notConfigured: 'ടെലഗ്രാം ഒരുക്കിയിട്ടില്ല. വീട്ടുകാർക്ക് അറിയിപ്പ് ലഭിക്കില്ല.',
    stateError: 'രേഖകൾ സുരക്ഷിതമായി തുറക്കാനായില്ല. സന്ദേശം അയയ്ക്കുന്നത് നിർത്തിയിരിക്കുന്നു.',
    syncing: 'വിവരം സൂക്ഷിക്കുന്നു…', synced: 'വിവരം ഈ കമ്പ്യൂട്ടറിൽ സൂക്ഷിച്ചു.',
    syncFailed: 'വിവരം സൂക്ഷിക്കാനായില്ല. വീണ്ടും ശ്രമിക്കാൻ ഈ പേജ് തുറന്നുവെക്കൂ. വീട്ടുകാർക്കുള്ള വിവരം പൂർണ്ണമാകണമെന്നില്ല.',
    noMood: 'ഇന്നത്തെ മനോഭാവം രേഖപ്പെടുത്തിയിട്ടില്ല.', moodSaved: label => `ഇന്നത്തെ മനോഭാവം: ${label}.`,
    demoTools: 'പരീക്ഷണ ഉപകരണങ്ങൾ', simulate: 'വീഴ്ചയുടെ പരീക്ഷണം', fallHeading: 'വീഴ്ച അറിയിപ്പിന്റെ പരീക്ഷണം',
    fallNote: 'പരീക്ഷണം മാത്രം; വീഴ്ച കണ്ടെത്തുന്ന സംവിധാനമല്ല. മുപ്പത് സെക്കൻഡിൽ മറുപടി നൽകിയില്ലെങ്കിൽ വീട്ടുകാർക്ക് പരീക്ഷണ അറിയിപ്പ് ടെലഗ്രാമിൽ അയയ്ക്കും. മറുപടി എത്താൻ ഇന്റർനെറ്റ് വേണം.',
    needsPreview: 'ടെലഗ്രാം പ്രവർത്തിക്കുന്ന പ്രാദേശിക പരീക്ഷണ പേജ് വേണം', activeTest: 'ഇപ്പോഴത്തെ വീഴ്ച പരീക്ഷണം ആദ്യം പൂർത്തിയാക്കൂ.',
    question: 'കുഴപ്പമൊന്നുമില്ലല്ലോ?', fine: 'എനിക്ക് കുഴപ്പമില്ല', countdown: seconds => `${seconds} സെക്കൻഡ് ബാക്കി`,
    starting: 'ഈ കമ്പ്യൂട്ടറിൽ പരീക്ഷണം തുടങ്ങുന്നു…', acknowledging: 'നിങ്ങളുടെ മറുപടി അയയ്ക്കുന്നു…',
    startFailed: 'പരീക്ഷണം തുടങ്ങിയോ എന്ന് ഉറപ്പായില്ല. പരിശോധിക്കുന്നു; അറിയിപ്പ് നിർത്തിയെന്ന് കരുതരുത്.',
    ackFailed: 'നിങ്ങളുടെ മറുപടി സമയത്ത് എത്തിയില്ല. അറിയിപ്പ് അയച്ചേക്കാം. താഴെയുള്ള വിവരം നോക്കൂ.',
    reminderBusy: 'ഈ പരീക്ഷണത്തിന് മുമ്പ് ഇപ്പോഴത്തെ ഓർമ്മിപ്പിക്കൽ പൂർത്തിയാക്കൂ.',
    acknowledged: 'നിങ്ങളുടെ മറുപടി എത്തി. പരീക്ഷണ അറിയിപ്പ് അയയ്ക്കില്ല.',
    waiting: 'മറുപടി കാത്തിരിക്കുന്നു. പേജ് അടച്ചാലും പരീക്ഷണം നിർത്തില്ല.',
    sending: 'പരീക്ഷണ അറിയിപ്പ് അയയ്ക്കുന്നു…', sent: 'പരീക്ഷണ അറിയിപ്പ് ടെലഗ്രാം സ്വീകരിച്ചു. വീട്ടുകാർ വായിച്ചെന്ന് ഉറപ്പില്ല.',
    failed: 'പരീക്ഷണ അറിയിപ്പ് എത്തിക്കാനായില്ല. ആവശ്യമെങ്കിൽ വീട്ടുകാരെ നേരിട്ട് വിളിക്കൂ.',
    uncertain: 'അറിയിപ്പ് എത്തിയോ എന്ന് ഉറപ്പില്ല. വീണ്ടും താനേ അയയ്ക്കില്ല. ടെലഗ്രാം നോക്കൂ, അല്ലെങ്കിൽ വീട്ടുകാരെ വിളിക്കൂ.',
    retrying: 'ടെലഗ്രാമിൽ താൽക്കാലിക തടസ്സം. പരിമിതമായി വീണ്ടും ശ്രമിക്കും.',
    close: 'പരീക്ഷണ ഫലം അടയ്ക്കൂ', speechFallback: 'ശബ്ദം കേൾപ്പിക്കാനായില്ല. മുകളിലുള്ള ചോദ്യം വായിക്കാം.',
    summaryNone: 'ഇന്നത്തെ വിവരം ഇതുവരെ അയച്ചിട്ടില്ല.',
    summarySent: 'ഇന്നത്തെ വിവരം ടെലഗ്രാം സ്വീകരിച്ചു.', summaryFailed: 'ഇന്നത്തെ വിവരം അയയ്ക്കാനായില്ല. ടെലഗ്രാമിലെ ബന്ധം പരിശോധിക്കൂ.',
    summaryUncertain: 'ഇന്നത്തെ വിവരം എത്തിയോ എന്ന് ഉറപ്പില്ല. താനേ വീണ്ടും അയയ്ക്കില്ല.',
    summarySending: 'ഇന്നത്തെ വിവരം അയയ്ക്കുന്നു.', summaryRetrying: 'ഇന്നത്തെ വിവരം അയയ്ക്കാൻ പരിമിതമായി വീണ്ടും ശ്രമിക്കും.',
    freshness: time => `ഓർമ്മിപ്പിക്കൽ വിവരം അവസാനം പുതുക്കിയത്: ${time}.`, noSync: 'ഇന്നത്തെ ഓർമ്മിപ്പിക്കൽ വിവരം ഇതുവരെ പുതുക്കിയിട്ടില്ല.',
    sendTest: 'പരീക്ഷണ സംഗ്രഹം ഇപ്പോൾ അയയ്ക്കൂ',
    testNote: 'ഇപ്പോഴത്തെ സംഗ്രഹ സൂചകങ്ങൾ പരീക്ഷണമെന്ന് വ്യക്തമാക്കിയ സന്ദേശമായി വീട്ടുകാരുടെ ടെലഗ്രാമിലേക്ക് അയയ്ക്കും. മിനിറ്റിൽ ഒരിക്കൽ മാത്രം. രാത്രി എട്ടിന്റെ സന്ദേശം മാറില്ല.',
    testNone: 'ഇന്ന് പരീക്ഷണ സംഗ്രഹം അയച്ചിട്ടില്ല.', testSending: 'പരീക്ഷണ സംഗ്രഹം അയയ്ക്കുന്നു…',
    testSent: 'പരീക്ഷണ സംഗ്രഹം ടെലഗ്രാം സ്വീകരിച്ചു. വായിച്ചെന്ന് ഉറപ്പില്ല.',
    testFailed: 'പരീക്ഷണ സംഗ്രഹം എത്തിയില്ല. ടെലഗ്രാം ബന്ധം പരിശോധിക്കൂ.',
    testUncertain: 'പരീക്ഷണ സംഗ്രഹം എത്തിയോ എന്ന് ഉറപ്പില്ല. ടെലഗ്രാം നോക്കൂ. താനേ വീണ്ടും അയയ്ക്കില്ല.',
    testUnknown: 'അയച്ചോ എന്ന് ഉറപ്പായില്ല. ആദ്യം ടെലഗ്രാം നോക്കൂ. വീണ്ടും തൊട്ടാൽ ഇതേ പരീക്ഷണ അഭ്യർത്ഥനയാണ് ഉപയോഗിക്കുക; പുതിയ സന്ദേശമല്ല.',
    testCooldown: 'പരീക്ഷണങ്ങൾക്കിടയിൽ ഒരു മിനിറ്റ് കാത്തിരിക്കൂ.',
    testSyncFailed: 'പരീക്ഷണ സന്ദേശം അയച്ചില്ല; ഇപ്പോഴത്തെ വിവരങ്ങൾ സൂക്ഷിക്കാനായില്ല. പേജ് തുറന്നുവെച്ച് വിവരം പുതുക്കിയശേഷം വീണ്ടും ശ്രമിക്കൂ.',
    medicineSummary: value => value?.known ? `മരുന്ന് ഓർമ്മിപ്പിക്കലുകൾ: ${value.confirmed} സ്ഥിരീകരിച്ചു; സമയം കഴിഞ്ഞ ${value.unconfirmed} എണ്ണം സ്ഥിരീകരിച്ചിട്ടില്ല. കഴിച്ചതിന്റെ തെളിവല്ല.` : 'മരുന്ന് ഓർമ്മിപ്പിക്കലുകൾ: അറിയില്ല; ഇന്ന് വിവരം പുതുക്കിയിട്ടില്ല.',
    speechSummary: today => today?.speechKnown ? `സംസാര സമയം: ഏകദേശം ${(today.speechSeconds / 60).toFixed(1)} മിനിറ്റ്.` : 'സംസാര സമയം: അറിയില്ല; സമയം ലഭ്യമല്ല.',
    memorySummary: value => value ? `ആഴ്ചയിലെ ഓർമ്മ സൂചകം: ${({ green: 'പച്ച', yellow: 'മഞ്ഞ', red: 'ചുവപ്പ്' })[value.color]} · ${value.score}/100. ഡോക്ടറുമായി ചർച്ച ചെയ്യേണ്ട മാറ്റങ്ങൾ, രോഗനിർണയമല്ല.` : 'ആഴ്ചയിലെ ഓർമ്മ സൂചകം: വിലയിരുത്തിയിട്ടില്ല.',
  },
};

const id = () => globalThis.crypto?.randomUUID?.() || `event-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const localDay = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function reminderOccurrences(snapshot, now = new Date()) {
  const day = localDay(now);
  const log = (snapshot?.log || []).filter(item => item.day === day);
  const occurrences = new Map();
  for (const item of [...(snapshot?.reminders || []), ...log]) {
    if (!item || !['medicine', 'meal'].includes(item.kind) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.time || '')) continue;
    const reminderId = item.reminderId || item.id;
    if (!reminderId) continue;
    const [h, m] = item.time.split(':').map(Number);
    const due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    occurrences.set(`${day}:${reminderId}`, {
      id: `${day}:${reminderId}`, kind: item.kind, dueAt: due.toISOString(),
      taken: log.some(record => record.reminderId === reminderId && record.time === item.time),
    });
  }
  return [...occurrences.values()].slice(0, 100);
}

export function createCareClient({ fetchImpl = (...args) => fetch(...args) } = {}) {
  let token = '';
  return {
    async status() {
      const response = await fetchImpl('/api/care', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('care-unavailable');
      const data = await response.json();
      token = data.csrfToken || '';
      return data;
    },
    async post(path, body) {
      if (!token) await this.status();
      const response = await fetchImpl(path, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Thumbi-Care': token },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        const error = new Error('care-update-failed');
        error.status = response.status;
        throw error;
      }
      return response.json();
    },
  };
}

export function initCare({ language = 'ml', getReminders = () => ({}), beforeFall = () => {}, playPrompt = () => {},
  client = createCareClient(), document: doc = document, clock = () => Date.now(), onFallEnd = () => {}, onStatus = () => {} } = {}) {
  const $ = key => doc.getElementById(key);
  let lang = language;
  let state = null;
  let refreshBusy = false;
  let fallBusy = false;
  let message = 'connecting';
  let warning = '';
  let lastClosed = '';
  let lastPrompted = '';
  let fallDialogRequested = false;
  let fallSnapshotCleared = false;
  let lastPoll = 0;
  let lastSync = 0;
  let dead = false;
  let processing = false;
  let flushRun = null;
  let testBusy = false;
  let testMessage = '';
  let testRequestId = '';
  try { testRequestId = globalThis.sessionStorage?.getItem('thumbi-test-summary-request') || ''; } catch {}
  let pending = [];
  const moodDays = new Map();
  const copy = () => CARE_COPY[lang];
  const ongoing = fall => fall && ['waiting', 'sending', 'retrying'].includes(fall.status);
  const setText = (key, value) => { if ($(key) && $(key).textContent !== value) $(key).textContent = value; };

  function dismissFallDialog(clearState = false) {
    fallDialogRequested = false;
    lastClosed = state?.fall?.id || lastClosed;
    lastPrompted = '';
    warning = '';
    for (const key of ['fall-question', 'fall-countdown', 'fall-result', 'fall-audio-note']) setText(key, '');
    $('fall-fine')?.classList.toggle('hidden', true);
    $('fall-close')?.classList.toggle('hidden', true);
    const dialog = $('fall-dialog');
    if (dialog?.open) {
      if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute?.('open');
    }
    if (clearState && state) state = { ...state, fall: null };
  }

  function handlePageHide() { dismissFallDialog(); }

  function render() {
    for (const el of doc.querySelectorAll('[data-care-copy]')) {
      const text = copy()[el.dataset.careCopy];
      if (typeof text === 'string' && el.textContent !== text) el.textContent = text;
    }
    setText('care-status', copy()[warning || message] || copy().unavailable);
    const mood = readMoodChoice(undefined, new Date(clock())) || state?.today?.mood;
    setText('mood-status', mood ? copy().moodSaved(copy()[mood]) : copy().noMood);
    for (const moodValue of ['good', 'okay', 'low']) $('mood-' + moodValue)?.setAttribute('aria-pressed', String(mood === moodValue));
    if ($('simulate-fall')) $('simulate-fall').disabled = fallBusy || !state?.configured || !state?.storageReady || Boolean(ongoing(state?.fall));
    setText('simulate-fall-reason', !state?.configured || !state?.storageReady ? copy().needsPreview
      : fallBusy ? copy().starting : ongoing(state?.fall) ? copy().activeTest : '');
    const summaries = { sent: 'summarySent', failed: 'summaryFailed', uncertain: 'summaryUncertain', sending: 'summarySending', retrying: 'summaryRetrying' };
    setText('summary-status', copy()[summaries[state?.summary?.status] || 'summaryNone']);
    setText('reminder-sync-status', state?.today?.reminderSyncAt
      ? copy().freshness(new Intl.DateTimeFormat(lang === 'ml' ? 'ml-IN' : 'en-IN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(state.today.reminderSyncAt)))
      : copy().noSync);
    setText('family-medicine-status', copy().medicineSummary(state?.today?.medicines));
    setText('family-speech-status', copy().speechSummary(state?.today));
    setText('family-memory-status', copy().memorySummary(state?.weekly));
    const test = state?.testSummary;
    const testOutcomes = { sent: 'testSent', failed: 'testFailed', uncertain: 'testUncertain', sending: 'testSending' };
    const cooldown = test?.at && clock() - Date.parse(test.at) < 60000;
    setText('test-summary-status', copy()[testMessage || testOutcomes[test?.status] || 'testNone']);
    if ($('send-test-summary')) $('send-test-summary').disabled = testBusy || !state?.configured || !state?.storageReady || Boolean(cooldown) || test?.status === 'sending';
    setText('send-test-summary-reason', !state?.configured || !state?.storageReady ? copy().needsPreview
      : testBusy || test?.status === 'sending' ? copy().testSending : cooldown ? copy().testCooldown : '');
    const fall = state?.fall;
    const dialog = $('fall-dialog');
    if (!dialog || !fall || !fallDialogRequested || (lastClosed === fall.id && !ongoing(fall))) return;
    const active = ongoing(fall);
    if (!dialog.open) {
      if (active) beforeFall();
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    }
    $('fall-question').textContent = copy().question;
    setText('fall-result', [warning ? copy()[warning] : '', copy()[fall.status] || copy().uncertain].filter(Boolean).join(' '));
    const seconds = Math.max(0, Math.ceil((new Date(fall.deadline).getTime() - clock()) / 1000));
    $('fall-countdown').textContent = fall.status === 'waiting' ? copy().countdown(seconds) : '';
    $('fall-fine').disabled = fallBusy || fall.status !== 'waiting' || seconds === 0;
    $('fall-fine').classList.toggle('hidden', fall.status !== 'waiting');
    $('fall-close').classList.toggle('hidden', active);
    if (fall.status === 'waiting' && lastPrompted !== `${fall.id}:${lang}`) {
      lastPrompted = `${fall.id}:${lang}`;
      playPrompt(copy().question, () => { $('fall-audio-note').textContent = copy().speechFallback; });
    }
  }

  async function refresh() {
    if (dead || refreshBusy) return;
    refreshBusy = true;
    try {
      const nextState = await client.status();
      if (!fallSnapshotCleared) {
        lastClosed = nextState.fall?.id || '';
        fallSnapshotCleared = true;
      }
      state = nextState;
      if (state.day === moodDay(new Date(clock())) && MOOD_VALUES.includes(state.today?.mood)
        && !readMoodChoice(undefined, new Date(clock()))) saveMoodChoice(state.today.mood, undefined, new Date(clock()));
      message = !state.storageReady ? 'stateError' : !state.configured ? 'notConfigured' : pending.length ? 'syncFailed' : 'ready';
    } catch { message = 'unavailable'; }
    finally {
      refreshBusy = false;
      render();
      onStatus(state, { error: message === 'unavailable' || !state?.storageReady, moodPending: pending.some(item => item.type === 'mood') });
    }
  }

  function flush() {
    if (flushRun) return flushRun;
    if (dead || !pending.length) return Promise.resolve();
    flushRun = (async () => {
      processing = true;
      message = 'syncing'; render();
      try {
        while (pending.length) {
          const next = pending[0];
          if (next.type !== 'mood' || moodDays.get(next.id) === moodDay(new Date(clock()))) {
            await client.post('/api/care/events', next);
          }
          moodDays.delete(next.id);
          pending.shift();
        }
        message = 'synced';
      } catch { message = 'syncFailed'; }
      finally { processing = false; await refresh(); }
    })().finally(() => { flushRun = null; });
    return flushRun;
  }

  function event(type, value) {
    // Never accept raw recall answers, chat history, or caller-controlled Telegram content.
    if (pending.length >= 100) { message = 'syncFailed'; render(); return; }
    const entry = { id: id(), type, language: lang, value };
    if (type === 'mood') moodDays.set(entry.id, moodDay(new Date(clock())));
    pending.push(entry);
    void flush();
  }
  function syncReminders() { event('reminders', { occurrences: reminderOccurrences(getReminders()) }); }

  for (const mood of ['good', 'okay', 'low']) $('mood-' + mood)?.addEventListener('click', () => {
    saveMoodChoice(mood, undefined, new Date(clock()));
    event('mood', mood);
  });
  $('send-test-summary')?.addEventListener('click', async () => {
    if (testBusy || !state?.configured || !state?.storageReady) return;
    testBusy = true; testMessage = 'testSending';
    let attempted = false;
    render();
    try {
      syncReminders();
      await flush();
      if (pending.length) { testMessage = 'testSyncFailed'; return; }
      testRequestId ||= id();
      try { globalThis.sessionStorage?.setItem('thumbi-test-summary-request', testRequestId); } catch {}
      attempted = true;
      const result = await client.post('/api/care/summary/test', { requestId: testRequestId, language: lang });
      state = { ...state, testSummary: result.testSummary };
      testMessage = '';
      testRequestId = '';
      try { globalThis.sessionStorage?.removeItem('thumbi-test-summary-request'); } catch {}
    } catch (error) { testMessage = error.status === 429 ? 'testCooldown' : attempted ? 'testUnknown' : 'testSyncFailed'; }
    finally { testBusy = false; await refresh(); }
  });
  $('simulate-fall')?.addEventListener('click', async () => {
    if (fallBusy || ongoing(state?.fall)) return;
    if ($('reminder-dialog')?.open) { message = 'reminderBusy'; render(); return; }
    fallDialogRequested = true;
    lastClosed = '';
    warning = '';
    beforeFall(); fallBusy = true; message = 'starting'; render();
    try {
      const result = await client.post('/api/care/fall', { language: lang, requestId: id() });
      state = { ...state, fall: result.fall };
    } catch { warning = 'startFailed'; }
    finally { fallBusy = false; render(); await refresh(); }
  });
  $('fall-fine')?.addEventListener('click', async () => {
    if (fallBusy || state?.fall?.status !== 'waiting') return;
    warning = '';
    fallBusy = true; message = 'acknowledging'; render();
    try {
      const result = await client.post('/api/care/fall/ack', { id: state.fall.id });
      state = { ...state, fall: result.fall };
      onFallEnd();
    } catch { warning = 'ackFailed'; }
    finally { fallBusy = false; render(); await refresh(); }
  });
  $('fall-close')?.addEventListener('click', () => {
    if (ongoing(state?.fall)) return;
    dismissFallDialog(true);
    onFallEnd();
  });
  $('fall-dialog')?.addEventListener('cancel', event => { event.preventDefault(); });
  globalThis.addEventListener?.('pagehide', handlePageHide);
  const timer = setInterval(() => {
    if (dead) return;
    render();
    const now = clock();
    if (!doc.hidden && now - lastPoll >= (ongoing(state?.fall) ? 1000 : 30000)) { lastPoll = now; void refresh(); }
    if (!doc.hidden && now - lastSync >= 60000) { lastSync = now; syncReminders(); }
    if (!processing && pending.length) void flush();
  }, 1000);
  const visible = () => { if (!doc.hidden) { void refresh(); syncReminders(); } };
  doc.addEventListener('visibilitychange', visible);
  dismissFallDialog(true);
  void refresh().then(() => { if (!dead) syncReminders(); });
  return {
    get active() { return Boolean(ongoing(state?.fall)); },
    setLanguage(next) { lang = next; render(); event('language', null); },
    syncReminders,
    recordMood(value) { if (MOOD_VALUES.includes(value)) event('mood', value); },
    recordSpeech(seconds) { event('speech', { seconds: Number.isFinite(seconds) ? Math.max(0, Math.min(35, seconds)) : null }); },
    recordRecall(records) {
      const clean = records.map(({ question, correct, delaySeconds, repeated }) => ({
        question, correct, delaySeconds: Math.min(3600, Math.max(0, delaySeconds)), repeated,
      }));
      saveLocalRecall(clean, undefined, new Date(clock()));
      event('recall', { records: clean });
    },
    refresh,
    destroy() {
      dead = true; clearInterval(timer); doc.removeEventListener('visibilitychange', visible);
      globalThis.removeEventListener?.('pagehide', handlePageHide); pending = [];
      moodDays.clear();
    },
  };
}
