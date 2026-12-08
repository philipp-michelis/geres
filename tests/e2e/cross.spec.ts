import { expect, test } from '@playwright/test';
import { course } from '../../src/content/index.ts';
import { answerFor, check, exerciseHash, go, openApp } from './helpers.ts';

/**
 * Engine-neutraler Kern-Durchlauf. Läuft in Chromium (npm run e2e) UND – wo die Browser verfügbar sind – in Firefox
 * und WebKit (npm run e2e:engines, CI-Job «e2e-engines»). Er benutzt nur Standard-APIs von Playwright und keinen
 * Chromium-spezifischen Persistenzkontext; geprüft wird derselbe Lernstand über ein Neuladen hinweg.
 */

test.describe('Kern-Durchlauf (alle Browser-Engines)', () => {
  test('Direktaufruf, Aufgabe, Vokabeln, Wiederholung, Neuladen', async ({ page, browserName }) => {
    // Direktaufruf unter /geres/ (kein 404, App startet)
    await page.goto('/geres/');
    await expect(page.getByRole('heading', { name: 'Lernen', level: 1 })).toBeVisible();
    await page.goto('/geres/#/vokabeln');
    await expect(page.getByRole('heading', { name: 'Vokabeln', level: 1 })).toBeVisible();

    // Aufgabe lösen
    await go(page, exerciseHash(1, 1));
    await page.getByLabel('Eine Lehrerin begrüßt zwei Teilnehmende im Sprachkurs und alle stellen sich vor.').check();
    await check(page);
    await expect(page.locator('.feedback-head').first()).toHaveText('Richtig.');

    // Zeichenleiste in einer Kurzantwort
    await go(page, exerciseHash(1, 5));
    const input = page.getByLabel(/Deine Antwort/);
    await input.fill('Me llamo ');
    await page.getByRole('button', { name: /ñ einfügen/ }).click();
    await expect(input).toHaveValue('Me llamo ñ');

    // Wörter der Lektion 1 in die Wiederholung, eine Karte üben
    await go(page, '#/vokabeln');
    await page.getByLabel('Lektion').selectOption('geres-a1-l01');
    await page.getByRole('button', { name: /Alle sichtbaren auswählen/ }).click();
    await page.getByRole('button', { name: /Auswahl zur Wiederholung hinzufügen/ }).click();
    await expect(page.getByText(/Gespeichert: \d+ Karten/)).toBeVisible();
    const words = course.vocab.filter((v) => v.lessonId === 'geres-a1-l01').length;
    await expect(page.getByTestId('due-count')).toHaveText(String(words * 2));
    await page.getByRole('button', { name: /Fällige Wiederholung starten/ }).click();
    const prompt = (await page.getByTestId('review-prompt').textContent()) ?? '';
    await page.getByLabel(/Deine Antwort/).fill(answerFor(prompt));
    await check(page);
    await page.getByRole('button', { name: /Gewusst/ }).click();
    await expect(page.getByTestId('review-progress')).toContainText('1 bewertet');

    // Neuladen: Lernstand, laufende Sitzung und Position bleiben erhalten (IndexedDB der jeweiligen Engine)
    await page.reload();
    await expect(page.locator('main h1').first()).toBeVisible();
    await go(page, '#/vokabeln');
    await expect(page.getByText(/Eine Wiederholung läuft/)).toBeVisible();
    await page.getByRole('link', { name: 'Fortsetzen' }).click();
    await expect(page.getByTestId('review-progress')).toContainText('1 bewertet');
    await go(page, exerciseHash(1, 1));
    await expect(page.getByText('Automatisch richtig')).toBeVisible();
    test.info().annotations.push({ type: 'engine', description: browserName });
  });

  test('Entwurf einer Schreibaufgabe überlebt Bereichswechsel und Neuladen', async ({ page }) => {
    await openApp(page, exerciseHash(1, 9));
    const area = page.getByLabel('Dein Text auf Spanisch');
    await area.fill('¡Hola! Me llamo Lukas. ¿Y tú?');
    await expect(page.getByTestId('draft-status')).toContainText('Gespeichert um', { timeout: 8000 });
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Texte' }).click();
    await expect(page.getByRole('heading', { name: 'Texte', level: 1 })).toBeVisible();
    await page.reload();
    await go(page, exerciseHash(1, 9));
    await expect(page.getByLabel('Dein Text auf Spanisch')).toHaveValue('¡Hola! Me llamo Lukas. ¿Y tú?');
  });

  test('Textleser: Wortgruppe nachschlagen, Esc schließt, Pfeiltasten bewegen den Fokus', async ({ page }) => {
    await openApp(page, '#/lernen/geres-a1-l01/text');
    const words = page.locator('[data-testid="reader-text"] button.word');
    await words.first().focus();
    const label = () => page.evaluate(() => document.activeElement?.textContent ?? '');
    const first = await label();
    await page.keyboard.press('ArrowRight');
    expect(await label()).not.toBe(first);
    await page.getByRole('button', { name: 'llamo', exact: true }).first().click();
    const glossary = page.getByRole('region', { name: 'Glossar' });
    await expect(glossary).toContainText('ich heiße');
    await page.keyboard.press('Escape');
    // Auf schmalen Bildschirmen ist das geschlossene Glossar ausgeblendet (nicht mehr als Region auffindbar).
    await expect(page.locator('.glossary-panel')).toHaveAttribute('data-open', 'false');
  });

  test('Export als Datei lässt sich laden und ist formatVersion 1', async ({ page }) => {
    await openApp(page, '#/mein-lernen/sicherung');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Sicherung exportieren|Export/ }).first().click(),
    ]);
    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const c of stream) chunks.push(c as Buffer);
    const json = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { formatVersion?: number };
    expect(json.formatVersion).toBe(1);
  });
});
