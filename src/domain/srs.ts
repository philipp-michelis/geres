import type { Verdict } from './answers.ts';
import { DIRECTIONS, makeCardId, type Direction, type VocabId } from './ids.ts';
import type { CardState, Grade, ReviewLogEntry, ReviewSession } from './learning-types.ts';
import { DAY, MINUTE, startOfLocalDay, type TimeContext } from './time.ts';

/**
 * Wiederholungsplanung für Vokabeln.
 *
 * Bewusst klein und dokumentiert (docs/DEVELOPMENT.md): eine Leiter aus Intervallstufen („Boxen“),
 * drei Bewertungen und feste Regeln. Das ist NICHT FSRS und keine adaptive Optimierung.
 * Der Scheduler hinter der Schnittstelle ist austauschbar; Oberfläche und Inhaltsmodell hängen
 * nicht an seiner Berechnung. Zeit kommt immer als Parameter.
 */

export interface SchedulerState {
  box: number;
  dueAt: number;
  reps: number;
  lapses: number;
  lastReviewedAt?: number;
}

export interface Scheduler {
  readonly id: string;
  readonly label: string;
  initial(t: TimeContext): SchedulerState;
  review(state: SchedulerState, grade: Grade, t: TimeContext): SchedulerState;
  isDue(state: SchedulerState, t: TimeContext): boolean;
}

/** Intervalle je Box in Tagen. Box 0 = (wieder) neu, innerhalb der Sitzung. */
export const LADDER_DAYS = [0, 1, 3, 7, 14, 30, 60, 120] as const;
export const MAX_BOX = LADDER_DAYS.length - 1;
/** Nach „erneut“ wird die Karte nach dieser Zeit wieder fällig (und kommt in derselben Sitzung nochmals). */
export const RELEARN_DELAY_MIN = 10;

/** Fälligkeit in `days` Tagen: ab Beginn des lokalen Kalendertags. */
function dueInDays(t: TimeContext, days: number): number {
  return startOfLocalDay(t.now, t.tzOffsetMin) + days * DAY;
}

export const simpleScheduler: Scheduler = {
  id: 'geres-simple-v1',
  label: 'Einfache Intervallleiter (1 · 3 · 7 · 14 · 30 · 60 · 120 Tage)',

  initial(t) {
    return { box: 0, dueAt: t.now, reps: 0, lapses: 0 };
  },

  review(state, grade, t) {
    const base = { reps: state.reps + 1, lastReviewedAt: t.now };
    switch (grade) {
      case 'again':
        return {
          ...base,
          box: 0,
          dueAt: t.now + RELEARN_DELAY_MIN * MINUTE,
          lapses: state.box > 0 ? state.lapses + 1 : state.lapses,
        };
      case 'hard': {
        const box = Math.max(1, state.box);
        const days = Math.max(1, Math.floor((LADDER_DAYS[box] ?? 1) / 2));
        return { ...base, box, dueAt: dueInDays(t, days), lapses: state.lapses };
      }
      case 'good': {
        const box = Math.min(MAX_BOX, state.box + 1);
        return { ...base, box, dueAt: dueInDays(t, LADDER_DAYS[box] ?? 1), lapses: state.lapses };
      }
    }
  },

  isDue(state, t) {
    return state.dueAt <= t.now;
  },
};

export function schedulerById(id: string): Scheduler | undefined {
  return id === simpleScheduler.id ? simpleScheduler : undefined;
}

// ---------------------------------------------------------------- Karten

export function newCard(vocabId: VocabId, direction: Direction, t: TimeContext, scheduler: Scheduler = simpleScheduler): CardState {
  return {
    cardId: makeCardId(vocabId, direction),
    vocabId,
    direction,
    schedulerId: scheduler.id,
    addedAt: t.now,
    ...scheduler.initial(t),
  };
}

/** Erzeugt die fehlenden Karten (beide Richtungen) für die Vokabeln; vorhandene bleiben unverändert. */
export function ensureCards(existing: readonly CardState[], vocabIds: readonly VocabId[], t: TimeContext, scheduler: Scheduler = simpleScheduler): CardState[] {
  const have = new Set(existing.map((c) => c.cardId));
  const created: CardState[] = [];
  for (const vocabId of vocabIds) {
    for (const direction of DIRECTIONS) {
      if (!have.has(makeCardId(vocabId, direction))) created.push(newCard(vocabId, direction, t, scheduler));
    }
  }
  return created;
}

export function reviewCard(card: CardState, grade: Grade, t: TimeContext, scheduler: Scheduler = simpleScheduler): CardState {
  const next = scheduler.review(card, grade, t);
  const { lastReviewedAt, ...rest } = next;
  return { ...card, ...rest, ...(lastReviewedAt !== undefined ? { lastReviewedAt } : {}) };
}

export function isCardDue(card: CardState, t: TimeContext, scheduler: Scheduler = simpleScheduler): boolean {
  return scheduler.isDue(card, t);
}

/** Fällige Karten, am längsten überfällige zuerst. */
export function dueCards(cards: readonly CardState[], t: TimeContext, scheduler: Scheduler = simpleScheduler): CardState[] {
  return cards.filter((c) => isCardDue(c, t, scheduler)).sort((a, b) => a.dueAt - b.dueAt || a.cardId.localeCompare(b.cardId));
}

// ---------------------------------------------------------------- Bewertung nach Antwortprüfung

export interface GradeOptions {
  allowed: Grade[];
  suggested: Grade;
}

/**
 * Nachvollziehbare Bewertung: Eine falsche Antwort kann nicht als „gewusst“ gewertet werden.
 * Bei Schreibfehlern oder unvollständigen Antworten bleibt nur „erneut“ oder „schwer“.
 */
export function gradeOptions(verdict: Verdict | 'skipped'): GradeOptions {
  switch (verdict) {
    case 'correct':
    case 'variant':
      return { allowed: ['hard', 'good'], suggested: 'good' };
    case 'spelling':
    case 'incomplete':
      return { allowed: ['again', 'hard'], suggested: 'hard' };
    default:
      return { allowed: ['again'], suggested: 'again' };
  }
}

// ---------------------------------------------------------------- Sitzung

/** Eine Karte kommt pro Sitzung höchstens so oft wieder („erneut“), damit Sitzungen enden. */
export const MAX_REPEATS_PER_CARD = 3;
/** Obergrenzen einer Sitzung; die Warteschlange bleibt damit sicher unter dem Schema-Limit (1000). */
export const MAX_SESSION_CARDS = 200;
export const MAX_QUEUE_LENGTH = 1000;
export const MAX_LABEL_CHARS = 120;

export function startSession(args: {
  id: string;
  mode: ReviewSession['mode'];
  label: string;
  cardIds: readonly string[];
  t: TimeContext;
}): ReviewSession {
  // Doppelte Karten würden dieselbe Karte zweimal fragen; die Obergrenze hält Sitzung und Export gültig.
  const queue = [...new Set(args.cardIds)].slice(0, MAX_SESSION_CARDS);
  return {
    id: args.id,
    mode: args.mode,
    label: args.label.slice(0, MAX_LABEL_CHARS),
    status: 'active',
    startedAt: args.t.now,
    queue,
    index: 0,
    answered: 0,
  };
}

export function currentCardId(session: ReviewSession): string | null {
  if (session.status !== 'active') return null;
  return session.queue[session.index] ?? null;
}

export function remainingCount(session: ReviewSession): number {
  return Math.max(0, session.queue.length - session.index);
}

export interface ReviewOutcome {
  session: ReviewSession;
  card: CardState;
  log: ReviewLogEntry;
}

/** Wendet eine Bewertung auf die aktuelle Karte an. Rein: gibt neue Werte zurück. */
export function applyReview(args: {
  session: ReviewSession;
  card: CardState;
  grade: Grade;
  verdict: Verdict | 'skipped';
  t: TimeContext;
  scheduler?: Scheduler;
}): ReviewOutcome {
  const { session, card, grade, verdict, t } = args;
  const scheduler = args.scheduler ?? simpleScheduler;
  const next = reviewCard(card, grade, t, scheduler);
  const queue = [...session.queue];
  if (grade === 'again') {
    const asked = queue.filter((id) => id === card.cardId).length;
    if (asked <= MAX_REPEATS_PER_CARD && queue.length < MAX_QUEUE_LENGTH) queue.push(card.cardId);
  }
  const index = session.index + 1;
  const finished = index >= queue.length;
  const updated: ReviewSession = {
    ...session,
    queue,
    index,
    answered: session.answered + 1,
    ...(finished ? { status: 'finished' as const, endedAt: t.now } : {}),
  };
  const log: ReviewLogEntry = {
    at: t.now,
    sessionId: session.id,
    cardId: card.cardId,
    grade,
    verdict,
    boxBefore: card.box,
    boxAfter: next.box,
  };
  return { session: updated, card: next, log };
}

export function abortSession(session: ReviewSession, t: TimeContext): ReviewSession {
  return session.status === 'active' ? { ...session, status: 'aborted', endedAt: t.now } : session;
}
