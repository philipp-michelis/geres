import { describe, expect, it } from 'vitest';
import { courseIndex as index, course } from '../content/index.ts';
import { pageTitle } from './page-title.ts';
import { parseRoute } from './router.ts';

const t = (hash: string) => pageTitle(parseRoute(hash), index);

describe('pageTitle', () => {
  it('nennt Bereich, Lektion und Schritt und endet immer auf den App-Namen', () => {
    const l1 = course.lessons[0]!;
    expect(t('#/lernen')).toBe('Lernen · geres');
    expect(t(`#/lernen/${l1.id}/text`)).toBe(`Lektion 1: ${l1.title} – Text · geres`);
    const first = l1.parts![0]!;
    expect(t(`#/lernen/${l1.id}/schritt/${first.key}`)).toBe(`Schritt 1 von ${l1.parts!.length}: ${first.title} – Lektion 1 · geres`);
    expect(t('#/mein-lernen/sicherung')).toBe('Mein Lernen – Datensicherung · geres');
    expect(t('#/vokabeln/ueben')).toBe('Vokabeln üben · geres');
  });

  it('nennt bei einer Aufgabe ihren Titel und bleibt bei unbekannten Zielen sinnvoll', () => {
    const ex = course.exercises[0]!;
    expect(t(`#/lernen/${ex.lessonId}/aufgaben/${ex.id}`)).toContain(ex.title);
    expect(t('#/lernen/gibt-es-nicht')).toBe('Lektion nicht gefunden · geres');
    expect(t('#/lernen/geres-a1-l01/schritt/gibt-es-nicht')).toBe('Schritt nicht gefunden · geres');
    expect(t('#/unsinn')).toBe('Seite nicht gefunden · geres');
  });
});
