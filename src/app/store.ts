import type { BackupError, UnmappedSummary } from '../domain/backup.ts';
import { partitionData } from '../domain/backup.ts';
import type { Verdict } from '../domain/answers.ts';
import type { CourseIndex } from '../content/indexes.ts';
import { applyBatch, type CommitBatch } from '../domain/learning-data.ts';
import {
  emptyLearningData, type CardState, type Draft, type ExerciseRecord, type Grade, type LearningData, type Position, type ReviewSession, type Settings,
} from '../domain/learning-types.ts';
import {
  exerciseStatus, markWorked, recordAttempt, recordHelpOnly, recordSelfAssessment, type AttemptInput, type ExerciseMeta,
} from '../domain/progress.ts';
import { abortSession, applyReview, currentCardId, dueCards, ensureCards, MAX_SESSION_CARDS, startSession } from '../domain/srs.ts';
import { generateId, type Clock } from '../platform/clock.ts';
import {
  createExportJson, exportFileName, prepareImport, replaceWithBackup, restoreSnapshot, type ExportMeta, type ImportPlan,
} from '../platform/backup-service.ts';
import { StorageError, type DeviceState, type ProgressRepository, type SnapshotMeta } from '../platform/storage/repository.ts';

/**
 * Gemeinsamer Lernstand aller fünf Bereiche.
 *
 * Alle Bereiche lesen denselben Zustand und schreiben über dieselben Aktionen – so können weder
 * Vokabeln noch Aufgaben durch einen Bereichswechsel doppelt angelegt werden (Schlüssel sind Inhalts-IDs).
 * Schreibvorgänge laufen nacheinander (eine Warteschlange); der Zustand und die Anzeige „gespeichert“
 * ändern sich erst NACH erfolgreichem Schreiben.
 */

export interface SaveState {
  state: 'idle' | 'saving' | 'saved' | 'error';
  at?: number;
  message?: string;
}

export interface OfflineState {
  supported: boolean;
  ready: boolean;
  readyAt?: number;
  updateReady: boolean;
  error?: string;
}

export interface AppState {
  phase: 'loading' | 'ready';
  /** Aktuelle Zeit laut Uhr des Stores (bei jeder Änderung und im Minutentakt aktualisiert) – Grundlage für „fällig“. */
  now: number;
  storage: { kind: 'indexeddb' | 'memory'; degradedReason: string | null; skipped: number };
  /** Vollständiger Lernstand inklusive Datensätzen mit im Kurs unbekannten IDs (bleiben für den Export erhalten). */
  data: LearningData;
  /** Nur Datensätze, die der aktuelle Kurs kennt – Grundlage aller Anzeigen und Zähler. */
  known: LearningData;
  unmapped: UnmappedSummary;
  save: SaveState;
  device: DeviceState;
  snapshots: SnapshotMeta[];
  offline: OfflineState;
}

export type ActionResult = { ok: true } | { ok: false; message: string };

export interface StoreDeps {
  repo: ProgressRepository;
  index: CourseIndex;
  clock: Clock;
  appVersion: string;
  /** Gesetzt, wenn der dauerhafte Speicher nicht verfügbar ist und im Arbeitsspeicher gearbeitet wird. */
  degradedReason?: string | null;
}

function errorMessage(error: unknown): string {
  if (error instanceof StorageError) return error.message;
  return 'Unerwarteter Fehler beim Speichern.';
}

const EMPTY_UNMAPPED: UnmappedSummary = { exercises: [], drafts: [], cards: [], reviewLog: 0, total: 0 };

export class LearningStore {
  private state: AppState;
  private readonly listeners = new Set<() => void>();
  private queue: Promise<unknown> = Promise.resolve();
  private readonly flushers = new Set<() => Promise<void> | void>();
  private readonly repo: ProgressRepository;
  private readonly index: CourseIndex;
  private readonly clock: Clock;
  private readonly appVersion: string;

  constructor(deps: StoreDeps) {
    this.repo = deps.repo;
    this.index = deps.index;
    this.clock = deps.clock;
    this.appVersion = deps.appVersion;
    const empty = emptyLearningData();
    this.state = {
      phase: 'loading',
      now: deps.clock().now,
      storage: { kind: deps.repo.kind, degradedReason: deps.degradedReason ?? null, skipped: 0 },
      data: empty,
      known: empty,
      unmapped: EMPTY_UNMAPPED,
      save: { state: 'idle' },
      device: {},
      snapshots: [],
      offline: { supported: false, ready: false, updateReady: false },
    };
  }

  // ------------------------------------------------------------ React-Anbindung

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getState = (): AppState => this.state;

  private set(patch: Partial<AppState>): void {
    this.state = { ...this.state, ...patch };
    for (const l of this.listeners) l();
  }

  private setData(data: LearningData): void {
    const { known, unmapped } = partitionData(data, this.index.contentIndex);
    this.set({ data, known, unmapped, now: this.clock().now });
  }

  /** Aktualisiert die Zeit für Anzeigen (z. B. nach einer Minute oder wenn der Tab wieder sichtbar wird). */
  refreshNow(): void {
    const now = this.clock().now;
    if (now !== this.state.now) this.set({ now });
  }

  // ------------------------------------------------------------ Start

  async init(): Promise<void> {
    try {
      const { data, skipped } = await this.repo.loadAll();
      const device = await this.repo.getDevice();
      const snapshots = await this.repo.listSnapshots().catch(() => []);
      this.setData(data);
      this.set({
        phase: 'ready',
        device,
        snapshots,
        storage: { ...this.state.storage, skipped },
        offline: { ...this.state.offline, ready: device.offlineReady !== undefined, ...(device.offlineReady ? { readyAt: device.offlineReady.at } : {}) },
      });
    } catch (error) {
      this.set({ phase: 'ready', save: { state: 'error', message: errorMessage(error) } });
    }
  }

  // ------------------------------------------------------------ Schreiben

  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = this.queue.then(job, job);
    this.queue = run.catch(() => undefined);
    return run;
  }

  /** Reiht einen Schreibvorgang in die Warteschlange ein. */
  private commit(batch: CommitBatch): Promise<ActionResult> {
    return this.enqueue(() => this.commitNow(batch));
  }

  private meta(exerciseId: string): ExerciseMeta | null {
    const ex = this.index.exerciseById.get(exerciseId);
    return ex ? { id: ex.id, revision: ex.revision, ...(ex.resetsProgressSince !== undefined ? { resetsProgressSince: ex.resetsProgressSince } : {}) } : null;
  }

  private record(exerciseId: string): ExerciseRecord | undefined {
    return this.state.data.exercises.find((e) => e.exerciseId === exerciseId);
  }

  private unknownExercise(): ActionResult {
    return { ok: false, message: 'Diese Aufgabe gehört nicht zum aktuellen Kurs.' };
  }

  // ------------------------------------------------------------ Aufgaben

  submitAttempt(exerciseId: string, input: AttemptInput): Promise<ActionResult> {
    const meta = this.meta(exerciseId);
    if (!meta) return Promise.resolve(this.unknownExercise());
    return this.enqueue(async () => {
      const next = recordAttempt(this.record(exerciseId), meta, input, this.clock().now);
      return this.commitNow({ exercises: [next] });
    });
  }

  /** „Lösung zeigen“ ohne zu antworten: zählt als bearbeitet und als Hilfe, nicht als gelöst. */
  revealSolution(exerciseId: string): Promise<ActionResult> {
    const meta = this.meta(exerciseId);
    if (!meta) return Promise.resolve(this.unknownExercise());
    return this.enqueue(async () => this.commitNow({ exercises: [recordHelpOnly(this.record(exerciseId), meta, this.clock().now)] }));
  }

  markExerciseWorked(exerciseId: string): Promise<ActionResult> {
    const meta = this.meta(exerciseId);
    if (!meta) return Promise.resolve(this.unknownExercise());
    return this.enqueue(async () => this.commitNow({ exercises: [markWorked(this.record(exerciseId), meta, this.clock().now)] }));
  }

  saveSelfAssessment(exerciseId: string, assessment: { rating: 'unsicher' | 'teilweise' | 'sicher'; checklist: boolean[] }): Promise<ActionResult> {
    const meta = this.meta(exerciseId);
    if (!meta) return Promise.resolve(this.unknownExercise());
    return this.enqueue(async () => this.commitNow({ exercises: [recordSelfAssessment(this.record(exerciseId), meta, assessment, this.clock().now)] }));
  }

  /** Speichert einen Schreibentwurf. „Bearbeitet“ wird erst gesetzt, wenn tatsächlich Text vorhanden ist. */
  saveDraft(exerciseId: string, text: string): Promise<ActionResult> {
    const ex = this.index.exerciseById.get(exerciseId);
    if (!ex || ex.type !== 'write') return Promise.resolve(this.unknownExercise());
    const meta = this.meta(exerciseId) as ExerciseMeta;
    return this.enqueue(async () => {
      const now = this.clock().now;
      const draft: Draft = { exerciseId, text, revision: ex.revision, updatedAt: now };
      const existing = this.record(exerciseId);
      const batch: CommitBatch = { drafts: [draft] };
      // Maßgeblich ist der Status zur aktuellen Fassung der Aufgabe: ein durch Überarbeitung veralteter
      // Eintrag zählt nicht als „bearbeitet“ und wird beim ersten neuen Text frisch markiert.
      if (text.trim() !== '' && !exerciseStatus(existing, meta).worked) batch.exercises = [markWorked(existing, meta, now)];
      return this.commitNow(batch);
    });
  }

  // `commitNow` läuft innerhalb der Warteschlange (kein erneutes Einreihen → keine Selbstblockade).
  private async commitNow(batch: CommitBatch): Promise<ActionResult> {
    this.set({ save: { ...this.state.save, state: 'saving' } });
    try {
      await this.repo.commit(batch);
    } catch (error) {
      const message = errorMessage(error);
      this.set({ save: { state: 'error', message, ...(this.state.save.at ? { at: this.state.save.at } : {}) } });
      return { ok: false, message };
    }
    this.setData(applyBatch(this.state.data, batch));
    this.set({ save: { state: 'saved', at: this.clock().now } });
    return { ok: true };
  }

  // ------------------------------------------------------------ Position & Einstellungen

  setPosition(position: Omit<Position, 'at'>): Promise<ActionResult> {
    const cur = this.state.data.position;
    if (cur && cur.lessonId === position.lessonId && cur.section === position.section && cur.exerciseId === position.exerciseId) {
      return Promise.resolve({ ok: true });
    }
    return this.commit({ position: { ...position, at: this.clock().now } });
  }

  updateSettings(patch: Partial<Settings>): Promise<ActionResult> {
    return this.commit({ settings: { ...this.state.data.settings, ...patch } });
  }

  // ------------------------------------------------------------ Vokabeln & Wiederholung

  /** Nimmt Vokabeln in die Wiederholung auf (beide Richtungen). Bereits vorhandene Karten bleiben unverändert. */
  addToLearning(vocabIds: readonly string[]): Promise<ActionResult & { added?: number }> {
    return this.enqueue(async () => {
      const known = vocabIds.filter((id) => this.index.vocabById.has(id));
      const created = ensureCards(this.state.data.cards, known, this.clock());
      if (created.length === 0) return { ok: true as const, added: 0 };
      const r = await this.commitNow({ cards: created });
      return r.ok ? { ok: true as const, added: created.length } : r;
    });
  }

  /** Fällige Karten (nur Karten zu im Kurs bekannten Vokabeln). */
  dueNow(): CardState[] {
    return dueCards(this.state.known.cards, this.clock());
  }

  activeSession(): ReviewSession | null {
    return this.state.known.reviewSessions.find((s) => s.status === 'active') ?? null;
  }

  /** Startet eine Wiederholungssitzung; eine noch aktive wird dabei ausdrücklich abgebrochen und protokolliert. */
  startReview(args: { mode: ReviewSession['mode']; label: string; cardIds: readonly string[] }): Promise<ActionResult & { sessionId?: string; cards?: number; omitted?: number }> {
    return this.enqueue(async () => {
      // Nur vorhandene, im Kurs bekannte Karten – ohne Doppelte und innerhalb der Obergrenze.
      const existing = new Set(this.state.known.cards.map((c) => c.cardId));
      const unique = [...new Set(args.cardIds)].filter((id) => existing.has(id));
      if (unique.length === 0) return { ok: false as const, message: 'Es gibt keine Karten zum Üben.' };
      const cardIds = unique.slice(0, MAX_SESSION_CARDS);
      const t = this.clock();
      const sessions: ReviewSession[] = [];
      const active = this.state.data.reviewSessions.find((s) => s.status === 'active');
      if (active) sessions.push(abortSession(active, t));
      const session = startSession({ id: generateId('rev'), mode: args.mode, label: args.label, cardIds, t });
      sessions.push(session);
      const r = await this.commitNow({ sessions });
      return r.ok ? { ok: true as const, sessionId: session.id, cards: cardIds.length, omitted: unique.length - cardIds.length } : r;
    });
  }

  /** Bewertet die aktuelle Karte der aktiven Sitzung. Kartenzustand, Protokoll und Sitzung werden atomar gespeichert. */
  answerReview(grade: Grade, verdict: Verdict | 'skipped'): Promise<ActionResult> {
    return this.enqueue(async () => {
      const session = this.state.data.reviewSessions.find((s) => s.status === 'active');
      if (!session) return { ok: false as const, message: 'Es läuft keine Wiederholung.' };
      const cardId = currentCardId(session);
      const card = this.state.data.cards.find((c) => c.cardId === cardId);
      if (!card) return { ok: false as const, message: 'Die Karte zu dieser Wiederholung wurde nicht gefunden.' };
      const outcome = applyReview({ session, card, grade, verdict, t: this.clock() });
      return this.commitNow({ cards: [outcome.card], logs: [outcome.log], sessions: [outcome.session] });
    });
  }

  /** Überspringt Karten, die der aktuelle Kurs nicht mehr kennt, ohne sie zu verändern. */
  skipUnknownCard(): Promise<ActionResult> {
    return this.enqueue(async () => {
      const session = this.state.data.reviewSessions.find((s) => s.status === 'active');
      if (!session) return { ok: true as const };
      const index = session.index + 1;
      const finished = index >= session.queue.length;
      return this.commitNow({ sessions: [{ ...session, index, ...(finished ? { status: 'finished' as const, endedAt: this.clock().now } : {}) }] });
    });
  }

  abortReview(): Promise<ActionResult> {
    return this.enqueue(async () => {
      const session = this.state.data.reviewSessions.find((s) => s.status === 'active');
      if (!session) return { ok: true as const };
      return this.commitNow({ sessions: [abortSession(session, this.clock())] });
    });
  }

  // ------------------------------------------------------------ Entwürfe: Speicherabschluss

  /** Editoren melden hier an, damit ausstehende Eingaben bei Bereichswechsel, Update oder Import gespeichert werden. */
  registerFlush(fn: () => Promise<void> | void): () => void {
    this.flushers.add(fn);
    return () => this.flushers.delete(fn);
  }

  /** Schließt alle ausstehenden Speichervorgänge ab. `true`, wenn nichts mehr offen ist und kein Fehler vorliegt. */
  async flushAll(): Promise<boolean> {
    await Promise.all([...this.flushers].map((f) => Promise.resolve(f()).catch(() => undefined)));
    await this.queue;
    return this.state.save.state !== 'error';
  }

  // ------------------------------------------------------------ Export / Import

  exportBackup(): { json: string; filename: string } {
    const now = this.clock().now;
    return { json: createExportJson(this.state.data, this.exportMeta(), now), filename: exportFileName(now) };
  }

  /** Vermerkt, dass eine Exportdatei erzeugt und zum Download angeboten wurde (nicht, dass sie gespeichert wurde). */
  async noteExported(): Promise<void> {
    const device = { ...this.state.device, lastExportAt: this.clock().now };
    try {
      await this.repo.putDevice(device);
      this.set({ device });
    } catch {
      /* Hinweis ist unkritisch. */
    }
  }

  prepareImport(text: string): ImportPlan | BackupError {
    return prepareImport(text, this.index.contentIndex);
  }

  /** Ersetzt den lokalen Lernstand nach geprüfter Sicherung (siehe backup-service.ts). Wirft nicht. */
  async applyImport(plan: ImportPlan): Promise<ActionResult & { snapshot?: SnapshotMeta }> {
    await this.flushAll();
    return this.enqueue(async () => {
      try {
        const { snapshot } = await replaceWithBackup({ repo: this.repo, meta: this.exportMeta(), now: this.clock().now, current: this.state.data, plan });
        await this.reloadAfterReplace('lastImportAt');
        return { ok: true as const, snapshot };
      } catch (error) {
        const message = errorMessage(error);
        this.set({ save: { state: 'error', message } });
        return { ok: false as const, message };
      }
    });
  }

  async restoreFromSnapshot(snapshotId: string): Promise<ActionResult> {
    await this.flushAll();
    return this.enqueue(async () => {
      try {
        await restoreSnapshot({
          repo: this.repo, meta: this.exportMeta(), now: this.clock().now, current: this.state.data, snapshotId, content: this.index.contentIndex,
        });
        await this.reloadAfterReplace('lastImportAt');
        return { ok: true as const };
      } catch (error) {
        const message = errorMessage(error);
        this.set({ save: { state: 'error', message } });
        return { ok: false as const, message };
      }
    });
  }

  private async reloadAfterReplace(deviceKey: 'lastImportAt'): Promise<void> {
    const { data } = await this.repo.loadAll();
    const snapshots = await this.repo.listSnapshots().catch(() => []);
    this.setData(data);
    const device = { ...this.state.device, [deviceKey]: this.clock().now };
    await this.repo.putDevice(device).catch(() => undefined);
    this.set({ snapshots, device, save: { state: 'saved', at: this.clock().now } });
  }

  /** Inhalt einer gespeicherten Sicherung (zum Herunterladen). */
  async snapshotJson(snapshotId: string): Promise<string | null> {
    try {
      return (await this.repo.getSnapshot(snapshotId))?.json ?? null;
    } catch {
      return null;
    }
  }

  private exportMeta(): ExportMeta {
    return { appVersion: this.appVersion, courseId: this.index.course.id, contentVersion: this.index.course.contentVersion };
  }

  // ------------------------------------------------------------ Offline / Updates

  async setOfflineSupport(supported: boolean): Promise<void> {
    this.set({ offline: { ...this.state.offline, supported } });
  }

  async markOfflineReady(version: string): Promise<void> {
    const at = this.clock().now;
    const device = { ...this.state.device, offlineReady: { at, version } };
    this.set({ offline: { ...this.state.offline, supported: true, ready: true, readyAt: at }, device });
    await this.repo.putDevice(device).catch(() => undefined);
  }

  markUpdateReady(): void {
    this.set({ offline: { ...this.state.offline, updateReady: true } });
  }

  markOfflineError(message: string): void {
    this.set({ offline: { ...this.state.offline, error: message } });
  }
}
