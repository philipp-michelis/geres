/**
 * Tastaturbewegung im Lesetext: Pfeiltasten wechseln zwischen Wörtern, ein Tab-Stopp je Absatz.
 * Reine Rechnung ohne DOM (testbar). `counts[i]` ist die Zahl der Wörter von Absatz i.
 */
export interface ReaderPos {
  block: number;
  word: number;
}

export type ReaderKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';

export const READER_KEYS: readonly string[] = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];

export function isReaderKey(key: string): key is ReaderKey {
  return READER_KEYS.includes(key);
}

/** Erster Absatz mit mindestens einem Wort ab `from` in Richtung `step` (−1/+1); `-1`, wenn es keinen gibt. */
function blockWithWords(counts: readonly number[], from: number, step: 1 | -1): number {
  for (let b = from; b >= 0 && b < counts.length; b += step) if ((counts[b] ?? 0) > 0) return b;
  return -1;
}

/**
 * Neue Position nach einer Taste:
 *  ← / →  ein Wort zurück / vor (über Absatzgrenzen hinweg, damit der Lesefluss nicht bricht)
 *  ↑ / ↓  erstes Wort des vorigen / nächsten Absatzes
 *  Home / End  erstes / letztes Wort des Absatzes
 * Am Anfang bzw. Ende des Textes bleibt die Position unverändert.
 */
export function movePos(counts: readonly number[], pos: ReaderPos, key: ReaderKey): ReaderPos {
  const words = counts[pos.block] ?? 0;
  switch (key) {
    case 'ArrowRight': {
      if (pos.word + 1 < words) return { block: pos.block, word: pos.word + 1 };
      const b = blockWithWords(counts, pos.block + 1, 1);
      return b < 0 ? pos : { block: b, word: 0 };
    }
    case 'ArrowLeft': {
      if (pos.word > 0) return { block: pos.block, word: pos.word - 1 };
      const b = blockWithWords(counts, pos.block - 1, -1);
      return b < 0 ? pos : { block: b, word: (counts[b] as number) - 1 };
    }
    case 'ArrowDown': {
      const b = blockWithWords(counts, pos.block + 1, 1);
      return b < 0 ? pos : { block: b, word: 0 };
    }
    case 'ArrowUp': {
      const b = blockWithWords(counts, pos.block - 1, -1);
      return b < 0 ? pos : { block: b, word: 0 };
    }
    case 'Home':
      return words > 0 ? { block: pos.block, word: 0 } : pos;
    case 'End':
      return words > 0 ? { block: pos.block, word: words - 1 } : pos;
  }
}

/** Ist die Position ein gültiges Wort? (Schutz gegen veraltete Indizes nach Textwechsel.) */
export function clampPos(counts: readonly number[], pos: ReaderPos): ReaderPos {
  const block = Math.min(Math.max(pos.block, 0), Math.max(counts.length - 1, 0));
  const words = counts[block] ?? 0;
  return { block, word: Math.min(Math.max(pos.word, 0), Math.max(words - 1, 0)) };
}
