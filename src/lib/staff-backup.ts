import { z } from 'astro/zod';
import { readCollection, replaceCollection } from './library-database';
import { catalogueStore, staffStorageKey } from './staff-storage';
import { decodeStaffBackup, encodeStaffBackup, staffFileLimit } from './staff-records';
import { announcementStore, announcementStorageKey, decodeAnnouncementBackup, encodeAnnouncementBackup } from './staff-announcement-storage';
import { decodeToolBackup, encodeToolBackup, toolStorageKey, toolStore } from './staff-tool-storage';
import { selectionStore, selectionStorageKey, decodeSelections, encodeSelections } from './library-selections';
import type { localDraftStore } from './staff-local-store';

export const draftAreas = ['catalogue', 'tools', 'announcements', 'selections'] as const;
export type DraftArea = typeof draftAreas[number];
export const staffDraftKeys = [staffStorageKey, toolStorageKey, announcementStorageKey, selectionStorageKey];
export const completeLimit = 4 * staffFileLimit + 8192;
export type RestoreCounts = { added: number; same: number; conflicts: number };
export type RestorePlan = RestoreCounts & { apply: () => Promise<boolean> };

const PRE_RESTORE_KEY = 'waraq-staff-pre-restore';

function backupArea<T extends { id: string }>(
  store: ReturnType<typeof localDraftStore<T>>,
  decode: (raw: string) => T[] | null,
  encode: (records: T[]) => string,
  alternateId: (record: T) => string | undefined = () => undefined,
) {
  return {
    read() {
      const snapshot = store.read();
      if (snapshot.state !== 'ready') return snapshot;
      return { state: 'ready' as const, raw: encode(snapshot.records) };
    },
    clear: store.clear,
    async revertTo(raw: string | null): Promise<boolean> {
      const current = store.read();
      if (current.state !== 'ready') return false;
      if (raw === null) {
        if (current.raw === null) return true;
        return await store.clear(current.raw);
      }
      const records = decode(raw);
      if (!records) return false;
      return (await store.write(current, records)) === 'saved';
    },
    prepare(raw: string): RestorePlan | 'invalid' | 'blocked' {
      const incoming = decode(raw);
      if (!incoming) return 'invalid';
      const state = store.read();
      if (state.state !== 'ready') return 'blocked';
      const next = [...state.records];
      const ids = new Map(next.map((entry) => [entry.id, entry]));
      const aliases = new Set(next.map(alternateId).filter(Boolean));
      const counts: RestoreCounts = { added: 0, same: 0, conflicts: 0 };
      for (const entry of incoming) {
        const existing = ids.get(entry.id);
        const alias = alternateId(entry);
        if (existing && JSON.stringify(existing) === JSON.stringify(entry)) counts.same++;
        else if (existing || (alias && aliases.has(alias))) counts.conflicts++;
        else {
          next.push(entry);
          counts.added++;
          ids.set(entry.id, entry);
          if (alias) aliases.add(alias);
        }
      }
      if (!store.fits(next)) return 'blocked';
      return { ...counts, apply: async () => !counts.added || (await store.write(state, next)) === 'saved' };
    },
  };
}

export const backupAreas = {
  catalogue: backupArea(catalogueStore, decodeStaffBackup, encodeStaffBackup, ({ active, data }) => (active ? data.correctionFor : undefined)),
  tools: backupArea(toolStore, decodeToolBackup, encodeToolBackup, (entry) => entry.correctionFor ?? entry.data.id),
  announcements: backupArea(announcementStore, decodeAnnouncementBackup, encodeAnnouncementBackup),
  selections: backupArea(selectionStore, decodeSelections, encodeSelections),
};

const envelope = z.record(z.string(), z.unknown());
const complete = z.strictObject({
  format: z.literal('waraq-staff-complete'),
  version: z.literal(1),
  exportedAt: z.string().optional(),
  integrity: z.string().optional(),
  sections: z.strictObject({
    catalogue: envelope,
    tools: envelope,
    announcements: envelope,
    selections: envelope.optional(),
  }),
});
const names = {
  'waraq-staff': 'catalogue',
  'waraq-tools': 'tools',
  'waraq-announcements': 'announcements',
  'waraq-selections': 'selections',
} as const;

async function sha256Hex(text: string): Promise<string | undefined> {
  if (!globalThis.crypto?.subtle) return undefined;
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function encodeCompleteBackup() {
  const sections: Record<string, unknown> = {};
  for (const key of draftAreas) {
    const snapshot = backupAreas[key].read();
    if (snapshot.state !== 'ready') return null;
    sections[key] = JSON.parse(snapshot.raw);
  }
  return JSON.stringify({ format: 'waraq-staff-complete', version: 1, sections });
}

export async function encodeVerifiedCompleteBackup(): Promise<string | null> {
  const sections: Record<string, unknown> = {};
  for (const key of draftAreas) {
    const snapshot = backupAreas[key].read();
    if (snapshot.state !== 'ready') return null;
    sections[key] = JSON.parse(snapshot.raw);
  }
  const integrity = await sha256Hex(JSON.stringify(sections));
  return JSON.stringify({
    format: 'waraq-staff-complete',
    version: 1,
    exportedAt: new Date().toISOString(),
    ...(integrity ? { integrity } : {}),
    sections,
  });
}

export async function verifyBackupIntegrity(raw: string): Promise<'ok' | 'mismatch' | 'unverified'> {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return 'unverified';
  }
  const full = complete.safeParse(value);
  if (!full.success || !full.data.integrity) return 'unverified';
  const expected = await sha256Hex(JSON.stringify(full.data.sections));
  if (!expected) return 'unverified';
  return expected === full.data.integrity ? 'ok' : 'mismatch';
}

export function planStaffRestore(raw: string): RestorePlan[] | 'invalid' | 'blocked' {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return 'invalid';
  }
  const full = complete.safeParse(value);
  if (full.success) {
    try {
      const plans = draftAreas
        .filter((key) => full.data.sections[key] !== undefined)
        .map((key) => backupAreas[key].prepare(JSON.stringify(full.data.sections[key])));
      if (plans.some((plan) => plan === 'invalid')) return 'invalid';
      if (plans.some((plan) => plan === 'blocked')) return 'blocked';
      return plans.filter((plan): plan is RestorePlan => typeof plan !== 'string');
    } catch {
      return 'invalid';
    }
  }
  const format = z.object({ format: z.enum(['waraq-staff', 'waraq-tools', 'waraq-announcements', 'waraq-selections']) }).safeParse(value);
  if (!format.success) return 'invalid';
  const plan = backupAreas[names[format.data.format]].prepare(raw);
  return typeof plan === 'string' ? plan : [plan];
}

export async function savePreRestoreSnapshot(): Promise<boolean> {
  const sections: Partial<Record<DraftArea, string | null>> = {};
  const stores = {
    catalogue: catalogueStore,
    tools: toolStore,
    announcements: announcementStore,
    selections: selectionStore,
  };
  for (const area of draftAreas) {
    const snap = stores[area].read();
    if (snap.state === 'ready') sections[area] = snap.raw;
  }
  const payload = JSON.stringify({ savedAt: new Date().toISOString(), sections });
  try {
    const prev = await readCollection(PRE_RESTORE_KEY);
    return await replaceCollection(PRE_RESTORE_KEY, prev, payload);
  } catch {
    return false;
  }
}

export async function hasPreRestoreSnapshot(): Promise<boolean> {
  try {
    const raw = await readCollection(PRE_RESTORE_KEY);
    return Boolean(raw);
  } catch {
    return false;
  }
}

export async function undoLastRestore(): Promise<boolean> {
  try {
    const raw = await readCollection(PRE_RESTORE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { sections?: Partial<Record<DraftArea, string | null>> };
    if (!parsed.sections) return false;
    for (const area of draftAreas) {
      if (area in parsed.sections) {
        const ok = await backupAreas[area].revertTo(parsed.sections[area] ?? null);
        if (!ok) return false;
      }
    }
    await replaceCollection(PRE_RESTORE_KEY, raw, null);
    return true;
  } catch {
    return false;
  }
}

export async function restoreStaffPlans(plans: RestorePlan[]) {
  const counts: RestoreCounts = { added: 0, same: 0, conflicts: 0 };
  for (const plan of plans) {
    counts.same += plan.same;
    counts.conflicts += plan.conflicts;
  }
  if (plans.some((plan) => plan.added > 0)) {
    await savePreRestoreSnapshot();
  }
  for (const plan of plans) {
    if (!(await plan.apply())) return { counts, failed: true };
    counts.added += plan.added;
  }
  return { counts, failed: false };
}
