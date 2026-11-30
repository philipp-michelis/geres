import { useCallback, useEffect, useRef, useState } from 'react';
import type { SpeakExercise, WriteExercise } from '../../domain/content-types.ts';
import { countWords } from '../../domain/words.ts';
import { useAppState, useStore } from '../../app/StoreContext.tsx';
import { Inline } from '../../ui/Inline.tsx';
import { ListenButton } from '../../ui/ListenButton.tsx';
import { SpecialChars } from '../../ui/SpecialChars.tsx';
import { Actions } from './common.tsx';

/**
 * Freie Aufgaben: Schreiben und Sprechen. Es gibt BEWUSST keine automatische Note – weder nach
 * Länge noch nach Schlüsselwörtern. Es gibt einen gespeicherten Entwurf, eine Musterantwort, eine
 * Checkliste und eine Selbsteinschätzung, die als solche gespeichert und angezeigt wird.
 */

const RATINGS = [
  { value: 'unsicher', label: 'Noch unsicher' },
  { value: 'teilweise', label: 'Teilweise gelungen' },
  { value: 'sicher', label: 'Gut gelungen' },
] as const;

function timeLabel(ts: number): string {
  return new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

function dateLabel(ts: number): string {
  return new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function SelfAssessment({ exerciseId, checklist, requireFirst }: { exerciseId: string; checklist: string[]; requireFirst?: boolean }) {
  const store = useStore();
  const { known } = useAppState();
  const record = known.exercises.find((e) => e.exerciseId === exerciseId);
  const saved = record?.selfAssessed;
  const [checks, setChecks] = useState<boolean[]>(() => checklist.map((_, i) => saved?.checklist[i] ?? false));
  const [rating, setRating] = useState<'unsicher' | 'teilweise' | 'sicher' | ''>(saved?.rating ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const canSave = rating !== '' && (!requireFirst || checks[0] === true);

  async function save() {
    if (rating === '') return;
    setBusy(true);
    const r = await store.saveSelfAssessment(exerciseId, { rating, checklist: checks });
    setError(r.ok ? null : r.message);
    setBusy(false);
  }

  return (
    <section className="self-assessment" aria-labelledby={`sa-${exerciseId}`}>
      <h3 id={`sa-${exerciseId}`}>Meine Selbsteinschätzung</h3>
      <p className="note">
        Das ist deine eigene Einschätzung – kein Testergebnis und keine Sprachniveau-Stufe. Die App bewertet freie Aufgaben nicht automatisch.
      </p>
      <fieldset className="checklist">
        <legend>Checkliste</legend>
        {checklist.map((item, i) => (
          <label key={i} className="check">
            <input type="checkbox" checked={checks[i] ?? false} onChange={(e) => setChecks((c) => c.map((v, j) => (j === i ? e.target.checked : v)))} />
            <span>
              <Inline text={item} />
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="rating">
        <legend>Wie gut ist es dir gelungen?</legend>
        {RATINGS.map((r) => (
          <label key={r.value} className="check">
            <input type="radio" name={`rating-${exerciseId}`} value={r.value} checked={rating === r.value} onChange={() => setRating(r.value)} />
            <span>{r.label}</span>
          </label>
        ))}
      </fieldset>
      <Actions>
        <button type="button" className="btn btn-primary" onClick={() => void save()} disabled={!canSave || busy}>
          Selbsteinschätzung speichern
        </button>
        {requireFirst && checks[0] !== true ? <span className="note">Hake zuerst an, dass du laut gesprochen hast.</span> : null}
      </Actions>
      <div role="status" aria-live="polite">
        {error ? <p className="feedback feedback-bad">Nicht gespeichert: {error}</p> : null}
        {!error && saved ? (
          <p className="note">
            Gespeichert am {dateLabel(saved.at)} um {timeLabel(saved.at)} Uhr: {RATINGS.find((r) => r.value === saved.rating)?.label}.
          </p>
        ) : null}
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ Schreiben

export function WriteBody({ exercise }: { exercise: WriteExercise }) {
  const store = useStore();
  const { known, save } = useAppState();
  const stored = known.drafts.find((d) => d.exerciseId === exercise.id);
  const [text, setText] = useState(stored?.text ?? '');
  const textRef = useRef(text);
  const savedRef = useRef(stored?.text ?? '');
  const timer = useRef<number | undefined>(undefined);
  // Die Refs werden nach jedem Rendern aktualisiert (nicht währenddessen); flush() liest sie nur in Timern/Handlern.
  useEffect(() => {
    textRef.current = text;
    savedRef.current = stored?.text ?? '';
  });

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (textRef.current !== savedRef.current) await store.saveDraft(exercise.id, textRef.current);
  }, [store, exercise.id]);

  // Entwurf verzögert speichern; „gespeichert“ zeigt die Oberfläche erst, wenn der Store den Eintrag bestätigt.
  useEffect(() => {
    if (text === (stored?.text ?? '')) return undefined;
    timer.current = window.setTimeout(() => void flush(), 800);
    return () => window.clearTimeout(timer.current);
  }, [text, stored?.text, flush]);

  // Speicherabschluss: Bereichswechsel (Unmount), Seite verlassen, Tab verbergen, Update/Import.
  useEffect(() => store.registerFlush(flush), [store, flush]);
  useEffect(
    () => () => {
      void flush();
    },
    [flush],
  );
  useEffect(() => {
    const onHide = () => void flush();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') void flush();
    };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [flush]);

  const dirty = text !== (stored?.text ?? '');
  let status: string;
  let tone: 'ok' | 'pending' | 'bad' = 'ok';
  if (dirty && save.state === 'error') {
    status = `Speichern fehlgeschlagen: ${save.message ?? 'unbekannter Fehler'}. Dein Text steht noch hier – bitte sichere ihn über „Jetzt speichern“ oder kopiere ihn.`;
    tone = 'bad';
  } else if (dirty) {
    status = save.state === 'saving' ? 'Speichere …' : 'Änderungen noch nicht gespeichert …';
    tone = 'pending';
  } else if (stored) {
    status = `Gespeichert um ${timeLabel(stored.updatedAt)} Uhr (lokal in diesem Browser).`;
  } else {
    status = 'Noch nichts gespeichert.';
    tone = 'pending';
  }

  const textareaId = `write-${exercise.id}`;
  return (
    <div className="exercise-form">
      <section aria-labelledby={`brief-${exercise.id}`} className="brief">
        <h3 id={`brief-${exercise.id}`}>Aufgabenstellung</h3>
        <dl>
          <dt>Adressat</dt>
          <dd>{exercise.brief.addressee}</dd>
          <dt>Zweck</dt>
          <dd>{exercise.brief.purpose}</dd>
          <dt>Das gehört hinein</dt>
          <dd>
            <ul>
              {exercise.brief.info.map((i) => (
                <li key={i}>
                  <Inline text={i} />
                </li>
              ))}
            </ul>
          </dd>
        </dl>
      </section>

      <label htmlFor={textareaId} className="field-label">
        Dein Text auf Spanisch
      </label>
      <textarea
        id={textareaId}
        className="text-area"
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => void flush()}
        lang="es"
        data-es-input=""
        autoCapitalize="sentences"
        autoCorrect="off"
        spellCheck={false}
      />
      <SpecialChars />
      <div className="draft-status" role="status" aria-live="polite" data-tone={tone} data-testid="draft-status">
        {status}
      </div>
      <p className="note">
        {countWords(text)} Wörter – nur zur Orientierung, die Länge wird nicht bewertet.
      </p>
      <Actions>
        <button type="button" className="btn btn-quiet" onClick={() => void flush()} disabled={!dirty}>
          Jetzt speichern
        </button>
      </Actions>

      <details className="sample">
        <summary>Musterantwort anzeigen</summary>
        <p lang="es" className="es sample-text">
          {exercise.sample.es}
        </p>
        <p className="sample-de">
          <strong>Übersetzung:</strong> {exercise.sample.de}
        </p>
        <ListenButton text={exercise.sample.es} />
        <p className="note">Schreibe zuerst selbst und vergleiche dann. Es gibt viele richtige Texte; die Musterantwort ist nur ein Beispiel.</p>
      </details>

      <SelfAssessment exerciseId={exercise.id} checklist={exercise.checklist} />
      <p className="explanation">
        <Inline text={exercise.explanation} />
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ Sprechen

export function SpeakBody({ exercise }: { exercise: SpeakExercise }) {
  return (
    <div className="exercise-form">
      <section className="brief" aria-labelledby={`role-${exercise.id}`}>
        <h3 id={`role-${exercise.id}`}>Deine Rolle</h3>
        <p>{exercise.role}</p>
        <p>
          <strong>Stichpunkte:</strong>
        </p>
        <ul>
          {exercise.cues.map((c) => (
            <li key={c}>
              <Inline text={c} />
            </li>
          ))}
        </ul>
      </section>
      <p className="note">
        Selbstübung: Die App nimmt nichts auf, braucht kein Mikrofon und bewertet deine Aussprache nicht.
      </p>
      <details className="sample">
        <summary>Mustertext anzeigen</summary>
        <p lang="es" className="es sample-text">
          {exercise.sample.es}
        </p>
        <p className="sample-de">
          <strong>Übersetzung:</strong> {exercise.sample.de}
        </p>
        <ListenButton text={exercise.sample.es} label="Mustertext vorlesen" />
      </details>
      <SelfAssessment exerciseId={exercise.id} checklist={exercise.checklist} requireFirst />
      <p className="explanation">
        <Inline text={exercise.explanation} />
      </p>
    </div>
  );
}
