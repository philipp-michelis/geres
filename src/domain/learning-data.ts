import {
  MAX_REVIEW_LOG, MAX_REVIEW_SESSIONS,
  type CardState, type Draft, type ExerciseRecord, type LearningData, type Position, type ReviewLogEntry, type ReviewSession, type Settings,
} from './learning-types.ts';

/** Mehrere Änderungen am Lernstand, die zusammen (atomar) gespeichert werden. */
export interface CommitBatch {
  exercises?: ExerciseRecord[];
  drafts?: Draft[];
  cards?: CardState[];
  logs?: ReviewLogEntry[];
  sessions?: ReviewSession[];
  position?: Position;
  settings?: Settings;
}

function upsert<T>(list: readonly T[], items: readonly T[] | undefined, key: (t: T) => string): T[] {
  if (!items?.length) return [...list];
  const map = new Map(list.map((t) => [key(t), t]));
  for (const item of items) map.set(key(item), item);
  return [...map.values()];
}

/** Wendet einen bereits erfolgreich gespeicherten Batch auf den Lernstand im Arbeitsspeicher an. */
export function applyBatch(data: LearningData, batch: CommitBatch): LearningData {
  let sessions = upsert(data.reviewSessions, batch.sessions, (s) => s.id);
  if (sessions.length > MAX_REVIEW_SESSIONS) {
    const drop = new Set(
      sessions
        .filter((s) => s.status !== 'active')
        .sort((a, b) => a.startedAt - b.startedAt)
        .slice(0, sessions.length - MAX_REVIEW_SESSIONS)
        .map((s) => s.id),
    );
    sessions = sessions.filter((s) => !drop.has(s.id));
  }
  const logs = batch.logs?.length ? [...data.reviewLog, ...batch.logs].slice(-MAX_REVIEW_LOG) : data.reviewLog;
  return {
    exercises: upsert(data.exercises, batch.exercises, (e) => e.exerciseId),
    drafts: upsert(data.drafts, batch.drafts, (d) => d.exerciseId),
    cards: upsert(data.cards, batch.cards, (c) => c.cardId),
    reviewLog: logs,
    reviewSessions: sessions,
    position: batch.position ?? data.position,
    settings: batch.settings ?? data.settings,
  };
}

export function isEmptyData(data: LearningData): boolean {
  return (
    data.exercises.length === 0 &&
    data.drafts.length === 0 &&
    data.cards.length === 0 &&
    data.reviewLog.length === 0 &&
    data.reviewSessions.length === 0 &&
    data.position === null
  );
}
