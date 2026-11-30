import { describe, expect, it } from 'vitest';
import type { AnswerSpec } from './content-types.ts';
import { checkAnswer, checkChoice, checkGaps, checkOrder, foldAccents, normalizeAnswer, DEFAULT_POLICY } from './answers.ts';

const spec = (accepted: string[], extra: Partial<AnswerSpec> = {}): AnswerSpec => ({ accepted, ...extra });

describe('Normalisierung', () => {
  it('vereinheitlicht Unicode (NFC) und Leerzeichen', () => {
    const decomposed = 'está'; // a + kombinierender Akut
    expect(normalizeAnswer(decomposed, DEFAULT_POLICY)).toBe('está');
    expect(normalizeAnswer('  Soy   de Alemania \n', DEFAULT_POLICY)).toBe('soy de alemania');
  });
  it('entfernt Akzente NICHT pauschal und bewahrt ñ', () => {
    expect(foldAccents('está')).toBe('esta');
    expect(foldAccents('año')).toBe('año');
    expect(foldAccents('ÑANDÚ')).toBe('ÑANDU');
  });
  it('lässt Satzzeichen nur weg, wenn sie nicht Lernziel sind', () => {
    expect(normalizeAnswer('¿Cómo te llamas?', DEFAULT_POLICY)).toBe('cómo te llamas');
    expect(normalizeAnswer('¿Cómo te llamas?', { ...DEFAULT_POLICY, punctuation: 'required' })).toBe('¿cómo te llamas?');
  });
});

describe('checkAnswer', () => {
  it('erkennt richtige Antworten unabhängig von Groß-/Kleinschreibung, Leerzeichen und Satzzeichen', () => {
    const s = spec(['Soy de Alemania.']);
    for (const input of ['soy de alemania', '  SOY   DE ALEMANIA!', 'Soy de Alemania.']) {
      expect(checkAnswer(input, s)).toMatchObject({ verdict: 'correct', accepted: true });
    }
  });

  it('akzeptiert ausdrücklich erlaubte Varianten mit Hinweis', () => {
    const s = spec(['Soy de Alemania'], { variants: [{ text: 'Yo soy de Alemania', note: 'Das Pronomen «yo» ist möglich.' }] });
    expect(checkAnswer('yo soy de alemania', s)).toMatchObject({ verdict: 'variant', accepted: true, message: 'Das Pronomen «yo» ist möglich.' });
  });

  it('meldet leere Eingaben', () => {
    expect(checkAnswer('   ', spec(['sí']))).toMatchObject({ verdict: 'empty', accepted: false });
  });

  it('behandelt einen reinen Akzentfehler als separat erklärten Schreibfehler (Standard: zählt nicht)', () => {
    const r = checkAnswer('el cafe', spec(['el café']));
    expect(r).toMatchObject({ verdict: 'spelling', accepted: false });
    expect(r.message).toContain('Akzent');
    expect(r.message).toContain('el café');
  });

  it('lässt Akzentfehler zu, wenn das Lernziel es erlaubt – mit Hinweis', () => {
    const r = checkAnswer('el cafe', spec(['el café'], { policy: { accents: 'tolerated' } }));
    expect(r).toMatchObject({ verdict: 'spelling', accepted: true });
    expect(r.message).toContain('café');
  });

  it.each([
    ['si', 'sí', 'ja'],
    ['el', 'él', 'er'],
    ['esta', 'está', 'ist'],
    ['tu', 'tú', 'du'],
    ['que', 'qué', 'was'],
  ])('unterscheidet %s von %s auch bei toleranter Policy: fachlich falsch, nicht nur Schreibfehler', (typed, expected, meaning) => {
    const r = checkAnswer(typed, spec([expected], { policy: { accents: 'tolerated' } }));
    expect(r.verdict).toBe('wrong');
    expect(r.accepted).toBe(false);
    expect(r.message).toContain('anderes Wort');
    expect(r.message).toContain(meaning);
  });

  it('erkennt verwechselbare Wörter innerhalb eines Satzes', () => {
    const r = checkAnswer('Esta en Madrid', spec(['Está en Madrid']));
    expect(r.verdict).toBe('wrong');
    expect(r.message).toContain('«está»');
  });

  it('behandelt ñ als eigenen Buchstaben, nicht als Akzent', () => {
    const r = checkAnswer('ano', spec(['año'], { policy: { accents: 'tolerated' } }));
    expect(r).toMatchObject({ verdict: 'spelling', accepted: false });
    expect(r.message).toContain('ñ');
    expect(checkAnswer('año', spec(['año']))).toMatchObject({ verdict: 'correct' });
    expect(checkAnswer('AÑO', spec(['año']))).toMatchObject({ verdict: 'correct' });
  });

  it('verlangt Satzzeichen, wenn sie Lernziel sind', () => {
    const s = spec(['¿Cómo te llamas?'], { policy: { punctuation: 'required' } });
    expect(checkAnswer('¿Cómo te llamas?', s)).toMatchObject({ verdict: 'correct' });
    const r = checkAnswer('Cómo te llamas', s);
    expect(r).toMatchObject({ verdict: 'spelling', accepted: false });
    expect(r.message).toContain('¿');
  });

  it('verlangt Großschreibung nur, wenn die Aufgabe es festlegt', () => {
    const s = spec(['Alemania'], { policy: { case: 'required' } });
    expect(checkAnswer('alemania', s)).toMatchObject({ verdict: 'spelling', accepted: false });
    expect(checkAnswer('alemania', spec(['Alemania']))).toMatchObject({ verdict: 'correct' });
  });

  it('liefert gezielte Erklärungen für bekannte Fehler und unvollständige Antworten', () => {
    const s = spec(['la habitación'], {
      nearMisses: [{ text: 'habitación', message: 'Mit Artikel schreiben: das Genus gehört zum Wort.' }],
      knownWrong: [{ text: 'el habitación', message: '«habitación» ist feminin.' }],
    });
    expect(checkAnswer('habitación', s)).toMatchObject({ verdict: 'incomplete', accepted: false, message: expect.stringContaining('Artikel') });
    expect(checkAnswer('el habitación', s)).toMatchObject({ verdict: 'wrong', message: '«habitación» ist feminin.' });
    expect(checkAnswer('la cocina', s)).toMatchObject({ verdict: 'wrong', accepted: false });
  });

  it('gibt die Musterantwort mit zurück', () => {
    expect(checkAnswer('x', spec(['Primera', 'Zweite'])).expected).toBe('Primera');
  });
});

describe('checkGaps', () => {
  const gaps = [{ answer: spec(['soy']) }, { answer: spec(['eres']) }];
  it('verlangt alle Lücken', () => {
    expect(checkGaps(gaps, ['soy', 'eres'])).toMatchObject({ verdict: 'correct', accepted: true });
    expect(checkGaps(gaps, ['soy', 'es'])).toMatchObject({ verdict: 'wrong', accepted: false });
    expect(checkGaps(gaps, ['soy', ''])).toMatchObject({ verdict: 'empty', accepted: false });
  });
  it('trennt Schreibfehler von falschen Antworten', () => {
    const g = [{ answer: spec(['está']) }];
    expect(checkGaps(g, ['esta'])).toMatchObject({ verdict: 'wrong' }); // sí/si-artiges Paar
    const g2 = [{ answer: spec(['tú']) }, { answer: spec(['café']) }];
    expect(checkGaps(g2, ['tú', 'cafe'])).toMatchObject({ verdict: 'spelling', accepted: false });
  });
});

describe('checkOrder', () => {
  const solutions = [['¿Cómo', 'te', 'llamas?']];
  it('prüft die exakte Reihenfolge', () => {
    expect(checkOrder(['¿Cómo', 'te', 'llamas?'], solutions)).toMatchObject({ verdict: 'correct', accepted: true });
    const r = checkOrder(['te', '¿Cómo', 'llamas?'], solutions);
    expect(r).toMatchObject({ verdict: 'wrong', accepted: false });
    expect(r.positions).toEqual([false, false, true]);
    expect(checkOrder([], solutions).verdict).toBe('empty');
  });
  it('akzeptiert alternative Lösungen', () => {
    const sols = [['Soy', 'de', 'Alemania'], ['De', 'Alemania', 'soy']];
    expect(checkOrder(['De', 'Alemania', 'soy'], sols).accepted).toBe(true);
  });
});

describe('checkChoice', () => {
  const options = [
    { id: 'a', text: 'x', feedback: 'Nein, weil …' },
    { id: 'b', text: 'y', correct: true, feedback: 'Genau.' },
  ];
  it('wertet genau die markierte Option als richtig', () => {
    expect(checkChoice(options, 'b')).toMatchObject({ verdict: 'correct', accepted: true, feedback: 'Genau.' });
    expect(checkChoice(options, 'a')).toMatchObject({ verdict: 'wrong', accepted: false, feedback: 'Nein, weil …', correctOptionId: 'b' });
    expect(checkChoice(options, null).verdict).toBe('empty');
  });
});
