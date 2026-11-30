import { useEffect, useState, type FormEvent } from 'react';
import { checkAnswer, type CheckResult } from '../../domain/answers.ts';
import { parseCardId } from '../../domain/ids.ts';
import { currentCardId, gradeOptions } from '../../domain/srs.ts';
import type { Grade } from '../../domain/learning-types.ts';
import { vocabAnswerSpec, vocabPrompt } from '../../domain/vocab-answers.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { Inline } from '../../ui/Inline.tsx';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { SpecialChars } from '../../ui/SpecialChars.tsx';
import { feedbackHeadline } from '../exercises/common.tsx';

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

  useEffect(() => {
    if (!vocab) void store.skipUnknownCard();
  }, [vocab, store]);
  if (!parsed || !vocab) return <p className="note">Diese Karte gehört nicht mehr zum Kurs und wird übersprungen …</p>;

  const prompt = vocabPrompt(vocab, parsed.direction);
  const spec = vocabAnswerSpec(vocab, parsed.direction);
  const verdict = result ? (result.skipped ? 'skipped' : result.verdict) : null;
  const options = verdict ? gradeOptions(verdict) : null;

  function check(e: FormEvent) {
    e.preventDefault();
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
    <form onSubmit={check} className="review-card card">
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
        disabled={result !== null}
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
          <div className={`feedback feedback-${result.skipped ? 'info' : feedbackHeadline({ verdict: result.verdict, accepted: result.accepted }).tone}`}>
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
              <button key={g} type="button" className={`btn ${g === options.suggested ? 'btn-primary' : ''}`} onClick={() => void grade(g)} disabled={busy} data-grade={g}>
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

export function ReviewPage() {
  const store = useStore();
  const { known, data } = useAppState();
  const [confirmEnd, setConfirmEnd] = useState(false);
  const active = known.reviewSessions.find((s) => s.status === 'active');
  const last = [...known.reviewSessions].sort((a, b) => b.startedAt - a.startedAt)[0];

  if (!active) {
    const log = last ? data.reviewLog.filter((l) => l.sessionId === last.id) : [];
    const count = (g: Grade) => log.filter((l) => l.grade === g).length;
    return (
      <>
        <PageHeader title="Wiederholung" />
        {last && last.status !== 'active' ? (
          <section className="card" aria-labelledby="sum-h">
            <h2 id="sum-h">{last.status === 'finished' ? 'Wiederholung beendet' : 'Wiederholung abgebrochen'}</h2>
            <p>„{last.label}“ – {last.answered} Bewertungen gespeichert.</p>
            <p data-testid="review-summary">
              Gewusst: {count('good')} · Schwer: {count('hard')} · Erneut: {count('again')}
            </p>
            <p className="note">Bewertete Karten behalten ihren Stand und kommen zu ihrem Fälligkeitsdatum wieder.</p>
          </section>
        ) : (
          <p>Es läuft keine Wiederholung.</p>
        )}
        <p>
          <a className="btn btn-primary" href={link.vocab()}>Zu den Vokabeln</a>{' '}
          <a className="btn btn-quiet" href={link.mine('wiederholungen')}>Verlauf ansehen</a>
        </p>
      </>
    );
  }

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
