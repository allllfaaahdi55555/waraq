import { z } from 'astro/zod';
import { localDraftStore } from './staff-local-store';
import { staffFileLimit, staffRecordLimit } from './staff-records';
import { toolDraftSchema, type ToolDraft } from './tools';

export const toolStorageKey = 'waraq-staff-tools-v1';
const schema = z.strictObject({ format: z.literal('waraq-tools'), version: z.literal(1), records: z.array(toolDraftSchema).max(staffRecordLimit) })
  .refine(({ records }) => new Set(records.map(({ id }) => id)).size === records.length);
export function decodeToolBackup(raw: string) {
  if (raw.length > staffFileLimit || new Blob([raw]).size > staffFileLimit) return null;
  try { const result = schema.safeParse(JSON.parse(raw)); return result.success ? result.data.records : null; }
  catch { return null; }
}
export const encodeToolBackup = (records: ToolDraft[]) => JSON.stringify({ format: 'waraq-tools', version: 1, records }, null, 2);
export const toolStore = localDraftStore(toolStorageKey, decodeToolBackup, encodeToolBackup, staffRecordLimit, staffFileLimit);
