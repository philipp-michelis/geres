import { useRef, useState } from 'react';
import type { BackupError, BackupPreview } from '../../domain/backup.ts';
import type { ImportPlan } from '../../platform/backup-service.ts';
import { downloadTextFile, readFileAsText } from '../../platform/files.ts';
import { useAppState, useStore } from '../../app/StoreContext.tsx';
import { IS_PREVIEW } from '../../app/version.ts';

function when(ts: number): string {
  return new Date(ts).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
}

function PreviewList({ preview }: { preview: BackupPreview }) {
  const c = preview.counts;
  return (
    <ul className="plain" data-testid="import-preview">
      <li>Erstellt am {when(Date.parse(preview.exportedAt) || 0)} (geres {preview.appVersion}, Inhalt {preview.contentVersion})</li>
      <li>{c.exercises} bearbeitete Aufgaben</li>
      <li>{c.drafts} gespeicherte eigene Texte</li>
      <li>{c.cards} Vokabelkarten in der Wiederholung</li>
      <li>{c.sessions} Wiederholungssitzungen, {c.reviewLog} Bewertungen</li>
      {preview.unmapped.total > 0 ? (
        <li className="notice notice-warn">
          <strong>Nicht zuordenbar: {preview.unmapped.total} Einträge</strong> (Inhalts-IDs, die dieser Kurs nicht kennt, z. B. aus einer neueren Kursversion). Sie werden mit
          übernommen und bleiben beim nächsten Export erhalten, zählen aber nicht in Fortschritt und Übungen.
        </li>
      ) : null}
    </ul>
  );
}

export function BackupPanel() {
  const store = useStore();
  const { data, known, unmapped, device, snapshots, storage } = useAppState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [importError, setImportError] = useState<BackupError | { message: string; details: string[] } | null>(null);
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [fileName, setFileName] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [restoreId, setRestoreId] = useState<string | null>(null);
  const [restoreOk, setRestoreOk] = useState(false);

  async function doExport() {
    await store.flushAll();
    const { json, filename } = store.exportBackup();
    downloadTextFile(filename, json);
    await store.noteExported();
    setExportMsg(
      IS_PREVIEW
        ? `Die Datei «${filename}» wurde erzeugt. In dieser Vorschau kann das Browserfenster den Download blockieren – prüfe, ob eine Datei angekommen ist. Verlass dich für eine echte Sicherung auf die installierte oder lokal gestartete App.`
        : `Die Datei «${filename}» wurde erzeugt und zum Download angeboten. Prüfe, dass sie in deinem Download-Ordner liegt, und bewahre sie sicher auf.`,
    );
  }

  async function onFile(file: File | undefined) {
    setPlan(null);
    setImportError(null);
    setResult(null);
    setConfirmed(false);
    if (!file) return;
    setFileName(file.name);
    const read = await readFileAsText(file);
    if (!read.ok) {
      setImportError({ message: read.message, details: [] });
      return;
    }
    const prepared = store.prepareImport(read.text);
    if (prepared.ok) setPlan(prepared);
    else setImportError(prepared);
  }

  async function doImport() {
    if (!plan) return;
    setBusy(true);
    const r = await store.applyImport(plan);
    setBusy(false);
    if (r.ok) {
      setResult({ ok: true, message: 'Der Lernstand wurde ersetzt. Der bisherige Stand liegt als wiederherstellbare Sicherung im Browser (siehe unten).' });
      setPlan(null);
      setConfirmed(false);
      if (fileRef.current) fileRef.current.value = '';
    } else {
      setResult({ ok: false, message: `${r.message} Dein bisheriger Lernstand ist unverändert.` });
    }
  }

  async function doRestore(id: string) {
    setBusy(true);
    const r = await store.restoreFromSnapshot(id);
    setBusy(false);
    setRestoreId(null);
    setRestoreOk(false);
    setResult(r.ok ? { ok: true, message: 'Die Sicherung wurde wiederhergestellt.' } : { ok: false, message: `${r.message} Dein aktueller Lernstand ist unverändert.` });
  }

  async function downloadSnapshot(id: string) {
    const json = await store.snapshotJson(id);
    if (json) downloadTextFile(`geres-browser-sicherung-${id}.json`, json);
    else setResult({ ok: false, message: 'Diese Sicherung konnte nicht gelesen werden.' });
  }

  return (
    <div className="panel">
      <section aria-labelledby="bk-intro">
        <h2 id="bk-intro">Datensicherung</h2>
        <p>
          Dein Lernstand liegt zunächst nur in diesem Browser auf diesem Gerät. Löschst du die Browserdaten oder wechselst das Gerät, ist er weg – die <strong>Exportdatei ist deine Sicherung</strong>.
          Es gibt kein Konto und keinen Server.
        </p>
        {storage.kind === 'memory' ? <p className="notice notice-warn">Dauerhafter Speicher ist gerade nicht verfügbar – ohne Export geht dein Lernstand beim Schließen verloren.</p> : null}
        <p className="note">
          Zurzeit gespeichert: {known.exercises.length} bearbeitete Aufgaben, {known.drafts.length} eigene Texte, {known.cards.length} Vokabelkarten
          {unmapped.total > 0 ? `, außerdem ${unmapped.total} nicht zuordenbare Einträge (bleiben erhalten)` : ''}.
          {device.lastExportAt ? ` Letzter Export: ${when(device.lastExportAt)}.` : ' Noch nie exportiert.'}
        </p>
      </section>

      <section aria-labelledby="bk-export">
        <h3 id="bk-export">Exportieren</h3>
        <p>Die Datei (JSON) enthält Aufgabenstand, eigene Texte, Wiederholungen und Einstellungen. Sie enthält keine Kursinhalte.</p>
        <button type="button" className="btn btn-primary" onClick={() => void doExport()}>Sicherung exportieren</button>
        <div role="status" aria-live="polite">{exportMsg ? <p className="note" data-testid="export-msg">{exportMsg}</p> : null}</div>
      </section>

      <section aria-labelledby="bk-import">
        <h3 id="bk-import">Importieren (Wiederherstellen aus Datei)</h3>
        <p>
          Der Import <strong>ersetzt</strong> deinen lokalen Lernstand vollständig durch den Inhalt der Datei – es gibt keine automatische Zusammenführung. Vorher wird alles geprüft; eine beschädigte oder nicht unterstützte Datei wird
          abgewiesen, ohne etwas zu verändern.
        </p>
        <label htmlFor="import-file" className="field-label">Sicherungsdatei wählen (.json)</label>
        <input id="import-file" ref={fileRef} type="file" accept="application/json,.json" className="file-input" onChange={(e) => void onFile(e.target.files?.[0])} />

        <div role="status" aria-live="polite">
          {importError ? (
            <div className="feedback feedback-bad" data-testid="import-error">
              <p className="feedback-head">Die Datei wurde abgewiesen.</p>
              <p>{importError.message}</p>
              {importError.details.length > 0 ? (
                <ul>{importError.details.map((d) => <li key={d}>{d}</li>)}</ul>
              ) : null}
            </div>
          ) : null}
        </div>

        {plan ? (
          <div className="card" data-testid="import-plan">
            <h4>Das würde importiert: «{fileName}»</h4>
            <PreviewList preview={plan.preview} />
            <h4>Das wird ersetzt</h4>
            <p>
              Dein jetziger lokaler Lernstand: {known.exercises.length} Aufgaben, {known.drafts.length} eigene Texte, {known.cards.length} Karten, {data.reviewSessions.length} Sitzungen. Davon wird zuerst automatisch eine wiederherstellbare Sicherung im Browser angelegt.
              Willst du zusätzlich eine Datei, exportiere vorher:
            </p>
            <button type="button" className="btn btn-quiet" onClick={() => void doExport()}>Aktuellen Stand zusätzlich als Datei sichern</button>
            <label className="check confirm">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
              <span>Ich habe verstanden, dass mein aktueller lokaler Lernstand durch den Inhalt dieser Datei ersetzt wird.</span>
            </label>
            <div className="actions">
              <button type="button" className="btn btn-danger" disabled={!confirmed || busy} onClick={() => void doImport()}>Jetzt ersetzen</button>
              <button type="button" className="btn btn-quiet" onClick={() => { setPlan(null); setConfirmed(false); if (fileRef.current) fileRef.current.value = ''; }}>Abbrechen</button>
            </div>
          </div>
        ) : null}

        <div role="status" aria-live="polite">
          {result ? <p className={`feedback feedback-${result.ok ? 'ok' : 'bad'}`} data-testid="import-result">{result.message}</p> : null}
        </div>
      </section>

      <section aria-labelledby="bk-snap">
        <h3 id="bk-snap">Sicherungen im Browser</h3>
        <p className="note">
          Vor jedem Import und jeder Wiederherstellung wird der bisherige Stand hier abgelegt (die letzten drei). Diese Kopien liegen im selben Browser-Speicher: Sie ersetzen den Export nicht.
        </p>
        {snapshots.length === 0 ? <p>Noch keine Sicherungen.</p> : (
          <ul className="snapshots">
            {snapshots.map((s) => (
              <li key={s.id} className="card">
                <p>
                  <strong>{when(s.createdAt)}</strong> · {s.reason === 'vor-import' ? 'vor einem Import' : s.reason === 'vor-wiederherstellung' ? 'vor einer Wiederherstellung' : s.reason} · {(s.bytes / 1024).toFixed(1)} KB
                </p>
                <div className="actions">
                  <button type="button" className="btn btn-quiet" onClick={() => void downloadSnapshot(s.id)}>Als Datei herunterladen</button>
                  <button type="button" className="btn" onClick={() => { setRestoreId(s.id); setRestoreOk(false); }}>Wiederherstellen …</button>
                </div>
                {restoreId === s.id ? (
                  <div className="notice">
                    <label className="check confirm">
                      <input type="checkbox" checked={restoreOk} onChange={(e) => setRestoreOk(e.target.checked)} />
                      <span>Mein aktueller Lernstand wird durch diese Sicherung ersetzt (der jetzige Stand wird vorher ebenfalls gesichert).</span>
                    </label>
                    <button type="button" className="btn btn-danger" disabled={!restoreOk || busy} onClick={() => void doRestore(s.id)}>Jetzt wiederherstellen</button>{' '}
                    <button type="button" className="btn btn-quiet" onClick={() => setRestoreId(null)}>Abbrechen</button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
