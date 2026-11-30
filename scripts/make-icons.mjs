// Erzeugt die PNG-Icons der PWA aus dem SVG-Entwurf (einmalig; Ergebnisse sind eingecheckt).
// Aufruf: node scripts/make-icons.mjs   (benötigt das vorinstallierte Chromium von Playwright)
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
const svg = readFileSync(join(root, 'icon.svg'), 'utf8');
// Maskable: vollflächig, Motiv in der sicheren Zone (≈ 80 %).
const maskable = svg
  .replace(/<rect[^>]*\/>/, '<rect width="512" height="512" fill="#1f3a68"/>')
  .replace('font-size="360"', 'font-size="280"')
  .replace('y="372"', 'y="340"')
  .replace('cx="396" cy="132" r="28"', 'cx="372" cy="170" r="22"');

const jobs = [
  { file: 'icon-192.png', size: 192, source: svg },
  { file: 'icon-512.png', size: 512, source: svg },
  { file: 'icon-maskable-512.png', size: 512, source: maskable },
];

const browser = await chromium.launch();
for (const job of jobs) {
  const page = await browser.newPage({ viewport: { width: job.size, height: job.size }, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;background:transparent">${job.source.replace('<svg ', `<svg width="${job.size}" height="${job.size}" `)}</body></html>`);
  const png = await page.screenshot({ omitBackground: true, type: 'png' });
  writeFileSync(join(root, job.file), png);
  await page.close();
  console.log('geschrieben:', job.file, png.length, 'Byte');
}
await browser.close();
