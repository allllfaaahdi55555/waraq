import { personalNotice, personalText, refreshBookmarks } from './personal-bookmarks';
import { addToShelf, newShelf, shareHash, type Library, type Shelf } from './personal-library-data';
import { updateLibrary } from './personal-library-store';
import { button, itemActions, itemLabel, renderResources, type ResourceTemplates } from './personal-resource-list';
import { normalizeSearch } from './catalogue';

export function personalElements(root: HTMLElement) {
  return <T extends HTMLElement = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
}
function shelfEditor(root: HTMLElement, selectShelf: (id: string) => void) {
  const get = personalElements(root);
  const t = personalText();
  const dialog = get<HTMLDialogElement>('shelf-dialog');
  const form = get<HTMLFormElement>('shelf-form');
  const name = form.elements.namedItem('name') as HTMLInputElement;
  const description = form.elements.namedItem('description') as HTMLTextAreaElement;
  const status = get('shelf-form-status');
  let editing: string | undefined;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!name.value.trim()) { status.textContent = t.nameRequired; name.focus(); return; }
    const next = newShelf(name.value.trim(), description.value.trim());
    let found = false;
    const issue = updateLibrary((data) => {
      if (!editing) { data.shelves.push(next); found = true; return; }
      const shelf = data.shelves.find(({ id }) => id === editing);
      if (shelf) { shelf.name = next.name; shelf.description = next.description; found = true; }
    });
    if (issue || !found) { status.textContent = t[issue ?? 'storageChanged']; return; }
    dialog.close();
    selectShelf(editing ?? next.id);
    personalNotice(t.updated);
  });
  return (shelf?: Shelf) => {
    editing = shelf?.id; name.value = shelf?.name ?? ''; description.value = shelf?.description ?? '';
    status.textContent = '';
    get('shelf-dialog-title').textContent = shelf ? t.edit : t.create;
    get('shelf-submit').textContent = shelf ? t.saveChanges : t.create;
    dialog.showModal(); name.focus();
  };
}
function shelfItems(root: HTMLElement, records: ResourceTemplates, fallback: HTMLElement) {
  const get = personalElements(root);
  const t = personalText();
  const list = get('shelf-list');
  const search = get<HTMLInputElement>('shelf-search');
  const sort = root.querySelector<HTMLSelectElement>('#personal-sort')!;
  const layout = root.querySelector<HTMLSelectElement>('#personal-layout')!;
  const note = get('shelf-note');
  const number = new Intl.NumberFormat(document.documentElement.lang);
  function change(id: string, resource: string, offset?: number) {
    const issue = updateLibrary((data) => {
      const shelf = data.shelves.find((item) => item.id === id);
      if (!shelf) return;
      const index = shelf.resources.indexOf(resource);
      if (index < 0) return;
      if (offset === undefined) shelf.resources.splice(index, 1);
      else if (shelf.resources[index + offset]) {
        [shelf.resources[index], shelf.resources[index + offset]] = [shelf.resources[index + offset], shelf.resources[index]];
      }
    });
    personalNotice(offset === undefined ? t.removed : t.moved, issue);
  }
  return (shelf: Shelf) => {
    const query = normalizeSearch(search.value);
    const ids = shelf.resources.filter((id) => !query || normalizeSearch(records.get(id)?.dataset.search ?? t.missing).includes(query));
    if (sort.value === 'title') ids.sort((a, b) => compareTitles(records, a, b));
    list.dataset.layout = layout.value;
    const message = !shelf.resources.length ? t.noItems : !ids.length ? t.noMatch : query ? t.count.replace('{count}', number.format(ids.length)) : '';
    if (note.textContent !== message) note.textContent = message;
    get('shelf-filters').hidden = !shelf.resources.length;
    renderResources(list, ids, records, (row, id, title) => {
      const actions = itemActions(row);
      if (!query && sort.value === 'manual' && ids.length > 1) {
        const index = ids.indexOf(id);
        const earlier = button(t.earlier, () => change(shelf.id, id, -1), 'earlier', itemLabel(t.earlier, title));
        const later = button(t.later, () => change(shelf.id, id, 1), 'later', itemLabel(t.later, title));
        earlier.disabled = index === 0; later.disabled = index === ids.length - 1;
        actions.append(earlier, later);
      }
      actions.append(button(t.remove, () => change(shelf.id, id), 'remove', itemLabel(t.remove, title)));
    }, fallback);
    refreshBookmarks(list);
  };
}
function compareTitles(records: ResourceTemplates, a: string, b: string) {
  const left = records.get(a)?.dataset.title;
  const right = records.get(b)?.dataset.title;
  if (!left || !right) return Number(!!right) - Number(!!left);
  return left.localeCompare(right, document.documentElement.lang, { sensitivity: 'base' });
}

function savedPicker(root: HTMLElement, records: ResourceTemplates, selectedShelf: () => Shelf | undefined) {
  const get = personalElements(root);
  const t = personalText();
  const details = get<HTMLDetailsElement>('shelf-add');
  const form = get<HTMLFormElement>('add-saved');
  const select = form.querySelector('select')!;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = selectedShelf()?.id;
    const resource = select.value;
    if (!id || !records.has(resource)) return;
    let found = false;
    const issue = updateLibrary((data) => {
      const shelf = data.shelves.find((item) => item.id === id);
      if (!shelf || !data.saved.includes(resource)) return;
      found = true;
      addToShelf(data, shelf, [resource]);
    });
    personalNotice(t.added, issue ?? (found ? undefined : 'storageChanged'));
  });
  return (shelf: Shelf, saved: string[], changed: boolean) => {
    const included = new Set(shelf.resources);
    const ids = saved.filter((id) => records.has(id) && !included.has(id)).sort((a, b) => compareTitles(records, a, b));
    const hadFocus = details.contains(document.activeElement);
    const selected = select.value;
    if (ids.length !== select.length || ids.some((id, i) => id !== select.options[i]?.value)) {
      select.replaceChildren(...ids.map((id) => new Option(records.get(id)!.dataset.title, id)));
      if (ids.includes(selected)) select.value = selected;
    }
    if (changed || !ids.length) details.open = false;
    details.hidden = !ids.length;
    if (hadFocus && !ids.length) get('shelf-title').focus();
  };
}
function shelfShare(root: HTMLElement, records: ResourceTemplates) {
  const get = personalElements(root);
  const t = personalText();
  const panel = root.querySelector<HTMLElement>('#personal-share')!;
  const toggle = get<HTMLButtonElement>('share-shelf');
  const field = get<HTMLInputElement>('share-url');
  const setOpen = (open: boolean) => { panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); };
  toggle.addEventListener('click', () => { setOpen(panel.hidden); if (!panel.hidden) { field.focus(); field.select(); } });
  get('copy-link').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(field.value); personalNotice(t.copied); }
    catch { field.focus(); field.select(); personalNotice(t.selectLink); }
  });
  return (shelf: Shelf | undefined, changed: boolean) => {
    const resources = shelf?.resources.filter((id) => !id.startsWith('local-') && records.has(id)) ?? [];
    toggle.disabled = !resources.length;
    if (changed || !resources.length) setOpen(false);
    const url = new URL(location.href); url.search = ''; url.hash = shareHash(resources);
    field.value = url.href;
  };
}
function shelfIndex(root: HTMLElement, activate: (id: string) => void) {
  const get = personalElements(root);
  const index = get('shelf-index');
  const tile = get<HTMLTemplateElement>('shelf-tile');
  const t = personalText();
  const number = new Intl.NumberFormat(document.documentElement.lang);
  return (shelves: Shelf[], selected?: string) => {
    const previous = new Map([...index.children].map((row) => [(row as HTMLElement).dataset.shelf, row as HTMLElement]));
    for (const shelf of shelves) {
      const row = previous.get(shelf.id) ?? tile.content.firstElementChild!.cloneNode(true) as HTMLElement;
      const control = row.querySelector('button')!;
      if (!previous.delete(shelf.id)) {
        row.dataset.shelf = shelf.id;
        control.addEventListener('click', () => activate(shelf.id));
        index.append(row);
      }
      control.setAttribute('aria-pressed', String(shelf.id === selected));
      row.querySelector('[data-tile-name]')!.textContent = shelf.name;
      row.querySelector('[data-tile-count]')!.textContent = t.count.replace('{count}', number.format(shelf.resources.length));
    }
    for (const row of previous.values()) row.remove();
  };
}

export function mountShelves(root: HTMLElement, records: ResourceTemplates) {
  const get = personalElements(root);
  const t = personalText();
  const heading = get('shelf-title');
  const create = get<HTMLButtonElement>('create-shelf');
  const drawItems = shelfItems(root, records, heading);
  const drawShare = shelfShare(root, records);
  let library: Library | undefined;
  let current: Shelf | undefined;
  const drawPicker = savedPicker(root, records, () => current);
  const drawIndex = shelfIndex(root, (id) => activate(id));
  function draw(id = current?.id) {
    const shelves = library?.shelves ?? [];
    const next = shelves.find((shelf) => shelf.id === id) ?? shelves[0];
    const changed = current?.id !== next?.id;
    current = next;
    drawIndex(shelves, next?.id);
    get('shelf-panel').hidden = !next;
    get('shelf-empty').hidden = !library || !!next;
    create.disabled = !library;
    drawShare(next, changed);
    if (!next) return;
    if (changed) get<HTMLInputElement>('shelf-search').value = '';
    heading.textContent = next.name;
    const description = get('shelf-description');
    description.textContent = next.description;
    description.hidden = !next.description;
    drawPicker(next, library?.saved ?? [], changed);
    drawItems(next);
  }
  function activate(id: string) { draw(id); heading.focus(); }
  const edit = shelfEditor(root, activate);
  const redrawItems = () => { if (current) drawItems(current); };
  get('shelf-search').addEventListener('input', redrawItems);
  for (const id of ['personal-sort', 'personal-layout']) root.querySelector(`#${id}`)!.addEventListener('change', redrawItems);
  create.addEventListener('click', () => edit());
  get('edit-shelf').addEventListener('click', () => edit(current));
  get('delete-shelf').addEventListener('click', () => {
    if (!current || !confirm(t.deletePrompt)) return;
    const id = current.id;
    const issue = updateLibrary((data) => { data.shelves = data.shelves.filter((shelf) => shelf.id !== id); });
    personalNotice(t.deleted, issue);
    if (!issue) (current ? heading : create).focus();
  });
  return { update(data?: Library) { library = data; draw(); }, activate };
}
