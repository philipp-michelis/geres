import { expect, test } from '@playwright/test';
import { exerciseHash, go, noHorizontalOverflow, openApp } from './helpers.ts';

// Projekt „mobile“: Pixel 7 (schmaler Viewport, Touch). Prüft die Lernreise auf dem Smartphone.
test.describe('Smartphone', () => {
  test('kein horizontales Scrollen auf allen Hauptseiten', async ({ page }) => {
    const pages = [
      '', '#/lernen/geres-a1-l01', '#/lernen/geres-a1-l03/text', '#/lernen/geres-a1-l02/woerter', exerciseHash(2, 8), exerciseHash(1, 9),
      '#/texte', '#/vokabeln', '#/grammatik', '#/grammatik/geres-grammar-zahlen-uhrzeit', '#/mein-lernen', '#/mein-lernen/sicherung', '#/mein-lernen/einstellungen',
    ];
    await openApp(page);
    for (const hash of pages) {
      await go(page, hash || '#/lernen');
      await noHorizontalOverflow(page, hash || '#/lernen');
    }
  });

  test('untere Navigation ist erreichbar und groß genug', async ({ page }) => {
    await openApp(page);
    const nav = page.getByRole('navigation', { name: 'Hauptnavigation' });
    const box = await nav.boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport && box.y + box.height).toBeGreaterThan((viewport?.height ?? 0) - 2);
    for (const name of ['Lernen', 'Texte', 'Vokabeln', 'Grammatik', 'Mein Lernen']) {
      const link = nav.getByRole('link', { name, exact: true });
      const b = await link.boundingBox();
      expect(b?.height ?? 0, `Touch-Ziel ${name}`).toBeGreaterThanOrEqual(44);
    }
    await nav.getByRole('link', { name: 'Vokabeln' }).tap();
    await expect(page.getByRole('heading', { name: 'Vokabeln', level: 1 })).toBeVisible();
  });

  test('Satzordnung per Tippen, Zeichenleiste per Touch, Glossar per Tippen', async ({ page }) => {
    await openApp(page, exerciseHash(2, 8));
    const pool = page.getByRole('group', { name: /Wörter – wähle sie/ });
    for (const word of ['La', 'cocina', 'está', 'al', 'lado', 'de', 'la', 'habitación.']) {
      await pool.getByRole('button', { name: word, exact: true }).tap();
    }
    await page.getByRole('button', { name: 'Prüfen' }).tap();
    await expect(page.locator('.feedback-head')).toHaveText('Richtig.');

    await go(page, exerciseHash(1, 5));
    const input = page.getByLabel(/Deine Antwort/);
    await input.tap();
    await input.fill('Me llamo ');
    await page.getByRole('button', { name: /ñ einfügen/ }).tap();
    await expect(input).toHaveValue('Me llamo ñ');

    await go(page, '#/lernen/geres-a1-l01/text');
    await page.getByRole('button', { name: 'llamo', exact: true }).first().tap();
    await expect(page.getByRole('region', { name: 'Glossar' })).toContainText('me llamo');
  });

  test('Schreibentwurf wird auf dem Smartphone gespeichert und überlebt den Bereichswechsel', async ({ page }) => {
    await openApp(page, exerciseHash(1, 9));
    const area = page.getByLabel('Dein Text auf Spanisch');
    await area.tap();
    await area.fill('Hola, me llamo Lukas.');
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Texte' }).tap();
    await expect(page.getByRole('heading', { name: 'Texte', level: 1 })).toBeVisible();
    await go(page, exerciseHash(1, 9));
    await expect(page.getByLabel('Dein Text auf Spanisch')).toHaveValue('Hola, me llamo Lukas.');
    await expect(page.getByTestId('draft-status')).toContainText('Gespeichert um');
  });
});
