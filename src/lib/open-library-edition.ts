import { isbn13, normalizeIsbn } from './isbn';
import { fetchAuthor, fetchEdition, LookupFailure, openLibrary } from './open-library-requests';
import type { isbnFields, IsbnEvidence } from './staff-records';

type Field = typeof isbnFields[number];
export type IsbnSuggestion = { field: Field; value: string; code?: string; display?: string };
export type EditionLookup = {
  editionUrl: string; isbnUrl: string; retrievedOn: string; authorSources: IsbnEvidence[number]['authorSources'];
  recordedDate?: string; suggestions: IsbnSuggestion[]; authorsIncomplete: boolean;
};
const item = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
const array = (value: unknown): unknown[] => Array.isArray(value) ? value : [];
const text = (value: unknown, limit: number) => typeof value === 'string' && value.trim() && value.trim().length <= limit ? value.trim() : undefined;
const strings = (value: unknown, limit: number) => [...new Set(array(value).flatMap((entry) => text(entry, limit) ?? []))];
const list = (values: string[], max: number) => values.length && values.length <= max ? values.join('\n') : undefined;

function editorDate(raw: string) {
  if (/^\d{4}$/.test(raw)) return raw;
  let date = raw;
  const named = /^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/i.exec(raw);
  const months = 'january february march april may june july august september october november december'.split(' ');
  if (named) {
    const month = months.findIndex((name) => [name, name.slice(0, 3)].includes(named[1].toLowerCase()));
    if (month < 0) return;
    date = `${named[3]}-${String(month + 1).padStart(2, '0')}-${named[2].padStart(2, '0')}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date) return date;
}

function editionFields(record: Record<string, unknown>, isbn: string, reference: string): IsbnSuggestion[] {
  const matches = [...strings(record.isbn_10, 50), ...strings(record.isbn_13, 50)].map(normalizeIsbn).filter((value) => isbn13(value) === isbn13(isbn));
  const rawDate = text(record.publish_date, 100);
  const date = rawDate && editorDate(rawDate);
  const language = [...new Set(array(record.languages).flatMap((entry) => /^\/languages\/([a-z]{3})$/.exec(String(item(entry).key))?.[1] ?? []))];
  const suggestions: IsbnSuggestion[] = [];
  const add = (field: Field, value?: string) => { if (value) suggestions.push({ field, value }); };
  add('title', text(record.title, 400)); add('subtitle', text(record.subtitle, 400));
  add('publisher', text(strings(record.publishers, 300).join('; '), 300));
  add('publicationPlace', text(strings(record.publish_places, 300).join('; '), 300));
  if (rawDate) suggestions.push({ field: 'publicationDate', value: date ?? '', display: rawDate });
  add('isbn', matches.includes(isbn) ? isbn : matches[0]);
  add('edition', text(record.edition_name, 400) ?? text(record.edition, 400));
  if (language.length === 1 && typeof Intl.DisplayNames === 'function') {
    const code = language[0];
    const name = new Intl.DisplayNames(['en'], { type: 'language', fallback: 'none' }).of(code);
    if (name) suggestions.push({ field: 'language', value: name, code });
  }
  add('recordedSubjects', list(strings(record.subjects, 400), 30));
  const classifications = [...strings(record.dewey_decimal_class, 170).map((value) => `DDC: ${value}`), ...strings(record.lc_classifications, 170).map((value) => `LCC: ${value}`)];
  add('recordedClassification', list(classifications, 20));
  add('editionReference', reference);
  return suggestions;
}

async function editionAuthors(record: Record<string, unknown>, isCurrent: () => boolean) {
  const keys = array(record.authors).map((entry) => text(item(entry).key, 80));
  const names: (string | undefined)[] = [];
  const sources: EditionLookup['authorSources'] = [];
  for (const key of keys.slice(0, 6)) {
    if (!isCurrent()) break;
    if (!key || !/^\/authors\/OL\d+A$/.test(key)) { names.push(undefined); continue; }
    try {
      const retrieved = await fetchAuthor(key);
      const author = item(retrieved?.data);
      const name = author.key === key ? text(author.name, 300) : undefined;
      names.push(name);
      if (name && retrieved) sources.push({ url: `${openLibrary}${key}.json`, retrievedOn: retrieved.retrievedOn });
    } catch (error) {
      names.push(undefined);
      if (error instanceof LookupFailure && error.issue === 'rateLimited') break;
    }
  }
  return { names, sources, incomplete: names.length !== keys.length || names.some((name) => !name) };
}

export async function lookUpEdition(isbn: string, isCurrent: () => boolean): Promise<EditionLookup> {
  const retrieved = await fetchEdition(isbn);
  if (!retrieved) throw new LookupFailure('notFound');
  const record = item(retrieved.data);
  const key = String(record.key);
  if (!/^\/books\/OL\d+M$/.test(key) || (record.type && item(record.type).key !== '/type/edition')) throw new LookupFailure('unexpectedEdition');
  const recorded = [...strings(record.isbn_10, 50), ...strings(record.isbn_13, 50)].map(isbn13).filter(Boolean);
  if (recorded.length && !recorded.includes(isbn13(isbn))) throw new LookupFailure('unexpectedEdition');
  const reference = `${openLibrary}${key}`;
  const suggestions = editionFields(record, isbn, reference);
  const { names, sources, incomplete } = await editionAuthors(record, isCurrent);
  if (names[0]) suggestions.push({ field: 'creator', value: names[0] });
  if (!incomplete && names.length > 1) suggestions.push({ field: 'contributors', value: names.slice(1).join('\n') });
  return { editionUrl: `${reference}.json`, isbnUrl: `${openLibrary}/isbn/${isbn}.json`, retrievedOn: retrieved.retrievedOn,
    authorSources: [...new Map(sources.map((source) => [source.url, source])).values()], recordedDate: text(record.publish_date, 100), suggestions, authorsIncomplete: incomplete };
}