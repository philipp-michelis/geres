import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { exerciseHash, go, openApp } from './helpers.ts';

const PAGES: [string, string][] = [
  ['Kursübersicht', '#/lernen'],
  ['Lektion Ziele', '#/lernen/geres-a1-l01'],
  ['Lektion Text', '#/lernen/geres-a1-l02/text'],
  ['Lektion Wörter', '#/lernen/geres-a1-l03/woerter'],
  ['Aufgabenliste', '#/lernen/geres-a1-l01/aufgaben'],
  ['Auswahlaufgabe', exerciseHash(1, 1)],
  ['Lückenaufgabe', exerciseHash(2, 4)],
  ['Kurzantwort', exerciseHash(1, 6)],
  ['Satzordnung', exerciseHash(2, 8)],
  ['Schreibaufgabe', exerciseHash(3, 10)],
  ['Sprechaufgabe', exerciseHash(4, 10)],
  ['Texte', '#/texte'],
  ['Text lesen', '#/texte/geres-text-a1-l04'],
  ['Vokabeln', '#/vokabeln'],
  ['Grammatikübersicht', '#/grammatik'],
  ['Artikel Uhrzeit', '#/grammatik/geres-grammar-zahlen-uhrzeit'],
  ['Artikel ser/estar', '#/grammatik/geres-grammar-hay-estar-ser'],
  ['Mein Lernen', '#/mein-lernen'],
  ['Wiederholungen', '#/mein-lernen/wiederholungen'],
  ['Eigene Texte', '#/mein-lernen/eigene-texte'],
  ['Datensicherung', '#/mein-lernen/sicherung'],
  ['Einstellungen', '#/mein-lernen/einstellungen'],
];

test('automatische Barrierefreiheitsprüfung (axe, WCAG 2.1 A/AA) auf allen Hauptseiten', async ({ page }) => {
  await openApp(page);
  const problems: string[] = [];
  for (const [name, hash] of PAGES) {
    await go(page, hash);
    const results = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]['page'] }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    for (const v of results.violations) {
      problems.push(`${name} [${hash}]: ${v.id} (${v.impact}) – ${v.help} – ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
    }
  }
  expect(problems).toEqual([]);
});

test('Tastaturbedienung: Sprunglink, sichtbarer Fokus, Aufgabe ohne Maus lösen', async ({ page }) => {
  await openApp(page);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Zum Inhalt springen' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  // Hash bleibt unangetastet (Sprunglink verstellt den Router nicht)
  expect(new URL(page.url()).hash).toBe('');

  // Fokusindikator: der fokussierte Link hat einen sichtbaren Umriss
  await page.keyboard.press('Shift+Tab');
  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const s = getComputedStyle(el);
    return { width: parseFloat(s.outlineWidth), style: s.outlineStyle };
  });
  expect(outline.style).not.toBe('none');
  expect(outline.width).toBeGreaterThanOrEqual(2);

  // Auswahlaufgabe nur mit Tastatur
  await go(page, exerciseHash(1, 1));
  const first = page.getByRole('radio').first();
  await first.focus();
  await page.keyboard.press('Space');
  await expect(first).toBeChecked();
  await page.getByRole('button', { name: 'Prüfen' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.feedback-head')).toHaveText('Richtig.');

  // Lücken: Enter im Feld prüft
  await go(page, exerciseHash(1, 3));
  await page.getByLabel('Lücke 1 von 3').fill('soy');
  await page.keyboard.press('Tab');
  await page.keyboard.type('eres');
  await page.keyboard.press('Tab');
  await page.keyboard.type('es');
  await page.keyboard.press('Enter');
  await expect(page.locator('.feedback-head')).toHaveText('Richtig.');
});

test('Sprachkennzeichnung: spanische Passagen tragen lang="es", die Seite lang="de"', async ({ page }) => {
  await openApp(page, '#/lernen/geres-a1-l01/text');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('[data-testid="reader-text"]')).toHaveAttribute('lang', 'es');
  await go(page, exerciseHash(1, 2));
  await expect(page.locator('.option [lang="es"]').first()).toBeVisible();
  await go(page, exerciseHash(1, 5));
  await expect(page.getByLabel(/Deine Antwort/)).toHaveAttribute('lang', 'es');
});
