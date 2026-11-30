import type { CardState } from '../../domain/learning-types.ts';
import type { VocabEntry } from '../../domain/content-types.ts';
import { useCourse } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { Inline } from '../../ui/Inline.tsx';

const POS_LABEL: Record<string, string> = {
  nomen: 'Nomen', verb: 'Verb', adjektiv: 'Adjektiv', adverb: 'Adverb', praeposition: 'Präposition', pronomen: 'Pronomen',
  artikel: 'Artikel', konjunktion: 'Konjunktion', zahl: 'Zahl', fragewort: 'Fragewort', wendung: 'Wendung',
};
export const posLabel = (pos: string): string => POS_LABEL[pos] ?? pos;

/** Karten einer Vokabel (0, 1 oder 2 Richtungen) als verständlicher Status. */
export function learningStatus(cards: readonly CardState[], now: number): string {
  if (cards.length === 0) return 'Nicht in der Wiederholung';
  const due = cards.filter((c) => c.dueAt <= now).length;
  return due > 0 ? `In der Wiederholung · ${due} fällig` : 'In der Wiederholung';
}

export function VocabTable({
  entries,
  cardsByVocab,
  now,
  selectable = false,
  selected,
  onToggle,
  caption,
}: {
  entries: readonly VocabEntry[];
  cardsByVocab: ReadonlyMap<string, CardState[]>;
  now: number;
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
                    <input
                      type="checkbox"
                      checked={selected?.has(v.id) ?? false}
                      onChange={() => onToggle?.(v.id)}
                      aria-label={`${v.es} auswählen`}
                    />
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
                <td>{learningStatus(cardsByVocab.get(v.id) ?? [], now)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
