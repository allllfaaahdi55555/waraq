import { readCollection, replaceCollection } from './library-database';
import type { Locale } from '../i18n/ui';

export const staffSessionKey = 'waraq-staff-session';

export const DEMO_STAFF_EMAIL = 'librarian@waraq.org';
export const DEMO_STAFF_PASSCODE = 'waraq-staff';

export type StaffProfile = {
  id: string;
  email: string;
  name: Record<Locale, string>;
  role: Record<Locale, string>;
  initials: string;
  demo: true;
};

export const DEMO_STAFF_PROFILE: StaffProfile = {
  id: 'WRQ-LIB-01',
  email: DEMO_STAFF_EMAIL,
  name: { en: 'Jihad Al-Fahdi', ar: 'جهاد الفهدي' },
  role: { en: 'Digital Collections Librarian', ar: 'أمين المجموعات الرقمية' },
  initials: 'JF',
  demo: true,
};

export type StaffSession = {
  profile: StaffProfile;
  signedInAt: string;
};

const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('waraq-sync') : undefined;
const listeners = new Set<(session: StaffSession | null) => void>();

let cachedRaw: string | null | undefined = undefined;
let cachedSession: StaffSession | null = null;
let readyPromise: Promise<StaffSession | null> | undefined;

function parseSession(raw: string | null): StaffSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StaffSession>;
    if (parsed?.profile?.id && parsed.signedInAt) return parsed as StaffSession;
  } catch {
    /* Corrupted session is treated as signed out. */
  }
  return null;
}

function notify(session: StaffSession | null) {
  for (const listener of listeners) listener(session);
}

export async function ensureStaffSession(): Promise<StaffSession | null> {
  if (!readyPromise) {
    readyPromise = readCollection(staffSessionKey)
      .then((raw) => {
        cachedRaw = raw;
        cachedSession = parseSession(raw);
        notify(cachedSession);
        return cachedSession;
      })
      .catch(() => {
        cachedRaw = null;
        cachedSession = null;
        return null;
      });
  }
  return readyPromise;
}

export function currentStaffSession(): StaffSession | null {
  return cachedSession;
}

export async function signInStaff(email: string, passcode: string): Promise<'ok' | 'invalid' | 'error'> {
  if (email.trim().toLowerCase() !== DEMO_STAFF_EMAIL || passcode.trim() !== DEMO_STAFF_PASSCODE) {
    return 'invalid';
  }
  await ensureStaffSession();
  const next: StaffSession = {
    profile: DEMO_STAFF_PROFILE,
    signedInAt: new Date().toISOString(),
  };
  const nextRaw = JSON.stringify(next);
  try {
    const ok = await replaceCollection(staffSessionKey, cachedRaw ?? null, nextRaw);
    if (!ok) {
      const fresh = await readCollection(staffSessionKey);
      const retry = await replaceCollection(staffSessionKey, fresh, nextRaw);
      if (!retry) return 'error';
    }
    cachedRaw = nextRaw;
    cachedSession = next;
    notify(next);
    channel?.postMessage({ type: 'staff-session', session: next });
    return 'ok';
  } catch {
    return 'error';
  }
}

export async function signOutStaff(): Promise<boolean> {
  await ensureStaffSession();
  try {
    const ok = await replaceCollection(staffSessionKey, cachedRaw ?? null, null);
    if (!ok) {
      const fresh = await readCollection(staffSessionKey);
      await replaceCollection(staffSessionKey, fresh, null);
    }
    cachedRaw = null;
    cachedSession = null;
    notify(null);
    channel?.postMessage({ type: 'staff-session', session: null });
    return true;
  } catch {
    return false;
  }
}

export function watchStaffSession(callback: (session: StaffSession | null) => void): () => void {
  listeners.add(callback);
  void ensureStaffSession().then((session) => callback(session));
  return () => {
    listeners.delete(callback);
  };
}

channel?.addEventListener('message', (event) => {
  if (event.data?.type !== 'staff-session') return;
  cachedSession = event.data.session ?? null;
  cachedRaw = cachedSession ? JSON.stringify(cachedSession) : null;
  notify(cachedSession);
});
