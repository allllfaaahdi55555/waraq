import { readCollection, replaceCollection } from './library-database';

export type LocalSnapshot<T> =
  | { state: 'ready'; raw: string | null; records: T[] }
  | { state: 'invalid'; raw: string }
  | { state: 'unavailable' };

type WriteResult = 'saved' | 'storageLimit' | 'storageChanged' | 'storageFull';
const draftChange = 'waraq:staff-drafts';
const refreshers = new Map<string, () => Promise<void>>();
let channel: BroadcastChannel | undefined;
let listening = false;
function announce(key: string) { window.dispatchEvent(new CustomEvent(draftChange, { detail: key })); }
function listen() {
  if (listening) return;
  listening = true;
  const refresh = async (key: string) => { await refreshers.get(key)?.(); announce(key); };
  try {
    channel = new BroadcastChannel(draftChange);
    channel.onmessage = (event) => { if (typeof event.data === 'string') void refresh(event.data); };
  } catch { /* Fall back to a storage event or refresh when returning to the page. */ }
  window.addEventListener('storage', (event) => { if (event.key === draftChange && event.newValue) void refresh(event.newValue.split(':')[0]); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) for (const key of refreshers.keys()) void refresh(key); });
  window.addEventListener('pageshow', (event) => { if (event.persisted) for (const key of refreshers.keys()) void refresh(key); });
}
export function watchStaffDrafts(keys: readonly string[], refresh: () => void) {
  listen();
  window.addEventListener(draftChange, (event) => { if (keys.includes((event as CustomEvent<string>).detail)) refresh(); });
}

export function localDraftStore<T>(key: string, decode: (raw: string) => T[] | null, encode: (records: T[]) => string, maxRecords: number, maxBytes: number) {
  let raw: string | null | undefined;
  let initial: Promise<void> | undefined;
  const reload = async () => {
    try { raw = await readCollection(key, () => localStorage.getItem(key)); }
    catch { raw = undefined; }
  };
  async function commit(previous: string | null, value: string | null) {
    if (!await replaceCollection(key, previous, value)) { await reload(); queueMicrotask(() => announce(key)); return false; }
    raw = value;
    if (channel) channel.postMessage(key);
    else try { localStorage.setItem(draftChange, `${key}:${Date.now()}`); } catch { /* Optional cross-tab notification. */ }
    window.setTimeout(() => announce(key), 0);
    return true;
  }
  return {
    ready() { listen(); refreshers.set(key, reload); return initial ??= reload(); },
    fits: (records: T[]) => records.length <= maxRecords && new Blob([encode(records)]).size <= maxBytes,
    read(): LocalSnapshot<T> {
      if (raw === undefined) return { state: 'unavailable' };
      if (raw === null) return { state: 'ready', raw, records: [] };
      const records = decode(raw);
      return records ? { state: 'ready', raw, records } : { state: 'invalid', raw };
    },
    async write(previous: Extract<LocalSnapshot<T>, { state: 'ready' }>, records: T[]): Promise<WriteResult> {
      const next = encode(records);
      if (records.length > maxRecords || new Blob([next]).size > maxBytes) return 'storageLimit';
      try { return await commit(previous.raw, next) ? 'saved' : 'storageChanged'; }
      catch { return 'storageFull'; }
    },
    async clear(previous: string) { try { return await commit(previous, null); } catch { return false; } },
  } as const;
}
