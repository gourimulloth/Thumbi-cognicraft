// Only enums, counts, timestamps and sanitized recall indicators cross this boundary.
export const CARE_COPY = {
  en: {
    heading: 'How are you feeling today?', good: 'Good', okay: 'Okay', low: 'Low',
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
    simulate: 'Simulate fall', fallHeading: 'Fall alert simulation',
    fallNote: 'Test only—not fall detection. If you do not respond in 30 seconds, a SIMULATION alert is sent to the family Telegram chat. Internet is needed for your response to reach the server.',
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
  },
  ml: {
    heading: 'ഇന്ന് മനസ്സ് എങ്ങനെയുണ്ട്?', good: 'സന്തോഷം', okay: 'കുഴപ്പമില്ല', low: 'സങ്കടം',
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
    simulate: 'വീഴ്ചയുടെ പരീക്ഷണം', fallHeading: 'വീഴ്ച അറിയിപ്പിന്റെ പരീക്ഷണം',
    fallNote: 'പരീക്ഷണം മാത്രം; വീഴ്ച കണ്ടെത്തുന്ന സംവിധാനമല്ല. മുപ്പത് സെക്കൻഡിൽ മറുപടി നൽകിയില്ലെങ്കിൽ വീട്ടുകാർക്ക് പരീക്ഷണ അറിയിപ്പ് ടെലഗ്രാമിൽ അയയ്ക്കും. മറുപടി എത്താൻ ഇന്റർനെറ്റ് വേണം.',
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
      if (!response.ok) throw new Error('care-update-failed');
      return response.json();
    },
  };
}

export function initCare({ language = 'ml', getReminders = () => ({}), beforeFall = () => {}, playPrompt = () => {},
  client = createCareClient(), document: doc = document, clock = () => Date.now(), onFallEnd = () => {} } = {}) {
  const $ = key => doc.getElementById(key);
  let lang = language;
  let state = null;
  let refreshBusy = false;
  let fallBusy = false;
  let message = 'connecting';
  let warning = '';
  let lastClosed = '';
  let lastPrompted = '';
  let lastPoll = 0;
  let lastSync = 0;
  let dead = false;
  let processing = false;
  let pending = [];
  const copy = () => CARE_COPY[lang];
  const ongoing = fall => fall && ['waiting', 'sending', 'retrying'].includes(fall.status);
  const setText = (key, value) => { if ($(key) && $(key).textContent !== value) $(key).textContent = value; };

  function render() {
    for (const el of doc.querySelectorAll('[data-care-copy]')) {
      const text = copy()[el.dataset.careCopy];
      if (typeof text === 'string' && el.textContent !== text) el.textContent = text;
    }
    if (!$('care-status')) return;
    setText('care-status', copy()[warning || message] || copy().unavailable);
    const mood = state?.today?.mood;
    setText('mood-status', mood ? copy().moodSaved(copy()[mood]) : copy().noMood);
    for (const moodValue of ['good', 'okay', 'low']) $('mood-' + moodValue)?.setAttribute('aria-pressed', String(mood === moodValue));
    $('simulate-fall').disabled = fallBusy || !state?.configured || !state?.storageReady || Boolean(ongoing(state?.fall));
    const summaries = { sent: 'summarySent', failed: 'summaryFailed', uncertain: 'summaryUncertain', sending: 'summarySending', retrying: 'summaryRetrying' };
    setText('summary-status', copy()[summaries[state?.summary?.status] || 'summaryNone']);
    $('reminder-sync-status').textContent = state?.today?.reminderSyncAt
      ? copy().freshness(new Intl.DateTimeFormat(lang === 'ml' ? 'ml-IN' : 'en-IN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(state.today.reminderSyncAt)))
      : copy().noSync;
    const fall = state?.fall;
    const dialog = $('fall-dialog');
    if (!fall || (lastClosed === fall.id && !ongoing(fall))) return;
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
      state = await client.status();
      message = !state.storageReady ? 'stateError' : !state.configured ? 'notConfigured' : pending.length ? 'syncFailed' : 'ready';
    } catch { message = 'unavailable'; }
    finally { refreshBusy = false; render(); }
  }

  async function flush() {
    if (processing || dead || !pending.length) return;
    processing = true;
    message = 'syncing'; render();
    try {
      while (pending.length) {
        await client.post('/api/care/events', pending[0]);
        pending.shift();
      }
      message = 'synced';
    } catch { message = 'syncFailed'; }
    finally { processing = false; await refresh(); }
  }

  function event(type, value) {
    // Never accept raw recall answers, chat history, or caller-controlled Telegram content.
    if (pending.length >= 100) { message = 'syncFailed'; render(); return; }
    pending.push({ id: id(), type, language: lang, value });
    void flush();
  }
  function syncReminders() { event('reminders', { occurrences: reminderOccurrences(getReminders()) }); }

  for (const mood of ['good', 'okay', 'low']) $('mood-' + mood)?.addEventListener('click', () => event('mood', mood));
  $('simulate-fall')?.addEventListener('click', async () => {
    if (fallBusy || ongoing(state?.fall)) return;
    if ($('reminder-dialog')?.open) { message = 'reminderBusy'; render(); return; }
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
    lastClosed = state?.fall?.id || '';
    if (typeof $('fall-dialog').close === 'function') $('fall-dialog').close(); else $('fall-dialog').removeAttribute('open');
    onFallEnd();
  });
  $('fall-dialog')?.addEventListener('cancel', event => { event.preventDefault(); });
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
  void refresh().then(() => { if (!dead) syncReminders(); });
  return {
    get active() { return Boolean(ongoing(state?.fall)); },
    setLanguage(next) { lang = next; render(); event('language', null); },
    syncReminders,
    recordSpeech(seconds) { event('speech', { seconds: Number.isFinite(seconds) ? Math.max(0, Math.min(35, seconds)) : null }); },
    recordRecall(records) {
      event('recall', { records: records.map(({ question, correct, delaySeconds, repeated }) => ({
        question, correct, delaySeconds: Math.min(3600, Math.max(0, delaySeconds)), repeated,
      })) });
    },
    refresh,
    destroy() { dead = true; clearInterval(timer); doc.removeEventListener('visibilitychange', visible); pending = []; },
  };
}
