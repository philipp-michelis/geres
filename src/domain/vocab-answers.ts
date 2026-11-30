import type { AnswerSpec, VocabEntry } from './content-types.ts';
import type { Direction } from './ids.ts';
import { wordKeys } from './words.ts';

/** Prompt und Antwortregeln für eine Vokabelkarte. Aktiver Abruf: Die Antwort wird eingetippt. */

const ARTICLES = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas']);

export interface VocabPrompt {
  /** Was angezeigt wird. */
  show: string;
  showLang: 'de' | 'es';
  /** In welcher Sprache geantwortet wird. */
  answerLang: 'de' | 'es';
  /** Musteranzeige nach der Antwort. */
  reveal: string;
}

export function vocabPrompt(entry: VocabEntry, direction: Direction): VocabPrompt {
  return direction === 'de-es'
    ? { show: entry.de, showLang: 'de', answerLang: 'es', reveal: entry.es }
    : { show: entry.es, showLang: 'es', answerLang: 'de', reveal: entry.de };
}

export function vocabAnswerSpec(entry: VocabEntry, direction: Direction): AnswerSpec {
  if (direction === 'es-de') {
    return { accepted: entry.acceptDe, policy: { accents: 'required', case: 'ignore', punctuation: 'ignore' } };
  }
  const nearMisses: { text: string; message: string }[] = [];
  if (entry.pos === 'nomen') {
    for (const a of entry.acceptEs) {
      const keys = wordKeys(a);
      if (keys.length > 1 && ARTICLES.has(keys[0] as string)) {
        nearMisses.push({
          text: keys.slice(1).join(' '),
          message: `Das Wort stimmt. Schreibe Nomen aber mit Artikel, denn das Genus gehört zum Wort: «${entry.es}».`,
        });
      }
    }
  }
  return {
    accepted: entry.acceptEs,
    ...(nearMisses.length ? { nearMisses } : {}),
    policy: { accents: 'required', case: 'ignore', punctuation: 'ignore' },
  };
}
