import type { CardState } from '../../domain/learning-types.ts';
import type { TimeContext } from '../../domain/time.ts';
import { cardPhase, type CardPhase } from '../../domain/vocab-stats.ts';
import type { VocabEntry } from '../../domain/content-types.ts';
import { useCourse } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { Inline } from '../../ui/Inline.tsx';
import { ScrollRegion } from '../../ui/ScrollRegion.tsx';

const POS_LABEL: Record<string, string> = {
  nomen: 'Nomen', verb: 'Verb', adjektiv: 'Adjektiv', adverb: 'Adverb', praeposition: 'Präposition', pronomen: 'Pronomen',
  artikel: 'Artikel', konjunktion: 'Konjunktion', zahl: 'Zahl', fragewort: 'Fragewort', wendung: 'Wendung',
};
export const posLabel = (pos: string): string => POS_LABEL[pos] ?? pos;

const PHASE_TEXT: Record<CardPhase, string> = { new: 'neu', due: 'fällig', today: 'heute bearbeitet', later: 'später dran' };
const DIRECTION_SHORT: Record<string, string> = { 'de-es': 'Deutsch → Spanisch', 'es-de': 'Spanisch → Deutsch' };

/** Stand einer Vokabel in der Wiederholung: Kurzwort für die Zelle, Einzelheiten je Richtung dahinter. */
export interface LearningStatus {
  headline: string;
  detail?: string;
}

/** Karten einer Vokabel (0, 1 oder 2 Richtungen) als verständlicher Stand – je Richtung, wenn er sich unterscheidet. */
export function learningStatus(cards: readonly CardState[], t: TimeContext): LearningStatus {
  if (cards.length === 0) return { headline: 'Nicht in Wiederholung' };
  const phases = cards.map((c) => ({ direction: c.direction, phase: cardPhase(c, t) }));
  const first = phases[0];
  if (first && phases.every((p) => p.phase === first.phase)) {
    const text = PHASE_TEXT[first.phase];
    return { headline: text.charAt(0).toUpperCase() + text.slice(1), detail: phases.length > 1 ? 'beide Richtungen' : DIRECTION_SHORT[first.direction] ?? '' };
  }
  return { headline: 'Gemischt', detail: phases.map((p) => `${DIRECTION_SHORT[p.direction]}: ${PHASE_TEXT[p.phase]}`).join(' · ') };
}

function StatusCell({ cards, time }: { cards: readonly CardState[]; time: TimeContext }) {
  const st = learningStatus(cards, time);
  return (
    <>
      <span className="status-head">{st.headline}</span>
      {st.detail ? <span className="note status-detail">{st.detail}</span> : null}
    </>
  );
}

/** Auf schmalen Bildschirmen steht der Stand unter dem deutschen Wort (die Spalte ist dort ausgeblendet). */
function StatusInline({ cards, time }: { cards: readonly CardState[]; time: TimeContext }) {
  const st = learningStatus(cards, time);
  return <span className="only-small note status-inline">{st.detail ? `${st.headline} – ${st.detail}` : st.headline}</span>;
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
    <ScrollRegion label={caption}>
      <table className="vocab-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {selectable ? <th scope="col">Wahl</th> : null}
            <th scope="col">Spanisch</th>
            <th scope="col">Deutsch</th>
            <th scope="col" className="col-hide-small">Wortart</th>
            <th scope="col" className="col-hide-small">Lektion</th>
            <th scope="col" className="col-hide-small">Wiederholung</th>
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
                <td lang="de">
                  {v.de}
                  <StatusInline cards={cardsByVocab.get(v.id) ?? []} time={time} />
                </td>
                <td className="col-hide-small">{posLabel(v.pos)}</td>
                <td className="col-hide-small">
                  {lesson ? <a href={link.lesson(lesson.id, 'woerter')}>Lektion {lesson.number}</a> : '–'}
                </td>
                <td className="col-hide-small"><StatusCell cards={cardsByVocab.get(v.id) ?? []} time={time} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
