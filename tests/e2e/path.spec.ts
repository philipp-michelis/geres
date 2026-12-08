import { expect, test } from '@playwright/test';
import { course } from '../../src/content/index.ts';
import { exerciseHash, go, openApp } from './helpers.ts';

/**
 * Lernweg: Orientierung beim ersten Start, Schritte je Lektion, Weiterleitung am Ende eines Schritts bzw. einer
 * Lektion und ehrliche Statusworte. Erwartungen werden aus den Kursdaten abgeleitet, nicht fest eingetragen.
 */

test('erster Start zeigt eine Kurzorientierung; nach der ersten Aufgabe stattdessen „Weiterlernen“', async ({ page }) => {
  await openApp(page, '#/lernen');
  await expect(page.getByTestId('orientation')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Loslegen' })).toBeVisible();

  await go(page, exerciseHash(1, 1));
  await page.getByLabel('Eine Lehrerin begrüßt zwei Teilnehmende im Sprachkurs und alle stellen sich vor.').check();
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await expect(page.locator('.feedback-head').first()).toHaveText('Richtig.');

  await go(page, '#/lernen');
  await expect(page.getByRole('heading', { name: 'Weiterlernen' })).toBeVisible();
  await expect(page.getByTestId('orientation')).toHaveCount(0);
});

test('Lektion zeigt ihre Schritte; Schritt-Seite führt zu Erklärung, Wörtern und Aufgaben', async ({ page }) => {
  const lesson = course.lessons[0]!;
  const parts = lesson.parts ?? [];
  await openApp(page, `#/lernen/${lesson.id}`);
  await expect(page.getByRole('heading', { name: 'Dein Lernweg in dieser Lektion' })).toBeVisible();
  await expect(page.locator('.step-card')).toHaveCount(parts.length);
  await expect(page.getByText('empfohlen als Nächstes')).toHaveCount(1);

  const step = parts[1]!;
  await go(page, `#/lernen/${lesson.id}/schritt/${step.key}`);
  await expect(page.getByTestId('step-context')).toContainText(`Schritt 2 von ${parts.length}`);
  await expect(page.getByRole('heading', { name: 'Kurz erklärt' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Wörter in diesem Schritt/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: new RegExp(`Aufgaben in diesem Schritt \\(${step.exerciseIds.length}\\)`) })).toBeVisible();
  // Der Schrittbesuch allein setzt keinen Lernstand.
  await page.getByRole('link', { name: 'Mit der ersten Aufgabe beginnen' }).click();
  await expect(page).toHaveURL(new RegExp(`aufgaben/${step.exerciseIds[0]}$`));
});

test('Weiter-Schaltfläche der letzten Aufgabe eines Schritts führt zum nächsten Schritt, am Kursende zur Übersicht', async ({ page }) => {
  await openApp(page);
  for (const lesson of course.lessons) {
    const parts = lesson.parts ?? [];
    for (let i = 0; i < parts.length; i += 1) {
      const lastId = parts[i]!.exerciseIds.at(-1)!;
      await go(page, `#/lernen/${lesson.id}/aufgaben/${lastId}`);
      const next = page.locator('.pager .btn-primary');
      const nextPart = parts[i + 1];
      const nextLesson = course.lessons[course.lessons.indexOf(lesson) + 1];
      if (nextPart) await expect(next).toContainText(`Weiter: Schritt ${i + 2} – ${nextPart.title}`);
      else if (nextLesson) await expect(next).toContainText(`Weiter: Lektion ${nextLesson.number}`);
      else await expect(next).toContainText('Zur Kursübersicht');
    }
  }
});

test('Kurze Checks sind als solche gekennzeichnet; Statuswörter behaupten kein „gelernt“', async ({ page }) => {
  await openApp(page);
  const lesson = course.lessons[0]!;
  const withCheck = (lesson.parts ?? []).find((p) => p.checkCount > 0)!;
  const checkId = withCheck.exerciseIds.at(-1)!;
  await go(page, `#/lernen/${lesson.id}/aufgaben/${checkId}`);
  await expect(page.getByTestId('exercise-context')).toContainText('Kurzer Check');

  for (const hash of ['#/lernen', `#/lernen/${lesson.id}`, `#/lernen/${lesson.id}/schritt/${withCheck.key}`, '#/mein-lernen']) {
    await go(page, hash);
    const text = (await page.locator('main').innerText()).toLowerCase();
    expect(text, hash).not.toMatch(/gelernt|abgeschlossen|gemeistert|beherrscht ?(!|\.)/);
  }
});
