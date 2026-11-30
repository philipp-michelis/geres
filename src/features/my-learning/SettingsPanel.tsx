import { useEffect, useState } from 'react';
import { findLocalSpanishVoice, isSpeechSupported } from '../../platform/tts.ts';
import { getStorageStatus, requestPersistence, type StorageStatus } from '../../platform/persist.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { APP_VERSION, BUILD_MARK } from '../../app/version.ts';
import { EditorialNote } from '../../ui/EditorialNote.tsx';

function mb(n?: number): string {
  return n === undefined ? '?' : `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function SettingsPanel() {
  const store = useStore();
  const index = useCourse();
  const { data, storage, offline, device } = useAppState();
  const [status, setStatus] = useState<StorageStatus | null>(null);
  const [persistMsg, setPersistMsg] = useState<string | null>(null);
  const [voice, setVoice] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    void getStorageStatus().then((s) => alive && setStatus(s));
    void findLocalSpanishVoice().then((v) => alive && setVoice(v ? `${v.name} (${v.lang})` : null));
    return () => {
      alive = false;
    };
  }, []);

  async function askPersist() {
    const ok = await requestPersistence();
    setStatus(await getStorageStatus());
    setPersistMsg(ok ? 'Der Browser hat dauerhaften Speicher zugesagt.' : 'Der Browser hat dauerhaften Speicher nicht zugesagt. Das ist normal; der Export bleibt deine Sicherung.');
  }

  const s = data.settings;
  return (
    <div className="panel">
      <section aria-labelledby="st-store">
        <h2 id="st-store">Speicher</h2>
        <p className="notice" role="note">
          Dein Lernstand ist <strong>an diesen Browser und dieses Gerät gebunden</strong>. Das Löschen der Browserdaten (oder ein privates Fenster) kann ihn entfernen. Die <strong>Exportdatei ist die Sicherung</strong> –
          siehe <a href="#/mein-lernen/sicherung">Datensicherung</a>.
        </p>
        <ul className="plain">
          <li>Art des Speichers: {storage.kind === 'indexeddb' ? 'IndexedDB im Browser (lokal)' : 'nur Arbeitsspeicher – geht beim Schließen verloren'}</li>
          {storage.degradedReason ? <li className="notice notice-warn">{storage.degradedReason}</li> : null}
          {status?.supported ? (
            <li>
              Dauerhafter Speicher: {status.persisted === null ? 'unbekannt' : status.persisted ? 'zugesagt' : 'nicht zugesagt'}
              {status.usage !== undefined ? ` · belegt ${mb(status.usage)} von ${mb(status.quota)}` : ''}
            </li>
          ) : null}
        </ul>
        {status?.supported && status.persisted !== true ? (
          <button type="button" className="btn btn-quiet" onClick={() => void askPersist()}>Dauerhaften Speicher beim Browser anfragen</button>
        ) : null}
        <div role="status" aria-live="polite">{persistMsg ? <p className="note">{persistMsg}</p> : null}</div>
      </section>

      <section aria-labelledby="st-off">
        <h2 id="st-off">Offline und Updates</h2>
        {offline.ready ? (
          <p className="feedback feedback-ok" data-testid="offline-status">
            Offline bereit: App und alle Lektionen sind auf diesem Gerät gespeichert{device.offlineReady ? ` (bestätigt am ${new Date(device.offlineReady.at).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}, Version ${device.offlineReady.version})` : ''}.
          </p>
        ) : offline.supported ? (
          <p className="notice" data-testid="offline-status">Offline-Bereitschaft noch nicht bestätigt. Sie wird angezeigt, sobald die App vollständig geladen und gespeichert ist.</p>
        ) : (
          <p className="notice" data-testid="offline-status">Offline-Betrieb ist in dieser Umgebung nicht aktiv (kein Service Worker, z. B. Entwicklungsmodus oder Browser-Einschränkung).</p>
        )}
        {offline.error ? <p className="note">Hinweis: {offline.error}</p> : null}
        <p className="note">Neue Versionen werden erst nach deiner Bestätigung aktiviert – eine laufende Texteingabe geht dabei nicht verloren.</p>
      </section>

      <section aria-labelledby="st-pref">
        <h2 id="st-pref">Einstellungen</h2>
        <label className="check">
          <input type="checkbox" checked={s.showTranslation} onChange={(e) => void store.updateSettings({ showTranslation: e.target.checked })} />
          <span>Deutsche Übersetzung in Texten standardmäßig einblenden</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={s.speechEnabled} onChange={(e) => void store.updateSettings({ speechEnabled: e.target.checked })} />
          <span>Vorlesehilfe anbieten (wenn der Browser eine lokale spanische Stimme hat)</span>
        </label>
        <p className="note">
          {!isSpeechSupported()
            ? 'Dieser Browser bietet keine Sprachausgabe; der Lernablauf funktioniert ohne.'
            : voice === undefined
              ? 'Suche nach einer lokalen spanischen Stimme …'
              : voice
                ? `Gefundene lokale Stimme: ${voice}. Das Vorlesen ist synthetisch und ersetzt kein Hörtraining; es wird kein entfernter Sprachdienst benutzt.`
                : 'Keine lokale spanische Stimme gefunden – die Vorlesehilfe bleibt ausgeblendet. Entfernte Sprachdienste werden nicht als Ersatz verwendet.'}
        </p>
        <label htmlFor="session-size" className="field-label">Karten pro Wiederholung</label>
        <select id="session-size" className="select" value={s.sessionSize} onChange={(e) => void store.updateSettings({ sessionSize: Number(e.target.value) })}>
          {[5, 10, 15, 20, 30, 50].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </section>

      <section aria-labelledby="st-about">
        <h2 id="st-about">Über geres</h2>
        <ul className="plain">
          <li data-testid="version-info">App-Version {APP_VERSION} · Kursinhalt {index.course.contentVersion}{BUILD_MARK ? ` · Build ${BUILD_MARK}` : ''}</li>
          <li>Kein Konto, kein Tracking, keine externen Dienste im Lernkern. Alles bleibt auf deinem Gerät, solange du nichts exportierst.</li>
          <li>Der Kurs ist ein <strong>A1-Einstiegsmodul mit vier Lektionen</strong> – kein vollständiger A1-Kurs und kein Sprachzertifikat.</li>
          <li>Europäisches Spanisch ist der redaktionelle Ausgangspunkt; andere Standardvarianten gelten nicht als falsch.</li>
          <li>Die Lizenz der Inhalte und des Codes ist noch nicht festgelegt (Entscheidung vor der öffentlichen Veröffentlichung).</li>
        </ul>
        <h3>Redaktioneller Stand der Lektionen</h3>
        {index.course.lessons.map((l) => (
          <div key={l.id}>
            <p><strong>Lektion {l.number}</strong></p>
            <EditorialNote review={l.review} rights={l.rights} />
          </div>
        ))}
      </section>
    </div>
  );
}
