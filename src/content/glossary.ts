import type { VocabEntry } from '../domain/content-types.ts';
import { wordKeys } from '../domain/words.ts';
import type { CourseIndex } from './indexes.ts';

/**
 * Glossar-Nachschlagen für einen Lesetext. Zwei Regeln halten das Glossar ehrlich:
 *  1. Es zeigt nur Einträge aus der Lektion des Textes oder früheren Lektionen (Progression).
 *  2. Mehrwort-Wendungen („y media“, „cerca de“) erscheinen nur, wenn sie im Text wirklich
 *     zusammenhängend vorkommen – nicht schon, weil ein Bestandteil („y“, „de“) vorkommt.
 */

function containsSequence(haystack: readonly string[], needle: readonly string[]): boolean {
  if (needle.length === 0) return false;
  for (let i = 0; i + needle.length <= haystack.length; i += 1) {
    if (needle.every((k, j) => haystack[i + j] === k)) return true;
  }
  return false;
}

/** Kommt der Eintrag im Text vor? `textKeys` sind die kleingeschriebenen Wörter des Textes in Reihenfolge. */
export function entryOccursIn(entry: VocabEntry, textKeys: readonly string[]): boolean {
  const alternatives = entry.es.split('/').map((alt) => wordKeys(alt));
  const isPhrase = entry.pos !== 'nomen' && alternatives.some((a) => a.length > 1);
  if (isPhrase) return alternatives.some((a) => containsSequence(textKeys, a));
  return textKeys.some((k) => entry.forms.includes(k));
}

export function vocabLessonNumber(index: CourseIndex, entry: VocabEntry): number {
  return index.lessonById.get(entry.lessonId)?.number ?? Number.POSITIVE_INFINITY;
}

/** Glossareinträge für ein angeklicktes Wort eines Textes (Einzelwörter zuerst). */
export function lookupInText(index: CourseIndex, lessonNo: number, textKeys: readonly string[], key: string): VocabEntry[] {
  return (index.glossary.get(key) ?? [])
    .map((id) => index.vocabById.get(id))
    .filter((v): v is VocabEntry => v !== undefined && vocabLessonNumber(index, v) <= lessonNo && entryOccursIn(v, textKeys));
}

/** Alle Wörter und Wendungen eines Textes in Reihenfolge ihres ersten Vorkommens. */
export function wordsInText(index: CourseIndex, lessonNo: number, textKeys: readonly string[]): VocabEntry[] {
  const seen = new Set<string>();
  const out: VocabEntry[] = [];
  for (const key of textKeys) {
    for (const v of lookupInText(index, lessonNo, textKeys, key)) {
      if (!seen.has(v.id)) {
        seen.add(v.id);
        out.push(v);
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------- Nachschlagen an einer Textstelle

/** Wortbereich innerhalb EINES Absatzes (Indizes der Wörter, beide Grenzen eingeschlossen). */
export interface WordSpan {
  from: number;
  to: number;
}

export interface LookupAtResult {
  /** Passende Einträge: längere Wendungen zuerst, dann Einzelwörter. */
  entries: VocabEntry[];
  /** Hervorzuhebender Bereich: die Wendung des ersten Eintrags oder das angeklickte Wort. */
  span: WordSpan;
}

/** Mehrwort-Wendung (Nomen mit Artikel zählen nicht dazu). */
export function isPhraseEntry(entry: VocabEntry): boolean {
  return entry.pos !== 'nomen' && entry.es.split('/').some((alt) => wordKeys(alt).length > 1);
}

/** Alle Stellen eines Absatzes, an denen eine Wendung (in einer ihrer Schreibweisen) zusammenhängend steht. */
export function phraseSpansFor(entry: VocabEntry, blockKeys: readonly string[]): WordSpan[] {
  const spans: WordSpan[] = [];
  for (const alt of entry.es.split('/')) {
    const needle = wordKeys(alt);
    if (needle.length < 2) continue;
    for (let i = 0; i + needle.length <= blockKeys.length; i += 1) {
      if (needle.every((k, j) => blockKeys[i + j] === k)) spans.push({ from: i, to: i + needle.length - 1 });
    }
  }
  return spans;
}

/**
 * Nachschlagen an der Klickposition. Anders als `lookupInText` wird nur der ANGEKLICKTE ABSATZ betrachtet:
 * Eine Wendung erscheint nur, wenn sie dort zusammenhängend steht UND das angeklickte Wort enthält.
 * Dadurch öffnet „y“ in „Son las doce y media“ „y media“, aber „y“ in „Marta y Lukas“ nur die Konjunktion.
 */
export function lookupAt(index: CourseIndex, lessonNo: number, blockKeys: readonly string[], wordIdx: number): LookupAtResult {
  const key = blockKeys[wordIdx];
  const single: WordSpan = { from: wordIdx, to: wordIdx };
  if (key === undefined) return { entries: [], span: single };
  const hits: { entry: VocabEntry; span: WordSpan; order: number }[] = [];
  (index.glossary.get(key) ?? []).forEach((id, order) => {
    const entry = index.vocabById.get(id);
    if (!entry || vocabLessonNumber(index, entry) > lessonNo) return;
    if (isPhraseEntry(entry)) {
      const covering = phraseSpansFor(entry, blockKeys)
        .filter((s) => s.from <= wordIdx && wordIdx <= s.to)
        .sort((a, b) => b.to - b.from - (a.to - a.from));
      if (covering[0]) hits.push({ entry, span: covering[0], order });
    } else if (entry.forms.includes(key)) {
      hits.push({ entry, span: single, order });
    }
  });
  hits.sort((a, b) => b.span.to - b.span.from - (a.span.to - a.span.from) || a.order - b.order);
  const first = hits[0];
  return { entries: hits.map((h) => h.entry), span: first ? first.span : single };
}

export interface Occurrence extends WordSpan {
  block: number;
}

/** Erstes Vorkommen eines Eintrags im Text (für die Wortliste); bei Wendungen der ganze Bereich. */
export function firstOccurrence(entry: VocabEntry, blocksKeys: readonly (readonly string[])[]): Occurrence | null {
  for (let block = 0; block < blocksKeys.length; block += 1) {
    const keys = blocksKeys[block] as readonly string[];
    if (isPhraseEntry(entry)) {
      const span = phraseSpansFor(entry, keys).sort((a, b) => a.from - b.from)[0];
      if (span) return { block, ...span };
    } else {
      const i = keys.findIndex((k) => entry.forms.includes(k));
      if (i >= 0) return { block, from: i, to: i };
    }
  }
  return null;
}

export interface TextWord {
  entry: VocabEntry;
  /** Erstes Vorkommen im Text (bei Wendungen der ganze Bereich). */
  occurrence: Occurrence;
}

/**
 * Alle Wörter und Wendungen eines Textes in Reihenfolge ihres ersten Vorkommens – je Eintrag mit Textstelle.
 * Wie `lookupAt` nur innerhalb der Absätze und nur für Einträge dieser oder früherer Lektionen.
 */
export function textWords(index: CourseIndex, lessonNo: number, blocksKeys: readonly (readonly string[])[]): TextWord[] {
  const seen = new Set<string>();
  const out: TextWord[] = [];
  blocksKeys.forEach((keys, block) => {
    keys.forEach((_key, word) => {
      for (const entry of lookupAt(index, lessonNo, keys, word).entries) {
        if (seen.has(entry.id)) continue;
        seen.add(entry.id);
        out.push({ entry, occurrence: firstOccurrence(entry, blocksKeys) ?? { block, from: word, to: word } });
      }
    });
  });
  return out;
}
