import { useMemo } from 'react';
import type { CardState } from '../domain/learning-types.ts';
import type { ExerciseMeta } from '../domain/progress.ts';
import type { TimeContext } from '../domain/time.ts';
import { systemClock } from '../platform/clock.ts';
import { useAppState, useCourse } from '../app/StoreContext.tsx';

/** Karten je Vokabel (nur im Kurs bekannte): die gemeinsame Sicht aller Bereiche auf die Wiederholung. */
export function useCardsByVocab(): ReadonlyMap<string, CardState[]> {
  const { known } = useAppState();
  return useMemo(() => {
    const m = new Map<string, CardState[]>();
    for (const c of known.cards) m.set(c.vocabId, [...(m.get(c.vocabId) ?? []), c]);
    return m;
  }, [known.cards]);
}

export function useExerciseMeta(ids: readonly string[]): ExerciseMeta[] {
  const index = useCourse();
  return useMemo(
    () =>
      ids.flatMap((id) => {
        const e = index.exerciseById.get(id);
        return e ? [{ id: e.id, revision: e.revision, ...(e.resetsProgressSince !== undefined ? { resetsProgressSince: e.resetsProgressSince } : {}) }] : [];
      }),
    [index, ids],
  );
}

/** Aktuelle Zeit für Anzeigen (z. B. „fällig“) – vom Store geführt, damit die Ansicht rein bleibt. */
export function useNow(): number {
  return useAppState().now;
}

/** Zeitkontext (Jetzt + Zeitzone) für Fälligkeiten und Tageswechsel in Anzeigen. */
export function useTime(): TimeContext {
  const now = useNow();
  return { now, tzOffsetMin: systemClock().tzOffsetMin };
}
