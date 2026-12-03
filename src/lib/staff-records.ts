import { z } from 'astro/zod';
import { deweyNotation, resourceFormats, resourceSubjects, sourceAccessKinds } from './resource-fields';

const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => text(max).min(1);
const url = text(2048).refine((value) => {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const parsed = new URL(value);
    return Boolean(parsed.hostname) && !parsed.username && !parsed.password;
  } catch { return false; }
});
const date = z.iso.date();
const grades = z.number().int().min(5).max(12);
const localId = z.string().regex(/^local-[0-9a-f]{32}$/);

export const isbnFields = ['title', 'subtitle', 'creator', 'contributors', 'publisher', 'publicationDate', 'publicationPlace', 'isbn', 'edition', 'language', 'recordedSubjects', 'recordedClassification', 'editionReference'] as const;
export const isbnEvidenceSchema = z.array(z.strictObject({
  editionUrl: url, isbnUrl: url, retrievedOn: date, authorSources: z.array(z.strictObject({ url, retrievedOn: date })).max(12),
  fields: z.array(z.enum(isbnFields)).min(1).max(isbnFields.length), recordedDate: required(100).optional(),
})).max(12);
export type IsbnEvidence = z.infer<typeof isbnEvidenceSchema>;

// A local draft uses the public catalogue's vocabulary, but may leave facts
// unknown that a published record needs. Local records are not public imports.
export const draftSchema = z.strictObject({
  correctionFor: text(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  title: required(400), subtitle: required(400).optional(), alternativeTitle: required(400).optional(), creator: required(300).optional(),
  creatorType: z.enum(['personal', 'corporate']).optional(), contributors: z.array(required(300)).max(30).optional(),
  publisher: required(300).optional(), publicationDate: z.union([z.string().regex(/^\d{4}$/), date]).optional(),
  publicationPlace: required(300).optional(), editionReference: url.optional(),
  recordedSubjects: z.array(required(400)).max(30).optional(), recordedClassification: z.array(required(180)).max(20).optional(),
  isbnEvidence: isbnEvidenceSchema.optional(), isbnReviewed: z.boolean().optional(),
  edition: required(400).optional(), description: required(4000), format: z.enum(resourceFormats),
  subjects: z.array(z.enum(resourceSubjects)).min(1).max(resourceSubjects.length)
    .refine((items) => new Set(items).size === items.length),
  gradeMin: grades, gradeMax: grades, languageName: required(100), languageCode: z.string().regex(/^[a-z]{3}$/),
  isbn: text(50).regex(/^(?:\d{13}|\d{9}[\dX])$/).optional(), isbnQualifier: required(160).optional(),
  gutenberg: text(20).regex(/^\d+$/).optional(),
  ddc: text(60).regex(deweyNotation).optional(), ddcSource: url.optional(), ddcEdition: required(400).optional(), ddcTopic: required(300).optional(),
  source: url, accessKind: z.enum(sourceAccessKinds), provider: required(300).optional(), readingUrl: url.optional(),
  pdfUrl: url.optional(), epubUrl: url.optional(),
  accessNote: required(1000).optional(), rights: required(1600).optional(), rightsUrl: url.optional(),
  metadataSources: z.array(url).max(20).optional(), verifiedOn: date.optional(), verificationNote: required(2500).optional(),
}).superRefine((draft, ctx) => {
  const issue = (field: keyof typeof draft) => ctx.addIssue({ code: 'custom', path: [field] });
  if (draft.gradeMin > draft.gradeMax) issue('gradeMax');
  if (draft.creatorType && !draft.creator) issue('creator');
  if (draft.isbnQualifier && !draft.isbn) issue('isbn');
  if (draft.readingUrl && draft.accessKind !== 'read-online') issue('readingUrl');
  if (draft.ddc || draft.ddcSource || draft.ddcEdition || draft.ddcTopic) {
    if (!draft.ddc) issue('ddc');
    if (!draft.ddcSource) issue('ddcSource');
    if (!draft.ddcEdition) issue('ddcEdition');
  }
});
export type StaffDraft = z.infer<typeof draftSchema>;
export type StaffRecord = { id: string; data: StaffDraft; active?: boolean; removed?: boolean };
export const staffRecordLimit = 250;
export const staffFileLimit = 1024 * 1024;
const backupSchema = z.strictObject({
  format: z.literal('waraq-staff'), version: z.literal(1),
  records: z.array(z.strictObject({ id: localId, data: draftSchema, active: z.boolean().optional(), removed: z.boolean().optional() })).max(staffRecordLimit),
}).refine(({ records }) => new Set(records.map(({ id }) => id)).size === records.length);

export function decodeStaffBackup(raw: string): StaffRecord[] | null {
  if (raw.length > staffFileLimit || new Blob([raw]).size > staffFileLimit) return null;
  try {
    const result = backupSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data.records : null;
  } catch { return null; }
}

export function encodeStaffBackup(records: StaffRecord[]) {
  return JSON.stringify({ format: 'waraq-staff', version: 1, records }, null, 2);
}

export function newStaffId(records: readonly { id: string }[]) {
  let id: string;
  do {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    id = `local-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  } while (records.some((record) => record.id === id));
  return id;
}
