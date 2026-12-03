import { toolsCopy, type ToolsCopy } from '../i18n/tools';
import { staffText } from '../i18n/staff';
import type { Locale } from '../i18n/ui';
import { newStaffId } from './staff-records';
import { toolIndex, toolQuery } from './tool-search';
import type { Tool, ToolDraft } from './tools';
import { toolStorageKey, toolStore } from './staff-tool-storage';
import { watchStaffDrafts } from './staff-local-store';
import { mountToolEditor, toolDuplicate } from './staff-tool-editor';

const facts = (tool: Tool, t: ToolsCopy) => [t[tool.category], t[tool.audience], t[tool.cost], t[tool.account], t[tool.delivery], tool.featured && t.featured].filter(Boolean).join(' · ');

function toolRows(root: HTMLElement, t: ToolsCopy, published: Tool[], act: (action: string, tool: Tool, draft?: ToolDraft) => void) {
  const template = root.querySelector<HTMLTemplateElement>('[data-tool-row]')!;
  const s = staffText(document.documentElement.lang === 'ar' ? 'ar' : 'en');
  const input = root.querySelector<HTMLInputElement>('#staff-tool-search')!;
  const category = root.querySelector<HTMLSelectElement>('#staff-tool-category')!;
  const review = root.querySelector<HTMLSelectElement>('#staff-tool-review')!;
  const list = root.querySelector('[data-tool-drafts]')!;
  const publicList = root.querySelector('[data-tool-public]')!;
  const panel = root.querySelector<HTMLDetailsElement>('[data-public-tool-panel]')!;
  function render(drafts: ToolDraft[]) {
    const words = toolQuery(input.value);
    const match = (tool: Tool) => {
      if (category.value && category.value !== tool.category) return false;
      if (review.value === 'sources' && tool.sources.length && tool.reviewedOn) return false;
      if (review.value === 'featured' && !tool.featured) return false;
      const index = words.length ? toolIndex(tool) : '';
      return words.every((word) => index.includes(word));
    };
    const active = document.activeElement as HTMLButtonElement | null;
    const focusId = active?.closest<HTMLElement>('li[data-tool-row-id]')?.dataset.toolRowId;
    function row(tool: Tool, draft?: ToolDraft) {
      const el = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
      el.dataset.toolRowId = draft ? `draft:${draft.id}` : `public:${tool.id}`;
      el.querySelector('[data-tool-name]')!.textContent = tool.name;
      el.querySelector('[data-tool-meta]')!.textContent = [facts(tool, t), draft && s(draft.removed ? 'removedFromCollection' : draft.active ? 'inCollection' : 'manage')].filter(Boolean).join(' · ');
      const issues = el.querySelector<HTMLElement>('[data-tool-issues]')!;
      const possible = draft && toolDuplicate(tool, [...drafts.filter(({ id }) => id !== draft.id).map(({ data }) => data), ...published.filter(({ id }) => id !== draft.correctionFor)]);
      issues.textContent = [(!tool.sources.length || !tool.reviewedOn) && t.missing, possible && `${t.match}: \u2068${possible.name}\u2069`].filter(Boolean).join(' ');
      issues.hidden = !issues.textContent;
      for (const button of el.querySelectorAll<HTMLButtonElement>('button')) {
        const action = button.dataset.toolAction!;
        if (draft?.removed && action !== 'delete') { button.remove(); continue; }
        if (action === 'delete') button.textContent = s(draft?.removed ? 'restoreRecord' : 'remove');
        if (action === 'edit') button.textContent = s('edit');
        button.setAttribute('aria-label', `${button.textContent?.trim()}: \u2068${tool.name}\u2069`);
        button.addEventListener('click', () => act(action, tool, draft));
      }
      return el;
    }
    const local = drafts.filter(({ data }) => match(data)).map((draft) => row(draft.data, draft));
    const revisions = new Set(drafts.filter(({ active }) => active).map(({ correctionFor }) => correctionFor));
    const visible = panel.open ? published.filter((tool) => !revisions.has(tool.id) && match(tool)).map((tool) => row(tool)) : [];
    list.replaceChildren(...local);
    publicList.replaceChildren(...visible);
    root.querySelector<HTMLElement>('[data-no-tool-drafts]')!.hidden = !!local.length;
    root.querySelector<HTMLElement>('[data-no-public-tools]')!.hidden = !!visible.length;
    if (focusId) ([...local, ...visible].find(({ dataset }) => dataset.toolRowId === focusId)?.querySelector<HTMLElement>(`[data-tool-action="${active?.dataset.toolAction}"]`) ?? root.querySelector<HTMLElement>('h2'))?.focus();
  }
  return { render, input, category, review, panel };
}

async function saveToolDraft(data: Tool, original: ToolDraft | undefined, correctionFor: string | undefined, published: Tool[], locale: Locale) {
  const state = toolStore.read();
  const s = staffText(locale);
  const t = toolsCopy(locale);
  if (state.state !== 'ready') return s(state.state === 'invalid' ? 'storageInvalid' : 'storageUnavailable');
  if (original && JSON.stringify(state.records.find(({ id }) => id === original.id)) !== JSON.stringify(original)) return t.changed;
  const existing = original?.id;
  const publicMatch = published.some(({ id }) => id === data.id);
  const localMatch = state.records.some((entry) => entry.id !== existing && entry.data.id === data.id);
  if (localMatch || (correctionFor ? data.id !== correctionFor || !publicMatch : publicMatch)) return t.collision;
  const entry = { id: existing ?? newStaffId(state.records), data, correctionFor, active: true };
  const result = await toolStore.write(state, existing ? state.records.map((draft) => draft.id === existing ? entry : draft) : [...state.records, entry]);
  if (result !== 'saved') return s(result);
}

export function mountStaffTools(root: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const t = toolsCopy(locale);
  const s = staffText(locale);
  const published: Tool[] = JSON.parse(root.dataset.publicTools!);
  const notice = (message: string) => { root.querySelector('[data-tool-status]')!.textContent = message; };
  const create = root.querySelector<HTMLButtonElement>('[data-create-tool]')!;
  const saveButton = root.querySelector<HTMLButtonElement>('[data-tool-editor] button[type="submit"]')!;
  const rows = toolRows(root, t, published, act);
  const open = mountToolEditor(root, t, {
    similar(tool, draft, correction) {
      const state = toolStore.read();
      return toolDuplicate(tool, [...published.filter(({ id }) => id !== correction), ...(state.state === 'ready' ? state.records.filter(({ id }) => id !== draft?.id).map(({ data }) => data) : [])]);
    },
    async save(data, original, correctionFor) {
      const error = await saveToolDraft(data, original, correctionFor, published, locale);
      if (error) return error;
      if (!original) { rows.input.value = ''; rows.category.value = ''; rows.review.value = ''; }
      notice(t.saved);
    },
  });
  function refresh() {
    const state = toolStore.read();
    root.querySelector('[data-tool-storage-status]')!.textContent = state.state === 'ready' ? '' : s(state.state === 'invalid' ? 'storageInvalid' : 'storageUnavailable');
    create.disabled = saveButton.disabled = state.state !== 'ready';
    rows.render(state.state === 'ready' ? state.records : []);
    if (state.state !== 'ready') root.querySelector<HTMLElement>('[data-no-tool-drafts]')!.hidden = true;
  }
  async function act(action: string, tool: Tool, draft?: ToolDraft) {
    const state = toolStore.read();
    if (state.state !== 'ready') { refresh(); return; }
    if (action === 'delete') {
      const target = draft ?? state.records.find((entry) => entry.active && entry.correctionFor === tool.id);
      if (!target?.removed && !confirm(s('confirmRemove', { title: tool.name }))) return;
      const records = state.records.filter(({ id }) => id !== target?.id);
      if (!target || (target.active && target.correctionFor)) records.push({ ...target, id: target?.id ?? newStaffId(state.records), correctionFor: target?.correctionFor ?? tool.id, data: target?.data ?? tool, active: true, removed: !target?.removed });
      const result = await toolStore.write(state, records);
      notice(s(result === 'saved' ? target?.removed ? 'inCollection' : 'removedFromCollection' : result));
      if (result !== 'saved') refresh();
    } else if (action === 'duplicate') {
      const ids = new Set([...published.map(({ id }) => id), ...state.records.map(({ data }) => data.id)]);
      const prefix = `${tool.id.slice(0, 100).replace(/-+$/, '')}-copy`;
      let id = prefix;
      for (let suffix = 2; ids.has(id); suffix++) id = `${prefix}-${suffix}`;
      open(t.duplicate, { ...tool, id, featured: false, reviewedOn: undefined });
    } else if (draft) open(t.edit, tool, draft, draft.correctionFor);
    else {
      const revised = state.records.find(({ correctionFor }) => correctionFor === tool.id);
      if (revised) open(t.edit, revised.data, revised, revised.correctionFor);
      else open(t.edit, { ...tool, reviewedOn: undefined }, undefined, tool.id);
    }
  }
  create.addEventListener('click', () => open(t.create));
  for (const [control, event] of [[rows.input, 'input'], [rows.category, 'change'], [rows.review, 'change'], [rows.panel, 'toggle']] as const) control.addEventListener(event, refresh);
  watchStaffDrafts([toolStorageKey], refresh);
  root.hidden = false;
  refresh();
}