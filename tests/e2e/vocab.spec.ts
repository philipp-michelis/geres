import { expect, test, type Page } from '@playwright/test';
import { course } from '../../src/content/index.ts';
import { answerFor, check, go, openApp } from './helpers.ts';

/**
 * Vokabeltrainer: Richtung/Lektion, Phasen (neu/fällig), Suche, schwierige Karten, Ergebnis mit Fehlerliste,
 * Rückfrage vor dem Ersetzen einer laufenden Sitzung und die Zeichenleiste in der Wiederholung.
 */

const L1 = 'geres-a1-l01';
const l1Words = course.vocab.filter((v) => v.lessonId === L1).length;

async function addLessonWords(page: Page, lessonId: string): Promise<void> {
  await go(page, '#/vokabeln');
  await page.getByLabel('Lektion').selectOption(lessonId);
  await page.getByRole('button', { name: /Alle sichtbaren auswählen/ }).click();
  await page.getByRole('button', { name: /Auswahl zur Wiederholung hinzufügen/ }).click();
  await expect(page.getByText(/Gespeichert: \d+ Karten/)).toBeVisible();
}

test.describe('Vokabeltrainer', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page, '#/vokabeln');
  });

  test('Zähler und Startknopf folgen Lektion und Richtung; neu und fällig sind getrennt', async ({ page }) => {
    await expect(page.getByTestId('due-count')).toHaveText('0');
    await expect(page.getByRole('button', { name: /Fällige Wiederholung starten/ })).toBeDisabled();

    await addLessonWords(page, L1);
    await expect(page.getByTestId('due-count')).toHaveText(String(l1Words * 2));
    await expect(page.getByTestId('new-count')).toHaveText(String(l1Words * 2));
    await expect(page.getByTestId('overdue-count')).toHaveText('0');

    // Richtung wählen: nur diese Karten zählen, der Startknopf nennt dieselbe Zahl
    await page.getByLabel('Richtung beim Üben').selectOption('de-es');
    await expect(page.getByTestId('due-count')).toHaveText(String(l1Words));
    await expect(page.getByRole('button', { name: /Fällige Wiederholung starten/ })).toContainText(`von ${l1Words}`);

    // andere Lektion: nichts in der Wiederholung → 0 und ehrlicher Hinweis, Knopf gesperrt
    await page.getByLabel('Lektion').selectOption('geres-a1-l02');
    await expect(page.getByTestId('due-count')).toHaveText('0');
    await expect(page.getByRole('button', { name: /Fällige Wiederholung starten/ })).toBeDisabled();
    await expect(page.getByText(/noch keine Karten/)).toBeVisible();
  });

  test('Stand-Filter und Suche (mit/ohne Akzent, Formen) wirken auf die Liste', async ({ page }) => {
    await addLessonWords(page, L1);
    const rows = page.locator('tr[data-vocab-id]');

    await page.getByLabel('Lektion').selectOption('all');
    await page.getByLabel('Stand').selectOption('none');
    await expect(rows).toHaveCount(course.vocab.length - l1Words);
    await page.getByLabel('Stand').selectOption('new');
    await expect(rows).toHaveCount(l1Words);
    await page.getByLabel('Stand').selectOption('due');
    await expect(rows).toHaveCount(0);
    await expect(page.getByText(/Keine Treffer/)).toBeVisible();
    await page.getByLabel('Stand').selectOption('all');

    // Suche ohne Akzent und über eine Verbform („soy“ → ser)
    await page.getByLabel('Suchen').fill('soy');
    await expect(rows.first()).toContainText('ser');
    await page.getByLabel('Suchen').fill('habitacion');
    await expect(rows.first()).toContainText('la habitación');
    await page.getByLabel('Suchen').fill('habitaciones');
    await expect(rows.first()).toContainText('la habitación');
    await page.getByLabel('Suchen').fill('zzzz');
    await expect(rows).toHaveCount(0);
  });

  test('Sitzung: Fehler erscheinen im Ergebnis, „Fehler nochmal üben“ und schwierige Karten', async ({ page }) => {
    await addLessonWords(page, L1);
    await page.getByLabel('Richtung beim Üben').selectOption('es-de');
    await page.getByRole('button', { name: /Fällige Wiederholung starten/ }).click();
    await expect(page).toHaveURL(/#\/vokabeln\/ueben$/);

    // 1. Karte gewusst, 2. Karte nicht gewusst
    const p1 = (await page.getByTestId('review-prompt').textContent()) ?? '';
    await page.getByLabel(/Deine Antwort/).fill(answerFor(p1));
    await check(page);
    // die vorgeschlagene Bewertung ist fokussiert (Tastatur: Enter genügt)
    await expect(page.locator('[data-suggested="true"]')).toBeFocused();
    await page.getByRole('button', { name: /Gewusst/ }).click();
    await expect(page.getByTestId('review-progress')).toContainText('1 bewertet'); // erst dann steht die nächste Karte da

    const p2 = (await page.getByTestId('review-prompt').textContent()) ?? '';
    await page.getByLabel(/Deine Antwort/).fill('falsch');
    await check(page);
    // Antwort bleibt sichtbar und lesbar, ist aber schreibgeschützt (Fokus/Tastatur gehen nicht verloren)
    await expect(page.getByLabel(/Deine Antwort/)).toHaveAttribute('readonly', '');
    await page.getByRole('button', { name: /Erneut/ }).click();
    await expect(page.getByTestId('review-progress')).toContainText('2 bewertet');

    await page.getByRole('button', { name: 'Wiederholung beenden' }).click();
    await page.getByRole('button', { name: 'Ja, beenden' }).click();

    await expect(page.getByTestId('review-summary')).toContainText('Gewusst: 1 · Schwer: 0 · Erneut: 1');
    // genau vergleichen: ein Prompt kann Teil eines anderen sein (`y` in `yo`), reine Teilstring-Prüfung wäre zufallsabhängig
    const retryItem = (prompt: string) => page.getByTestId('retry-list').getByRole('listitem').filter({ hasText: new RegExp(`^${prompt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} →`) });
    await expect(retryItem(p2)).toHaveCount(1);
    await expect(retryItem(p1)).toHaveCount(0);

    // gezielt nachüben: eine Karte
    await page.getByRole('button', { name: /Fehler nochmal üben \(1\)/ }).click();
    await expect(page.getByTestId('review-progress')).toContainText('Karte 1 von 1');
    await expect(page.getByTestId('review-prompt')).toHaveText(p2);
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
    await page.getByRole('button', { name: /Erneut/ }).click();
    // die Karte kommt in derselben Sitzung nochmals
    await expect(page.getByTestId('review-progress')).toContainText('von 2');
    await page.getByRole('button', { name: 'Wiederholung beenden' }).click();
    await page.getByRole('button', { name: 'Ja, beenden' }).click();

    // schwierige Karten sind jetzt gezielt übbar
    await go(page, '#/vokabeln');
    const hard = page.getByRole('button', { name: /Schwierige Karten üben \((\d+)\)/ });
    await expect(hard).toBeEnabled();
    await page.getByLabel('Stand').selectOption('difficult');
    await expect(page.locator('tr[data-vocab-id]').first()).toBeVisible();
  });

  test('laufende Sitzung wird nur nach Rückfrage ersetzt', async ({ page }) => {
    await addLessonWords(page, L1);
    await page.getByRole('button', { name: /Fällige Wiederholung starten/ }).click();
    await expect(page).toHaveURL(/#\/vokabeln\/ueben$/);
    await go(page, '#/vokabeln');

    await page.getByRole('button', { name: /Fällige Wiederholung starten/ }).click();
    const dialog = page.getByRole('alertdialog', { name: /Laufende Wiederholung ersetzen/ });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/#\/vokabeln$/); // noch nichts ersetzt
    await dialog.getByRole('button', { name: 'Abbrechen' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText(/Eine Wiederholung läuft/)).toBeVisible();

    await page.getByRole('button', { name: /Fällige Wiederholung starten/ }).click();
    await page.getByRole('button', { name: /Laufende beenden und neu starten/ }).click();
    await expect(page).toHaveURL(/#\/vokabeln\/ueben$/);
  });

  test('Zeichenleiste in der Wiederholung fügt in das Antwortfeld ein (á é í ó ú ü ñ ¿ ¡)', async ({ page }) => {
    await addLessonWords(page, L1);
    await page.getByLabel('Richtung beim Üben').selectOption('de-es');
    await page.getByRole('button', { name: /Fällige Wiederholung starten/ }).click();
    const answer = page.getByLabel(/Deine Antwort/);
    await answer.fill('');
    for (const ch of ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡']) {
      await page.getByRole('button', { name: new RegExp(`^${ch} einfügen`) }).click();
    }
    await expect(answer).toHaveValue('áéíóúüñ¿¡');
    await page.getByRole('button', { name: /Großbuchstaben umschalten/ }).click();
    await page.getByRole('button', { name: /^Ñ einfügen/ }).click();
    await expect(answer).toHaveValue('áéíóúüñ¿¡Ñ');
  });
});
