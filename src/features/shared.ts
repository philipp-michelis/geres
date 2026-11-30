import { useEffect, useMemo, useState } from 'react';
import type { CardState } from '../domain/learning-types.ts';
import type { ExerciseMeta } from '../domain/progress.ts';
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

/** Aktuelle Zeit für Anzeigen (z. B. „fällig“); aktualisiert sich jede Minute. Die Domäne selbst liest nie die Uhr. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}
