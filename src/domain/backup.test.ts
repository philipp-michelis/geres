import { describe, expect, it } from 'vitest';
import { BACKUP_VERSION, buildBackup, checkAgainstContent, parseBackup, partitionData, previewBackup, serializeBackup, type ContentIndex } from './backup.ts';
import { emptyLearningData, type LearningData } from './learning-types.ts';
import { ensureCards, startSession } from './srs.ts';
import { recordAttempt } from './progress.ts';

const T = 1_700_000_000_000;
const time = { now: T, tzOffsetMin: 60 };

const content: ContentIndex = {
  lessonIds: new Set(['geres-a1-l01']),
  vocabIds: new Set(['geres-vocab-saludos-001']),
  grammarIds: new Set(['geres-grammar-ser']),
  exerciseTypes: new Map([
    ['geres-ex-a1-l01-001', 'short'],
    ['geres-ex-a1-l01-009', 'write'],
  ]),
};

function sampleData(): LearningData {
  const data = emptyLearningData();
  data.exercises = [
    recordAttempt(undefined, { id: 'geres-ex-a1-l01-001', revision: 1 }, { verdict: 'correct', accepted: true, usedHelp: false, answer: 'soy' }, T),
  ];
  data.drafts = [{ exerciseId: 'geres-ex-a1-l01-009', text: 'Hola, me llamo Lukas.', revision: 1, updatedAt: T }];
  data.cards = ensureCards([], ['geres-vocab-saludos-001'], time);
  data.reviewSessions = [startSession({ id: 's1', mode: 'due', label: 'Fällig', cardIds: data.cards.map((c) => c.cardId), t: time })];
  data.position = { lessonId: 'geres-a1-l01', section: 'text', at: T };
  return data;
}

const meta = { exportedAt: '2026-11-30T12:00:00.000Z', appVersion: '0.1.0', courseId: 'geres-course-es-de', contentVersion: '0.1.0' };
const exportText = (data = sampleData()) => serializeBackup(buildBackup(data, meta));

describe('Export und Import (Roundtrip)', () => {
  it('ein Export lässt sich vollständig und unverändert wieder einlesen', () => {
    const data = sampleData();
    const parsed = parseBackup(exportText(data));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.backup.formatVersion).toBe(BACKUP_VERSION);
    expect(parsed.backup.data.drafts).toEqual(data.drafts);
    expect(parsed.backup.data.exercises).toEqual(data.exercises);
    expect(parsed.backup.data.cards).toEqual(data.cards);
    expect(parsed.backup.data.reviewSessions).toEqual(data.reviewSessions);
    // ein zweiter Export aus dem Import ist inhaltlich identisch (Schlüsselreihenfolge ist unerheblich)
    expect(JSON.parse(serializeBackup(buildBackup(parsed.backup.data, meta)))).toEqual(JSON.parse(exportText(data)));
  });

  it('ein leerer Lernstand ist exportier- und importierbar', () => {
    expect(parseBackup(exportText(emptyLearningData())).ok).toBe(true);
  });
});

describe('Zerstörungsfreie Ablehnung', () => {
  it('beschädigtes JSON', () => {
    const r = parseBackup(exportText().slice(0, 200));
    expect(r).toMatchObject({ ok: false, code: 'not-json' });
  });
  it('fremde JSON-Datei', () => {
    expect(parseBackup('{"hello":"world"}')).toMatchObject({ ok: false, code: 'not-geres' });
    expect(parseBackup('[1,2,3]')).toMatchObject({ ok: false, code: 'not-geres' });
    expect(parseBackup('"text"')).toMatchObject({ ok: false, code: 'not-geres' });
  });
  it('zukünftige Formatversion', () => {
    const raw = JSON.parse(exportText()) as Record<string, unknown>;
    raw['formatVersion'] = 2;
    const r = parseBackup(JSON.stringify(raw));
    expect(r).toMatchObject({ ok: false, code: 'unsupported-version' });
    if (!r.ok) expect(r.message).toContain('Format 2');
  });
  it('ungültige Formatversion (0, negativ, Text, Kommazahl)', () => {
    for (const v of [0, -1, 'eins', 1.5]) {
      const raw = JSON.parse(exportText()) as Record<string, unknown>;
      raw['formatVersion'] = v;
      expect(parseBackup(JSON.stringify(raw))).toMatchObject({ ok: false, code: 'invalid' });
    }
  });
  it('ungültige Werte', () => {
    const mutate = (fn: (raw: Record<string, any>) => void) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      const raw = JSON.parse(exportText());
      fn(raw);
      return parseBackup(JSON.stringify(raw));
    };
    expect(mutate((r) => { r.data.cards[0].box = -3; })).toMatchObject({ ok: false, code: 'invalid' });
    expect(mutate((r) => { r.data.exercises[0].exerciseId = 'kaputt'; })).toMatchObject({ ok: false, code: 'invalid' });
    expect(mutate((r) => { r.data.settings.sessionSize = 5000; })).toMatchObject({ ok: false, code: 'invalid' });
    expect(mutate((r) => { r.data.drafts[0].text = 'x'.repeat(20_001); })).toMatchObject({ ok: false, code: 'invalid' });
    expect(mutate((r) => { r.data.exercises[0].extra = true; })).toMatchObject({ ok: false, code: 'invalid' });
    expect(mutate((r) => { delete r.data.settings; })).toMatchObject({ ok: false, code: 'invalid' });
    expect(mutate((r) => { r.data.cards[0].cardId = 'geres-vocab-saludos-001:es-de'; })).toMatchObject({ ok: false, code: 'invalid' });
  });
  it('doppelte IDs und kaputte interne Referenzen', () => {
    const dup = JSON.parse(exportText());
    dup.data.exercises.push(structuredClone(dup.data.exercises[0]));
    expect(parseBackup(JSON.stringify(dup))).toMatchObject({ ok: false, code: 'inconsistent' });

    const ref = JSON.parse(exportText());
    ref.data.reviewSessions[0].queue.push('geres-vocab-fehlt-999:de-es');
    expect(parseBackup(JSON.stringify(ref))).toMatchObject({ ok: false, code: 'inconsistent' });
  });
  it('zu große Dateien', () => {
    expect(parseBackup('x'.repeat(10 * 1024 * 1024 + 1))).toMatchObject({ ok: false, code: 'too-large' });
  });
  it('Meldungen sagen ausdrücklich, dass nichts verändert wurde', () => {
    const r = parseBackup('nope');
    if (!r.ok) expect(r.message).toContain('nichts verändert');
  });
});

describe('Unbekannte Inhalts-IDs', () => {
  function withUnknown(): LearningData {
    const d = sampleData();
    d.exercises.push(recordAttempt(undefined, { id: 'geres-ex-a2-l09-001', revision: 1 }, { verdict: 'correct', accepted: true, usedHelp: false }, T));
    d.drafts.push({ exerciseId: 'geres-ex-a2-l09-002', text: 'Zukunft', revision: 1, updatedAt: T });
    d.cards.push(...ensureCards([], ['geres-vocab-viajes-042'], time));
    return d;
  }

  it('blockieren den Import nicht, sind aber „nicht zuordenbar“ und zählen nicht', () => {
    const parsed = parseBackup(exportText(withUnknown()));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const preview = previewBackup(parsed.backup, content);
    expect(preview.counts).toMatchObject({ exercises: 1, drafts: 1, cards: 2 });
    expect(preview.unmapped.exercises).toEqual(['geres-ex-a2-l09-001']);
    expect(preview.unmapped.drafts).toEqual(['geres-ex-a2-l09-002']);
    expect(preview.unmapped.cards.sort()).toEqual(['geres-vocab-viajes-042:de-es', 'geres-vocab-viajes-042:es-de']);
    expect(preview.unmapped.total).toBe(4);
  });

  it('bleiben im Datenbestand erhalten und erscheinen im nächsten Export', () => {
    const data = withUnknown();
    const { known } = partitionData(data, content);
    expect(known.exercises.map((e) => e.exerciseId)).toEqual(['geres-ex-a1-l01-001']);
    // Quelle für den Export ist der vollständige Datenbestand, nicht die gefilterte Sicht
    const reparsed = parseBackup(exportText(data));
    expect(reparsed.ok && reparsed.backup.data.exercises.map((e) => e.exerciseId)).toContain('geres-ex-a2-l09-001');
  });

  it('ein bekannter Entwurf auf einer Nicht-Schreibaufgabe ist ein Widerspruch', () => {
    const d = sampleData();
    d.drafts.push({ exerciseId: 'geres-ex-a1-l01-001', text: 'x', revision: 1, updatedAt: T });
    expect(checkAgainstContent(d, content)).toHaveLength(1);
    expect(checkAgainstContent(sampleData(), content)).toEqual([]);
  });
});

describe('Importierte Texte sind Daten', () => {
  it('HTML in Entwürfen bleibt ein String und wird unverändert erhalten', () => {
    const d = sampleData();
    const evil = '<img src=x onerror="alert(1)"><script>alert(2)</script>';
    d.drafts[0] = { ...d.drafts[0]!, text: evil };
    const parsed = parseBackup(exportText(d));
    expect(parsed.ok && parsed.backup.data.drafts[0]?.text).toBe(evil);
  });
});
