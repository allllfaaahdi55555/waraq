import { z } from 'astro/zod';
import { announcementSchema, type Announcement } from './announcements';
import { localDraftStore } from './staff-local-store';
import { staffFileLimit, staffRecordLimit } from './staff-records';

export const announcementStorageKey = 'waraq-staff-announcements-v1';
const schema = z.strictObject({ format: z.literal('waraq-announcements'), version: z.literal(1), records: z.array(announcementSchema).max(staffRecordLimit) })
  .refine(({ records }) => new Set(records.map(({ id }) => id)).size === records.length);
export function decodeAnnouncementBackup(raw: string) {
  if (raw.length > staffFileLimit || new Blob([raw]).size > staffFileLimit) return null;
  try { const result = schema.safeParse(JSON.parse(raw)); return result.success ? result.data.records : null; }
  catch { return null; }
}
export const encodeAnnouncementBackup = (records: Announcement[]) => JSON.stringify({ format: 'waraq-announcements', version: 1, records }, null, 2);
export const announcementStore = localDraftStore(announcementStorageKey, decodeAnnouncementBackup, encodeAnnouncementBackup, staffRecordLimit, staffFileLimit);
