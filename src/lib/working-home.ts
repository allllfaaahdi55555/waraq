import { localeBase, nameLanguage, term, type Locale } from '../i18n/ui';
import type { CollectionEntry } from 'astro:content';
import type { StaffRecord } from './staff-records';
import { catalogueEntries, catalogueHref, catalogueId, watchCatalogue, workingEntries } from './working-catalogue';
import { watchWorkingTools } from './working-tools';
import { watchSelections, type LibrarySelection } from './library-selections';
import type { Tool } from './tools';

type Resource = CollectionEntry<'resources'>;
type HomeTool = Pick<Tool, 'id' | 'name' | 'category'>;
const text = <K extends keyof HTMLElementTagNameMap>(tag: K, value: string) => { const node = document.createElement(tag); node.textContent = value; return node; };
function link(title: string, href: string) { const node = text('a', title); node.href = href; return node; }
function resourceRow(entry: Resource, key: string, locale: Locale) {
  const row = document.createElement('li'), { data, id } = entry;
  const anchor = link('', catalogueHref(id, locale));
  const title = text('bdi', data.title); title.lang = nameLanguage(data.title);
  if (key === 'books') {
    const cover = document.createElement('div'); cover.className = 'resource-cover home-book-cover'; cover.setAttribute('aria-hidden', 'true');
    const url = data.cover?.url ?? (data.cover?.id ? `https://covers.openlibrary.org/b/id/${data.cover.id}-M.jpg?default=false` : null);
    if (url && data.cover) {
      const img = document.createElement('img'); img.src = url; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.referrerPolicy = 'no-referrer';
      img.width = data.cover.width; img.height = data.cover.height; img.onerror = () => img.remove(); cover.append(img);
    } else {
      const label = text('span', data.title); label.className = 'cover-title';
      const fallback = document.createElement('div'); fallback.className = 'cover-fallback'; fallback.append(label);
      if (data.ddc?.notation) { const ddc = text('span', data.ddc.notation); ddc.className = 'cover-ddc'; ddc.dir = 'ltr'; fallback.append(ddc); }
      cover.append(fallback);
    }
    const h = document.createElement('h3'); h.append(title); anchor.append(cover, h);
    row.append(anchor); if (data.creator) row.append(text('p', data.creator));
  } else {
    anchor.className = 'text-link'; anchor.append(title);
    const meta = text('p', [data.access.provider, term(data.language.name, locale)].filter(Boolean).join(' · ')); meta.className = 'home-course-meta';
    row.append(anchor, meta, text('p', locale === 'ar' ? data.course?.descriptionAr ?? data.description : data.description));
  }
  return row;
}
function quickRow(id: string, key: string, tools: Map<string, HomeTool>, paths: Map<string, string>, locale: Locale) {
  const row = document.createElement('li');
  if (key === 'paths') {
    const title = paths.get(id); if (!title) return;
    const a = link(title, `${localeBase(locale)}courses/#${id}`); a.className = 'text-link'; row.append(a);
  } else {
    const tool = tools.get(id); if (!tool) return;
    const params = new URLSearchParams({ q: tool.name, category: tool.category });
    const a = link('', `${localeBase(locale)}tools/?${params}#tool-${tool.category}`);
    a.append(text('span', tool.name), text('bdi', term(tool.category, locale))); row.append(a);
  }
  return row;
}
export function mountWorkingHome(root: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const shelves = [...root.querySelectorAll<HTMLElement>('[data-home-selection]')].map((list) => ({ list, key: list.dataset.homeSelection!, seed: new Map([...list.children].map((row) => [(row as HTMLElement).dataset.id!, row])) }));
  const seedTools: HomeTool[] = JSON.parse(root.dataset.homeToolData!);
  const seedPaths: { id: string; title: string }[] = JSON.parse(root.dataset.homePathData!);
  let edits: StaffRecord[] = [], tools: Tool[] = [], removedTools: ReadonlySet<string> = new Set(), selections: LibrarySelection[] = [], run = 0;
  async function render() {
    const ticket = ++run;
    const selection = new Map(selections.map(({ id, ids }) => [id, ids]));
    const changed = new Set(edits.map(catalogueId));
    const toolChanges = new Set([...removedTools, ...tools.map(({ id }) => id)]);
    const toolMap = new Map([...seedTools, ...tools].filter(({ id }) => !removedTools.has(id)).map((tool) => [tool.id, tool]));
    const paths = new Map(seedPaths.map(({ id, title }) => [id, title]));
    const seed = edits.length || selection.has('home-books') || selection.has('home-courses') ? await catalogueEntries().catch(() => []) : [];
    if (run !== ticket) return;
    const resources = workingEntries(seed, edits);
    for (const { list, key, seed: bundled } of shelves) {
      const ids = selection.get(`home-${key}`) ?? [...bundled.keys()];
      const nodes = ids.flatMap((id) => {
        const original = bundled.get(id);
        if (original && !changed.has(id) && !toolChanges.has(id)) return [original];
        const entry = resources.get(id);
        const node = key === 'books' || key === 'courses' ? entry && resourceRow(entry, key, locale) : quickRow(id, key, toolMap, paths, locale);
        return node ? [node] : original && !changed.has(id) && !toolChanges.has(id) ? [original] : [];
      });
      list.replaceChildren(...nodes);
      list.hidden = !nodes.length;
    }
  }
  watchSelections((value) => { selections = value; void render(); });
  watchCatalogue((value) => { edits = value; void render(); });
  watchWorkingTools((value, removed) => { tools = value; removedTools = removed; void render(); });
}