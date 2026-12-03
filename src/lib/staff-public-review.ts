import { normalizeIdentifier, normalizeSearch } from './catalogue';
import { isbn13 } from './isbn';
import { localeBase, nameLanguage, type Locale } from '../i18n/ui';
import { staffText } from '../i18n/staff';
import type { StaffDraft } from './staff-records';
import { watchStaffDrafts } from './staff-local-store';
import { readStaffStorage, staffStorageKey } from './staff-storage';
import { publicReviewFlags, type PublishedDraft } from './staff-review';

export function mountPublicReview(root: HTMLElement, records: PublishedDraft[], locale: Locale, openCorrection: (data: StaffDraft) => void, remove: (data: StaffDraft) => void) {
  const t = staffText(locale);
  const details = root.querySelector<HTMLDetailsElement>('[data-public-review]')!;
  const input = details.querySelector<HTMLInputElement>('#staff-public-search')!;
  const filter = details.querySelector<HTMLSelectElement>('#staff-public-flag')!;
  const rowsWithFlags = records.map((record) => ({ ...record, flags: publicReviewFlags(record.data) }));
  const number = new Intl.NumberFormat(locale);
  const list = details.querySelector('[data-public-list]')!;
  const count = details.querySelector('[data-public-count]')!;
  const more = details.querySelector<HTMLButtonElement>('[data-public-more]')!;
  const template = details.querySelector<HTMLTemplateElement>('#public-row-template')!;
  const base = localeBase(locale);
  const pageSize = 12;
  let limit = pageSize;
  function render(focusAdded = false) {
    const query = normalizeSearch(input.value);
    const isbn = normalizeIdentifier(input.value);
    const equivalent = isbn13(isbn);
    const matches = rowsWithFlags.filter(({ data, flags }) => (!filter.value || (filter.value === 'any' ? flags.length : flags.some((flag) => flag === filter.value)))
      && (normalizeSearch(data.title).includes(query) || (isbn && data.isbn && (normalizeIdentifier(data.isbn).includes(isbn) || (equivalent && isbn13(data.isbn) === equivalent)))));
    const visible = matches.slice(0, limit);
    const state = readStaffStorage();
    const removed = new Set(state.state === 'ready' ? state.records.filter((record) => record.active && record.removed).map(({ data }) => data.correctionFor) : []);
    const rows = visible.map(({ id, data, flags }) => {
      const row = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
      const link = row.querySelector<HTMLAnchorElement>('[data-public-link]')!;
      link.href = `${base}resources/${id}/`;
      const title = link.querySelector('bdi')!;
      title.textContent = data.title;
      title.lang = nameLanguage(data.title);
      const issues = row.querySelector<HTMLElement>('[data-public-issues]')!;
      issues.hidden = !flags.length && !removed.has(id);
      issues.textContent = removed.has(id) ? t('removedFromCollection') : flags.map((flag) => t(flag)).join(' · ');
      const edit = row.querySelector<HTMLButtonElement>('[data-public-correction]')!;
      edit.setAttribute('aria-label', `${t('edit')}:  \u2068${data.title}\u2069`);
      edit.hidden = removed.has(id);
      edit.addEventListener('click', () => openCorrection(data));
      const discard = row.querySelector<HTMLButtonElement>('[data-public-remove]')!;
      discard.textContent = t(removed.has(id) ? 'restoreRecord' : 'remove');
      discard.setAttribute('aria-label', `${discard.textContent}:  \u2068${data.title}\u2069`);
      discard.addEventListener('click', () => remove(data));
      return row;
    });
    list.replaceChildren(...rows);
    count.textContent = t('publicCount', { shown: number.format(visible.length), total: number.format(matches.length) });
    more.hidden = visible.length === matches.length;
    if (focusAdded) rows[limit - pageSize]?.querySelector('a')?.focus();
  }
  details.addEventListener('toggle', () => { if (details.open) render(); });
  root.querySelector('a[href="#public-review"]')?.addEventListener('click', () => { details.open = true; });
  const reset = () => { limit = pageSize; render(); };
  input.addEventListener('input', reset);
  filter.addEventListener('change', reset);
  more.addEventListener('click', () => { limit += pageSize; render(true); });
  if (location.hash === '#public-review') details.open = true;
  if (details.open) render();
  watchStaffDrafts([staffStorageKey], () => { if (details.open) render(); });
}
