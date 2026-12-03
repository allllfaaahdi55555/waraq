import type { CollectionEntry } from 'astro:content';
import { normalizeIdentifier, normalizeSearch } from './catalogue';
import { isbn13 } from './isbn';
import type { StaffDraft } from './staff-records';

export type PublishedDraft = { id: string; data: StaffDraft };

export function publishedDraft({ id, data }: CollectionEntry<'resources'>): PublishedDraft {
  const { publication, identifiers, ddc, access } = data;
  const uniqueFile = (format: 'PDF' | 'EPUB') => {
    const files = access.downloads.filter((file) => file.format === format);
    return files.length === 1 ? files[0].url : undefined;
  };
  return { id, data: {
    correctionFor: id, title: data.title, creator: data.creator ?? undefined, creatorType: data.creatorType ?? undefined,
    contributors: data.contributors, publisher: publication.publisher, publicationDate: publication.released ?? publication.year,
    publicationPlace: publication.place, recordedSubjects: data.subjectHeadings.map(({ heading }) => heading),
    edition: data.edition ?? undefined, description: data.description, format: data.format, subjects: data.subjects,
    gradeMin: data.grades.min, gradeMax: data.grades.max, languageName: data.language.name, languageCode: data.language.code,
    isbn: identifiers.isbn && normalizeIdentifier(identifiers.isbn.value).toUpperCase(), isbnQualifier: identifiers.isbn?.qualifier,
    gutenberg: identifiers.gutenberg, ddc: ddc?.notation, ddcSource: ddc?.sourceUrl, ddcEdition: ddc?.sourceEdition,
    ddcTopic: ddc?.subject, source: data.source, accessKind: access.kind, provider: access.provider,
    readingUrl: access.readingUrl, pdfUrl: uniqueFile('PDF'), epubUrl: uniqueFile('EPUB'),
    accessNote: access.note, rights: data.rights, rightsUrl: data.rightsUrl,
    metadataSources: data.metadataSources?.map(({ url }) => url), verificationNote: data.verificationNote,
  } };
}

export function reviewFlags(data: StaffDraft) {
  const flags = [] as Array<'reviewSource' | 'reviewRights' | 'reviewDdc' | 'reviewIsbn'>;
  if (!data.metadataSources?.length && !data.isbnEvidence?.length) flags.push('reviewSource');
  if (!data.rights) flags.push('reviewRights');
  if (!data.ddc) flags.push('reviewDdc');
  if (data.isbnEvidence?.length && !data.isbnReviewed) flags.push('reviewIsbn');
  return flags;
}

export function publicReviewFlags(data: StaffDraft) {
  const flags: Array<ReturnType<typeof reviewFlags>[number] | 'missingDate' | 'missingId'> = reviewFlags(data);
  if (!data.publicationDate) flags.push('missingDate');
  if (!data.isbn && !data.gutenberg) flags.push('missingId');
  return flags;
}

function comparableUrl(value: string) {
  try { const url = new URL(value); url.hash = ''; return url.href.replace(/\/$/, ''); }
  catch { return ''; }
}

export function possibleDuplicate(
  values: { title: string; isbn: string; source: string },
  candidates: PublishedDraft[],
) {
  const title = normalizeSearch(values.title);
  const isbn = isbn13(values.isbn) ?? normalizeIdentifier(values.isbn);
  const source = comparableUrl(values.source);
  return (isbn ? candidates.find(({ data }) => data.isbn && isbn === (isbn13(data.isbn) ?? normalizeIdentifier(data.isbn))) : undefined)
    ?? (source ? candidates.find(({ data }) => source === comparableUrl(data.source)) : undefined)
    ?? (title ? candidates.find(({ data }) => title === normalizeSearch(data.title)) : undefined);
}
