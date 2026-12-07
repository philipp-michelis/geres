import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { course, courseIndex } from '../content/index.ts';
import { buildIndex } from '../content/indexes.ts';
import { exerciseStatus } from '../domain/progress.ts';
import { fixedClock, type Clock } from '../platform/clock.ts';
import { openIdbRepository } from '../platform/storage/idb-repository.ts';
import { MemoryRepository } from '../platform/storage/memory-repository.ts';
import { StorageError, type ProgressRepository } from '../platform/storage/repository.ts';
import { LearningStore } from './store.ts';

const T = Date.UTC(2026, 10, 30, 12, 0);

function make(repo: ProgressRepository = new MemoryRepository(), clock: Clock = fixedClock(T)): LearningStore {
  return new LearningStore({ repo, index: courseIndex, clock, appVersion: '0.1.0' });
}

const EX_SHORT = 'geres-ex-a1-l01-005';
const EX_WRITE = 'geres-ex-a1-l01-009';

describe('LearningStore: gemeinsamer Lernstand', () => {
  it('startet leer und lädt gespeicherten Stand nach einem Neustart', async () => {
    const factory = new IDBFactory();
    const first = make(await openIdbRepository(factory));
    await first.init();
    await first.submitAttempt(EX_SHORT, { verdict: 'correct', accepted: true, usedHelp: false, answer: 'Me llamo Lukas' });
    await first.saveDraft(EX_WRITE, 'Hola, me llamo Lukas.');
    await first.addToLearning(['geres-vocab-saludos-001']);

    // „Browser-Neustart“: neues Store-Objekt, neue Verbindung, gleiche Datenbank
    const second = make(await openIdbRepository(factory));
    await second.init();
    const s = second.getState();
    expect(s.known.exercises.map((e) => e.exerciseId).sort()).toEqual([EX_SHORT, EX_WRITE].sort());
    expect(s.known.drafts[0]?.text).toBe('Hola, me llamo Lukas.');
    expect(s.known.cards).toHaveLength(2);
  });

  it('zeigt „gespeichert“ erst nach erfolgreichem Schreiben und lässt bei Fehlern den Zustand unverändert', async () => {
    const repo = new MemoryRepository();
    const store = make(repo);
    await store.init();
    expect(store.getState().save.state).toBe('idle');

    // Schreibvorgang gezielt anhalten: Solange der Speicher nicht bestätigt hat, darf nichts „gespeichert“ heißen.
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const realCommit = repo.commit.bind(repo);
    repo.commit = async (batch) => {
      await gate;
      return realCommit(batch);
    };
    const pending = store.saveDraft(EX_WRITE, 'Hola');
    await new Promise((r) => setTimeout(r, 0));
    expect(store.getState().save.state).toBe('saving');
    expect(store.getState().data.drafts).toHaveLength(0);
    release();
    await pending;
    repo.commit = realCommit;
    expect(store.getState().save).toEqual({ state: 'saved', at: T });
    expect(store.getState().data.drafts[0]?.text).toBe('Hola');

    repo.failNext('commit', new StorageError('quota', 'Der Speicher des Browsers ist voll. Es wurde nichts gespeichert.'));
    const before = store.getState().data;
    const result = await store.saveDraft(EX_WRITE, 'Hola, me llamo Lukas');
    expect(result).toMatchObject({ ok: false, message: expect.stringContaining('voll') });
    expect(store.getState().save).toMatchObject({ state: 'error', message: expect.stringContaining('voll') });
    expect(store.getState().data).toBe(before); // nichts als gespeichert ausgegeben
    expect(store.getState().data.drafts[0]?.text).toBe('Hola');

    // nächster erfolgreicher Versuch hebt den Fehler auf
    await store.saveDraft(EX_WRITE, 'Hola, me llamo Lukas');
    expect(store.getState().save.state).toBe('saved');
    expect(store.getState().data.drafts[0]?.text).toBe('Hola, me llamo Lukas');
  });

  it('Entwurf: leerer Text zählt nicht als bearbeitet, vorhandener schon', async () => {
    const store = make();
    await store.init();
    await store.saveDraft(EX_WRITE, '   ');
    expect(store.getState().data.exercises).toHaveLength(0);
    await store.saveDraft(EX_WRITE, 'Hola');
    expect(exerciseStatus(store.getState().data.exercises[0], { id: EX_WRITE, revision: 1 }).worked).toBe(true);
  });

  it('Entwurf nach fachlicher Überarbeitung der Aufgabe: „bearbeitet“ wird mit dem neuen Text frisch gesetzt', async () => {
    // unabhängig von den echten Fassungsnummern: Fassung 1 vorher, Fassung 2 mit Reset nachher
    const withRevision = (revision: number, reset?: number) =>
      buildIndex({
        ...course,
        exercises: course.exercises.map((e) => {
          if (e.id !== EX_WRITE) return e;
          const copy = { ...e, revision } as typeof e;
          if (reset !== undefined) copy.resetsProgressSince = reset;
          else delete copy.resetsProgressSince;
          return copy;
        }),
      });
    const repo = new MemoryRepository();
    const before = new LearningStore({ repo, index: withRevision(1), clock: fixedClock(T), appVersion: '0.1.0' });
    await before.init();
    await before.saveDraft(EX_WRITE, 'Hola');
    expect(exerciseStatus(before.getState().data.exercises[0], { id: EX_WRITE, revision: 1 }).worked).toBe(true);

    const after = new LearningStore({ repo, index: withRevision(2, 2), clock: fixedClock(T + 1000), appVersion: '0.1.0' });
    await after.init();
    const meta = { id: EX_WRITE, revision: 2, resetsProgressSince: 2 };
    expect(exerciseStatus(after.getState().known.exercises[0], meta).outdated).toBe(true);
    await after.saveDraft(EX_WRITE, 'Hola, me llamo Lukas.');
    const rec = after.getState().data.exercises.find((e) => e.exerciseId === EX_WRITE);
    expect(exerciseStatus(rec, meta)).toMatchObject({ worked: true, outdated: false });
    expect(rec?.revision).toBe(2);
    expect(rec?.workedAt).toBe(T + 1000);
  });

  it('Aufgaben-Status: bearbeitet, automatisch richtig, mit Hilfe, selbst eingeschätzt – nebeneinander', async () => {
    const store = make();
    await store.init();
    await store.revealSolution(EX_SHORT);
    await store.submitAttempt(EX_SHORT, { verdict: 'correct', accepted: true, usedHelp: true });
    await store.submitAttempt(EX_SHORT, { verdict: 'correct', accepted: true, usedHelp: false });
    await store.saveSelfAssessment(EX_SHORT, { rating: 'sicher', checklist: [true] });
    expect(exerciseStatus(store.getState().data.exercises[0], { id: EX_SHORT, revision: 1 })).toEqual({
      worked: true, autoCorrect: true, withHelp: true, selfAssessed: true, outdated: false,
    });
  });

  it('lehnt Aufgaben außerhalb des Kurses ab, ohne zu schreiben', async () => {
    const store = make();
    await store.init();
    expect(await store.submitAttempt('geres-ex-a9-l99-001', { verdict: 'correct', accepted: true, usedHelp: false })).toMatchObject({ ok: false });
    expect(await store.saveDraft(EX_SHORT, 'x')).toMatchObject({ ok: false }); // keine Schreibaufgabe
    expect(store.getState().data.exercises).toHaveLength(0);
  });

  it('Vokabeln: dieselbe Vokabel wird nie doppelt angelegt – egal aus welchem Bereich', async () => {
    const store = make();
    await store.init();
    const lesson = courseIndex.lessonById.get('geres-a1-l01')!;
    await store.addToLearning(lesson.vocabIds); // z. B. aus „Lernen“
    await store.addToLearning(['geres-vocab-saludos-001']); // z. B. aus „Texte“/Glossar
    await store.addToLearning(lesson.vocabIds); // z. B. aus „Vokabeln“
    const cards = store.getState().data.cards;
    expect(cards).toHaveLength(lesson.vocabIds.length * 2);
    expect(new Set(cards.map((c) => c.cardId)).size).toBe(cards.length);
    expect((await store.addToLearning(lesson.vocabIds)).added).toBe(0);
  });

  it('Wiederholung: starten, bewerten, nach Neustart fortsetzen, beenden', async () => {
    const repo = new MemoryRepository();
    const store = make(repo);
    await store.init();
    await store.addToLearning(['geres-vocab-saludos-001', 'geres-vocab-saludos-002']);
    const due = store.dueNow();
    expect(due).toHaveLength(4);

    const started = await store.startReview({ mode: 'due', label: 'Fällige Wörter', cardIds: due.map((c) => c.cardId) });
    expect(started.ok).toBe(true);
    await store.answerReview('good', 'correct');
    await store.answerReview('again', 'wrong');
    expect(store.activeSession()).toMatchObject({ answered: 2, index: 2, status: 'active' });

    // Neustart: neuer Store auf demselben Speicher
    const again = make(repo);
    await again.init();
    const resumed = again.activeSession();
    expect(resumed).toMatchObject({ answered: 2, index: 2, status: 'active', label: 'Fällige Wörter' });
    expect(again.getState().data.reviewLog).toHaveLength(2);

    await again.abortReview();
    expect(again.activeSession()).toBeNull();
    const history = again.getState().data.reviewSessions;
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ status: 'aborted' });
    // bewertete Karten behalten ihren Fortschritt
    expect(again.getState().data.cards.find((c) => c.reps > 0)).toBeTruthy();
  });

  it('eine neue Sitzung bricht eine noch aktive nachvollziehbar ab', async () => {
    const store = make();
    await store.init();
    await store.addToLearning(['geres-vocab-saludos-001']);
    const ids = store.dueNow().map((c) => c.cardId);
    await store.startReview({ mode: 'due', label: 'A', cardIds: ids });
    await store.startReview({ mode: 'selection', label: 'B', cardIds: ids });
    const sessions = store.getState().data.reviewSessions;
    expect(sessions.filter((s) => s.status === 'active')).toHaveLength(1);
    expect(sessions.filter((s) => s.status === 'aborted')).toHaveLength(1);
  });

  it('startReview: doppelte und unbekannte Karten werden entfernt, die Sitzung bleibt gültig und exportierbar', async () => {
    const store = make();
    await store.init();
    await store.addToLearning(['geres-vocab-saludos-001']);
    const ids = store.dueNow().map((c) => c.cardId);
    const r = await store.startReview({
      mode: 'selection',
      label: 'x'.repeat(400),
      cardIds: [...ids, ...ids, 'geres-vocab-saludos-999:de-es', 'geres-vocab-saludos-002:de-es'],
    });
    expect(r).toMatchObject({ ok: true, cards: ids.length, omitted: 0 });
    const session = store.activeSession();
    expect(session?.queue).toEqual(ids);
    expect(session?.label.length).toBeLessThanOrEqual(120);
    // nur unbekannte Karten → keine Sitzung, Zustand unverändert
    const none = await store.startReview({ mode: 'selection', label: 'y', cardIds: ['geres-vocab-saludos-999:de-es'] });
    expect(none).toMatchObject({ ok: false });
    expect(store.activeSession()?.id).toBe(session?.id);
  });

  it('Sitzung endet nach der letzten Karte und wird als beendet protokolliert', async () => {
    const store = make();
    await store.init();
    await store.addToLearning(['geres-vocab-saludos-001']);
    await store.startReview({ mode: 'due', label: 'x', cardIds: store.dueNow().map((c) => c.cardId) });
    await store.answerReview('good', 'correct');
    await store.answerReview('good', 'correct');
    expect(store.activeSession()).toBeNull();
    expect(store.getState().data.reviewSessions[0]).toMatchObject({ status: 'finished', answered: 2 });
  });

  it('Position wird nur bei Änderung geschrieben', async () => {
    const repo = new MemoryRepository();
    const store = make(repo);
    await store.init();
    await store.setPosition({ lessonId: 'geres-a1-l02', section: 'text' });
    const at = store.getState().data.position?.at;
    await store.setPosition({ lessonId: 'geres-a1-l02', section: 'text' });
    expect(store.getState().data.position?.at).toBe(at);
    await store.setPosition({ lessonId: 'geres-a1-l02', section: 'aufgaben', exerciseId: 'geres-ex-a1-l02-001' });
    expect(store.getState().data.position).toMatchObject({ section: 'aufgaben', exerciseId: 'geres-ex-a1-l02-001' });
  });

  it('Schreibvorgänge laufen nacheinander und gehen nicht verloren', async () => {
    const store = make();
    await store.init();
    await Promise.all([
      store.saveDraft(EX_WRITE, 'a'),
      store.saveDraft(EX_WRITE, 'ab'),
      store.saveDraft(EX_WRITE, 'abc'),
      store.submitAttempt(EX_SHORT, { verdict: 'wrong', accepted: false, usedHelp: false }),
    ]);
    expect(store.getState().data.drafts[0]?.text).toBe('abc');
    expect(store.getState().data.exercises).toHaveLength(2);
  });

  it('flushAll schließt registrierte Editoren ab, bevor importiert oder aktualisiert wird', async () => {
    const store = make();
    await store.init();
    let pending = 'Entwurf ohne Speicherung';
    store.registerFlush(async () => {
      await store.saveDraft(EX_WRITE, pending);
    });
    expect(await store.flushAll()).toBe(true);
    expect(store.getState().data.drafts[0]?.text).toBe(pending);
    pending = 'x';
  });

  it('flushAll meldet einen Speicherfehler, statt Erfolg vorzutäuschen', async () => {
    const repo = new MemoryRepository();
    const store = make(repo);
    await store.init();
    store.registerFlush(async () => {
      repo.failNext('commit');
      await store.saveDraft(EX_WRITE, 'wichtig');
    });
    expect(await store.flushAll()).toBe(false);
  });

  it('unbekannte IDs aus dem Speicher werden nicht mitgezählt, aber behalten', async () => {
    const repo = new MemoryRepository();
    await repo.commit({
      exercises: [
        { exerciseId: 'geres-ex-a9-l01-001', revision: 1, worked: true, attempts: [], updatedAt: T },
        { exerciseId: EX_SHORT, revision: 1, worked: true, attempts: [], updatedAt: T },
      ],
    });
    const store = make(repo);
    await store.init();
    expect(store.getState().known.exercises).toHaveLength(1);
    expect(store.getState().data.exercises).toHaveLength(2);
    expect(store.getState().unmapped.exercises).toEqual(['geres-ex-a9-l01-001']);
    expect(JSON.parse(store.exportBackup().json).data.exercises).toHaveLength(2);
  });

  it('Export → Import in leeren Lernstand über den Store', async () => {
    const source = make();
    await source.init();
    await source.saveDraft(EX_WRITE, 'Mein Text');
    await source.addToLearning(['geres-vocab-saludos-003']);
    const { json, filename } = source.exportBackup();
    expect(filename).toMatch(/^geres-sicherung-\d{4}-\d{2}-\d{2}\.json$/);

    const target = make();
    await target.init();
    const plan = target.prepareImport(json);
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.preview.counts).toMatchObject({ drafts: 1, cards: 2 });
    const result = await target.applyImport(plan);
    expect(result.ok).toBe(true);
    expect(target.getState().data.drafts[0]?.text).toBe('Mein Text');
    expect(target.getState().snapshots).toHaveLength(1);
  });

  it('ein abgewiesener Import verändert den Store nicht', async () => {
    const store = make();
    await store.init();
    await store.saveDraft(EX_WRITE, 'bleibt');
    const before = store.getState().data;
    expect(store.prepareImport('{kaputt')).toMatchObject({ ok: false, code: 'not-json' });
    expect(store.getState().data).toBe(before);
  });

  it('nutzt den Kurs aus dem Inhaltsindex (Sanity)', () => {
    expect(course.lessons).toHaveLength(4);
  });
});
