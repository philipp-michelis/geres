import { z } from 'zod';
import type { ExerciseType } from './content-types.ts';
import { LearningDataSchema, type LearningData } from './learning-types.ts';

/**
 * Versioniertes Sicherungsformat (Export/Import) – rein und ohne Browser-APIs.
 *
 * Regeln (docs/ARCHITECTURE.md §5):
 *  - Alles wird VOR einer Änderung vollständig geprüft: Größe, JSON, Format, Version, Struktur,
 *    Wertebereiche, doppelte IDs, interne Referenzen.
 *  - Zukünftige Formatversionen werden abgewiesen.
 *  - Syntaktisch gültige, im aktuellen Kurs unbekannte Inhalts-IDs sind KEIN Fehler: Sie werden als
 *    „nicht zuordenbar“ ausgewiesen, bleiben für den nächsten Export erhalten und zählen nicht.
 *  - Texte sind Daten und werden nie als HTML oder Code interpretiert.
 */

export const BACKUP_FORMAT = 'geres-export';
export const BACKUP_VERSION = 1;
/** Zeichenlimit der Datei (≈ Byte bei überwiegend ASCII); die Oberfläche prüft zusätzlich `file.size`. */
export const MAX_BACKUP_CHARS = 10 * 1024 * 1024;

export const BackupSchema = z.strictObject({
  format: z.literal(BACKUP_FORMAT),
  formatVersion: z.literal(BACKUP_VERSION),
  exportedAt: z.string().max(40),
  app: z.strictObject({ name: z.literal('geres'), version: z.string().max(40) }),
  content: z.strictObject({ courseId: z.string().max(80), contentVersion: z.string().max(40) }),
  data: LearningDataSchema,
});
export type Backup = z.infer<typeof BackupSchema>;

/** Was der aktuelle Kurs kennt – aus dem Inhaltsindex abgeleitet. */
export interface ContentIndex {
  lessonIds: ReadonlySet<string>;
  vocabIds: ReadonlySet<string>;
  grammarIds: ReadonlySet<string>;
  exerciseTypes: ReadonlyMap<string, ExerciseType>;
}

export type BackupErrorCode = 'too-large' | 'not-json' | 'not-geres' | 'unsupported-version' | 'invalid' | 'inconsistent';

export interface BackupError {
  ok: false;
  code: BackupErrorCode;
  /** Verständliche deutsche Meldung für die Oberfläche. */
  message: string;
  details: string[];
}

export interface BackupOk {
  ok: true;
  backup: Backup;
}

function fail(code: BackupErrorCode, message: string, details: string[] = []): BackupError {
  return { ok: false, code, message, details };
}

function formatIssue(issue: z.core.$ZodIssue): string {
  const path = issue.path.length ? issue.path.join('.') : '(Datei)';
  return `${path}: ${issue.message}`;
}

/** Strukturprüfung: Datei als Text → geprüftes Backup oder verständlicher Fehler. Ändert nichts. */
export function parseBackup(text: string): BackupOk | BackupError {
  if (text.length > MAX_BACKUP_CHARS) {
    return fail('too-large', 'Die Datei ist zu groß für eine geres-Sicherung (Grenze: 10 MB).');
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail('not-json', 'Die Datei ist kein gültiges JSON und möglicherweise beschädigt. Es wurde nichts verändert.');
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return fail('not-geres', 'Die Datei ist keine geres-Sicherung. Es wurde nichts verändert.');
  }
  const head = raw as Record<string, unknown>;
  if (head['format'] !== BACKUP_FORMAT) {
    return fail('not-geres', 'Die Datei ist keine geres-Sicherung (Kennung «geres-export» fehlt). Es wurde nichts verändert.');
  }
  const version = head['formatVersion'];
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return fail('invalid', 'Die Formatversion der Sicherung ist ungültig. Es wurde nichts verändert.');
  }
  if (version > BACKUP_VERSION) {
    return fail(
      'unsupported-version',
      `Diese Sicherung hat das Format ${version}, diese geres-Version versteht nur Format ${BACKUP_VERSION}. Bitte geres aktualisieren. Es wurde nichts verändert.`,
    );
  }
  const parsed = BackupSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues.slice(0, 8).map(formatIssue);
    return fail('invalid', 'Die Sicherung enthält ungültige Daten. Es wurde nichts verändert.', details);
  }
  const consistency = checkConsistency(parsed.data.data);
  if (consistency.length > 0) {
    return fail('inconsistent', 'Die Sicherung ist in sich widersprüchlich. Es wurde nichts verändert.', consistency.slice(0, 8));
  }
  return { ok: true, backup: parsed.data };
}

function duplicates(ids: string[]): string[] {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) dup.add(id);
    seen.add(id);
  }
  return [...dup];
}

/** Interne Referenzen und Eindeutigkeit – unabhängig vom aktuellen Kurs. */
export function checkConsistency(data: LearningData): string[] {
  const issues: string[] = [];
  for (const id of duplicates(data.exercises.map((e) => e.exerciseId))) issues.push(`Aufgabe doppelt vorhanden: ${id}`);
  for (const id of duplicates(data.drafts.map((d) => d.exerciseId))) issues.push(`Entwurf doppelt vorhanden: ${id}`);
  for (const id of duplicates(data.cards.map((c) => c.cardId))) issues.push(`Karte doppelt vorhanden: ${id}`);
  for (const id of duplicates(data.reviewSessions.map((s) => s.id))) issues.push(`Wiederholungssitzung doppelt vorhanden: ${id}`);

  const cardIds = new Set(data.cards.map((c) => c.cardId));
  const active = data.reviewSessions.filter((s) => s.status === 'active');
  if (active.length > 1) issues.push('Mehr als eine aktive Wiederholungssitzung');
  for (const s of data.reviewSessions) {
    if (s.index > s.queue.length) issues.push(`Sitzung ${s.id}: Position hinter dem Ende der Warteschlange`);
    for (const cardId of s.queue) {
      if (!cardIds.has(cardId)) {
        issues.push(`Sitzung ${s.id} verweist auf fehlende Karte ${cardId}`);
        break;
      }
    }
  }
  return issues;
}

/** Prüfung gegen den aktuellen Kurs: nur Widersprüche zu BEKANNTEN Inhalten sind Fehler. */
export function checkAgainstContent(data: LearningData, content: ContentIndex): string[] {
  const issues: string[] = [];
  for (const d of data.drafts) {
    const type = content.exerciseTypes.get(d.exerciseId);
    if (type !== undefined && type !== 'write') issues.push(`Entwurf ${d.exerciseId}: Aufgabe ist keine Schreibaufgabe`);
  }
  return issues;
}

// ------------------------------------------------------------ bekannt / nicht zuordenbar

export interface UnmappedSummary {
  exercises: string[];
  drafts: string[];
  cards: string[];
  reviewLog: number;
  total: number;
}

export interface Partition {
  /** Nur Datensätze, die der aktuelle Kurs kennt – Basis für Anzeigen und Zähler. */
  known: LearningData;
  unmapped: UnmappedSummary;
}

/** Trennt bekannte von unbekannten Inhalts-IDs. Nichts wird gelöscht – `data` bleibt Quelle für den Export. */
export function partitionData(data: LearningData, content: ContentIndex): Partition {
  const exercises = data.exercises.filter((e) => content.exerciseTypes.has(e.exerciseId));
  const drafts = data.drafts.filter((d) => content.exerciseTypes.has(d.exerciseId));
  const cards = data.cards.filter((c) => content.vocabIds.has(c.vocabId));
  const cardIds = new Set(cards.map((c) => c.cardId));
  const reviewLog = data.reviewLog.filter((l) => cardIds.has(l.cardId));
  const position = data.position && content.lessonIds.has(data.position.lessonId) ? data.position : null;
  const unmapped: UnmappedSummary = {
    exercises: data.exercises.filter((e) => !content.exerciseTypes.has(e.exerciseId)).map((e) => e.exerciseId),
    drafts: data.drafts.filter((d) => !content.exerciseTypes.has(d.exerciseId)).map((d) => d.exerciseId),
    cards: data.cards.filter((c) => !content.vocabIds.has(c.vocabId)).map((c) => c.cardId),
    reviewLog: data.reviewLog.length - reviewLog.length,
    total: 0,
  };
  unmapped.total = unmapped.exercises.length + unmapped.drafts.length + unmapped.cards.length + unmapped.reviewLog;
  const sessions = data.reviewSessions.map((s) => ({ ...s, queue: s.queue.filter((id) => cardIds.has(id)) }));
  return {
    known: { ...data, exercises, drafts, cards, reviewLog, reviewSessions: sessions, position },
    unmapped,
  };
}

export interface BackupPreview {
  exportedAt: string;
  appVersion: string;
  contentVersion: string;
  counts: { exercises: number; drafts: number; cards: number; sessions: number; reviewLog: number };
  unmapped: UnmappedSummary;
}

export function previewBackup(backup: Backup, content: ContentIndex): BackupPreview {
  const { known, unmapped } = partitionData(backup.data, content);
  return {
    exportedAt: backup.exportedAt,
    appVersion: backup.app.version,
    contentVersion: backup.content.contentVersion,
    counts: {
      exercises: known.exercises.length,
      drafts: known.drafts.length,
      cards: known.cards.length,
      sessions: known.reviewSessions.length,
      reviewLog: known.reviewLog.length,
    },
    unmapped,
  };
}

// ------------------------------------------------------------ Export

function byKey<T>(items: readonly T[], key: (t: T) => string | number): T[] {
  return [...items].sort((a, b) => {
    const ka = key(a);
    const kb = key(b);
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });
}

export function buildBackup(
  data: LearningData,
  meta: { exportedAt: string; appVersion: string; courseId: string; contentVersion: string },
): Backup {
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_VERSION,
    exportedAt: meta.exportedAt,
    app: { name: 'geres', version: meta.appVersion },
    content: { courseId: meta.courseId, contentVersion: meta.contentVersion },
    data: {
      exercises: byKey(data.exercises, (e) => e.exerciseId),
      drafts: byKey(data.drafts, (d) => d.exerciseId),
      cards: byKey(data.cards, (c) => c.cardId),
      reviewLog: byKey(data.reviewLog, (l) => l.at),
      reviewSessions: byKey(data.reviewSessions, (s) => s.startedAt),
      position: data.position,
      settings: data.settings,
    },
  };
}

export function serializeBackup(backup: Backup): string {
  return `${JSON.stringify(backup, null, 2)}\n`;
}
