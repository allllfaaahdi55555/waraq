import type { CollectionEntry } from 'astro:content';

import { term } from '../i18n/ui';
import { resourceAccess } from './access';
export { accessLabels } from './access';

// Describe recorded access, not licensing, live availability or local hosting.
export function catalogueMetadata(resource: CollectionEntry<'resources'>) {
  const { data } = resource;
  const access = [...new Set(resourceAccess(resource).map(({ kind }) => kind))];
  const recordedYear = data.publication.released?.slice(0, 4) ?? data.publication.year;
  return { access, year: recordedYear ? Number(recordedYear) : null };
}

export function normalizeSearch(value: string) {
  return value.normalize('NFKC')
    .replace(/[‘’]/g, "'")
    .replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

export function normalizeIdentifier(value: string) {
  return normalizeSearch(value).replace(/^isbn(?:[\s-]*(?:10|13))?\s*:?\s*/, '').replace(/[^a-z0-9]/g, '');
}

export function normalizeClassification(value: string) {
  return normalizeSearch(value).replace(/^ddc\s*:?\s*/, '').replace(/[\/'.\s]/g, '');
}

export function catalogueSearchData(data: CollectionEntry<'resources'>['data']) {
  // Only resource identifiers, never cover IDs, ISBNs inferred from covers, or source-edition dates.
  const identifiers = [
    ...(data.identifiers.isbn ? [data.identifiers.isbn.value] : []),
    ...(data.identifiers.gutenberg ? [data.identifiers.gutenberg, `Project Gutenberg ${data.identifiers.gutenberg}`, `Project Gutenberg eBook ${data.identifiers.gutenberg}`] : []),
  ];
  const subjectTerms = data.subjectHeadings.map(({ heading }) => heading).join(' ');
  const categories = [...data.subjects, data.format, data.language.name];
  return {
    keywords: normalizeSearch([
      data.title, data.creator, ...data.contributors, subjectTerms, data.description, data.access.provider,
      ...categories, ...categories.map((value) => term(value, 'ar')),
      ...identifiers, ...identifiers.map(normalizeIdentifier), data.ddc?.notation, data.ddc?.notation.replace(/[\/']/g, ''),
    ].join(' ')),
    title: normalizeSearch(data.title),
    creator: normalizeSearch([data.creator, ...data.contributors].join(' ')),
    subjectTerms: normalizeSearch(subjectTerms),
    identifiers: identifiers.map(normalizeIdentifier),
    ddc: data.ddc ? normalizeClassification(data.ddc.notation) : '',
  };
}

export type CatalogueSearchData = ReturnType<typeof catalogueSearchData>;
