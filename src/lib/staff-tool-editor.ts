import type { ToolsCopy } from '../i18n/tools';
import { normalizeSearch } from './catalogue';
import { toolSchema, type Tool, type ToolDraft } from './tools';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const lines = (value: string) => value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
const urlKey = (value: string) => { const url = new URL(value); url.hash = ''; return url.href.replace(/\/$/, ''); };
export function toolDuplicate(tool: Tool, others: Tool[]) {
  const name = normalizeSearch(tool.name);
  const url = urlKey(tool.url);
  return others.find((other) => normalizeSearch(other.name) === name || urlKey(other.url) === url);
}

function formData(form: HTMLFormElement) {
  const values: Record<string, unknown> = {};
  for (const [key, raw] of new FormData(form)) {
    const value = String(raw).trim();
    if (!value) continue;
    if (key === 'languages') { ((values.languages ??= []) as string[]).push(value); continue; }
    if (key === 'featured') { values.featured = true; continue; }
    if (key === 'sources') { values.sources = lines(value); continue; }
    const [group, prop] = key.split('.');
    const parsed = group === 'grades' || ['minAge', 'permissionUnder', 'recommendedAge'].includes(group) ? Number(value) : value;
    if (prop) ((values[group] ??= {}) as Record<string, unknown>)[prop] = parsed;
    else values[group] = parsed;
  }
  return values;
}

function setForm(form: HTMLFormElement, data?: Tool) {
  form.reset();
  for (const field of form.querySelectorAll<Control>('[name]')) {
    field.removeAttribute('aria-invalid');
    if (!data) continue;
    const [key, prop] = field.name.split('.');
    const entry = data[key as keyof Tool];
    const value = prop ? (entry as Record<string, unknown> | undefined)?.[prop] : entry;
    if (field instanceof HTMLInputElement && field.type === 'checkbox') field.checked = Array.isArray(value) ? value.includes(field.value) : value === true;
    else field.value = Array.isArray(value) ? value.join('\n') : String(value ?? '');
  }
}

function validate(form: HTMLFormElement, status: HTMLElement, t: ToolsCopy) {
  const parsed = toolSchema.safeParse(formData(form));
  const errors = parsed.success ? [] : parsed.error.issues.map(({ path }) => path.join('.'));
  let first: Control | undefined;
  for (const field of form.querySelectorAll<Control>('[name]')) {
    const invalid = errors.some((key) => key === field.name || key.startsWith(`${field.name}.`) || field.name.startsWith(`${key}.`));
    if (invalid) { field.setAttribute('aria-invalid', 'true'); first ??= field; }
    else field.removeAttribute('aria-invalid');
  }
  if (!parsed.success) {
    status.textContent = t.formError;
    if (first) { const detail = first.closest('details'); if (detail) detail.open = true; first.focus(); }
    return;
  }
  status.textContent = '';
  return parsed.data;
}

export function mountToolEditor(root: HTMLElement, t: ToolsCopy, actions: {
  save: (data: Tool, original?: ToolDraft, correctionFor?: string) => Promise<string | undefined>;
  similar: (data: Tool, original?: ToolDraft, correctionFor?: string) => Tool | undefined;
}) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-tool-editor-dialog]')!;
  const form = dialog.querySelector<HTMLFormElement>('[data-tool-editor]')!;
  const heading = dialog.querySelector('h2')!;
  const status = form.querySelector<HTMLElement>('[data-tool-edit-status]')!;
  const warning = form.querySelector('[data-tool-duplicate-warning]')!;
  let baseline = '';
  let original: ToolDraft | undefined;
  let correction: string | undefined;
  const values = () => JSON.stringify([...new FormData(form)]);
  const mayClose = () => baseline === values() || window.confirm(t.cancel);
  function checkMatch(data: Tool) {
    const match = actions.similar(data, original, correction);
    warning.textContent = match ? `${t.match}: \u2068${match.name}\u2069` : '';
  }
  function open(label: string, data?: Tool, draft?: ToolDraft, correctionFor?: string) {
    original = draft;
    correction = correctionFor;
    setForm(form, data);
    (form.elements.namedItem('id') as HTMLInputElement).readOnly = !!correctionFor || !!draft;
    baseline = values();
    heading.textContent = label;
    status.textContent = '';
    warning.textContent = '';
    if (data) checkMatch(data);
    dialog.showModal();
    dialog.scrollTop = 0;
    heading.focus();
  }
  dialog.querySelector('[data-tool-editor-close]')!.addEventListener('click', () => { if (mayClose()) dialog.close(); });
  dialog.addEventListener('cancel', (event) => { if (!mayClose()) event.preventDefault(); });
  form.addEventListener('change', () => { const result = toolSchema.safeParse(formData(form)); if (result.success) checkMatch(result.data); else warning.textContent = ''; });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = validate(form, status, t);
    if (!data) return;
    const error = await actions.save(data, original, correction);
    if (error) status.textContent = error; else dialog.close();
  });
  return open;
}