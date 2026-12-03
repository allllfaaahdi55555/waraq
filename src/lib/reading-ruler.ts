export type RulerMode = 'off' | 'band' | 'mask';

const STORAGE_KEY = 'waraq-accessibility';

function readSavedRuler(): RulerMode {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (raw.ruler === 'band' || raw.ruler === 'mask') return raw.ruler;
  } catch {
    /* Storage is optional. */
  }
  return 'off';
}

function saveRuler(mode: RulerMode) {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (mode === 'off') delete raw.ruler;
    else raw.ruler = mode;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
  } catch {
    /* Storage is optional. */
  }
}

export function createReadingRuler(onChange?: (mode: RulerMode) => void) {
  let mode: RulerMode = readSavedRuler();
  let y = Math.round(window.innerHeight * 0.42);
  let raf = 0;

  const layer = document.createElement('div');
  layer.className = 'reading-ruler-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.hidden = mode === 'off';
  layer.dataset.mode = mode;

  const topMask = document.createElement('div');
  topMask.className = 'reading-ruler-scrim reading-ruler-top';
  const band = document.createElement('div');
  band.className = 'reading-ruler-band';
  const bottomMask = document.createElement('div');
  bottomMask.className = 'reading-ruler-scrim reading-ruler-bottom';
  layer.append(topMask, band, bottomMask);
  document.body.append(layer);

  function paint() {
    raf = 0;
    const clamped = Math.max(24, Math.min(window.innerHeight - 24, y));
    layer.style.setProperty('--ruler-y', `${clamped}px`);
  }

  function schedulePaint() {
    if (!raf) raf = requestAnimationFrame(paint);
  }

  const onPointerMove = (event: PointerEvent) => {
    if (mode === 'off') return;
    y = event.clientY;
    schedulePaint();
  };

  const onTouchMove = (event: TouchEvent) => {
    if (mode === 'off' || !event.touches[0]) return;
    y = event.touches[0].clientY;
    schedulePaint();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (mode === 'off') return;
    if (event.key === 'Escape') {
      setMode('off');
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
    if (event.key === 'ArrowUp' && (event.altKey || document.activeElement === document.body)) {
      event.preventDefault();
      y = Math.max(24, y - 28);
      schedulePaint();
    } else if (event.key === 'ArrowDown' && (event.altKey || document.activeElement === document.body)) {
      event.preventDefault();
      y = Math.min(window.innerHeight - 24, y + 28);
      schedulePaint();
    }
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('keydown', onKeyDown);

  function setMode(next: RulerMode) {
    mode = next;
    layer.dataset.mode = mode;
    layer.hidden = mode === 'off';
    if (mode === 'off') document.documentElement.removeAttribute('data-a11y-ruler');
    else document.documentElement.setAttribute('data-a11y-ruler', mode);
    saveRuler(mode);
    schedulePaint();
    onChange?.(mode);
  }

  setMode(mode);

  return {
    getMode: () => mode,
    setMode,
    cycle() {
      const order: RulerMode[] = ['off', 'band', 'mask'];
      const next = order[(order.indexOf(mode) + 1) % order.length];
      setMode(next);
      return next;
    },
  };
}
