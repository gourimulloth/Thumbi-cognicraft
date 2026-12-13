// Browser-only display data. Never stores raw answers or changes Telegram reporting.
import { moodDay, moodStorage, readMoodChoice } from './mood.js';
import { normalizeReminders } from './reminders.js';
import { scoreRecallTotals } from './recall.js';

export const LOCAL_RECALL_KEY = 'thumbi-local-recall-counts';
const FIELDS = ['total', 'scored', 'matches', 'timely', 'repeated', 'delayTotal', 'checks'];
const blank = () => Object.fromEntries(FIELDS.map(key => [key, 0]));
const localDay = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
function read(key, storage) { try { return JSON.parse(storage?.getItem(key) || 'null'); } catch { return null; } }
function recentDays(date) {
  const today = moodDay(date);
  return Array.from({ length: 7 }, (_, index) => new Date(Date.parse(`${today}T00:00:00Z`) - (6 - index) * 86400000).toISOString().slice(0, 10));
}
function validCounts(value) {
  return value && FIELDS.every(key => Number.isFinite(value[key]) && value[key] >= 0)
    && FIELDS.filter(key => key !== 'delayTotal').every(key => Number.isInteger(value[key]))
    && value.scored <= value.total && value.matches <= value.scored && value.timely <= value.total
    && value.repeated <= value.total && value.total === value.checks * 3;
}
function readCounts(storage, date) {
  const saved = read(LOCAL_RECALL_KEY, storage);
  const days = recentDays(date);
  return Object.fromEntries(days.filter(day => validCounts(saved?.[day]))
    .map(day => [day, Object.fromEntries(FIELDS.map(key => [key, saved[day][key]]))]));
}
export function saveLocalRecall(records, storage = moodStorage(), date = new Date()) {
  if (!Array.isArray(records) || records.length !== 3 || records.some((record, index) =>
    record?.question !== ['day', 'family', 'meal'][index]
    || !(record.correct === null || typeof record.correct === 'boolean')
    || !Number.isFinite(record.delaySeconds) || record.delaySeconds < 0 || record.delaySeconds > 3600
    || typeof record.repeated !== 'boolean')) return false;
  const days = readCounts(storage, date), day = moodDay(date), counts = days[day] || blank();
  for (const record of records) {
    counts.total++; counts.scored += Number(typeof record.correct === 'boolean');
    counts.matches += Number(record.correct === true); counts.timely += Number(record.delaySeconds <= 10);
    counts.repeated += Number(record.repeated); counts.delayTotal += record.delaySeconds;
  }
  counts.checks++; days[day] = counts;
  try {
    storage.setItem(LOCAL_RECALL_KEY, JSON.stringify(days));
    globalThis.window?.dispatchEvent(new Event('thumbi-local-care-change'));
    return true;
  } catch { return false; }
}
export function readLocalGlance(storage = moodStorage(), date = new Date()) {
  const schedules = normalizeReminders(read('thumbi-reminders', storage)).filter(item => item.kind === 'medicine');
  const savedLog = read('thumbi-reminders-taken', storage);
  const log = (Array.isArray(savedLog) ? savedLog : []).filter(item => item?.kind === 'medicine'
    && item.day === localDay(date) && typeof item.reminderId === 'string'
    && /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time || '') && /^([01]\d|2[0-3]):[0-5]\d$/.test(item.takenAt || ''));
  const taken = new Set(log.map(item => `${item.reminderId}:${item.time}`));
  const all = new Set([...schedules.map(item => `${item.id}:${item.time}`), ...taken]);
  const counts = blank();
  for (const day of Object.values(readCounts(storage, date))) for (const key of FIELDS) counts[key] += day[key];
  return { mood: readMoodChoice(storage, date), medicines: { confirmed: taken.size, total: all.size },
    weekly: scoreRecallTotals(counts), checks: counts.checks };
}
export function isPublishedLink(hostname = globalThis.window?.location?.hostname || '') {
  return Boolean(hostname) && !['localhost', '127.0.0.1', '[::1]', '::1'].includes(hostname.toLowerCase());
}
