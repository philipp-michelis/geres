import { describe, expect, it } from 'vitest';
import { wordKeys } from '../domain/words.ts';
import { courseIndex } from './index.ts';
import { entryOccursIn, lookupInText, wordsInText } from './glossary.ts';
import { stripAnnouncementLabels } from './validate.ts';

const keysOf = (textId: string) => courseIndex.textById.get(textId)!.blocks.flatMap((b) => wordKeys(stripAnnouncementLabels(b.es)));

describe('Glossar im Text', () => {
  it('zeigt in Lektion 1 keine Einträge aus späteren Lektionen', () => {
    const keys = keysOf('geres-text-a1-l01');
    const entries = wordsInText(courseIndex, 1, keys);
    expect(entries.every((v) => courseIndex.lessonById.get(v.lessonId)!.number <= 1)).toBe(true);
    const names = entries.map((v) => v.es);
    expect(names).not.toContain('y media');
    expect(names).not.toContain('cerca de');
    expect(names).not.toContain('me gusta / te gusta');
    expect(names).toContain('ser');
    expect(names).toContain('me llamo');
  });

  it('Phrasen erscheinen nur bei zusammenhängendem Vorkommen', () => {
    const l3 = keysOf('geres-text-a1-l03');
    const y = courseIndex.vocabById.get('geres-vocab-tiempo-001')!; // y media
    const alsoY = courseIndex.vocabById.get('geres-vocab-tiempo-002')!; // y cuarto
    expect(entryOccursIn(y, l3)).toBe(true);
    expect(entryOccursIn(alsoY, l3)).toBe(true);
    expect(entryOccursIn(courseIndex.vocabById.get('geres-vocab-tiempo-003')!, l3)).toBe(false); // menos cuarto kommt nicht vor
    expect(entryOccursIn(y, ['y', 'tú', 'media'])).toBe(false);
  });

  it('ein angeklicktes Wort liefert den passenden Eintrag, Formen eingeschlossen', () => {
    const keys = keysOf('geres-text-a1-l01');
    expect(lookupInText(courseIndex, 1, keys, 'soy').map((v) => v.es)).toEqual(['ser']);
    expect(lookupInText(courseIndex, 1, keys, 'llamo').map((v) => v.es)).toContain('me llamo');
    expect(lookupInText(courseIndex, 1, keys, 'alemán').map((v) => v.es)).toEqual(['alemán / alemana']);
    expect(lookupInText(courseIndex, 1, keys, 'hamburgo')).toEqual([]); // Eigenname: kein Eintrag
  });

  it('jedes Nicht-Namenswort jedes Textes findet im Glossar mindestens einen Eintrag', () => {
    const allow = new Set(courseIndex.course.lexicalAllowlist.flatMap((a) => a.tokens));
    for (const text of courseIndex.course.texts) {
      const lessonNo = courseIndex.lessonById.get(text.lessonId)!.number;
      const keys = keysOf(text.id);
      for (const k of new Set(keys)) {
        if (/^\d/.test(k) || allow.has(k)) continue;
        expect(lookupInText(courseIndex, lessonNo, keys, k).length, `${text.id}: «${k}»`).toBeGreaterThan(0);
      }
    }
  });
});
