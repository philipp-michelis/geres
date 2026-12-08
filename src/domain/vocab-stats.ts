import type { Direction } from './ids.ts';
import { parseCardId } from './ids.ts';
import type { CardState, ReviewLogEntry, ReviewSession } from './learning-types.ts';
import { isCardDue } from './srs.ts';
import { startOfLocalDay, type TimeContext } from './time.ts';
import type { VocabEntry } from './content-types.ts';

/**
 * Reine Auswertungen für den Vokabeltrainer (Zählen, schwierige Karten, Sitzungsergebnis, Reihenfolge, Suche).
 * Sie benutzen ausschließlich den vorhandenen einfachen Scheduler und die vorhandenen Datensätze – es gibt kein
 * zweites Wiederholungssystem und keine zusätzlichen gespeicherten Felder.
 */

// ---------------------------------------------------------------- Phasen

/**
 * Wo steht eine Karte? Die Phasen schließen sich aus; die Reihenfolge der Prüfung ist die Priorität:
 *  - `new`: noch nie bewertet (reps = 0). Neue Karten sind terminlich sofort „fällig“, werden aber getrennt gezählt.
 *  - `due`: schon bewertet und jetzt wieder dran.
 *  - `today`: heute (lokaler Tag) bewertet und noch nicht wieder dran.
 *  - `later`: an einem früheren Tag bewertet, erst später wieder dran.
 */
export type CardPhase = 'new' | 'due' | 'today' | 'later';

export function cardPhase(card: CardState, t: TimeContext): CardPhase {
  if (card.reps === 0) return 'new';
  if (isCardDue(card, t)) return 'due';
  if (card.lastReviewedAt !== undefined && card.lastReviewedAt >= startOfLocalDay(t.now, t.tzOffsetMin)) return 'today';
  return 'later';
}

export interface PhaseCounts {
  new: number;
  due: number;
  today: number;
  later: number;
  total: number;
}

export interface CardFilter {
  /** Nur diese Richtung; ohne Angabe beide. */
  direction?: Direction | undefined;
  /** Nur Karten dieser Vokabeln (z. B. einer Lektion); ohne Angabe alle. */
  vocabIds?: ReadonlySet<string> | undefined;
}

export function filterCards(cards: readonly CardState[], filter: CardFilter = {}): CardState[] {
  return cards.filter((c) => (!filter.direction || c.direction === filter.direction) && (!filter.vocabIds || filter.vocabIds.has(c.vocabId)));
}

export function countByPhase(cards: readonly CardState[], t: TimeContext, filter: CardFilter = {}): PhaseCounts {
  const counts: PhaseCounts = { new: 0, due: 0, today: 0, later: 0, total: 0 };
  for (const card of filterCards(cards, filter)) {
    counts[cardPhase(card, t)] += 1;
    counts.total += 1;
  }
  return counts;
}

/** Früheste künftige Fälligkeit unter den Karten (nach `t.now`); `null`, wenn keine Karte mehr aussteht. */
export function nextDueAt(cards: readonly CardState[], t: TimeContext): number | null {
  let next: number | null = null;
  for (const c of cards) {
    if (c.dueAt > t.now && (next === null || c.dueAt < next)) next = c.dueAt;
  }
  return next;
}

// ---------------------------------------------------------------- Schwierige Karten

export interface DifficultCard {
  card: CardState;
  /** Warum die Karte als schwierig gilt (für die Anzeige). */
  reasons: ('lapse' | 'again-now' | 'last-again' | 'last-hard')[];
}

function lastLogByCard(log: readonly ReviewLogEntry[]): Map<string, ReviewLogEntry> {
  const last = new Map<string, ReviewLogEntry>();
  for (const entry of log) {
    const prev = last.get(entry.cardId);
    if (!prev || entry.at >= prev.at) last.set(entry.cardId, entry);
  }
  return last;
}

/**
 * Karten, die bereits bewertet wurden und Mühe machen: schon einmal „vergessen“ (Fehlversuch aus Box ≥ 1),
 * aktuell in Box 0 nach „erneut“ oder zuletzt mit „erneut“/„schwer“ bewertet. Schwerste zuerst.
 * Neue Karten (nie bewertet) gelten nie als schwierig. Kein zusätzliches gespeichertes Feld nötig.
 */
export function difficultCards(cards: readonly CardState[], log: readonly ReviewLogEntry[]): DifficultCard[] {
  const last = lastLogByCard(log);
  const out: DifficultCard[] = [];
  for (const card of cards) {
    if (card.reps === 0) continue;
    const reasons: DifficultCard['reasons'] = [];
    if (card.lapses > 0) reasons.push('lapse');
    if (card.box === 0) reasons.push('again-now');
    const l = last.get(card.cardId);
    if (l?.grade === 'again') reasons.push('last-again');
    else if (l?.grade === 'hard') reasons.push('last-hard');
    if (reasons.length > 0) out.push({ card, reasons });
  }
  return out.sort(
    (a, b) => b.card.lapses - a.card.lapses || a.card.box - b.card.box || a.card.cardId.localeCompare(b.card.cardId),
  );
}

// ---------------------------------------------------------------- Sitzungsergebnis

export interface SessionSummary {
  /** Verschiedene Karten, die in der Sitzung bewertet wurden. */
  cards: number;
  /** Einzelne Bewertungen (eine Karte kann mehrfach vorkommen, wenn sie „erneut“ kam). */
  answers: number;
  /** Karten ohne „erneut“ und ohne „schwer“ – beim ersten Mal wie bei jeder Wiederholung gewusst. */
  solid: number;
  /** Karten mit mindestens einem „schwer“, aber ohne „erneut“. */
  hard: number;
  /** Karten, die mindestens einmal mit „erneut“ bewertet wurden (nicht gewusst). */
  missed: number;
  /** Karten zum gezielten Nachüben: `missed` zuerst, dann `hard`; in der Reihenfolge des ersten Auftretens. */
  retryCardIds: string[];
  /** Karten nach letzter Bewertung (je Karte genau eine). */
  lastGrade: Map<string, ReviewLogEntry['grade']>;
}

/** Wertet eine Sitzung je KARTE aus (nicht je Bewertungsereignis). */
export function summarizeSession(session: Pick<ReviewSession, 'id'>, log: readonly ReviewLogEntry[]): SessionSummary {
  const entries = log.filter((e) => e.sessionId === session.id).sort((a, b) => a.at - b.at);
  const per = new Map<string, { agains: number; hards: number; last: ReviewLogEntry['grade']; order: number }>();
  entries.forEach((e, i) => {
    const s = per.get(e.cardId) ?? { agains: 0, hards: 0, last: e.grade, order: i };
    if (e.grade === 'again') s.agains += 1;
    if (e.grade === 'hard') s.hards += 1;
    s.last = e.grade;
    per.set(e.cardId, s);
  });
  const summary: SessionSummary = {
    cards: per.size,
    answers: entries.length,
    solid: 0,
    hard: 0,
    missed: 0,
    retryCardIds: [],
    lastGrade: new Map(),
  };
  const missed: [number, string][] = [];
  const hard: [number, string][] = [];
  for (const [cardId, s] of per) {
    summary.lastGrade.set(cardId, s.last);
    if (s.agains > 0) {
      summary.missed += 1;
      missed.push([s.order, cardId]);
    } else if (s.hards > 0) {
      summary.hard += 1;
      hard.push([s.order, cardId]);
    } else summary.solid += 1;
  }
  const byOrder = (a: [number, string], b: [number, string]) => a[0] - b[0];
  summary.retryCardIds = [...missed.sort(byOrder), ...hard.sort(byOrder)].map(([, id]) => id);
  return summary;
}

// ---------------------------------------------------------------- Reihenfolge

function hashSeed(seed: string | number): number {
  const text = String(seed);
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const vocabOfCard = (cardId: string): string => parseCardId(cardId)?.vocabId ?? cardId;

/** Lässt sich der Rest so anordnen, dass keine zwei gleichen Vokabeln nebeneinander stehen (und nicht an `last`)? */
function arrangeable(counts: ReadonlyMap<string, number>, remaining: number, last: string | null): boolean {
  for (const [vocabId, count] of counts) {
    const limit = vocabId === last ? Math.floor(remaining / 2) : Math.ceil(remaining / 2);
    if (count > limit) return false;
  }
  return true;
}

/**
 * Mischt Karten deterministisch (gleicher Seed = gleiche Reihenfolge, testbar) und trennt dabei die
 * beiden Richtungen derselben Vokabel, damit die Frage nicht die Antwort der Folgekarte verrät.
 * Ist das nicht möglich (nur zwei Karten derselben Vokabel), bleibt der Rest in gemischter Reihenfolge.
 */
export function interleaveCards(cardIds: readonly string[], seed: string | number): string[] {
  const remaining = [...new Set(cardIds)];
  const random = mulberry32(hashSeed(seed));
  for (let i = remaining.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [remaining[i], remaining[j]] = [remaining[j] as string, remaining[i] as string];
  }
  const counts = new Map<string, number>();
  for (const id of remaining) counts.set(vocabOfCard(id), (counts.get(vocabOfCard(id)) ?? 0) + 1);

  // Von vorn: die erste gemischte Karte nehmen, die nicht dieselbe Vokabel wie die vorige ist und den Rest
  // noch anordenbar lässt.
  const out: string[] = [];
  let last: string | null = null;
  while (remaining.length > 0) {
    let pick = -1;
    let fallback = -1;
    for (let i = 0; i < remaining.length; i += 1) {
      const v = vocabOfCard(remaining[i] as string);
      if (v === last) continue;
      if (fallback < 0) fallback = i;
      const c = counts.get(v) as number;
      counts.set(v, c - 1);
      const ok = arrangeable(counts, remaining.length - 1, v);
      counts.set(v, c);
      if (ok) {
        pick = i;
        break;
      }
    }
    if (pick < 0) pick = fallback >= 0 ? fallback : 0;
    const [taken] = remaining.splice(pick, 1) as [string];
    const v = vocabOfCard(taken);
    counts.set(v, (counts.get(v) as number) - 1);
    out.push(taken);
    last = v;
  }
  return out;
}

// ---------------------------------------------------------------- Suche

/** Vergleichsform: NFC → NFD ohne Akzente/Umlaute/Tilde, klein, ß = ss. „ñ“ und „n“ sowie „ä“ und „a“ sind damit gleich. */
export function foldForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLocaleLowerCase('es')
    .replace(/ß/g, 'ss')
    .normalize('NFC');
}

const SEARCH_TOKEN = /[\p{L}\p{N}]+/gu;
const SEARCH_ARTICLES = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas']);

function searchTokens(text: string): string[] {
  return foldForSearch(text).match(SEARCH_TOKEN) ?? [];
}

type MatchKind = 0 | 1 | 2;

/** 0 = die ganze Angabe (ohne Artikel), 1 = Anfang der Angabe, 2 = jedes Suchwort beginnt irgendein Wort der Angabe. */
function matchField(fieldTokens: readonly string[], queryTokens: readonly string[]): MatchKind | null {
  if (fieldTokens.length === 0 || queryTokens.length === 0) return null;
  const bare = fieldTokens.length > 1 && SEARCH_ARTICLES.has(fieldTokens[0] as string) ? fieldTokens.slice(1) : fieldTokens;
  const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
  if (same(fieldTokens, queryTokens) || same(bare, queryTokens)) return 0;
  const startsWith = queryTokens.every((q, i) => (fieldTokens[i] ?? '').startsWith(q)) || queryTokens.every((q, i) => (bare[i] ?? '').startsWith(q));
  if (startsWith) return 1;
  if (queryTokens.every((q) => fieldTokens.some((f) => f.startsWith(q)))) return 2;
  return null;
}

/**
 * Sucht in spanischen und deutschen Angaben einer Vokabel, auch in zulässigen Varianten und im Kurs vorkommenden
 * Formen (z. B. „soy“ → ser, „habitaciones“ → la habitación). Groß-/Kleinschreibung, Akzente, Umlaute und ß/ss
 * werden nicht unterschieden. Treffer in Hauptangaben (es/de) stehen vor Treffern in Varianten und Formen;
 * innerhalb gleicher Güte bleibt die Kursreihenfolge.
 */
export function searchVocab(entries: readonly VocabEntry[], query: string): VocabEntry[] {
  const q = searchTokens(query);
  if (q.length === 0) return [...entries];
  const scored: { entry: VocabEntry; score: number; index: number }[] = [];
  entries.forEach((entry, index) => {
    let best: number | null = null;
    const consider = (texts: readonly string[], penalty: number) => {
      for (const text of texts) {
        for (const alt of text.split('/')) {
          const kind = matchField(searchTokens(alt), q);
          if (kind !== null && (best === null || kind + penalty < best)) best = kind + penalty;
        }
      }
    };
    consider([entry.es, entry.de], 0);
    consider([...entry.acceptEs, ...entry.acceptDe, ...(entry.plural ? [entry.plural] : [])], 3);
    // Einzelformen (soy, eres, …): jede Form für sich
    consider(entry.forms, 4);
    if (best !== null) scored.push({ entry, score: best, index });
  });
  return scored.sort((a, b) => a.score - b.score || a.index - b.index).map((s) => s.entry);
}
