import type { CollectionEntry } from 'astro:content';
import { actionLabel, resourceAccess } from './access';
import { useTranslations, term, nameLanguage, type Locale } from '../i18n/ui';
import { catalogueEntries, catalogueId, renderWorkingCard, watchCatalogue, workingEntries } from './working-catalogue';
import { makeResourceDiscovery } from './related-resources';
import { refreshBookmarks } from './personal-bookmarks';
import { recordVisit } from './personal-library-store';

type Resource = CollectionEntry<'resources'>;
function element<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) { node.textContent = text; node.dir = 'auto'; }
  return node;
}
function detail(host: HTMLElement, entry: Resource, locale: Locale, template: HTMLTemplateElement) {
  const t = useTranslations(locale), { data } = entry;
  const h = element('h1', data.title); h.lang = nameLanguage(data.title);
  const section = element('section', undefined, 'detail-section');
  const description = element('p', locale === 'ar' ? data.course?.descriptionAr ?? data.description : data.description);
  description.dataset.speak = '';
  section.append(element('h2', t('overview')), description, element('p', t('suggestedGrades', { min: data.grades.min, max: data.grades.max }), 'metadata-note'));
  const actions = element('ul', undefined, 'resource-actions');
  for (const action of resourceAccess(entry, locale)) {
    const li = element('li'), link = element('a', actionLabel(action, locale), 'button');
    link.href = action.href;
    if (action.newWindow) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    if (action.kind === 'download' && action.local) link.download = '';
    li.append(link); actions.append(li);
  }
  const facts = element('dl', undefined, 'resource-facts');
  for (const [label, value] of [[t('creator'), data.creator], [t('publisher'), data.publication.publisher], [t('publicationDate'), data.publication.released ?? data.publication.year], [t('edition'), data.edition], [t('identifier'), data.identifiers.isbn?.value], [t('place'), data.publication.place], [t('dewey'), data.ddc?.notation], [t('catalogueSubjects'), data.subjectHeadings.map(({ heading }) => heading).join('; ')], [t('language'), data.language.name], [t('resourceType'), term(data.format, locale)]]) {
    if (value) { const row = element('div'); row.append(element('dt', label), element('dd', value)); facts.append(row); }
  }
  const card = renderWorkingCard(template.content.firstElementChild!.cloneNode(true) as HTMLElement, entry, locale);
  const cover = card.querySelector('.resource-cover img') ? card.querySelector('.resource-cover') : undefined;
  const heading = element('header', undefined, cover ? 'resource-heading' : 'page-intro');
  if (cover) { cover.classList.add('detail-cover'); heading.append(cover); }
  const identity = element('div', undefined, 'resource-identity'); identity.append(h, card.querySelector('[data-bookmark]')!); heading.append(identity);
  host.replaceChildren(heading, actions, element('p', data.access.note, 'external-note'), section, facts);
  if (data.access.availabilityNote) actions.after(element('p', data.access.availabilityNote, 'access-limitation'));
  addProvenance(host, entry, locale);
  if (data.rights || data.rightsUrl) {
    const rights = element('section', undefined, 'detail-section'); rights.append(element('h2', t('rightsReuse')));
    if (data.rights) rights.append(element('p', data.rights));
    if (data.rightsUrl) { const link = element('a', t('rightsGuidance'), 'text-link'); link.href = data.rightsUrl; rights.append(link); }
    host.append(rights);
  }
}
function addProvenance(host: HTMLElement, entry: Resource, locale: Locale) {
  const t = useTranslations(locale), { data } = entry;
  const section = element('section', undefined, 'detail-section');
  const list = element('ul', undefined, 'resource-sources');
  const append = (label: string, href: string) => { const item = element('li'), link = element('a', label); link.href = href; item.append(link); list.append(item); };
  append(t('officialSource'), data.source);
  for (const source of data.metadataSources ?? []) append(source.label, source.url);
  if (data.ddc) append(data.ddc.sourceEdition, data.ddc.sourceUrl);
  if (data.cover) append(`${data.cover.edition} · ${data.cover.credit}`, data.cover.editionUrl);
  section.append(element('h2', t('sources')), list);
  if (data.verificationNote) section.append(element('p', data.verificationNote, 'metadata-note'));
  host.append(section);
}
export function mountWorkingDetail(host: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const bundled = document.querySelector<HTMLElement>('[data-bundled-detail]')!;
  const canonical = host.closest<HTMLElement>('[data-library-visit]')?.dataset.libraryVisit;
  const originalTitle = document.title;
  const id = canonical ?? new URLSearchParams(location.search).get('id');
  const template = document.querySelector<HTMLTemplateElement>('[data-working-card]')!;
  const originalGrid = bundled.querySelector<HTMLElement>('[data-working-related]');
  const originalRelated = originalGrid ? [...originalGrid.children] : [];
  const relatedSection = bundled.querySelector<HTMLElement>('[data-working-related-section]');
  let revision = 0;
  watchCatalogue(async (records) => {
    const run = ++revision;
    const current = records.find((record) => catalogueId(record) === id);
    if (current?.removed) {
      host.replaceChildren(element('p', useTranslations(locale)('noResults')));
      host.hidden = false; bundled.hidden = true; return;
    }
    if (!current && (!canonical || !records.length)) { document.title = originalTitle; host.hidden = true; bundled.hidden = false; originalGrid?.replaceChildren(...originalRelated); if (relatedSection) relatedSection.hidden = !originalRelated.length; return; }
    const seed = await catalogueEntries().catch(() => []);
    if (run !== revision) return;
    const entries = workingEntries(seed, records);
    const entry = id && entries.get(id);
    if (!entry) { host.hidden = true; bundled.hidden = false; return; }
    const related = makeResourceDiscovery([...entries.values()], entry.id)[0]?.discovery.related ?? [];
    if (!current) {
      document.title = originalTitle; host.hidden = true; bundled.hidden = false;
      originalGrid?.replaceChildren(...related.map((peer) => renderWorkingCard(template.content.firstElementChild!.cloneNode(true) as HTMLElement, peer, locale)));
      if (relatedSection) relatedSection.hidden = !related.length;
      refreshBookmarks(bundled); return;
    }
    detail(host, entry, locale, template);
    document.title = `${entry.data.title} | ${useTranslations(locale)('brand')}`;
    if (related.length) {
      const section = element('section', undefined, 'detail-section'), grid = element('div', undefined, 'catalogue-grid');
      section.append(element('h2', useTranslations(locale)('relatedResources')), grid);
      grid.append(...related.map((peer) => renderWorkingCard(template.content.firstElementChild!.cloneNode(true) as HTMLElement, peer, locale))); host.append(section);
    }
    if (!canonical) recordVisit(entry.id);
    host.hidden = false; bundled.hidden = true; refreshBookmarks(host);
  });
}