import { useState } from 'react';
import { DIRECTIONS, makeCardId, type Direction } from '../../domain/ids.ts';
import { dueCards, remainingCount } from '../../domain/srs.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { systemClock } from '../../platform/clock.ts';
import { useCardsByVocab, useNow } from '../shared.ts';
import { VocabTable, posLabel } from './VocabTable.tsx';

const DIRECTION_LABEL: Record<string, string> = { both: 'Beide Richtungen', 'de-es': 'Deutsch → Spanisch', 'es-de': 'Spanisch → Deutsch' };

export function VocabPage() {
  const index = useCourse();
  const store = useStore();
  const { known, data } = useAppState();
  const cardsByVocab = useCardsByVocab();
  const now = useNow();
  const [lesson, setLesson] = useState('all');
  const [pos, setPos] = useState('all');
  const [status, setStatus] = useState<'all' | 'learning' | 'new'>('all');
  const [query, setQuery] = useState('');
  const [direction, setDirection] = useState<'both' | Direction>('both');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState<string | null>(null);

  const entries = index.course.vocab.filter((v) => {
    if (lesson !== 'all' && v.lessonId !== lesson) return false;
    if (pos !== 'all' && v.pos !== pos) return false;
    const has = (cardsByVocab.get(v.id)?.length ?? 0) > 0;
    if (status === 'learning' && !has) return false;
    if (status === 'new' && has) return false;
    const q = query.trim().toLocaleLowerCase('es');
    if (q && !`${v.es} ${v.de} ${v.acceptDe.join(' ')}`.toLocaleLowerCase('es').includes(q)) return false;
    return true;
  });
  const classes = [...new Set(index.course.vocab.map((v) => v.pos))].sort();
  const due = dueCards(known.cards, { now, tzOffsetMin: systemClock().tzOffsetMin });
  const active = known.reviewSessions.find((s) => s.status === 'active');
  const learningCount = [...cardsByVocab.keys()].length;
  const dirs: Direction[] = direction === 'both' ? [...DIRECTIONS] : [direction];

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
    setMessage(r.ok ? ((r.added ?? 0) > 0 ? `${(r.added ?? 0) / 2} Wörter zur Wiederholung hinzugefügt (je beide Richtungen).` : 'Alle gewählten Wörter waren schon in der Wiederholung.') : `Nicht gespeichert: ${r.message}`);
  }

  async function practiceSelection() {
    const ids = [...selected];
    if (ids.length === 0) return;
    const added = await store.addToLearning(ids);
    if (!added.ok) {
      setMessage(`Nicht gespeichert: ${added.message}`);
      return;
    }
    const cardIds = ids.flatMap((id) => dirs.map((d) => makeCardId(id, d)));
    const r = await store.startReview({ mode: 'selection', label: `Auswahl (${ids.length} Wörter, ${DIRECTION_LABEL[direction]})`, cardIds });
    if (r.ok) window.location.hash = link.review();
    else setMessage(r.message);
  }

  async function practiceDue() {
    const pool = due.filter((c) => dirs.includes(c.direction)).slice(0, data.settings.sessionSize);
    const r = await store.startReview({ mode: 'due', label: `Fällige Wiederholung (${DIRECTION_LABEL[direction]})`, cardIds: pool.map((c) => c.cardId) });
    if (r.ok) window.location.hash = link.review();
    else setMessage(r.message);
  }

  return (
    <>
      <PageHeader title="Vokabeln" lead="Aktiver Abruf in beide Richtungen: Du tippst die Antwort selbst. Dieselben Wörter erscheinen in Lektionen und Texten." />
      <section className="card summary" aria-label="Überblick">
        <p>
          <strong>{index.course.vocab.length}</strong> Wörter im Kurs · <strong>{learningCount}</strong> in der Wiederholung · <strong data-testid="due-count">{due.length}</strong> Karten fällig
        </p>
        {active ? (
          <p>
            Eine Wiederholung läuft: „{active.label}“ – noch {remainingCount(active)} Karten.{' '}
            <a className="btn btn-primary" href={link.review()}>Fortsetzen</a>
          </p>
        ) : null}
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => void practiceDue()} disabled={due.length === 0}>
            Fällige Wiederholung starten ({Math.min(due.length, data.settings.sessionSize)} von {due.length})
          </button>
          <a className="btn btn-quiet" href={link.mine('wiederholungen')}>Wiederholungen ansehen</a>
        </div>
        {due.length === 0 ? <p className="note">Gerade ist nichts fällig. Füge Wörter hinzu oder übe eine Auswahl.</p> : null}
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
            <select id="f-status" className="select" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              <option value="all">Alle</option>
              <option value="learning">In der Wiederholung</option>
              <option value="new">Noch nicht in der Wiederholung</option>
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
            <input id="f-q" type="search" className="text-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Spanisch oder Deutsch" />
          </div>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-quiet" onClick={() => setSelected(new Set(entries.map((e) => e.id)))}>Alle sichtbaren auswählen ({entries.length})</button>
          <button type="button" className="btn btn-quiet" onClick={() => setSelected(new Set())} disabled={selected.size === 0}>Auswahl aufheben</button>
          <button type="button" className="btn" onClick={() => void addSelected()} disabled={selected.size === 0}>Auswahl zur Wiederholung hinzufügen ({selected.size})</button>
          <button type="button" className="btn btn-primary" onClick={() => void practiceSelection()} disabled={selected.size === 0}>Auswahl üben ({selected.size})</button>
        </div>
        <div role="status" aria-live="polite">{message ? <p className="note">{message}</p> : null}</div>
        <p className="note" role="status" aria-live="polite">{entries.length} Wörter angezeigt</p>
        <VocabTable entries={entries} cardsByVocab={cardsByVocab} now={now} selectable selected={selected} onToggle={toggle} caption="Wortschatz des Kurses" />
      </section>
    </>
  );
}
