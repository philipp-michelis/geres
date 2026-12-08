import { useMemo } from 'react';
import type { ExerciseRecord } from '../../domain/learning-types.ts';
import type { ExerciseMeta } from '../../domain/progress.ts';
import { buildPath, resumeStep, stepAfter, stepIndexOf, stepIndexOfPosition, stepProgress, type PathStep, type StepProgress, type StepState } from '../../domain/learning-path.ts';
import { useAppState, useCourse } from '../../app/StoreContext.tsx';

/** Lernweg des Kurses mit dem Bearbeitungsstand des Lernenden (nur lesend; schreibt nie Fortschritt). */
export interface LearningPath {
  path: readonly PathStep[];
  records: ReadonlyMap<string, ExerciseRecord>;
  progressOf(step: PathStep): StepProgress;
  stateOf(step: PathStep): StepState;
  /** Nächster nicht vollständig bearbeiteter Schritt ab der letzten Position (`null`, wenn alles bearbeitet ist). */
  resume: PathStep | null;
  indexOf(lessonId: string, key: string): number;
  after(lessonId: string, key: string): PathStep | null;
}

export function useLearningPath(): LearningPath {
  const index = useCourse();
  const { known } = useAppState();
  const path = useMemo(() => buildPath(index.course.lessons), [index]);
  const records = useMemo(() => new Map(known.exercises.map((e) => [e.exerciseId, e])), [known.exercises]);

  const metaOf = (id: string): ExerciseMeta | undefined => {
    const e = index.exerciseById.get(id);
    return e ? { id: e.id, revision: e.revision, ...(e.resetsProgressSince !== undefined ? { resetsProgressSince: e.resetsProgressSince } : {}) } : undefined;
  };
  const progressOf = (step: PathStep): StepProgress => stepProgress(step, metaOf, records);
  const stateOf = (step: PathStep): StepState => progressOf(step).state;
  const from = stepIndexOfPosition(path, known.position);

  return {
    path,
    records,
    progressOf,
    stateOf,
    resume: resumeStep(path, stateOf, from),
    indexOf: (lessonId, key) => stepIndexOf(path, lessonId, key),
    after: (lessonId, key) => stepAfter(path, stepIndexOf(path, lessonId, key)),
  };
}
