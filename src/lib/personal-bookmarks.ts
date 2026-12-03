import { personalCopy } from '../i18n/personal-library';
import { addToShelf, newShelf, unsaveResource } from './personal-library-data';
import { readLibrary, recordVisit, updateLibrary, watchLibrary, type StoreIssue } from './personal-library-store';

export const personalText = () => personalCopy(document.documentElement.lang === 'ar' ? 'ar' : 'en');
let noticeTimer = 0;
export function personalNotice(message: string, issue?: StoreIssue) {
  const notice = document.querySelector<HTMLElement>('[data-personal-notice]');
  if (!notice) return;
  clearTimeout(noticeTimer);
  notice.textContent = issue ? personalText()[issue] : message;
  noticeTimer = window.setTimeout(() => { notice.textContent = ''; }, issue ? 10000 : 3300);
}
export function refreshBookmarks(root: ParentNode = document) {
  const snapshot = readLibrary();
  const saved = new Set(snapshot.state === 'ready' ? snapshot.data.saved : []);
  for (const group of root.querySelectorAll<HTMLElement>('[data-bookmark]')) {
    const toggle = group.querySelector<HTMLButtonElement>('[data-save]')!;
    const active = saved.has(group.dataset.bookmark!);
    group.hidden = false;
    toggle.setAttribute('aria-pressed', String(active));
    toggle.querySelector('span')!.textContent = active ? personalText().savedButton : personalText().save;
  }
}
function shelfChoices(picker: HTMLElement, id: string, add: (shelfId: string) => void) {
  const t = personalText();
  const snapshot = readLibrary();
  const focused = picker.contains(document.activeElement) ? (document.activeElement as HTMLButtonElement).dataset.shelf : undefined;
  picker.replaceChildren();
  if (snapshot.state !== 'ready') return snapshot.state;
  for (const shelf of snapshot.data.shelves) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'button'; button.dir = 'auto';
    button.textContent = shelf.name;
    button.dataset.shelf = shelf.id;
    if (shelf.resources.includes(id)) {
      button.disabled = true;
      button.append(` · ${t.already}`);
    }
    button.addEventListener('click', () => add(shelf.id));
    picker.append(button);
    if (shelf.id === focused) button.focus();
  }
  picker.hidden = !snapshot.data.shelves.length;
}
function mountOrganizer() {
  const dialog = document.querySelector<HTMLDialogElement>('#personal-organize')!;
  const picker = dialog.querySelector<HTMLElement>('[data-shelf-picker]')!;
  const form = dialog.querySelector<HTMLFormElement>('[data-organize-create]')!;
  const status = dialog.querySelector<HTMLElement>('[data-organize-notice]')!;
  const title = dialog.querySelector<HTMLElement>('[data-organize-title]')!;
  const t = personalText();
  let id = '';
  let opener: HTMLElement | undefined;
  let list: Element | undefined;
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) { opener.focus({ preventScroll: true }); return; }
    const replacement = Array.from(list?.querySelectorAll<HTMLElement>('[data-bookmark]') ?? []).find((group) => group.dataset.bookmark === id);
    replacement?.querySelector<HTMLElement>('[data-organize]')?.focus({ preventScroll: true });
  });
  function fill() {
    const issue = shelfChoices(picker, id, add);
    form.hidden = !!issue;
    status.textContent = issue ? t[issue] : '';
  }
  function finish(issue?: StoreIssue) {
    if (issue) { status.textContent = t[issue]; return; }
    dialog.close();
    personalNotice(t.added);
  }
  function add(shelfId: string) {
    let found = false;
    const issue = updateLibrary((data) => {
      const shelf = data.shelves.find((item) => item.id === shelfId);
      if (!shelf) return;
      found = true;
      addToShelf(data, shelf, [id]);
    });
    finish(issue ?? (found ? undefined : 'storageChanged'));
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const name = String(fields.get('name')).trim();
    if (!name) { status.textContent = t.nameRequired; (form.elements.namedItem('name') as HTMLInputElement).focus(); return; }
    finish(updateLibrary((data) => {
      const shelf = newShelf(name, String(fields.get('description')).trim());
      data.shelves.push(shelf);
      addToShelf(data, shelf, [id]);
    }));
  });
  watchLibrary(() => { if (dialog.open) fill(); });
  return (resourceId: string, resourceTitle: string, trigger: HTMLElement) => {
    if (dialog.open) return;
    opener = trigger; list = trigger.closest('[data-personal-item]')?.parentElement ?? undefined;
    id = resourceId; title.textContent = resourceTitle; status.textContent = '';
    form.reset(); fill(); dialog.showModal();
    (picker.querySelector('button:not(:disabled)') ?? form.querySelector('input:not([type=hidden])'))?.focus();
  };
}
export function mountBookmarks() {
  const organize = mountOrganizer();
  const t = personalText();
  watchLibrary(() => refreshBookmarks());
  refreshBookmarks();
  const recordPage = () => {
    const visit = document.querySelector<HTMLElement>('[data-library-visit]')?.dataset.libraryVisit;
    if (visit) recordVisit(visit);
  };
  if ('prerendering' in document && document.prerendering) document.addEventListener('prerenderingchange', recordPage, { once: true });
  else recordPage();
  window.addEventListener('pageshow', (event) => { if (event.persisted) recordPage(); });
  const recordCourse = (event: MouseEvent) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const id = event.target.closest<HTMLElement>('[data-course-visit]')?.dataset.courseVisit;
    if (id) recordVisit(id);
  };
  document.addEventListener('auxclick', (event) => { if (event.button === 1) recordCourse(event); });
  document.addEventListener('click', (event) => {
    recordCourse(event);
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('[data-save], [data-organize]');
    const group = button?.closest<HTMLElement>('[data-bookmark]');
    const id = group?.dataset.bookmark;
    if (!button || !group || !id) return;
    if (button.hasAttribute('data-organize')) { organize(id, group.dataset.bookmarkTitle ?? '', button); return; }
    const saved = button.getAttribute('aria-pressed') !== 'true';
    const issue = updateLibrary((data) => {
      if (!saved) unsaveResource(data, id);
      else if (!data.saved.includes(id)) data.saved.unshift(id);
    });
    personalNotice(saved ? t.savedNotice : t.unsaved, issue);
  });
}
