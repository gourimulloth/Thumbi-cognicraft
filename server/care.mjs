import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 330 * 60 * 1000;
const MAX_DAYS = 30;
const MAX_SEND_ATTEMPTS = 3;
const MAX_SAFE_RETRY_SECONDS = 24 * 60 * 60;
const SUMMARY_HOUR = 20;
const TEST_SUMMARY_COOLDOWN_MS = 60_000;
const FALL_DURATION_MS = 30_000;
const FRESHNESS_MS = 6 * 60 * 60 * 1000;
const DEFAULT_FILE = resolve(fileURLToPath(new URL('../data/care.json', import.meta.url)));

export const CARE_DISCLAIMER = Object.freeze({
  en: 'Unvalidated prototype indicators only; changes to discuss with a doctor, not a diagnosis. This is not medical or emergency care, and confirmations do not verify medicine-taking.',
  ml: 'പരിശോധിക്കാത്ത മാതൃകാ സൂചകങ്ങൾ മാത്രം; മാറ്റങ്ങൾ രോഗനിർണയം അല്ല, ഡോക്ടറുമായി സംസാരിക്കേണ്ടതാണ്. ഇത് ചികിത്സയോ അടിയന്തര പരിചരണമോ അല്ല; സ്ഥിരീകരണങ്ങൾ മരുന്ന് കഴിച്ചതിന്റെ തെളിവുമല്ല.',
});

export class CareError extends Error {
  constructor(code, status = 400) {
    super(code);
    this.name = 'CareError';
    this.code = code;
    this.status = status;
  }
}

function plainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function istDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) throw new CareError('invalid-request', 400);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isoNow(clock) {
  const value = clock();
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error('Invalid injected clock');
  return date.toISOString();
}

function dateDaysBack(day, amount) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, date - amount)).toISOString().slice(0, 10);
}

function istDayBounds(day) {
  const [year, month, date] = day.split('-').map(Number);
  const start = Date.UTC(year, month - 1, date) - IST_OFFSET_MS;
  return { start, end: start + DAY_MS - 1 };
}

function blankRecall() {
  return { total: 0, scored: 0, matches: 0, timely: 0, repeated: 0, delayTotal: 0, checks: 0 };
}

function blankDay(language = 'en') {
  return {
    language,
    mood: null,
    speechSeconds: 0,
    speechKnown: false,
    recall: blankRecall(),
    reminders: {},
    reminderSyncAt: null,
    summary: null,
  };
}

function blankState() {
  return { version: 1, language: 'en', days: {}, eventIds: {}, falls: [], fallRequests: {}, testSummaries: [] };
}

function validateLoadedState(state) {
  if (!plainObject(state) || state.version !== 1 || !['en', 'ml'].includes(state.language)
    || !plainObject(state.days) || !plainObject(state.eventIds) || !Array.isArray(state.falls)
    || !plainObject(state.fallRequests)
    || (state.testSummaries !== undefined && !Array.isArray(state.testSummaries))) return false;
  for (const [day, record] of Object.entries(state.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !plainObject(record)
      || !['en', 'ml'].includes(record.language) || !plainObject(record.recall)
      || !plainObject(record.reminders)) return false;
    if (record.summary !== null && record.summary !== undefined
      && (!plainObject(record.summary) || !['sending', 'sent', 'failed', 'uncertain', 'retrying'].includes(record.summary.status)
        || !Number.isInteger(record.summary.attempts) || typeof record.summary.at !== 'string')) return false;
  }
  for (const fall of state.falls) {
    if (!plainObject(fall) || typeof fall.id !== 'string' || !['en', 'ml'].includes(fall.language)
      || !['waiting', 'acknowledged', 'sending', 'sent', 'failed', 'uncertain', 'retrying'].includes(fall.status)
      || typeof fall.deadline !== 'string' || typeof fall.startedAt !== 'string'
      || !Number.isInteger(fall.attempts)) return false;
  }
  const requestIds = new Set();
  for (const item of state.testSummaries || []) {
    if (!exactKeys(item, ['requestId', 'language', 'status', 'at', 'startedAt'])
      || !validUuidLike(item.requestId) || requestIds.has(item.requestId)
      || !['en', 'ml'].includes(item.language)
      || !['sending', 'sent', 'failed', 'uncertain'].includes(item.status)
      || typeof item.at !== 'string' || !Number.isFinite(Date.parse(item.at))
      || typeof item.startedAt !== 'string' || !Number.isFinite(Date.parse(item.startedAt))) return false;
    requestIds.add(item.requestId);
  }
  return true;
}

export function createMemoryCareStore() {
  let value = null;
  return {
    async load() { return value === null ? null : clone(value); },
    async save(state) { value = clone(state); },
  };
}

export function createJsonCareStore(filePath = DEFAULT_FILE) {
  if (!filePath) return createMemoryCareStore();
  const target = resolve(filePath);
  return {
    async load() {
      try { return JSON.parse(await readFile(target, 'utf8')); }
      catch (error) {
        if (error.code === 'ENOENT') return null;
        throw error;
      }
    },
    async save(state) {
      const dir = dirname(target);
      const temporary = `${target}.${process.pid}.${randomUUID()}.tmp`;
      await mkdir(dir, { recursive: true });
      try {
        await writeFile(temporary, `${JSON.stringify(state)}\n`, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
        await rename(temporary, target);
      } catch (error) {
        try { await rm(temporary, { force: true }); } catch { /* best-effort temporary cleanup */ }
        throw error;
      }
    },
  };
}

function validUuidLike(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function exactKeys(value, keys) {
  return plainObject(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

function validateEvent(body, day) {
  if (!exactKeys(body, ['id', 'type', 'language', 'value']) || !validUuidLike(body.id)
    || !['en', 'ml'].includes(body.language)
    || !['mood', 'speech', 'recall', 'reminders', 'language'].includes(body.type)) {
    throw new CareError('invalid-request', 400);
  }
  const { type, value } = body;
  if (type === 'mood') {
    if (!['good', 'okay', 'low'].includes(value)) throw new CareError('invalid-request', 400);
  } else if (type === 'speech') {
    if (!exactKeys(value, ['seconds']) || !(value.seconds === null || (typeof value.seconds === 'number' && Number.isFinite(value.seconds) && value.seconds >= 0 && value.seconds <= 35))) {
      throw new CareError('invalid-request', 400);
    }
  } else if (type === 'language') {
    if (value !== null && value !== body.language) throw new CareError('invalid-request', 400);
  } else if (type === 'recall') {
    if (!exactKeys(value, ['records']) || !Array.isArray(value.records) || value.records.length !== 3) throw new CareError('invalid-request', 400);
    const expected = ['day', 'family', 'meal'];
    for (let index = 0; index < value.records.length; index += 1) {
      const record = value.records[index];
      if (!exactKeys(record, ['question', 'correct', 'delaySeconds', 'repeated'])
        || record.question !== expected[index]
        || !(record.correct === null || typeof record.correct === 'boolean')
        || typeof record.delaySeconds !== 'number' || !Number.isFinite(record.delaySeconds) || record.delaySeconds < 0 || record.delaySeconds > 3600
        || typeof record.repeated !== 'boolean') throw new CareError('invalid-request', 400);
    }
  } else if (type === 'reminders') {
    if (!exactKeys(value, ['occurrences']) || !Array.isArray(value.occurrences) || value.occurrences.length > 100) throw new CareError('invalid-request', 400);
    const ids = new Set();
    const bounds = istDayBounds(day);
    for (const occurrence of value.occurrences) {
      if (!exactKeys(occurrence, ['id', 'kind', 'dueAt', 'taken'])
        || typeof occurrence.id !== 'string' || occurrence.id.length < 1 || occurrence.id.length > 120
        || !/^[A-Za-z0-9._:-]+$/.test(occurrence.id)
        || !['medicine', 'meal'].includes(occurrence.kind) || typeof occurrence.dueAt !== 'string'
        || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(occurrence.dueAt)
        || typeof occurrence.taken !== 'boolean' || ids.has(occurrence.id)) throw new CareError('invalid-request', 400);
      const time = Date.parse(occurrence.dueAt);
      const normalized = occurrence.dueAt.replace(/(?:\.(\d{1,3}))?Z$/, (_match, fraction = '') => `.${fraction.padEnd(3, '0')}Z`);
      if (!Number.isFinite(time) || new Date(time).toISOString() !== normalized
        || time < bounds.start || time > bounds.end) throw new CareError('invalid-request', 400);
      ids.add(occurrence.id);
    }
  }
  return body;
}

function validateTestSummary(body) {
  if (!exactKeys(body, ['requestId', 'language']) || !validUuidLike(body.requestId)
    || !['en', 'ml'].includes(body.language)) throw new CareError('invalid-request', 400);
  return body;
}

function scoreRecall(recall) {
  if (!recall || recall.scored < 1 || recall.total < 1) return null;
  const score = Math.round(70 * recall.matches / recall.scored
    + 20 * recall.timely / recall.total
    + 10 * Math.max(0, recall.total - recall.repeated) / recall.total);
  const color = score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red';
  const averageDelay = Math.round((recall.delayTotal / recall.total) * 10) / 10;
  return { score, color, matches: recall.matches, scored: recall.scored, total: recall.total, repeated: recall.repeated, averageDelay };
}

function publicFall(fall) {
  if (!fall) return null;
  return { id: fall.id, deadline: fall.deadline, status: fall.status, startedAt: fall.startedAt };
}

function publicTestSummary(item, nowMs, latest = item) {
  const elapsed = nowMs - Date.parse(latest.startedAt);
  const retryAfterSeconds = Math.max(0, Math.ceil((TEST_SUMMARY_COOLDOWN_MS - elapsed) / 1000));
  return { status: item.status, at: item.at, requestId: item.requestId, retryAfterSeconds };
}

function parseRetrySeconds(result) {
  const value = result.retryAfterSeconds ?? result.retry_after ?? result.retryAfter;
  return Number.isInteger(value) && value > 0 ? value : null;
}

function classifyTransport(result) {
  if (result === true || result?.ok === true) return { type: 'sent' };
  if (!result || typeof result !== 'object') return { type: 'uncertain' };
  if (result.kind === 'uncertain' || result.type === 'uncertain') return { type: 'uncertain' };
  const status = Number(result.status ?? result.statusCode);
  const type = result.kind ?? result.type;
  if (type === 'sent' || type === 'success') return { type: 'sent' };
  if (type === 'retry' || status === 429 || (status >= 500 && status <= 599)) {
    return { type: 'retry', retryAfterSeconds: parseRetrySeconds(result) };
  }
  if (type === 'failed' || type === 'failure' || (status >= 400 && status <= 499)) return { type: 'failed' };
  return { type: 'uncertain' };
}

export function createTelegramTransport({ token, chatId, fetchImpl = fetch } = {}) {
  return async text => {
    if (!token || !chatId) return { kind: 'failed' };
    try {
      const response = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
        signal: AbortSignal.timeout(10_000),
      });
      let body;
      try { body = await response.json(); } catch { return { kind: 'uncertain' }; }
      if (response.ok && body?.ok === true) return { kind: 'sent' };
      // A gateway error or malformed response does not establish rejection by Telegram.
      if (body?.ok !== false) return { kind: 'uncertain' };
      const code = Number(body.error_code || response.status);
      if (code === 429 || (code >= 500 && code <= 599)) {
        return { kind: 'retry', status: code, retryAfterSeconds: body.parameters?.retry_after ?? null };
      }
      return { kind: 'failed', status: code };
    } catch {
      // A timeout or connection error does not prove that Telegram rejected the send.
      return { kind: 'uncertain' };
    }
  };
}

function displayColor(color, language) {
  if (language === 'ml') return ({ green: 'പച്ച', yellow: 'മഞ്ഞ', red: 'ചുവപ്പ്' })[color] || color;
  return color;
}

function buildSummaryText({ day, language, dayData, score, now, test = false }) {
  const ml = language === 'ml';
  const medicines = Object.values(dayData?.reminders || {}).filter(item => item.kind === 'medicine');
  const confirmed = medicines.filter(item => item.taken).length;
  const overdue = medicines.filter(item => !item.taken && Date.parse(item.dueAt) <= now).length;
  const total = medicines.length;
  const syncedAt = dayData?.reminderSyncAt || null;
  const fresh = syncedAt && now - Date.parse(syncedAt) <= FRESHNESS_MS;
  const mood = dayData?.mood || null;
  const speechKnown = Boolean(dayData?.speechKnown);
  const speechSeconds = Number(dayData?.speechSeconds || 0);
  const weekly = score ? `${displayColor(score.color, language)} (${score.score}/100; ${ml ? 'ഉറപ്പാക്കാത്ത കണക്ക്' : 'unvalidated'})` : (ml ? 'വിലയിരുത്തിയിട്ടില്ല' : 'Not assessed');
  const moodLabel = mood ? (ml ? ({ good: 'നല്ലത്', okay: 'ശരി', low: 'മനം താഴ്ന്നത്' })[mood] : mood) : (ml ? 'അറിയില്ല / രേഖയില്ല' : 'Unknown / not recorded');
  const speechLabel = speechKnown ? `${(speechSeconds / 60).toFixed(1)} ${ml ? 'മിനിറ്റ് (ഏകദേശം)' : 'minutes (approx.)'}` : (ml ? 'അറിയില്ല (സമയം ലഭ്യമല്ല)' : 'Unknown (timing unavailable)');
  let reminderLabel;
  if (!syncedAt) reminderLabel = ml ? 'അറിയില്ല; ഇന്ന് വിവരം പുതുക്കിയിട്ടില്ല' : 'Unknown; no sync today, data is stale';
  else {
    const freshness = fresh ? (ml ? 'പുതിയത്' : 'fresh') : (ml ? 'പഴകിയത്' : 'stale');
    const syncLabel = new Intl.DateTimeFormat(ml ? 'ml-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' }).format(new Date(syncedAt));
    reminderLabel = ml
      ? `${confirmed} സ്ഥിരീകരണങ്ങൾ; ${overdue} സമയം കഴിഞ്ഞിട്ടും സ്ഥിരീകരിക്കാത്തത്; ആകെ ${total}; ${freshness} (${syncLabel})`
      : `${confirmed} confirmations; ${overdue} overdue without confirmation; ${total} scheduled; ${freshness} (synced ${syncedAt})`;
  }
  const body = ml
    ? `തുമ്പി — ${test ? 'പരീക്ഷണ സംഗ്രഹം' : 'ദിവസസംഗ്രഹം'} (${day})\nസ്വയം പറഞ്ഞ മനോഭാവം: ${moodLabel}\nമരുന്ന് ഓർമ്മപ്പെടുത്തലുകൾ: ${reminderLabel}. സ്ഥിരീകരണം മരുന്ന് കഴിച്ചതിന്റെ തെളിവല്ല.\nആഴ്ചയിലെ ഓർമ്മ സൂചകങ്ങൾ: ${weekly}\nസംസാര പ്രവർത്തനം: ${speechLabel}`
    : `Thumbi — ${test ? 'TEST SUMMARY' : 'daily summary'} (${day})\nSelf-reported mood: ${moodLabel}\nMedicine reminders: ${reminderLabel}. Confirmations do not verify medicine-taking.\nWeekly recall indicator: ${weekly}\nSpeech activity: ${speechLabel}`;
  return `${body}\n\n${CARE_DISCLAIMER[language]}`;
}

function buildFallText(fall) {
  const body = fall.language === 'ml'
    ? `പരീക്ഷണം — പ്രതികരണം ലഭിച്ചില്ല (${istDate(fall.deadline)}). മുപ്പത് സെക്കൻഡിൽ മറുപടി എത്തിയില്ല. ഇത് യഥാർത്ഥ വീഴ്ച കണ്ടെത്തിയതല്ല. വീട്ടുകാരുമായി ബന്ധപ്പെടൂ.`
    : `SIMULATION — no response (${istDate(fall.deadline)}). No response reached Thumbi within 30 seconds. This is a test, not a detected fall. Please check with your family member.`;
  return `${body}\n\n${CARE_DISCLAIMER[fall.language]}`;
}

export function createCareService({
  filePath = null,
  store = undefined,
  clock = () => new Date(),
  token = process.env.TELEGRAM_BOT_TOKEN || '',
  chatId = process.env.TELEGRAM_CHAT_ID || '',
  transport = undefined,
  fetchImpl = fetch,
  setIntervalImpl = setInterval,
  clearIntervalImpl = clearInterval,
} = {}) {
  const persistence = store || createJsonCareStore(filePath);
  const sender = transport || createTelegramTransport({ token, chatId, fetchImpl });
  const configured = Boolean(token?.trim() && chatId?.trim());
  let state = blankState();
  let storageReady = false;
  let initialized = false;
  let writes = Promise.resolve();
  let tickRun = null;
  let fallTimer = null;
  let summaryTimer = null;
  let prunedDay = '';
  const csrfToken = randomBytes(32).toString('hex');

  function nowDate() {
    const current = clock();
    const date = current instanceof Date ? new Date(current.getTime()) : new Date(current);
    if (!Number.isFinite(date.getTime())) throw new Error('Invalid injected clock');
    return date;
  }

  function prune(next) {
    const today = istDate(nowDate());
    const earliest = dateDaysBack(today, MAX_DAYS - 1);
    for (const day of Object.keys(next.days)) if (day < earliest || day > today) delete next.days[day];
    for (const [id, seen] of Object.entries(next.eventIds)) {
      if (!plainObject(seen) || typeof seen.day !== 'string' || seen.day < earliest || seen.day > today) delete next.eventIds[id];
    }
    next.falls = next.falls.filter(fall => istDate(fall.startedAt) >= earliest && istDate(fall.startedAt) <= today);
    const retained = new Set(next.falls.map(fall => fall.id));
    for (const [requestId, fallId] of Object.entries(next.fallRequests)) if (!retained.has(fallId)) delete next.fallRequests[requestId];
    next.testSummaries = (next.testSummaries || []).filter(item => {
      const day = istDate(item.startedAt);
      return day >= earliest && day <= today;
    });
  }

  function commit(mutator) {
    const task = writes.then(async () => {
      if (!storageReady) throw new CareError('storage-unavailable', 503);
      const next = clone(state);
      const result = mutator(next);
      prune(next);
      try {
        await persistence.save(next);
      } catch {
        storageReady = false;
        throw new CareError('storage-unavailable', 503);
      }
      state = next;
      return result;
    });
    writes = task.catch(() => {});
    return task;
  }

  function dayRecord(next, day) {
    if (!next.days[day]) next.days[day] = blankDay(next.language);
    return next.days[day];
  }

  async function markInflightUncertain() {
    let changed = false;
    const next = clone(state);
    for (const record of Object.values(next.days)) {
      if (record.summary?.status === 'sending') {
        record.summary.status = 'uncertain';
        record.summary.at = isoNow(clock);
        changed = true;
      }
    }
    for (const fall of next.falls) {
      if (fall.status === 'sending') {
        fall.status = 'uncertain';
        fall.updatedAt = isoNow(clock);
        changed = true;
      }
    }
    for (const item of next.testSummaries || []) {
      if (item.status === 'sending') {
        item.status = 'uncertain';
        item.at = isoNow(clock);
        changed = true;
      }
    }
    if (!changed) return;
    try {
      await persistence.save(next);
      state = next;
    } catch {
      state = next;
      storageReady = false;
    }
  }

  async function init() {
    if (initialized) return service;
    initialized = true;
    try {
      const loaded = await persistence.load();
      if (loaded === null) {
        state = blankState();
        await persistence.save(state);
      } else {
        if (!validateLoadedState(loaded)) throw new Error('Invalid care state');
        state = loaded;
        state.testSummaries ||= [];
      }
      storageReady = true;
      await markInflightUncertain();
      await pruneForToday();
    } catch {
      // A corrupt or unreadable store must not be reset, because that could erase send deduplication.
      storageReady = false;
    }
    return service;
  }

  function aggregateFor(day) {
    return state.days[day] || blankDay(state.language);
  }

  async function pruneForToday() {
    const day = istDate(nowDate());
    if (!storageReady || day === prunedDay) return;
    await commit(() => {});
    prunedDay = day;
  }

  function weeklyStatus(day, source = state) {
    const entries = [];
    const combined = blankRecall();
    for (let back = 6; back >= 0; back -= 1) {
      const date = dateDaysBack(day, back);
      const recall = source.days[date]?.recall || blankRecall();
      for (const key of Object.keys(combined)) combined[key] += Number(recall[key] || 0);
      entries.push({ day: date, recall: clone(recall), score: scoreRecall(recall) });
    }
    return { entries, score: scoreRecall(combined) };
  }

  async function status() {
    await writes;
    const now = nowDate();
    const day = istDate(now);
    const todayData = aggregateFor(day);
    const medicines = Object.values(todayData.reminders || {}).filter(item => item.kind === 'medicine');
    const syncedAt = todayData.reminderSyncAt || null;
    const known = Boolean(syncedAt && istDate(syncedAt) === day);
    const weekly = weeklyStatus(day);
    const summary = todayData.summary
      ? { status: todayData.summary.status, at: todayData.summary.at, attempts: todayData.summary.attempts }
      : null;
    const latestTestSummary = state.testSummaries.at(-1) || null;
    const testSummary = latestTestSummary ? publicTestSummary(latestTestSummary, now.getTime()) : null;
    const fall = state.falls.length ? publicFall(state.falls[state.falls.length - 1]) : null;
    return {
      csrfToken,
      configured,
      storageReady,
      day,
      language: todayData.language || state.language || 'en',
      today: {
        mood: todayData.mood,
        speechSeconds: Number(todayData.speechSeconds || 0),
        speechKnown: Boolean(todayData.speechKnown),
        reminderSyncAt: syncedAt,
        medicines: {
          confirmed: medicines.filter(item => item.taken).length,
          unconfirmed: medicines.filter(item => !item.taken && Date.parse(item.dueAt) <= now.getTime()).length,
          total: medicines.length,
          known,
        },
      },
      week: weekly.entries,
      weekly: weekly.score,
      summary,
      testSummary,
      fall,
    };
  }

  async function event(body) {
    const day = istDate(nowDate());
    const accepted = validateEvent(body, day);
    return commit(next => {
      if (next.eventIds[accepted.id]) return { ok: true };
      const record = dayRecord(next, day);
      record.language = accepted.language;
      next.language = accepted.language;
      if (accepted.type === 'mood') record.mood = accepted.value;
      else if (accepted.type === 'language') next.language = accepted.language;
      else if (accepted.type === 'speech') {
        if (accepted.value.seconds === null) record.speechKnown = false;
        else {
          record.speechSeconds = Math.round((Number(record.speechSeconds || 0) + accepted.value.seconds) * 100) / 100;
          if (record.speechKnown === undefined) record.speechKnown = false;
          else if (!Object.hasOwn(record, 'speechUnknown')) record.speechKnown = true;
        }
        if (accepted.value.seconds === null) record.speechUnknown = true;
      } else if (accepted.type === 'recall') {
        for (const item of accepted.value.records) {
          record.recall.total += 1;
          if (item.correct !== null) record.recall.scored += 1;
          if (item.correct === true) record.recall.matches += 1;
          if (item.delaySeconds <= 10) record.recall.timely += 1;
          if (item.repeated) record.recall.repeated += 1;
          record.recall.delayTotal += item.delaySeconds;
        }
        record.recall.checks += 1;
      } else if (accepted.type === 'reminders') {
        const incoming = new Map(accepted.value.occurrences.map(item => [item.id, item]));
        const existing = record.reminders || {};
        const kept = {};
        const currentMs = nowDate().getTime();
        for (const [id, old] of Object.entries(existing)) {
          if (Date.parse(old.dueAt) <= currentMs) kept[id] = old;
        }
        for (const [id, item] of incoming) {
          const old = existing[id];
          if (old && (old.kind !== item.kind || old.dueAt !== item.dueAt)) {
            throw new CareError('invalid-request', 400);
          }
          kept[id] = { id, kind: item.kind, dueAt: item.dueAt, taken: Boolean(item.taken || old?.taken) };
        }
        record.reminders = kept;
        record.reminderSyncAt = isoNow(clock);
      }
      next.eventIds[accepted.id] = { day, at: isoNow(clock) };
      return { ok: true };
    });
  }

  function getFallById(id, source = state) {
    return source.falls.find(fall => fall.id === id) || null;
  }

  async function startFall(body) {
    if (!plainObject(body)) throw new CareError('invalid-request', 400);
    if (!exactKeys(body, Object.hasOwn(body, 'requestId') ? ['language', 'requestId'] : ['language'])
      || !['en', 'ml'].includes(body.language)
      || (Object.hasOwn(body, 'requestId') && !validUuidLike(body.requestId))) throw new CareError('invalid-request', 400);
    if (!storageReady || !configured) throw new CareError('not-ready', 503);
    return commit(next => {
      if (body.requestId && next.fallRequests[body.requestId]) {
        const old = getFallById(next.fallRequests[body.requestId], next);
        if (old) return { fall: publicFall(old) };
      }
      const active = next.falls.find(fall => ['waiting', 'sending', 'retrying'].includes(fall.status));
      if (active) throw new CareError('conflict', 409);
      const startedAt = isoNow(clock);
      const fall = {
        id: randomUUID(), language: body.language, startedAt,
        deadline: new Date(Date.parse(startedAt) + FALL_DURATION_MS).toISOString(),
        status: 'waiting', attempts: 0, nextAttemptAt: null, updatedAt: startedAt,
        requestId: body.requestId || null,
      };
      next.falls.push(fall);
      if (body.requestId) next.fallRequests[body.requestId] = fall.id;
      return { fall: publicFall(fall) };
    });
  }

  async function acknowledgeFall(id) {
    if (!validUuidLike(id)) throw new CareError('invalid-request', 400);
    const now = nowDate();
    const result = await commit(next => {
      const fall = getFallById(id, next);
      if (!fall) throw new CareError('not-found', 404);
      if (fall.status === 'acknowledged') return { fall: publicFall(fall) };
      if (fall.status !== 'waiting' || now.getTime() >= Date.parse(fall.deadline)) throw new CareError('conflict', 409);
      fall.status = 'acknowledged';
      fall.updatedAt = now.toISOString();
      return { fall: publicFall(fall) };
    });
    return result;
  }

  function summaryText(day, record, now, test = false, source = state, language = undefined) {
    const weekly = weeklyStatus(day, source).score;
    return buildSummaryText({ day, language: language || record.language || source.language, dayData: record, score: weekly, now, test });
  }

  async function testSummary(body) {
    const accepted = validateTestSummary(body);
    if (!storageReady) throw new CareError('not-ready', 503);
    const existing = state.testSummaries.find(item => item.requestId === accepted.requestId);
    if (existing) return publicTestSummary(existing, nowDate().getTime(), state.testSummaries.at(-1));
    const claim = await commit(next => {
      const existing = next.testSummaries.find(item => item.requestId === accepted.requestId);
      if (existing) return { replay: true };
      if (!configured) throw new CareError('not-ready', 503);
      if (next.testSummaries.some(item => item.status === 'sending')) throw new CareError('conflict', 409);
      const now = nowDate();
      const latest = next.testSummaries.at(-1);
      if (latest && now.getTime() - Date.parse(latest.startedAt) < TEST_SUMMARY_COOLDOWN_MS) {
        throw new CareError('rate-limit', 429);
      }
      const startedAt = now.toISOString();
      const day = istDate(now);
      const dayData = next.days[day] || blankDay(next.language);
      next.testSummaries.push({
        requestId: accepted.requestId, language: accepted.language,
        status: 'sending', at: startedAt, startedAt,
      });
      return {
        kind: 'test-summary', requestId: accepted.requestId,
        text: summaryText(day, dayData, now.getTime(), true, next, accepted.language), language: accepted.language,
      };
    });
    if (!claim.replay) await sendClaim(claim);
    const item = state.testSummaries.find(entry => entry.requestId === accepted.requestId);
    return publicTestSummary(item, nowDate().getTime(), state.testSummaries.at(-1));
  }

  function retryPlan(outcome, attempts, nowMs, kind, day) {
    if (outcome.type !== 'retry' || attempts >= MAX_SEND_ATTEMPTS) return null;
    const delaySeconds = outcome.retryAfterSeconds || Math.min(10 * attempts, 60);
    if (delaySeconds > MAX_SAFE_RETRY_SECONDS) return null;
    const nextAt = nowMs + delaySeconds * 1000;
    if (kind === 'summary' && nextAt > istDayBounds(day).end) return null;
    return new Date(nextAt).toISOString();
  }

  async function sendClaim(claim) {
    let outcome;
    try { outcome = classifyTransport(await sender(claim.text, { kind: claim.kind, language: claim.language })); }
    catch { outcome = { type: 'uncertain' }; }
    const now = nowDate();
    const retryAt = claim.kind === 'test-summary' ? null : retryPlan(outcome, claim.attempts, now.getTime(), claim.kind, claim.day);
    try {
      await commit(next => {
        let record;
        let item;
        if (claim.kind === 'summary') {
          record = next.days[claim.day];
          item = record?.summary;
        } else if (claim.kind === 'test-summary') {
          item = next.testSummaries.find(entry => entry.requestId === claim.requestId);
        } else {
          item = getFallById(claim.id, next);
        }
        if (!item || item.status !== 'sending') return;
        item.at = now.toISOString();
        if (claim.kind === 'test-summary') {
          item.status = outcome.type === 'retry' ? 'failed' : outcome.type;
          return;
        }
        item.updatedAt = now.toISOString();
        if (outcome.type === 'sent') {
          item.status = 'sent';
          item.nextAttemptAt = null;
        } else if (outcome.type === 'retry' && retryAt) {
          item.status = 'retrying';
          item.nextAttemptAt = retryAt;
        } else {
          item.status = outcome.type === 'retry' ? 'failed' : outcome.type;
          item.nextAttemptAt = null;
        }
      });
    } catch {
      if (claim.kind === 'test-summary') {
        const item = state.testSummaries.find(entry => entry.requestId === claim.requestId);
        if (item?.status === 'sending') {
          item.status = 'uncertain';
          item.at = now.toISOString();
        }
      }
      // Storage failure disables future delivery; persisted sending claims become uncertain after restart.
    }
  }

  async function processSummary(now = nowDate()) {
    await pruneForToday();
    if (!storageReady || !configured) return;
    const day = istDate(now);
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    if (Number(values.hour) < SUMMARY_HOUR) return;
    const previous = state.days[day]?.summary;
    if (previous && (previous.status !== 'retrying' || Date.parse(previous.nextAttemptAt) > now.getTime())) return;
    let claim = null;
    try {
      claim = await commit(next => {
        const record = dayRecord(next, day);
        const prior = record.summary;
        if (prior && prior.status !== 'retrying') return null;
        if (prior?.status === 'retrying' && Date.parse(prior.nextAttemptAt) > now.getTime()) return null;
        const attempts = (prior?.attempts || 0) + 1;
        const summary = { status: 'sending', at: now.toISOString(), attempts, nextAttemptAt: null };
        record.summary = summary;
        return { kind: 'summary', day, attempts, text: summaryText(day, record, now), language: record.language || next.language };
      });
    } catch { return; }
    if (claim) await sendClaim(claim);
  }

  async function processFalls(now = nowDate()) {
    if (!storageReady) return;
    const due = item => (item.status === 'waiting' && Date.parse(item.deadline) <= now.getTime())
      || (item.status === 'retrying' && Date.parse(item.nextAttemptAt) <= now.getTime());
    if (!state.falls.some(due)) return;
    let claim = null;
    try {
      claim = await commit(next => {
        const fall = next.falls.find(due);
        if (!fall) return null;
        if (!configured) {
          fall.status = 'failed';
          fall.updatedAt = now.toISOString();
          fall.nextAttemptAt = null;
          return null;
        }
        fall.status = 'sending';
        fall.attempts += 1;
        fall.updatedAt = now.toISOString();
        fall.nextAttemptAt = null;
        return { kind: 'fall', id: fall.id, day: istDate(fall.startedAt), attempts: fall.attempts, text: buildFallText(fall), language: fall.language };
      });
    } catch { return; }
    if (claim) await sendClaim(claim);
  }

  async function tick() {
    if (tickRun) return tickRun;
    tickRun = (async () => {
      if (!initialized || !storageReady) return;
      const now = nowDate();
      await processFalls(now);
      await processSummary(now);
    })().finally(() => { tickRun = null; });
    return tickRun;
  }

  function start() {
    if (!initialized || !storageReady || fallTimer || summaryTimer) return service;
    fallTimer = setIntervalImpl(() => { void processFalls().catch(() => {}); }, 1000);
    summaryTimer = setIntervalImpl(() => { void processSummary().catch(() => {}); }, 15_000);
    fallTimer?.unref?.();
    summaryTimer?.unref?.();
    void tick().catch(() => {});
    return service;
  }

  async function close() {
    if (fallTimer) clearIntervalImpl(fallTimer);
    if (summaryTimer) clearIntervalImpl(summaryTimer);
    fallTimer = null;
    summaryTimer = null;
    await writes;
  }

  const service = { init, start, close, tick, status, event, testSummary, startFall, acknowledgeFall };
  return service;
}
