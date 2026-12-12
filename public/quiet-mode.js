export const PAUSE_KEY = 'thumbi-paused';
export const VOLUME_KEY = 'thumbi-voice-volume';
export const PAUSE_EVENT = 'thumbi-pause-change';
let memoryPaused = false;
function storageOrNull() { try { return globalThis.localStorage; } catch { return null; } }
export function isThumbiPaused(storage = storageOrNull()) {
  try { const value = storage?.getItem(PAUSE_KEY); if (value !== undefined) memoryPaused = value === 'true'; } catch {}
  return memoryPaused;
}
export function setThumbiPaused(value, storage = storageOrNull(), win = globalThis.window) {
  const next = value === true;
  try { if (!storage) throw new Error('unavailable'); storage.setItem(PAUSE_KEY, String(next)); }
  catch { return false; }
  memoryPaused = next; win?.dispatchEvent?.(new Event(PAUSE_EVENT)); return true;
}
export function getVoiceVolume(storage = storageOrNull()) {
  try {
    const raw = storage?.getItem(VOLUME_KEY); if (raw === null || raw === undefined || raw === '') return 1;
    const value = Number(raw); return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 1;
  } catch { return 1; }
}
export function watchThumbiPause(callback, win = globalThis.window, doc = globalThis.document) {
  const refresh = () => callback(isThumbiPaused());
  const stored = event => { if (event.key === PAUSE_KEY || event.key === null) refresh(); };
  win?.addEventListener?.('storage', stored); win?.addEventListener?.(PAUSE_EVENT, refresh);
  win?.addEventListener?.('pageshow', refresh); doc?.addEventListener?.('visibilitychange', refresh);
  return () => { win?.removeEventListener?.('storage', stored); win?.removeEventListener?.(PAUSE_EVENT, refresh); win?.removeEventListener?.('pageshow', refresh); doc?.removeEventListener?.('visibilitychange', refresh); };
}
