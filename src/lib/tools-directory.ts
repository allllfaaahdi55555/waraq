import { toolsCopy } from '../i18n/tools';
import { toolOptions, type ToolFilter } from './tool-options';
import type { Tool } from './tools';
import { watchWorkingTools, workingToolCard } from './working-tools';
import { matchesTool, toolQuery } from './tool-search';

function toolResults(root: HTMLElement) {
  const groups = [...root.querySelectorAll<HTMLElement>('[data-tool-group]')].map((section) => ({
    section, shelves: [...section.querySelectorAll<HTMLElement>('[data-tool-shelf]')], cards: [...section.querySelectorAll<HTMLElement>('[data-tool-facets]')].map((card) => ({ card, index: card.dataset.toolIndex!, facets: JSON.parse(card.dataset.toolFacets!) as Pick<Tool, ToolFilter | 'minAge'> })),
  }));
  return (words: string[], filters: [ToolFilter, string][]) => {
    let total = 0;
    for (const { section, cards, shelves } of groups) {
      let visible = 0;
      for (const { card, index, facets } of cards) {
        card.hidden = !matchesTool(facets, index, words, filters);
        if (!card.hidden) visible++;
      }
      for (const shelf of shelves) shelf.hidden = !shelf.querySelector('.tool-card:not([hidden])');
      section.hidden = !visible;
      total += visible;
    }
    return total;
  };
}

export function mountToolsDirectory(root: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const t = toolsCopy(locale);
  const numbers = new Intl.NumberFormat(locale);
  const form = root.querySelector<HTMLFormElement>('form')!;
  const input = form.querySelector<HTMLInputElement>('input')!;
  const selects = [...form.querySelectorAll('select')];
  const category = form.querySelector<HTMLSelectElement>('[name="category"]')!;
  const count = root.querySelector('[data-tool-count]')!;
  const empty = root.querySelector<HTMLElement>('[data-tool-empty]')!;
  const links = [...root.querySelectorAll<HTMLAnchorElement>('[data-tool-category]')];
  let find = toolResults(root);
  const shelves = [...root.querySelectorAll<HTMLElement>('[data-tool-shelf]')].map((shelf) => {
    const list = shelf.querySelector('ul')!;
    return { list, seed: [...list.querySelectorAll<HTMLElement>('[data-tool-id]')], category: shelf.closest<HTMLElement>('[data-tool-group]')!.dataset.toolGroup, teacher: shelf.dataset.toolShelf === 'teachers' };
  });
  let timer: number | undefined;
  function render(delayed = false) {
    const filters = selects.filter(({ value }) => value).map(({ name, value }) => [name as ToolFilter, value] as [ToolFilter, string]);
    const total = find(toolQuery(input.value), filters);
    empty.hidden = total !== 0;
    for (const link of links) {
      if (category.value === link.dataset.toolCategory) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const select of selects) select.toggleAttribute('data-active', !!select.value);
    clearTimeout(timer);
    const announce = () => { count.textContent = t.count.replace('{count}', numbers.format(total)); };
    if (delayed) timer = window.setTimeout(announce, 240); else announce();
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    input.value = (params.get('q') ?? '').slice(0, 300);
    selects.forEach((select) => { const value = params.get(select.name) ?? ''; select.value = (toolOptions[select.name as ToolFilter] as readonly string[]).includes(value) ? value : ''; });
    render();
  }
  function update(replace = false) {
    const url = new URL(location.href);
    for (const field of [input, ...selects]) {
      if (field.value.trim()) url.searchParams.set(field.name, field.value.trim()); else url.searchParams.delete(field.name);
    }
    if (url.href !== location.href) {
      url.hash = '';
      history[replace ? 'replaceState' : 'pushState'](history.state, '', url);
      window.dispatchEvent(new Event('waraq:urlchange'));
    }
    render(replace);
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); update(); });
  form.addEventListener('reset', () => queueMicrotask(() => update()));
  input.addEventListener('input', () => update(true));
  for (const select of selects) select.addEventListener('change', () => update());
  for (const link of links) link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const key = link.dataset.toolCategory!;
    category.value = category.value === key ? '' : key;
    update();
  });
  watchWorkingTools((tools, removed) => {
    const changed = new Set([...removed, ...tools.map(({ id }) => id)]);
    for (const { list, seed, category, teacher } of shelves) {
      const added = tools.filter((tool) => tool.category === category && (tool.audience === 'teachers') === teacher).map((tool) => workingToolCard(tool, locale));
      if (added.length || list.children.length !== seed.length || seed.some((node) => !list.contains(node))) list.replaceChildren(...seed.filter((node) => !changed.has(node.dataset.toolId!)), ...added);
      else for (const node of seed) if (changed.has(node.dataset.toolId!)) node.remove();
    }
    find = toolResults(root); render();
  });
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', restore);
  restore();
  form.hidden = false;
}