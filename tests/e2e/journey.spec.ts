import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { answerFor, check, exerciseHash, feedbackHead, go, openApp } from './helpers.ts';

/**
 * Vollständige Lernreise im Browser (Produktionsbuild) inklusive echtem Browser-Neustart:
 * Das Profil liegt in einem Verzeichnis; Kontext schließen und neu öffnen entspricht einem Neustart.
 */
test.describe.serial('Lernreise mit Browser-Neustart', () => {
  const profile = mkdtempSync(join(tmpdir(), 'geres-profil-'));
  test.afterAll(() => rmSync(profile, { recursive: true, force: true }));

  async function launch(): Promise<{ ctx: BrowserContext; page: Page }> {
    const ctx = await chromium.launchPersistentContext(profile, { viewport: { width: 1100, height: 850 }, locale: 'de-DE' });
    const page = ctx.pages()[0] ?? (await ctx.newPage());
    return { ctx, page };
  }

  test('1: Lektion lesen, Glossar nutzen, Aufgaben aller Typen bearbeiten', async () => {
    const { ctx, page } = await launch();
    await openApp(page);
    await expect(page.getByRole('heading', { name: 'Lernen', level: 1 })).toBeVisible();
    // Der Kurs wird ehrlich als Einstiegsmodul beschrieben.
    await expect(page.getByText('kein vollständiger A1-Kurs')).toBeVisible();

    await page.getByRole('link', { name: 'Mit Lektion 1 beginnen' }).click();
    await expect(page.getByRole('heading', { name: /Lektion 1: Ankommen und sich vorstellen/ })).toBeVisible();

    // Text + Glossar
    await page.getByRole('navigation', { name: 'Abschnitte dieser Lektion' }).getByRole('link', { name: 'Text' }).click();
    await page.getByRole('button', { name: 'soy', exact: true }).first().click();
    const glossary = page.getByRole('region', { name: 'Glossar' });
    await expect(glossary).toContainText('ser');
    await expect(glossary).toContainText('sein');
    await glossary.getByRole('button', { name: 'Zur Wiederholung hinzufügen' }).click();
    await expect(glossary.getByRole('button', { name: 'In der Wiederholung' })).toHaveAttribute('aria-disabled', 'true');
    // Spätere Lektionen tauchen im Glossar dieses Textes nicht auf.
    await expect(page.getByRole('heading', { name: 'Wörter in diesem Text' })).toBeVisible();
    await expect(page.locator('.word-list')).not.toContainText('y media');

    // Auswahl
    await go(page, exerciseHash(1, 1));
    await page.getByLabel('Eine Lehrerin begrüßt zwei Teilnehmende im Sprachkurs und alle stellen sich vor.').check();
    await check(page);
    await expect(feedbackHead(page)).toHaveText('Richtig.');
    await expect(page.getByText('Automatisch richtig')).toBeVisible();

    // Lücken: falsch, dann richtig
    await go(page, exerciseHash(1, 3));
    await page.getByLabel('Lücke 1 von 3').fill('soy');
    await page.getByLabel('Lücke 2 von 3').fill('es');
    await page.getByLabel('Lücke 3 von 3').fill('es');
    await check(page);
    await expect(feedbackHead(page)).toHaveText('Noch nicht richtig.');
    await page.getByLabel('Lücke 2 von 3').fill('eres');
    await check(page);
    await expect(feedbackHead(page)).toHaveText('Richtig.');

    // Kurzantwort: Satzzeichen sind Lernziel → Schreibhinweis statt „falsch“
    await go(page, exerciseHash(1, 6));
    await page.getByLabel(/Deine Antwort/).fill('Cómo te llamas');
    await check(page);
    await expect(feedbackHead(page)).toContainText('Schreibweise');
    await expect(page.locator('.feedback')).toContainText('¿');
    await page.getByLabel(/Deine Antwort/).fill('¿Cómo te llamas?');
    await check(page);
    await expect(feedbackHead(page)).toHaveText('Richtig.');

    // Akzent mit Bedeutungsunterschied: está/esta ist ein anderes Wort, kein Tippfehler
    await go(page, exerciseHash(2, 4));
    await page.getByLabel('Lücke 1 von 2').fill('hay');
    await page.getByLabel('Lücke 2 von 2').fill('esta');
    await check(page);
    await expect(page.locator('.feedback')).toContainText('anderes Wort');
    await page.getByLabel('Lücke 2 von 2').fill('está');
    await check(page);
    await expect(feedbackHead(page)).toHaveText('Richtig.');

    // Satzordnung per Tastatur: Tab zur Kachel, Enter wählt sie
    await go(page, exerciseHash(2, 8));
    const pool = page.getByRole('group', { name: /Wörter – wähle sie/ });
    for (const word of ['La', 'cocina', 'está', 'al', 'lado', 'de', 'la', 'habitación.']) {
      const tile = pool.getByRole('button', { name: word, exact: true });
      await tile.focus();
      await page.keyboard.press('Enter');
    }
    await check(page);
    await expect(feedbackHead(page)).toHaveText('Richtig.');

    // Lösung zeigen zählt als Hilfe
    await go(page, exerciseHash(3, 5));
    await page.getByRole('button', { name: 'Lösung anzeigen' }).click();
    await expect(page.getByText('Musterlösung')).toBeVisible();
    await page.getByLabel(/Deine Antwort/).fill('Hoy no trabajo');
    await check(page);
    await expect(feedbackHead(page)).toHaveText('Richtig.');
    await expect(page.getByText('Mit Hilfe gelöst')).toBeVisible();
    await expect(page.getByText('Automatisch richtig')).toHaveCount(0);

    await ctx.close();
  });

  test('2: eigenen Text schreiben, Bereich wechseln, Wörter üben', async () => {
    const { ctx, page } = await launch();
    await openApp(page, exerciseHash(1, 9));

    const area = page.getByLabel('Dein Text auf Spanisch');
    await area.fill('¡Hola! Me llamo Lukas. Soy de Alemania. ');
    // Zeichenleiste fügt am Cursor ein
    await page.getByRole('button', { name: /ñ einfügen/ }).click();
    await expect(area).toHaveValue('¡Hola! Me llamo Lukas. Soy de Alemania. ñ');
    await area.fill('¡Hola! Me llamo Lukas. Soy de Alemania. ¿Y vosotros?');
    // „gespeichert“ erscheint erst nach erfolgreichem Schreiben
    await expect(page.getByTestId('draft-status')).toContainText('Gespeichert um', { timeout: 5000 });

    // Bereichswechsel direkt nach dem Tippen (vor Ablauf der Verzögerung) verliert nichts
    await area.fill('¡Hola! Me llamo Lukas. Soy de Alemania. ¿Y vosotros? ¿De dónde sois?');
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Grammatik' }).click();
    await expect(page.getByRole('heading', { name: 'Grammatik', level: 1 })).toBeVisible();
    await go(page, exerciseHash(1, 9));
    await expect(page.getByLabel('Dein Text auf Spanisch')).toHaveValue('¡Hola! Me llamo Lukas. Soy de Alemania. ¿Y vosotros? ¿De dónde sois?');

    // Selbsteinschätzung wird als solche gespeichert; keine automatische Note
    await page.getByLabel(/Meinen Namen genannt|meinen Namen genannt/).check();
    await page.getByLabel('Teilweise gelungen').check();
    await page.getByRole('button', { name: 'Selbsteinschätzung speichern' }).click();
    await expect(page.getByText(/Gespeichert am .* Teilweise gelungen/)).toBeVisible();

    // Grammatik: gleicher Lernstand wie in der Lektion
    await go(page, '#/grammatik/geres-grammar-ser');
    await page.getByText('Pronomen und ser').first().waitFor();
    const ex3 = page.locator('details.exercise-details', { hasText: 'ser: Singular' });
    await expect(ex3.locator('.chip-ok').first()).toContainText('Automatisch richtig'); // in Schritt 1 gelöst

    // Vokabeln: Lektion 1 auswählen, hinzufügen, aktiv üben
    await go(page, '#/vokabeln');
    await page.getByLabel('Lektion').selectOption('geres-a1-l01');
    await page.getByRole('button', { name: /Alle sichtbaren auswählen/ }).click();
    await page.getByRole('button', { name: /Auswahl zur Wiederholung hinzufügen/ }).click();
    await expect(page.getByText(/Gespeichert: \d+ Karten .* zur Wiederholung hinzugefügt|schon in der Wiederholung/)).toBeVisible();
    // dasselbe Wort wurde im Text schon hinzugefügt – kein Duplikat: 28 Wörter → 56 Karten
    await expect(page.getByTestId('due-count')).toHaveText('56');

    await page.getByRole('button', { name: /Fällige Wiederholung starten/ }).click();
    await expect(page).toHaveURL(/#\/vokabeln\/ueben$/);
    // erste Karte tippen und bewerten
    const prompt = (await page.getByTestId('review-prompt').textContent()) ?? '';
    await page.getByLabel(/Deine Antwort/).fill(answerFor(prompt));
    await check(page);
    await page.getByRole('button', { name: /Gewusst/ }).click();
    // zweite Karte: „Weiß ich nicht“ → nur „Erneut“ möglich
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
    await expect(page.getByRole('button', { name: /Gewusst/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Erneut/ })).toBeVisible();
    await page.getByRole('button', { name: /Erneut/ }).click();
    await expect(page.getByTestId('review-progress')).toContainText('2 bewertet');
    // Sitzung bewusst offen lassen → nach dem Neustart fortsetzbar
    await ctx.close();
  });

  test('3: nach Neustart ist alles wieder da und es geht an der Stelle weiter', async () => {
    const { ctx, page } = await launch();
    await openApp(page, '#/vokabeln');
    // laufende Wiederholung nachvollziehbar
    await expect(page.getByText(/Eine Wiederholung läuft/)).toBeVisible();
    await page.getByRole('link', { name: 'Fortsetzen' }).click();
    await expect(page.getByTestId('review-progress')).toContainText('2 bewertet');
    // Standard-Sitzungsgröße 15 + die mit „Erneut“ bewertete Karte, die in derselben Sitzung wiederkommt = 16
    await expect(page.getByTestId('review-progress')).toContainText('Karte 3 von 16');
    await page.getByRole('button', { name: 'Wiederholung beenden' }).click();
    await page.getByRole('button', { name: 'Ja, beenden' }).click();
    await expect(page.getByTestId('review-summary')).toContainText('Gewusst: 1 · Schwer: 0 · Erneut: 1');

    // Entwurf und Stand
    await go(page, '#/mein-lernen/eigene-texte');
    await expect(page.getByTestId('own-text')).toContainText('¿De dónde sois?');
    await go(page, '#/mein-lernen');
    await expect(page.getByTestId('overall-progress')).toContainText('bearbeitet');

    // Weiterlernen an der zuletzt bearbeiteten Stelle
    await go(page, '#/lernen');
    await expect(page.getByRole('heading', { name: 'Weiterlernen' })).toBeVisible();
    await page.getByRole('link', { name: 'An dieser Stelle fortsetzen' }).click();
    await expect(page.getByLabel('Dein Text auf Spanisch')).toHaveValue(/Soy de Alemania/);
    await ctx.close();
  });
});
