/**
 * Stabile Inhalts-IDs. Eine Rechtschreibkorrektur erzeugt keine neue ID; eine wesentlich
 * andere Aufgabe erhält eine neue (siehe docs/CONTENT_GUIDE.md §4).
 */
export type IdKind = 'lesson' | 'text' | 'vocab' | 'grammar' | 'exercise';

export type LessonId = string;
export type TextId = string;
export type VocabId = string;
export type GrammarId = string;
export type ExerciseId = string;

const PATTERNS: Record<IdKind, RegExp> = {
  lesson: /^geres-[a-z0-9]+-l\d{2}$/,
  text: /^geres-text-[a-z0-9]+-l\d{2}$/,
  vocab: /^geres-vocab-[a-z0-9]+-\d{3}$/,
  grammar: /^geres-grammar-[a-z0-9]+(?:-[a-z0-9]+)*$/,
  exercise: /^geres-ex-[a-z0-9]+-l\d{2}-\d{3}$/,
};

/** Reihenfolge ist relevant: `geres-text-…` darf nicht als Lektion gelten. */
const ORDER: IdKind[] = ['text', 'vocab', 'grammar', 'exercise', 'lesson'];

export function isIdOfKind(id: string, kind: IdKind): boolean {
  return id.length <= 80 && PATTERNS[kind].test(id);
}

/** Syntaktische Art einer ID – unabhängig davon, ob sie im aktuellen Kurs existiert. */
export function kindOfId(id: string): IdKind | null {
  for (const kind of ORDER) if (isIdOfKind(id, kind)) return kind;
  return null;
}

export type Direction = 'de-es' | 'es-de';
export const DIRECTIONS: readonly Direction[] = ['de-es', 'es-de'];

export function makeCardId(vocabId: VocabId, direction: Direction): string {
  return `${vocabId}:${direction}`;
}

export function parseCardId(cardId: string): { vocabId: VocabId; direction: Direction } | null {
  const i = cardId.lastIndexOf(':');
  if (i < 0) return null;
  const vocabId = cardId.slice(0, i);
  const direction = cardId.slice(i + 1);
  if (!isIdOfKind(vocabId, 'vocab')) return null;
  if (direction !== 'de-es' && direction !== 'es-de') return null;
  return { vocabId, direction };
}
