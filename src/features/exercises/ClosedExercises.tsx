import { useMemo, useState, type FormEvent } from 'react';
import { checkAnswer, checkChoice, checkGaps, checkOrder } from '../../domain/answers.ts';
import type { ChoiceExercise, GapExercise, OrderExercise, ShortExercise } from '../../domain/content-types.ts';
import { SpecialChars } from '../../ui/SpecialChars.tsx';
import { Inline } from '../../ui/Inline.tsx';
import { useStore } from '../../app/StoreContext.tsx';
import { Actions, FeedbackBox, Hints, shouldExplain, useHelpState, type Feedback } from './common.tsx';

/**
 * Geschlossene Aufgaben: Auswahl, Lücken, Kurzantwort, Satzordnung. Die Prüfung ist rein
 * (`domain/answers.ts`); hier werden nur Eingabe, Rückmeldung und das Speichern des Versuchs verbunden.
 */

function useAttempt(exerciseId: string) {
  const store = useStore();
  const [saveError, setSaveError] = useState<string | null>(null);
  return {
    saveError,
    async record(input: { verdict: Feedback['verdict']; accepted: boolean; usedHelp: boolean; answer?: string }) {
      const r = await store.submitAttempt(exerciseId, input);
      setSaveError(r.ok ? null : r.message);
    },
    async reveal() {
      const r = await store.revealSolution(exerciseId);
      setSaveError(r.ok ? null : r.message);
    },
  };
}

// ------------------------------------------------------------------ Auswahl

export function ChoiceBody({ exercise }: { exercise: ChoiceExercise }) {
  const attempt = useAttempt(exercise.id);
  const help = useHelpState(exercise.hints);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  // Was wurde geprüft? Die Markierung gilt nur, solange die Auswahl unverändert ist.
  const [checked, setChecked] = useState<{ id: string; ok: boolean } | null>(null);
  const name = `choice-${exercise.id}`;

  async function check(e: FormEvent) {
    e.preventDefault();
    const r = checkChoice(exercise.options, selected);
    const fb: Feedback = { verdict: r.verdict, accepted: r.accepted, ...(r.feedback ? { message: r.feedback } : {}) };
    setFeedback(fb);
    setChecked(selected && r.verdict !== 'empty' ? { id: selected, ok: r.accepted } : null);
    if (r.verdict !== 'empty') await attempt.record({ verdict: r.verdict, accepted: r.accepted, usedHelp: help.usedHelp, answer: selected ?? '' });
  }

  return (
    <form onSubmit={check} className="exercise-form">
      {exercise.stem ? (
        <blockquote className="stem">
          <Inline text={exercise.stem} />
        </blockquote>
      ) : null}
      <fieldset className="options">
        <legend className="sr-only">Antwortmöglichkeiten</legend>
        {exercise.options.map((o) => {
          const mark = checked && checked.id === o.id && selected === o.id ? (checked.ok ? 'ok' : 'bad') : null;
          return (
            <label key={o.id} className={`option${showAnswer && o.correct ? ' option-correct' : ''}${mark ? ` option-${mark}` : ''}`}>
              <input type="radio" name={name} value={o.id} checked={selected === o.id} onChange={() => setSelected(o.id)} />
              <span>
                <Inline text={o.text} />
                {showAnswer && o.correct ? <span className="sr-only"> (richtige Antwort)</span> : null}
                {mark ? <span className="mark"><span aria-hidden="true">{mark === 'ok' ? ' ✓' : ' ✗'}</span><span className="sr-only">{mark === 'ok' ? ' (richtig)' : ' (noch nicht richtig)'}</span></span> : null}
              </span>
            </label>
          );
        })}
      </fieldset>
      <Hints hints={exercise.hints ?? []} shown={help.shown} onMore={help.more} />
      <Actions>
        <button type="submit" className="btn btn-primary">
          Prüfen
        </button>
        {!showAnswer ? (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={async () => {
              help.reveal();
              setShowAnswer(true);
              await attempt.reveal();
            }}
          >
            Lösung anzeigen
          </button>
        ) : null}
      </Actions>
      <FeedbackBox feedback={feedback} explanation={shouldExplain(feedback, showAnswer) ? exercise.explanation : null} saveError={attempt.saveError} />
    </form>
  );
}

// ------------------------------------------------------------------ Lücken

export function GapBody({ exercise }: { exercise: GapExercise }) {
  const attempt = useAttempt(exercise.id);
  const help = useHelpState(exercise.hints);
  const [values, setValues] = useState<string[]>(() => exercise.gaps.map(() => ''));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  // Ergebnis je Lücke samt dem geprüften Wert: Die Markierung gilt nur, solange die Eingabe unverändert ist.
  const [checkedGaps, setCheckedGaps] = useState<{ value: string; ok: boolean }[] | null>(null);
  // Segmente vorab berechnen (kein Zählen während des Renderns): Text oder Lücke mit fester Nummer.
  const segments = useMemo(() => {
    const isGap = (part: string) => /^\[\[\w+\]\]$/.test(part);
    const raw = exercise.template.split(/(\[\[\w+\]\])/g);
    return raw.map((part, i) =>
      isGap(part)
        ? { kind: 'gap' as const, idx: raw.slice(0, i).filter(isGap).length }
        : { kind: 'text' as const, text: part },
    );
  }, [exercise.template]);

  async function check(e: FormEvent) {
    e.preventDefault();
    const r = checkGaps(exercise.gaps, values);
    const lines = r.perGap.map((res, i) => ({ label: `Lücke ${i + 1}`, result: res }));
    setFeedback({ verdict: r.verdict, accepted: r.accepted, lines: r.verdict === 'correct' ? [] : lines });
    setCheckedGaps(r.verdict === 'empty' ? null : r.perGap.map((res, i) => ({ value: values[i] ?? '', ok: res.accepted })));
    if (r.verdict !== 'empty') await attempt.record({ verdict: r.verdict, accepted: r.accepted, usedHelp: help.usedHelp, answer: values.join('\u0001') });
  }

  return (
    <form onSubmit={check} className="exercise-form">
      <p className="gap-text es" lang="es">
        {segments.map((seg, i) => {
          if (seg.kind === 'text') return <span key={i}>{seg.text}</span>;
          const idx = seg.idx;
          const answer = exercise.gaps[idx]?.answer.accepted[0] ?? '';
          const c = checkedGaps?.[idx];
          const mark = c && c.value === (values[idx] ?? '') ? (c.ok ? 'ok' : 'bad') : null;
          return (
            <span key={i} className="gap-wrap">
              <input
                type="text"
                className={`gap-input${mark ? ` gap-${mark}` : ''}`}
                value={values[idx] ?? ''}
                onChange={(e) => setValues((v) => v.map((x, j) => (j === idx ? e.target.value : x)))}
                aria-label={`Lücke ${idx + 1} von ${exercise.gaps.length}`}
                aria-invalid={mark === 'bad' ? true : undefined}
                size={Math.max(6, answer.length + 2)}
                lang="es"
                data-es-input=""
                enterKeyHint={idx + 1 < exercise.gaps.length ? 'next' : 'go'}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
              />
              {mark ? <span className={`gap-mark gap-mark-${mark}`} aria-hidden="true">{mark === 'ok' ? '✓' : '✗'}</span> : null}
            </span>
          );
        })}
      </p>
      <SpecialChars compact />
      <Hints hints={exercise.hints ?? []} shown={help.shown} onMore={help.more} />
      <Actions>
        <button type="submit" className="btn btn-primary">
          Prüfen
        </button>
        {!showAnswer ? (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={async () => {
              help.reveal();
              setShowAnswer(true);
              await attempt.reveal();
            }}
          >
            Lösung anzeigen
          </button>
        ) : null}
      </Actions>
      {showAnswer ? (
        <p className="solution">
          <strong>Lösung:</strong> {exercise.gaps.map((g, i) => <span key={g.id} lang="es" className="es">{i > 0 ? ' · ' : ''}{g.answer.accepted[0]}</span>)}
        </p>
      ) : null}
      <FeedbackBox feedback={feedback} explanation={shouldExplain(feedback, showAnswer) ? exercise.explanation : null} saveError={attempt.saveError} />
    </form>
  );
}

// ------------------------------------------------------------------ Kurzantwort

export function ShortBody({ exercise }: { exercise: ShortExercise }) {
  const attempt = useAttempt(exercise.id);
  const help = useHelpState(exercise.hints);
  const [value, setValue] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const es = exercise.answerLang === 'es';
  const inputId = `short-${exercise.id}`;

  async function check(e: FormEvent) {
    e.preventDefault();
    const r = checkAnswer(value, exercise.answer);
    setFeedback({ verdict: r.verdict, accepted: r.accepted, ...(r.message ? { message: r.message } : {}) });
    if (r.verdict !== 'empty') await attempt.record({ verdict: r.verdict, accepted: r.accepted, usedHelp: help.usedHelp, answer: value });
  }

  return (
    <form onSubmit={check} className="exercise-form">
      <label htmlFor={inputId} className="field-label">
        Deine Antwort {es ? <span className="note-inline">(auf Spanisch)</span> : <span className="note-inline">(auf Deutsch)</span>}
      </label>
      <input
        id={inputId}
        type="text"
        className="text-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        lang={es ? 'es' : 'de'}
        {...(es ? { 'data-es-input': '' } : {})}
        placeholder={exercise.placeholder}
        enterKeyHint="go"
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
      />
      {es ? <SpecialChars compact /> : null}
      <Hints hints={exercise.hints ?? []} shown={help.shown} onMore={help.more} />
      <Actions>
        <button type="submit" className="btn btn-primary">
          Prüfen
        </button>
        {!showAnswer ? (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={async () => {
              help.reveal();
              setShowAnswer(true);
              await attempt.reveal();
            }}
          >
            Lösung anzeigen
          </button>
        ) : null}
      </Actions>
      {showAnswer ? (
        <p className="solution">
          <strong>Musterlösung:</strong> <span lang={es ? 'es' : 'de'} className={es ? 'es' : ''}>{exercise.answer.accepted[0]}</span>
          {(exercise.answer.variants ?? []).length > 0 ? (
            <span className="note-inline">
              {' '}
              Weitere richtige Varianten:{' '}
              {(exercise.answer.variants ?? []).map((v, i) => (
                <span key={v.text} lang={es ? 'es' : 'de'} className={es ? 'es' : ''}>
                  {i > 0 ? '; ' : ''}
                  {v.text}
                </span>
              ))}
            </span>
          ) : null}
        </p>
      ) : null}
      <FeedbackBox feedback={feedback} explanation={shouldExplain(feedback, showAnswer) ? exercise.explanation : null} saveError={attempt.saveError} />
    </form>
  );
}

// ------------------------------------------------------------------ Satzordnung

export function OrderBody({ exercise }: { exercise: OrderExercise }) {
  const attempt = useAttempt(exercise.id);
  const help = useHelpState(exercise.hints);
  const [sequence, setSequence] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [positions, setPositions] = useState<boolean[] | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const available = exercise.tokens.filter((t) => !sequence.includes(t));

  function reset() {
    setSequence([]);
    setFeedback(null);
    setPositions(null);
  }

  async function check() {
    const r = checkOrder(sequence, exercise.solutions);
    setPositions(r.verdict === 'empty' ? null : r.positions);
    setFeedback({
      verdict: r.verdict === 'correct' ? 'correct' : r.verdict === 'empty' ? 'empty' : 'wrong',
      accepted: r.accepted,
      ...(r.verdict === 'wrong' ? { message: 'Die markierten Wörter stehen noch nicht an der richtigen Stelle.' } : {}),
    });
    if (r.verdict !== 'empty') await attempt.record({ verdict: r.verdict === 'correct' ? 'correct' : 'wrong', accepted: r.accepted, usedHelp: help.usedHelp, answer: sequence.join(' ') });
  }

  return (
    <div className="exercise-form">
      <p className="field-label" id={`order-${exercise.id}-pool`}>
        Wörter – wähle sie in der richtigen Reihenfolge aus (Tippen, Klicken oder Tastatur):
      </p>
      <div className="tiles" role="group" aria-labelledby={`order-${exercise.id}-pool`} lang="es">
        {available.map((t) => (
          <button key={t} type="button" className="tile" onClick={() => { setSequence((s) => [...s, t]); setFeedback(null); setPositions(null); }}>
            {t}
          </button>
        ))}
        {available.length === 0 ? <span className="note">Alle Wörter sind gesetzt.</span> : null}
      </div>
      <p className="field-label" id={`order-${exercise.id}-seq`}>
        Dein Satz{sequence.length ? ` (${sequence.length} von ${exercise.tokens.length} Wörtern)` : ''}:
      </p>
      <ol className="tiles tiles-sequence" aria-labelledby={`order-${exercise.id}-seq`} lang="es">
        {sequence.length === 0 ? <li className="note">Noch kein Wort gewählt.</li> : null}
        {sequence.map((t, i) => (
          <li key={t}>
            <button
              type="button"
              className={`tile tile-chosen${positions ? (positions[i] ? ' tile-ok' : ' tile-bad') : ''}`}
              onClick={() => { setSequence((s) => s.filter((x) => x !== t)); setFeedback(null); setPositions(null); }}
              aria-label={`${i + 1}. ${t}${positions ? (positions[i] ? ', richtige Stelle' : ', falsche Stelle') : ''} – entfernen`}
            >
              {t}
              {positions ? <span aria-hidden="true">{positions[i] ? ' ✓' : ' ✗'}</span> : null}
            </button>
          </li>
        ))}
      </ol>
      <Hints hints={exercise.hints ?? []} shown={help.shown} onMore={help.more} />
      <Actions>
        <button type="button" className="btn btn-primary" onClick={() => void check()}>
          Prüfen
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => setSequence((s) => s.slice(0, -1))} disabled={sequence.length === 0}>
          Letztes Wort entfernen
        </button>
        <button type="button" className="btn btn-quiet" onClick={reset} disabled={sequence.length === 0}>
          Zurücksetzen
        </button>
        {!showAnswer ? (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={async () => {
              help.reveal();
              setShowAnswer(true);
              await attempt.reveal();
            }}
          >
            Lösung anzeigen
          </button>
        ) : null}
      </Actions>
      {showAnswer ? (
        <p className="solution">
          <strong>Lösung:</strong> <span lang="es" className="es">{exercise.solutions[0]?.join(' ')}</span>
        </p>
      ) : null}
      <FeedbackBox feedback={feedback} explanation={shouldExplain(feedback, showAnswer) ? exercise.explanation : null} saveError={attempt.saveError} />
    </div>
  );
}
