import { useEffect, useRef, useState, type FormEvent } from 'react';
import { checkAnswer, type CheckResult } from '../../domain/answers.ts';
import { parseCardId } from '../../domain/ids.ts';
import { currentCardId, gradeOptions } from '../../domain/srs.ts';
import type { Grade, ReviewSession } from '../../domain/learning-types.ts';
import { vocabAnswerSpec, vocabPrompt } from '../../domain/vocab-answers.ts';
import { interleaveCards, nextDueAt, summarizeSession } from '../../domain/vocab-stats.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { navigateTo } from '../../app/useRoute.ts';
import { Inline } from '../../ui/Inline.tsx';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { SpecialChars } from '../../ui/SpecialChars.tsx';
import { feedbackHeadline } from '../exercises/common.tsx';
import { useTime } from '../shared.ts';

const GRADE_LABEL: Record<Grade, string> = { again: 'Erneut', hard: 'Schwer', good: 'Gewusst' };
const GRADE_HELP: Record<Grade, string> = {
  again: 'kommt in dieser Sitzung wieder und in etwa 10 Minuten',
  hard: 'kommt bald wieder (mindestens am nächsten Tag)',
  good: 'kommt später wieder (Intervall wird länger)',
};

function CardStep({ cardId }: { cardId: string }) {
  const index = useCourse();
  const store = useStore();
  const parsed = parseCardId(cardId);
  const vocab = parsed ? index.vocabById.get(parsed.vocabId) : undefined;
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<(CheckResult & { skipped?: boolean }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!vocab) void store.skipUnknownCard();
  }, [vocab, store]);

  // Nach dem Prüfen: Rückmeldung sichtbar halten (auch über der Bildschirmtastatur) und die vorgeschlagene Bewertung
  // fokussieren – die Tastatur (Enter/Leertaste) führt so ohne Umweg weiter.
  const checked = result !== null;
  useEffect(() => {
    if (!checked) return;
    const form = formRef.current;
    if (!form) return;
    form.querySelector<HTMLElement>('[data-suggested="true"]')?.focus({ preventScroll: true });
    // Passen Rückmeldung und Bewertung nicht mehr ins Sichtfeld (kleines Smartphone, Tastatur), steht die Rückmeldung oben.
    const group = form.querySelector<HTMLElement>('.grade');
    const visible = (window.visualViewport?.height ?? window.innerHeight) - 64; // Platz für die untere Navigation
    if (group && group.getBoundingClientRect().bottom > visible) form.querySelector<HTMLElement>('[data-feedback]')?.scrollIntoView?.({ block: 'start' });
  }, [checked]);
  if (!parsed || !vocab) return <p className="note">Diese Karte gehört nicht mehr zum Kurs und wird übersprungen …</p>;

  const prompt = vocabPrompt(vocab, parsed.direction);
  const spec = vocabAnswerSpec(vocab, parsed.direction);
  const verdict = result ? (result.skipped ? 'skipped' : result.verdict) : null;
  const options = verdict ? gradeOptions(verdict) : null;

  function check(e: FormEvent) {
    e.preventDefault();
    if (result) return; // Enter im schreibgeschützten Feld darf die Bewertung nicht erneut auslösen
    const r = checkAnswer(answer, spec);
    if (r.verdict === 'empty') {
      setError('Bitte tippe zuerst eine Antwort – oder wähle „Weiß ich nicht“.');
      return;
    }
    setError(null);
    setResult(r);
  }

  async function grade(g: Grade) {
    if (!verdict) return;
    setBusy(true);
    const r = await store.answerReview(g, verdict);
    if (!r.ok) {
      setError(`Nicht gespeichert: ${r.message}`);
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={check} className="review-card card">
      <p className="note">{parsed.direction === 'de-es' ? 'Deutsch → Spanisch' : 'Spanisch → Deutsch'}</p>
      <p className="review-prompt" lang={prompt.showLang} data-testid="review-prompt">{prompt.show}</p>
      <label htmlFor="review-answer" className="field-label">
        Deine Antwort {prompt.answerLang === 'es' ? '(auf Spanisch)' : '(auf Deutsch)'}
      </label>
      <input
        id="review-answer"
        type="text"
        className="text-input"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        readOnly={result !== null}
        aria-readonly={result !== null}
        enterKeyHint={result ? 'done' : 'go'}
        lang={prompt.answerLang}
        {...(prompt.answerLang === 'es' ? { 'data-es-input': '' } : {})}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        autoFocus
      />
      {prompt.answerLang === 'es' && !result ? <SpecialChars compact /> : null}
      {!result ? (
        <div className="actions">
          <button type="submit" className="btn btn-primary">Prüfen</button>
          <button type="button" className="btn btn-quiet" onClick={() => { setError(null); setResult({ verdict: 'wrong', accepted: false, expected: prompt.reveal, skipped: true }); }}>
            Weiß ich nicht
          </button>
        </div>
      ) : null}
      <div role="status" aria-live="polite">
        {error ? <p className="feedback feedback-bad">{error}</p> : null}
        {result ? (
          <div data-feedback="" className={`feedback feedback-${result.skipped ? 'info' : feedbackHeadline({ verdict: result.verdict, accepted: result.accepted }).tone}`}>
            <p className="feedback-head">{result.skipped ? 'Kein Problem – hier ist die Lösung.' : feedbackHeadline({ verdict: result.verdict, accepted: result.accepted }).text}</p>
            {result.message ? <p><Inline text={result.message} /></p> : null}
            <p>
              <strong>Richtig:</strong> <span lang={prompt.answerLang} className={prompt.answerLang === 'es' ? 'es' : ''} data-testid="review-solution">{prompt.reveal}</span>
            </p>
            <p className="note">
              Beispiel: <span lang="es" className="es">{vocab.example.es}</span> – {vocab.example.de}
            </p>
          </div>
        ) : null}
      </div>
      {options ? (
        <div className="grade" role="group" aria-label="Wie gut wusstest du es?">
          <p className="field-label">Wie gut wusstest du es?</p>
          <div className="actions">
            {options.allowed.map((g) => (
              <button key={g} type="button" className={`btn ${g === options.suggested ? 'btn-primary' : ''}`} onClick={() => void grade(g)} disabled={busy} data-grade={g} data-suggested={g === options.suggested ? 'true' : undefined}>
                {GRADE_LABEL[g]} <span className="btn-sub">{GRADE_HELP[g]}</span>
              </button>
            ))}
          </div>
          {options.allowed.length === 1 ? <p className="note">Eine falsche Antwort kann nicht als „gewusst“ gewertet werden.</p> : null}
        </div>
      ) : null}
    </form>
  );
}

/** „heute, 14:30“ oder „am 12.12.2026“ – für die nächste Fälligkeit. */
function whenText(at: number, now: number): string {
  const d = new Date(at);
  const n = new Date(now);
  const sameDay = d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
  return sameDay
    ? `heute um ${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr`
    : `am ${d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
}

/** Ergebnis einer beendeten oder abgebrochenen Sitzung – je KARTE ausgewertet, mit Möglichkeit zum gezielten Nachüben. */
function SessionResult({ session }: { session: ReviewSession }) {
  const index = useCourse();
  const store = useStore();
  const { known, data } = useAppState();
  const t = useTime();
  const heading = useRef<HTMLHeadingElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const summary = summarizeSession(session, data.reviewLog);
  const unanswered = new Set(session.queue).size - summary.cards;
  const cardIds = new Set(session.queue);
  const next = nextDueAt(known.cards.filter((c) => cardIds.has(c.cardId)), t);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  const retry = summary.retryCardIds.flatMap((id) => {
    const parsed = parseCardId(id);
    const vocab = parsed ? index.vocabById.get(parsed.vocabId) : undefined;
    return parsed && vocab ? [{ id, parsed, vocab }] : [];
  });

  async function practiceAgain() {
    const r = await store.startReview({
      mode: 'selection',
      label: `Nachüben: ${session.label}`,
      cardIds: interleaveCards(retry.map((x) => x.id), `${t.now}`),
    });
    if (r.ok) navigateTo(link.review());
    else setMessage(r.message);
  }

  return (
    <section className="card" aria-labelledby="sum-h">
      <h2 id="sum-h" ref={heading} tabIndex={-1}>{session.status === 'finished' ? 'Wiederholung beendet' : 'Wiederholung abgebrochen'}</h2>
      <p>
        „{session.label}“ – {summary.cards} {summary.cards === 1 ? 'Karte' : 'Karten'} bewertet ({session.answered} Bewertungen gespeichert).
      </p>
      <p data-testid="review-summary">
        Gewusst: {summary.solid} · Schwer: {summary.hard} · Erneut: {summary.missed}
      </p>
      {unanswered > 0 ? <p className="note">{unanswered} {unanswered === 1 ? 'Karte blieb' : 'Karten blieben'} ohne Bewertung und {unanswered === 1 ? 'ist' : 'sind'} unverändert.</p> : null}
      {retry.length > 0 ? (
        <>
          <h3>Zum Nachüben</h3>
          <ul className="retry-list" data-testid="retry-list">
            {retry.map(({ id, parsed, vocab }) => {
              const p = vocabPrompt(vocab, parsed.direction);
              return (
                <li key={id}>
                  <span lang={p.showLang}>{p.show}</span> → <strong lang={p.answerLang}>{p.reveal}</strong>{' '}
                  <span className="note">({summary.lastGrade.get(id) === 'again' ? 'nicht gewusst' : 'schwer'})</span>
                </li>
              );
            })}
          </ul>
          <p>
            <button type="button" className="btn btn-primary" onClick={() => void practiceAgain()}>Fehler nochmal üben ({retry.length})</button>
          </p>
        </>
      ) : summary.cards > 0 ? (
        <p>Keine Karte war schwierig – alle wurden gewusst.</p>
      ) : null}
      {message ? <p className="note" role="status">{message}</p> : null}
      <p className="note">
        Bewertete Karten behalten ihren Stand und kommen zu ihrem Fälligkeitsdatum wieder
        {next !== null ? ` – die nächste dieser Karten ${whenText(next, t.now)}` : ''}.
      </p>
    </section>
  );
}

export function ReviewPage() {
  const { known } = useAppState();
  const active = known.reviewSessions.find((s) => s.status === 'active');
  const last = [...known.reviewSessions].sort((a, b) => b.startedAt - a.startedAt)[0];

  if (!active) {
    return (
      <>
        <PageHeader title="Wiederholung" />
        {last && last.status !== 'active' ? <SessionResult session={last} /> : <p>Es läuft keine Wiederholung.</p>}
        <p>
          <a className="btn btn-primary" href={link.vocab()}>Zu den Vokabeln</a>{' '}
          <a className="btn btn-quiet" href={link.mine('wiederholungen')}>Verlauf ansehen</a>
        </p>
      </>
    );
  }
  // `key`: Rückfragen („wirklich beenden?“) gehören zu genau einer Sitzung und gelten nicht für die nächste.
  return <ActiveReview key={active.id} active={active} />;
}

function ActiveReview({ active }: { active: ReviewSession }) {
  const store = useStore();
  const [confirmEnd, setConfirmEnd] = useState(false);
  const cardId = currentCardId(active);
  return (
    <>
      <PageHeader title="Wiederholung" lead={`„${active.label}“`} />
      <p className="progress-line" data-testid="review-progress">
        Karte {Math.min(active.index + 1, active.queue.length)} von {active.queue.length} · {active.answered} bewertet
      </p>
      {cardId ? <CardStep key={`${active.id}-${active.index}`} cardId={cardId} /> : null}
      <div className="actions">
        {!confirmEnd ? (
          <button type="button" className="btn btn-quiet" onClick={() => setConfirmEnd(true)}>Wiederholung beenden</button>
        ) : (
          <div className="notice" role="alertdialog" aria-label="Wiederholung beenden?">
            <p>Wiederholung wirklich beenden? Bereits bewertete Karten bleiben gespeichert.</p>
            <button type="button" className="btn btn-primary" onClick={() => void store.abortReview()}>Ja, beenden</button>{' '}
            <button type="button" className="btn btn-quiet" onClick={() => setConfirmEnd(false)}>Weitermachen</button>
          </div>
        )}
      </div>
    </>
  );
}
