import type { CollectionEntry } from 'astro:content';
import { catalogueStore, staffStorageKey } from './staff-storage';
import { watchStaffDrafts } from './staff-local-store';
import { catalogueMetadata, catalogueSearchData } from './catalogue';
import { localeBase, nameLanguage, useTranslations, term, type Locale } from '../i18n/ui';
import type { StaffRecord } from './staff-records';

type Resource = CollectionEntry<'resources'>;
let seed: Promise<Resource[]> | undefined;
export function catalogueEntries() {
  return seed ??= fetch(`${import.meta.env.BASE_URL}exports/catalogue.json`).then(async (response) => {
    if (!response.ok) throw new Error('Catalogue unavailable');
    const { records } = await response.json() as { records: Array<{ id: string } & Resource['data']> };
    return records.map(({ id, ...data }) => ({ id, data, collection: 'resources' } as Resource));
  }).catch((error) => { seed = undefined; throw error; });
}
export function activeCatalogue() {
  const snapshot = catalogueStore.read();
  return snapshot.state === 'ready' ? snapshot.records.filter(({ active }) => active) : [];
}
export const catalogueId = ({ id, data }: StaffRecord) => data.correctionFor ?? id;
export function catalogueHref(id: string, locale: Locale) {
  const base = `${localeBase(locale)}resources/`;
  return id.startsWith('local-') ? `${base}record/?id=${encodeURIComponent(id)}` : `${base}${id}/`;
}
export function workingResource(record: StaffRecord, seed?: Resource): Resource {
  const s = seed?.data, d = record.data;
  const preserveAccess = s?.source === d.source;
  const priorAccess = preserveAccess ? s?.access : undefined;
  const downloads = [...(priorAccess?.downloads ?? [])];
  for (const [format, url] of [['PDF', d.pdfUrl], ['EPUB', d.epubUrl]] as const) {
    if (url && !downloads.some((file) => file.url === url)) downloads.push({ format, url, label: format });
  }
  const year = d.publicationDate?.length === 4 ? d.publicationDate : undefined;
  const released = d.publicationDate?.length === 10 ? d.publicationDate : undefined;
  return { id: catalogueId(record), collection: 'resources', data: {
    ...s, title: d.title, creator: d.creator ?? null, creatorType: d.creator ? d.creatorType ?? null : null,
    contributors: d.contributors ?? [], description: d.description, subjects: d.subjects,
    grades: { min: d.gradeMin, max: d.gradeMax }, language: { name: d.languageName, code: d.languageCode }, format: d.format,
    publication: { publisher: d.publisher ?? s?.publication.publisher ?? '', place: d.publicationPlace ?? s?.publication.place, year, released },
    edition: d.edition ?? null, identifiers: { isbn: d.isbn ? { value: d.isbn, qualifier: d.isbnQualifier ?? '' } : undefined, gutenberg: d.gutenberg },
    subjectHeadings: s?.subjectHeadings ?? [], ddc: d.ddc && d.ddcSource && d.ddcEdition ? { notation: d.ddc, subject: d.ddcTopic ?? '', sourceEdition: d.ddcEdition, sourceUrl: d.ddcSource } : undefined,
    source: d.source, rights: d.rights ?? (preserveAccess ? s?.rights ?? '' : ''), rightsUrl: d.rightsUrl ?? (preserveAccess ? s?.rightsUrl : undefined),
    featured: s?.featured ?? false, verifiedOn: d.verifiedOn ?? s?.verifiedOn, verificationNote: d.verificationNote ?? s?.verificationNote,
    metadataSources: d.metadataSources?.map((url) => s?.metadataSources?.find((source) => source.url === url) ?? { label: url, url }) ?? s?.metadataSources,
    access: { kind: d.accessKind, provider: d.provider ?? priorAccess?.provider ?? '', label: priorAccess?.label ?? '', note: d.accessNote ?? priorAccess?.note ?? '', readingUrl: d.readingUrl,
      downloads, newWindow: priorAccess?.newWindow ?? false, localPdf: priorAccess?.localPdf, availabilityNote: priorAccess?.availabilityNote },
  } } as Resource;
}
export function workingEntries(entries: Resource[], records: StaffRecord[]) {
  const all = new Map(entries.map((entry) => [entry.id, entry]));
  for (const record of records) {
    const id = catalogueId(record);
    if (record.removed) all.delete(id);
    else all.set(id, workingResource(record, all.get(id)));
  }
  return all;
}
export function watchCatalogue(callback: (records: StaffRecord[]) => void) {
  let previous: string | undefined;
  const refresh = () => {
    const records = activeCatalogue();
    const signature = JSON.stringify(records);
    if (signature !== previous) { previous = signature; callback(records); }
  };
  void catalogueStore.ready().then(refresh);
  watchStaffDrafts([staffStorageKey], refresh);
}
export function renderWorkingCard(card: HTMLElement, entry: Resource, locale: Locale) {
  const { data, id } = entry, t = useTranslations(locale);
  const { access, year } = catalogueMetadata(entry);
  Object.assign(card.dataset, { id, title: data.title, creator: data.creator ?? '', year: year ?? '', subjects: JSON.stringify(data.subjects), format: data.format,
    access: JSON.stringify(access), language: data.language.code, gradeMin: data.grades.min, gradeMax: data.grades.max, search: JSON.stringify(catalogueSearchData(data)) });
  const cover = card.querySelector('.resource-cover');
  const fallbackTitle = cover?.querySelector<HTMLElement>('.cover-title');
  if (fallbackTitle) {
    fallbackTitle.textContent = data.title.split(';')[0];
    fallbackTitle.lang = nameLanguage(data.title);
  }
  const existingImage = cover?.querySelector('img');
  if (existingImage) {
    existingImage.removeAttribute('data-cover-pending');
    existingImage.addEventListener('error', () => existingImage.remove(), { once: true });
  }
  if (cover && data.cover && !existingImage) {
    const url = data.cover.url ?? (data.cover.id ? `https://covers.openlibrary.org/b/id/${data.cover.id}-M.jpg?default=false` : undefined);
    if (url) {
      const image = document.createElement('img'); image.src = url; image.alt = ''; image.loading = 'lazy'; image.decoding = 'async';
      image.width = data.cover.width; image.height = data.cover.height; image.referrerPolicy = 'no-referrer';
      cover.classList.remove('cover-placeholder'); image.onerror = () => { image.remove(); cover.classList.add('cover-placeholder'); };
      cover.append(image);
    }
  }
  const href = catalogueHref(id, locale);
  const link = card.querySelector<HTMLAnchorElement>('h3 a')!;
  const title = link.querySelector('bdi')!; title.textContent = data.title; title.lang = nameLanguage(data.title);
  link.href = href;
  const coverLink = card.querySelector<HTMLAnchorElement>('.catalogue-cover-link');
  if (coverLink) coverLink.href = href;
  const creator = card.querySelector<HTMLElement>('.resource-creator');
  if (creator) { creator.textContent = data.creator ?? ''; creator.lang = nameLanguage(data.creator ?? ''); }
  const meta = card.querySelectorAll('.catalogue-entry-meta');
  if (meta[0]) meta[0].textContent = t('grades', { min: data.grades.min, max: data.grades.max });
  if (meta[1]) meta[1].textContent = [term(data.format, locale), year].filter(Boolean).join(' · ');
  const accessText = card.querySelector('.catalogue-entry-access');
  if (accessText) accessText.textContent = `${t('access')}: ${access.map((kind) => t(`access.${kind}`)).join(' · ')}`;
  updateBookmark(card, id, data.title);
  return card;
}
export function updateBookmark(card: HTMLElement, id: string, title: string) {
  const bookmark = card.querySelector<HTMLElement>('[data-bookmark]');
  if (!bookmark) return;
  bookmark.dataset.bookmark = id;
  bookmark.dataset.bookmarkTitle = title;
  for (const button of bookmark.querySelectorAll('button')) {
    const label = button.getAttribute('aria-label')?.split(': ')[0] ?? button.textContent?.trim();
    button.setAttribute('aria-label', `${label}: \u2068${title}\u2069`);
  }
}