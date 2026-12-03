import { decodeLibrary, emptyLibrary, libraryKey, limits, validId, type Library } from './personal-library-data';
export type StoreIssue = 'invalid' | 'unavailable' | 'storageFull' | 'storageChanged' | 'limit';
export type Snapshot = { state: 'ready'; data: Library; raw: string | null } | { state: 'invalid'; raw: string } | { state: 'unavailable' };
const change = 'waraq:personal-library';
export function readLibrary(): Snapshot {
  try {
    const raw = localStorage.getItem(libraryKey);
    if (raw === null) return { state: 'ready', data: emptyLibrary(), raw };
    const data = decodeLibrary(raw);
    return data ? { state: 'ready', data, raw } : { state: 'invalid', raw };
  } catch { return { state: 'unavailable' }; }
}
export function watchLibrary(listener: () => void) {
  window.addEventListener(change, listener);
  window.addEventListener('storage', (event) => { if (event.key === libraryKey || event.key === null) listener(); });
  window.addEventListener('pageshow', (event) => { if (event.persisted) listener(); });
}
export function writeLibrary(previous: Snapshot, data: Library | null): StoreIssue | undefined {
  if (previous.state === 'unavailable') return previous.state;
  const raw = data === null ? null : JSON.stringify(data);
  if (raw !== null && !decodeLibrary(raw)) return 'limit';
  if (previous.raw === raw) return;
  try {
    if (localStorage.getItem(libraryKey) !== previous.raw) return 'storageChanged';
    if (raw === null) localStorage.removeItem(libraryKey);
    else localStorage.setItem(libraryKey, raw);
  } catch { return 'storageFull'; }
  window.dispatchEvent(new Event(change));
}
export function updateLibrary(edit: (data: Library) => void): StoreIssue | undefined {
  const previous = readLibrary();
  if (previous.state !== 'ready') return previous.state;
  const before = JSON.stringify(previous.data);
  edit(previous.data);
  if (before === JSON.stringify(previous.data)) return;
  return writeLibrary(previous, previous.data);
}
export function recordVisit(id: string) {
  if (!validId(id)) return;
  updateLibrary((data) => {
    if (!data.trackHistory || data.history[0]?.id === id) return;
    const at = Math.max(Date.now(), data.history[0]?.at ?? 0);
    data.history = [{ id, at }, ...data.history.filter((visit) => visit.id !== id)].slice(0, limits.history);
  });
}
