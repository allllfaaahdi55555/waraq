export interface HeroCoverItem {
  id: string;
  title: string;
  ddc?: string;
  imageUrl?: string;
  tone: 'sage' | 'blue' | 'amber';
  creator?: string;
  lang: 'en' | 'ar';
}

export function isDarkTheme(): boolean {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'dark') return true;
  if (explicit === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function isReducedMotion(): boolean {
  const root = document.documentElement;
  return (
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    root.hasAttribute('data-a11y-motion')
  );
}

export function watchEnvironment(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-a11y-motion', 'data-a11y-contrast'],
  });
  const media = window.matchMedia?.('(prefers-color-scheme: dark)');
  media?.addEventListener?.('change', onChange);
  return () => {
    observer.disconnect();
    media?.removeEventListener?.('change', onChange);
  };
}

const TONE_PALETTE = {
  sage: { bgLight: '#dde9d8', inkLight: '#244234', bgDark: '#232e27', inkDark: '#c6e2ce' },
  blue: { bgLight: '#e3edf1', inkLight: '#284958', bgDark: '#1f2b33', inkDark: '#b9d8e8' },
  amber: { bgLight: '#f4e8cd', inkLight: '#5a4116', bgDark: '#30291e', inkDark: '#ebd09e' },
} as const;

export function drawBookplateCanvas(item: HeroCoverItem, dark: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 684;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const pal = TONE_PALETTE[item.tone];
  const bg = dark ? pal.bgDark : pal.bgLight;
  const ink = dark ? pal.inkDark : pal.inkLight;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y += 6) {
    for (let x = 0; x < canvas.width; x += 6) {
      const n = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;
      ctx.fillStyle = dark ? `rgba(255,255,255,${n * 0.03})` : `rgba(0,0,0,${n * 0.025})`;
      ctx.fillRect(x, y, 6, 6);
    }
  }

  const spine = ctx.createLinearGradient(0, 0, 38, 0);
  spine.addColorStop(0, 'rgba(0,0,0,0.18)');
  spine.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spine;
  ctx.fillRect(0, 0, 38, canvas.height);

  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 12, canvas.height);

  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 26, canvas.width - 56, canvas.height - 52);
  ctx.globalAlpha = 0.14;
  ctx.strokeRect(42, 36, canvas.width - 76, canvas.height - 72);
  ctx.globalAlpha = 1;

  ctx.fillStyle = ink;
  ctx.font = '500 20px "IBM Plex Sans", sans-serif';
  ctx.fillText(item.ddc ? `DDC ${item.ddc}` : 'WARAQ', 62, 84);

  ctx.globalAlpha = 0.35;
  ctx.fillRect(62, 108, canvas.width - 116, 2);
  ctx.globalAlpha = 1;

  const isArabic = item.lang === 'ar';
  ctx.direction = isArabic ? 'rtl' : 'ltr';
  ctx.textAlign = isArabic ? 'right' : 'left';
  ctx.font = isArabic
    ? '700 42px "Amiri", "IBM Plex Sans Arabic", serif'
    : '500 38px "IBM Plex Serif", Georgia, serif';

  const startX = isArabic ? canvas.width - 62 : 62;
  const maxWidth = canvas.width - 124;
  const words = item.title.split(';')[0].split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  let y = 260;
  for (const l of lines.slice(0, 5)) {
    ctx.fillText(l, startX, y);
    y += 54;
  }

  if (item.creator) {
    ctx.globalAlpha = 0.72;
    ctx.font = '400 22px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(item.creator, startX, canvas.height - 76);
    ctx.globalAlpha = 1;
  }

  return canvas;
}
