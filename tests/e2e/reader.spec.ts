import { expect, test, type Page } from '@playwright/test';
import { go, openApp } from './helpers.ts';

/**
 * Textleser: ein Tab-Stopp für den ganzen Text, Pfeiltasten, Esc, Wortgruppen, Glossar im Sichtfeld
 * (Maus/Touch/Tastatur) und ausreichende Trefferflächen.
 */

const TEXT = '#/lernen/geres-a1-l01/text';
const words = (page: Page) => page.locator('[data-testid="reader-text"] button.word');

test.describe('Textleser', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page, TEXT);
    await expect(words(page).first()).toBeVisible();
  });

  test('der Lesetext hat genau einen Tab-Stopp; die Wörter bleiben für Screenreader bedienbare Schaltflächen', async ({ page }) => {
    expect(await words(page).count()).toBeGreaterThan(40);
    await expect(page.locator('[data-testid="reader-text"] button.word[tabindex="0"]')).toHaveCount(1);
    // Mit Tab erreicht man den Text einmal und verlässt ihn mit dem nächsten Tab wieder.
    await page.getByRole('checkbox', { name: /Deutsche Übersetzung/ }).focus();
    await page.keyboard.press('Tab'); // „Zur Wortliste springen“
    await page.keyboard.press('Tab'); // Text
    expect(await page.evaluate(() => document.activeElement?.classList.contains('word'))).toBe(true);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.classList.contains('word'))).toBe(false);
  });

  test('Pfeiltasten bewegen den Fokus, Enter schlägt nach, Esc schließt und gibt den Fokus zurück', async ({ page }) => {
    await words(page).first().focus();
    const label = async () => page.evaluate(() => document.activeElement?.textContent ?? '');
    const first = await label();
    await page.keyboard.press('ArrowRight');
    const second = await label();
    expect(second).not.toBe('');
    await page.keyboard.press('ArrowLeft');
    expect(await label()).toBe(first);
    await page.keyboard.press('End');
    const last = await label();
    await page.keyboard.press('Home');
    expect(await label()).toBe(first);
    expect(last).not.toBe(first);
    await page.keyboard.press('ArrowDown'); // nächster Absatz
    const nextBlock = await label();

    await page.keyboard.press('Enter');
    const glossary = page.getByRole('region', { name: 'Glossar' });
    await expect(glossary).toHaveAttribute('data-open', 'true');
    await expect(page.locator('button.word[aria-current="true"]').first()).toBeVisible();
    // Fokus bleibt beim Wort (nicht im Glossar gefangen)
    expect(await label()).toBe(nextBlock);

    await page.keyboard.press('Escape');
    // Auf schmalen Bildschirmen ist das geschlossene Glossar ausgeblendet (nicht mehr als Region auffindbar).
    await expect(page.locator('.glossary-panel')).toHaveAttribute('data-open', 'false');
    expect(await label()).toBe(nextBlock);
  });

  test('Wortgruppe: „me llamo“ wird als Ganzes nachgeschlagen und hervorgehoben', async ({ page }) => {
    await page.locator('[data-testid="reader-text"]').getByRole('button', { name: 'llamo', exact: true }).first().click();
    const glossary = page.getByRole('region', { name: 'Glossar' });
    await expect(glossary).toContainText('me llamo');
    await expect(glossary).toContainText('ich heiße');
    await expect(page.locator('button.word[aria-current="true"]')).toHaveCount(2); // „me“ + „llamo“
  });

  test('Glossar zum Wort hinzufügen: Fokus bleibt auf der Schaltfläche, Zustand wird erst nach dem Speichern angezeigt', async ({ page }) => {
    await page.getByRole('button', { name: 'soy', exact: true }).first().click();
    const glossary = page.getByRole('region', { name: 'Glossar' });
    const add = glossary.getByRole('button', { name: 'Zur Wiederholung hinzufügen' });
    await add.focus();
    await page.keyboard.press('Enter');
    const done = glossary.getByRole('button', { name: 'In der Wiederholung' });
    await expect(done).toHaveAttribute('aria-disabled', 'true');
    await expect(done).toBeFocused();
  });

  test('„Zur Wortliste springen“ führt zur Liste der Wörter (nicht ins leere Glossar)', async ({ page }) => {
    await page.getByRole('link', { name: /Zur Wortliste springen/ }).click();
    await expect(page.getByRole('heading', { name: 'Wörter in diesem Text' })).toBeFocused();
  });

  test('Trefferfläche der Wörter reicht über die Zeile hinaus (≥ 44 px Höhe)', async ({ page }) => {
    const w = words(page).first();
    await w.scrollIntoViewIfNeeded(); // elementFromPoint kennt nur Punkte im sichtbaren Bereich
    const box = await w.boundingBox();
    expect(box).not.toBeNull();
    const { x, y, height } = box as { x: number; y: number; height: number };
    // Ein Punkt 20 px über der Mitte liegt bei einer Wortschaltfläche < 40 px außerhalb – er muss trotzdem treffen.
    const hit = await page.evaluate(([px, py]) => document.elementFromPoint(px as number, py as number)?.closest('button.word')?.textContent ?? '', [x + 6, y + height / 2 - 20]);
    expect(hit).not.toBe('');
  });
});

const VIEWS: [string, number, number][] = [
  ['Smartphone 320 × 640', 320, 640],
  ['Smartphone 390 × 844', 390, 844],
  ['Tablet hochkant 768 × 1024', 768, 1024],
  ['Tablet 820 × 1180', 820, 1180],
  ['Desktop 1280 × 800', 1280, 800],
];

for (const [name, width, height] of VIEWS) {
  test(`Glossar liegt im Sichtfeld und verdeckt das gewählte Wort nicht – ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openApp(page, TEXT);
    // ein Wort weit unten im Text wählen: Das Glossar darf es nicht überdecken
    const all = words(page);
    const target = all.nth((await all.count()) - 3);
    await target.scrollIntoViewIfNeeded();
    await target.click();
    const glossary = page.getByRole('region', { name: 'Glossar' });
    await expect(glossary).toHaveAttribute('data-open', 'true');
    await expect(glossary).toBeInViewport();
    const g = (await glossary.boundingBox()) as { x: number; y: number; width: number; height: number };
    const w = (await page.locator('button.word[aria-current="true"]').first().boundingBox()) as { x: number; y: number; width: number; height: number };
    expect(w, 'ausgewähltes Wort sichtbar').not.toBeNull();
    const overlaps = w.y < g.y + g.height && w.y + w.height > g.y && w.x < g.x + g.width && w.x + w.width > g.x;
    expect(overlaps, `Wort (${Math.round(w.y)}–${Math.round(w.y + w.height)}) vom Glossar (${Math.round(g.y)}–${Math.round(g.y + g.height)}) verdeckt`).toBe(false);
    expect(w.y).toBeGreaterThanOrEqual(0);
    await go(page, TEXT);
  });
}
