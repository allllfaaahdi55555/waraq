import { personalNotice, personalText, refreshBookmarks } from './personal-bookmarks';
import { addToShelf, decodeLibrary, emptyLibrary, limits, newShelf, sharedIds, unsaveResource, type Library } from './personal-library-data';
import { readLibrary, updateLibrary, watchLibrary, writeLibrary } from './personal-library-store';
import { button, itemActions, itemLabel, renderResources, resourceTemplates, type ResourceTemplates } from './personal-resource-list';
import { watchPersonalTemplates } from './working-personal-templates';
import { mountShelves, personalElements } from './personal-shelves';

function mountShared(root: HTMLElement, records: ResourceTemplates, activateShelf: (id: string) => void) {
  const get = personalElements(root);
  const t = personalText();
  const section = get('shared-section');
  const normalPosition = section.nextElementSibling!;
  const landing = get('shared-landing');
  const list = get('shared-list');
  const copy = get<HTMLButtonElement>('copy-list');
  let resources: string[] = [];
  function draw() {
    const ids = sharedIds(location.hash);
    if (ids !== null && section.parentElement !== landing) landing.append(section);
    if (ids === null && section.parentElement === landing) normalPosition.before(section);
    section.classList.toggle('is-incoming', ids !== null);
    resources = ids?.filter((id): id is string => id !== null && !id.startsWith('local-') && records.has(id)) ?? [];
    const missing = (ids?.length ?? 0) - resources.length;
    get('shared-note').textContent = ids === null ? t.emptyShared : !ids.length ? t.invalidLink : missing ? t.unavailableCount.replace('{count}', missing.toLocaleString(document.documentElement.lang)) : '';
    copy.hidden = !resources.length;
    renderResources(list, resources, records);
    refreshBookmarks(list);
  }
  copy.addEventListener('click', () => {
    const ids = [...resources];
    if (!ids.length) return;
    let shelfId = '';
    const issue = updateLibrary((data) => {
      const existing = data.shelves.find(({ resources }) => resources.length === ids.length && resources.every((id, index) => id === ids[index]));
      const shelf = existing ?? newShelf(t.sharedName);
      shelfId = shelf.id;
      if (!existing) data.shelves.push(shelf);
      addToShelf(data, shelf, ids);
    });
    personalNotice(t.importedShelf, issue);
    if (!issue) activateShelf(shelfId);
  });
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || sharedIds(location.hash) === null) return;
    const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('.personal-jump a, .skip-link, [data-library-data-link]') : null;
    const heading = target && document.getElementById(target.hash.slice(1));
    if (!heading) return;
    event.preventDefault();
    heading.focus();
    heading.scrollIntoView();
  });
  window.addEventListener('hashchange', draw);
  draw();
  return draw;
}
function mountHistory(root: HTMLElement, records: ResourceTemplates) {
  const get = personalElements(root);
  const t = personalText();
  const track = get<HTMLInputElement>('track-history');
  const clear = get<HTMLButtonElement>('clear-history');
  const list = get('history-list');
  const date = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium', timeStyle: 'short' });
  track.addEventListener('change', () => {
    const enabled = track.checked;
    const issue = updateLibrary((data) => { data.trackHistory = enabled; });
    if (issue) track.checked = !enabled;
    personalNotice(enabled ? t.tracking : t.paused, issue);
  });
  clear.addEventListener('click', () => {
    if (!confirm(t.clearHistoryPrompt)) return;
    const issue = updateLibrary((data) => { data.history = []; });
    personalNotice(t.historyCleared, issue);
    if (!issue) track.focus();
  });
  return (data?: Library) => {
    track.checked = data?.trackHistory ?? false;
    track.disabled = !data;
    const history = new Map(data?.history.map(({ id, at }) => [id, at] as const));
    clear.disabled = !history.size;
    get('history-note').textContent = !data ? '' : !data.trackHistory ? `${t.paused}${history.size ? ` ${t.historyNote}` : ''}` : history.size ? t.historyNote : t.emptyRecent;
    renderResources(list, [...history.keys()], records, (row, id, title) => {
      const actions = itemActions(row);
      const time = document.createElement('time'); time.dateTime = new Date(history.get(id)!).toISOString(); time.textContent = date.format(history.get(id));
      actions.append(time, button(t.remove, () => {
        const issue = updateLibrary((current) => { current.history = current.history.filter((visit) => visit.id !== id); });
        personalNotice(t.removedVisit, issue);
      }, 'remove', itemLabel(t.remove, title)));
    }, track);
  };
}
function mountBackup(root: HTMLElement) {
  const get = personalElements(root);
  const t = personalText();
  const form = get<HTMLFormElement>('import-library');
  const file = form.elements.namedItem('backup') as HTMLInputElement;
  const settings = get<HTMLDetailsElement>('backup-settings');
  get('library-data-link').addEventListener('click', () => { settings.open = true; });
  if (location.hash === '#library-data') settings.open = true;
  get('export-library').addEventListener('click', () => {
    const snapshot = readLibrary();
    if (snapshot.state === 'unavailable') { personalNotice('', snapshot.state); return; }
    const raw = snapshot.state === 'invalid' ? snapshot.raw : JSON.stringify(snapshot.data);
    const href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    const anchor = document.createElement('a'); anchor.href = href; anchor.download = 'waraq-my-library.json'; anchor.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const source = file.files?.[0];
    if (!source) return;
    let data: Library | null = null;
    try { if (source.size <= limits.bytes) data = decodeLibrary(await source.text()); } catch { /* Report the failure below. */ }
    if (!data) { personalNotice(t.invalidBackup); return; }
    const snapshot = readLibrary();
    if (snapshot.state === 'unavailable') { personalNotice('', snapshot.state); return; }
    if (snapshot.raw !== null && !confirm(t.replacePrompt)) return;
    const issue = writeLibrary(snapshot, data);
    if (!issue) form.reset();
    personalNotice(t.imported, issue);
  });
  get('clear-library').addEventListener('click', () => {
    const snapshot = readLibrary();
    if (snapshot.state === 'unavailable') { personalNotice('', snapshot.state); return; }
    if (confirm(t.clearPrompt)) personalNotice(t.cleared, writeLibrary(snapshot, { ...emptyLibrary(), trackHistory: false }));
  });
}
export function mountPersonalLibrary(root: HTMLElement) {
  const get = personalElements(root);
  const t = personalText();
  const records = resourceTemplates();
  const shelves = mountShelves(root, records);
  const history = mountHistory(root, records);
  const drawShared = mountShared(root, records, shelves.activate);
  mountBackup(root);
  function draw() {
    const snapshot = readLibrary();
    const data = snapshot.state === 'ready' ? snapshot.data : undefined;
    const warning = get('personal-warning');
    warning.hidden = snapshot.state === 'ready';
    warning.textContent = snapshot.state === 'ready' ? '' : t[snapshot.state];
    get('saved-empty').hidden = !data || !!data.saved.length;
    const list = get('saved-list');
    renderResources(list, data?.saved ?? [], records, (row, id, title) => {
      if (records.has(id)) return;
      itemActions(row).append(button(t.remove, () => {
        const issue = updateLibrary((current) => unsaveResource(current, id));
        personalNotice(t.unsaved, issue);
      }, 'remove', itemLabel(t.remove, title)));
    }, document.getElementById('saved')!);
    shelves.update(data); history(data); refreshBookmarks(root);
  }
  watchLibrary(draw);
  watchPersonalTemplates(records, () => { draw(); drawShared(); });
  get('personal-content').hidden = false;
  get('library-data-link').hidden = false;
  draw();
  const target = sharedIds(location.hash) !== null ? 'shared' : location.hash.slice(1);
  if (target) document.getElementById(target)?.scrollIntoView();
}
