import { z } from 'astro/zod';
import { localDraftStore, watchStaffDrafts } from './staff-local-store';
import { staffFileLimit } from './staff-records';

export const homeBooks = ['alice-in-wonderland', 'se-frankenstein', 'wikisource-ibn-battuta', 'se-pride-and-prejudice'];
export const homeTools = ['google-scholar', 'desmos', 'makecode', 'draw-io', 'phet'];
export const homePaths = ['earth-and-climate', 'oman-heritage'];
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120);
const schema = z.strictObject({ format: z.literal('waraq-selections'), version: z.literal(1), records: z.array(z.strictObject({
  id: id.refine((value) => /^home-(books|tools|paths|courses)$/.test(value) || value.startsWith('path-')),
  ids: z.array(id).max(20).refine((values) => new Set(values).size === values.length),
})).max(50) }).refine(({ records }) => new Set(records.map(({ id }) => id)).size === records.length);
export type LibrarySelection = z.infer<typeof schema>['records'][number];
export const selectionStorageKey = 'waraq-library-selections-v1';
export function decodeSelections(raw: string) {
  if (new Blob([raw]).size > staffFileLimit) return null;
  try { const value = schema.safeParse(JSON.parse(raw)); return value.success ? value.data.records : null; }
  catch { return null; }
}
export const encodeSelections = (records: LibrarySelection[]) => JSON.stringify({ format: 'waraq-selections', version: 1, records });
export const selectionStore = localDraftStore(selectionStorageKey, decodeSelections, encodeSelections, 50, staffFileLimit);
export function watchSelections(callback: (records: LibrarySelection[]) => void) {
  let signature: string | undefined;
  const refresh = () => {
    const snapshot = selectionStore.read();
    const data = snapshot.state === 'ready' ? snapshot.records : [];
    const next = JSON.stringify(data);
    if (next !== signature) { signature = next; callback(data); }
  };
  void selectionStore.ready().then(refresh);
  watchStaffDrafts([selectionStorageKey], refresh);
}