import type {
  AnswerSpec, ChoiceExercise, Exercise, GapExercise, OrderExercise, Review, Rights, ShortExercise, SpeakExercise,
  VocabEntry, WordClass, WriteExercise,
} from '../domain/content-types.ts';
import type { LessonId } from '../domain/ids.ts';
import { wordKeys } from '../domain/words.ts';

/** Hilfsfunktionen zum knappen, aber vollständig typisierten Verfassen von Inhalten. */

export const lessonId = (n: number): LessonId => `geres-a1-l0${n}`;
export const textId = (n: number): string => `geres-text-a1-l0${n}`;
const pad = (n: number): string => String(n).padStart(3, '0');
export const exId = (lesson: number, n: number): string => `geres-ex-a1-l0${lesson}-${pad(n)}`;
export const vocabId = (topic: string, n: number): string => `geres-vocab-${topic}-${pad(n)}`;

export const RIGHTS: Rights = {
  origin: 'Neu verfasst für geres (KI-unterstützt, mit Claude erstellt); kein Lehrbuch-, Web- oder Fremdtext übernommen.',
  author: 'Projekt geres (Redaktion: Projektinhaber, Entwurf mit Claude)',
  license: 'Lizenz noch offen – wird vor der öffentlichen Veröffentlichung (Sitzung 05) festgelegt; bis dahin alle Rechte vorbehalten.',
  thirdParty: 'Keine fremden Texte, Bilder oder Audios enthalten.',
};

export const SELF_REVIEW_DATE = '2026-11-30';
export const S02_REVIEW_DATE = '2026-12-07';

/** Zusammenfassung der KI-Gegenprüfung (Details und Status je Befund: docs/reviews/S01-content-review.md). */
const CROSS_CHECK_SUMMARY =
  'KI-Gegenprüfung: 36 Befunde (3 hoch, 14 mittel, 19 niedrig). Alle hohen und mittleren Befunde zu Aufgaben, Texten und Erklärungen wurden korrigiert, ebenso die meisten niedrigen; ein Teil blieb bewusst unverändert oder offen (Status je Befund im Prüfdokument).';

/** Zusammenfassung der KI-Gegenprüfung der Sitzung 02 (Details und Status je Befund: docs/reviews/S02-content-review.md). */
const S02_CROSS_CHECK_SUMMARY =
  'KI-Gegenprüfung Sitzung 02: 20 Befunde (0 hoch, 10 mittel, 10 niedrig) und Hinweise zur Regionalität. 16 wurden korrigiert, einer teilweise (Belastung des Schritts „hay und estar“), einer bewusst nicht geändert; zwei (Natürlichkeit des L1-Dialogs, Weite einzelner deutscher Antworten) und die Regionalfragen bleiben offen.';

export function review(findings: string[] = [], openFindings: string[] = []): Review {
  return {
    status: 'reviewed-with-findings',
    entries: [
      {
        date: SELF_REVIEW_DATE,
        reviewer: 'Autor-Selbstdurchsicht und KI-Gegenprüfung in einem getrennten Claude-Kontext (siehe docs/reviews/S01-content-review.md). Keine Prüfung durch Muttersprachler, Lehrkräfte oder Lernende.',
        scope: 'Sprachliche Richtigkeit, Progression, Eindeutigkeit der Lösungen und Antwortvarianten, deutsche Erklärungen',
        findings: [CROSS_CHECK_SUMMARY, ...findings],
        openFindings: [
          'Noch keine fachkundige menschliche Prüfung (Muttersprachler/Lehrkraft).',
          'Noch keine Erprobung mit Lernenden.',
          ...openFindings,
        ],
      },
      {
        date: S02_REVIEW_DATE,
        reviewer: 'Autor-Selbstdurchsicht und unabhängige KI-Gegenprüfung in einem getrennten Claude-Kontext (siehe docs/reviews/S02-content-review.md). Keine Prüfung durch Muttersprachler, Lehrkräfte oder Lernende.',
        scope: 'Gliederung in Lernschritte, neue Zwischenerklärungen und Kurzaufgaben, Korrekturen der Sitzung 02; erneute Durchsicht der Lektionen, Grammatikartikel und Vokabellisten',
        findings: [S02_CROSS_CHECK_SUMMARY],
        openFindings: [
          'Noch keine fachkundige menschliche Prüfung (Muttersprachler/Lehrkraft), auch nicht für die neuen Kurzaufgaben und Zwischenerklärungen.',
          'Noch keine Erprobung mit Lernenden: Ob die Gliederung in Schritte die Lernbelastung tatsächlich senkt, ist offen.',
          'Offen für die Fachprüfung: Natürlichkeit des Dialogs in Lektion 1, Regionalität einzelner Wendungen ({es|mucho gusto}, {es|vale}, {es|vosotros}) und die Weite einzelner zulässiger deutscher Antworten.',
        ],
      },
    ],
  };
}

// ------------------------------------------------------------------ Vokabeln

export interface VocabInput {
  es: string;
  de: string;
  pos: WordClass;
  gender?: 'm' | 'f' | 'mf';
  plural?: string;
  /** Weitere zulässige deutsche Antworten (es→de), zusätzlich zu `de`. */
  acceptDe?: string[];
  /** Weitere zulässige spanische Antworten (de→es), zusätzlich zu `es`. */
  acceptEs?: string[];
  /** Alle Formen für das Glossar; sonst aus `es` (und `plural`) abgeleitet. */
  forms?: string[];
  example: [es: string, de: string];
  context: string;
}

const ARTICLES = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas']);

function deriveForms(input: VocabInput): string[] {
  const parts = [input.es, ...(input.plural ? [input.plural] : [])];
  const out = new Set<string>();
  for (const part of parts) {
    for (const alt of part.split('/')) {
      let keys = wordKeys(alt);
      if (input.pos === 'nomen' && keys.length > 1 && ARTICLES.has(keys[0] as string)) keys = keys.slice(1);
      keys.forEach((k) => out.add(k));
    }
  }
  return [...out];
}

export function vocab(id: string, lesson: number, v: VocabInput): VocabEntry {
  return {
    id,
    lessonId: lessonId(lesson),
    revision: 1,
    es: v.es,
    de: v.de,
    pos: v.pos,
    ...(v.gender ? { gender: v.gender } : {}),
    ...(v.plural ? { plural: v.plural } : {}),
    acceptDe: [v.de, ...(v.acceptDe ?? [])],
    acceptEs: [v.es, ...(v.acceptEs ?? [])],
    forms: v.forms ?? deriveForms(v),
    example: { es: v.example[0], de: v.example[1] },
    context: v.context,
  };
}

// ------------------------------------------------------------------ Übungen

interface CommonInput {
  title: string;
  goal: string;
  prompt: string;
  explanation: string;
  hints?: string[];
  grammarIds?: string[];
  vocabIds?: string[];
  textId?: string;
  /** Inhaltliche Fassung der Aufgabe (Standard 1). Eine Rechtschreibkorrektur erhöht sie nicht. */
  revision?: number;
  /** Erst ab dieser Fassung gelten alte Versuche nicht mehr (fachliche Änderung der Aufgabe). */
  resetsProgressSince?: number;
}

function common(lesson: number, n: number, input: CommonInput) {
  return {
    id: exId(lesson, n),
    lessonId: lessonId(lesson),
    revision: input.revision ?? 1,
    ...(input.resetsProgressSince !== undefined ? { resetsProgressSince: input.resetsProgressSince } : {}),
    title: input.title,
    goal: input.goal,
    prompt: input.prompt,
    explanation: input.explanation,
    ...(input.hints ? { hints: input.hints } : {}),
    ...(input.grammarIds ? { grammarIds: input.grammarIds } : {}),
    ...(input.vocabIds ? { vocabIds: input.vocabIds } : {}),
    ...(input.textId ? { textId: input.textId } : {}),
  };
}

export function choice(
  lesson: number, n: number,
  input: CommonInput & { skill?: 'lesen' | 'grammatik' | 'wortschatz'; stem?: string; options: ChoiceExercise['options'] },
): ChoiceExercise {
  return {
    ...common(lesson, n, input),
    type: 'choice',
    skill: input.skill ?? 'lesen',
    ...(input.stem ? { stem: input.stem } : {}),
    options: input.options,
  };
}

export function gap(
  lesson: number, n: number,
  input: CommonInput & { skill?: 'grammatik' | 'wortschatz'; template: string; gaps: GapExercise['gaps'] },
): GapExercise {
  return { ...common(lesson, n, input), type: 'gap', skill: input.skill ?? 'grammatik', template: input.template, gaps: input.gaps };
}

export function short(
  lesson: number, n: number,
  input: CommonInput & { skill?: 'grammatik' | 'wortschatz'; answer: AnswerSpec; answerLang?: 'es' | 'de'; placeholder?: string },
): ShortExercise {
  return {
    ...common(lesson, n, input),
    type: 'short',
    skill: input.skill ?? 'grammatik',
    answer: input.answer,
    answerLang: input.answerLang ?? 'es',
    ...(input.placeholder ? { placeholder: input.placeholder } : {}),
  };
}

export function order(
  lesson: number, n: number,
  input: CommonInput & { skill?: 'grammatik' | 'wortschatz'; tokens: string[]; solutions: string[][] },
): OrderExercise {
  return { ...common(lesson, n, input), type: 'order', skill: input.skill ?? 'grammatik', tokens: input.tokens, solutions: input.solutions };
}

export function write(
  lesson: number, n: number,
  input: CommonInput & { brief: WriteExercise['brief']; sample: WriteExercise['sample']; checklist: string[] },
): WriteExercise {
  return { ...common(lesson, n, input), type: 'write', skill: 'schreiben', brief: input.brief, sample: input.sample, checklist: input.checklist };
}

export function speak(
  lesson: number, n: number,
  input: CommonInput & { role: string; cues: string[]; sample: SpeakExercise['sample']; checklist: string[] },
): SpeakExercise {
  return { ...common(lesson, n, input), type: 'speak', skill: 'sprechen', role: input.role, cues: input.cues, sample: input.sample, checklist: input.checklist };
}

export const opt = (id: string, text: string, feedback: string, correct = false): ChoiceExercise['options'][number] => ({
  id, text, feedback, ...(correct ? { correct: true } : {}),
});

export function exerciseIds(list: Exercise[]): string[] {
  return list.map((e) => e.id);
}

/** Kanonische IDs der acht Grammatikartikel (Sitzung 01). */
export const GRAMMAR = {
  ser: 'geres-grammar-ser',
  fragen: 'geres-grammar-fragen-negation',
  artikel: 'geres-grammar-artikel-genus',
  plural: 'geres-grammar-plural-adjektive',
  hayEstar: 'geres-grammar-hay-estar-ser',
  praesens: 'geres-grammar-praesens-regelmaessig',
  zahlen: 'geres-grammar-zahlen-uhrzeit',
  gustar: 'geres-grammar-gustar',
} as const;
