import { utcDay } from './announcements';
import { announcementStore } from './staff-announcement-storage';
import type { StaffRecord } from './staff-records';
import { catalogueStore } from './staff-storage';
import { toolStore } from './staff-tool-storage';

export const hasReviewDate = (value?: string, day = utcDay()) => !!value && value <= day;
const accessLabel = {
  'read-online': 'Read Online', 'view-pdf': 'View PDF',
  'external-resource': 'External Resource', 'abstract-only': 'Abstract Only',
} as const;
function catalogueContribution({ id, data }: StaffRecord) {
  const date = data.publicationDate;
  const files = [data.pdfUrl && { format: 'PDF', label: 'PDF', url: data.pdfUrl }, data.epubUrl && { format: 'EPUB', label: 'EPUB', url: data.epubUrl }].filter(Boolean);
  return {
    draftId: id, operation: data.correctionFor ? 'merge' : 'add', targetId: data.correctionFor ?? id,
    record: {
      id: data.correctionFor ?? id, title: data.title, description: data.description, format: data.format,
      creator: data.creator ?? (data.correctionFor ? undefined : null), creatorType: data.creatorType,
      contributors: data.contributors, edition: data.edition ?? (data.correctionFor ? undefined : null),
      subjects: data.subjects, grades: { min: data.gradeMin, max: data.gradeMax },
      language: { name: data.languageName, code: data.languageCode },
      publication: { publisher: data.publisher, place: data.publicationPlace, ...(date && (date.length === 4 ? { year: date } : { released: date })) },
      identifiers: { isbn: data.isbn && { value: data.isbn, qualifier: data.isbnQualifier }, gutenberg: data.gutenberg },
      ddc: data.ddc && { notation: data.ddc, subject: data.ddcTopic, sourceUrl: data.ddcSource, sourceEdition: data.ddcEdition },
      source: data.source, access: { kind: data.accessKind, provider: data.provider, label: data.correctionFor ? undefined : accessLabel[data.accessKind], note: data.accessNote, readingUrl: data.readingUrl, downloads: files.length ? files : undefined },
      rights: data.rights, rightsUrl: data.rightsUrl, verifiedOn: data.verifiedOn,
      metadataSources: [...new Set([...(data.metadataSources ?? []), ...(data.isbnEvidence ?? []).flatMap(({ editionUrl, isbnUrl, authorSources }) => [editionUrl, isbnUrl, ...authorSources.map(({ url }) => url)])])].map((url) => ({ label: 'Metadata source', url })), verificationNote: data.verificationNote,
    },
    notes: { alternativeTitle: data.alternativeTitle, subtitle: data.subtitle, editionReference: data.editionReference,
      recordedSubjects: data.recordedSubjects, recordedClassification: data.recordedClassification, isbnEvidence: data.isbnEvidence },
  };
}

function uniqueTargets<T>(records: T[], target: (record: T) => string) {
  const counts = new Map<string, number>();
  for (const record of records) {
    const id = target(record); counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return records.filter((record) => counts.get(target(record)) === 1);
}
export function publicationHandoff(publicResources: ReadonlySet<string>, publicTools: ReadonlySet<string>, publicAnnouncements: ReadonlySet<string>) {
  const catalogue = catalogueStore.read();
  const tools = toolStore.read();
  const announcements = announcementStore.read();
  if (catalogue.state !== 'ready' || tools.state !== 'ready' || announcements.state !== 'ready') return null;
  const day = utcDay();
  const resourceRecords = uniqueTargets(catalogue.records, ({ id, data }) => data.correctionFor ?? id).filter(({ id, data, removed }) => !removed && hasReviewDate(data.verifiedOn, day)
    && (data.metadataSources?.length || data.isbnEvidence?.length) && (!data.isbnEvidence?.length || data.isbnReviewed) && data.rights && data.rightsUrl && data.accessNote
    && (!data.ddc || data.ddcTopic) && (!data.isbn || data.isbnQualifier)
    && (data.correctionFor ? publicResources.has(data.correctionFor) : !publicResources.has(id) && data.publisher && data.provider));
  const toolRecords = uniqueTargets(tools.records, ({ data }) => data.id).filter(({ data, correctionFor, removed }) => !removed && hasReviewDate(data.reviewedOn, day)
    && data.sources.length && (!data.resourceId || publicResources.has(data.resourceId))
    && (correctionFor ? correctionFor === data.id && publicTools.has(correctionFor) : !publicTools.has(data.id)));
  const announcementRecords = announcements.records.filter(({ reviewedOn, state }) => hasReviewDate(reviewedOn, day) && state !== 'draft');
  const included = { catalogue: resourceRecords.length, tools: toolRecords.length, announcements: announcementRecords.length };
  const skipped = catalogue.records.length + tools.records.length + announcements.records.length - included.catalogue - included.tools - included.announcements;
  const sections = {
    catalogue: resourceRecords.map(catalogueContribution),
    tools: toolRecords.map(({ id, data, correctionFor }) => ({ draftId: id, operation: correctionFor ? 'replace' : 'add', targetId: data.id, record: data })),
    announcements: announcementRecords.map((record) => ({ draftId: record.id, operation: publicAnnouncements.has(record.id) ? 'replace' : 'add', targetId: record.id, record })),
  };
  return { included, skipped, payload: { format: 'waraq-publication-handoff', version: 1, exportedOn: day, sections } };
}