import { describe, expect, it } from 'vitest';
import { makeCardId } from './ids.ts';
import {
  abortSession, applyReview, currentCardId, dueCards, ensureCards, gradeOptions, isCardDue, newCard,
  remainingCount, reviewCard, startSession, MAX_REPEATS_PER_CARD, MAX_SESSION_CARDS, MAX_QUEUE_LENGTH, MAX_LABEL_CHARS,
} from './srs.ts';
import { DAY, MINUTE, startOfLocalDay, type TimeContext } from './time.ts';

const CET = 60;
// 2026-03-10 14:30 lokal (CET = UTC+1) → 13:30 UTC
const noon: TimeContext = { now: Date.UTC(2026, 2, 10, 13, 30), tzOffsetMin: CET };
const at = (t: TimeContext, deltaMs: number): TimeContext => ({ ...t, now: t.now + deltaMs });

describe('Tagesgrenze', () => {
  it('beginnt der lokale Tag um Mitternacht lokaler Zeit', () => {
    // 2026-03-10 00:00 CET = 2026-03-09 23:00 UTC
    expect(startOfLocalDay(noon.now, CET)).toBe(Date.UTC(2026, 2, 9, 23, 0));
    // 23:30 CET gehört noch zum 10. März, 00:30 CET zum 11.
    expect(startOfLocalDay(Date.UTC(2026, 2, 10, 22, 30), CET)).toBe(Date.UTC(2026, 2, 9, 23, 0));
    expect(startOfLocalDay(Date.UTC(2026, 2, 10, 23, 30), CET)).toBe(Date.UTC(2026, 2, 10, 23, 0));
  });
});

describe('simpleScheduler', () => {
  const card = () => newCard('geres-vocab-test-001', 'de-es', noon);

  it('neue Karten sind sofort fällig', () => {
    const c = card();
    expect(c).toMatchObject({ box: 0, reps: 0, lapses: 0, schedulerId: 'geres-simple-v1', cardId: 'geres-vocab-test-001:de-es' });
    expect(isCardDue(c, noon)).toBe(true);
  });

  it('„gewusst“ steigt eine Box auf: Fälligkeit ab dem Beginn des Zieltags', () => {
    const c1 = reviewCard(card(), 'good', noon);
    expect(c1.box).toBe(1);
    expect(c1.dueAt).toBe(startOfLocalDay(noon.now, CET) + 1 * DAY);
    expect(isCardDue(c1, noon)).toBe(false);
    // am nächsten Morgen (lokal 00:00) fällig – nicht erst 24 h nach der Antwort
    expect(isCardDue(c1, { ...noon, now: c1.dueAt })).toBe(true);
    const c2 = reviewCard(c1, 'good', at(noon, DAY));
    expect(c2.box).toBe(2);
    expect(c2.dueAt).toBe(startOfLocalDay(noon.now + DAY, CET) + 3 * DAY);
  });

  it('die Leiter endet bei Box 7 (120 Tage)', () => {
    let c = card();
    let t = noon;
    for (let i = 0; i < 12; i += 1) {
      c = reviewCard(c, 'good', t);
      t = at(t, 200 * DAY);
    }
    expect(c.box).toBe(7);
  });

  it('„erneut“ setzt auf Box 0, fällig in 10 Minuten, zählt Fehlversuche nur ab Box 1', () => {
    const fresh = reviewCard(card(), 'again', noon);
    expect(fresh).toMatchObject({ box: 0, lapses: 0, dueAt: noon.now + 10 * MINUTE });
    const learned = reviewCard(reviewCard(card(), 'good', noon), 'again', at(noon, DAY));
    expect(learned).toMatchObject({ box: 0, lapses: 1 });
    expect(isCardDue(learned, at(noon, DAY + 5 * MINUTE))).toBe(false);
    expect(isCardDue(learned, at(noon, DAY + 10 * MINUTE))).toBe(true);
  });

  it('„schwer“ bleibt in der Box, mit halbem Intervall (mindestens 1 Tag)', () => {
    const b3 = { ...card(), box: 3 }; // 7 Tage
    const hard = reviewCard(b3, 'hard', noon);
    expect(hard.box).toBe(3);
    expect(hard.dueAt).toBe(startOfLocalDay(noon.now, CET) + 3 * DAY);
    const fromNew = reviewCard(card(), 'hard', noon);
    expect(fromNew.box).toBe(1);
    expect(fromNew.dueAt).toBe(startOfLocalDay(noon.now, CET) + 1 * DAY);
  });

  it('ensureCards legt beide Richtungen an und dupliziert nichts', () => {
    const first = ensureCards([], ['geres-vocab-test-001'], noon);
    expect(first.map((c) => c.cardId).sort()).toEqual(['geres-vocab-test-001:de-es', 'geres-vocab-test-001:es-de']);
    const again = ensureCards(first, ['geres-vocab-test-001', 'geres-vocab-test-002'], noon);
    expect(again.map((c) => c.cardId).sort()).toEqual(['geres-vocab-test-002:de-es', 'geres-vocab-test-002:es-de']);
  });

  it('dueCards sortiert nach Überfälligkeit', () => {
    const a = { ...card(), dueAt: noon.now - 2 * DAY };
    const b = { ...newCard('geres-vocab-test-002', 'de-es', noon), dueAt: noon.now - 5 * DAY };
    const later = { ...newCard('geres-vocab-test-003', 'de-es', noon), dueAt: noon.now + DAY };
    expect(dueCards([a, later, b], noon).map((c) => c.vocabId)).toEqual(['geres-vocab-test-002', 'geres-vocab-test-001']);
  });
});

describe('gradeOptions', () => {
  it('lässt eine falsche Antwort nie als „gewusst“ zu', () => {
    expect(gradeOptions('wrong')).toEqual({ allowed: ['again'], suggested: 'again' });
    expect(gradeOptions('empty').allowed).toEqual(['again']);
    expect(gradeOptions('skipped').allowed).toEqual(['again']);
    expect(gradeOptions('spelling').allowed).toEqual(['again', 'hard']);
    expect(gradeOptions('incomplete').allowed).toEqual(['again', 'hard']);
    expect(gradeOptions('correct')).toEqual({ allowed: ['hard', 'good'], suggested: 'good' });
  });
});

describe('Wiederholungssitzung', () => {
  const ids = ['geres-vocab-test-001', 'geres-vocab-test-002'];
  const cards = ensureCards([], ids, noon);
  const start = () => startSession({ id: 's1', mode: 'due', label: 'Fällige Karten', cardIds: cards.map((c) => c.cardId), t: noon });

  it('geht Karte für Karte durch und endet nach der letzten', () => {
    let session = start();
    expect(cards).toHaveLength(4); // 2 Vokabeln × 2 Richtungen
    expect(currentCardId(session)).toBe(cards[0]?.cardId);
    expect(remainingCount(session)).toBe(4);
    cards.forEach((card, i) => {
      expect(currentCardId(session)).toBe(card.cardId);
      const out = applyReview({ session, card, grade: 'good', verdict: 'correct', t: noon });
      session = out.session;
      expect(out.log).toMatchObject({ cardId: card.cardId, grade: 'good', boxBefore: 0, boxAfter: 1 });
      expect(session.answered).toBe(i + 1);
      expect(session.status).toBe(i === cards.length - 1 ? 'finished' : 'active');
    });
    expect(session.endedAt).toBe(noon.now);
    expect(currentCardId(session)).toBeNull();
  });

  it('„erneut“ hängt die Karte hinten wieder an – höchstens begrenzt oft, damit die Sitzung endet', () => {
    let session = startSession({ id: 's2', mode: 'due', label: 'x', cardIds: [cards[0]!.cardId], t: noon });
    let card = cards[0]!;
    let reviews = 0;
    while (session.status === 'active' && reviews < 20) {
      const out = applyReview({ session, card, grade: 'again', verdict: 'wrong', t: noon });
      session = out.session;
      card = out.card;
      reviews += 1;
    }
    expect(session.status).toBe('finished');
    expect(reviews).toBe(MAX_REPEATS_PER_CARD + 1);
    expect(session.queue).toHaveLength(MAX_REPEATS_PER_CARD + 1);
    expect(card.box).toBe(0);
  });

  it('startSession entfernt doppelte Karten und begrenzt Länge und Beschriftung (Sitzung bleibt gültig speicherbar)', () => {
    const a = cards[0]!.cardId;
    const b = cards[1]!.cardId;
    expect(startSession({ id: 'd', mode: 'selection', label: 'x', cardIds: [a, b, a, b, a], t: noon }).queue).toEqual([a, b]);
    const many = Array.from({ length: MAX_SESSION_CARDS + 50 }, (_, i) => `geres-vocab-test-${String(i + 1).padStart(3, '0')}:de-es`);
    expect(startSession({ id: 'm', mode: 'selection', label: 'x', cardIds: many, t: noon }).queue).toHaveLength(MAX_SESSION_CARDS);
    expect(startSession({ id: 'l', mode: 'selection', label: 'ä'.repeat(500), cardIds: [a], t: noon }).label).toHaveLength(MAX_LABEL_CHARS);
  });

  it('„erneut“ hängt nie über die Warteschlangen-Obergrenze hinaus an', () => {
    const filler = Array.from({ length: MAX_QUEUE_LENGTH }, (_, i) => `geres-vocab-test-${String(i + 1).padStart(4, '0')}:de-es`);
    const session = { ...start(), queue: filler, index: 0 };
    const out = applyReview({ session, card: cards[0]!, grade: 'again', verdict: 'wrong', t: noon });
    expect(out.session.queue).toHaveLength(MAX_QUEUE_LENGTH);
  });

  it('eine abgebrochene Sitzung bleibt nachvollziehbar', () => {
    const aborted = abortSession(start(), at(noon, MINUTE));
    expect(aborted).toMatchObject({ status: 'aborted', endedAt: noon.now + MINUTE });
    expect(currentCardId(aborted)).toBeNull();
    expect(abortSession(aborted, at(noon, 2 * MINUTE)).endedAt).toBe(noon.now + MINUTE);
  });

  it('makeCardId ist die Brücke zwischen Karten und Vokabeln', () => {
    expect(makeCardId('geres-vocab-test-001', 'es-de')).toBe('geres-vocab-test-001:es-de');
  });
});
