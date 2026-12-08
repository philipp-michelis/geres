import 'fake-indexeddb/auto'; // stellt IndexedDB samt IDB*-Klassen im Node-Test bereit
import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { checkConsistency, parseBackup } from '../domain/backup.ts';
import { courseIndex } from '../content/index.ts';
import { emptyLearningData, MAX_REVIEW_LOG, type LearningData } from '../domain/learning-types.ts';
import { recordAttempt } from '../domain/progress.ts';
import { ensureCards, startSession } from '../domain/srs.ts';
import { createExportJson, prepareImport, replaceWithBackup, restoreSnapshot, SNAPSHOTS_TO_KEEP, createVerifiedSnapshot } from './backup-service.ts';
import { openIdbRepository, IdbRepository } from './storage/idb-repository.ts';
import { MemoryRepository } from './storage/memory-repository.ts';
import { StorageError, type ProgressRepository, type StoredSnapshot } from './storage/repository.ts';
import { FOCUS_GAP, focusScrollDelta, keyboardInset, KEYBOARD_MIN_INSET } from './viewport.ts';

const T = 1_700_000_000_000;
const time = { now: T, tzOffsetMin: 60 };
const META = { appVersion: '0.1.0', courseId: 'geres-course-es-de', contentVersion: '0.1.0' };

function sampleData(): LearningData {
  const d = emptyLearningData();
  d.exercises = [recordAttempt(undefined, { id: 'geres-ex-a1-l01-003', revision: 1 }, { verdict: 'correct', accepted: true, usedHelp: false, answer: 'soy' }, T)];
  d.drafts = [{ exerciseId: 'geres-ex-a1-l01-009', text: 'Hola, me llamo Lukas.', revision: 1, updatedAt: T }];
  d.cards = ensureCards([], ['geres-vocab-saludos-001', 'geres-vocab-saludos-002'], time);
  d.reviewSessions = [startSession({ id: 's1', mode: 'due', label: 'Fällig', cardIds: d.cards.map((c) => c.cardId), t: time })];
  d.position = { lessonId: 'geres-a1-l01', section: 'text', at: T };
  d.settings = { sessionSize: 10, speechEnabled: false, showTranslation: true };
  return d;
}

const makers: [string, () => Promise<ProgressRepository>][] = [
  ['memory', async () => new MemoryRepository()],
  ['indexeddb', async () => openIdbRepository(new IDBFactory())],
];

describe.each(makers)('Repository (%s)', (_name, make) => {
  it('beginnt leer mit Standardeinstellungen', async () => {
    const repo = await make();
    const { data, skipped } = await repo.loadAll();
    expect(data).toEqual(emptyLearningData());
    expect(skipped).toBe(0);
  });

  it('commit speichert alle Teile gemeinsam und loadAll liefert sie zurück', async () => {
    const repo = await make();
    const d = sampleData();
    await repo.commit({
      exercises: d.exercises, drafts: d.drafts, cards: d.cards, sessions: d.reviewSessions,
      logs: [{ at: T, sessionId: 's1', cardId: d.cards[0]!.cardId, grade: 'good', verdict: 'correct', boxBefore: 0, boxAfter: 1 }],
      position: d.position!, settings: d.settings,
    });
    const loaded = (await repo.loadAll()).data;
    expect(loaded.exercises).toEqual(d.exercises);
    expect(loaded.drafts).toEqual(d.drafts);
    expect(loaded.cards).toHaveLength(4);
    expect(loaded.reviewSessions).toEqual(d.reviewSessions);
    expect(loaded.reviewLog).toHaveLength(1);
    expect(loaded.position).toEqual(d.position);
    expect(loaded.settings).toEqual(d.settings);
  });

  it('überschreibt Datensätze mit gleicher ID statt sie zu verdoppeln', async () => {
    const repo = await make();
    const d = sampleData();
    await repo.commit({ drafts: d.drafts });
    await repo.commit({ drafts: [{ ...d.drafts[0]!, text: 'Neuer Text', updatedAt: T + 1 }] });
    const loaded = (await repo.loadAll()).data;
    expect(loaded.drafts).toHaveLength(1);
    expect(loaded.drafts[0]?.text).toBe('Neuer Text');
  });

  it('replaceAll ersetzt den gesamten Lernstand, auch durch einen kleineren', async () => {
    const repo = await make();
    await repo.commit({ exercises: sampleData().exercises, drafts: sampleData().drafts, cards: sampleData().cards });
    const replacement = emptyLearningData();
    replacement.drafts = [{ exerciseId: 'geres-ex-a1-l02-010', text: 'Ersatz', revision: 1, updatedAt: T }];
    await repo.replaceAll(replacement);
    const loaded = (await repo.loadAll()).data;
    expect(loaded.exercises).toEqual([]);
    expect(loaded.cards).toEqual([]);
    expect(loaded.drafts.map((x) => x.text)).toEqual(['Ersatz']);
  });

  it('Snapshots: speichern, lesen, auflisten, begrenzen', async () => {
    const repo = await make();
    for (let i = 0; i < 5; i += 1) {
      const s: StoredSnapshot = { id: `snap-${i}`, createdAt: T + i, reason: 'test', bytes: 3, json: `{"i":${i}}` };
      await repo.createSnapshot(s);
    }
    expect((await repo.getSnapshot('snap-4'))?.json).toBe('{"i":4}');
    expect(await repo.getSnapshot('fehlt')).toBeNull();
    await repo.pruneSnapshots(SNAPSHOTS_TO_KEEP);
    const list = await repo.listSnapshots();
    expect(list.map((s) => s.id)).toEqual(['snap-4', 'snap-3', 'snap-2']);
    expect(Object.keys(list[0]!)).not.toContain('json');
  });

  it('Gerätestand ist getrennt vom Lernstand', async () => {
    const repo = await make();
    await repo.putDevice({ offlineReady: { at: T, version: '0.1.0' }, lastExportAt: T });
    expect(await repo.getDevice()).toEqual({ offlineReady: { at: T, version: '0.1.0' }, lastExportAt: T });
    expect((await repo.loadAll()).data).toEqual(emptyLearningData());
  });
});

describe('IndexedDB-Adapter', () => {
  it('überlebt einen „Browser-Neustart“ (neue Verbindung auf dieselbe Datenbank)', async () => {
    const factory = new IDBFactory();
    const first = await openIdbRepository(factory);
    await first.commit({ drafts: sampleData().drafts, exercises: sampleData().exercises });
    // zweite, unabhängige Verbindung = frischer Start der Anwendung
    const second = await openIdbRepository(factory);
    const loaded = (await second.loadAll()).data;
    expect(loaded.drafts[0]?.text).toBe('Hola, me llamo Lukas.');
    expect(loaded.exercises).toHaveLength(1);
  });

  it('eine spätere Datenbankversion behält vorhandene Stores und den gesamten Lernstand (kein Totalverlust)', async () => {
    const factory = new IDBFactory();
    const v1 = await openIdbRepository(factory);
    const original = sampleData();
    await v1.commit({ exercises: original.exercises, drafts: original.drafts, cards: original.cards, sessions: original.reviewSessions, ...(original.position ? { position: original.position } : {}) });
    // „App-Update mit höherer Datenbankversion“: der alte Tab schließt sich bei `versionchange` selbst
    const v2 = await openIdbRepository(factory, 2);
    const loaded = await v2.loadAll();
    expect(loaded.skipped).toBe(0);
    expect(loaded.data.exercises).toEqual(original.exercises);
    expect(loaded.data.drafts).toEqual(original.drafts);
    expect(loaded.data.cards).toHaveLength(original.cards.length);
    expect(loaded.data.reviewSessions).toHaveLength(1);
    expect(loaded.data.position).toEqual(original.position);
    // und schreiben funktioniert weiter
    await v2.commit({ drafts: [{ exerciseId: 'geres-ex-a1-l01-009', text: 'neu', revision: 1, updatedAt: T + 1 }] });
    expect((await v2.loadAll()).data.drafts[0]?.text).toBe('neu');
  });

  it('replaceAll ist atomar: ein Fehler mittendrin lässt den alten Stand vollständig bestehen', async () => {
    const repo = await openIdbRepository(new IDBFactory());
    const original = sampleData();
    await repo.commit({ exercises: original.exercises, drafts: original.drafts, cards: original.cards });
    const broken = emptyLearningData();
    broken.drafts = [
      { exerciseId: 'geres-ex-a1-l02-010', text: 'gut', revision: 1, updatedAt: T },
      // ohne Schlüssel schlägt put() mitten in der Transaktion fehl
      { text: 'kaputt' } as unknown as LearningData['drafts'][number],
    ];
    await expect(repo.replaceAll(broken)).rejects.toBeInstanceOf(StorageError);
    const after = (await repo.loadAll()).data;
    expect(after.drafts).toEqual(original.drafts);
    expect(after.exercises).toEqual(original.exercises);
    expect(after.cards).toHaveLength(original.cards.length);
  });

  it('überspringt unlesbare Datensätze, ohne sie zu löschen oder die App zu blockieren', async () => {
    const factory = new IDBFactory();
    const repo = (await openIdbRepository(factory)) as IdbRepository;
    await repo.commit({ drafts: sampleData().drafts });
    const db = (repo as unknown as { db: { put(store: string, v: unknown): Promise<unknown>; getAll(store: string): Promise<unknown[]> } }).db;
    await db.put('drafts', { exerciseId: 'geres-ex-a1-l01-005', text: 123 });
    const { data, skipped } = await repo.loadAll();
    expect(skipped).toBe(1);
    expect(data.drafts).toHaveLength(1);
    expect(await db.getAll('drafts')).toHaveLength(2); // nichts gelöscht
  });

  it('begrenzt das Wiederholungsprotokoll', async () => {
    const repo = await openIdbRepository(new IDBFactory());
    const cardId = 'geres-vocab-saludos-001:de-es';
    const logs = Array.from({ length: MAX_REVIEW_LOG + 25 }, (_, i) => ({
      at: T + i, sessionId: 's1', cardId, grade: 'good' as const, verdict: 'correct' as const, boxBefore: 0, boxAfter: 1,
    }));
    await repo.commit({ logs });
    const loaded = (await repo.loadAll()).data;
    expect(loaded.reviewLog).toHaveLength(MAX_REVIEW_LOG);
    expect(loaded.reviewLog[0]?.at).toBe(T + 25); // die ältesten fielen weg
  }, 30_000);

  it('meldet fehlenden Speicher ehrlich', async () => {
    await expect(openIdbRepository(null)).rejects.toMatchObject({ code: 'unavailable' });
  });
});

describe('Export, Import und Wiederherstellung', () => {
  const content = courseIndex.contentIndex;

  async function repoWith(data: LearningData): Promise<MemoryRepository> {
    const repo = new MemoryRepository();
    await repo.replaceAll(data);
    return repo;
  }

  it('Export aus einem Gerät lässt sich in einen leeren Lernstand importieren', async () => {
    const source = sampleData();
    const json = createExportJson(source, META, T);
    const plan = prepareImport(json, content);
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    const target = new MemoryRepository();
    const result = await replaceWithBackup({ repo: target, meta: META, now: T + 1, current: emptyLearningData(), plan });
    expect(result.snapshot.reason).toBe('vor-import');
    const loaded = (await target.loadAll()).data;
    expect(loaded.drafts).toEqual(source.drafts);
    expect(loaded.exercises).toEqual(source.exercises);
    expect(loaded.cards).toEqual(source.cards);
    expect(loaded.settings).toEqual(source.settings);
    expect(checkConsistency(loaded)).toEqual([]);
  });

  it('beschädigte und nicht unterstützte Dateien werden abgewiesen, ohne etwas zu verändern', async () => {
    const original = sampleData();
    const repo = await repoWith(original);
    const good = createExportJson(sampleData(), META, T);
    const future = JSON.stringify({ ...JSON.parse(good), formatVersion: 99 });
    for (const text of [good.slice(0, 100), '{"x":1}', future, '']) {
      const plan = prepareImport(text, content);
      expect(plan.ok).toBe(false);
    }
    expect((await repo.loadAll()).data).toEqual(original);
    expect(await repo.listSnapshots()).toEqual([]); // es wurde nicht einmal ein Snapshot angelegt
  });

  it('bei fehlgeschlagener Sicherung erfolgt keine Ersetzung', async () => {
    const original = sampleData();
    const repo = await repoWith(original);
    const plan = prepareImport(createExportJson(emptyLearningData(), META, T), content);
    if (!plan.ok) throw new Error('Plan erwartet');
    repo.failNext('createSnapshot');
    await expect(replaceWithBackup({ repo, meta: META, now: T, current: original, plan })).rejects.toBeInstanceOf(StorageError);
    expect((await repo.loadAll()).data).toEqual(original);
  });

  it('wenn sich die Sicherung nicht zurücklesen lässt, erfolgt keine Ersetzung', async () => {
    const original = sampleData();
    const repo = await repoWith(original);
    const plan = prepareImport(createExportJson(emptyLearningData(), META, T), content);
    if (!plan.ok) throw new Error('Plan erwartet');
    // Speicher „bestätigt“ den Snapshot, liefert beim Zurücklesen aber etwas anderes
    const lying = Object.assign(Object.create(repo) as MemoryRepository, {
      getSnapshot: async (id: string) => ({ id, createdAt: T, reason: 'x', bytes: 1, json: '{}' }),
    });
    await expect(replaceWithBackup({ repo: lying, meta: META, now: T, current: original, plan })).rejects.toMatchObject({ code: 'verify-failed' });
    expect((await repo.loadAll()).data).toEqual(original);
  });

  it('scheitert das Ersetzen selbst, bleibt der alte Stand und die Sicherung erhalten', async () => {
    const original = sampleData();
    const repo = await repoWith(original);
    const plan = prepareImport(createExportJson(emptyLearningData(), META, T), content);
    if (!plan.ok) throw new Error('Plan erwartet');
    repo.failNext('replaceAll');
    await expect(replaceWithBackup({ repo, meta: META, now: T, current: original, plan })).rejects.toBeInstanceOf(StorageError);
    expect((await repo.loadAll()).data).toEqual(original);
    expect(await repo.listSnapshots()).toHaveLength(1); // rückspielbare Sicherung vorhanden
  });

  it('unbekannte Inhalts-IDs werden ausgewiesen, bleiben erhalten und überstehen den nächsten Export', async () => {
    const source = sampleData();
    source.exercises.push(recordAttempt(undefined, { id: 'geres-ex-a2-l09-001', revision: 1 }, { verdict: 'correct', accepted: true, usedHelp: false }, T));
    const plan = prepareImport(createExportJson(source, META, T), content);
    if (!plan.ok) throw new Error('Plan erwartet');
    expect(plan.preview.unmapped.exercises).toEqual(['geres-ex-a2-l09-001']);
    expect(plan.preview.counts.exercises).toBe(1);
    const repo = new MemoryRepository();
    await replaceWithBackup({ repo, meta: META, now: T, current: emptyLearningData(), plan });
    const stored = (await repo.loadAll()).data;
    expect(stored.exercises.map((e) => e.exerciseId)).toContain('geres-ex-a2-l09-001');
    const again = parseBackup(createExportJson(stored, META, T + 5));
    expect(again.ok && again.backup.data.exercises.map((e) => e.exerciseId)).toContain('geres-ex-a2-l09-001');
  });

  it('der bisherige Zustand lässt sich aus der Sicherung wiederherstellen', async () => {
    const original = sampleData();
    const repo = await repoWith(original);
    const plan = prepareImport(createExportJson(emptyLearningData(), META, T), content);
    if (!plan.ok) throw new Error('Plan erwartet');
    const { snapshot } = await replaceWithBackup({ repo, meta: META, now: T, current: original, plan });
    expect((await repo.loadAll()).data).toEqual(emptyLearningData());
    const restored = await restoreSnapshot({ repo, meta: META, now: T + 10, current: (await repo.loadAll()).data, snapshotId: snapshot.id, content });
    expect(restored.snapshot.reason).toBe('vor-wiederherstellung');
    const back = (await repo.loadAll()).data;
    expect(back.drafts).toEqual(original.drafts);
    expect(back.cards).toEqual(original.cards);
  });

  it('eine unbekannte Sicherung kann nicht wiederhergestellt werden', async () => {
    const repo = new MemoryRepository();
    await expect(restoreSnapshot({ repo, meta: META, now: T, current: emptyLearningData(), snapshotId: 'weg', content })).rejects.toMatchObject({ code: 'not-found' });
  });

  it('Snapshots enthalten den vollständigen Zustand', async () => {
    const original = sampleData();
    const repo = new MemoryRepository();
    const meta = await createVerifiedSnapshot({ repo, meta: META, now: T, current: original, reason: 'test' });
    const stored = await repo.getSnapshot(meta.id);
    const parsed = parseBackup(stored!.json);
    expect(parsed.ok && parsed.backup.data.drafts).toEqual(original.drafts);
  });
});

describe('keyboardInset', () => {
  const base = { layoutHeight: 800, visualHeight: 800, visualOffsetTop: 0, scale: 1, editableFocused: true };

  it('meldet 0 ohne verdeckten Bereich', () => {
    expect(keyboardInset(base)).toBe(0);
  });

  it('meldet die verdeckte Höhe, wenn ein Eingabefeld fokussiert ist', () => {
    expect(keyboardInset({ ...base, visualHeight: 500 })).toBe(300);
  });

  it('rechnet den Versatz des sichtbaren Bereichs mit ein', () => {
    expect(keyboardInset({ ...base, visualHeight: 450, visualOffsetTop: 50 })).toBe(300);
  });

  it('ignoriert kleine Änderungen (Browserleisten)', () => {
    expect(keyboardInset({ ...base, visualHeight: 800 - (KEYBOARD_MIN_INSET - 1) })).toBe(0);
  });

  it('ignoriert Pinch-Zoom und fehlenden Fokus', () => {
    expect(keyboardInset({ ...base, visualHeight: 400, scale: 2 })).toBe(0);
    expect(keyboardInset({ ...base, visualHeight: 400, editableFocused: false })).toBe(0);
  });
});

describe('focusScrollDelta', () => {
  const bars = { headerBottom: 0, navTop: 647 };

  it('lässt sichtbare Elemente in Ruhe', () => {
    expect(focusScrollDelta({ ...bars, top: 300, bottom: 344 })).toBe(0);
    expect(focusScrollDelta({ ...bars, top: 10, bottom: 54 })).toBe(0);
  });

  it('schiebt ein von der unteren Navigation verdecktes Element nach oben (Messwert aus der CI: 611–655 bei Navigation ab 647)', () => {
    expect(focusScrollDelta({ ...bars, top: 611, bottom: 655 })).toBe(655 - 647 + FOCUS_GAP);
  });

  it('schiebt ein vom festen Kopf verdecktes Element nach unten', () => {
    expect(focusScrollDelta({ headerBottom: 70, navTop: 800, top: 40, bottom: 84 })).toBe(40 - 70 - FOCUS_GAP);
  });

  it('hält den Anfang eines sehr hohen Elements sichtbar', () => {
    // Das Element ist höher als der freie Bereich: nicht so weit scrollen, dass sein Anfang unter den Kopf gerät
    const d = focusScrollDelta({ headerBottom: 60, navTop: 600, top: 100, bottom: 900 });
    expect(d).toBe(100 - 60 - FOCUS_GAP);
  });

  it('scrollt nie nach oben, wenn nur unten etwas verdeckt wäre, aber kein Platz ist', () => {
    expect(focusScrollDelta({ headerBottom: 60, navTop: 600, top: 62, bottom: 700 })).toBe(0);
  });
});
