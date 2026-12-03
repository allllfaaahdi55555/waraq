import type { CollectionEntry } from 'astro:content';
import { readingEditions } from '../data/reading-editions';
import { localeBase, term, useTranslations, type Locale } from '../i18n/ui';

export const accessLabels = {
  'read-online': 'Read Online',
  'view-pdf': 'View PDF',
  download: 'Download',
  'external-resource': 'External Resource',
  'abstract-only': 'Abstract Only',
} as const;

export interface AccessAction {
  kind: keyof typeof accessLabels;
  href: string;
  format?: 'HTML' | 'PDF' | 'EPUB';
  fileLabel?: string;
  language?: 'English' | 'Arabic';
  local: boolean;
  newWindow: boolean;
}

export function actionLabel(action: AccessAction, locale: Locale = 'en') {
  const t = useTranslations(locale);
  const label = action.kind === 'download' && action.format ? t('downloadFormat', { format: action.format }) : t(`access.${action.kind}`);
  return action.language ? `${label} (${term(action.language, locale)})` : label;
}

// One action model for detail pages and catalogue facets. A source page is not a file download.
export function resourceAccess({ id, data }: CollectionEntry<'resources'>, locale: Locale = 'en'): AccessAction[] {
  const base = localeBase(locale);
  const access = data.access;
  const actions: AccessAction[] = [];
  if (readingEditions[id]) {
    actions.push({
      kind: 'read-online',
      href: `${base}read/${id}/`,
      format: 'HTML',
      local: true,
      newWindow: false,
    });
  }
  actions.push({
    kind: access.kind,
    href: access.readingUrl ?? data.source,
    format: access.kind === 'read-online' ? 'HTML' : undefined,
    local: false,
    newWindow: true,
  });
  if (access.readingUrl && access.readingUrl !== data.source) {
    actions.push({ kind: 'external-resource', href: data.source, local: false, newWindow: true });
  }
  if (access.localPdf) {
    actions.push(
      { kind: 'view-pdf', href: `${base}read/${id}/`, format: 'PDF', local: true, newWindow: false },
      { kind: 'download', href: `${import.meta.env.BASE_URL}${access.localPdf.path}`, format: 'PDF', local: true, newWindow: false },
    );
  }
  for (const file of access.downloads) {
    // The identical local copy supplies both viewing and saving; retain the publisher URL in provenance.
    if (file.url === access.localPdf?.sourceUrl) continue;
    actions.push({ kind: file.format === 'PDF' ? 'view-pdf' : 'download', href: file.url, format: file.format, fileLabel: file.label, language: file.language, local: false, newWindow: true });
  }
  // Prefer a recorded book PDF to its landing page, not a handout to its activity or collection.
  const book = ['eBook', 'eTextbook', 'Illustrated eBook'].includes(data.format);
  const primary = actions.find(({ kind }) => kind === 'read-online')
    ?? actions.find(({ kind, local }) => kind === 'view-pdf' && local)
    ?? (book ? actions.find(({ kind }) => kind === 'view-pdf') : undefined)
    ?? actions[0];
  return [primary, ...actions.filter((action) => action !== primary)];
}
