export type LookupIssue = 'notFound' | 'rateLimited' | 'unavailable' | 'unexpectedEdition';
export class LookupFailure extends Error {
  constructor(readonly issue: LookupIssue) { super(issue); }
}
export const openLibrary = 'https://openlibrary.org';
let nextStart = 0;
let retryAt = 0;
let tail: Promise<unknown> = Promise.resolve();
type Retrieved = { data: unknown; retrievedOn: string };
const cache = new Map<string, Promise<Retrieved | null>>();

function retryDelay(header: string | null) {
  if (!header) return 30_000;
  const raw = /^\d+$/.test(header) ? Number(header) * 1000 : Date.parse(header) - Date.now();
  return Number.isFinite(raw) ? Math.max(1000, raw) : 30_000;
}
function request(path: string, key: string) {
  const cached = cache.get(key);
  if (cached) return cached;
  const send = async () => {
    if (Date.now() < retryAt) throw new LookupFailure('rateLimited');
    const slotKey = 'waraq-open-library-last-request';
    let sharedStart = 0;
    if (navigator.locks) try { sharedStart = Number(localStorage.getItem(slotKey)) || 0; } catch { /* Use the tab queue. */ }
    const wait = Math.max(nextStart - performance.now(), Math.min(1000, sharedStart + 1000 - Date.now()));
    if (wait > 0) await new Promise<void>((resolve) => setTimeout(resolve, wait));
    nextStart = performance.now() + 1000;
    if (navigator.locks) try { localStorage.setItem(slotKey, String(Date.now())); } catch { /* Use the tab queue. */ }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(`${openLibrary}${path}`, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (response.status === 404) return null;
      if (response.status === 429) {
        retryAt = Date.now() + retryDelay(response.headers.get('Retry-After'));
        throw new LookupFailure('rateLimited');
      }
      if (!response.ok) throw new LookupFailure('unavailable');
      return { data: await response.json() as unknown, retrievedOn: new Date().toISOString().slice(0, 10) };
    } catch (error) {
      if (error instanceof LookupFailure) throw error;
      throw new LookupFailure('unavailable');
    } finally { clearTimeout(timeout); }
  };
  const result = tail.then(() => navigator.locks ? navigator.locks.request('waraq-open-library-request', send) : send());
  tail = result.catch(() => undefined);
  if (cache.size >= 48) cache.delete(cache.keys().next().value!);
  cache.set(key, result);
  void result.catch(() => { if (cache.get(key) === result) cache.delete(key); });
  return result;
}
export const fetchEdition = (isbn: string) => request(`/isbn/${isbn}.json`, `isbn:${isbn}`);
export const fetchAuthor = (key: string) => request(`${key}.json`, key);