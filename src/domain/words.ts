/** Wort-Tokenisierung für spanische Texte (Glossar, lexikalische Inhaltsprüfung). */
export interface WordToken {
  text: string;
  start: number;
  end: number;
  isWord: boolean;
  /** Kleingeschrieben, NFC – Schlüssel für das Glossar. Leer bei Nicht-Wörtern. */
  key: string;
}

const WORD = /[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*|\d+(?:[.,:]\d+)*/gu;

export function normalizeKey(word: string): string {
  return word.normalize('NFC').toLocaleLowerCase('es');
}

/** Zerlegt in Wörter und Zwischenstücke (Leerzeichen, Satzzeichen), lückenlos. */
export function tokenize(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  let last = 0;
  for (const m of text.matchAll(WORD)) {
    const start = m.index ?? 0;
    if (start > last) {
      tokens.push({ text: text.slice(last, start), start: last, end: start, isWord: false, key: '' });
    }
    const raw = m[0];
    tokens.push({ text: raw, start, end: start + raw.length, isWord: true, key: normalizeKey(raw) });
    last = start + raw.length;
  }
  if (last < text.length) {
    tokens.push({ text: text.slice(last), start: last, end: text.length, isWord: false, key: '' });
  }
  return tokens;
}

export function wordKeys(text: string): string[] {
  return tokenize(text).filter((t) => t.isWord).map((t) => t.key);
}

export function countWords(text: string): number {
  return tokenize(text).filter((t) => t.isWord).length;
}
