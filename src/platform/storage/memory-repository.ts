import {
  MAX_REVIEW_LOG, MAX_REVIEW_SESSIONS, emptyLearningData,
  type CardState, type Draft, type ExerciseRecord, type LearningData, type ReviewLogEntry, type ReviewSession,
} from '../../domain/learning-types.ts';
import {
  StorageError, type CommitBatch, type DeviceState, type LoadResult, type ProgressRepository, type SnapshotMeta, type StoredSnapshot,
} from './repository.ts';

export type MemoryOp = 'loadAll' | 'commit' | 'replaceAll' | 'createSnapshot' | 'getSnapshot' | 'putDevice';

/**
 * Speicher im Arbeitsspeicher: für Tests und als ehrlicher Notbetrieb, wenn IndexedDB nicht
 * verfügbar ist (dann geht der Lernstand beim Schließen verloren – die Oberfläche weist darauf hin).
 */
export class MemoryRepository implements ProgressRepository {
  readonly kind = 'memory' as const;
  private exercises = new Map<string, ExerciseRecord>();
  private drafts = new Map<string, Draft>();
  private cards = new Map<string, CardState>();
  private logs: ReviewLogEntry[] = [];
  private sessions = new Map<string, ReviewSession>();
  private position: LearningData['position'] = null;
  private settings: LearningData['settings'] = emptyLearningData().settings;
  private snapshots = new Map<string, StoredSnapshot>();
  private device: DeviceState = {};
  private failures = new Map<MemoryOp, StorageError>();

  /** Testhilfe: lässt die nächste Operation dieser Art scheitern. */
  failNext(op: MemoryOp, error = new StorageError('write-failed', `Testfehler bei ${op}`)): void {
    this.failures.set(op, error);
  }

  private maybeFail(op: MemoryOp): void {
    const err = this.failures.get(op);
    if (err) {
      this.failures.delete(op);
      throw err;
    }
  }

  async loadAll(): Promise<LoadResult> {
    this.maybeFail('loadAll');
    return {
      skipped: 0,
      data: structuredClone({
        exercises: [...this.exercises.values()],
        drafts: [...this.drafts.values()],
        cards: [...this.cards.values()],
        reviewLog: this.logs,
        reviewSessions: [...this.sessions.values()],
        position: this.position,
        settings: this.settings,
      }),
    };
  }

  async commit(batch: CommitBatch): Promise<void> {
    this.maybeFail('commit');
    // Atomar: erst auf Kopien arbeiten, dann übernehmen.
    const next = structuredClone(batch);
    for (const e of next.exercises ?? []) this.exercises.set(e.exerciseId, e);
    for (const d of next.drafts ?? []) this.drafts.set(d.exerciseId, d);
    for (const c of next.cards ?? []) this.cards.set(c.cardId, c);
    for (const s of next.sessions ?? []) this.sessions.set(s.id, s);
    if (next.logs?.length) this.logs.push(...next.logs);
    if (this.logs.length > MAX_REVIEW_LOG) this.logs = this.logs.slice(-MAX_REVIEW_LOG);
    if (this.sessions.size > MAX_REVIEW_SESSIONS) {
      const oldest = [...this.sessions.values()]
        .filter((s) => s.status !== 'active')
        .sort((a, b) => a.startedAt - b.startedAt)
        .slice(0, this.sessions.size - MAX_REVIEW_SESSIONS);
      for (const s of oldest) this.sessions.delete(s.id);
    }
    if (next.position) this.position = next.position;
    if (next.settings) this.settings = next.settings;
  }

  async replaceAll(data: LearningData): Promise<void> {
    this.maybeFail('replaceAll');
    const copy = structuredClone(data);
    this.exercises = new Map(copy.exercises.map((e) => [e.exerciseId, e]));
    this.drafts = new Map(copy.drafts.map((d) => [d.exerciseId, d]));
    this.cards = new Map(copy.cards.map((c) => [c.cardId, c]));
    this.logs = copy.reviewLog;
    this.sessions = new Map(copy.reviewSessions.map((s) => [s.id, s]));
    this.position = copy.position;
    this.settings = copy.settings;
  }

  async createSnapshot(snapshot: StoredSnapshot): Promise<void> {
    this.maybeFail('createSnapshot');
    this.snapshots.set(snapshot.id, structuredClone(snapshot));
  }

  async getSnapshot(id: string): Promise<StoredSnapshot | null> {
    this.maybeFail('getSnapshot');
    const s = this.snapshots.get(id);
    return s ? structuredClone(s) : null;
  }

  async listSnapshots(): Promise<SnapshotMeta[]> {
    return [...this.snapshots.values()]
      .map((s) => ({ id: s.id, createdAt: s.createdAt, reason: s.reason, bytes: s.bytes }))
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async pruneSnapshots(keep: number): Promise<void> {
    const sorted = [...this.snapshots.values()].sort((a, b) => b.createdAt - a.createdAt);
    for (const s of sorted.slice(keep)) this.snapshots.delete(s.id);
  }

  async getDevice(): Promise<DeviceState> {
    return structuredClone(this.device);
  }

  async putDevice(state: DeviceState): Promise<void> {
    this.maybeFail('putDevice');
    this.device = structuredClone(state);
  }
}
