import { describe, expect, it } from 'vitest';
import { course } from '../content/index.ts';
import { parseCardId } from './ids.ts';
import type { CardState, ReviewLogEntry } from './learning-types.ts';
import { ensureCards, reviewCard } from './srs.ts';
import { DAY, MINUTE, type TimeContext } from './time.ts';
import {
  cardPhase, countByPhase, difficultCards, filterCards, foldForSearch, interleaveCards, nextDueAt, searchVocab, summarizeSession,
} from './vocab-stats.ts';

// 2026-03-10 14:30 lokal (CET)
const noon: TimeContext = { now: Date.UTC(2026, 2, 10, 13, 30), tzOffsetMin: 60 };
const at = (t: TimeContext, deltaMs: number): TimeContext => ({ ...t, now: t.now + deltaMs });

const V1 = 'geres-vocab-test-001';
const V2 = 'geres-vocab-test-002';
const V3 = 'geres-vocab-test-003';

function cardsFor(ids: string[]): CardState[] {
  return ensureCards([], ids, noon);
}
const card = (cards: CardState[], id: string, dir: 'de-es' | 'es-de'): CardState => cards.find((c) => c.cardId === `${id}:${dir}`) as CardState;

describe('Kartenphasen: neu · fällig · heute bearbeitet · später', () => {
  it('eine nie bewertete Karte ist „neu“ – obwohl sie terminlich sofort fällig wäre', () => {
    const [c] = cardsFor([V1]);
    expect(c!.dueAt).toBeLessThanOrEqual(noon.now);
    expect(cardPhase(c!, noon)).toBe('new');
  });

  it('nach „gut“: heute bearbeitet, am Folgetag fällig, davor weder neu noch fällig', () => {
    const [c] = cardsFor([V1]);
    const good = reviewCard(c!, 'good', noon);
    expect(cardPhase(good, noon)).toBe('today');
    expect(cardPhase(good, at(noon, 2 * DAY))).toBe('due');
  });

  it('nach „erneut“: kurz „heute bearbeitet“, nach 10 Minuten wieder fällig', () => {
    const [c] = cardsFor([V1]);
    const again = reviewCard(c!, 'again', noon);
    expect(cardPhase(again, at(noon, 5 * MINUTE))).toBe('today');
    expect(cardPhase(again, at(noon, 11 * MINUTE))).toBe('due');
  });

  it('später: an einem früheren Tag bewertet und noch nicht wieder dran', () => {
    const [c] = cardsFor([V1]);
    const good = reviewCard(reviewCard(c!, 'good', noon), 'good', at(noon, 2 * DAY)); // Box 2 → in 3 Tagen
    expect(cardPhase(good, at(noon, 2 * DAY + 3 * 60 * MINUTE))).toBe('today');
    expect(cardPhase(good, at(noon, 3 * DAY))).toBe('later');
  });
});

describe('Zählen je Richtung und Lektion (Regression: Zähler und Button stimmten nicht überein)', () => {
  const all = cardsFor([V1, V2, V3]);
  // V1 de-es bewertet (heute), V2 es-de lange her und wieder fällig
  const cards = all.map((c) => {
    if (c.cardId === `${V1}:de-es`) return reviewCard(c, 'good', noon);
    if (c.cardId === `${V2}:es-de`) return { ...reviewCard(c, 'good', at(noon, -10 * DAY)), dueAt: noon.now - DAY };
    return c;
  });

  it('beide Richtungen', () => {
    expect(countByPhase(cards, noon)).toEqual({ new: 4, due: 1, today: 1, later: 0, total: 6 });
  });

  it('nur de-es / nur es-de – der Zähler entspricht genau dem, was der Button übt', () => {
    expect(countByPhase(cards, noon, { direction: 'de-es' })).toEqual({ new: 2, due: 0, today: 1, later: 0, total: 3 });
    expect(countByPhase(cards, noon, { direction: 'es-de' })).toEqual({ new: 2, due: 1, today: 0, later: 0, total: 3 });
  });

  it('nach Vokabelmenge (Lektion) gefiltert', () => {
    const only = new Set([V2, V3]);
    expect(countByPhase(cards, noon, { vocabIds: only }).total).toBe(4);
    expect(countByPhase(cards, noon, { vocabIds: only, direction: 'es-de' })).toEqual({ new: 1, due: 1, today: 0, later: 0, total: 2 });
    expect(filterCards(cards, { vocabIds: only, direction: 'de-es' }).map((c) => c.cardId)).toEqual([`${V2}:de-es`, `${V3}:de-es`]);
  });

  it('nextDueAt: früheste künftige Fälligkeit', () => {
    expect(nextDueAt(cards, noon)).not.toBeNull();
    expect(nextDueAt(cards, noon)).toBeGreaterThan(noon.now);
    expect(nextDueAt(cardsFor([V1]), noon)).toBeNull();
  });
});

describe('schwierige Karten', () => {
  const base = cardsFor([V1, V2, V3]);
  const log = (c: CardState, grade: ReviewLogEntry['grade'], at: number): ReviewLogEntry => ({
    at, sessionId: 's', cardId: c.cardId, grade, verdict: grade === 'again' ? 'wrong' : 'correct', boxBefore: 0, boxAfter: 0,
  });

  it('neue Karten sind nie schwierig; „erneut“, Vergessen und „schwer“ schon', () => {
    const a = reviewCard(card(base, V1, 'de-es'), 'again', noon); // Box 0, reps 1 → schwierig
    const b = reviewCard(reviewCard(reviewCard(card(base, V2, 'de-es'), 'good', noon), 'good', noon), 'again', noon); // Fehlversuch aus Box 2
    const c = reviewCard(card(base, V3, 'de-es'), 'good', noon); // gut → nicht schwierig
    const d = card(base, V3, 'es-de'); // neu
    const result = difficultCards([a, b, c, d], [log(a, 'again', noon.now), log(c, 'good', noon.now)]);
    expect(result.map((r) => r.card.cardId)).toEqual([b.cardId, a.cardId]); // mit Vergessen zuerst
    expect(result[0]?.reasons).toContain('lapse');
  });

  it('eine zuletzt mit „schwer“ bewertete Karte zählt, auch ohne Fehlversuch', () => {
    const c = reviewCard(reviewCard(card(base, V1, 'es-de'), 'good', noon), 'good', noon);
    expect(difficultCards([c], [])).toEqual([]);
    expect(difficultCards([c], [log(c, 'hard', noon.now)])[0]?.reasons).toEqual(['last-hard']);
    // ein späteres „gut“ entlastet die Karte wieder
    expect(difficultCards([c], [log(c, 'hard', noon.now), log(c, 'good', noon.now + 1)])).toEqual([]);
  });
});

describe('Sitzungsergebnis je Karte (nicht je Bewertungsereignis)', () => {
  const entry = (cardId: string, grade: ReviewLogEntry['grade'], at: number, sessionId = 's1'): ReviewLogEntry => ({
    at, sessionId, cardId, grade, verdict: 'correct', boxBefore: 0, boxAfter: 1,
  });

  it('zählt Karten, nicht Ereignisse; „erneut“ und später „gut“ bleibt ein Fehler zum Nachüben', () => {
    const log = [
      entry('geres-vocab-test-001:de-es', 'again', 1),
      entry('geres-vocab-test-002:de-es', 'good', 2),
      entry('geres-vocab-test-003:de-es', 'hard', 3),
      entry('geres-vocab-test-001:de-es', 'good', 4), // dieselbe Karte nochmals
      entry('geres-vocab-test-001:es-de', 'good', 5, 'andere-sitzung'),
    ];
    const s = summarizeSession({ id: 's1' }, log);
    expect(s).toMatchObject({ cards: 3, answers: 4, solid: 1, hard: 1, missed: 1 });
    expect(s.retryCardIds).toEqual(['geres-vocab-test-001:de-es', 'geres-vocab-test-003:de-es']);
    expect(s.lastGrade.get('geres-vocab-test-001:de-es')).toBe('good');
  });

  it('eine leere Sitzung ergibt eine leere Auswertung', () => {
    expect(summarizeSession({ id: 'x' }, [])).toMatchObject({ cards: 0, answers: 0, retryCardIds: [] });
  });
});

describe('interleaveCards', () => {
  const ids = (n: number) => Array.from({ length: n }, (_, i) => `geres-vocab-test-${String(i + 1).padStart(3, '0')}`).flatMap((v) => [`${v}:de-es`, `${v}:es-de`]);
  const vocabOf = (id: string) => parseCardId(id)?.vocabId;
  const neighbours = (order: string[]) => order.some((id, i) => i > 0 && vocabOf(id) === vocabOf(order[i - 1] as string));

  it('ist deterministisch, enthält jede Karte genau einmal und ändert die Eingabe nicht', () => {
    const input = ids(10);
    const copy = [...input];
    const a = interleaveCards(input, 'seed-1');
    expect(a).toEqual(interleaveCards(input, 'seed-1'));
    expect(a).not.toEqual(interleaveCards(input, 'seed-2'));
    expect([...a].sort()).toEqual([...input].sort());
    expect(input).toEqual(copy);
  });

  it('trennt die beiden Richtungen derselben Vokabel für viele Seeds und Größen', () => {
    for (const n of [2, 3, 4, 5, 8, 20, 49]) {
      for (let seed = 0; seed < 40; seed += 1) {
        expect(neighbours(interleaveCards(ids(n), seed)), `n=${n} seed=${seed}`).toBe(false);
      }
    }
  });

  it('einzelne Karten, Duplikate und nur zwei Karten derselben Vokabel bleiben unproblematisch', () => {
    expect(interleaveCards([], 1)).toEqual([]);
    expect(interleaveCards(['geres-vocab-test-001:de-es'], 1)).toEqual(['geres-vocab-test-001:de-es']);
    expect(interleaveCards(['geres-vocab-test-001:de-es', 'geres-vocab-test-001:de-es'], 1)).toHaveLength(1);
    expect(interleaveCards(ids(1), 1)).toHaveLength(2); // unvermeidbar benachbart, aber vollständig
  });
});

describe('searchVocab', () => {
  const find = (q: string) => searchVocab(course.vocab, q).map((v) => v.es);

  it('leere Suche liefert alles in Kursreihenfolge', () => {
    expect(searchVocab(course.vocab, '  ').map((v) => v.id)).toEqual(course.vocab.map((v) => v.id));
  });

  it('findet Spanisch und Deutsch, mit und ohne Akzente/Umlaute/ß', () => {
    expect(find('habitacion')).toContain('la habitación');
    expect(find('habitación')).toContain('la habitación');
    expect(find('HABITACIÓN')).toContain('la habitación');
    expect(find('kueche')).toContain('la cocina'); // acceptDe „kueche“ und gefaltet „kuche“ vs. „küche“ → Falte beidseitig
    expect(find('kuche')).toContain('la cocina');
    expect(find('Küche')).toContain('la cocina');
    expect(find('zimmer')).toContain('la habitación');
    expect(find('universitat')).toContain('la universidad');
    expect(find('nino')).toEqual(find('niño'));
  });

  it('findet Beugungs- und Pluralformen', () => {
    expect(find('soy')).toContain('ser');
    expect(find('eres')).toContain('ser');
    expect(find('trabajamos')).toContain('trabajar');
    expect(find('habitaciones')[0]).toBe('la habitación');
    expect(find('estás')).toContain('estar');
  });

  it('ignoriert führende Artikel und findet Wortanfänge, auch mehrere Suchwörter', () => {
    expect(find('la habitacion')[0]).toBe('la habitación');
    expect(find('habita')[0]).toBe('la habitación');
    expect(find('que hora')).toContain('¿qué hora es?');
    expect(find('cerca de')[0]).toBe('cerca de');
  });

  it('ordnet: genaue Treffer vor Wortanfang vor „irgendwo im Eintrag“, Hauptangabe vor Variante', () => {
    const r = searchVocab(course.vocab, 'ser').map((v) => v.es);
    expect(r[0]).toBe('ser'); // genau
    const hora = searchVocab(course.vocab, 'hora').map((v) => v.es);
    expect(hora.indexOf('¿qué hora es?')).toBeGreaterThanOrEqual(0);
  });

  it('findet nichts Unsinniges', () => {
    expect(find('xyzzy')).toEqual([]);
  });

  it('foldForSearch faltet Akzente, Tilde, Umlaute und ß', () => {
    expect(foldForSearch('Año Ärger Straße ¿Qué?')).toBe('ano arger strasse ¿que?');
  });
});
