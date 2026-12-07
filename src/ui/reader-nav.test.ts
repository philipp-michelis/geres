import { describe, expect, it } from 'vitest';
import { clampPos, isReaderKey, movePos } from './reader-nav.ts';

const counts = [3, 0, 2, 4]; // Absatz 1 hat keine Wörter

describe('Lesetext: Tastaturbewegung', () => {
  it('→ und ← wechseln das Wort und gehen über Absatzgrenzen (leere Absätze werden übersprungen)', () => {
    expect(movePos(counts, { block: 0, word: 0 }, 'ArrowRight')).toEqual({ block: 0, word: 1 });
    expect(movePos(counts, { block: 0, word: 2 }, 'ArrowRight')).toEqual({ block: 2, word: 0 });
    expect(movePos(counts, { block: 2, word: 0 }, 'ArrowLeft')).toEqual({ block: 0, word: 2 });
    expect(movePos(counts, { block: 3, word: 0 }, 'ArrowLeft')).toEqual({ block: 2, word: 1 });
  });

  it('am Textanfang und -ende bleibt die Position', () => {
    expect(movePos(counts, { block: 0, word: 0 }, 'ArrowLeft')).toEqual({ block: 0, word: 0 });
    expect(movePos(counts, { block: 3, word: 3 }, 'ArrowRight')).toEqual({ block: 3, word: 3 });
    expect(movePos(counts, { block: 0, word: 1 }, 'ArrowUp')).toEqual({ block: 0, word: 1 });
    expect(movePos(counts, { block: 3, word: 2 }, 'ArrowDown')).toEqual({ block: 3, word: 2 });
  });

  it('↑ und ↓ springen zum ersten Wort des vorigen/nächsten Absatzes', () => {
    expect(movePos(counts, { block: 0, word: 2 }, 'ArrowDown')).toEqual({ block: 2, word: 0 });
    expect(movePos(counts, { block: 3, word: 2 }, 'ArrowUp')).toEqual({ block: 2, word: 0 });
  });

  it('Home/End: erstes und letztes Wort des Absatzes', () => {
    expect(movePos(counts, { block: 3, word: 1 }, 'Home')).toEqual({ block: 3, word: 0 });
    expect(movePos(counts, { block: 3, word: 1 }, 'End')).toEqual({ block: 3, word: 3 });
    expect(movePos(counts, { block: 1, word: 0 }, 'End')).toEqual({ block: 1, word: 0 });
  });

  it('clampPos begrenzt veraltete Positionen', () => {
    expect(clampPos(counts, { block: 9, word: 9 })).toEqual({ block: 3, word: 3 });
    expect(clampPos(counts, { block: -1, word: -4 })).toEqual({ block: 0, word: 0 });
    expect(clampPos([], { block: 2, word: 2 })).toEqual({ block: 0, word: 0 });
  });

  it('erkennt nur Bewegungstasten', () => {
    expect(isReaderKey('ArrowLeft')).toBe(true);
    expect(isReaderKey('Enter')).toBe(false);
    expect(isReaderKey('Tab')).toBe(false);
  });
});
