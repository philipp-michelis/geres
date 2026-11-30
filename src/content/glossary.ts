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
