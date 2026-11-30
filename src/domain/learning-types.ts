import { z } from 'zod';
import { isIdOfKind } from './ids.ts';

/**
 * Lernstand-Datensätze. Die zod-Schemas sind die einzige Quelle der Wahrheit: Typen werden
 * daraus abgeleitet, und derselbe Code prüft beim Import jede Sicherungsdatei.
 * Fortschritt verweist immer auf Inhalts-IDs, nie auf Listenpositionen.
 */

const timestamp = z.number().int().min(0).max(4_102_444_800_000); // bis 2100
const idOf = (kind: Parameters<typeof isIdOfKind>[1]) =>
  z.string().max(80).refine((v) => isIdOfKind(v, kind), { message: `Ungültige ${kind}-ID` });

export const GradeSchema = z.enum(['again', 'hard', 'good']);
export type Grade = z.infer<typeof GradeSchema>;

export const VerdictSchema = z.enum(['correct', 'variant', 'spelling', 'incomplete', 'wrong', 'empty']);

export const AttemptSchema = z.strictObject({
  at: timestamp,
  verdict: VerdictSchema,
  accepted: z.boolean(),
  usedHelp: z.boolean(),
});
export type Attempt = z.infer<typeof AttemptSchema>;

export const SelfAssessmentSchema = z.strictObject({
  at: timestamp,
  rating: z.enum(['unsicher', 'teilweise', 'sicher']),
  checklist: z.array(z.boolean()).max(20),
});
export type SelfAssessment = z.infer<typeof SelfAssessmentSchema>;

/**
 * Bearbeitungsstand einer Aufgabe. Die vier Angaben bestehen nebeneinander und sind
 * KEINE erreichte GER-Stufe: bearbeitet · automatisch richtig · mit Hilfe gelöst · selbst eingeschätzt.
 */
export const ExerciseRecordSchema = z.strictObject({
  exerciseId: idOf('exercise'),
  /** Revision der Aufgabe beim letzten Eintrag (für überarbeitete Inhalte). */
  revision: z.number().int().min(1).max(10_000),
  worked: z.boolean(),
  workedAt: timestamp.optional(),
  autoCorrect: z.strictObject({ at: timestamp, firstTry: z.boolean() }).optional(),
  solvedWithHelp: z.strictObject({ at: timestamp }).optional(),
  selfAssessed: SelfAssessmentSchema.optional(),
  attempts: z.array(AttemptSchema).max(20),
  /** Letzte Eingabe (bei Lücken mit \u0001 getrennt), nur zur Anzeige. */
  lastAnswer: z.string().max(2000).optional(),
  updatedAt: timestamp,
});
export type ExerciseRecord = z.infer<typeof ExerciseRecordSchema>;

export const MAX_DRAFT_CHARS = 20_000;

export const DraftSchema = z.strictObject({
  exerciseId: idOf('exercise'),
  text: z.string().max(MAX_DRAFT_CHARS),
  revision: z.number().int().min(1).max(10_000),
  updatedAt: timestamp,
});
export type Draft = z.infer<typeof DraftSchema>;

const cardIdSchema = z.string().max(100).refine(
  (v) => {
    const i = v.lastIndexOf(':');
    return i > 0 && isIdOfKind(v.slice(0, i), 'vocab') && ['de-es', 'es-de'].includes(v.slice(i + 1));
  },
  { message: 'Ungültige Karten-ID' },
);

export const CardStateSchema = z
  .strictObject({
    cardId: cardIdSchema,
    vocabId: idOf('vocab'),
    direction: z.enum(['de-es', 'es-de']),
    schedulerId: z.string().min(1).max(40),
    addedAt: timestamp,
    box: z.number().int().min(0).max(20),
    dueAt: timestamp,
    reps: z.number().int().min(0).max(100_000),
    lapses: z.number().int().min(0).max(100_000),
    lastReviewedAt: timestamp.optional(),
  })
  .refine((c) => c.cardId === `${c.vocabId}:${c.direction}`, {
    message: 'cardId passt nicht zu vocabId und direction',
    path: ['cardId'],
  });
export type CardState = z.infer<typeof CardStateSchema>;

export const ReviewLogEntrySchema = z.strictObject({
  at: timestamp,
  sessionId: z.string().min(1).max(60),
  cardId: cardIdSchema,
  grade: GradeSchema,
  verdict: VerdictSchema.or(z.literal('skipped')),
  boxBefore: z.number().int().min(0).max(20),
  boxAfter: z.number().int().min(0).max(20),
});
export type ReviewLogEntry = z.infer<typeof ReviewLogEntrySchema>;

export const ReviewSessionSchema = z.strictObject({
  id: z.string().min(1).max(60),
  mode: z.enum(['due', 'selection']),
  label: z.string().max(120),
  status: z.enum(['active', 'finished', 'aborted']),
  startedAt: timestamp,
  endedAt: timestamp.optional(),
  /** Karten in Abfragereihenfolge; „erneut“ hängt die Karte hinten wieder an. */
  queue: z.array(cardIdSchema).max(1000),
  /** Index der nächsten noch offenen Karte. */
  index: z.number().int().min(0).max(2000),
  /** Stand je Karte: Anzahl Bewertungen in dieser Sitzung. */
  answered: z.number().int().min(0).max(2000),
});
export type ReviewSession = z.infer<typeof ReviewSessionSchema>;

export const PositionSchema = z.strictObject({
  lessonId: idOf('lesson'),
  section: z.enum(['ziele', 'text', 'grammatik', 'woerter', 'aufgaben']),
  exerciseId: idOf('exercise').optional(),
  at: timestamp,
});
export type Position = z.infer<typeof PositionSchema>;

export const SettingsSchema = z.strictObject({
  sessionSize: z.number().int().min(3).max(50),
  speechEnabled: z.boolean(),
  showTranslation: z.boolean(),
});
export type Settings = z.infer<typeof SettingsSchema>;

export const DEFAULT_SETTINGS: Settings = { sessionSize: 15, speechEnabled: true, showTranslation: false };

export const LearningDataSchema = z.strictObject({
  exercises: z.array(ExerciseRecordSchema).max(50_000),
  drafts: z.array(DraftSchema).max(50_000),
  cards: z.array(CardStateSchema).max(50_000),
  reviewLog: z.array(ReviewLogEntrySchema).max(50_000),
  reviewSessions: z.array(ReviewSessionSchema).max(5_000),
  position: PositionSchema.nullable(),
  settings: SettingsSchema,
});
export type LearningData = z.infer<typeof LearningDataSchema>;

export function emptyLearningData(): LearningData {
  return {
    exercises: [],
    drafts: [],
    cards: [],
    reviewLog: [],
    reviewSessions: [],
    position: null,
    settings: { ...DEFAULT_SETTINGS },
  };
}

/** Maximalzahl gespeicherter Wiederholungs-Protokolleinträge / -Sitzungen (älteste fallen weg). */
export const MAX_REVIEW_LOG = 5_000;
export const MAX_REVIEW_SESSIONS = 50;
export const MAX_ATTEMPTS = 20;
