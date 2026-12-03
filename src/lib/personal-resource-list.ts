import { personalText } from './personal-bookmarks';

export function button(text: string, action: () => void, key = '', label?: string) {
  const element = document.createElement('button');
  element.className = 'button'; element.type = 'button'; element.textContent = text;
  if (key) element.dataset.focus = key;
  if (label) element.setAttribute('aria-label', label);
  element.addEventListener('click', action);
  return element;
}
export function resourceTemplates() {
  return new Map([...document.querySelectorAll<HTMLTemplateElement>('[data-personal-record]')].map((template) => [template.dataset.personalRecord!, template]));
}
export type ResourceTemplates = ReturnType<typeof resourceTemplates>;
export function renderResources(list: HTMLElement, ids: string[], records: ResourceTemplates, decorate?: (row: HTMLElement, id: string, title: string) => void, fallback?: HTMLElement) {
  const active = document.activeElement as HTMLElement | null;
  const previousRow = active?.closest<HTMLElement>('[data-personal-item]');
  const restore = list.contains(active) && previousRow;
  const index = restore ? [...list.children].indexOf(previousRow) : -1;
  const focusKey = active?.dataset.focus || (active?.hasAttribute('data-save') ? 'save' : active?.hasAttribute('data-organize') ? 'organize' : 'open');
  const rows = ids.map((id) => {
    const template = records.get(id);
    const row = template ? template.content.firstElementChild!.cloneNode(true) as HTMLElement : document.createElement('li');
    if (!template) {
      row.className = 'personal-resource';
      const note = document.createElement('p'); note.textContent = personalText().missing;
      const identifier = document.createElement('small'); identifier.dir = 'ltr'; identifier.textContent = id;
      const actions = document.createElement('div'); actions.className = 'personal-item-actions';
      row.append(note, identifier, actions);
    }
    row.dataset.personalItem = id;
    for (const key of ['save', 'organize']) {
      const control = row.querySelector<HTMLElement>(`[data-${key}]`);
      if (control) control.dataset.focus = key;
    }
    for (const image of row.querySelectorAll('img')) {
      image.setAttribute('data-cover-pending', '');
      image.addEventListener('error', () => image.remove(), { once: true });
      image.addEventListener('load', () => image.removeAttribute('data-cover-pending'), { once: true });
      if (image.complete && image.naturalWidth) image.removeAttribute('data-cover-pending');
    }
    decorate?.(row, id, template?.dataset.title ?? id);
    return row;
  });
  list.replaceChildren(...rows);
  if (!restore) return;
  const row = rows.find((item) => item.dataset.personalItem === previousRow.dataset.personalItem) ?? rows[Math.min(index, rows.length - 1)];
  const alternate = focusKey === 'earlier' ? 'later' : focusKey === 'later' ? 'earlier' : '';
  (row?.querySelector<HTMLElement>(`[data-focus='${focusKey}']:not(:disabled)`)
    ?? row?.querySelector<HTMLElement>(`[data-focus='${alternate}']:not(:disabled)`)
    ?? row?.querySelector<HTMLElement>('a, button:not(:disabled)') ?? fallback)?.focus({ preventScroll: true });
}
export const itemActions = (row: HTMLElement) => row.querySelector<HTMLElement>('.personal-item-actions')!;
export const itemLabel = (action: string, title: string) => `${action}: \u2068${title}\u2069`;
