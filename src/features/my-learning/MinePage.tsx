import { useMemo } from 'react';
import { exerciseStatus, summarizeProgress } from '../../domain/progress.ts';
import { remainingCount } from '../../domain/srs.ts';
import { countByPhase } from '../../domain/vocab-stats.ts';
import { startOfLocalDay, DAY } from '../../domain/time.ts';
import { countWords } from '../../domain/words.ts';
import { useAppState, useCourse } from '../../app/StoreContext.tsx';
import { link, MINE_TABS, type MineTab } from '../../app/router.ts';
import { systemClock } from '../../platform/clock.ts';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { StatusChips } from '../../ui/StatusChips.tsx';
import { useExerciseMeta, useNow } from '../shared.ts';
import { ScrollRegion } from '../../ui/ScrollRegion.tsx';
import { BackupPanel } from './BackupPanel.tsx';
import { SettingsPanel } from './SettingsPanel.tsx';

const TAB_LABEL: Record<MineTab, string> = {
  ueberblick: 'Überblick',
  wiederholungen: 'Wiederholungen',
  'eigene-texte': 'Eigene Texte',
  sicherung: 'Datensicherung',
  einstellungen: 'Einstellungen',
};

function dayLabel(ts: number): string {
  return new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function dateTime(ts: number): string {
  return new Date(ts).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
}

function Overview() {
  const index = useCourse();
  const { known, unmapped } = useAppState();
  const now = useNow();
  const records = useMemo(() => new Map(known.exercises.map((e) => [e.exerciseId, e])), [known.exercises]);
  const allIds = index.course.exercises.map((e) => e.id);
  const metas = useExerciseMeta(allIds);
  const total = summarizeProgress(metas, records);
  const counts = countByPhase(known.cards, { now, tzOffsetMin: systemClock().tzOffsetMin });
  return (
    <div className="panel">
      <h2>Überblick</h2>
      <p className="notice" role="note">
        Diese Angaben zeigen, was du bearbeitet hast. Sie sind <strong>keine Einstufung deines Sprachniveaus</strong> und kein GER-Nachweis. „Selbst eingeschätzt“ ist deine eigene Einschätzung.
      </p>
      <p data-testid="overall-progress">
        Insgesamt: {total.worked} von {total.total} Aufgaben bearbeitet · {total.autoCorrect} automatisch richtig · {total.withHelp} mit Hilfe gelöst · {total.selfAssessed} selbst eingeschätzt
        {total.outdated ? ` · ${total.outdated} Aufgaben wurden überarbeitet` : ''}
      </p>
      <ScrollRegion label="Stand je Lektion">
        <table>
          <caption className="sr-only">Stand je Lektion</caption>
          <thead>
            <tr>
              <th scope="col">Lektion</th>
              <th scope="col">Bearbeitet</th>
              <th scope="col">Automatisch richtig</th>
              <th scope="col">Mit Hilfe gelöst</th>
              <th scope="col">Selbst eingeschätzt</th>
            </tr>
          </thead>
          <tbody>
            {index.course.lessons.map((l) => {
              const s = summarizeProgress(
                metas.filter((m) => l.exerciseIds.includes(m.id)),
                records,
              );
              return (
                <tr key={l.id}>
                  <th scope="row"><a href={link.lesson(l.id, 'aufgaben')}>Lektion {l.number}: {l.title}</a></th>
                  <td>{s.worked} / {s.total}</td>
                  <td>{s.autoCorrect}</td>
                  <td>{s.withHelp}</td>
                  <td>{s.selfAssessed}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollRegion>
      <p>
        Wortschatz: {new Set(known.cards.map((c) => c.vocabId)).size} Wörter in der Wiederholung · {counts.new} Karten neu, {counts.due} fällig.{' '}
        <a href={link.vocab()}>Zum Vokabeltrainer</a>
      </p>
      {unmapped.total > 0 ? (
        <p className="notice notice-warn" data-testid="unmapped-note">
          {unmapped.total} gespeicherte Einträge gehören zu Inhalten, die dieser Kurs nicht kennt (z. B. aus einer Sicherung einer neueren Version). Sie bleiben gespeichert und werden beim Export mitgenommen, zählen aber hier nicht mit.
        </p>
      ) : null}
    </div>
  );
}

function Reviews() {
  const { known } = useAppState();
  const now = useNow();
  const tz = systemClock().tzOffsetMin;
  const counts = countByPhase(known.cards, { now, tzOffsetMin: tz });
  const active = known.reviewSessions.find((s) => s.status === 'active');
  const sessions = [...known.reviewSessions].sort((a, b) => b.startedAt - a.startedAt);
  const today = startOfLocalDay(now, tz);
  const upcoming = Array.from({ length: 7 }, (_, i) => {
    const from = today + (i + 1) * DAY;
    return { day: from, n: known.cards.filter((c) => c.dueAt >= from && c.dueAt < from + DAY).length };
  });
  return (
    <div className="panel">
      <h2>Wiederholungen</h2>
      <p>
        <strong data-testid="mine-due">{counts.due}</strong> Karten sind jetzt fällig, <strong data-testid="mine-new">{counts.new}</strong> sind neu (noch nie geübt), {counts.today} wurden heute bearbeitet; {known.cards.length} Karten insgesamt in der Wiederholung.
      </p>
      {active ? (
        <div className="card">
          <p>Offene Wiederholung: „{active.label}“ – {active.answered} bewertet, noch {remainingCount(active)} Karten (gestartet {dateTime(active.startedAt)}).</p>
          <a className="btn btn-primary" href={link.review()}>Fortsetzen</a>
        </div>
      ) : (
        <p><a className="btn btn-primary" href={link.vocab()}>Wiederholung starten</a></p>
      )}
      <h3>Kommende Tage</h3>
      <ul className="plain">
        {upcoming.map((u) => (
          <li key={u.day}>{dayLabel(u.day)}: {u.n} Karten</li>
        ))}
      </ul>
      <h3>Verlauf</h3>
      {sessions.length === 0 ? <p>Noch keine Wiederholung gestartet.</p> : (
        <ul className="plain">
          {sessions.map((s) => (
            <li key={s.id}>
              {dateTime(s.startedAt)} · „{s.label}“ · {s.status === 'active' ? 'läuft' : s.status === 'finished' ? 'beendet' : 'abgebrochen'} · {s.answered} Bewertungen
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OwnTexts() {
  const index = useCourse();
  const { known, unmapped } = useAppState();
  const records = useMemo(() => new Map(known.exercises.map((e) => [e.exerciseId, e])), [known.exercises]);
  const metas = useExerciseMeta(index.course.exercises.map((e) => e.id));
  const drafts = [...known.drafts].sort((a, b) => b.updatedAt - a.updatedAt);
  const assessed = known.exercises.filter((e) => e.selfAssessed);
  return (
    <div className="panel">
      <h2>Eigene Texte</h2>
      <p>Deine gespeicherten Entwürfe aus den Schreibaufgaben. Sie liegen nur lokal in diesem Browser.</p>
      {drafts.length === 0 ? <p>Noch kein Entwurf gespeichert.</p> : (
        <ul className="card-list">
          {drafts.map((d) => {
            const ex = index.exerciseById.get(d.exerciseId);
            if (!ex) return null;
            const meta = metas.find((m) => m.id === ex.id);
            return (
              <li key={d.exerciseId} className="card" data-testid="own-text">
                <h3><a href={link.exercise(ex.lessonId, ex.id)}>{ex.title}</a></h3>
                <p className="note">Zuletzt gespeichert {dateTime(d.updatedAt)} · {countWords(d.text)} Wörter</p>
                <blockquote lang="es" className="draft-quote">{d.text || '(leer)'}</blockquote>
                {meta ? <StatusChips status={exerciseStatus(records.get(ex.id), meta)} /> : null}
              </li>
            );
          })}
        </ul>
      )}
      <h3>Selbsteinschätzungen</h3>
      {assessed.length === 0 ? <p>Noch keine Selbsteinschätzung gespeichert.</p> : (
        <ul className="plain">
          {assessed.map((r) => {
            const ex = index.exerciseById.get(r.exerciseId);
            if (!ex || !r.selfAssessed) return null;
            return (
              <li key={r.exerciseId}>
                <a href={link.exercise(ex.lessonId, ex.id)}>{ex.title}</a>: {r.selfAssessed.rating === 'sicher' ? 'gut gelungen' : r.selfAssessed.rating === 'teilweise' ? 'teilweise gelungen' : 'noch unsicher'} ({dayLabel(r.selfAssessed.at)})
              </li>
            );
          })}
        </ul>
      )}
      {unmapped.drafts.length > 0 ? <p className="note">{unmapped.drafts.length} weitere Entwürfe gehören zu Aufgaben, die dieser Kurs nicht kennt. Sie bleiben erhalten und werden mit exportiert.</p> : null}
    </div>
  );
}

export function MinePage({ tab }: { tab: MineTab }) {
  return (
    <>
      <PageHeader title="Mein Lernen" lead="Dein Stand, deine Texte, deine Wiederholungen – und die Sicherung." />
      <nav className="subnav" aria-label="Bereiche von Mein Lernen">
        <ul>
          {MINE_TABS.map((t) => (
            <li key={t}>
              <a href={link.mine(t)} aria-current={t === tab ? 'page' : undefined}>{TAB_LABEL[t]}</a>
            </li>
          ))}
        </ul>
      </nav>
      {tab === 'ueberblick' ? <Overview /> : null}
      {tab === 'wiederholungen' ? <Reviews /> : null}
      {tab === 'eigene-texte' ? <OwnTexts /> : null}
      {tab === 'sicherung' ? <BackupPanel /> : null}
      {tab === 'einstellungen' ? <SettingsPanel /> : null}
    </>
  );
}
