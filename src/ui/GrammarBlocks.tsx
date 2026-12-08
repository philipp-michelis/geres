import { ScrollRegion } from './ScrollRegion.tsx';
import type { GrammarBlock } from '../domain/content-types.ts';
import { Inline } from './Inline.tsx';

/** Darstellung der Erklärblöcke – gemeinsam für Grammatikartikel und die Zwischenerklärungen der Lernschritte. */
export function Block({ block }: { block: GrammarBlock }) {
  switch (block.type) {
    case 'p':
      return <p><Inline text={block.text} /></p>;
    case 'rule':
      return (
        <aside className="rule">
          <h3>{block.title}</h3>
          <p><Inline text={block.text} /></p>
        </aside>
      );
    case 'warn':
      return <p className="notice notice-warn" role="note"><strong>Achtung:</strong> <Inline text={block.text} /></p>;
    case 'examples':
    case 'contrast':
      return (
        <section className={block.type === 'contrast' ? 'examples contrast' : 'examples'}>
          {block.title ? <h3>{block.title}</h3> : null}
          <ul>
            {block.items.map((it) => (
              <li key={it.es}>
                <span lang="es" className="es example-es">{it.es}</span>
                <span className="example-de"> – {it.de}</span>
                {it.note ? <span className="note"> ({<Inline text={it.note} />})</span> : null}
              </li>
            ))}
          </ul>
        </section>
      );
    case 'table':
      return (
        <ScrollRegion label={block.caption ?? 'Tabelle'}>
          <table className="grammar-table">
            {block.caption ? <caption>{block.caption}</caption> : null}
            <thead>
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} scope="col"><Inline text={h} /></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (c === 0 ? <th key={c} scope="row"><Inline text={cell} /></th> : <td key={c}><Inline text={cell} /></td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      );
  }
}
