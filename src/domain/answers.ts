import type { AnswerPolicy, AnswerSpec, ChoiceOption } from './content-types.ts';

/**
 * Antwortprüfung für geschlossene Aufgaben.
 *
 * Grundsätze (docs/CONTENT_GUIDE.md §5):
 *  - Unicode-Normalisierung (NFC), überflüssige Leerzeichen und – je Aufgabe – Großschreibung
 *    und Satzzeichen werden normalisiert.
 *  - Akzente werden NICHT pauschal entfernt, `ñ` ist ein eigener Buchstabe.
 *  - Ein Schreibfehler (`spelling`) wird getrennt von einer fachlich falschen Antwort (`wrong`)
 *    erklärt. Ob ein Akzentfehler schon als richtig zählt, bestimmt das Lernziel (`policy.accents`).
 *  - Wörter, deren Akzent die Bedeutung ändert (sí/si, él/el, está/esta …), zählen nie als bloßer
 *    Schreibfehler, sondern als falsche Antwort mit Erklärung.
 */

export const DEFAULT_POLICY: AnswerPolicy = {
  accents: 'required',
  case: 'ignore',
  punctuation: 'ignore',
};

export type Verdict = 'correct' | 'variant' | 'spelling' | 'incomplete' | 'wrong' | 'empty';

export interface CheckResult {
  verdict: Verdict;
  /** Zählt als automatisch richtig beantwortet. */
  accepted: boolean;
  /** Deutscher Hinweis zur Abweichung (falls vorhanden). */
  message?: string;
  /** Musterantwort (erste kanonische Antwort). */
  expected: string;
}

/** Wortpaare, die sich nur im Akzent unterscheiden und Unterschiedliches bedeuten. */
const CONFUSABLES: Record<string, string> = {
  'si|sí': '«si» heißt „wenn/ob“, «sí» heißt „ja“.',
  'el|él': '«el» ist der Artikel „der“, «él» heißt „er“.',
  'esta|está': '«esta» heißt „diese“, «está» ist die Form von „estar“ („ist/befindet sich“).',
  'tu|tú': '«tu» heißt „dein“, «tú» heißt „du“.',
  'mi|mí': '«mi» heißt „mein“, «mí» heißt „mir/mich“ (nach Präposition).',
  'mas|más': '«mas» heißt „aber“, «más» heißt „mehr“.',
  'se|sé': '«se» ist ein Pronomen, «sé» ist eine Form von „saber“/„ser“.',
  'te|té': '«te» heißt „dich/dir“, «té» heißt „Tee“.',
  'que|qué': '«qué» (mit Akzent) ist das Fragewort „was“, «que» heißt „dass/der“.',
  'como|cómo': '«cómo» (mit Akzent) ist das Fragewort „wie“, «como» heißt „wie/als/ich esse“.',
  'donde|dónde': '«dónde» (mit Akzent) fragt „wo“, «donde» heißt „wo“ im Aussagesatz.',
  'quien|quién': '«quién» (mit Akzent) fragt „wer“, «quien» ist das Relativpronomen.',
  'cuando|cuándo': '«cuándo» (mit Akzent) fragt „wann“, «cuando» heißt „wenn/als“.',
  'cual|cuál': '«cuál» (mit Akzent) fragt „welche(r)“.',
};

function pairKey(a: string, b: string): string {
  const [x, y] = [a, b].sort();
  return `${x}|${y}`;
}

/** Erster Schritt jeder Normalisierung: Unicode und typografische Zeichen. */
function canonicalChars(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[\u00a0\u2000-\u200b\u202f\u3000]/g, ' ')
    .replace(/[’‘´`]/g, "'")
    .replace(/[“”«»„]/g, '"')
    .replace(/[–—]/g, '-');
}

export function normalizeAnswer(raw: string, policy: AnswerPolicy): string {
  let t = canonicalChars(raw);
  if (policy.punctuation === 'ignore') t = t.replace(/[¿?¡!.,;:…"'()]/g, ' ');
  t = t.replace(/\s+/g, ' ').trim();
  if (policy.case === 'ignore') t = t.toLocaleLowerCase('es');
  return t;
}

/** Entfernt Akzentzeichen, lässt aber die Tilde auf n/N (ñ) unangetastet. */
export function foldAccents(s: string): string {
  const d = s.normalize('NFD');
  let out = '';
  for (let i = 0; i < d.length; i += 1) {
    const ch = d[i] as string;
    if (/\p{M}/u.test(ch)) {
      const prev = out[out.length - 1];
      if (ch === '̃' && prev !== undefined && /[nN]/.test(prev)) out += ch;
      continue;
    }
    out += ch;
  }
  return out.normalize('NFC');
}

function foldAll(s: string): string {
  return foldAccents(s).replace(/ñ/g, 'n').replace(/Ñ/g, 'N');
}

export function resolvePolicy(spec: { policy?: Partial<AnswerPolicy> }): AnswerPolicy {
  return { ...DEFAULT_POLICY, ...spec.policy };
}

interface Candidate {
  text: string;
  variant: boolean;
  note?: string;
}

function candidatesOf(spec: AnswerSpec): Candidate[] {
  return [
    ...spec.accepted.map((text) => ({ text, variant: false })),
    ...(spec.variants ?? []).map((v) => ({ text: v.text, variant: true, ...(v.note ? { note: v.note } : {}) })),
  ];
}

function tokenSplit(s: string, policy: AnswerPolicy): string[] {
  return normalizeAnswer(s, { ...policy, case: 'ignore', punctuation: 'ignore' }).split(' ').filter(Boolean);
}

/** Findet ein bedeutungsändernd verwechselbares Wortpaar, falls die Antwort sich nur dadurch unterscheidet. */
function findConfusable(input: string, expected: string, policy: AnswerPolicy): string | null {
  const a = tokenSplit(input, policy);
  const b = tokenSplit(expected, policy);
  if (a.length !== b.length) return null;
  for (let i = 0; i < a.length; i += 1) {
    const x = a[i] as string;
    const y = b[i] as string;
    if (x === y) continue;
    const msg = CONFUSABLES[pairKey(x, y)];
    if (msg) return msg;
  }
  return null;
}

export function checkAnswer(input: string, spec: AnswerSpec): CheckResult {
  const policy = resolvePolicy(spec);
  const expected = spec.accepted[0] ?? '';
  const result = (verdict: Verdict, accepted: boolean, message?: string): CheckResult => ({
    verdict,
    accepted,
    expected,
    ...(message ? { message } : {}),
  });

  const norm = (s: string) => normalizeAnswer(s, policy);
  const n = norm(input);
  if (n === '') return result('empty', false);

  const candidates = candidatesOf(spec);

  // 1. Exakter Treffer (nach Normalisierung gemäß Aufgabenpolicy).
  for (const c of candidates) {
    if (norm(c.text) === n) {
      return c.variant ? result('variant', true, c.note) : result('correct', true);
    }
  }

  // 2. Bekannte falsche und unvollständige Antworten mit gezielter Erklärung.
  for (const w of spec.knownWrong ?? []) {
    if (norm(w.text) === n) return result('wrong', false, w.message);
  }
  for (const w of spec.nearMisses ?? []) {
    if (norm(w.text) === n) return result('incomplete', false, w.message);
  }

  // 3. Unterschiede, die nur die Schreibung betreffen.
  for (const c of candidates) {
    // 3a. nur Akzente (ñ bleibt unverändert und unterscheidet sich daher weiterhin)
    if (norm(foldAccents(c.text)) === norm(foldAccents(input))) {
      const confusable = findConfusable(input, c.text, policy);
      if (confusable) {
        return result('wrong', false, `Das ist ein anderes Wort: ${confusable} Gesucht: «${c.text}».`);
      }
      if (policy.accents === 'tolerated') {
        return result('spelling', true, `Schreibweise beachten: «${c.text}» (Akzente gehören zur Rechtschreibung).`);
      }
      return result(
        'spelling',
        false,
        `Inhaltlich richtig, aber die Akzente stimmen nicht. Richtig geschrieben: «${c.text}».`,
      );
    }
    // 3b. ñ/n verwechselt
    if (norm(foldAll(c.text)) === norm(foldAll(input))) {
      return result(
        'spelling',
        false,
        `Das «ñ» ist ein eigener Buchstabe, kein Akzent – «n» und «ñ» sind verschiedene Wörter. Richtig: «${c.text}».`,
      );
    }
    // 3c. nur Groß-/Kleinschreibung oder Satzzeichen (nur relevant, wenn die Policy sie verlangt)
    const loose = (s: string) =>
      normalizeAnswer(s, { accents: 'required', case: 'ignore', punctuation: 'ignore' });
    if (loose(c.text) === loose(input)) {
      const onlyCase =
        normalizeAnswer(c.text, { ...policy, case: 'ignore' }) === normalizeAnswer(input, { ...policy, case: 'ignore' });
      return result(
        'spelling',
        false,
        onlyCase
          ? `Achte auf die Groß- und Kleinschreibung. Richtig: «${c.text}».`
          : `Achte auf die Satzzeichen: Spanische Fragen und Ausrufe beginnen mit ¿ bzw. ¡. Richtig: «${c.text}».`,
      );
    }
  }

  return result('wrong', false);
}

// ------------------------------------------------------------------ Lücken

export interface GapResult {
  verdict: Verdict;
  accepted: boolean;
  perGap: CheckResult[];
}

export function checkGaps(gaps: { answer: AnswerSpec }[], inputs: string[]): GapResult {
  const perGap = gaps.map((g, i) => checkAnswer(inputs[i] ?? '', g.answer));
  const accepted = perGap.every((r) => r.accepted);
  let verdict: Verdict;
  if (perGap.some((r) => r.verdict === 'empty')) verdict = 'empty';
  else if (accepted) verdict = perGap.every((r) => r.verdict === 'correct' || r.verdict === 'variant') ? 'correct' : 'spelling';
  else if (perGap.every((r) => r.accepted || r.verdict === 'spelling')) verdict = 'spelling';
  else verdict = 'wrong';
  return { verdict, accepted, perGap };
}

// ------------------------------------------------------------------ Satzordnung

export interface OrderResult {
  verdict: 'correct' | 'wrong' | 'empty';
  accepted: boolean;
  /** Pro Position: stimmt das Token mit der nächstliegenden Musterlösung überein? */
  positions: boolean[];
  expected: string[];
}

export function checkOrder(sequence: string[], solutions: string[][]): OrderResult {
  const expected = solutions[0] ?? [];
  if (sequence.length === 0) return { verdict: 'empty', accepted: false, positions: [], expected };
  const same = (a: string[], b: string[]) => a.length === b.length && a.every((t, i) => t === b[i]);
  if (solutions.some((s) => same(s, sequence))) {
    return { verdict: 'correct', accepted: true, positions: sequence.map(() => true), expected };
  }
  // Positionsrückmeldung relativ zur am besten passenden Lösung.
  let best = expected;
  let bestScore = -1;
  for (const s of solutions) {
    const score = sequence.filter((t, i) => s[i] === t).length;
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return {
    verdict: 'wrong',
    accepted: false,
    positions: sequence.map((t, i) => best[i] === t),
    expected: best,
  };
}

// ------------------------------------------------------------------ Auswahl

export interface ChoiceResult {
  verdict: 'correct' | 'wrong' | 'empty';
  accepted: boolean;
  feedback: string;
  correctOptionId: string;
}

export function checkChoice(options: ChoiceOption[], selectedId: string | null): ChoiceResult {
  const correct = options.find((o) => o.correct);
  const correctOptionId = correct?.id ?? '';
  if (!selectedId) return { verdict: 'empty', accepted: false, feedback: '', correctOptionId };
  const chosen = options.find((o) => o.id === selectedId);
  if (!chosen) return { verdict: 'empty', accepted: false, feedback: '', correctOptionId };
  const ok = chosen.correct === true;
  return { verdict: ok ? 'correct' : 'wrong', accepted: ok, feedback: chosen.feedback, correctOptionId };
}
