import { describe, expect, it } from 'vitest';
import { exerciseStatus, markWorked, recordAttempt, recordHelpOnly, recordSelfAssessment, summarizeProgress } from './progress.ts';

const ex = { id: 'geres-ex-a1-l01-001', revision: 1 };
const T = 1_700_000_000_000;

describe('Fortschrittsangaben', () => {
  it('bloßes Öffnen oder Lesen erzeugt keinen Eintrag', () => {
    expect(exerciseStatus(undefined, ex)).toMatchObject({ worked: false, autoCorrect: false, withHelp: false, selfAssessed: false });
  });

  it('richtig ohne Hilfe = bearbeitet + automatisch richtig (beim ersten Versuch vermerkt)', () => {
    const r = recordAttempt(undefined, ex, { verdict: 'correct', accepted: true, usedHelp: false }, T);
    expect(exerciseStatus(r, ex)).toMatchObject({ worked: true, autoCorrect: true, withHelp: false });
    expect(r.autoCorrect).toEqual({ at: T, firstTry: true });
  });

  it('erst falsch, dann richtig: automatisch richtig, aber nicht beim ersten Versuch', () => {
    let r = recordAttempt(undefined, ex, { verdict: 'wrong', accepted: false, usedHelp: false }, T);
    expect(exerciseStatus(r, ex)).toMatchObject({ worked: true, autoCorrect: false });
    r = recordAttempt(r, ex, { verdict: 'correct', accepted: true, usedHelp: false }, T + 1);
    expect(r.autoCorrect).toEqual({ at: T + 1, firstTry: false });
    expect(r.attempts).toHaveLength(2);
  });

  it('richtig nach Hilfe ist „mit Hilfe gelöst“, nicht „automatisch richtig“', () => {
    let r = recordHelpOnly(undefined, ex, T);
    expect(exerciseStatus(r, ex)).toMatchObject({ worked: true, autoCorrect: false, withHelp: false });
    r = recordAttempt(r, ex, { verdict: 'correct', accepted: true, usedHelp: true }, T + 1);
    expect(exerciseStatus(r, ex)).toMatchObject({ worked: true, autoCorrect: false, withHelp: true });
  });

  it('die Angaben bestehen nebeneinander', () => {
    let r = recordAttempt(undefined, ex, { verdict: 'correct', accepted: true, usedHelp: true }, T);
    r = recordAttempt(r, ex, { verdict: 'correct', accepted: true, usedHelp: false }, T + 1);
    r = recordSelfAssessment(r, ex, { rating: 'teilweise', checklist: [true, false] }, T + 2);
    expect(exerciseStatus(r, ex)).toEqual({ worked: true, autoCorrect: true, withHelp: true, selfAssessed: true, outdated: false });
  });

  it('freie Aufgaben: bearbeitet und selbst eingeschätzt, nie automatisch richtig', () => {
    const w = markWorked(undefined, ex, T);
    expect(exerciseStatus(w, ex)).toMatchObject({ worked: true, autoCorrect: false, selfAssessed: false });
    const s = recordSelfAssessment(undefined, ex, { rating: 'sicher', checklist: [true] }, T);
    expect(exerciseStatus(s, ex)).toMatchObject({ worked: true, autoCorrect: false, selfAssessed: true });
  });

  it('begrenzt die gespeicherten Versuche', () => {
    let r = recordAttempt(undefined, ex, { verdict: 'wrong', accepted: false, usedHelp: false }, T);
    for (let i = 1; i < 30; i += 1) r = recordAttempt(r, ex, { verdict: 'wrong', accepted: false, usedHelp: false }, T + i);
    expect(r.attempts).toHaveLength(20);
    expect(r.attempts.at(-1)?.at).toBe(T + 29);
  });

  it('eine fachlich überarbeitete Aufgabe markiert alte Versuche als veraltet, löscht sie aber nicht', () => {
    const r = recordAttempt(undefined, ex, { verdict: 'correct', accepted: true, usedHelp: false }, T);
    const revised = { ...ex, revision: 2, resetsProgressSince: 2 };
    expect(exerciseStatus(r, revised)).toMatchObject({ outdated: true, worked: false, autoCorrect: false });
    expect(r.attempts).toHaveLength(1);
    // redaktionelle Korrektur ohne Reset: Stand bleibt gültig
    expect(exerciseStatus(r, { ...ex, revision: 2 })).toMatchObject({ outdated: false, autoCorrect: true });
  });

  it('nach einer fachlichen Überarbeitung beginnt der Stand neu – alte Angaben leben nicht wieder auf', () => {
    // vorher: richtig ohne Hilfe, mit Hilfe, selbst eingeschätzt
    let r = recordAttempt(undefined, ex, { verdict: 'correct', accepted: true, usedHelp: true, answer: 'alt' }, T);
    r = recordAttempt(r, ex, { verdict: 'correct', accepted: true, usedHelp: false, answer: 'alt2' }, T + 1);
    r = recordSelfAssessment(r, ex, { rating: 'sicher', checklist: [true] }, T + 2);
    const revised = { ...ex, revision: 2, resetsProgressSince: 2 };
    expect(exerciseStatus(r, revised).outdated).toBe(true);

    // nächste Interaktion mit der neuen Fassung: falsch → nur „bearbeitet“, nichts Altes sichtbar
    const wrong = recordAttempt(r, revised, { verdict: 'wrong', accepted: false, usedHelp: false, answer: 'neu' }, T + 10);
    expect(exerciseStatus(wrong, revised)).toEqual({ worked: true, autoCorrect: false, withHelp: false, selfAssessed: false, outdated: false });
    expect(wrong.revision).toBe(2);
    expect(wrong.autoCorrect).toBeUndefined();
    expect(wrong.solvedWithHelp).toBeUndefined();
    expect(wrong.selfAssessed).toBeUndefined();
    expect(wrong.workedAt).toBe(T + 10);
    // der Verlauf bleibt erhalten (3 alte + 1 neuer Versuch)
    expect(wrong.attempts).toHaveLength(3);

    // richtig nach Reset: automatisch richtig, aber nicht „beim ersten Versuch“ (es gab Verlauf)
    const right = recordAttempt(wrong, revised, { verdict: 'correct', accepted: true, usedHelp: false }, T + 11);
    expect(right.autoCorrect).toEqual({ at: T + 11, firstTry: false });
  });

  it('nach einer Überarbeitung wird auch „bearbeitet“ (z. B. durch Entwurf) frisch gesetzt', () => {
    const r = markWorked(undefined, ex, T);
    const revised = { ...ex, revision: 2, resetsProgressSince: 2 };
    expect(exerciseStatus(r, revised).worked).toBe(false);
    const again = markWorked(r, revised, T + 5);
    expect(again.workedAt).toBe(T + 5);
    expect(exerciseStatus(again, revised).worked).toBe(true);
  });

  it('eine redaktionelle Revision ohne Reset lässt den Stand unberührt', () => {
    const r = recordAttempt(undefined, ex, { verdict: 'correct', accepted: true, usedHelp: false }, T);
    const edited = { ...ex, revision: 2 };
    const next = recordAttempt(r, edited, { verdict: 'wrong', accepted: false, usedHelp: false }, T + 1);
    expect(next.autoCorrect).toEqual({ at: T, firstTry: true });
    expect(exerciseStatus(next, edited).autoCorrect).toBe(true);
  });

  it('summarizeProgress zählt je Angabe', () => {
    const exs = [ex, { id: 'geres-ex-a1-l01-002', revision: 1 }, { id: 'geres-ex-a1-l01-003', revision: 1 }];
    const records = new Map([
      [exs[0]!.id, recordAttempt(undefined, exs[0]!, { verdict: 'correct', accepted: true, usedHelp: false }, T)],
      [exs[1]!.id, markWorked(undefined, exs[1]!, T)],
    ]);
    expect(summarizeProgress(exs, records)).toEqual({ total: 3, worked: 2, autoCorrect: 1, withHelp: 0, selfAssessed: 0, outdated: 0 });
  });
});
