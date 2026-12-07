import { checkAnswer } from '../domain/answers.ts';
import type { AnswerSpec, Course, Exercise, GrammarArticle, GrammarBlock, Lesson, LessonPart, Review, Rights } from '../domain/content-types.ts';
import { isIdOfKind } from '../domain/ids.ts';
import { spanishPassages, stripInline } from '../domain/inline.ts';
import { countWords, wordKeys } from '../domain/words.ts';
import { buildIndex, type CourseIndex } from './indexes.ts';

/**
 * Inhaltsvalidierung. Sie schützt vor den Fehlern, die bei redaktioneller Arbeit tatsächlich passieren:
 * kaputte Verweise, unvollständige Lösungen, Platzhalter und – besonders wichtig – Wörter in Texten und
 * Lösungen, die noch gar nicht eingeführt wurden (lexikalische Progression).
 */

export interface ValidationResult {
  errors: string[];
  warnings: string[];
  stats: {
    vocab: number;
    grammar: number;
    exercises: number;
    perLesson: { lessonId: string; textWords: number; vocab: number; exercises: number; types: Record<string, number> }[];
  };
}

export const PLACEHOLDER = /\b(TODO|TBD|FIXME|XXX|lorem|ipsum|platzhalter|noch auszufüllen)\b|\?\?\?|…\s*\.\.\./i;
const NUMERAL = /^\d+(?:[.,:]\d+)*$/;

/** Zahl der Übungen je Lektion (Gliederung in Lernschritte nimmt die Last aus einer langen Liste). */
export const MIN_EXERCISES_PER_LESSON = 8;
export const MAX_EXERCISES_PER_LESSON = 14;
/** Lernschritte je Lektion und Mini-Checks je Schritt. */
export const MIN_PARTS = 2;
export const MAX_PARTS = 6;
export const MAX_CHECKS_PER_PART = 2;
export const PART_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Zielbereich der Textlängen (spanische Wörter) je Lektionsnummer – „ungefähr“, siehe docs/CONTENT_GUIDE.md §2. */
export const TEXT_WORD_RANGES: Record<number, [number, number]> = {
  1: [55, 100],
  2: [60, 100],
  3: [80, 135],
  4: [100, 150],
};

function walkStrings(value: unknown, path: string, visit: (s: string, path: string) => void): void {
  if (typeof value === 'string') visit(value, path);
  else if (Array.isArray(value)) value.forEach((v, i) => walkStrings(v, `${path}[${i}]`, visit));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) walkStrings(v, `${path}.${k}`, visit);
  }
}

function lessonNumber(course: Course, id: string): number {
  return course.lessons.find((l) => l.id === id)?.number ?? Number.POSITIVE_INFINITY;
}

/**
 * „Habitación A“, „Habitaciones A y B“ benennen Anzeigen. Nur diese Etiketten werden von der Wortprüfung
 * ausgenommen – nicht die Präposition `a` (die in Lektion 2 noch nicht eingeführt ist).
 */
export function stripAnnouncementLabels(s: string): string {
  return s.replace(/\b([Hh]abitaci(?:ón|ones))\s+[AB](?:\s+y\s+[AB])?(?![\p{L}])/gu, '$1');
}

export function validateCourse(course: Course, index: CourseIndex = buildIndex(course)): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (m: string) => errors.push(m);

  // ---------------------------------------------------------------- IDs
  const seen = new Map<string, string>();
  const register = (kind: Parameters<typeof isIdOfKind>[1], id: string, where: string) => {
    if (!isIdOfKind(id, kind)) err(`${where}: ungültige ${kind}-ID «${id}»`);
    const prev = seen.get(id);
    if (prev) err(`${where}: ID «${id}» doppelt (schon ${prev})`);
    seen.set(id, where);
  };
  course.lessons.forEach((l) => register('lesson', l.id, `Lektion ${l.id}`));
  course.texts.forEach((t) => register('text', t.id, `Text ${t.id}`));
  course.vocab.forEach((v) => register('vocab', v.id, `Vokabel ${v.id}`));
  course.grammar.forEach((g) => register('grammar', g.id, `Grammatik ${g.id}`));
  course.exercises.forEach((e) => register('exercise', e.id, `Übung ${e.id}`));

  // ---------------------------------------------------------------- Platzhalter
  walkStrings(course, 'course', (s, path) => {
    if (PLACEHOLDER.test(s)) err(`Platzhaltertext in ${path}: «${s.slice(0, 60)}»`);
    if (s.trim() === '' && !path.endsWith('.note')) err(`Leerer Text in ${path}`);
  });

  // ---------------------------------------------------------------- Module & Lektionen
  const lessonIdsInModules = new Set<string>();
  for (const m of course.modules) {
    for (const id of m.lessonIds) {
      if (!index.lessonById.has(id)) err(`Modul ${m.id}: unbekannte Lektion ${id}`);
      lessonIdsInModules.add(id);
    }
    if (!m.scopeNote) err(`Modul ${m.id}: Umfangshinweis fehlt`);
  }
  for (const l of course.lessons) {
    if (!lessonIdsInModules.has(l.id)) err(`Lektion ${l.id} gehört zu keinem Modul`);
  }

  const exerciseOwner = new Map<string, string>();
  const vocabOwner = new Map<string, string>();
  for (const l of course.lessons) {
    const where = `Lektion ${l.id}`;
    const text = index.textById.get(l.textId);
    if (!text) err(`${where}: Text ${l.textId} fehlt`);
    else if (text.lessonId !== l.id) err(`${where}: Text ${text.id} verweist auf Lektion ${text.lessonId}`);
    if (l.goals.length < 2 || l.goals.length > 3) err(`${where}: 2–3 Lernziele erwartet, ${l.goals.length} vorhanden`);
    if (l.exerciseIds.length < MIN_EXERCISES_PER_LESSON || l.exerciseIds.length > MAX_EXERCISES_PER_LESSON) {
      err(`${where}: ${MIN_EXERCISES_PER_LESSON}–${MAX_EXERCISES_PER_LESSON} Übungen erwartet, ${l.exerciseIds.length} vorhanden`);
    }
    for (const id of l.vocabIds) {
      const v = index.vocabById.get(id);
      if (!v) err(`${where}: Vokabel ${id} fehlt`);
      else if (v.lessonId !== l.id) err(`${where}: Vokabel ${id} gehört zu ${v.lessonId}`);
      if (vocabOwner.has(id)) err(`Vokabel ${id} steht in mehreren Lektionen`);
      vocabOwner.set(id, l.id);
    }
    for (const id of l.grammarIds) {
      const g = index.grammarById.get(id);
      if (!g) err(`${where}: Grammatikartikel ${id} fehlt`);
      else if (!g.lessonIds.includes(l.id)) err(`${where}: Artikel ${id} verweist nicht zurück auf die Lektion`);
    }
    for (const id of l.exerciseIds) {
      const e = index.exerciseById.get(id);
      if (!e) err(`${where}: Übung ${id} fehlt`);
      else if (e.lessonId !== l.id) err(`${where}: Übung ${id} gehört zu ${e.lessonId}`);
      if (exerciseOwner.has(id)) err(`Übung ${id} steht in mehreren Lektionen`);
      exerciseOwner.set(id, l.id);
    }
    const types = new Set(l.exerciseIds.map((id) => index.exerciseById.get(id)?.type));
    if (!types.has('write')) err(`${where}: mindestens eine Schreibaufgabe erwartet`);
    if (!types.has('speak')) err(`${where}: mindestens eine Sprechaufgabe erwartet`);
    if (types.size < 4) err(`${where}: zu wenig verschiedene Aufgabentypen (${[...types].join(', ')})`);
    // Abschlussaufgaben: Schreiben und Sprechen stehen am Ende der Arbeitsreihenfolge.
    const lastTwo = l.exerciseIds.slice(-2).map((id) => index.exerciseById.get(id)?.type).sort().join('+');
    if (lastTwo !== 'speak+write') err(`${where}: die letzten beiden Aufgaben müssen die Schreib- und die Sprechaufgabe sein (gefunden: ${lastTwo})`);
    checkParts(l, index, err);
    checkProvenance(where, l.rights, l.review, err);
  }
  checkRevisions(course, err);
  for (const v of course.vocab) if (!vocabOwner.has(v.id)) err(`Vokabel ${v.id} gehört zu keiner Lektion`);
  for (const e of course.exercises) if (!exerciseOwner.has(e.id)) err(`Übung ${e.id} gehört zu keiner Lektion`);

  // ---------------------------------------------------------------- Grammatik
  for (const g of course.grammar) {
    const where = `Grammatik ${g.id}`;
    if (g.lessonIds.length === 0) err(`${where}: keine Lektion verknüpft`);
    for (const id of g.lessonIds) {
      const l = index.lessonById.get(id);
      if (!l) err(`${where}: unbekannte Lektion ${id}`);
      else if (!l.grammarIds.includes(g.id)) err(`${where}: Lektion ${id} listet den Artikel nicht`);
    }
    if (g.exerciseIds.length < 2) err(`${where}: mindestens 2 Übungen erwartet`);
    for (const id of g.exerciseIds) {
      const e = index.exerciseById.get(id);
      if (!e) err(`${where}: Übung ${id} fehlt`);
      else if (!g.lessonIds.includes(e.lessonId)) err(`${where}: Übung ${id} liegt in Lektion ${e.lessonId}, die der Artikel nicht nennt`);
    }
    const examples = g.blocks.flatMap((b) => (b.type === 'examples' || b.type === 'contrast' ? b.items : []));
    if (examples.length < 2) err(`${where}: mindestens 2 Beispiele erwartet`);
    if (g.blocks.filter((b) => b.type === 'p' || b.type === 'rule').length < 2) err(`${where}: Erklärtext zu knapp`);
    checkProvenance(where, g.rights, g.review, err);
  }

  // ---------------------------------------------------------------- Vokabeln
  const esSeen = new Map<string, string>();
  for (const v of course.vocab) {
    const where = `Vokabel ${v.id}`;
    const key = v.es.normalize('NFC').toLocaleLowerCase('es');
    if (esSeen.has(key)) err(`${where}: «${v.es}» doppelt (schon ${esSeen.get(key)})`);
    esSeen.set(key, v.id);
    if (!v.acceptEs.includes(v.es)) err(`${where}: acceptEs enthält die Anzeigeform nicht`);
    if (!v.acceptDe.includes(v.de)) err(`${where}: acceptDe enthält die Anzeige-Übersetzung nicht`);
    if (v.forms.length === 0) err(`${where}: keine Formen für das Glossar`);
    if (!v.example.es || !v.example.de) err(`${where}: Beispielsatz fehlt`);
    if (v.pos === 'nomen' && !v.gender) err(`${where}: Genus fehlt`);
    for (const form of v.forms) {
      if (form !== form.toLocaleLowerCase('es')) err(`${where}: Form «${form}» muss klein geschrieben sein`);
    }
  }

  // ---------------------------------------------------------------- Texte
  const wordsByLesson = new Map<string, number>();
  for (const t of course.texts) {
    const where = `Text ${t.id}`;
    if (!index.lessonById.has(t.lessonId)) err(`${where}: Lektion ${t.lessonId} fehlt`);
    if (t.blocks.length === 0) err(`${where}: keine Absätze`);
    const words = t.blocks.reduce((n, b) => n + countWords(b.es), 0);
    wordsByLesson.set(t.lessonId, words);
    const nr = lessonNumber(course, t.lessonId);
    const range = TEXT_WORD_RANGES[nr];
    if (range && (words < range[0] || words > range[1])) {
      err(`${where}: ${words} spanische Wörter, erwartet ${range[0]}–${range[1]}`);
    }
  }
  const orderedLessons = [...course.lessons].sort((a, b) => a.number - b.number);
  for (let i = 1; i < orderedLessons.length; i += 1) {
    const prev = wordsByLesson.get((orderedLessons[i - 1] as Lesson).id) ?? 0;
    const cur = wordsByLesson.get((orderedLessons[i] as Lesson).id) ?? 0;
    if (cur < prev) err(`Textlänge sinkt von Lektion ${i} (${prev}) auf Lektion ${i + 1} (${cur})`);
  }

  // ---------------------------------------------------------------- Übungen
  for (const e of course.exercises) checkExercise(e, index, err);

  // ---------------------------------------------------------------- Lexikalische Progression
  checkLexicalProgression(course, err);

  const perLesson = orderedLessons.map((l) => {
    const types: Record<string, number> = {};
    for (const id of l.exerciseIds) {
      const e = index.exerciseById.get(id);
      if (e) types[e.type] = (types[e.type] ?? 0) + 1;
    }
    return { lessonId: l.id, textWords: wordsByLesson.get(l.id) ?? 0, vocab: l.vocabIds.length, exercises: l.exerciseIds.length, types };
  });

  return {
    errors,
    warnings,
    stats: { vocab: course.vocab.length, grammar: course.grammar.length, exercises: course.exercises.length, perLesson },
  };
}

/** Gliederung einer Lektion in Lernschritte: Teile ordnen vorhandene IDs, erfinden keine und lassen keine aus. */
function checkParts(l: Lesson, index: CourseIndex, err: (m: string) => void): void {
  if (!l.parts) return;
  const where = `Lektion ${l.id} Gliederung`;
  const parts: readonly LessonPart[] = l.parts;
  if (parts.length < MIN_PARTS || parts.length > MAX_PARTS) err(`${where}: ${MIN_PARTS}–${MAX_PARTS} Lernschritte erwartet, ${parts.length} vorhanden`);

  const keys = parts.map((p) => p.key);
  for (const k of keys) if (!PART_KEY.test(k)) err(`${where}: ungültiger Schlüssel «${k}»`);
  for (const k of new Set(keys.filter((k, i) => keys.indexOf(k) !== i))) err(`${where}: Schlüssel «${k}» doppelt`);

  // Aufgaben: genau die Lektionsübungen, in genau der Arbeitsreihenfolge.
  const flat = parts.flatMap((p) => p.exerciseIds);
  if (flat.join('|') !== l.exerciseIds.join('|')) {
    err(`${where}: die Aufgaben der Schritte (${flat.length}) sind nicht genau die Lektionsaufgaben (${l.exerciseIds.length}) in derselben Reihenfolge`);
  }
  // Vokabeln: jede genau einem Schritt zugeordnet.
  const vocabFlat = parts.flatMap((p) => p.vocabIds);
  const vocabDup = vocabFlat.filter((id, i) => vocabFlat.indexOf(id) !== i);
  if (vocabDup.length) err(`${where}: Vokabeln mehreren Schritten zugeordnet: ${[...new Set(vocabDup)].join(', ')}`);
  const lessonVocab = new Set(l.vocabIds);
  const extra = vocabFlat.filter((id) => !lessonVocab.has(id));
  if (extra.length) err(`${where}: Vokabeln, die nicht zur Lektion gehören: ${[...new Set(extra)].join(', ')}`);
  const missing = l.vocabIds.filter((id) => !vocabFlat.includes(id));
  if (missing.length) err(`${where}: Vokabeln ohne Schritt: ${missing.join(', ')}`);

  for (const p of parts) {
    const at = `${where} «${p.key}»`;
    if (!p.title.trim() || /[{}*]/.test(p.title)) err(`${at}: Titel fehlt oder enthält Markup`);
    if (!p.purpose.trim()) err(`${at}: „Wozu?“ fehlt`);
    if (p.exerciseIds.length === 0) err(`${at}: mindestens eine Aufgabe erwartet`);
    if (!Number.isInteger(p.checkCount) || p.checkCount < 0 || p.checkCount > MAX_CHECKS_PER_PART || p.checkCount > p.exerciseIds.length) {
      err(`${at}: checkCount ${p.checkCount} ungültig (0–${MAX_CHECKS_PER_PART}, höchstens die Zahl der Aufgaben)`);
    } else {
      for (const id of p.exerciseIds.slice(p.exerciseIds.length - p.checkCount)) {
        const t = index.exerciseById.get(id)?.type;
        if (t === 'write' || t === 'speak') err(`${at}: Mini-Check ${id} ist eine offene Aufgabe (${t})`);
      }
    }
    for (const id of p.grammarIds ?? []) if (!l.grammarIds.includes(id)) err(`${at}: Artikel ${id} gehört nicht zur Lektion`);
    if (p.explain.length === 0 && p.exerciseIds.length === p.checkCount) err(`${at}: weder Erklärung noch Übung`);
  }
}

/** `resetsProgressSince` darf nie über der eigenen Fassung liegen (sonst wäre der Stand dauerhaft „veraltet“). */
function checkRevisions(course: Course, err: (m: string) => void): void {
  const all: { id: string; revision: number; resetsProgressSince?: number }[] = [
    ...course.lessons, ...course.texts, ...course.vocab, ...course.grammar, ...course.exercises,
  ];
  for (const item of all) {
    if (!Number.isInteger(item.revision) || item.revision < 1) err(`${item.id}: ungültige Fassung ${item.revision}`);
    if (item.resetsProgressSince !== undefined && (!Number.isInteger(item.resetsProgressSince) || item.resetsProgressSince < 2 || item.resetsProgressSince > item.revision)) {
      err(`${item.id}: resetsProgressSince ${item.resetsProgressSince} muss zwischen 2 und der Fassung ${item.revision} liegen`);
    }
  }
}

function checkProvenance(where: string, rights: Rights, review: Review, err: (m: string) => void): void {
  if (!rights.origin || !rights.license || !rights.author || !rights.thirdParty) err(`${where}: Rechteangaben unvollständig`);
  if (!['draft', 'reviewed-with-findings', 'reviewed'].includes(review.status)) err(`${where}: ungültiger Reviewstatus`);
  if (review.status !== 'draft' && review.entries.length === 0) err(`${where}: Reviewstatus ohne Protokolleintrag`);
  for (const r of review.entries) {
    if (!r.date || !r.reviewer || !r.scope) err(`${where}: Reviewprotokoll unvollständig`);
  }
}

// ------------------------------------------------------------------ Antwortregeln

function checkSpec(where: string, spec: AnswerSpec, err: (m: string) => void): void {
  if (spec.accepted.length === 0) err(`${where}: keine richtige Antwort angegeben`);
  const good = [...spec.accepted, ...(spec.variants ?? []).map((v) => v.text)];
  for (const a of good) {
    if (a.trim() === '') err(`${where}: leere Antwort`);
    else if (!checkAnswer(a, spec).accepted) err(`${where}: Musterantwort «${a}» wird von der eigenen Prüfung nicht akzeptiert`);
  }
  for (const w of [...(spec.knownWrong ?? []), ...(spec.nearMisses ?? [])]) {
    if (!w.message.trim()) err(`${where}: Hinweis zu «${w.text}» fehlt`);
    if (checkAnswer(w.text, spec).accepted) err(`${where}: bekannte Fehlantwort «${w.text}» würde als richtig gewertet`);
  }
  if (new Set(spec.accepted).size !== spec.accepted.length) err(`${where}: doppelte Musterantworten`);
}

function checkExercise(e: Exercise, index: CourseIndex, err: (m: string) => void): void {
  const where = `Übung ${e.id}`;
  if (!e.prompt.trim() || !e.explanation.trim() || !e.goal.trim() || !e.title.trim()) err(`${where}: Titel, Lernziel, Anweisung oder Erklärung fehlt`);
  if (e.explanation.trim().length < 25) err(`${where}: Erklärung zu knapp`);
  for (const id of e.grammarIds ?? []) if (!index.grammarById.has(id)) err(`${where}: unbekannter Artikel ${id}`);
  for (const id of e.vocabIds ?? []) if (!index.vocabById.has(id)) err(`${where}: unbekannte Vokabel ${id}`);
  if (e.textId && !index.textById.has(e.textId)) err(`${where}: unbekannter Text ${e.textId}`);
  if ((e.hints ?? []).some((h) => !h.trim())) err(`${where}: leerer Tipp`);

  switch (e.type) {
    case 'choice': {
      if (e.options.length < 3) err(`${where}: mindestens 3 Optionen`);
      const ids = e.options.map((o) => o.id);
      if (new Set(ids).size !== ids.length) err(`${where}: doppelte Options-IDs`);
      if (e.options.filter((o) => o.correct).length !== 1) err(`${where}: genau eine richtige Option erwartet`);
      if (e.options.some((o) => !o.feedback.trim() || !o.text.trim())) err(`${where}: Option ohne Text oder Erklärung`);
      const texts = e.options.map((o) => o.text.trim().toLocaleLowerCase('es'));
      if (new Set(texts).size !== texts.length) err(`${where}: zwei Optionen mit gleichem Text`);
      break;
    }
    case 'gap': {
      const markers = [...e.template.matchAll(/\[\[(\w+)\]\]/g)].map((m) => m[1] as string);
      const gapIds = e.gaps.map((g) => g.id);
      if (markers.length === 0) err(`${where}: keine Lücke im Text`);
      if (new Set(markers).size !== markers.length) err(`${where}: Lücke mehrfach im Text`);
      if (markers.join('|') !== gapIds.join('|')) err(`${where}: Lücken im Text (${markers.join(',')}) passen nicht zu den Antworten (${gapIds.join(',')})`);
      e.gaps.forEach((g) => checkSpec(`${where} Lücke ${g.id}`, g.answer, err));
      break;
    }
    case 'short':
      checkSpec(where, e.answer, err);
      break;
    case 'order': {
      const sorted = (a: string[]) => [...a].sort().join('\u0001');
      if (new Set(e.tokens).size !== e.tokens.length) err(`${where}: Kacheln müssen eindeutig sein`);
      if (e.solutions.length === 0) err(`${where}: keine Lösung`);
      for (const s of e.solutions) {
        if (sorted(s) !== sorted(e.tokens)) err(`${where}: Lösung «${s.join(' ')}» besteht nicht genau aus den Kacheln`);
        if (s.join('\u0001') === e.tokens.join('\u0001')) err(`${where}: Kacheln sind schon in Lösungsreihenfolge (nicht gemischt)`);
      }
      break;
    }
    case 'write':
      if (e.skill !== 'schreiben') err(`${where}: Schreibaufgabe mit falschem Skill`);
      if (!e.brief.addressee.trim() || !e.brief.purpose.trim() || e.brief.info.length < 2) err(`${where}: Aufgabenstellung braucht Adressat, Zweck und Informationen`);
      if (!e.sample.es.trim() || !e.sample.de.trim()) err(`${where}: Musterantwort fehlt`);
      if (e.checklist.length < 3) err(`${where}: Checkliste mit mindestens 3 Punkten erwartet`);
      break;
    case 'speak':
      if (e.skill !== 'sprechen') err(`${where}: Sprechaufgabe mit falschem Skill`);
      if (!e.role.trim() || e.cues.length < 2) err(`${where}: Rolle und mindestens 2 Stichpunkte erwartet`);
      if (!e.sample.es.trim() || !e.sample.de.trim()) err(`${where}: Mustertext fehlt`);
      if (e.checklist.length < 3) err(`${where}: Checkliste mit mindestens 3 Punkten erwartet`);
      break;
  }
}

// ------------------------------------------------------------------ Lexikalische Progression

/**
 * Jedes spanische Wort in Texten, Beispielen, Lösungen und Aufgabenstellungen muss durch eine Vokabel
 * der gleichen oder einer früheren Lektion gedeckt sein (oder in der begründeten Ausnahmeliste stehen).
 */
function checkLexicalProgression(course: Course, err: (m: string) => void): void {
  const allow = new Set(course.lexicalAllowlist.flatMap((a) => a.tokens.map((t) => t.toLocaleLowerCase('es'))));
  const known = (upTo: number): Set<string> => {
    const set = new Set<string>(allow);
    for (const v of course.vocab) {
      if (lessonNumber(course, v.lessonId) <= upTo) v.forms.forEach((f) => wordKeys(f).forEach((k) => set.add(k)));
    }
    return set;
  };
  const cache = new Map<number, Set<string>>();
  const knownFor = (n: number) => {
    let k = cache.get(n);
    if (!k) {
      k = known(n);
      cache.set(n, k);
    }
    return k;
  };
  const withoutLabels = stripAnnouncementLabels;
  const check = (lessonNo: number, where: string, text: string) => {
    const k = knownFor(lessonNo);
    const unknown = [...new Set(wordKeys(withoutLabels(text)).filter((w) => !NUMERAL.test(w) && !k.has(w)))];
    if (unknown.length) err(`Lexik ${where} (Lektion ${lessonNo}): nicht eingeführte Wörter: ${unknown.join(', ')}`);
  };
  // Passagen mit Bindestrich zeigen Endungen oder Stamm+Endung ({es|-ar}, {es|habl-ar}) – das sind keine Wörter.
  const passages = (s: string) =>
    spanishPassages(s)
      .filter((p) => !p.includes('-'))
      .join(' ');

  for (const t of course.texts) {
    const n = lessonNumber(course, t.lessonId);
    check(n, `Text ${t.id} Titel`, t.titleEs);
    t.blocks.forEach((b, i) => {
      check(n, `Text ${t.id} Absatz ${i + 1}`, b.es);
      if (b.heading) check(n, `Text ${t.id} Überschrift ${i + 1}`, b.heading);
    });
    check(n, `Text ${t.id} Einleitung`, passages(t.intro));
  }
  for (const v of course.vocab) {
    const n = lessonNumber(course, v.lessonId);
    check(n, `Vokabel ${v.id} Beispiel`, v.example.es);
    // Auch spanische Passagen im Gebrauchshinweis: Sie dürfen nichts verwenden, das noch nicht eingeführt ist.
    check(n, `Vokabel ${v.id} Hinweis`, passages(v.context));
  }

  for (const e of course.exercises) {
    const n = lessonNumber(course, e.lessonId);
    const w = `Übung ${e.id}`;
    // Nur ausdrücklich als Spanisch markierte Passagen und die Lösungen prüfen; deutsche Erklärtexte bleiben frei.
    walkStrings({ prompt: e.prompt, explanation: e.explanation, hints: e.hints }, w, (s, path) => check(n, path, passages(s)));
    switch (e.type) {
      case 'choice':
        if (e.stem) check(n, `${w} Bezugstext`, passages(e.stem));
        e.options.forEach((o) => {
          check(n, `${w} Option ${o.id}`, passages(o.text));
          check(n, `${w} Option ${o.id} Erklärung`, passages(o.feedback));
        });
        break;
      case 'gap':
        check(n, `${w} Text`, e.template.replace(/\[\[\w+\]\]/g, ' '));
        e.gaps.forEach((g) => specTexts(g.answer).forEach((a) => check(n, `${w} Lücke ${g.id}`, a)));
        break;
      case 'short':
        if (e.answerLang === 'es') specTexts(e.answer).forEach((a) => check(n, `${w} Antwort`, a));
        break;
      case 'order':
        e.solutions.forEach((s) => check(n, `${w} Lösung`, s.join(' ')));
        break;
      case 'write':
        check(n, `${w} Muster`, e.sample.es);
        e.brief.info.forEach((i) => check(n, `${w} Information`, passages(i)));
        break;
      case 'speak':
        check(n, `${w} Muster`, e.sample.es);
        e.cues.forEach((c) => check(n, `${w} Stichpunkt`, passages(c)));
        break;
    }
  }
  /** Gemeinsamer Prüfer für Erklärblöcke (Grammatikartikel und Zwischenerklärungen der Lernschritte). */
  const checkBlocks = (n: number, at: string, blocks: readonly GrammarBlock[]) => {
    blocks.forEach((b, i) => {
      const where = `${at} Block ${i + 1}`;
      switch (b.type) {
        case 'examples':
        case 'contrast':
          b.items.forEach((it) => check(n, where, it.es));
          check(n, `${where} Titel`, passages(b.title ?? ''));
          break;
        case 'p':
        case 'warn':
          check(n, where, passages(b.text));
          break;
        case 'rule':
          check(n, where, passages(b.text));
          check(n, `${where} Titel`, passages(b.title));
          break;
        case 'table':
          b.head.forEach((cell) => check(n, `${where} Kopf`, passages(cell)));
          b.rows.forEach((row) => row.forEach((cell) => check(n, `${where} Zelle`, passages(cell))));
          break;
      }
    });
  };
  for (const g of course.grammar) {
    const n = Math.max(...g.lessonIds.map((id) => lessonNumber(course, id)));
    checkBlocks(n, `Grammatik ${g.id}`, g.blocks);
  }
  for (const l of course.lessons) {
    l.parts?.forEach((p) => {
      checkBlocks(l.number, `Lektion ${l.id} Schritt «${p.key}»`, p.explain);
      check(l.number, `Lektion ${l.id} Schritt «${p.key}» Wozu`, passages(p.purpose));
    });
  }
}

function specTexts(spec: AnswerSpec): string[] {
  return [...spec.accepted, ...(spec.variants ?? []).map((v) => v.text)];
}

/** Hilfsfunktion für Tests/Skripte: wie viele Wörter hat der Klartext einer Inline-Zeichenkette? */
export function plainWords(inline: string): number {
  return countWords(stripInline(inline));
}

export type { GrammarArticle };
