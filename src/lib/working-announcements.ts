import { announcementCopy } from '../i18n/announcements';
import { localeBase, type Locale } from '../i18n/ui';
import { announcementDate, announcementStage, byAnnouncementDate, utcDay, type Announcement } from './announcements';
import { announcementContent, announcementElement as el } from './announcement-content';
import { announcementStore, announcementStorageKey } from './staff-announcement-storage';
import { watchStaffDrafts } from './staff-local-store';

function announcementRow(record: Announcement, locale: Locale, featured: boolean, route?: string) {
  const t = announcementCopy(locale), language = record.originalLanguage ?? locale;
  const { title, summary } = record[language];
  const row = el('li'), heading = el(featured ? 'h3' : 'h2'); heading.lang = language; heading.dir = 'auto';
  const excerpt = el('p', summary); excerpt.lang = language; excerpt.dir = 'auto';
  const meta = el('p', `${t[record.category]} · ${announcementDate(record.publishOn!, locale)}`); meta.className = 'announcement-meta';
  const id = `announcement-${record.id}`;
  if (featured || route) {
    const link = el('a', title); link.href = route ?? `${localeBase(locale)}announcements/#${id}`;
    heading.append(link); row.append(meta, heading, excerpt);
  } else {
    const details = el('details'); details.id = id; details.className = 'announcement-detail announcement-device-detail';
    const toggle = el('summary', t.readAnnouncement); toggle.setAttribute('aria-label', `${t.readAnnouncement}: \u2068${title}\u2069`);
    const body = el('div'); body.lang = language; body.dir = 'auto'; body.className = 'announcement-device-content';
    body.append(...announcementContent(record, locale, 'h3')); details.append(toggle, body);
    heading.textContent = title; row.append(meta, heading, excerpt, details);
  }
  return row;
}
function showAnchor(list: HTMLElement) {
  const node = document.getElementById(location.hash.slice(1));
  if (node instanceof HTMLDetailsElement && list.contains(node)) { node.open = true; node.scrollIntoView(); }
}
function detail(host: HTMLElement, record: Announcement | undefined, locale: Locale, day: string, unchanged: boolean) {
  const t = announcementCopy(locale);
  const bundled = host.querySelector<HTMLElement>('[data-bundled-announcement]')!;
  const region = host.querySelector<HTMLElement>('[data-working-announcement]')!;
  const stage = record && announcementStage(record, day);
  region.hidden = unchanged; bundled.hidden = !unchanged;
  if (unchanged) return;
  if (stage !== 'current' && stage !== 'archived') { region.replaceChildren(el('p', t.empty)); return; }
  const language = record!.originalLanguage ?? locale;
  const head = el('h1', record![language].title); head.dir = 'auto';
  region.lang = language;
  region.replaceChildren(head, ...(stage === 'archived' ? [el('p', t.archivedNotice)] : []), ...announcementContent(record!, locale, 'h3'));
}
export function mountWorkingAnnouncements(host: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const bundled = document.querySelector<HTMLElement>('[data-working-announcement-seed]')!;
  const seed: Announcement[] = JSON.parse(bundled.dataset.records!);
  const mode = host.dataset.deviceMode, featured = mode === 'featured';
  const list = host.querySelector<HTMLElement>('[data-ann-device-list]');
  const empty = host.querySelector<HTMLElement>('[data-ann-device-empty]');
  const staticRows = new Map([...(list?.querySelectorAll<HTMLElement>('[data-ann-id]') ?? [])].map((row) => [row.dataset.annId!, row]));
  const direct = new Set<string>(JSON.parse(bundled.dataset.direct!));
  let signature = '', timer: number;
  function refresh() {
    clearTimeout(timer);
    const day = utcDay();
    timer = window.setTimeout(refresh, Date.parse(`${day}T00:00:00Z`) + 86400000 - Date.now() + 100);
    const snapshot = announcementStore.read();
    const changed = snapshot.state === 'ready' ? snapshot.records.filter(({ inUse }) => inUse) : [];
    const next = `${day}:${JSON.stringify(changed)}`;
    if (signature === next) return;
    signature = next;
    const all = new Map(seed.map((record) => [record.id, record]));
    for (const record of changed) all.set(record.id, record);
    if (!list) {
      const record = all.get(host.dataset.announcementId!);
      detail(host, record, locale, day, !changed.includes(record!) && day === host.dataset.renderDay);
      return;
    }
    const records = [...all.values()].filter((record) => (!host.dataset.deviceCategory || record.category === host.dataset.deviceCategory)
      && announcementStage(record, day) === (mode === 'archived' ? 'archived' : 'current') && (!featured || record.featured)).sort(byAnnouncementDate);
    const rows = (featured ? records.slice(0, 2) : records).map((record) => (!changed.includes(record) && staticRows.get(record.id))
      || announcementRow(record, locale, featured, direct.has(record.id) ? `${localeBase(locale)}announcements/${record.id}/` : undefined));
    for (const row of rows) row.hidden = false;
    list.replaceChildren(...rows);
    if (empty) empty.hidden = !!rows.length;
    if (featured) host.hidden = !rows.length;
    else showAnchor(list);
  }
  void announcementStore.ready().then(refresh);
  watchStaffDrafts([announcementStorageKey], refresh);
  if (list && !featured) window.addEventListener('hashchange', () => showAnchor(list));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
}