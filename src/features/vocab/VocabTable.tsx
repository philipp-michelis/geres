import type { CardState } from '../../domain/learning-types.ts';
import type { TimeContext } from '../../domain/time.ts';
import { cardPhase, type CardPhase } from '../../domain/vocab-stats.ts';
import type { VocabEntry } from '../../domain/content-types.ts';
import { useCourse } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { Inline } from '../../ui/Inline.tsx';

const POS_LABEL: Record<string, string> = {
  nomen: 'Nomen', verb: 'Verb', adjektiv: 'Adjektiv', adverb: 'Adverb', praeposition: 'Präposition', pronomen: 'Pronomen',
  artikel: 'Artikel', konjunktion: 'Konjunktion', zahl: 'Zahl', fragewort: 'Fragewort', wendung: 'Wendung',
};
export const posLabel = (pos: string): string => POS_LABEL[pos] ?? pos;

const PHASE_TEXT: Record<CardPhase, string> = { new: 'neu', due: 'fällig', today: 'heute bearbeitet', later: 'später dran' };
const DIRECTION_SHORT: Record<string, string> = { 'de-es': 'Deutsch → Spanisch', 'es-de': 'Spanisch → Deutsch' };

/** Karten einer Vokabel (0, 1 oder 2 Richtungen) als verständlicher Stand – je Richtung, wenn er sich unterscheidet. */
export function learningStatus(cards: readonly CardState[], t: TimeContext): string {
  if (cards.length === 0) return 'Nicht in Wiederholung';
  const phases = cards.map((c) => ({ direction: c.direction, phase: cardPhase(c, t) }));
  const first = phases[0];
  if (first && phases.every((p) => p.phase === first.phase)) {
    return phases.length > 1 ? `Beide Richtungen: ${PHASE_TEXT[first.phase]}` : `${DIRECTION_SHORT[first.direction]}: ${PHASE_TEXT[first.phase]}`;
  }
  return phases.map((p) => `${DIRECTION_SHORT[p.direction]}: ${PHASE_TEXT[p.phase]}`).join(' · ');
}

export function VocabTable({
  entries,
  cardsByVocab,
  time,
  selectable = false,
  selected,
  onToggle,
  caption,
}: {
  entries: readonly VocabEntry[];
  cardsByVocab: ReadonlyMap<string, CardState[]>;
  time: TimeContext;
  selectable?: boolean;
  selected?: ReadonlySet<string>;
  onToggle?: (id: string) => void;
  caption: string;
}) {
  const index = useCourse();
  return (
    <div className="table-wrap">
      <table className="vocab-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {selectable ? <th scope="col">Wahl</th> : null}
            <th scope="col">Spanisch</th>
            <th scope="col">Deutsch</th>
            <th scope="col" className="col-hide-small">Wortart</th>
            <th scope="col" className="col-hide-small">Lektion</th>
            <th scope="col">Wiederholung</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((v) => {
            const lesson = index.lessonById.get(v.lessonId);
            return (
              <tr key={v.id} data-vocab-id={v.id}>
                {selectable ? (
                  <td>
                    <label className="tap-check">
                      <input
                        type="checkbox"
                        checked={selected?.has(v.id) ?? false}
                        onChange={() => onToggle?.(v.id)}
                        aria-label={`${v.es} auswählen`}
                      />
                    </label>
                  </td>
                ) : null}
                <th scope="row" lang="es" className="es">
                  <details className="vocab-details">
                    <summary>{v.es}</summary>
                    <p className="vocab-example">
                      <span lang="es" className="es">{v.example.es}</span>
                      <br />
                      <span className="note">{v.example.de}</span>
                    </p>
                    <p className="note" lang="de">
                      <Inline text={v.context} />
                    </p>
                    {v.gender && v.pos === 'nomen' ? <p className="note">Genus: {v.gender === 'mf' ? 'männlich und weiblich (gleiche Form)' : v.gender === 'm' ? 'männlich' : 'weiblich'}{v.plural ? ` · Plural: ${v.plural}` : ''}</p> : null}
                  </details>
                </th>
                <td lang="de">{v.de}</td>
                <td className="col-hide-small">{posLabel(v.pos)}</td>
                <td className="col-hide-small">
                  {lesson ? <a href={link.lesson(lesson.id, 'woerter')}>Lektion {lesson.number}</a> : '–'}
                </td>
                <td>{learningStatus(cardsByVocab.get(v.id) ?? [], time)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
