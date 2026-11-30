import { expect, type Locator, type Page } from '@playwright/test';
import { course } from '../../src/content/index.ts';

export const BASE = '/geres/';

/** Öffnet die App (Produktionsbuild unter /geres/) und wartet, bis die Seite bereit ist. */
export async function openApp(page: Page, hash = ''): Promise<void> {
  await page.goto(`${BASE}${hash}`);
  await expect(page.locator('main h1').first()).toBeVisible();
}

/** Navigiert innerhalb der App per Hash (wie ein Klick auf einen Link). */
export async function go(page: Page, hash: string): Promise<void> {
  await page.evaluate((h) => {
    window.location.hash = h;
  }, hash);
  await expect(page.locator('main h1').first()).toBeVisible();
}

export const exerciseHash = (lessonNo: number, n: number): string =>
  `#/lernen/geres-a1-l0${lessonNo}/aufgaben/geres-ex-a1-l0${lessonNo}-${String(n).padStart(3, '0')}`;

export function feedbackHead(page: Page): Locator {
  return page.locator('.feedback-head').first();
}

export async function check(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Prüfen' }).click();
}

/** Lösung einer Vokabelkarte aus dem Kurs (nur für Tests): Prompt → richtige Antwort. */
export function answerFor(prompt: string): string {
  const byDe = course.vocab.find((v) => v.de === prompt);
  if (byDe) return byDe.acceptEs[0] ?? byDe.es;
  const byEs = course.vocab.find((v) => v.es === prompt);
  if (byEs) return byEs.acceptDe[0] ?? byEs.de;
  throw new Error(`Keine Vokabel zum Prompt «${prompt}»`);
}

export async function noHorizontalOverflow(page: Page, where = ''): Promise<void> {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `horizontaler Überlauf${where ? ` auf ${where}` : ''}: scrollWidth ${scroll} > clientWidth ${client}`).toBeLessThanOrEqual(client);
}
