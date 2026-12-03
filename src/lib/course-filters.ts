import { normalizeSearch } from './catalogue';
import { catalogueId, updateBookmark, watchCatalogue } from './working-catalogue';
import { refreshBookmarks } from './personal-bookmarks';
import { nameLanguage } from '../i18n/ui';
import { coursesCopy } from '../i18n/courses';

type Facets = { subjects: string[]; min: number; max: number; language: string; provider: string };
const commonWords = new Set(['a', 'an', 'the', 'of', 'to', 'for', 'عن', 'في', 'على']);

function courseCards(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>('[data-course-facets]')].map((card) => {
    const link = card.querySelector<HTMLAnchorElement>('[data-course-record]')!;
    return { card, index: card.dataset.courseIndex!, facets: JSON.parse(card.dataset.courseFacets!) as Facets, link, href: link.href };
  });
}

export function mountCourses(root: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const copy = coursesCopy(locale);
  const numbers = new Intl.NumberFormat(locale);
  const form = root.querySelector<HTMLFormElement>('[data-course-filters]')!;
  const input = form.querySelector<HTMLInputElement>('input')!;
  const selects = [...form.querySelectorAll('select')];
  const count = root.querySelector<HTMLElement>('[data-course-count]')!;
  const empty = root.querySelector<HTMLElement>('[data-course-empty]')!;
  let cards = courseCards(root);
  const originals = cards.map(({ card }) => card);
  const grid = root.querySelector('.course-grid')!;
  let timer: number | undefined;
  function render(debounce = false) {
    const words = normalizeSearch(input.value.slice(0, 300)).split(/\s+/).filter((word) => word && !commonWords.has(word));
    const [subject, grade, language, provider] = selects.map(({ value }) => value);
    let total = 0;
    for (const { card, index, facets, link, href } of cards) {
      card.hidden = !((!subject || facets.subjects.includes(subject)) && (!grade || (facets.min <= Number(grade) && facets.max >= Number(grade)))
        && (!language || facets.language === language) && (!provider || facets.provider === provider) && words.every((word) => index.includes(word)));
      if (card.hidden) continue;
      total++;
      const target = new URL(href);
      target.searchParams.set('courses', location.search.slice(1));
      link.href = target.href;
    }
    for (const select of selects) select.toggleAttribute('data-active', !!select.value);
    empty.hidden = !!total;
    clearTimeout(timer);
    const announce = () => { count.textContent = copy.count.replace('{count}', numbers.format(total)); };
    if (debounce) timer = window.setTimeout(announce, 240); else announce();
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    input.value = (params.get('q') ?? '').slice(0, 300);
    for (const select of selects) {
      const value = params.get(select.name) ?? '';
      select.value = [...select.options].some((option) => option.value === value) ? value : '';
    }
    render();
  }
  function update(replace = false) {
    const url = new URL(location.href);
    for (const field of [input, ...selects]) {
      if (field.value.trim()) url.searchParams.set(field.name, field.value.trim()); else url.searchParams.delete(field.name);
    }
    if (url.search !== location.search) {
      url.hash = '';
      history[replace ? 'replaceState' : 'pushState'](history.state, '', url);
      dispatchEvent(new Event('waraq:urlchange'));
    }
    render(replace);
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); update(); count.focus(); });
  form.addEventListener('reset', () => queueMicrotask(() => update()));
  input.addEventListener('input', () => update(true));
  for (const select of selects) select.addEventListener('change', () => update());
  watchCatalogue((records) => {
    const changed = new Map(records.map((record) => [catalogueId(record), record]));
    const nodes = originals.flatMap((original) => {
      const record = changed.get(original.dataset.courseId!);
      if (!record) return [original];
      if (record.removed || !record.data.format.endsWith('course')) return [];
      const node = original.cloneNode(true) as HTMLElement, data = record.data;
      const title = node.querySelector<HTMLElement>('h3 bdi')!;
      title.textContent = data.title; title.lang = nameLanguage(data.title);
      const description = node.querySelector<HTMLElement>('[data-course-description]')!;
      description.textContent = data.description; description.lang = nameLanguage(data.description);
      const facets: Facets = JSON.parse(node.dataset.courseFacets!);
      node.dataset.courseFacets = JSON.stringify({ ...facets, min: data.gradeMin, max: data.gradeMax, language: data.languageCode, subjects: data.subjects });
      node.dataset.courseIndex = normalizeSearch(`${data.title} ${data.description} ${data.creator ?? ''} ${data.subjects.join(' ')}`);
      node.querySelector<HTMLAnchorElement>('[data-course-visit]')!.href = data.source;
      updateBookmark(node, catalogueId(record), data.title);
      return [node];
    });
    grid.replaceChildren(...nodes); cards = courseCards(root); refreshBookmarks(root); render();
  });
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', restore);
  restore();
  form.hidden = false;
}

export function mountEdraak(root: HTMLElement) {
  const panel = root.querySelector<HTMLElement>('[data-edraak]')!;
  const picker = panel.querySelector<HTMLElement>('[data-edraak-picker]')!;
  const select = picker.querySelector<HTMLSelectElement>('select')!;
  const open = picker.querySelector<HTMLAnchorElement>('[data-edraak-open]')!;
  function sync() {
    const option = select.selectedOptions[0];
    open.href = option.value;
    open.textContent = option.dataset.label!;
  }
  select.addEventListener('change', sync);
  window.addEventListener('pageshow', sync);
  sync();
  picker.hidden = false;
  panel.querySelector<HTMLElement>('[data-edraak-links]')!.hidden = true;
}
