import { nameLanguage, term, type Locale } from '../i18n/ui';
import { normalizeSearch } from './catalogue';
import { staffText } from '../i18n/staff';
import { newStaffId, type StaffDraft, type StaffRecord } from './staff-records';
import { possibleDuplicate, reviewFlags, type PublishedDraft } from './staff-review';
import { mountPublicReview } from './staff-public-review';
import { loadStaffForm, validateStaffForm } from './staff-form';
import { readStaffStorage, staffStorageKey, writeStaffStorage, type StaffSnapshot } from './staff-storage';
import { watchStaffDrafts } from './staff-local-store';
import { mountStaffIsbnLookup } from './staff-isbn-lookup';
import { mountStaffOverview } from './staff-overview';

type ElementQuery = <T extends HTMLElement = HTMLElement>(selector: string) => T;
type StaffUI = { get: ElementQuery; locale: Locale; t: ReturnType<typeof staffText> };
type Ready = Extract<StaffSnapshot, { state: 'ready' }>;
const matches = (a: StaffRecord | undefined, b: StaffRecord) => a && a.id === b.id && JSON.stringify(a.data) === JSON.stringify(b.data);

function watchDuplicates(form: HTMLFormElement, published: PublishedDraft[], t: StaffUI['t'], editingId: () => string | undefined) {
  const warning = form.querySelector('[data-possible-duplicate]')!;
  const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement).value.trim();
  let timer: number | undefined;
  function update() {
    const storage = readStaffStorage();
    const local = storage.state === 'ready' ? storage.records.filter(({ id }) => id !== editingId()) : [];
    const candidates = [...local, ...published.filter(({ id }) => id !== value('correctionFor'))];
    const match = possibleDuplicate({ title: value('title'), isbn: value('isbn'), source: value('source') }, candidates);
    warning.textContent = match ? t('possibleDuplicate', { title: `\u2068${match.data.title}\u2069` }) : '';
  }
  form.addEventListener('input', (event) => {
    if (!(event.target instanceof HTMLInputElement) || !['title', 'isbn', 'source'].includes(event.target.name)) return;
    clearTimeout(timer);
    timer = window.setTimeout(update, 180);
  });
  return update;
}

function createEditor({ get, t, locale }: StaffUI, refresh: () => void, published: PublishedDraft[]) {
  const form = get<HTMLFormElement>('#staff-form');
  const dialog = get<HTMLDialogElement>('#record-editor');
  const heading = get('#record-editor-title');
  const status = get('[data-editor-status]');
  const copy = get<HTMLButtonElement>('[data-save-copy]');
  let editing: StaffRecord | undefined;
  const currentValues = () => JSON.stringify([...new FormData(form)]);
  let baseline = currentValues();
  const mayDiscard = () => baseline === currentValues() || window.confirm(t('confirmDiscard'));

  const updateDuplicate = watchDuplicates(form, published, t, () => editing?.id);
  const syncIsbn = mountStaffIsbnLookup(form, locale, updateDuplicate);
  function load(record?: StaffRecord, duplicate = false, focus = true, seed?: StaffDraft) {
    editing = duplicate ? undefined : record;
    const data = duplicate ? { ...record!.data, correctionFor: undefined } : record?.data ?? seed;
    loadStaffForm(form, data);
    syncIsbn();
    updateDuplicate();
    baseline = currentValues();
    heading.textContent = t(duplicate ? 'copyRecord' : data?.correctionFor ? 'correctionDraft' : editing ? 'editRecord' : 'add');
    copy.hidden = true;
    status.textContent = duplicate ? t('copyReady') : '';
    if (focus) {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      heading.focus();
    }
  }

  async function save(asCopy = false) {
    const draft = validateStaffForm(form, t);
    if (!draft) return;
    const snapshot = readStaffStorage();
    if (snapshot.state !== 'ready') { refresh(); return; }
    const original = asCopy ? undefined : editing;
    if (original && !matches(snapshot.records.find(({ id }) => original.id === id), original)) {
      copy.hidden = false;
      status.textContent = t('changedElsewhere');
      refresh();
      return;
    }
    const record = { id: original?.id ?? newStaffId(snapshot.records), data: asCopy ? { ...draft, correctionFor: undefined } : draft, active: true };
    const records = snapshot.records.filter(({ id }) => id !== record.id).map((entry) => record.data.correctionFor && entry.data.correctionFor === record.data.correctionFor ? { ...entry, active: false } : entry);
    const result = await writeStaffStorage(snapshot, [...records, record]);
    if (result === 'saved') {
      if (!original) {
        get<HTMLInputElement>('#staff-search').value = '';
        get<HTMLInputElement>('#staff-review-only').checked = false;
      }
      load(undefined, false, false);
      dialog.close();
      get('[data-list-status]').textContent = t('saved');
    } else { status.textContent = t(result); refresh(); }
  }

  form.addEventListener('submit', (event) => { event.preventDefault(); save(); });
  copy.addEventListener('click', () => save(true));
  get('[data-create-staff]').addEventListener('click', () => load());
  get('[data-close-editor]').addEventListener('click', () => { if (mayDiscard()) dialog.close(); });
  dialog.addEventListener('cancel', (event) => { if (!mayDiscard()) event.preventDefault(); });
  return { load, openCorrection: (data: StaffDraft) => load(undefined, false, true, data) };
}

function renderManage({ get, locale, t }: StaffUI, snapshot: StaffSnapshot) {
  const records = snapshot.state === 'ready' ? snapshot.records : [];
  get('[data-staff-empty]').hidden = snapshot.state !== 'ready' || Boolean(records.length);
  get('[data-staff-search]').hidden = !records.length;
  const query = normalizeSearch(get<HTMLInputElement>('#staff-search').value);
  const flagged = records.map((record) => ({ ...record, flags: reviewFlags(record.data) }));
  get('[data-review-filter]').hidden = !records.length;
  get('[data-review-count]').textContent = t('reviewOnly', { count: flagged.filter(({ flags }) => flags.length).length });
  const reviewOnly = get<HTMLInputElement>('#staff-review-only').checked;
  const filtered = flagged.filter(({ data, flags }) => (!reviewOnly || flags.length)
    && (!query || normalizeSearch([data.title, data.creator, data.alternativeTitle].join(' ')).includes(query)));
  get('[data-staff-no-matches]').hidden = !records.length || Boolean(filtered.length);
  const list = get('[data-staff-list]');
  const focused = document.activeElement?.closest<HTMLButtonElement>('button[data-action]');
  const focusedId = focused && list.contains(focused) ? focused.closest('li')?.dataset.recordId : undefined;
  const template = get<HTMLTemplateElement>('#staff-row-template');
  const rows = filtered.map(({ id, data, flags, active, removed }) => {
    const row = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
    row.dataset.recordId = id;
    const title = row.querySelector<HTMLElement>('[data-staff-title]')!;
    title.textContent = data.title;
    title.lang = nameLanguage(data.title);
    row.querySelector('[data-staff-type]')!.textContent = `${term(data.format, locale)} · ${t(removed ? 'removedFromCollection' : active ? 'inCollection' : 'manage')}`;
    if (removed) {
      for (const button of row.querySelectorAll<HTMLButtonElement>('[data-action]')) {
        if (button.dataset.action === 'delete') button.textContent = t('restoreRecord');
        else button.hidden = true;
      }
    }
    const note = row.querySelector<HTMLElement>('[data-review-flags]')!;
    note.hidden = !flags.length;
    note.textContent = flags.map((flag) => t(flag)).join(' · ');
    for (const button of row.querySelectorAll('button')) button.setAttribute('aria-label', `${button.textContent!.trim()}: \u2068${data.title}\u2069`);
    return row;
  });
  list.replaceChildren(...rows);
  if (focusedId) {
    const row = rows.find(({ dataset }) => dataset.recordId === focusedId);
    (row?.querySelector<HTMLElement>(`[data-action="${focused?.dataset.action}"]`) ?? get('#saved-records')).focus();
  }
  return filtered.length;
}

function manageActions(ui: StaffUI, editor: ReturnType<typeof createEditor>, refresh: () => void) {
  const { get, t } = ui;
  async function remove(snapshot: Ready, record: StaffRecord) {
    if (!record.removed && !window.confirm(t(record.active ? 'confirmRemove' : 'confirmDelete', { title: record.data.title }))) return;
    const records = snapshot.records.filter(({ id }) => id !== record.id);
    if (record.active && record.data.correctionFor) records.push({ ...record, removed: !record.removed });
    const result = await writeStaffStorage(snapshot, records);
    get('[data-list-status]').textContent = t(result === 'saved' ? record.removed ? 'inCollection' : record.active ? 'removedFromCollection' : 'deleted' : result);
    if (result !== 'saved') refresh();
  }
  get('[data-staff-list]').addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
    if (!button) return;
    const id = button.closest('li')?.dataset.recordId;
    const snapshot = readStaffStorage();
    if (snapshot.state !== 'ready') { refresh(); return; }
    const record = snapshot.records.find((item) => item.id === id);
    if (!record) { refresh(); return; }
    const action = button.dataset.action;
    if (action === 'delete') remove(snapshot, record);
    else editor.load(record, action === 'duplicate');
  });
}

async function removeBundled(data: StaffDraft, ui: StaffUI) {
  const { get, t } = ui;
  const state = readStaffStorage();
  if (state.state !== 'ready') { get('[data-list-status]').textContent = t('storageUnavailable'); return; }
  const active = state.records.find((entry) => entry.active && entry.data.correctionFor === data.correctionFor);
  if (!active?.removed && !confirm(t('confirmRemove', { title: data.title }))) return;
  const record = { ...(active ?? { id: newStaffId(state.records), data }), active: true, removed: !active?.removed };
  const result = await writeStaffStorage(state, [...state.records.filter(({ id }) => id !== record.id), record]);
  get('[data-list-status]').textContent = t(result === 'saved' ? record.removed ? 'removedFromCollection' : 'inCollection' : result);
}

export function startStaffDashboard(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const t = staffText(locale);
  const ui: StaffUI = { get, locale, t };
  function refresh() {
    const snapshot = readStaffStorage();
    const ready = snapshot.state === 'ready';
    get('[data-storage-status]').textContent = ready ? '' : t(snapshot.state === 'invalid' ? 'storageInvalid' : 'storageUnavailable');
    for (const control of root.querySelectorAll<HTMLButtonElement>('[data-save-staff], [data-save-copy], [data-create-staff]')) control.disabled = !ready;
    renderManage(ui, snapshot);
  }
  const published: PublishedDraft[] = JSON.parse(root.dataset.publicRecords!);
  const editor = createEditor(ui, refresh, published);
  mountPublicReview(root, published, locale, (data) => {
    const state = readStaffStorage();
    const record = state.state === 'ready' ? state.records.find((entry) => entry.active && entry.data.correctionFor === data.correctionFor) : undefined;
    if (record) editor.load(record); else editor.openCorrection(data);
  }, (data) => { void removeBundled(data, ui); });
  manageActions(ui, editor, refresh);
  mountStaffOverview(root, locale);
  for (const element of root.querySelectorAll<HTMLElement>('[data-staff-js]')) element.hidden = false;
  refresh();
  let filterNotice: number | undefined;
  const filterDrafts = () => {
    const count = renderManage(ui, readStaffStorage());
    clearTimeout(filterNotice);
    filterNotice = window.setTimeout(() => {
      get('[data-filter-status]').textContent = t(count ? 'draftMatches' : 'noDraftMatches', { count });
    }, 250);
  };
  get('#staff-search').addEventListener('input', filterDrafts);
  get('#staff-review-only').addEventListener('change', filterDrafts);
  const openFromHash = () => { if (location.hash === '#record-editor' && !get<HTMLDialogElement>('#record-editor').open) editor.load(); };
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  watchStaffDrafts([staffStorageKey], refresh);
}