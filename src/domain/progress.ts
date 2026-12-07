import type { Verdict } from './answers.ts';
import { MAX_ATTEMPTS, type Attempt, type ExerciseRecord, type SelfAssessment } from './learning-types.ts';

/** Minimale Sicht auf eine Aufgabe, die der Fortschritt braucht. */
export interface ExerciseMeta {
  id: string;
  revision: number;
  resetsProgressSince?: number;
}

export interface AttemptInput {
  verdict: Verdict;
  accepted: boolean;
  usedHelp: boolean;
  /** Eingabe zur Anzeige (bei Lücken mit \u0001 getrennt). */
  answer?: string;
}

/**
 * Ausgangspunkt für jeden neuen Eintrag. Ist der vorhandene Eintrag durch eine fachliche Überarbeitung der
 * Aufgabe veraltet (`resetsProgressSince`), zählen seine Angaben nicht mehr: „bearbeitet“, „automatisch richtig“,
 * „mit Hilfe gelöst“ und Selbsteinschätzung beginnen neu. Die alten Versuche bleiben als Verlauf erhalten
 * (deshalb ist ein späteres Richtig nach einem Reset nie „beim ersten Versuch“).
 */
function base(record: ExerciseRecord | undefined, ex: ExerciseMeta, now: number): ExerciseRecord {
  if (!record) {
    return { exerciseId: ex.id, revision: ex.revision, worked: false, attempts: [], updatedAt: now };
  }
  if (isRecordOutdated(record, ex)) {
    return { exerciseId: record.exerciseId, revision: ex.revision, worked: false, attempts: record.attempts, updatedAt: now };
  }
  return record;
}

/**
 * Trägt einen Versuch ein.
 *  - „bearbeitet“: jeder Versuch (auch ohne richtige Antwort).
 *  - „automatisch richtig“: richtige Antwort OHNE Hilfe.
 *  - „mit Hilfe gelöst“: richtige Antwort, nachdem ein Tipp oder die Lösung benutzt wurde.
 * Bloßes Öffnen oder Lesen ändert nichts.
 */
export function recordAttempt(record: ExerciseRecord | undefined, ex: ExerciseMeta, input: AttemptInput, now: number): ExerciseRecord {
  const prev = base(record, ex, now);
  const attempt: Attempt = { at: now, verdict: input.verdict, accepted: input.accepted, usedHelp: input.usedHelp };
  const attempts = [...prev.attempts, attempt].slice(-MAX_ATTEMPTS);
  const next: ExerciseRecord = {
    ...prev,
    revision: ex.revision,
    worked: true,
    workedAt: prev.workedAt ?? now,
    attempts,
    updatedAt: now,
    ...(input.answer !== undefined ? { lastAnswer: input.answer.slice(0, 2000) } : {}),
  };
  if (input.accepted && !input.usedHelp && !prev.autoCorrect) {
    next.autoCorrect = { at: now, firstTry: prev.attempts.length === 0 };
  }
  if (input.accepted && input.usedHelp && !prev.solvedWithHelp) {
    next.solvedWithHelp = { at: now };
  }
  return next;
}

/** Hilfe genutzt, ohne zu antworten (Tipp oder „Lösung zeigen“): zählt als Bearbeitung, nicht als Lösung. */
export function recordHelpOnly(record: ExerciseRecord | undefined, ex: ExerciseMeta, now: number): ExerciseRecord {
  return recordAttempt(record, ex, { verdict: 'empty', accepted: false, usedHelp: true }, now);
}

/** Freie Aufgaben (Schreiben/Sprechen): als bearbeitet markieren, ohne automatische Bewertung. */
export function markWorked(record: ExerciseRecord | undefined, ex: ExerciseMeta, now: number): ExerciseRecord {
  const prev = base(record, ex, now);
  return { ...prev, revision: ex.revision, worked: true, workedAt: prev.workedAt ?? now, updatedAt: now };
}

export function recordSelfAssessment(record: ExerciseRecord | undefined, ex: ExerciseMeta, assessment: Omit<SelfAssessment, 'at'>, now: number): ExerciseRecord {
  const prev = markWorked(record, ex, now);
  return { ...prev, selfAssessed: { ...assessment, at: now } };
}

/** Wurde die Aufgabe seit dem Eintrag fachlich so geändert, dass die Versuche nicht mehr gelten? */
export function isRecordOutdated(record: ExerciseRecord, ex: ExerciseMeta): boolean {
  return ex.resetsProgressSince !== undefined && record.revision < ex.resetsProgressSince;
}

export interface ExerciseStatus {
  worked: boolean;
  autoCorrect: boolean;
  withHelp: boolean;
  selfAssessed: boolean;
  /** Aufgabe wurde inhaltlich überarbeitet; die alten Versuche bleiben gespeichert, zählen aber nicht. */
  outdated: boolean;
}

export const EMPTY_STATUS: ExerciseStatus = { worked: false, autoCorrect: false, withHelp: false, selfAssessed: false, outdated: false };

export function exerciseStatus(record: ExerciseRecord | undefined, ex: ExerciseMeta): ExerciseStatus {
  if (!record) return EMPTY_STATUS;
  if (isRecordOutdated(record, ex)) return { ...EMPTY_STATUS, outdated: true };
  return {
    worked: record.worked,
    autoCorrect: record.autoCorrect !== undefined,
    withHelp: record.solvedWithHelp !== undefined,
    selfAssessed: record.selfAssessed !== undefined,
    outdated: false,
  };
}

export interface ProgressSummary {
  total: number;
  worked: number;
  autoCorrect: number;
  withHelp: number;
  selfAssessed: number;
  outdated: number;
}

export function summarizeProgress(exercises: readonly ExerciseMeta[], records: ReadonlyMap<string, ExerciseRecord>): ProgressSummary {
  const s: ProgressSummary = { total: exercises.length, worked: 0, autoCorrect: 0, withHelp: 0, selfAssessed: 0, outdated: 0 };
  for (const ex of exercises) {
    const st = exerciseStatus(records.get(ex.id), ex);
    if (st.worked) s.worked += 1;
    if (st.autoCorrect) s.autoCorrect += 1;
    if (st.withHelp) s.withHelp += 1;
    if (st.selfAssessed) s.selfAssessed += 1;
    if (st.outdated) s.outdated += 1;
  }
  return s;
}
