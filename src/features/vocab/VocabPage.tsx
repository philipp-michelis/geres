import { useState } from 'react';
import { DIRECTIONS, makeCardId, type Direction } from '../../domain/ids.ts';
import { dueCards, remainingCount } from '../../domain/srs.ts';
import { cardPhase, countByPhase, difficultCards, filterCards, interleaveCards, searchVocab } from '../../domain/vocab-stats.ts';
import type { CardState } from '../../domain/learning-types.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { navigateTo } from '../../app/useRoute.ts';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { useCardsByVocab, useTime } from '../shared.ts';
import { VocabTable, posLabel } from './VocabTable.tsx';

const DIRECTION_LABEL: Record<string, string> = { both: 'Beide Richtungen', 'de-es': 'Deutsch → Spanisch', 'es-de': 'Spanisch → Deutsch' };

/** Stand eines Worts in der Wiederholung (Filter der Wörterliste). */
type StatusFilter = 'all' | 'none' | 'new' | 'due' | 'today' | 'later' | 'difficult';
const STATUS_LABEL: Record<StatusFilter, string> = {
  all: 'Alle',
  none: 'Nicht in Wiederholung',
  new: 'Neu (noch nie geübt)',
  due: 'Fällig',
  today: 'Heute bearbeitet',
  later: 'Später dran',
  difficult: 'Schwierig',
};

/** Vorgemerkte Übung, die eine laufende Sitzung ersetzen würde (Rückfrage statt stillem Abbruch). */
interface PendingStart {
  mode: 'due' | 'selection';
  label: string;
  cardIds: string[];
  /** Karten, die vor dem Start zur Wiederholung hinzugefügt werden müssen (Auswahl üben). */
  addVocabIds?: string[];
}

export function VocabPage() {
  const index = useCourse();
  const store = useStore();
  const { known, data } = useAppState();
  const cardsByVocab = useCardsByVocab();
  const t = useTime();
  const [lesson, setLesson] = useState('all');
  const [pos, setPos] = useState('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [direction, setDirection] = useState<'both' | Direction>('both');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingStart | null>(null);

  const dirs: Direction[] = direction === 'both' ? [...DIRECTIONS] : [direction];
  const directionFilter = direction === 'both' ? undefined : direction;

  // Umfang für Zähler, Fälligkeit und „Üben“: Lektion + Wortart + Richtung – derselbe Umfang wie die Liste darunter.
  const scopeEntries = index.course.vocab.filter((v) => (lesson === 'all' || v.lessonId === lesson) && (pos === 'all' || v.pos === pos));
  const scopeIds = new Set(scopeEntries.map((v) => v.id));
  const scopeCards = filterCards(known.cards, { direction: directionFilter, vocabIds: scopeIds });
  const counts = countByPhase(known.cards, t, { direction: directionFilter, vocabIds: scopeIds });
  const ready = counts.new + counts.due;
  const sessionSize = data.settings.sessionSize;

  // Schwierige Karten (aus Kartenstand und Protokoll) und Stand je Wort – nur Karten der gewählten Richtung.
  const difficult = difficultCards(scopeCards, data.reviewLog);
  const hardVocab = new Set(difficult.map((d) => d.card.vocabId));
  const wordState = (vocabId: string): Exclude<StatusFilter, 'all' | 'difficult'> => {
    const cards = (cardsByVocab.get(vocabId) ?? []).filter((c) => dirs.includes(c.direction));
    if (cards.length === 0) return 'none';
    const phases = cards.map((c) => cardPhase(c, t));
    // Die dringendste Phase der Karten des Worts: fällig vor neu vor heute vor später.
    for (const p of ['due', 'new', 'today', 'later'] as const) if (phases.includes(p)) return p;
    return 'later';
  };

  const searched = query.trim() ? searchVocab(scopeEntries, query) : scopeEntries;
  const entries = searched.filter((v) => {
    if (status === 'all') return true;
    if (status === 'difficult') return hardVocab.has(v.id);
    return wordState(v.id) === status;
  });

  const classes = [...new Set(index.course.vocab.map((v) => v.pos))].sort();
  const active = known.reviewSessions.find((s) => s.status === 'active');
  const learningCount = cardsByVocab.size;
  const scopeText = [
    lesson === 'all' ? 'alle Lektionen' : `Lektion ${index.lessonById.get(lesson)?.number ?? ''}`,
    pos === 'all' ? 'alle Wortarten' : posLabel(pos),
    direction === 'both' ? 'beide Richtungen' : DIRECTION_LABEL[direction],
  ].join(' · ');

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function addSelected() {
    const r = await store.addToLearning([...selected]);
    if (!r.ok) {
      setMessage(`Nicht gespeichert: ${r.message}`);
      return;
    }
    const words = Math.ceil((r.added ?? 0) / 2);
    setMessage((r.added ?? 0) > 0 ? `Gespeichert: ${r.added} Karten (${words} ${words === 1 ? 'Wort' : 'Wörter'}) zur Wiederholung hinzugefügt – jeweils beide Richtungen.` : 'Alle gewählten Wörter waren schon in der Wiederholung.');
  }

  /** Startet die Sitzung – bei laufender Sitzung erst nach Rückfrage. */
  async function begin(start: PendingStart) {
    setPending(null);
    if (start.addVocabIds && start.addVocabIds.length > 0) {
      const added = await store.addToLearning(start.addVocabIds);
      if (!added.ok) {
        setMessage(`Nicht gespeichert: ${added.message}`);
        return;
      }
    }
    const r = await store.startReview({ mode: start.mode, label: start.label, cardIds: interleaveCards(start.cardIds, `${t.now}`) });
    if (!r.ok) {
      setMessage(r.message);
      return;
    }
    if (r.omitted) setMessage(`Es sind ${r.omitted} Karten weniger als gewählt, weil eine Sitzung höchstens ${r.cards} Karten hat.`);
    navigateTo(link.review());
  }

  function request(start: PendingStart) {
    if (start.cardIds.length === 0) {
      setMessage('Es gibt keine Karten zum Üben.');
      return;
    }
    setMessage(null);
    if (active) setPending(start);
    else void begin(start);
  }

  function practiceSelection() {
    const ids = [...selected];
    if (ids.length === 0) return;
    request({
      mode: 'selection',
      label: `Auswahl (${ids.length} ${ids.length === 1 ? 'Wort' : 'Wörter'}, ${DIRECTION_LABEL[direction]})`,
      cardIds: ids.flatMap((id) => dirs.map((d) => makeCardId(id, d))),
      addVocabIds: ids,
    });
  }

  function practiceDue() {
    // Erst fällige (die am längsten überfälligen zuerst), danach neue Karten in Kursreihenfolge.
    const order = new Map(index.course.vocab.map((v, i) => [v.id, i]));
    const byCourse = (a: CardState, b: CardState) => (order.get(a.vocabId) ?? 0) - (order.get(b.vocabId) ?? 0) || a.direction.localeCompare(b.direction);
    const dueNow = dueCards(scopeCards, t);
    const overdue = dueNow.filter((c) => c.reps > 0).sort((a, b) => a.dueAt - b.dueAt);
    const fresh = dueNow.filter((c) => c.reps === 0).sort(byCourse);
    const pool = [...overdue, ...fresh].slice(0, sessionSize);
    request({ mode: 'due', label: `Fällige Wiederholung (${scopeText})`, cardIds: pool.map((c) => c.cardId) });
  }

  function practiceDifficult() {
    request({
      mode: 'selection',
      label: `Schwierige Karten (${scopeText})`,
      cardIds: difficult.slice(0, sessionSize).map((d) => d.card.cardId),
    });
  }

  return (
    <>
      <PageHeader title="Vokabeln" lead="Aktiver Abruf in beide Richtungen: Du tippst die Antwort selbst. Dieselben Wörter erscheinen in Lektionen und Texten." />
      <section className="card summary" aria-label="Überblick">
        <p>
          <strong>{index.course.vocab.length}</strong> Wörter im Kurs · <strong>{learningCount}</strong> in der Wiederholung
        </p>
        <p>
          <strong data-testid="due-count">{ready}</strong> Karten zum Üben bereit
          {ready > 0 ? (
            <>
              {' '}(<span data-testid="new-count">{counts.new}</span> neu · <span data-testid="overdue-count">{counts.due}</span> fällig)
            </>
          ) : null}
          {' '}· {counts.today} heute bearbeitet · {counts.later} später dran
        </p>
        <p className="note">Gezählt für: {scopeText}. Den Umfang änderst du unter „Wörter auswählen“.</p>
        {active ? (
          <p>
            Eine Wiederholung läuft: „{active.label}“ – noch {remainingCount(active)} Karten.{' '}
            <a className="btn btn-primary" href={link.review()}>Fortsetzen</a>
          </p>
        ) : null}
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={practiceDue} disabled={ready === 0}>
            Fällige Wiederholung starten ({Math.min(ready, sessionSize)} von {ready})
          </button>
          <button type="button" className="btn" onClick={practiceDifficult} disabled={difficult.length === 0}>
            Schwierige Karten üben ({difficult.length})
          </button>
          <a className="btn btn-quiet" href={link.mine('wiederholungen')}>Wiederholungen ansehen</a>
        </div>
        {pending ? (
          <div className="notice" role="alertdialog" aria-label="Laufende Wiederholung ersetzen?">
            <p>
              Es läuft schon eine Wiederholung („{active?.label}“). Wenn du jetzt „{pending.label}“ startest, wird sie beendet. Bereits bewertete Karten
              bleiben gespeichert.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => void begin(pending)}>Laufende beenden und neu starten</button>{' '}
            <button type="button" className="btn btn-quiet" onClick={() => setPending(null)}>Abbrechen</button>
          </div>
        ) : null}
        {ready === 0 && difficult.length === 0 ? (
          <p className="note">
            {counts.total === 0 ? 'Für diesen Umfang gibt es noch keine Karten. Wähle Wörter aus und füge sie zur Wiederholung hinzu.' : 'Gerade ist nichts fällig. Die nächsten Karten kommen zu ihrem Termin wieder.'}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="filter-h">
        <h2 id="filter-h">Wörter auswählen</h2>
        <div className="filters">
          <div>
            <label htmlFor="f-lesson" className="field-label">Lektion</label>
            <select id="f-lesson" className="select" value={lesson} onChange={(e) => setLesson(e.target.value)}>
              <option value="all">Alle Lektionen</option>
              {index.course.lessons.map((l) => <option key={l.id} value={l.id}>Lektion {l.number}: {l.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-pos" className="field-label">Wortart</label>
            <select id="f-pos" className="select" value={pos} onChange={(e) => setPos(e.target.value)}>
              <option value="all">Alle Wortarten</option>
              {classes.map((c) => <option key={c} value={c}>{posLabel(c)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-status" className="field-label">Stand</label>
            <select id="f-status" className="select" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)}>
              {(Object.keys(STATUS_LABEL) as StatusFilter[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-dir" className="field-label">Richtung beim Üben</label>
            <select id="f-dir" className="select" value={direction} onChange={(e) => setDirection(e.target.value as typeof direction)}>
              {Object.entries(DIRECTION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="filter-search">
            <label htmlFor="f-q" className="field-label">Suchen</label>
            <input id="f-q" type="search" className="text-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Spanisch oder Deutsch" aria-describedby="f-q-help" enterKeyHint="search" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
            <p className="note" id="f-q-help">Findet auch Formen wie „soy“ und Wörter ohne Akzent.</p>
          </div>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-quiet" onClick={() => setSelected(new Set(entries.map((e) => e.id)))}>Alle sichtbaren auswählen ({entries.length})</button>
          <button type="button" className="btn btn-quiet" onClick={() => setSelected(new Set())} disabled={selected.size === 0}>Auswahl aufheben</button>
          <button type="button" className="btn" onClick={() => void addSelected()} disabled={selected.size === 0}>Auswahl zur Wiederholung hinzufügen ({selected.size})</button>
          <button type="button" className="btn btn-primary" onClick={practiceSelection} disabled={selected.size === 0}>Auswahl üben ({selected.size})</button>
        </div>
        <div role="status" aria-live="polite">{message ? <p className="note">{message}</p> : null}</div>
        <p className="note" role="status" aria-live="polite">
          {entries.length} {entries.length === 1 ? 'Wort' : 'Wörter'} angezeigt{selected.size > 0 ? ` · ${selected.size} ausgewählt` : ''}
        </p>
        {entries.length === 0 ? <p className="note">Keine Treffer. Ändere Suche oder Filter – bei „Stand“ zählt die gewählte Richtung.</p> : null}
        <VocabTable entries={entries} cardsByVocab={cardsByVocab} time={t} selectable selected={selected} onToggle={toggle} caption="Wortschatz des Kurses" />
      </section>
    </>
  );
}
