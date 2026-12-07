import { describe, expect, it } from 'vitest';
import { wordKeys } from '../domain/words.ts';
import { entryOccursIn, firstOccurrence, isPhraseEntry, lookupAt, lookupInText, phraseSpansFor, textWords, wordsInText } from './glossary.ts';
import { courseIndex as index, course } from './index.ts';

const keysOf = (es: string): string[] => wordKeys(es);
const at = (lessonNo: number, es: string, word: number) => lookupAt(index, lessonNo, keysOf(es), word);
const names = (r: ReturnType<typeof lookupAt>) => r.entries.map((e) => e.es);

describe('lookupAt: Nachschlagen an der Klickposition', () => {
  it('„y“ in „doce y media“ öffnet die Wendung „y media“ und hebt beide Wörter hervor', () => {
    const es = 'A las doce y media como en la universidad.';
    const r = at(3, es, 3); // y
    expect(names(r)[0]).toBe('y media');
    expect(r.span).toEqual({ from: 3, to: 4 });
    // die Konjunktion bleibt als weiterer Treffer erreichbar
    expect(names(r)).toContain('y');
  });

  it('„y“ zwischen zwei Namen öffnet nur die Konjunktion (Wendung gehört nicht zur Stelle)', () => {
    const r = at(3, 'Elena y Lukas están en la universidad.', 1);
    expect(names(r)).toEqual(['y']);
    expect(r.span).toEqual({ from: 1, to: 1 });
  });

  it('die Wendung wird nur im selben Absatz gesucht – nicht über den ganzen Text', () => {
    // „y“ im Absatz ohne „media“, obwohl „y media“ anderswo im Text vorkommt
    const withMedia = keysOf('A las doce y media como.');
    const without = keysOf('Marta y Lukas.');
    expect(phraseSpansFor(index.vocabById.get('geres-vocab-tiempo-001')!, withMedia)).toHaveLength(1);
    expect(phraseSpansFor(index.vocabById.get('geres-vocab-tiempo-001')!, without)).toHaveLength(0);
    expect(names(lookupAt(index, 3, without, 1))).toEqual(['y']);
  });

  it('„de“ in „cerca de“ führt zur Wendung, „de“ allein zur Präposition', () => {
    const near = at(2, 'La habitación está cerca de la universidad.', 4); // de
    expect(names(near)[0]).toBe('cerca de');
    expect(near.span).toEqual({ from: 3, to: 4 });
    const plain = at(2, 'Soy de España.', 1);
    expect(names(plain)).toEqual(['de']);
  });

  it('„¿de dónde?“ wird als Wendung gefunden, wenn beide Wörter zusammenstehen', () => {
    const r = at(1, '¿De dónde eres?', 1);
    expect(names(r)[0]).toBe('¿de dónde?');
    expect(r.span).toEqual({ from: 0, to: 1 });
  });

  it('beachtet die Lektionsprogression: Einträge späterer Lektionen erscheinen nicht', () => {
    // „y media“ ist ein Lektion-3-Eintrag; in Lektion 2 darf er nicht auftauchen
    expect(names(at(2, 'A las doce y media.', 3))).toEqual(['y']);
    expect(at(1, 'Hoy es martes.', 2).entries).toEqual([]);
  });

  it('unbekannte Wörter und ungültige Positionen liefern leere Treffer', () => {
    expect(at(1, 'Xyzzy plugh.', 0).entries).toEqual([]);
    expect(lookupAt(index, 1, [], 3).entries).toEqual([]);
  });

  it('Nomen mit Artikel werden über ihre Formen gefunden (Singular und Plural)', () => {
    expect(names(at(2, 'Las habitaciones son grandes.', 1))).toEqual(['la habitación']);
  });
});

describe('firstOccurrence (Wortliste)', () => {
  const blocks = (texts: string[]) => texts.map(keysOf);
  it('liefert bei Wendungen den ganzen Bereich im ersten passenden Absatz', () => {
    const entry = index.vocabById.get('geres-vocab-tiempo-001')!;
    expect(firstOccurrence(entry, blocks(['Marta y Lukas.', 'A las doce y media.']))).toEqual({ block: 1, from: 3, to: 4 });
  });
  it('liefert bei Einzelwörtern das erste Vorkommen, sonst null', () => {
    const ser = index.vocabById.get('geres-vocab-verbos-001')!;
    expect(firstOccurrence(ser, blocks(['Hola.', 'Yo soy Lukas.']))).toEqual({ block: 1, from: 1, to: 1 });
    expect(firstOccurrence(ser, blocks(['Hola.']))).toBeNull();
  });
});

describe('bestehende Textsuche bleibt unverändert', () => {
  it('lookupInText/wordsInText/entryOccursIn behalten Verhalten und Signatur', () => {
    const l3 = index.textById.get('geres-text-a1-l03')!;
    const keys = l3.blocks.flatMap((b) => wordKeys(b.es));
    expect(wordsInText(index, 3, keys).some((v) => v.es === 'y media')).toBe(true);
    expect(lookupInText(index, 3, keys, 'media').map((v) => v.es)).toContain('y media');
    expect(entryOccursIn(index.vocabById.get('geres-vocab-tiempo-001')!, keys)).toBe(true);
  });
  it('Mehrwort-Nomen gelten nicht als Wendung', () => {
    const habitacion = index.vocabById.get('geres-vocab-habitacion-001')!;
    expect(isPhraseEntry(habitacion)).toBe(false);
    expect(isPhraseEntry(index.vocabById.get('geres-vocab-lugar-002')!)).toBe(true);
  });
});

describe('Glossar deckt jedes Wort der Texte ab, das ein Vokabeleintrag erklärt', () => {
  it('jedes Textwort mit Vokabeleintrag liefert an jeder Position mindestens einen Treffer', () => {
    for (const text of course.texts) {
      const lessonNo = index.lessonById.get(text.lessonId)?.number ?? 0;
      const allow = new Set(course.lexicalAllowlist.flatMap((a) => a.tokens));
      for (const block of text.blocks) {
        const keys = wordKeys(block.es);
        keys.forEach((k, i) => {
          if (/^\d/.test(k) || allow.has(k) || /^[ab]$/.test(k)) return;
          expect(lookupAt(index, lessonNo, keys, i).entries.length, `${text.id}: «${k}»`).toBeGreaterThan(0);
        });
      }
    }
  });
});

describe('textWords (Wortliste mit Textstelle)', () => {
  it('liefert je Eintrag die erste Textstelle und behält die Reihenfolge des ersten Vorkommens', () => {
    const blocks = [keysOf('Marta y Lukas.'), keysOf('A las doce y media como.')];
    const list = textWords(index, 3, blocks);
    const y = list.find((w) => w.entry.es === 'y');
    const yMedia = list.find((w) => w.entry.es === 'y media');
    expect(y?.occurrence).toEqual({ block: 0, from: 1, to: 1 });
    expect(yMedia?.occurrence).toEqual({ block: 1, from: 3, to: 4 });
    expect(list.findIndex((w) => w.entry.es === 'y')).toBeLessThan(list.findIndex((w) => w.entry.es === 'y media'));
  });

  it('nennt keine Einträge späterer Lektionen und keinen Eintrag doppelt', () => {
    const blocks = [keysOf('Soy de España. Soy Lukas.')];
    const list = textWords(index, 1, blocks);
    expect(new Set(list.map((w) => w.entry.id)).size).toBe(list.length);
    for (const w of list) expect(index.lessonById.get(w.entry.lessonId)?.number ?? 99).toBeLessThanOrEqual(1);
  });
});
