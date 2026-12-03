import { selectionStore } from './library-selections';
import { selectionCopy } from '../i18n/library-selections';
import { staffText } from '../i18n/staff';
import { catalogueStore } from './staff-storage';
import { toolStore } from './staff-tool-storage';
import { catalogueId } from './working-catalogue';
import type { LibrarySelection } from './library-selections';

type Option = { id: string; title: string };
type Options = { books: Option[]; tools: Option[]; paths: Option[]; courses: Option[]; defaults: Record<string, string[]> };
function choices(seed: Options, target: string) {
  if (target === 'home-paths') return new Map(seed.paths.map(({ id, title }) => [id, title]));
  if (target === 'home-tools') {
    const tools = new Map(seed.tools.map(({ id, title }) => [id, title]));
    const state = toolStore.read();
    if (state.state === 'ready') for (const { active, removed, data } of state.records) if (active) {
      if (removed) tools.delete(data.id); else tools.set(data.id, data.name);
    }
    return tools;
  }
  const courses = target === 'home-courses';
  const map = new Map((courses ? seed.courses : seed.books).map(({ id, title }) => [id, title]));
  const state = catalogueStore.read();
  if (state.state === 'ready') for (const record of state.records) if (record.active) {
    if (record.removed || (courses && !record.data.format.endsWith('course'))) map.delete(catalogueId(record));
    else map.set(catalogueId(record), record.data.title);
  }
  return map;
}
function drawRows(list: HTMLElement, ids: string[], available: Map<string, string>, t: ReturnType<typeof selectionCopy>, update: (index: number, offset?: number, focus?: string) => void) {
  list.replaceChildren(...ids.map((id, index) => {
    const row = document.createElement('li'); row.dataset.id = id;
    const title = document.createElement('bdi'); title.textContent = available.get(id) ?? id;
    const actions = document.createElement('div'); actions.className = 'staff-actions';
    for (const [name, offset] of [['earlier', -1], ['later', 1], ['remove', undefined]] as const) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'button'; button.textContent = t[name]; button.dataset.choice = name;
      button.setAttribute('aria-label', `${t[name]}: \u2068${title.textContent}\u2069`);
      button.disabled = (offset === -1 && index === 0) || (offset === 1 && index === ids.length - 1);
      button.onclick = () => update(index, offset, name); actions.append(button);
    }
    row.append(title, actions); return row;
  }));
}
export function mountStaffSelections(root: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en', t = selectionCopy(locale), s = staffText(locale);
  const get = <T extends HTMLElement = HTMLElement>(name: string) => root.querySelector<T>(`[data-selection-${name}]`)!;
  const target = get<HTMLSelectElement>('target'), picker = get<HTMLSelectElement>('option'), add = get<HTMLButtonElement>('add');
  const list = get('list'), status = get('status'), form = get<HTMLFormElement>('form');
  const seed: Options = JSON.parse(root.dataset.selectionData!);
  let ids: string[] = [], original: LibrarySelection | undefined, baseline = '', selected = target.value;
  function draw() {
    const available = choices(seed, target.value);
    picker.replaceChildren(new Option(t.choose, ''), ...[...available].filter(([id]) => !ids.includes(id)).sort((a, b) => a[1].localeCompare(b[1], locale)).map(([id, title]) => new Option(title, id)));
    add.disabled = !picker.value || ids.length >= 20;
    drawRows(list, ids, available, t, (index, offset, focus) => {
      const [id] = ids.splice(index, 1);
      if (offset) ids.splice(index + offset, 0, id);
      draw();
      const row = [...list.children].find((item) => (item as HTMLElement).dataset.id === id);
      (row?.querySelector<HTMLElement>(`[data-choice="${focus}"]:not(:disabled)`) ?? row?.querySelector<HTMLElement>('[data-choice="remove"]') ?? picker).focus();
    });
    get('empty').hidden = !!ids.length;
  }
  function load() {
    const state = selectionStore.read();
    original = state.state === 'ready' ? state.records.find(({ id }) => id === target.value) : undefined;
    ids = [...(original?.ids ?? seed.defaults[target.value] ?? [])];
    selected = target.value; baseline = JSON.stringify(ids); draw();
  }
  async function save(reset: boolean) {
    const state = selectionStore.read();
    if (state.state !== 'ready') { status.textContent = s(state.state === 'invalid' ? 'storageInvalid' : 'storageUnavailable'); return; }
    const id = target.value;
    if (JSON.stringify(state.records.find((item) => item.id === id)) !== JSON.stringify(original)) { status.textContent = t.changed; return; }
    const next = state.records.filter((item) => item.id !== id);
    if (!reset) next.push({ id, ids: [...ids] });
    const result = await selectionStore.write(state, next);
    status.textContent = s(result === 'saved' ? 'saved' : result);
    if (result === 'saved' && target.value === id) load();
  }
  target.onchange = () => {
    if (baseline !== JSON.stringify(ids) && !confirm(s('confirmDiscard'))) { target.value = selected; return; }
    status.textContent = ''; load();
  };
  picker.onchange = () => { add.disabled = !picker.value || ids.length >= 20; };
  add.onclick = () => { if (picker.value && ids.length < 20) { ids.push(picker.value); draw(); picker.focus(); } };
  form.onsubmit = (event) => { event.preventDefault(); void save(false); };
  get('reset').onclick = () => { if (confirm(t.resetConfirm)) void save(true); };
  root.hidden = false; load();
}