import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { exerciseHash, go } from './helpers.ts';

/**
 * Update-Szenario mit zwei echten Produktionsbuilds unter /geres/:
 * Eine neue Version wird erst auf ausdrücklichen Klick aktiv, und eine gerade getippte, noch nicht
 * gespeicherte Eingabe geht dabei nicht verloren.
 */
const PORT = 4180;
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json', '.json': 'application/json',
};

let tmp: string;
let server: Server;
let root = '';

test.beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'geres-update-'));
  for (const mark of ['a', 'b']) {
    execFileSync('npx', ['vite', 'build', '--outDir', join(tmp, mark), '--emptyOutDir'], {
      env: { ...process.env, GERES_BUILD_MARK: `build-${mark}` },
      stdio: 'ignore',
    });
  }
  root = join(tmp, 'a');
  server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (!path.startsWith('/geres/')) {
      res.statusCode = 404;
      res.end('nicht gefunden');
      return;
    }
    const rel = path.slice('/geres/'.length) || 'index.html';
    const file = join(root, rel);
    if (!existsSync(file) || statSync(file).isDirectory()) {
      res.statusCode = 404;
      res.end('nicht gefunden');
      return;
    }
    res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.end(readFileSync(file));
  });
  await new Promise<void>((resolve) => server.listen(PORT, resolve));
});

test.afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  rmSync(tmp, { recursive: true, force: true });
});

test('neue Version wartet auf Bestätigung; eine laufende Texteingabe geht beim Aktualisieren nicht verloren', async ({ page }) => {
  test.setTimeout(120_000);
  const url = (hash = '') => `http://localhost:${PORT}/geres/${hash}`;

  // Version A laden, Offline-Bereitschaft abwarten
  await page.goto(url());
  await expect(page.getByText('Offline bereit', { exact: true })).toBeVisible({ timeout: 20_000 });
  await go(page, '#/mein-lernen/einstellungen');
  await expect(page.getByTestId('version-info')).toContainText('Build build-a');

  // Entwurf schreiben; bestätigt gespeichert
  await go(page, exerciseHash(1, 9));
  const area = page.getByLabel('Dein Text auf Spanisch');
  await area.fill('Hola, me llamo Lukas.');
  await expect(page.getByTestId('draft-status')).toContainText('Gespeichert um', { timeout: 5000 });

  // Version B wird bereitgestellt; der Browser prüft auf Updates
  root = join(tmp, 'b');
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg?.update();
  });
  await expect(page.getByTestId('update-banner')).toBeVisible({ timeout: 20_000 });

  // Ohne Klick bleibt Version A aktiv; die Eingabe ist unberührt (kein ungefragtes Neuladen)
  await expect(area).toHaveValue('Hola, me llamo Lukas.');
  await expect(page.getByLabel('Dein Text auf Spanisch')).toBeVisible();

  // Weiter tippen – NOCH NICHT gespeichert (Verzögerung) – und sofort aktualisieren
  await area.fill('Hola, me llamo Lukas. Soy de Alemania. ¿Y tú?');
  await page.getByRole('button', { name: 'Jetzt aktualisieren' }).click();

  // Nach dem Neuladen läuft Version B, und der Text ist vollständig erhalten
  await page.waitForFunction(() => document.querySelector('main') !== null && !document.querySelector('[data-testid="update-banner"]'), undefined, { timeout: 20_000 });
  await expect.poll(async () => {
    await go(page, '#/mein-lernen/einstellungen');
    return page.getByTestId('version-info').textContent();
  }, { timeout: 30_000 }).toContain('Build build-b');
  await go(page, exerciseHash(1, 9));
  await expect(page.getByLabel('Dein Text auf Spanisch')).toHaveValue('Hola, me llamo Lukas. Soy de Alemania. ¿Y tú?');
});
