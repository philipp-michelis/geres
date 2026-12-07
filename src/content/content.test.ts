import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../domain/answers.ts';
import type { Course, ChoiceExercise, GapExercise, ShortExercise } from '../domain/content-types.ts';
import { DIRECTIONS } from '../domain/ids.ts';
import { tokenize } from '../domain/words.ts';
import { vocabAnswerSpec, vocabPrompt } from '../domain/vocab-answers.ts';
import { course, courseIndex } from './index.ts';
import { buildIndex } from './indexes.ts';
import { short } from './builders.ts';
import { validateCourse } from './validate.ts';

/**
 * `npm run validate:content` führt diese Datei aus. Sie prüft den ausgelieferten Kurs (Sitzung 01)
 * und – mit Negativtests – dass die Validierung echte Fehler auch wirklich erkennt.
 */

describe('Kurs Sitzung 01: Inhaltsvalidierung', () => {
  const result = validateCourse(course, courseIndex);

  it('hat keine Validierungsfehler', () => {
    expect(result.errors).toEqual([]);
  });

  it('liefert den vereinbarten Umfang', () => {
    expect(course.lessons).toHaveLength(4);
    expect(course.texts).toHaveLength(4);
    expect(course.grammar).toHaveLength(8);
    expect(course.vocab.length).toBeGreaterThanOrEqual(80);
    expect(course.vocab.length).toBeLessThanOrEqual(100);
    for (const l of result.stats.perLesson) {
      expect(l.exercises).toBeGreaterThanOrEqual(8);
      expect(l.exercises).toBeLessThanOrEqual(12);
      expect(l.types['write']).toBeGreaterThanOrEqual(1);
      expect(l.types['speak']).toBeGreaterThanOrEqual(1);
    }
  });

  it('die acht Grammatikartikel entsprechen dem Inhaltsleitfaden', () => {
    expect(course.grammar.map((g) => g.id)).toEqual([
      'geres-grammar-ser',
      'geres-grammar-fragen-negation',
      'geres-grammar-artikel-genus',
      'geres-grammar-plural-adjektive',
      'geres-grammar-hay-estar-ser',
      'geres-grammar-praesens-regelmaessig',
      'geres-grammar-zahlen-uhrzeit',
      'geres-grammar-gustar',
    ]);
  });

  it('Textlängen wachsen von etwa 60–90 auf 100–150 Wörter', () => {
    const words = result.stats.perLesson.map((l) => l.textWords);
    expect(words[0]).toBeGreaterThanOrEqual(55);
    expect(words[0]).toBeLessThanOrEqual(95);
    expect(words[3]).toBeGreaterThanOrEqual(100);
    expect(words[3]).toBeLessThanOrEqual(150);
    expect([...words].sort((a, b) => a - b)).toEqual(words);
  });

  it('behauptet keine Prüfung, die nicht stattgefunden hat', () => {
    for (const item of [...course.lessons, ...course.grammar]) {
      expect(item.review.status).not.toBe('reviewed');
      const text = JSON.stringify(item.review).toLowerCase();
      expect(text).toContain('keine prüfung durch muttersprachler');
      expect(item.review.entries[0]?.openFindings.join(' ')).toContain('menschliche Prüfung');
    }
  });

  it('der ser/estar-Artikel stützt sich nicht auf „dauerhaft/vorübergehend“', () => {
    const article = courseIndex.grammarById.get('geres-grammar-hay-estar-ser');
    const warn = article?.blocks.find((b) => b.type === 'warn');
    expect(warn && 'text' in warn ? warn.text : '').toContain('Faustregel');
    expect(warn && 'text' in warn ? warn.text : '').toContain('in die Irre');
    const all = JSON.stringify(article?.blocks);
    expect(all).toContain('Existenz');
    expect(all).toContain('Ort');
  });

  it('jede Vokabel lässt sich in beide Richtungen mit ihrer eigenen Anzeigeform abrufen', () => {
    for (const v of course.vocab) {
      for (const direction of DIRECTIONS) {
        const spec = vocabAnswerSpec(v, direction);
        const p = vocabPrompt(v, direction);
        expect(checkAnswer(p.reveal, spec).accepted, `${v.id} ${direction}`).toBe(true);
      }
    }
  });

  it('jedes Wort der Lektionstexte lässt sich im Glossar nachschlagen (außer Eigennamen)', () => {
    const allow = new Set(course.lexicalAllowlist.flatMap((a) => a.tokens));
    for (const t of course.texts) {
      for (const b of t.blocks) {
        for (const tok of tokenize(b.es)) {
          if (!tok.isWord || /^\d/.test(tok.key) || allow.has(tok.key)) continue;
          expect(courseIndex.glossary.has(tok.key), `${t.id}: «${tok.key}»`).toBe(true);
        }
      }
    }
  });

  it('Aufgaben gehören zu genau einer Lektion; Grammatikartikel referenzieren sie nur', () => {
    const owners = new Map<string, string[]>();
    for (const l of course.lessons) for (const id of l.exerciseIds) owners.set(id, [...(owners.get(id) ?? []), l.id]);
    for (const [id, lessons] of owners) expect(lessons, id).toHaveLength(1);
    expect(owners.size).toBe(course.exercises.length);
    const referenced = course.grammar.flatMap((g) => g.exerciseIds);
    expect(referenced.every((id) => courseIndex.exerciseById.has(id))).toBe(true);
  });

  it('enthält keine als fertig ausgegebenen Platzhalter', () => {
    expect(JSON.stringify(course)).not.toMatch(/TODO|TBD|FIXME|lorem ipsum|XXX|\?\?\?/i);
  });
});

describe('Validierung erkennt Fehler (Negativtests)', () => {
  const clone = (): Course => structuredClone(course);
  const errorsOf = (c: Course) => validateCourse(c, buildIndex(c)).errors.join('\n');

  it('nicht eingeführte Wörter im Text', () => {
    const c = clone();
    c.texts[0]!.blocks[0]!.es += ' Tengo hambre.';
    expect(errorsOf(c)).toMatch(/nicht eingeführte Wörter: tengo, hambre/);
  });

  it('Wort aus einer späteren Lektion in einer früheren Lösung', () => {
    const c = clone();
    const ex = c.exercises.find((e) => e.id === 'geres-ex-a1-l01-005') as ShortExercise;
    ex.answer.accepted = ['Me llamo Lukas y trabajo'];
    expect(errorsOf(c)).toMatch(/Lektion 1\): nicht eingeführte Wörter: trabajo/);
  });

  it('doppelte IDs', () => {
    const c = clone();
    c.vocab.push({ ...c.vocab[0]!, es: 'otra palabra' });
    expect(errorsOf(c)).toMatch(/doppelt/);
  });

  it('kaputte Verweise', () => {
    const c = clone();
    c.lessons[0]!.exerciseIds.push('geres-ex-a1-l01-999');
    c.grammar[0]!.exerciseIds.push('geres-ex-a1-l01-998');
    const errors = errorsOf(c);
    expect(errors).toMatch(/geres-ex-a1-l01-999 fehlt/);
    expect(errors).toMatch(/geres-ex-a1-l01-998 fehlt/);
  });

  it('fehlende Erklärung und Platzhalter', () => {
    const c = clone();
    c.exercises[0]!.explanation = '';
    c.exercises[1]!.prompt = 'TODO später ausfüllen';
    const errors = errorsOf(c);
    expect(errors).toMatch(/Erklärung/);
    expect(errors).toMatch(/Platzhalter/);
  });

  it('Auswahlaufgabe ohne oder mit zwei richtigen Antworten', () => {
    const c = clone();
    const ex = c.exercises.find((e) => e.type === 'choice') as ChoiceExercise;
    ex.options.forEach((o) => (o.correct = true));
    expect(errorsOf(c)).toMatch(/genau eine richtige Option/);
    ex.options.forEach((o) => delete o.correct);
    expect(errorsOf(c)).toMatch(/genau eine richtige Option/);
  });

  it('Lückentext, dessen Lücken nicht zu den Antworten passen', () => {
    const c = clone();
    const ex = c.exercises.find((e) => e.type === 'gap') as GapExercise;
    ex.gaps.pop();
    expect(errorsOf(c)).toMatch(/passen nicht zu den Antworten/);
  });

  it('Musterantwort, die die eigene Prüfung ablehnt, und bekannte Fehlantwort, die akzeptiert würde', () => {
    const c = clone();
    const ex = c.exercises.find((e) => e.id === 'geres-ex-a1-l01-005') as ShortExercise;
    ex.answer.knownWrong = [{ text: 'me llamo lukas', message: 'zu Unrecht' }];
    expect(errorsOf(c)).toMatch(/würde als richtig gewertet/);
  });

  it('Satzordnung mit unlösbaren Kacheln', () => {
    const c = clone();
    const ex = c.exercises.find((e) => e.type === 'order');
    if (ex?.type === 'order') ex.solutions = [['gibt', 'es', 'nicht']];
    expect(errorsOf(c)).toMatch(/besteht nicht genau aus den Kacheln/);
  });

  it('Lektion ohne Schreib- oder Sprechaufgabe', () => {
    const c = clone();
    const lesson = c.lessons[0]!;
    lesson.exerciseIds = lesson.exerciseIds.filter((id) => !id.endsWith('009') && !id.endsWith('010'));
    c.exercises = c.exercises.filter((e) => lesson.exerciseIds.includes(e.id) || e.lessonId !== lesson.id);
    const errors = errorsOf(c);
    expect(errors).toMatch(/Schreibaufgabe/);
    expect(errors).toMatch(/Sprechaufgabe/);
  });

  it('Reviewstatus ohne Protokoll', () => {
    const c = clone();
    c.lessons[0]!.review.entries = [];
    expect(errorsOf(c)).toMatch(/Reviewstatus ohne Protokolleintrag/);
  });

  it('die Präposition „a“ ist in Lektion 2 nicht stillschweigend erlaubt (nur das Etikett „Habitación A“)', () => {
    const c = clone();
    c.texts[1]!.blocks[2]!.es = 'Voy a Madrid.';
    const errors = errorsOf(c);
    expect(errors).toMatch(/Lektion 2\): nicht eingeführte Wörter: voy, a, madrid|nicht eingeführte Wörter: voy, a/);
  });

  it('spanische Passagen in Vokabel-Hinweisen werden auf nicht eingeführte Wörter geprüft', () => {
    const c = clone();
    c.vocab[0]!.context += ' Auch {es|tengo hambre}.';
    expect(errorsOf(c)).toMatch(/Hinweis \(Lektion 1\): nicht eingeführte Wörter: tengo, hambre/);
  });

  it('einseitige Verknüpfung Artikel ↔ Lektion wird erkannt', () => {
    const c = clone();
    c.lessons[2]!.grammarIds = c.lessons[2]!.grammarIds.filter((id) => id !== 'geres-grammar-hay-estar-ser');
    expect(errorsOf(c)).toMatch(/Lektion geres-a1-l03 listet den Artikel nicht/);
  });

  it('Textlänge außerhalb des Zielbereichs', () => {
    const c = clone();
    c.texts[0]!.blocks = c.texts[0]!.blocks.slice(0, 2);
    expect(errorsOf(c)).toMatch(/spanische Wörter, erwartet/);
  });
});

describe('Aufgaben-Baukasten: Fassungsnummern', () => {
  it('reicht revision und resetsProgressSince an die Aufgabe durch (Standard: Fassung 1, kein Reset)', () => {
    const plain = short(1, 99, { title: 't', goal: 'g', prompt: 'p', explanation: 'e', answer: { accepted: ['sí'] } });
    expect(plain.revision).toBe(1);
    expect('resetsProgressSince' in plain).toBe(false);
    const revised = short(1, 99, { title: 't', goal: 'g', prompt: 'p', explanation: 'e', answer: { accepted: ['sí'] }, revision: 3, resetsProgressSince: 2 });
    expect(revised.revision).toBe(3);
    expect(revised.resetsProgressSince).toBe(2);
  });
});
