import type { CommitBatch } from '../../domain/learning-data.ts';
import type { LearningData } from '../../domain/learning-types.ts';

/**
 * Speicherschnittstelle der App. Bildschirme sprechen nur mit diesem Interface, nie direkt mit
 * IndexedDB (siehe docs/ARCHITECTURE.md §2). Jede Schreiboperation meldet Erfolg erst, nachdem der
 * Speicher sie bestätigt hat – nur dann zeigt die Oberfläche „gespeichert“.
 */

export type StorageErrorCode =
  | 'unavailable' // IndexedDB gesperrt/fehlt (z. B. privates Fenster)
  | 'quota' // Speicher voll
  | 'write-failed'
  | 'read-failed'
  | 'verify-failed' // Sicherung ließ sich nicht zurücklesen
  | 'not-found';

export class StorageError extends Error {
  readonly code: StorageErrorCode;
  constructor(code: StorageErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'StorageError';
    this.code = code;
  }
}

export type { CommitBatch };

export interface SnapshotMeta {
  id: string;
  createdAt: number;
  reason: string;
  bytes: number;
}

export interface StoredSnapshot extends SnapshotMeta {
  json: string;
}

/** Gerätebezogene Angaben: werden NICHT exportiert und beim Import nicht ersetzt. */
export interface DeviceState {
  offlineReady?: { at: number; version: string };
  lastExportAt?: number;
  lastImportAt?: number;
}

export interface LoadResult {
  data: LearningData;
  /** Datensätze, die nicht gelesen werden konnten (sie bleiben unverändert im Speicher). */
  skipped: number;
}

export interface ProgressRepository {
  readonly kind: 'indexeddb' | 'memory';
  loadAll(): Promise<LoadResult>;
  /** Atomar: entweder alles oder nichts. */
  commit(batch: CommitBatch): Promise<void>;
  /** Ersetzt den gesamten Lernstand in EINER Transaktion. */
  replaceAll(data: LearningData): Promise<void>;
  createSnapshot(snapshot: StoredSnapshot): Promise<void>;
  getSnapshot(id: string): Promise<StoredSnapshot | null>;
  listSnapshots(): Promise<SnapshotMeta[]>;
  pruneSnapshots(keep: number): Promise<void>;
  getDevice(): Promise<DeviceState>;
  putDevice(state: DeviceState): Promise<void>;
}
