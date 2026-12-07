import { wrap, type IDBPDatabase, type IDBPTransaction } from 'idb';
import {
  CardStateSchema, DraftSchema, ExerciseRecordSchema, MAX_REVIEW_LOG, MAX_REVIEW_SESSIONS, PositionSchema, ReviewLogEntrySchema,
  ReviewSessionSchema, SettingsSchema, DEFAULT_SETTINGS,
  type CardState, type Draft, type ExerciseRecord, type LearningData, type ReviewLogEntry, type ReviewSession,
} from '../../domain/learning-types.ts';
import {
  StorageError, type CommitBatch, type DeviceState, type LoadResult, type ProgressRepository, type SnapshotMeta, type StoredSnapshot,
} from './repository.ts';

/**
 * IndexedDB-Adapter. Die einzige Stelle der App, die die Browser-Datenbank direkt anspricht.
 *
 * Datenbank `geres`, Version 1. Stores: exercises, drafts, cards, reviewLog (auto), reviewSessions,
 * kv (position, settings), snapshots, device. Der Lernstand verweist nur auf Inhalts-IDs.
 */
export const DB_NAME = 'geres';
export const DB_VERSION = 1;

const LEARNING_STORES = ['exercises', 'drafts', 'cards', 'reviewLog', 'reviewSessions', 'kv'] as const;
type StoreName = (typeof LEARNING_STORES)[number] | 'snapshots' | 'device';

function mapError(error: unknown, fallback: 'write-failed' | 'read-failed'): StorageError {
  if (error instanceof StorageError) return error;
  const name = error instanceof DOMException || error instanceof Error ? error.name : '';
  if (name === 'QuotaExceededError') {
    return new StorageError('quota', 'Der Speicher des Browsers ist voll. Es wurde nichts gespeichert.', { cause: error });
  }
  const message =
    fallback === 'write-failed'
      ? 'Speichern im Browser ist fehlgeschlagen.'
      : 'Lesen aus dem Browser-Speicher ist fehlgeschlagen.';
  return new StorageError(fallback, message, { cause: error });
}

type Tx = IDBPTransaction<unknown, StoreName[], 'readwrite'>;

function toMeta(s: StoredSnapshot): SnapshotMeta {
  return { id: s.id, createdAt: s.createdAt, reason: s.reason, bytes: s.bytes };
}

function abortQuietly(tx: Tx | undefined): void {
  try {
    // Das `done`-Promise lehnt beim Abbruch ab; das ist hier beabsichtigt und wird nicht weitergereicht.
    tx?.done.catch(() => undefined);
    tx?.abort();
  } catch {
    /* Transaktion war bereits beendet. */
  }
}

/** `version` ist nur für Migrationstests überschreibbar; die Anwendung verwendet immer `DB_VERSION`. */
export async function openIdbRepository(factory: IDBFactory | null | undefined = globalThis.indexedDB, version: number = DB_VERSION): Promise<IdbRepository> {
  if (!factory) {
    throw new StorageError('unavailable', 'Dieser Browser stellt keinen lokalen Speicher (IndexedDB) bereit.');
  }
  try {
    // Über die übergebene Fabrik öffnen (statt über das globale `indexedDB`), damit Tests eine
    // frische Datenbank je Test verwenden können.
    const request = factory.open(DB_NAME, version);
    request.addEventListener('upgradeneeded', (event) => {
      const database = request.result;
      // Versionierte Migration: jeder Schritt läuft nur von der Version, in der er nötig wurde, und legt nur an,
      // was fehlt. Ein späteres `DB_VERSION`-Update darf vorhandene Stores (und damit Lernstand) nie anfassen.
      const oldVersion = (event as IDBVersionChangeEvent).oldVersion;
      if (oldVersion < 1) {
        const create = (name: string, options?: IDBObjectStoreParameters) => {
          if (!database.objectStoreNames.contains(name)) database.createObjectStore(name, options);
        };
        create('exercises', { keyPath: 'exerciseId' });
        create('drafts', { keyPath: 'exerciseId' });
        create('cards', { keyPath: 'cardId' });
        create('reviewLog', { autoIncrement: true });
        create('reviewSessions', { keyPath: 'id' });
        create('kv');
        create('snapshots', { keyPath: 'id' });
        create('device');
      }
      // Künftige Schritte: `if (oldVersion < 2) { … }` – nur additive Änderungen, Daten werden nicht gelöscht.
    });
    const db = await wrap(request);
    if (!db) throw new Error('IndexedDB lieferte keine Datenbankverbindung.');
    // Ein späteres Update der Datenbankversion darf nicht durch diesen Tab blockiert werden.
    db.addEventListener('versionchange', () => db.close());
    return new IdbRepository(db as unknown as IDBPDatabase<unknown>);
  } catch (error) {
    throw new StorageError(
      'unavailable',
      'Der lokale Speicher ist nicht verfügbar (z. B. in einem privaten Fenster oder durch Browser-Einstellungen).',
      { cause: error },
    );
  }
}

export class IdbRepository implements ProgressRepository {
  readonly kind = 'indexeddb' as const;
  private readonly db: IDBPDatabase<unknown>;
  constructor(db: IDBPDatabase<unknown>) {
    this.db = db;
  }

  async loadAll(): Promise<LoadResult> {
    try {
      const tx = this.db.transaction([...LEARNING_STORES], 'readonly');
      const [exercises, drafts, cards, logs, sessions, position, settings] = await Promise.all([
        tx.objectStore('exercises').getAll(),
        tx.objectStore('drafts').getAll(),
        tx.objectStore('cards').getAll(),
        tx.objectStore('reviewLog').getAll(),
        tx.objectStore('reviewSessions').getAll(),
        tx.objectStore('kv').get('position'),
        tx.objectStore('kv').get('settings'),
      ]);
      await tx.done;
      let skipped = 0;
      const parseAll = <T>(items: unknown[], schema: { safeParse(v: unknown): { success: boolean; data?: T } }): T[] => {
        const out: T[] = [];
        for (const item of items) {
          const r = schema.safeParse(item);
          if (r.success) out.push(r.data as T);
          else skipped += 1;
        }
        return out;
      };
      const pos = position === undefined ? null : PositionSchema.safeParse(position);
      const set = settings === undefined ? null : SettingsSchema.safeParse(settings);
      if (pos && !pos.success) skipped += 1;
      if (set && !set.success) skipped += 1;
      const data: LearningData = {
        exercises: parseAll<ExerciseRecord>(exercises, ExerciseRecordSchema),
        drafts: parseAll<Draft>(drafts, DraftSchema),
        cards: parseAll<CardState>(cards, CardStateSchema),
        reviewLog: parseAll<ReviewLogEntry>(logs, ReviewLogEntrySchema),
        reviewSessions: parseAll<ReviewSession>(sessions, ReviewSessionSchema),
        position: pos && pos.success ? pos.data : null,
        settings: set && set.success ? set.data : { ...DEFAULT_SETTINGS },
      };
      return { data, skipped };
    } catch (error) {
      throw mapError(error, 'read-failed');
    }
  }

  async commit(batch: CommitBatch): Promise<void> {
    const stores: StoreName[] = [];
    if (batch.exercises?.length) stores.push('exercises');
    if (batch.drafts?.length) stores.push('drafts');
    if (batch.cards?.length) stores.push('cards');
    if (batch.logs?.length) stores.push('reviewLog');
    if (batch.sessions?.length) stores.push('reviewSessions');
    if (batch.position || batch.settings) stores.push('kv');
    if (stores.length === 0) return;
    let tx: Tx | undefined;
    try {
      tx = this.db.transaction(stores, 'readwrite') as unknown as Tx;
      const puts: Promise<unknown>[] = [];
      for (const e of batch.exercises ?? []) puts.push(tx.objectStore('exercises').put(e));
      for (const d of batch.drafts ?? []) puts.push(tx.objectStore('drafts').put(d));
      for (const c of batch.cards ?? []) puts.push(tx.objectStore('cards').put(c));
      for (const l of batch.logs ?? []) puts.push(tx.objectStore('reviewLog').add(l));
      for (const s of batch.sessions ?? []) puts.push(tx.objectStore('reviewSessions').put(s));
      if (batch.position) puts.push(tx.objectStore('kv').put(batch.position, 'position'));
      if (batch.settings) puts.push(tx.objectStore('kv').put(batch.settings, 'settings'));
      if (batch.logs?.length) await this.pruneLog(tx);
      if (batch.sessions?.length) await this.pruneSessions(tx);
      await Promise.all(puts);
      await tx.done;
    } catch (error) {
      abortQuietly(tx);
      throw mapError(error, 'write-failed');
    }
  }

  private async pruneLog(tx: Tx): Promise<void> {
    const store = tx.objectStore('reviewLog');
    const count = await store.count();
    if (count <= MAX_REVIEW_LOG) return;
    let excess = count - MAX_REVIEW_LOG;
    let cursor = await store.openCursor();
    while (cursor && excess > 0) {
      await cursor.delete();
      excess -= 1;
      cursor = await cursor.continue();
    }
  }

  private async pruneSessions(tx: Tx): Promise<void> {
    const store = tx.objectStore('reviewSessions');
    const all = (await store.getAll()) as ReviewSession[];
    if (all.length <= MAX_REVIEW_SESSIONS) return;
    const oldest = all.filter((s) => s.status !== 'active').sort((a, b) => a.startedAt - b.startedAt).slice(0, all.length - MAX_REVIEW_SESSIONS);
    for (const s of oldest) await store.delete(s.id);
  }

  async replaceAll(data: LearningData): Promise<void> {
    let tx: Tx | undefined;
    try {
      tx = this.db.transaction([...LEARNING_STORES], 'readwrite') as unknown as Tx;
      for (const name of LEARNING_STORES) await tx.objectStore(name).clear();
      for (const e of data.exercises) await tx.objectStore('exercises').put(e);
      for (const d of data.drafts) await tx.objectStore('drafts').put(d);
      for (const c of data.cards) await tx.objectStore('cards').put(c);
      for (const l of data.reviewLog) await tx.objectStore('reviewLog').add(l);
      for (const s of data.reviewSessions) await tx.objectStore('reviewSessions').put(s);
      if (data.position) await tx.objectStore('kv').put(data.position, 'position');
      await tx.objectStore('kv').put(data.settings, 'settings');
      await tx.done;
    } catch (error) {
      // Scheitert etwas, wird die Transaktion ausdrücklich abgebrochen: der bisherige Zustand bleibt vollständig erhalten.
      abortQuietly(tx);
      throw mapError(error, 'write-failed');
    }
  }

  async createSnapshot(snapshot: StoredSnapshot): Promise<void> {
    try {
      await this.db.put('snapshots', snapshot);
    } catch (error) {
      throw mapError(error, 'write-failed');
    }
  }

  async getSnapshot(id: string): Promise<StoredSnapshot | null> {
    try {
      return ((await this.db.get('snapshots', id)) as StoredSnapshot | undefined) ?? null;
    } catch (error) {
      throw mapError(error, 'read-failed');
    }
  }

  async listSnapshots(): Promise<SnapshotMeta[]> {
    try {
      const all = (await this.db.getAll('snapshots')) as StoredSnapshot[];
      return all.map(toMeta).sort((a, b) => b.createdAt - a.createdAt);
    } catch (error) {
      throw mapError(error, 'read-failed');
    }
  }

  async pruneSnapshots(keep: number): Promise<void> {
    try {
      const all = ((await this.db.getAll('snapshots')) as StoredSnapshot[]).sort((a, b) => b.createdAt - a.createdAt);
      for (const s of all.slice(keep)) await this.db.delete('snapshots', s.id);
    } catch (error) {
      throw mapError(error, 'write-failed');
    }
  }

  async getDevice(): Promise<DeviceState> {
    try {
      return ((await this.db.get('device', 'state')) as DeviceState | undefined) ?? {};
    } catch {
      return {};
    }
  }

  async putDevice(state: DeviceState): Promise<void> {
    try {
      await this.db.put('device', state, 'state');
    } catch (error) {
      throw mapError(error, 'write-failed');
    }
  }
}
