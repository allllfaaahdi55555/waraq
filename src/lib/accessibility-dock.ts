import { accessibilityCopy } from '../i18n/accessibility';
import { createReadAloud } from './read-aloud';
import { createReadingRuler, type RulerMode } from './reading-ruler';
import { pageReadingBlocks, readingUnits, selectionUnits, sentenceAtPoint } from './reading-text';
import { deviceVoices } from './speech-controls';

const STORAGE_KEY = 'waraq-accessibility';

function saveSpeed(value: string) {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    raw.speed = value;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
  } catch {
    /* Optional. */
  }
}

function readSpeed(): string {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return ['0.75', '1', '1.25', '1.5', '1.75'].includes(raw.speed) ? raw.speed : '1';
  } catch {
    return '1';
  }
}

export function mountAccessibilityDock(dock: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const copy = accessibilityCopy(locale);
  const main = document.querySelector<HTMLElement>('main');
  if (!main) return;

  const speechSupported = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  const toggleDockButtons = document.querySelectorAll<HTMLButtonElement>('[data-open-narration-dock]');
  const closeBtn = dock.querySelector<HTMLButtonElement>('[data-dock-close]')!;
  const playBtn = dock.querySelector<HTMLButtonElement>('[data-dock-play]')!;
  const prevBtn = dock.querySelector<HTMLButtonElement>('[data-dock-prev]')!;
  const nextBtn = dock.querySelector<HTMLButtonElement>('[data-dock-next]')!;
  const stopBtn = dock.querySelector<HTMLButtonElement>('[data-dock-stop]')!;
  const clickModeBtn = dock.querySelector<HTMLButtonElement>('[data-dock-click-read]')!;
  const rulerSelect = dock.querySelector<HTMLSelectElement>('#dock-ruler')!;
  const speedSelect = dock.querySelector<HTMLSelectElement>('#dock-speed')!;
  const voiceSelect = dock.querySelector<HTMLSelectElement>('#dock-voice')!;
  const statusEl = dock.querySelector<HTMLElement>('[data-dock-status]')!;
  const progressEl = dock.querySelector<HTMLElement>('[data-dock-progress]')!;
  const selectionPill = document.querySelector<HTMLButtonElement>('[data-selection-speak-pill]')!;

  // Sync ruler between dock & AccessibilitySettings dialog
  const dialogRulerSelect = document.querySelector<HTMLSelectElement>('#a11y-ruler');
  const ruler = createReadingRuler((mode) => {
    rulerSelect.value = mode;
    if (dialogRulerSelect) dialogRulerSelect.value = mode;
  });

  rulerSelect.addEventListener('change', () => {
    ruler.setMode(rulerSelect.value as RulerMode);
  });

  window.addEventListener('waraq:ruler-change', (event) => {
    const mode = (event as CustomEvent<RulerMode>).detail;
    ruler.setMode(mode);
  });

  let clickToRead = false;
  function setClickToRead(active: boolean) {
    clickToRead = active;
    clickModeBtn.setAttribute('aria-pressed', String(active));
    document.documentElement.toggleAttribute('data-click-to-read', active);
    if (active) statusEl.textContent = copy.clickToReadHint;
    else if (statusEl.textContent === copy.clickToReadHint) statusEl.textContent = '';
  }

  let playback: ReturnType<typeof createReadAloud> | undefined;
  let device: ReturnType<typeof deviceVoices> | undefined;

  if (speechSupported) {
    const speech = window.speechSynthesis;
    const languages = new Set(['en', 'ar', locale]);
    device = deviceVoices(speech, voiceSelect, languages);
    speedSelect.value = readSpeed();
    speedSelect.addEventListener('change', () => saveSpeed(speedSelect.value));

    playback = createReadAloud(speech, {
      blocks: () => pageReadingBlocks(main),
      voice: (lang) => {
        device!.refresh();
        return device!.match(lang);
      },
      rate: () => Number(speedSelect.value) || 1,
      render(state, notice, progress) {
        const playLabel = playBtn.querySelector('span');
        if (playLabel) {
          playLabel.textContent = copy[state === 'playing' ? 'pause' : state === 'paused' ? 'resume' : 'play'];
        }
        playBtn.setAttribute('data-state', state);
        stopBtn.disabled = state === 'idle';
        prevBtn.disabled = state === 'idle';
        nextBtn.disabled = state === 'idle';
        if (progress && progress.total > 0) {
          progressEl.textContent = `${progress.index + 1} / ${progress.total}`;
          progressEl.hidden = false;
        } else {
          progressEl.textContent = '';
          progressEl.hidden = true;
        }
        if (notice) statusEl.textContent = copy[notice];
        else if (state !== 'idle' && statusEl.textContent !== copy.clickToReadHint) statusEl.textContent = '';
      },
    });

    playBtn.addEventListener('click', () => {
      device?.refresh();
      playback?.toggle();
    });
    prevBtn.addEventListener('click', () => playback?.prev());
    nextBtn.addEventListener('click', () => playback?.next());
    stopBtn.addEventListener('click', () => playback?.stop());
    window.addEventListener('pagehide', () => playback?.stop());
  } else {
    playBtn.disabled = true;
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    stopBtn.disabled = true;
    clickModeBtn.disabled = true;
    statusEl.textContent = copy.unavailable;
  }

  clickModeBtn.addEventListener('click', () => {
    setClickToRead(!clickToRead);
  });

  function openDock(focusPlay = false) {
    dock.hidden = false;
    for (const btn of toggleDockButtons) btn.setAttribute('aria-expanded', 'true');
    if (focusPlay) playBtn.focus({ preventScroll: true });
  }

  function closeDock() {
    playback?.stop();
    setClickToRead(false);
    dock.hidden = true;
    for (const btn of toggleDockButtons) btn.setAttribute('aria-expanded', 'false');
  }

  for (const btn of toggleDockButtons) {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      if (dock.hidden) openDock(true);
      else closeDock();
    });
  }
  closeBtn.addEventListener('click', closeDock);

  // Click-to-Read interaction inside <main>
  main.addEventListener('click', (event) => {
    if (!clickToRead || !playback) return;
    const target = event.target as HTMLElement | null;
    if (!target || target.closest('a, button, input, select, textarea, summary, .reading-tools')) return;
    const hit = sentenceAtPoint(event.clientX, event.clientY, main);
    if (!hit) return;
    event.preventDefault();
    device?.refresh();
    openDock(false);
    playback.playUnits(hit.units, hit.index);
  });

  // Selection-to-Speak floating pill
  let selectionTimer = 0;
  function hidePill() {
    selectionPill.hidden = true;
  }

  function updateSelectionPill() {
    if (!speechSupported) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) {
      hidePill();
      return;
    }
    const units = selectionUnits(sel, main);
    if (!units.length) {
      hidePill();
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect.width && !rect.height) {
      hidePill();
      return;
    }
    const top = Math.max(12, rect.top - 48);
    const left = Math.max(12, Math.min(window.innerWidth - 180, rect.left + rect.width / 2 - 76));
    selectionPill.style.top = `${top}px`;
    selectionPill.style.left = `${left}px`;
    selectionPill.hidden = false;
  }

  document.addEventListener('selectionchange', () => {
    window.clearTimeout(selectionTimer);
    selectionTimer = window.setTimeout(updateSelectionPill, 140);
  });

  selectionPill.addEventListener('click', () => {
    if (!playback) return;
    const sel = window.getSelection();
    if (!sel) return;
    const units = selectionUnits(sel, main);
    if (!units.length) return;
    device?.refresh();
    openDock(false);
    playback.playUnits(units, 0);
    hidePill();
  });

  // Global keyboard shortcuts: Alt+R opens dock, Escape exits click-to-read / hides selection pill
  window.addEventListener('keydown', (event) => {
    if (event.altKey && event.key.toLowerCase() === 'r') {
      event.preventDefault();
      if (dock.hidden) openDock(true);
      else closeDock();
      return;
    }
    if (event.key === 'Escape') {
      hidePill();
      if (clickToRead) setClickToRead(false);
    }
  });

  // Support opening dock from AccessibilitySettings dialog button
  window.addEventListener('waraq:open-dock', () => openDock(true));
  // Support direct read-page trigger
  window.addEventListener('waraq:read-page', () => {
    openDock(true);
    if (playback && playback.getState() === 'idle') {
      const units = readingUnits(pageReadingBlocks(main));
      device?.refresh();
      playback.playUnits(units, 0);
    }
  });
}
