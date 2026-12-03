import { announcementCopy } from '../i18n/announcements';
import { staffText } from '../i18n/staff';
import { announcementDate, announcementStage, byAnnouncementDate, utcDay, type Announcement } from './announcements';
import { normalizeSearch } from './catalogue';
import { announcementDraft, announcementEditor } from './staff-announcement-editor';
import { announcementStore, announcementStorageKey } from './staff-announcement-storage';
import { watchStaffDrafts } from './staff-local-store';
import { newStaffId } from './staff-records';
import type { Locale } from '../i18n/ui';

type Row = { record: Announcement; local?: Announcement };
function announcementRows(root: HTMLElement, locale: Locale, act: (action: string, row: Row) => void) {
  const t = announcementCopy(locale);
  const list = root.querySelector('[data-ann-list]')!;
  const template = root.querySelector<HTMLTemplateElement>('[data-ann-row]')!;
  return (entries: Row[], writable: boolean) => {
    const focus = document.activeElement as HTMLElement | null;
    const activeId = list.contains(focus) ? focus?.closest('li')?.dataset.id : undefined;
    const day = utcDay();
    const nodes = entries.map((row) => {
      const { record, local } = row;
      const el = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
      el.dataset.id = record.id;
      const language = record.originalLanguage ?? locale;
      const title = record[language].title, stage = local && !local.inUse ? 'draft' : announcementStage(record, day);
      const bdi = el.querySelector('bdi')!; bdi.lang = language; bdi.textContent = title;
      el.querySelector('[data-ann-meta]')!.textContent = [t[stage], record.publishOn && announcementDate(record.publishOn, locale), local ? undefined : t.public].filter(Boolean).join(' · ');
      for (const button of el.querySelectorAll('button')) {
        const action = button.dataset.annAction!;
        button.hidden = action === 'delete' && !local;
        button.disabled = !writable || (action === 'activate' && stage === 'current') || (action === 'disable' && !['current', 'scheduled'].includes(stage));
        button.setAttribute('aria-label', `${action === 'edit' ? t.edit : button.textContent}: \u2068${title}\u2069`);
        button.addEventListener('click', () => act(action, row));
      }
      return el;
    });
    list.replaceChildren(...nodes);
    if (activeId) {
      const row = nodes.find(({ dataset }) => dataset.id === activeId);
      (row?.querySelector<HTMLElement>(`[data-ann-action="${focus?.dataset.annAction}"]:not(:disabled):not([hidden])`)
        ?? row?.querySelector<HTMLElement>('[data-ann-action="edit"]:not(:disabled)') ?? root.querySelector<HTMLElement>('h2'))?.focus();
    }
  };
}
function withState(record: Announcement, action: string): Announcement {
  const day = utcDay();
  if (action === 'disable') return { ...record, state: 'disabled', inUse: true, reviewedOn: day };
  return { ...record, state: 'scheduled', inUse: true, reviewedOn: day,
    publishOn: record.publishOn && record.publishOn < day && (!record.expiresOn || record.expiresOn >= day) ? record.publishOn : day,
    expiresOn: record.expiresOn && record.expiresOn >= day ? record.expiresOn : undefined };
}
export function mountStaffAnnouncements(root: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const t = announcementCopy(locale), s = staffText(locale);
  const published: Announcement[] = JSON.parse(root.dataset.public!);
  const create = root.querySelector<HTMLButtonElement>('[data-ann-create]')!;
  const search = root.querySelector<HTMLInputElement>('[data-ann-search]')!;
  const status = root.querySelector('[data-ann-status]')!;
  const unavailable = (state: string) => s(state === 'invalid' ? 'storageInvalid' : 'storageUnavailable');
  const render = announcementRows(root, locale, act);
  const open = announcementEditor(root, locale, async (content, record, original) => {
    const snapshot = announcementStore.read();
    if (snapshot.state !== 'ready') return unavailable(snapshot.state);
    const existing = snapshot.records.find(({ id }) => id === record?.id);
    if (JSON.stringify(existing) !== JSON.stringify(original)) return t.changed;
    const revision = record && !original ? { ...record, inUse: true } : record;
    const data = announcementDraft(record?.id ?? newStaffId(snapshot.records), content, locale, revision);
    if (!data.success) return s('checkFields');
    const records = [...snapshot.records.filter(({ id }) => id !== data.data.id), data.data];
    const result = await announcementStore.write(snapshot, records);
    if (result !== 'saved') return s(result);
    search.value = ''; status.textContent = s('saved');
  });
  async function act(action: string, { record, local }: Row) {
    const snapshot = announcementStore.read();
    if (snapshot.state !== 'ready') { status.textContent = unavailable(snapshot.state); return; }
    const latest = snapshot.records.find(({ id }) => id === record.id);
    if (JSON.stringify(latest) !== JSON.stringify(local)) { status.textContent = t.changed; return; }
    if (action === 'edit') { open(record, local); return; }
    if (action === 'delete' && (!local || !confirm(s('confirmDelete', { title: record[record.originalLanguage ?? locale].title })))) return;
    const records = snapshot.records.filter(({ id }) => id !== record.id);
    if (action !== 'delete') records.push(withState(record, action));
    const result = await announcementStore.write(snapshot, records);
    if (result !== 'saved') { status.textContent = s(result); return; }
    status.textContent = action === 'delete' ? s('deleted') : action === 'activate' ? t.activeSaved : t.disabledSaved;
  }
  function refresh() {
    const snapshot = announcementStore.read();
    const writable = snapshot.state === 'ready';
    const drafts = writable ? snapshot.records : [];
    const ids = new Set(drafts.map(({ id }) => id));
    const rows: Row[] = [...drafts.map((record) => ({ record, local: record })), ...published.filter(({ id }) => !ids.has(id)).map((record) => ({ record }))];
    const query = normalizeSearch(search.value);
    const visible = rows.filter(({ record }) => !query || normalizeSearch(`${record.en.title} ${record.ar.title}`).includes(query)).sort((a, b) => Number(!!a.record.publishOn) - Number(!!b.record.publishOn) || byAnnouncementDate(a.record, b.record));
    root.querySelector('[data-ann-storage]')!.textContent = writable ? '' : unavailable(snapshot.state);
    root.querySelector<HTMLElement>('[data-ann-empty]')!.hidden = !!visible.length;
    create.disabled = !writable; render(visible, writable);
  }
  create.addEventListener('click', () => open());
  search.addEventListener('input', refresh);
  watchStaffDrafts([announcementStorageKey], refresh);
  root.hidden = false; refresh();
}