import {
  buildBackup, checkAgainstContent, parseBackup, previewBackup, serializeBackup,
  type Backup, type BackupError, type BackupPreview, type ContentIndex,
} from '../domain/backup.ts';
import type { LearningData } from '../domain/learning-types.ts';
import { generateId } from './clock.ts';
import { StorageError, type ProgressRepository, type SnapshotMeta } from './storage/repository.ts';

/**
 * Export/Import mit sicherer Wiederherstellung.
 *
 * Reihenfolge beim Ersetzen (Plan: docs/ARCHITECTURE.md §5):
 *   1. Datei vollständig prüfen (rein, ändert nichts)         → bei Fehler: Abbruch, nichts verändert
 *   2. Sicherung des aktuellen Zustands schreiben UND zurücklesen → bei Fehler: Abbruch, nichts verändert
 *   3. Alles in EINER Transaktion ersetzen                    → bei Fehler: alter Zustand bleibt vollständig
 */

export const SNAPSHOTS_TO_KEEP = 3;

export interface ExportMeta {
  appVersion: string;
  courseId: string;
  contentVersion: string;
}

export function createExportJson(data: LearningData, meta: ExportMeta, now: number): string {
  return serializeBackup(
    buildBackup(data, { exportedAt: new Date(now).toISOString(), appVersion: meta.appVersion, courseId: meta.courseId, contentVersion: meta.contentVersion }),
  );
}

export function exportFileName(now: number): string {
  const d = new Date(now);
  const two = (n: number) => String(n).padStart(2, '0');
  return `geres-sicherung-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`;
}

export interface ImportPlan {
  ok: true;
  backup: Backup;
  preview: BackupPreview;
}

/** Prüft eine Datei vollständig. Verändert weder Speicher noch Anzeige. */
export function prepareImport(text: string, content: ContentIndex): ImportPlan | BackupError {
  const parsed = parseBackup(text);
  if (!parsed.ok) return parsed;
  const issues = checkAgainstContent(parsed.backup.data, content);
  if (issues.length > 0) {
    return { ok: false, code: 'inconsistent', message: 'Die Sicherung passt in sich nicht zum Kurs. Es wurde nichts verändert.', details: issues.slice(0, 8) };
  }
  return { ok: true, backup: parsed.backup, preview: previewBackup(parsed.backup, content) };
}

export interface ReplaceResult {
  snapshot: SnapshotMeta;
}

export interface ReplaceDeps {
  repo: ProgressRepository;
  meta: ExportMeta;
  now: number;
}

/** Sichert den aktuellen Zustand als wiederherstellbaren Snapshot und prüft ihn durch Zurücklesen. */
export async function createVerifiedSnapshot(deps: ReplaceDeps & { current: LearningData; reason: string }): Promise<SnapshotMeta> {
  const json = createExportJson(deps.current, deps.meta, deps.now);
  const id = generateId('snap');
  const snapshot = { id, createdAt: deps.now, reason: deps.reason, bytes: json.length, json };
  await deps.repo.createSnapshot(snapshot);
  const back = await deps.repo.getSnapshot(id);
  if (!back || back.json !== json) {
    throw new StorageError('verify-failed', 'Die Sicherung des bisherigen Lernstands konnte nicht zuverlässig gespeichert werden. Es wurde nichts ersetzt.');
  }
  return { id, createdAt: deps.now, reason: deps.reason, bytes: json.length };
}

/**
 * Ersetzt den lokalen Lernstand durch die geprüfte Sicherung.
 * Wirft bei jedem Fehler; dann ist der bisherige Lernstand unverändert.
 */
export async function replaceWithBackup(deps: ReplaceDeps & { current: LearningData; plan: ImportPlan; reason?: string }): Promise<ReplaceResult> {
  const snapshot = await createVerifiedSnapshot({ ...deps, reason: deps.reason ?? 'vor-import' });
  await deps.repo.replaceAll(deps.plan.backup.data);
  try {
    await deps.repo.pruneSnapshots(SNAPSHOTS_TO_KEEP);
  } catch {
    /* Aufräumen ist unkritisch. */
  }
  return { snapshot };
}

/** Stellt einen früheren Snapshot wieder her (der aktuelle Zustand wird vorher ebenfalls gesichert). */
export async function restoreSnapshot(
  deps: ReplaceDeps & { current: LearningData; snapshotId: string; content: ContentIndex },
): Promise<ReplaceResult> {
  const stored = await deps.repo.getSnapshot(deps.snapshotId);
  if (!stored) throw new StorageError('not-found', 'Diese Sicherung ist nicht mehr vorhanden.');
  const plan = prepareImport(stored.json, deps.content);
  if (!plan.ok) throw new StorageError('verify-failed', `Die gespeicherte Sicherung ist nicht mehr lesbar: ${plan.message}`);
  return replaceWithBackup({ ...deps, plan, reason: 'vor-wiederherstellung' });
}
