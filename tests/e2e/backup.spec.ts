import { expect, test, type Browser, type Page } from '@playwright/test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { course } from '../../src/content/index.ts';
import { exerciseHash, go, openApp } from './helpers.ts';

const DRAFT = '¡Hola! Me llamo Lukas. Soy de Alemania. ¿Y vosotros?';
let dir: string;
test.beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'geres-sicherung-'));
});
test.afterAll(() => rmSync(dir, { recursive: true, force: true }));

async function seed(page: Page): Promise<void> {
  await openApp(page, exerciseHash(1, 9));
  await page.getByLabel('Dein Text auf Spanisch').fill(DRAFT);
  await expect(page.getByTestId('draft-status')).toContainText('Gespeichert um', { timeout: 5000 });
  await go(page, exerciseHash(1, 3));
  await page.getByLabel('Lücke 1 von 3').fill('soy');
  await page.getByLabel('Lücke 2 von 3').fill('eres');
  await page.getByLabel('Lücke 3 von 3').fill('es');
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await expect(page.locator('.feedback-head')).toHaveText('Richtig.');
}

async function freshPage(browser: Browser): Promise<Page> {
  const ctx = await browser.newContext();
  return ctx.newPage();
}

async function exportFile(page: Page, name: string): Promise<string> {
  await go(page, '#/mein-lernen/sicherung');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Sicherung exportieren' }).click()]);
  const path = join(dir, name);
  await download.saveAs(path);
  return path;
}

async function chooseFile(page: Page, path: string | { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
  await go(page, '#/mein-lernen/sicherung');
  await page.getByLabel(/Sicherungsdatei wählen/).setInputFiles(path);
}

async function ownTexts(page: Page): Promise<string> {
  await go(page, '#/mein-lernen/eigene-texte');
  return (await page.locator('main').innerText()) ?? '';
}

test('Export lässt sich in einen leeren Lernstand importieren – mit Vorschau und Bestätigung', async ({ browser }) => {
  const a = await freshPage(browser);
  await seed(a);
  const file = await exportFile(a, 'export-1.json');
  const json = JSON.parse(readFileSync(file, 'utf8'));
  expect(json).toMatchObject({ format: 'geres-export', formatVersion: 1 });
  expect(json.data.drafts[0].text).toBe(DRAFT);
  expect(json.data.exercises.length).toBeGreaterThanOrEqual(2);
  await expect(a.getByTestId('export-msg')).toContainText('erzeugt und zum Download angeboten');

  const b = await freshPage(browser);
  await openApp(b);
  expect(await ownTexts(b)).toContain('Noch kein Entwurf gespeichert');
  await chooseFile(b, file);
  await expect(b.getByTestId('import-plan')).toBeVisible();
  await expect(b.getByTestId('import-preview')).toContainText('1 gespeicherte eigene Texte');
  await expect(b.getByText('Das wird ersetzt')).toBeVisible();
  // ohne bewusste Bestätigung kein Ersetzen
  const replace = b.getByRole('button', { name: 'Jetzt ersetzen' });
  await expect(replace).toBeDisabled();
  await b.getByLabel(/Ich habe verstanden/).check();
  await replace.click();
  await expect(b.getByTestId('import-result')).toContainText('Der Lernstand wurde ersetzt');
  expect(await ownTexts(b)).toContain(DRAFT);
  // vorher gesicherter (leerer) Stand liegt als Snapshot vor
  await go(b, '#/mein-lernen/sicherung');
  await expect(b.locator('.snapshots li')).toHaveCount(1);
});

test('beschädigte, fremde und nicht unterstützte Dateien werden abgewiesen, ohne Daten zu verändern', async ({ browser }) => {
  const page = await freshPage(browser);
  await seed(page);
  const good = JSON.parse(readFileSync(await exportFile(page, 'export-2.json'), 'utf8'));

  const bad: { name: string; buffer: Buffer; expect: RegExp }[] = [
    { name: 'kaputt.json', buffer: Buffer.from(JSON.stringify(good).slice(0, 200)), expect: /kein gültiges JSON/ },
    { name: 'fremd.json', buffer: Buffer.from('{"hallo":"welt"}'), expect: /keine geres-Sicherung/ },
    { name: 'zukunft.json', buffer: Buffer.from(JSON.stringify({ ...good, formatVersion: 2 })), expect: /Format 2/ },
    { name: 'werte.json', buffer: Buffer.from(JSON.stringify({ ...good, data: { ...good.data, settings: { ...good.data.settings, sessionSize: 9999 } } })), expect: /ungültige Daten/ },
    {
      name: 'doppelt.json',
      buffer: Buffer.from(JSON.stringify({ ...good, data: { ...good.data, exercises: [...good.data.exercises, good.data.exercises[0]] } })),
      expect: /widersprüchlich/,
    },
  ];
  for (const f of bad) {
    await chooseFile(page, { name: f.name, mimeType: 'application/json', buffer: f.buffer });
    await expect(page.getByTestId('import-error'), f.name).toContainText(f.expect);
    await expect(page.getByTestId('import-error')).toContainText('nichts verändert');
    await expect(page.getByTestId('import-plan')).toHaveCount(0);
  }
  // Lernstand unverändert, kein Snapshot angelegt
  expect(await ownTexts(page)).toContain(DRAFT);
  await go(page, '#/mein-lernen/sicherung');
  await expect(page.getByText('Noch keine Sicherungen.')).toBeVisible();
});

test('unbekannte Inhalts-IDs werden ausgewiesen, bleiben erhalten und zählen nicht', async ({ browser }) => {
  const a = await freshPage(browser);
  await seed(a);
  const good = JSON.parse(readFileSync(await exportFile(a, 'export-3.json'), 'utf8'));
  const unknown = { exerciseId: 'geres-ex-a2-l09-001', revision: 1, worked: true, attempts: [], updatedAt: 1_700_000_000_000 };
  good.data.exercises.push(unknown);
  const withUnknown = join(dir, 'mit-unbekannt.json');
  writeFileSync(withUnknown, JSON.stringify(good));

  const b = await freshPage(browser);
  await openApp(b);
  await chooseFile(b, withUnknown);
  await expect(b.getByTestId('import-preview')).toContainText('Nicht zuordenbar: 1 Einträge');
  await b.getByLabel(/Ich habe verstanden/).check();
  await b.getByRole('button', { name: 'Jetzt ersetzen' }).click();
  await expect(b.getByTestId('import-result')).toContainText('ersetzt');

  await go(b, '#/mein-lernen');
  await expect(b.getByTestId('unmapped-note')).toContainText('1 gespeicherte Einträge');
  // zählt nicht: Überblick zählt nur Aufgaben des aktuellen Kurses
  await expect(b.getByTestId('overall-progress')).toContainText(`2 von ${course.exercises.length} Aufgaben bearbeitet`);

  // bleibt für den nächsten Export erhalten
  const again = JSON.parse(readFileSync(await exportFile(b, 'export-4.json'), 'utf8'));
  expect(again.data.exercises.map((e: { exerciseId: string }) => e.exerciseId)).toContain('geres-ex-a2-l09-001');
});

test('Wiederherstellung aus der Sicherung im Browser stellt den vorherigen Stand wieder her', async ({ browser }) => {
  const a = await freshPage(browser);
  await seed(a);
  const file = await exportFile(a, 'export-5.json');
  // zweiter Lernstand mit anderem Entwurf
  const b = await freshPage(browser);
  await openApp(b, exerciseHash(1, 9));
  await b.getByLabel('Dein Text auf Spanisch').fill('Anderer Text');
  await expect(b.getByTestId('draft-status')).toContainText('Gespeichert um', { timeout: 5000 });
  await chooseFile(b, file);
  await b.getByLabel(/Ich habe verstanden/).check();
  await b.getByRole('button', { name: 'Jetzt ersetzen' }).click();
  await expect(b.getByTestId('import-result')).toContainText('ersetzt');
  expect(await ownTexts(b)).toContain(DRAFT);

  await go(b, '#/mein-lernen/sicherung');
  await b.getByRole('button', { name: /Wiederherstellen/ }).first().click();
  const confirm = b.getByRole('button', { name: 'Jetzt wiederherstellen' });
  await expect(confirm).toBeDisabled();
  await b.getByLabel(/Mein aktueller Lernstand wird durch diese Sicherung ersetzt/).check();
  await confirm.click();
  await expect(b.getByTestId('import-result')).toContainText('wiederhergestellt');
  expect(await ownTexts(b)).toContain('Anderer Text');
});
