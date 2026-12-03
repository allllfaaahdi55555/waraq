import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = (file) => fileURLToPath(new URL(`out/${file}`, root));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });

try {
  await mkdir(out(''), { recursive: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto(new URL('index.html', root).href);
  await page.evaluate(() => document.fonts.ready);
  for (const [file, time] of [['01-identity.png', 2.1], ['02-catalogue.png', 8.3]]) {
    await page.evaluate((seconds) => {
      const timeline = window.__timelines.waraq;
      timeline.seek(seconds, false);
      for (const clip of document.querySelectorAll('.clip:not(audio)')) {
        const start = Number(clip.dataset.start);
        clip.style.display = seconds >= start && seconds < start + Number(clip.dataset.duration) ? '' : 'none';
      }
    }, time);
    await page.screenshot({ path: out(file) });
  }
  await page.goto(new URL('bilingual-frame.html', root).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out('03-bilingual.png') });
} finally {
  await browser.close();
}
