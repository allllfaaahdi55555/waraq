import { announcementCopy } from '../i18n/announcements';
import { localeBase, type Locale } from '../i18n/ui';
import { serviceMedia, type ServiceMediaKey } from '../data/service-media';
import { announcementDate, announcementStage, byAnnouncementDate, utcDay, type Announcement } from './announcements';
import { announcementStore, announcementStorageKey } from './staff-announcement-storage';
import { watchStaffDrafts } from './staff-local-store';

function mediaKeyFor(record: Announcement): ServiceMediaKey {
  if (record.id === 'arabic-and-gulf-heritage') return 'courses';
  if (record.id === 'waraq-reading-room') return 'ask-a-librarian';
  if (record.id === 'accessibility-reading-tools') return 'tools';
  if (record.id === 'my-library') return 'announcement-reading';
  if (record.id === 'courses-and-learning-paths') return 'announcement-learning';
  if (record.category === 'learning' || record.category === 'events') return 'announcement-learning';
  if (record.category === 'resources') return 'courses';
  return 'announcement-reading';
}

function buildSlide(
  record: Announcement,
  locale: Locale,
  direct: ReadonlySet<string>,
  index: number,
  total: number,
  active: boolean,
): HTMLLIElement {
  const t = announcementCopy(locale);
  const lang = record.originalLanguage ?? locale;
  const content = record[lang];
  const media = serviceMedia[mediaKeyFor(record)];
  const href = direct.has(record.id)
    ? `${localeBase(locale)}announcements/${record.id}/`
    : `${localeBase(locale)}announcements/#announcement-${record.id}`;

  const li = document.createElement('li');
  li.className = 'carousel-slide';
  li.dataset.annId = record.id;
  li.dataset.active = String(active);
  if (!active) li.setAttribute('aria-hidden', 'true');
  li.setAttribute('aria-roledescription', locale === 'ar' ? 'شريحة' : 'slide');
  li.setAttribute('aria-label', `${index + 1} / ${total}`);

  const figure = document.createElement('figure');
  figure.className = 'carousel-plate';
  const img = document.createElement('img');
  img.src = media.src;
  img.width = media.width;
  img.height = media.height;
  img.alt = media.alt[locale];
  img.loading = index === 0 ? 'eager' : 'lazy';
  img.decoding = 'async';
  figure.append(img);

  const card = document.createElement('div');
  card.className = 'carousel-copy';

  const kicker = document.createElement('p');
  kicker.className = 'announcement-meta editorial-kicker';
  kicker.textContent = `${t[record.category]} · ${announcementDate(record.publishOn!, locale)}`;

  const heading = document.createElement('h3');
  heading.lang = lang;
  heading.dir = 'auto';
  const titleLink = document.createElement('a');
  titleLink.href = href;
  titleLink.textContent = content.title;
  if (!active) titleLink.tabIndex = -1;
  heading.append(titleLink);

  const summary = document.createElement('p');
  summary.lang = lang;
  summary.dir = 'auto';
  summary.textContent = content.summary;

  const cta = document.createElement('a');
  cta.className = 'text-link carousel-read';
  cta.href = href;
  cta.textContent = t.readAnnouncement;
  if (!active) cta.tabIndex = -1;

  card.append(kicker, heading, summary, cta);
  li.append(figure, card);
  return li;
}

function buildDot(index: number, total: number, title: string): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.role = 'tab';
  btn.className = 'carousel-dot';
  btn.setAttribute('aria-selected', String(index === 0));
  btn.setAttribute('aria-label', `${index + 1} / ${total}: ${title}`);
  btn.dataset.carouselDot = String(index);
  const fill = document.createElement('span');
  fill.className = 'carousel-dot-fill';
  btn.append(fill);
  return btn;
}

export function mountHomeCarousel(host: HTMLElement) {
  const locale: Locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const track = host.querySelector<HTMLElement>('[data-carousel-track]');
  const prevBtn = host.querySelector<HTMLButtonElement>('[data-carousel-prev]');
  const nextBtn = host.querySelector<HTMLButtonElement>('[data-carousel-next]');
  const dotsWrap = host.querySelector<HTMLElement>('[data-carousel-dots]');
  const counter = host.querySelector<HTMLElement>('[data-carousel-counter]');
  const progress = host.querySelector<HTMLElement>('[data-carousel-progress]');
  const seedNode = document.querySelector<HTMLElement>('[data-working-announcement-seed]');
  if (!track || !prevBtn || !nextBtn || !dotsWrap || !counter || !progress) return;

  const seed: Announcement[] = seedNode?.dataset.records ? JSON.parse(seedNode.dataset.records) : [];
  const direct = new Set<string>(seedNode?.dataset.direct ? JSON.parse(seedNode.dataset.direct) : []);
  const isRtl = document.documentElement.dir === 'rtl';

  let activeIndex = 0;
  let slideCount = track.querySelectorAll('.carousel-slide').length;
  let focused = false;
  let autoTimer = 0;
  let signature = '';

  const reducedMotion = () =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.hasAttribute('data-a11y-motion');

  function formatCounter(index: number, total: number) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(index + 1)} / ${pad(total)}`;
  }

  function updateControls() {
    counter.textContent = slideCount ? formatCounter(activeIndex, slideCount) : '00 / 00';
    const single = slideCount <= 1;
    prevBtn.disabled = single;
    nextBtn.disabled = single;
    dotsWrap.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]').forEach((dot, idx) => {
      dot.setAttribute('aria-selected', String(idx === activeIndex));
    });
  }

  function resetProgress() {
    progress.style.animation = 'none';
    void progress.offsetWidth;
    if (!focused && !reducedMotion() && slideCount > 1) {
      progress.style.animation = 'carousel-progress 5500ms linear forwards';
    }
  }

  function goTo(index: number) {
    const slides = [...track.querySelectorAll<HTMLElement>('.carousel-slide')];
    if (!slides.length) return;
    const prevIndex = activeIndex;
    activeIndex = ((index % slides.length) + slides.length) % slides.length;
    const dir = index > prevIndex ? 1 : -1;

    slides.forEach((slide, idx) => {
      const isActive = idx === activeIndex;
      slide.dataset.active = String(isActive);
      slide.dataset.dir = dir > 0 ? 'next' : 'prev';
      if (isActive) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
      for (const a of slide.querySelectorAll<HTMLAnchorElement>('a')) {
        a.tabIndex = isActive ? 0 : -1;
      }
    });

    updateControls();
    scheduleAuto();
  }

  function scheduleAuto() {
    window.clearTimeout(autoTimer);
    resetProgress();
    if (focused || reducedMotion() || slideCount <= 1) return;
    autoTimer = window.setTimeout(() => goTo(activeIndex + 1), 5500);
  }

  prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
  nextBtn.addEventListener('click', () => goTo(activeIndex + 1));

  dotsWrap.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-carousel-dot]');
    if (!btn) return;
    const target = Number(btn.dataset.carouselDot);
    if (!Number.isNaN(target)) goTo(target);
  });

  // Pointer / touch drag swipe with live damped preview
  let dragging = false;
  let startX = 0;
  let deltaX = 0;

  track.addEventListener('pointerdown', (event) => {
    if ((event.target as HTMLElement).closest('a, button')) return;
    dragging = true;
    startX = event.clientX;
    deltaX = 0;
    track.setAttribute('data-dragging', 'true');
  });

  window.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    deltaX = event.clientX - startX;
    const active = track.querySelector<HTMLElement>('.carousel-slide[data-active="true"]');
    if (active) {
      const damped = Math.max(-90, Math.min(90, deltaX * 0.35));
      active.style.transform = `translate3d(${damped}px, 0, 0)`;
    }
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    track.removeAttribute('data-dragging');
    const active = track.querySelector<HTMLElement>('.carousel-slide[data-active="true"]');
    if (active) active.style.transform = '';
    if (Math.abs(deltaX) > 48) {
      const step = (deltaX < 0 ? 1 : -1) * (isRtl ? -1 : 1);
      goTo(activeIndex + step);
    }
    deltaX = 0;
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  host.addEventListener('focusin', () => { focused = true; scheduleAuto(); });
  host.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && host.contains(event.relatedTarget)) return;
    focused = false;
    scheduleAuto();
  });

  function syncDrafts() {
    const day = utcDay();
    const snapshot = announcementStore.read();
    const changed = snapshot.state === 'ready' ? snapshot.records.filter(({ inUse }) => inUse) : [];
    const nextSig = `${day}:${JSON.stringify(changed)}`;
    if (nextSig === signature) return;
    signature = nextSig;

    const all = new Map(seed.map((record) => [record.id, record]));
    for (const record of changed) all.set(record.id, record);

    const featured = [...all.values()]
      .filter((record) => announcementStage(record, day) === 'current' && record.featured)
      .sort(byAnnouncementDate)
      .slice(0, 6);

    if (changed.length || day !== host.dataset.renderDay) {
      const nodes = featured.map((record, i) =>
        buildSlide(record, locale, direct, i, featured.length, i === 0),
      );
      const dots = featured.map((record, i) =>
        buildDot(i, featured.length, record[record.originalLanguage ?? locale].title),
      );
      track.replaceChildren(...nodes);
      dotsWrap.replaceChildren(...dots);
      slideCount = nodes.length;
      activeIndex = 0;
      host.hidden = !nodes.length;
      updateControls();
      scheduleAuto();
    }
  }

  updateControls();
  scheduleAuto();

  if (seedNode) {
    void announcementStore.ready().then(syncDrafts);
    watchStaffDrafts([announcementStorageKey], syncDrafts);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearTimeout(autoTimer);
      else {
        syncDrafts();
        scheduleAuto();
      }
    });
  }
}
