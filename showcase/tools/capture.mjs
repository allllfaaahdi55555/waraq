import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const url = process.argv[2] ?? 'http://127.0.0.1:4321/';
const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const dir = fileURLToPath(new URL('../assets/captures/', import.meta.url));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.race([
      Promise.allSettled([...document.images].filter((image) => image.getBoundingClientRect().top < 850)
        .map((image) => { image.loading = 'eager'; return image.decode(); })),
      new Promise((resolve) => setTimeout(resolve, 2600)),
    ]);
  });
}

async function plate(page, name) {
  await page.waitForSelector('#catalogue-query', { visible: true });
  await settle(page);
  await page.screenshot({ path: `${dir}${name}.png`, clip: {x: 0, y: 0, width: 1280, height: 860} });
}

async function catalogueGeometry(page) {
  return page.evaluate(() => {
    const box = ({x, y, width, height}) => ({x, y, width, height});
    const rect = (el) => box(el.getBoundingClientRect());
    const text = (el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return box(range.getBoundingClientRect());
    };
    const query = document.querySelector('#catalogue-query');
    const count = document.querySelector('#result-count');
    const cards = [...document.querySelectorAll('#catalogue-results .catalogue-card:not([hidden])')].map((card) => {
      const title = card.querySelector('h3 a');
      return {
        name: title.textContent.trim(), title: text(title), cover: rect(card.querySelector('.resource-cover')),
        metadata: [...card.querySelectorAll('.catalogue-entry-info p')].map((line) => text(line)),
      };
    });
    return { search: { ...rect(query), padding: parseFloat(getComputedStyle(query).paddingInlineStart) },
      count: text(count), headerEnd: count.getBoundingClientRect().top - 14, cards };
  });
}

try {
  await mkdir(dir, { recursive: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 });
  await page.emulateMediaFeatures([
    {name: 'prefers-color-scheme', value: 'light'}, {name: 'prefers-reduced-motion', value: 'reduce'},
  ]);
  await page.goto(url);
  await page.waitForSelector('#home-search', { visible: true });
  await page.locator('#home-search').fill('Earth');
  await Promise.all([page.waitForNavigation(), page.keyboard.press('Enter')]);
  await plate(page, 'catalogue-en');
  const geometry = await catalogueGeometry(page);
  const rtl = new URL('ar/catalogue/', url);
  rtl.search = new URL(page.url()).search;
  await page.goto(rtl.href);
  await plate(page, 'catalogue-ar');
  await writeFile(new URL('../assets/captures/geometry.js', import.meta.url),
    `window.catalogueGeometry = ${JSON.stringify(geometry)};\n`);
} finally {
  await browser.close();
}
