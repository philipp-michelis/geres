import type { ExerciseRecord } from './learning-types.ts';
import { exerciseStatus, type ExerciseMeta } from './progress.ts';

/**
 * Lernweg: Lektionen sind in Schritte gegliedert (`Lesson.parts`; ohne Gliederung ein einziger Schritt).
 * Dieses Modul beantwortet rein rechnerisch: Wie weit ist ein Schritt bearbeitet, und welcher Schritt kommt als
 * Nächstes? Die Begriffe bleiben die der Fortschrittsangaben – „bearbeitet“, „automatisch richtig“, „mit Hilfe“.
 * Nichts davon sagt „gelernt“, „abgeschlossen“ oder „Niveau erreicht“.
 */

/** Minimale Sicht auf eine Lektion (strukturell passend zu `Lesson`). */
export interface PathLesson {
  id: string;
  exerciseIds: readonly string[];
  parts?: readonly { key: string; exerciseIds: readonly string[] }[] | undefined;
}

export interface PathStep {
  lessonId: string;
  /** Schlüssel des Schritts innerhalb der Lektion (`gesamt`, wenn die Lektion nicht gegliedert ist). */
  key: string;
  /** 0-basiert innerhalb der Lektion. */
  index: number;
  /** Anzahl der Schritte der Lektion. */
  count: number;
  exerciseIds: readonly string[];
}

export const WHOLE_LESSON_KEY = 'gesamt';

export function lessonSteps(lesson: PathLesson): PathStep[] {
  const parts = lesson.parts && lesson.parts.length > 0 ? lesson.parts : [{ key: WHOLE_LESSON_KEY, exerciseIds: lesson.exerciseIds }];
  return parts.map((p, index) => ({ lessonId: lesson.id, key: p.key, index, count: parts.length, exerciseIds: p.exerciseIds }));
}

/** Alle Schritte des Kurses in Lernreihenfolge (Lektionen in der übergebenen Reihenfolge). */
export function buildPath(lessons: readonly PathLesson[]): PathStep[] {
  return lessons.flatMap(lessonSteps);
}

export type StepState = 'open' | 'started' | 'worked';

export interface StepProgress {
  total: number;
  worked: number;
  autoCorrect: number;
  withHelp: number;
  state: StepState;
}

/**
 * Stand eines Schritts. `worked` heißt: jede Aufgabe des Schritts wurde bearbeitet (nicht: gelöst oder gelernt).
 * Ein Schritt ohne Aufgaben ist nie „bearbeitet“, damit der Lernweg nicht über ihn hinwegspringt.
 */
export function stepProgress(
  step: Pick<PathStep, 'exerciseIds'>,
  metaOf: (exerciseId: string) => ExerciseMeta | undefined,
  records: ReadonlyMap<string, ExerciseRecord>,
): StepProgress {
  let worked = 0;
  let autoCorrect = 0;
  let withHelp = 0;
  let total = 0;
  for (const id of step.exerciseIds) {
    const meta = metaOf(id);
    if (!meta) continue; // unbekannte ID: zählt nicht mit
    total += 1;
    const st = exerciseStatus(records.get(id), meta);
    if (st.worked) worked += 1;
    if (st.autoCorrect) autoCorrect += 1;
    if (st.withHelp) withHelp += 1;
  }
  const state: StepState = total > 0 && worked === total ? 'worked' : worked > 0 ? 'started' : 'open';
  return { total, worked, autoCorrect, withHelp, state };
}

export interface PathPosition {
  lessonId: string;
  exerciseId?: string | undefined;
}

/** Index des Schritts, an dem der Lernende zuletzt stand (Aufgabe → ihr Schritt, sonst erster Schritt der Lektion). */
export function stepIndexOfPosition(path: readonly PathStep[], position: PathPosition | null | undefined): number {
  if (!position) return -1;
  if (position.exerciseId) {
    const byExercise = path.findIndex((s) => s.lessonId === position.lessonId && s.exerciseIds.includes(position.exerciseId as string));
    if (byExercise >= 0) return byExercise;
  }
  return path.findIndex((s) => s.lessonId === position.lessonId);
}

export function stepIndexOf(path: readonly PathStep[], lessonId: string, key: string): number {
  return path.findIndex((s) => s.lessonId === lessonId && s.key === key);
}

/**
 * „Weiterlernen“: der erste noch nicht vollständig bearbeitete Schritt ab dem aktuellen (einschließlich).
 * Ohne Position beginnt die Suche am Anfang. Sind ab dort alle Schritte bearbeitet, wird vom Anfang an nach
 * einem offenen Schritt gesucht (Lücken zurück). `null`, wenn überhaupt nichts mehr offen ist.
 */
export function resumeStep(path: readonly PathStep[], stateOf: (step: PathStep) => StepState, from: number): PathStep | null {
  const start = Math.max(0, from);
  for (let i = start; i < path.length; i += 1) if (stateOf(path[i] as PathStep) !== 'worked') return path[i] as PathStep;
  for (let i = 0; i < Math.min(start, path.length); i += 1) if (stateOf(path[i] as PathStep) !== 'worked') return path[i] as PathStep;
  return null;
}

/** Der Schritt unmittelbar nach `index` in der Lernreihenfolge (auch lektionsübergreifend); `null` am Ende. */
export function stepAfter(path: readonly PathStep[], index: number): PathStep | null {
  return index >= 0 && index + 1 < path.length ? (path[index + 1] as PathStep) : null;
}
