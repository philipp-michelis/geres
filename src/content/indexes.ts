import type { ContentIndex } from '../domain/backup.ts';
import type { Course, Exercise, GrammarArticle, Lesson, TextDoc, VocabEntry } from '../domain/content-types.ts';
import type { ExerciseType } from '../domain/content-types.ts';

export interface PartRef {
  lessonId: string;
  key: string;
  /** 0-basiert innerhalb der Lektion. */
  index: number;
}

/** Nachschlagetabellen über den Kurs. Rein, ohne DOM. */
export interface CourseIndex {
  course: Course;
  lessonById: ReadonlyMap<string, Lesson>;
  textById: ReadonlyMap<string, TextDoc>;
  vocabById: ReadonlyMap<string, VocabEntry>;
  grammarById: ReadonlyMap<string, GrammarArticle>;
  exerciseById: ReadonlyMap<string, Exercise>;
  /** Glossar: normalisierte Form → Vokabel-IDs (Einzelwörter vor Wendungen). */
  glossary: ReadonlyMap<string, readonly string[]>;
  /** Übungen, die sich auf einen Text beziehen. */
  exercisesByText: ReadonlyMap<string, readonly string[]>;
  /** Lektionen, in denen eine Vokabel/ein Artikel/eine Übung vorkommt. */
  lessonsOfGrammar: ReadonlyMap<string, readonly string[]>;
  grammarOfExercise: ReadonlyMap<string, readonly string[]>;
  /** Lernschritt (Lektion, Schlüssel, Position), zu dem eine Übung bzw. Vokabel gehört. Fehlt ohne Gliederung. */
  partOfExercise: ReadonlyMap<string, PartRef>;
  partOfVocab: ReadonlyMap<string, PartRef>;
  contentIndex: ContentIndex;
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list) {
    if (!list.includes(value)) list.push(value);
  } else map.set(key, [value]);
}

export function buildIndex(course: Course): CourseIndex {
  const lessonById = new Map(course.lessons.map((l) => [l.id, l]));
  const textById = new Map(course.texts.map((t) => [t.id, t]));
  const vocabById = new Map(course.vocab.map((v) => [v.id, v]));
  const grammarById = new Map(course.grammar.map((g) => [g.id, g]));
  const exerciseById = new Map(course.exercises.map((e) => [e.id, e]));

  // Glossar: ganze Einträge zuerst (Einzelwörter), dann Bestandteile von Wendungen.
  const glossary = new Map<string, string[]>();
  const single: [string, string][] = [];
  const parts: [string, string][] = [];
  for (const v of course.vocab) {
    const isPhrase = v.pos === 'wendung' || v.es.trim().split(/\s+/).length > 1;
    for (const form of v.forms) (isPhrase && v.forms.length > 1 ? parts : single).push([form, v.id]);
  }
  for (const [form, id] of [...single, ...parts]) push(glossary, form, id);

  const exercisesByText = new Map<string, string[]>();
  const grammarOfExercise = new Map<string, string[]>();
  for (const e of course.exercises) {
    if (e.textId) push(exercisesByText, e.textId, e.id);
  }
  const lessonsOfGrammar = new Map<string, string[]>();
  for (const g of course.grammar) {
    for (const l of g.lessonIds) push(lessonsOfGrammar, g.id, l);
    for (const id of g.exerciseIds) push(grammarOfExercise, id, g.id);
  }

  // Gliederung: robust gegenüber fehlerhaften Kursen (die Validierung meldet Mehrfachzuordnungen, der Index bleibt benutzbar).
  const partOfExercise = new Map<string, PartRef>();
  const partOfVocab = new Map<string, PartRef>();
  for (const l of course.lessons) {
    (l.parts ?? []).forEach((p, index) => {
      const ref: PartRef = { lessonId: l.id, key: p.key, index };
      for (const id of p.exerciseIds) if (!partOfExercise.has(id)) partOfExercise.set(id, ref);
      for (const id of p.vocabIds) if (!partOfVocab.has(id)) partOfVocab.set(id, ref);
    });
  }

  const exerciseTypes = new Map<string, ExerciseType>(course.exercises.map((e) => [e.id, e.type]));
  return {
    course,
    lessonById,
    textById,
    vocabById,
    grammarById,
    exerciseById,
    glossary,
    exercisesByText,
    lessonsOfGrammar,
    grammarOfExercise,
    partOfExercise,
    partOfVocab,
    contentIndex: {
      lessonIds: new Set(lessonById.keys()),
      vocabIds: new Set(vocabById.keys()),
      grammarIds: new Set(grammarById.keys()),
      exerciseTypes,
    },
  };
}
