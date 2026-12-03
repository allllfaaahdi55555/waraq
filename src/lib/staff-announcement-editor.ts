import { announcementCopy } from '../i18n/announcements';
import { staffText } from '../i18n/staff';
import { announcementSchema, announcementStage, utcDay, type Announcement } from './announcements';
import type { Locale } from '../i18n/ui';

type Save = (content: Announcement['en'], record?: Announcement, original?: Announcement) => Promise<string | undefined>;
function summary(body: string) {
  const excerpt = body.replace(/(?:^|\n)\s*(?:## |- )/g, ' ').replace(/\*+/g, '').replace(/\s+/g, ' ').trim() || body;
  return excerpt.length > 240 ? `${excerpt.slice(0, 237).trimEnd()}…` : excerpt;
}
export function announcementDraft(id: string, copy: Announcement['en'], locale: Locale, record?: Announcement) {
  if (!record) return announcementSchema.safeParse({ id, category: 'news', state: 'draft', featured: true, en: copy, ar: copy, originalLanguage: locale, links: [] });
  const content = record.originalLanguage ? { en: copy, ar: copy } : { [locale]: copy };
  const day = utcDay();
  return announcementSchema.safeParse({ ...record, ...content, ...(announcementStage(record, day) === 'current' && { reviewedOn: day }) });
}
export function announcementEditor(root: HTMLElement, locale: Locale, save: Save) {
  const t = announcementCopy(locale), s = staffText(locale);
  const dialog = root.querySelector<HTMLDialogElement>('[data-ann-editor]')!;
  const form = dialog.querySelector('form')!;
  const heading = dialog.querySelector('h2')!;
  const status = form.querySelector('[data-ann-editor-status]')!;
  const title = form.elements.namedItem('title') as HTMLInputElement;
  const body = form.elements.namedItem('body') as HTMLTextAreaElement;
  const values = () => JSON.stringify([title.value, body.value]);
  let baseline = '';
  let record: Announcement | undefined;
  let original: Announcement | undefined;
  const discard = () => baseline === values() || confirm(s('confirmDiscard'));
  dialog.querySelector('[data-ann-close]')!.addEventListener('click', () => { if (discard()) dialog.close(); });
  dialog.addEventListener('cancel', (event) => { if (!discard()) event.preventDefault(); });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = title.value.trim(), content = body.value.trim();
    if (!name || !content) { status.textContent = s('checkFields'); (name ? body : title).focus(); return; }
    const error = await save({ title: name, body: content, summary: summary(content) }, record, original);
    if (error) status.textContent = error; else dialog.close();
  });
  return (next?: Announcement, local?: Announcement) => {
    record = next; original = local;
    const language = next?.originalLanguage ?? locale;
    const copy = next?.[language];
    title.value = copy?.title ?? ''; body.value = copy?.body ?? '';
    title.lang = body.lang = language;
    baseline = values(); status.textContent = ''; heading.textContent = next ? t.edit : t.create;
    dialog.showModal(); dialog.scrollTop = 0; heading.focus();
  };
}