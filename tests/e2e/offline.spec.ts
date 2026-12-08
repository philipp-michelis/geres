import { expect, test } from '@playwright/test';
import { course } from '../../src/content/index.ts';
import { BASE, exerciseHash, go, openApp } from './helpers.ts';

/**
 * Offline-Betrieb des PRODUKTIONSBUILDS: erst online laden und die Offline-Bereitschaft abwarten,
 * dann ohne Netz neu starten.
 */
test('Offline-Neustart nach bestätigter Bereitschaft – alle vier Lektionen, Speichern, Direktaufruf', async ({ page, context }) => {
  await openApp(page);

  // Service Worker aktiv und Offline-Bereitschaft ausdrücklich bestätigt
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Offline bereit', { exact: true })).toBeVisible({ timeout: 20_000 });
  await go(page, '#/mein-lernen/einstellungen');
  await expect(page.getByTestId('offline-status')).toContainText('Offline bereit');

  // einmal online neu laden, damit die Seite vom Service Worker kontrolliert wird
  await page.reload();
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

  await context.setOffline(true);
  try {
    // Neustart ohne Netz
    await page.goto(BASE);
    await expect(page.getByRole('heading', { name: 'Lernen', level: 1 })).toBeVisible();
    await expect(page.getByText('Offline bereit', { exact: true })).toBeVisible(); // aus dem lokalen Speicher bestätigt

    // alle vier Lektionen sind ohne Netz les- und bearbeitbar
    for (let n = 1; n <= 4; n += 1) {
      await go(page, `#/lernen/geres-a1-l0${n}/text`);
      await expect(page.getByRole('heading', { name: new RegExp(`Lektion ${n}:`) })).toBeVisible();
      await expect(page.locator('[data-testid="reader-text"] .word').first()).toBeVisible();
      await go(page, exerciseHash(n, 1));
      await expect(page.locator('article.exercise')).toBeVisible();
    }

    // Aufgabe lösen und speichern, ohne Netz
    await go(page, exerciseHash(1, 3));
    await page.getByLabel('Lücke 1 von 3').fill('soy');
    await page.getByLabel('Lücke 2 von 3').fill('eres');
    await page.getByLabel('Lücke 3 von 3').fill('es');
    await page.getByRole('button', { name: 'Prüfen' }).click();
    await expect(page.locator('.feedback-head')).toHaveText('Richtig.');

    // direkter Aufruf und Neuladen einer tiefen Adresse unter /geres/ ohne Netz
    await page.goto(`${BASE}${exerciseHash(2, 4)}`);
    await expect(page.getByLabel('Lücke 1 von 2')).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Lücke 1 von 2')).toBeVisible();

    // der gespeicherte Stand ist nach dem Offline-Neustart vorhanden
    await go(page, '#/mein-lernen');
    await expect(page.getByTestId('overall-progress')).toContainText(`1 von ${course.exercises.length} Aufgaben bearbeitet`);
  } finally {
    await context.setOffline(false);
  }
});

test('Manifest, Symbole und Seiten liegen konsistent unter /geres/', async ({ page, request }) => {
  const manifestRes = await request.get(`${BASE}manifest.webmanifest`);
  expect(manifestRes.ok()).toBe(true);
  const manifest = await manifestRes.json();
  expect(manifest).toMatchObject({ start_url: '/geres/', scope: '/geres/', display: 'standalone', lang: 'de' });
  for (const icon of manifest.icons as { src: string }[]) {
    const res = await request.get(new URL(icon.src, `http://localhost:4173${BASE}manifest.webmanifest`).toString());
    expect(res.ok(), icon.src).toBe(true);
    expect(res.headers()['content-type']).toContain('image/png');
  }
  const sw = await request.get(`${BASE}sw.js`);
  expect(sw.ok()).toBe(true);

  // Alle Ressourcen der Startseite kommen unter /geres/ (keine absoluten Wurzelpfade)
  const urls: string[] = [];
  page.on('request', (r) => urls.push(new URL(r.url()).pathname));
  await openApp(page);
  expect(urls.filter((u) => !u.startsWith('/geres/'))).toEqual([]);

  // Direkter Aufruf einer tiefen Adresse und Neuladen
  await page.goto(`${BASE}${exerciseHash(3, 6)}`);
  await expect(page.getByLabel(/Deine Antwort/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(/Deine Antwort/)).toBeVisible();
  // Unbekannte Adresse: verständliche Seite, kein Absturz
  await page.goto(`${BASE}#/gibt-es-nicht`);
  await expect(page.getByRole('heading', { name: 'Seite nicht gefunden' })).toBeVisible();
});
