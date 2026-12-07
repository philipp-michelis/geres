import { describe, expect, it } from 'vitest';
import {
  buildPath, lessonSteps, resumeStep, stepAfter, stepIndexOf, stepIndexOfPosition, stepProgress, WHOLE_LESSON_KEY, type PathLesson,
} from './learning-path.ts';
import type { ExerciseRecord } from './learning-types.ts';
import { markWorked, recordAttempt, type ExerciseMeta } from './progress.ts';

const T = 1_700_000_000_000;
const ex = (n: number, l = 1): string => `geres-ex-a1-l${String(l).padStart(2, '0')}-${String(n).padStart(3, '0')}`;
const L1: PathLesson = {
  id: 'geres-a1-l01',
  exerciseIds: [ex(1), ex(2), ex(3), ex(4)],
  parts: [
    { key: 'dialog', exerciseIds: [ex(1), ex(2)] },
    { key: 'ich-du', exerciseIds: [ex(3), ex(4)] },
  ],
};
const L2: PathLesson = { id: 'geres-a1-l02', exerciseIds: [ex(1, 2), ex(2, 2)] }; // ohne Gliederung
const path = buildPath([L1, L2]);

const metas = new Map<string, ExerciseMeta>([...L1.exerciseIds, ...L2.exerciseIds].map((id) => [id, { id, revision: 1 }]));
const metaOf = (id: string) => metas.get(id);
const records = (...ids: string[]): Map<string, ExerciseRecord> => new Map(ids.map((id) => [id, markWorked(undefined, { id, revision: 1 }, T)]));

describe('Lernweg-Schritte', () => {
  it('gliedert nach Teilen; eine ungegliederte Lektion ist ein einziger Schritt', () => {
    expect(lessonSteps(L1).map((s) => [s.key, s.index, s.count])).toEqual([['dialog', 0, 2], ['ich-du', 1, 2]]);
    expect(lessonSteps(L2)).toEqual([{ lessonId: L2.id, key: WHOLE_LESSON_KEY, index: 0, count: 1, exerciseIds: L2.exerciseIds }]);
    expect(path.map((s) => `${s.lessonId}/${s.key}`)).toEqual([`${L1.id}/dialog`, `${L1.id}/ich-du`, `${L2.id}/gesamt`]);
  });

  it('Stand eines Schritts: offen → begonnen → bearbeitet (nur „bearbeitet“, nie „gelernt“)', () => {
    const step = path[0]!;
    expect(stepProgress(step, metaOf, new Map())).toMatchObject({ total: 2, worked: 0, state: 'open' });
    expect(stepProgress(step, metaOf, records(ex(1)))).toMatchObject({ worked: 1, state: 'started' });
    expect(stepProgress(step, metaOf, records(ex(1), ex(2)))).toMatchObject({ worked: 2, state: 'worked' });
  });

  it('zählt „automatisch richtig“ und „mit Hilfe“ getrennt', () => {
    const r = new Map<string, ExerciseRecord>([
      [ex(1), recordAttempt(undefined, { id: ex(1), revision: 1 }, { verdict: 'correct', accepted: true, usedHelp: false }, T)],
      [ex(2), recordAttempt(undefined, { id: ex(2), revision: 1 }, { verdict: 'correct', accepted: true, usedHelp: true }, T)],
    ]);
    expect(stepProgress(path[0]!, metaOf, r)).toMatchObject({ worked: 2, autoCorrect: 1, withHelp: 1, state: 'worked' });
  });

  it('überarbeitete Aufgaben (resetsProgressSince) zählen nicht als bearbeitet', () => {
    const revisedMeta = (id: string): ExerciseMeta => (id === ex(1) ? { id, revision: 2, resetsProgressSince: 2 } : { id, revision: 1 });
    const p = stepProgress(path[0]!, revisedMeta, records(ex(1), ex(2)));
    expect(p).toMatchObject({ worked: 1, state: 'started' });
  });

  it('unbekannte Aufgaben-IDs und Schritte ohne Aufgaben gelten nie als bearbeitet', () => {
    expect(stepProgress({ exerciseIds: ['geres-ex-a1-l09-001'] }, metaOf, new Map())).toMatchObject({ total: 0, state: 'open' });
    expect(stepProgress({ exerciseIds: [] }, metaOf, new Map())).toMatchObject({ total: 0, state: 'open' });
  });
});

describe('Position und „Weiterlernen“', () => {
  const stateOf = (done: string[]) => (step: (typeof path)[number]) =>
    stepProgress(step, metaOf, records(...done)).state;

  it('ordnet eine Position ihrem Schritt zu', () => {
    expect(stepIndexOfPosition(path, { lessonId: L1.id, exerciseId: ex(3) })).toBe(1);
    expect(stepIndexOfPosition(path, { lessonId: L1.id })).toBe(0);
    expect(stepIndexOfPosition(path, { lessonId: L2.id, exerciseId: ex(1, 2) })).toBe(2);
    expect(stepIndexOfPosition(path, { lessonId: 'geres-a1-l09' })).toBe(-1);
    expect(stepIndexOfPosition(path, null)).toBe(-1);
    // unbekannte Aufgabe in bekannter Lektion → erster Schritt der Lektion
    expect(stepIndexOfPosition(path, { lessonId: L1.id, exerciseId: ex(9) })).toBe(0);
    expect(stepIndexOf(path, L1.id, 'ich-du')).toBe(1);
    expect(stepIndexOf(path, L1.id, 'nix')).toBe(-1);
  });

  it('ein begonnener aktueller Schritt wird fortgesetzt, ein bearbeiteter übersprungen', () => {
    expect(resumeStep(path, stateOf([ex(1)]), 0)?.key).toBe('dialog');
    expect(resumeStep(path, stateOf([ex(1), ex(2)]), 0)?.key).toBe('ich-du');
  });

  it('ohne Position beginnt die Suche vorn; am Ende wird nach übersprungenen Lücken gesucht', () => {
    expect(resumeStep(path, stateOf([]), -1)?.key).toBe('dialog');
    // Schritt 1 bearbeitet, Position in Lektion 2 (bearbeitet), Lücke bei „ich-du“
    const done = [ex(1), ex(2), ex(1, 2), ex(2, 2)];
    expect(resumeStep(path, stateOf(done), 2)?.key).toBe('ich-du');
  });

  it('ist alles bearbeitet, gibt es keinen nächsten Schritt', () => {
    const all = [...L1.exerciseIds, ...L2.exerciseIds];
    expect(resumeStep(path, stateOf(all), 0)).toBeNull();
  });

  it('stepAfter geht lektionsübergreifend weiter und endet am Kursende', () => {
    expect(stepAfter(path, 0)?.key).toBe('ich-du');
    expect(stepAfter(path, 1)).toMatchObject({ lessonId: L2.id, key: 'gesamt' });
    expect(stepAfter(path, 2)).toBeNull();
    expect(stepAfter(path, -1)).toBeNull();
  });
});
