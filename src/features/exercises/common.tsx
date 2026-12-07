import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CheckResult, Verdict } from '../../domain/answers.ts';
import { Inline } from '../../ui/Inline.tsx';

/** Rückmeldung nach „Prüfen“: getrennt nach richtig, Schreibfehler, unvollständig und falsch. */
export interface Feedback {
  verdict: Verdict;
  accepted: boolean;
  message?: string;
  /** Zusätzliche Zeilen (z. B. je Lücke). */
  lines?: { label: string; result: CheckResult }[];
}

export function feedbackHeadline(f: Feedback): { text: string; tone: 'ok' | 'warn' | 'bad' | 'info' } {
  switch (f.verdict) {
    case 'correct':
      return { text: 'Richtig.', tone: 'ok' };
    case 'variant':
      return { text: 'Richtig – auch diese Variante ist möglich.', tone: 'ok' };
    case 'spelling':
      return f.accepted
        ? { text: 'Richtig – mit einem Hinweis zur Schreibweise.', tone: 'ok' }
        : { text: 'Inhaltlich fast richtig – aber die Schreibweise stimmt noch nicht. Das zählt noch nicht als richtig.', tone: 'warn' };
    case 'incomplete':
      return { text: 'Fast richtig – es fehlt noch etwas.', tone: 'warn' };
    case 'empty':
      return { text: 'Bitte gib zuerst eine Antwort ein.', tone: 'info' };
    default:
      return { text: 'Noch nicht richtig.', tone: 'bad' };
  }
}

/**
 * Wohin es nach einer richtigen Antwort weitergeht (setzt die Aufgabenseite der Lektion; sonst `null`, z. B. im
 * Grammatikartikel). So steht „Nächste Aufgabe“ direkt an der Rückmeldung und nicht erst unter dem Seitenende.
 */
export const ExerciseNavContext = createContext<{ href: string; label: string } | null>(null);

/**
 * Die Erklärung erscheint erst nach einem echten Versuch oder nach „Lösung anzeigen“ – nie als Antwort auf einen
 * leeren „Prüfen“-Klick (sonst wäre sie ein Spoiler ohne Versuch).
 */
export function shouldExplain(feedback: Feedback | null, revealed: boolean): boolean {
  return revealed || (feedback !== null && feedback.verdict !== 'empty');
}

export function FeedbackBox({ feedback, explanation, saveError }: { feedback: Feedback | null; explanation?: string | null; saveError?: string | null }) {
  const next = useContext(ExerciseNavContext);
  const ref = useRef<HTMLDivElement>(null);
  // Neue Rückmeldung in den sichtbaren Bereich holen (auf dem Smartphone liegt sie sonst oft unter dem Bildschirmrand).
  useEffect(() => {
    if (feedback) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [feedback]);
  return (
    <div className="feedback-region" role="status" aria-live="polite" ref={ref}>
      {feedback ? (
        <div className={`feedback feedback-${feedbackHeadline(feedback).tone}`}>
          <p className="feedback-head">{feedbackHeadline(feedback).text}</p>
          {feedback.message ? (
            <p>
              <Inline text={feedback.message} />
            </p>
          ) : null}
          {feedback.lines?.map((l, i) => (
            <p key={i} className="feedback-line">
              <strong>{l.label}:</strong> {l.result.accepted ? 'richtig' : 'noch nicht richtig'}
              {l.result.message ? (
                <>
                  {' – '}
                  <Inline text={l.result.message} />
                </>
              ) : null}
            </p>
          ))}
          {explanation ? (
            <p className="explanation">
              <strong>Erklärung:</strong> <Inline text={explanation} />
            </p>
          ) : null}
          {saveError ? <p className="feedback-save-error">Dein Ergebnis konnte nicht gespeichert werden: {saveError}</p> : null}
          {feedback.accepted && next ? (
            <p className="feedback-next">
              <a className="btn btn-primary" href={next.href}>{next.label}</a>
            </p>
          ) : null}
        </div>
      ) : explanation ? (
        <div className="feedback feedback-info">
          <p className="explanation">
            <strong>Erklärung:</strong> <Inline text={explanation} />
          </p>
        </div>
      ) : null}
    </div>
  );
}

/** Tipps: stufenweise einblendbar; ihre Nutzung wird als Hilfe gespeichert. */
export function Hints({ hints, shown, onMore }: { hints: string[]; shown: number; onMore: () => void }) {
  if (hints.length === 0) return null;
  return (
    <div className="hints">
      {hints.slice(0, shown).map((h, i) => (
        <p key={i} className="hint">
          <strong>Tipp {i + 1}:</strong> <Inline text={h} />
        </p>
      ))}
      {shown < hints.length ? (
        <button type="button" className="btn btn-small btn-quiet" onClick={onMore}>
          Tipp anzeigen ({shown + 1}/{hints.length})
        </button>
      ) : null}
      {shown > 0 ? <p className="note">Tipps zählen als Hilfe: Ein richtiges Ergebnis erscheint dann als „mit Hilfe gelöst“.</p> : null}
    </div>
  );
}

export function useHelpState(hints: string[] | undefined) {
  const [shown, setShown] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const total = hints?.length ?? 0;
  return {
    shown,
    revealed,
    usedHelp: shown > 0 || revealed,
    more: () => setShown((s) => Math.min(total, s + 1)),
    reveal: () => setRevealed(true),
    reset: () => {
      setShown(0);
      setRevealed(false);
    },
  };
}

export function Actions({ children }: { children: ReactNode }) {
  return <div className="actions">{children}</div>;
}
