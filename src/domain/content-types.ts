import type { ExerciseId, GrammarId, LessonId, TextId, VocabId } from './ids.ts';

/** Reine Datentypen des Kurses. Kein React, kein DOM (siehe docs/ARCHITECTURE.md §2). */

export type Level = 'A1' | 'A2' | 'B1' | 'B2';
export type Variety = 'es-ES' | 'es-general';
export type ReviewStatus = 'draft' | 'reviewed-with-findings' | 'reviewed';

export interface Rights {
  /** z. B. „Neu verfasst für geres (KI-unterstützt)“. */
  origin: string;
  author: string;
  /** Lizenz der Inhalte – bis zur Entscheidung (Sitzung 05) ausdrücklich „offen“. */
  license: string;
  thirdParty: string;
}

export interface ReviewEntry {
  date: string;
  /** Prüfende Instanz – ehrlich benannt (Selbstdurchsicht, KI-Gegenprüfung, …). */
  reviewer: string;
  scope: string;
  findings: string[];
  openFindings: string[];
}

export interface Review {
  status: ReviewStatus;
  entries: ReviewEntry[];
}

/** Gemeinsame Felder aller Inhaltsdatensätze. */
export interface Versioned {
  revision: number;
  /**
   * Hebt eine Aufgabe fachlich so stark, dass frühere Versuche nicht mehr als Nachweis gelten.
   * Die Versuche bleiben gespeichert; sie werden nur als „Aufgabe überarbeitet“ markiert.
   */
  resetsProgressSince?: number;
}

export type WordClass =
  | 'nomen'
  | 'verb'
  | 'adjektiv'
  | 'adverb'
  | 'praeposition'
  | 'pronomen'
  | 'artikel'
  | 'konjunktion'
  | 'zahl'
  | 'fragewort'
  | 'wendung';

export interface VocabEntry extends Versioned {
  id: VocabId;
  /** Lektion, in der der Eintrag eingeführt wird (für die Progressionsprüfung). */
  lessonId: LessonId;
  /** Anzeigeform. Nomen mit Artikel („la habitación“), Verben im Infinitiv. */
  es: string;
  de: string;
  pos: WordClass;
  gender?: 'm' | 'f' | 'mf';
  plural?: string;
  /** Zulässige deutsche Antworten beim Abruf Spanisch → Deutsch (inkl. `de`). */
  acceptDe: string[];
  /** Zulässige spanische Antworten beim Abruf Deutsch → Spanisch (inkl. `es`). */
  acceptEs: string[];
  /** Alle im Kurs vorkommenden Formen (für das Glossar im Text). */
  forms: string[];
  example: { es: string; de: string };
  /** Kurzer Kontext / Gebrauchshinweis (Deutsch). */
  context: string;
  variety?: Variety;
}

// ---------------------------------------------------------------- Texte

export interface TextBlock {
  heading?: string;
  speaker?: string;
  /** Reiner Spanischtext (Klartext, kein Markup). */
  es: string;
  de: string;
}

export interface TextDoc extends Versioned {
  id: TextId;
  lessonId: LessonId;
  kind: 'dialog' | 'anzeige' | 'nachrichten' | 'tagesuebersicht' | 'hinweise';
  titleEs: string;
  titleDe: string;
  /** Kurze deutsche Einordnung der Situation (Inline-Markup). */
  intro: string;
  blocks: TextBlock[];
}

// ---------------------------------------------------------------- Grammatik

export type GrammarBlock =
  | { type: 'p'; text: string }
  | { type: 'rule'; title: string; text: string }
  | { type: 'examples'; title?: string; items: { es: string; de: string; note?: string }[] }
  | { type: 'table'; caption?: string; head: string[]; rows: string[][] }
  | { type: 'contrast'; title: string; items: { es: string; de: string; note?: string }[] }
  | { type: 'warn'; text: string };

export interface GrammarArticle extends Versioned {
  id: GrammarId;
  title: string;
  /** Ein Satz: worum es geht (Inline-Markup). */
  summary: string;
  level: Level;
  lessonIds: LessonId[];
  /** Kanonische Übungen (gehören je einer Lektion) – hier nur referenziert, nicht kopiert. */
  exerciseIds: ExerciseId[];
  blocks: GrammarBlock[];
  rights: Rights;
  review: Review;
}

// ---------------------------------------------------------------- Übungen

export type AccentPolicy = 'required' | 'tolerated';
export type CasePolicy = 'ignore' | 'required';
export type PunctuationPolicy = 'ignore' | 'required';

export interface AnswerPolicy {
  /** `required`: Akzentfehler = Schreibfehler, zählt noch nicht als richtig (Standard). */
  accents: AccentPolicy;
  case: CasePolicy;
  punctuation: PunctuationPolicy;
}

export interface MessageEntry {
  text: string;
  message: string;
}

export interface AnswerSpec {
  /** Kanonische richtige Antworten; die erste wird als Musterantwort angezeigt. */
  accepted: string[];
  /** Ebenfalls richtige Varianten, mit optionalem Hinweis. */
  variants?: { text: string; note?: string }[];
  /** Inhaltlich fast richtig, formal unvollständig (z. B. Nomen ohne Artikel). */
  nearMisses?: MessageEntry[];
  /** Bekannte falsche Antworten mit gezielter Erklärung. */
  knownWrong?: MessageEntry[];
  policy?: Partial<AnswerPolicy>;
}

export type ExerciseType = 'choice' | 'gap' | 'short' | 'order' | 'write' | 'speak';
export type Skill = 'lesen' | 'wortschatz' | 'grammatik' | 'schreiben' | 'sprechen';

interface ExerciseBase extends Versioned {
  id: ExerciseId;
  lessonId: LessonId;
  title: string;
  /** Lernziel in einem Satz (Deutsch). */
  goal: string;
  skill: Skill;
  /** Arbeitsanweisung (Inline-Markup). */
  prompt: string;
  /** Kurze deutsche Erklärung, die nach der Antwort immer erscheint (Inline-Markup). */
  explanation: string;
  /** Abgestufte Tipps; ihre Nutzung wird als Hilfe gespeichert. */
  hints?: string[];
  grammarIds?: GrammarId[];
  vocabIds?: VocabId[];
  textId?: TextId;
}

export interface ChoiceOption {
  id: string;
  /** Inline-Markup. */
  text: string;
  correct?: boolean;
  /** Erklärung, warum diese Option (nicht) passt. */
  feedback: string;
}

export interface ChoiceExercise extends ExerciseBase {
  type: 'choice';
  /** Optionaler Bezugstext (Inline-Markup), z. B. ein zitierter Satz. */
  stem?: string;
  options: ChoiceOption[];
}

export interface GapExercise extends ExerciseBase {
  type: 'gap';
  /** Spanischer Text mit Lücken `[[1]]`, `[[2]]` … */
  template: string;
  gaps: { id: string; answer: AnswerSpec }[];
}

export interface ShortExercise extends ExerciseBase {
  type: 'short';
  answer: AnswerSpec;
  /** Sprache der erwarteten Antwort. */
  answerLang: 'es' | 'de';
  placeholder?: string;
}

export interface OrderExercise extends ExerciseBase {
  type: 'order';
  /** Kacheln in der Anzeigereihenfolge (bewusst gemischt). */
  tokens: string[];
  /** Richtige Reihenfolgen als Token-Folgen; die erste ist die Musterlösung. */
  solutions: string[][];
}

export interface WriteExercise extends ExerciseBase {
  type: 'write';
  brief: { addressee: string; purpose: string; info: string[] };
  /** Musterantwort (Spanisch) und deutsche Übersetzung. */
  sample: { es: string; de: string };
  /** Konkrete Selbstprüf-Checkliste (Deutsch). */
  checklist: string[];
}

export interface SpeakExercise extends ExerciseBase {
  type: 'speak';
  role: string;
  cues: string[];
  sample: { es: string; de: string };
  checklist: string[];
}

export type Exercise =
  | ChoiceExercise
  | GapExercise
  | ShortExercise
  | OrderExercise
  | WriteExercise
  | SpeakExercise;

// ---------------------------------------------------------------- Lektion & Kurs

/**
 * Ein Lernschritt einer Lektion: kleine Einheit mit eigenem Zweck, kurzer Zwischenerklärung, den dazugehörigen
 * Wörtern und Aufgaben. Die Gliederung ändert keine IDs: Übungen, Vokabeln und Grammatikartikel behalten ihre
 * stabilen IDs; die Teile ordnen sie nur. `Lesson.exerciseIds` bleibt die Arbeitsreihenfolge und ist die
 * Aneinanderreihung der Übungen aller Teile (der Validator prüft das).
 */
export interface LessonPart {
  /** Stabiler Schlüssel innerhalb der Lektion (kleingeschrieben, mit Bindestrich); Teil der Adresse des Schritts. */
  key: string;
  /** Kurzer deutscher Titel ohne Markup, z. B. „ich und du: soy, eres“. */
  title: string;
  /** „Wozu?“ – ein Satz, der das Ziel des Schritts nennt (Inline-Markup). */
  purpose: string;
  /** Kurze Zwischenerklärung in Portionen (darf leer sein, wenn der Schritt nur übt). */
  explain: GrammarBlock[];
  /** Vertiefende Grammatikartikel zu diesem Schritt (Teilmenge von `Lesson.grammarIds`). */
  grammarIds?: GrammarId[];
  /** Wörter dieses Schritts (alle Vokabeln der Lektion sind genau einem Teil zugeordnet). */
  vocabIds: VocabId[];
  /** Aufgaben dieses Schritts in Arbeitsreihenfolge (mindestens eine). */
  exerciseIds: ExerciseId[];
  /** Die letzten `checkCount` Aufgaben sind kurze Verständnisprüfungen (geschlossene Aufgaben, 0–2). */
  checkCount: number;
}

export interface Lesson extends Versioned {
  id: LessonId;
  number: number;
  title: string;
  level: Level;
  variety: Variety;
  /** Situation in einem Satz (Inline-Markup). */
  situation: string;
  goals: string[];
  /** Empfohlene Vorkenntnisse – nur Anzeige, keine Sperre. */
  recommended: string;
  /** Zusammenfassung der neuen Sprachmittel (Deutsch). */
  focus: string[];
  estimatedMinutes: number;
  textId: TextId;
  vocabIds: VocabId[];
  grammarIds: GrammarId[];
  /** Geordnete Übungen; die letzten sind die Abschlussaufgaben. */
  exerciseIds: ExerciseId[];
  /** Gliederung in Lernschritte (optional; ohne Gliederung ist die Lektion ein einziger Schritt). */
  parts?: LessonPart[];
  rights: Rights;
  review: Review;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  /** Ehrlicher Hinweis zum Umfang (kein vollständiger A1-Kurs). */
  scopeNote: string;
  lessonIds: LessonId[];
}

export interface Course {
  id: string;
  title: string;
  /** Inhaltsversion – getrennt von der Datenformatversion des Exports. */
  contentVersion: string;
  language: { learning: 'es'; instruction: 'de' };
  modules: CourseModule[];
  lessons: Lesson[];
  texts: TextDoc[];
  vocab: VocabEntry[];
  grammar: GrammarArticle[];
  exercises: Exercise[];
  /** Eigennamen und Ziffern, die in Texten ohne Vokabeleintrag erlaubt sind (mit Begründung). */
  lexicalAllowlist: { tokens: string[]; reason: string }[];
}
