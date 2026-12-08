import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../domain/answers.ts';
import type { Course, ChoiceExercise, Exercise, GapExercise, Lesson, LessonPart, ShortExercise } from '../domain/content-types.ts';
import { DIRECTIONS } from '../domain/ids.ts';
import { tokenize } from '../domain/words.ts';
import { vocabAnswerSpec, vocabPrompt } from '../domain/vocab-answers.ts';
import { course, courseIndex } from './index.ts';
import { buildIndex } from './indexes.ts';
import { short } from './builders.ts';
import { MAX_EXERCISES_PER_LESSON, MIN_EXERCISES_PER_LESSON, validateCourse } from './validate.ts';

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
      expect(l.exercises).toBeGreaterThanOrEqual(MIN_EXERCISES_PER_LESSON);
      expect(l.exercises).toBeLessThanOrEqual(MAX_EXERCISES_PER_LESSON);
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

describe('Lernschritte (Lesson.parts): Validierung und Negativtests', () => {
  const clone = (): Course => structuredClone(course);
  const errorsOf = (c: Course) => validateCourse(c, buildIndex(c)).errors;
  const text = (c: Course) => errorsOf(c).join('\n');

  /** Gliedert Lektion 1 gültig in drei Schritte (nur Hilfsmittel für die Tests; der echte Kurs hat eigene Teile). */
  function partitioned(): { c: Course; lesson: Lesson } {
    const c = clone();
    const lesson = c.lessons[0] as Lesson;
    const ex = lesson.exerciseIds;
    const v = lesson.vocabIds;
    lesson.parts = [
      { key: 'start', title: 'Erster Schritt', purpose: 'Wozu: {es|hola} sagen.', explain: [{ type: 'p', text: 'Kurz erklärt: {es|hola}.' }], vocabIds: v.slice(0, 10), exerciseIds: ex.slice(0, 4), checkCount: 1 },
      { key: 'mitte', title: 'Zweiter Schritt', purpose: 'Wozu: üben.', explain: [], vocabIds: v.slice(10), exerciseIds: ex.slice(4, -2), checkCount: 0 },
      { key: 'ende', title: 'Abschluss', purpose: 'Wozu: anwenden.', explain: [{ type: 'p', text: 'Jetzt selbst.' }], vocabIds: [], exerciseIds: ex.slice(-2), checkCount: 0 },
    ];
    return { c, lesson };
  }

  it('eine saubere Gliederung erzeugt keine Fehler', () => {
    expect(errorsOf(partitioned().c)).toEqual([]);
  });

  it('der ausgelieferte Kurs: Teile partitionieren Aufgaben (in Reihenfolge) und Vokabeln jeder gegliederten Lektion', () => {
    for (const l of course.lessons) {
      if (!l.parts) continue;
      expect(l.parts.flatMap((p) => p.exerciseIds), l.id).toEqual(l.exerciseIds);
      expect([...l.parts.flatMap((p) => p.vocabIds)].sort(), l.id).toEqual([...l.vocabIds].sort());
    }
  });

  it('fehlende, vertauschte oder erfundene Aufgaben in einem Schritt', () => {
    const a = partitioned();
    (a.lesson.parts as LessonPart[])[1]!.exerciseIds.pop();
    expect(text(a.c)).toMatch(/nicht genau die Lektionsaufgaben/);
    const b = partitioned();
    const parts = b.lesson.parts as LessonPart[];
    [parts[0]!.exerciseIds[0], parts[0]!.exerciseIds[1]] = [parts[0]!.exerciseIds[1]!, parts[0]!.exerciseIds[0]!];
    expect(text(b.c)).toMatch(/nicht genau die Lektionsaufgaben/);
    const c = partitioned();
    (c.lesson.parts as LessonPart[])[1]!.exerciseIds.push('geres-ex-a1-l01-777');
    expect(text(c.c)).toMatch(/nicht genau die Lektionsaufgaben/);
  });

  it('Vokabeln: doppelt zugeordnet, fremd oder ohne Schritt', () => {
    const dup = partitioned();
    const dupId = (dup.lesson.parts as LessonPart[])[0]!.vocabIds[0]!;
    (dup.lesson.parts as LessonPart[])[1]!.vocabIds.push(dupId);
    expect(text(dup.c)).toMatch(/mehreren Schritten zugeordnet/);
    const foreign = partitioned();
    (foreign.lesson.parts as LessonPart[])[2]!.vocabIds.push('geres-vocab-habitacion-001');
    expect(text(foreign.c)).toMatch(/nicht zur Lektion gehören/);
    const lost = partitioned();
    (lost.lesson.parts as LessonPart[])[0]!.vocabIds.pop();
    expect(text(lost.c)).toMatch(/Vokabeln ohne Schritt/);
  });

  it('Schlüssel: doppelt oder ungültig; Titel mit Markup; Anzahl der Schritte', () => {
    const dup = partitioned();
    (dup.lesson.parts as LessonPart[])[1]!.key = 'start';
    expect(text(dup.c)).toMatch(/Schlüssel «start» doppelt/);
    const bad = partitioned();
    (bad.lesson.parts as LessonPart[])[1]!.key = 'Zweiter Schritt!';
    expect(text(bad.c)).toMatch(/ungültiger Schlüssel/);
    const markup = partitioned();
    (markup.lesson.parts as LessonPart[])[0]!.title = '{es|soy}';
    expect(text(markup.c)).toMatch(/Titel fehlt oder enthält Markup/);
    const one = partitioned();
    one.lesson.parts = (one.lesson.parts as LessonPart[]).slice(0, 1);
    expect(text(one.c)).toMatch(/Lernschritte erwartet/);
  });

  it('Mini-Checks: Anzahl und Art', () => {
    const many = partitioned();
    (many.lesson.parts as LessonPart[])[0]!.checkCount = 3;
    expect(text(many.c)).toMatch(/checkCount 3 ungültig/);
    const open = partitioned();
    (open.lesson.parts as LessonPart[])[2]!.checkCount = 1;
    expect(text(open.c)).toMatch(/Mini-Check .* ist eine offene Aufgabe/);
  });

  it('Zwischenerklärung und „Wozu?“ unterliegen der lexikalischen Progression', () => {
    const a = partitioned();
    (a.lesson.parts as LessonPart[])[0]!.explain = [{ type: 'p', text: 'Später: {es|trabajo} und {es|la habitación}.' }];
    expect(text(a.c)).toMatch(/Schritt «start» Block 1 \(Lektion 1\): nicht eingeführte Wörter: trabajo, la, habitación/);
    const b = partitioned();
    (b.lesson.parts as LessonPart[])[1]!.purpose = 'Du sagst {es|tengo hambre}.';
    expect(text(b.c)).toMatch(/Schritt «mitte» Wozu \(Lektion 1\): nicht eingeführte Wörter: tengo, hambre/);
    const table = partitioned();
    (table.lesson.parts as LessonPart[])[0]!.explain = [{ type: 'table', head: ['Form'], rows: [['{es|trabajo}']] }];
    expect(text(table.c)).toMatch(/Zelle \(Lektion 1\): nicht eingeführte Wörter: trabajo/);
  });

  it('Schritt ohne Aufgabe, Artikel fremder Lektion', () => {
    const empty = partitioned();
    const parts = empty.lesson.parts as LessonPart[];
    parts[1]!.exerciseIds = [];
    parts[0]!.exerciseIds = [...parts[0]!.exerciseIds, ...empty.lesson.exerciseIds.slice(4, -2)];
    expect(text(empty.c)).toMatch(/mindestens eine Aufgabe erwartet/);
    const gr = partitioned();
    (gr.lesson.parts as LessonPart[])[0]!.grammarIds = ['geres-grammar-hay-estar-ser'];
    expect(text(gr.c)).toMatch(/gehört nicht zur Lektion/);
  });
});

describe('Lektionsregeln: Umfang, Abschlussaufgaben, Fassungen', () => {
  const clone = (): Course => structuredClone(course);
  const text = (c: Course) => validateCourse(c, buildIndex(c)).errors.join('\n');

  it('der Umfang je Lektion liegt in den exportierten Grenzen', () => {
    for (const l of course.lessons) {
      expect(l.exerciseIds.length).toBeGreaterThanOrEqual(MIN_EXERCISES_PER_LESSON);
      expect(l.exerciseIds.length).toBeLessThanOrEqual(MAX_EXERCISES_PER_LESSON);
    }
  });

  it('mehr als die Obergrenze an Übungen wird abgelehnt', () => {
    const c = clone();
    const lesson = c.lessons[0] as Lesson;
    const extra = c.exercises.filter((e) => e.lessonId === lesson.id && e.type === 'choice')[0] as ChoiceExercise;
    for (let i = 0; i <= MAX_EXERCISES_PER_LESSON; i += 1) {
      const copy = { ...structuredClone(extra), id: `geres-ex-a1-l01-${String(500 + i).padStart(3, '0')}` };
      c.exercises.push(copy);
      lesson.exerciseIds.splice(lesson.exerciseIds.length - 2, 0, copy.id);
    }
    expect(text(c)).toMatch(new RegExp(`${MIN_EXERCISES_PER_LESSON}–${MAX_EXERCISES_PER_LESSON} Übungen erwartet`));
  });

  it('Schreib- und Sprechaufgabe stehen am Ende der Arbeitsreihenfolge', () => {
    const c = clone();
    const lesson = c.lessons[0] as Lesson;
    const last = lesson.exerciseIds.pop() as string;
    lesson.exerciseIds.unshift(last);
    expect(text(c)).toMatch(/die letzten beiden Aufgaben müssen die Schreib- und die Sprechaufgabe sein/);
  });

  it('resetsProgressSince darf nicht über der Fassung liegen und nicht unter 2', () => {
    const above = clone();
    const ex = above.exercises[0] as Exercise;
    ex.revision = 2;
    ex.resetsProgressSince = 3;
    expect(text(above)).toMatch(/resetsProgressSince 3 muss zwischen 2 und der Fassung 2 liegen/);
    const one = clone();
    (one.exercises[0] as Exercise).resetsProgressSince = 1;
    expect(text(one)).toMatch(/resetsProgressSince 1 muss zwischen/);
    const ok = clone();
    (ok.exercises[0] as Exercise).revision = 3;
    (ok.exercises[0] as Exercise).resetsProgressSince = 2;
    expect(text(ok)).toBe('');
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
