import { describe, expect, it } from 'vitest';
import { isIdOfKind, kindOfId, makeCardId, parseCardId } from './ids.ts';
import { parseInline, spanishPassages, stripInline } from './inline.ts';
import { countWords, tokenize, wordKeys } from './words.ts';

describe('IDs', () => {
  it('erkennt die Art einer ID rein syntaktisch', () => {
    expect(kindOfId('geres-a1-l01')).toBe('lesson');
    expect(kindOfId('geres-text-a1-l01')).toBe('text');
    expect(kindOfId('geres-vocab-presentarse-001')).toBe('vocab');
    expect(kindOfId('geres-grammar-ser')).toBe('grammar');
    expect(kindOfId('geres-grammar-hay-estar-ser')).toBe('grammar');
    expect(kindOfId('geres-ex-a1-l01-001')).toBe('exercise');
    expect(kindOfId('geres-a1-l1')).toBeNull();
    expect(kindOfId('<script>alert(1)</script>')).toBeNull();
    expect(kindOfId('x'.repeat(200))).toBeNull();
  });
  it('Text-IDs gelten nicht als Lektion', () => {
    expect(isIdOfKind('geres-text-a1-l01', 'lesson')).toBe(false);
  });
  it('Karten-IDs: Roundtrip und Ablehnung', () => {
    const id = makeCardId('geres-vocab-saludos-001', 'de-es');
    expect(parseCardId(id)).toEqual({ vocabId: 'geres-vocab-saludos-001', direction: 'de-es' });
    expect(parseCardId('geres-vocab-saludos-001:xx')).toBeNull();
    expect(parseCardId('nonsense')).toBeNull();
  });
});

describe('Inline-Markup', () => {
  it('trennt spanische Passagen und Hervorhebungen', () => {
    expect(parseInline('Sage {es|Soy de Alemania} und **achte** auf {es|ser}.')).toEqual([
      { t: 'text', v: 'Sage ' },
      { t: 'es', v: 'Soy de Alemania' },
      { t: 'text', v: ' und ' },
      { t: 'strong', children: [{ t: 'text', v: 'achte' }] },
      { t: 'text', v: ' auf ' },
      { t: 'es', v: 'ser' },
      { t: 'text', v: '.' },
    ]);
  });
  it('Hervorhebungen dürfen spanische Passagen enthalten', () => {
    expect(spanishPassages('**{es|está}** vs. {es|esta}')).toEqual(['está', 'esta']);
  });
  it('nicht geschlossene Markierungen bleiben Text; HTML wird nie interpretiert', () => {
    expect(parseInline('a {es|b')).toEqual([{ t: 'text', v: 'a {es|b' }]);
    expect(parseInline('**offen')).toEqual([{ t: 'text', v: '**offen' }]);
    expect(parseInline('<img src=x onerror=alert(1)>')).toEqual([{ t: 'text', v: '<img src=x onerror=alert(1)>' }]);
  });
  it('stripInline liefert Klartext', () => {
    expect(stripInline('**Wichtig:** {es|ser} ≠ {es|estar}')).toBe('Wichtig: ser ≠ estar');
  });
});

describe('Wörter', () => {
  it('zerlegt lückenlos und behält ñ, Akzente und Bindestrich-Wörter', () => {
    const text = '¿De dónde eres, Núria? Soy de A Coruña; año 2026.';
    const tokens = tokenize(text);
    expect(tokens.map((t) => t.text).join('')).toBe(text);
    expect(wordKeys(text)).toEqual(['de', 'dónde', 'eres', 'núria', 'soy', 'de', 'a', 'coruña', 'año', '2026']);
    expect(countWords(text)).toBe(10);
  });
  it('Schlüssel sind klein geschrieben und NFC', () => {
    expect(wordKeys('ESTÁ')).toEqual(['está']);
    expect(wordKeys('está')).toEqual(['está']);
  });
});
