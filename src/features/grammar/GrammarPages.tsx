import { useMemo, useState } from 'react';
import type { GrammarArticle } from '../../domain/content-types.ts';
import { stripInline } from '../../domain/inline.ts';
import { exerciseStatus } from '../../domain/progress.ts';
import { useAppState, useCourse } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { EditorialNote } from '../../ui/EditorialNote.tsx';
import { Inline } from '../../ui/Inline.tsx';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { StatusChips } from '../../ui/StatusChips.tsx';
import { Block } from '../../ui/GrammarBlocks.tsx';
import { ExerciseView } from '../exercises/ExerciseView.tsx';

function searchText(g: GrammarArticle): string {
  const parts: string[] = [g.title, g.summary];
  for (const b of g.blocks) {
    if (b.type === 'p' || b.type === 'warn') parts.push(b.text);
    else if (b.type === 'rule') parts.push(b.title, b.text);
    else if (b.type === 'examples' || b.type === 'contrast') parts.push(...b.items.flatMap((i) => [i.es, i.de]));
    else if (b.type === 'table') parts.push(...b.rows.flat());
  }
  return stripInline(parts.join(' ')).toLocaleLowerCase('de');
}

export function GrammarPage() {
  const index = useCourse();
  const [query, setQuery] = useState('');
  const haystacks = useMemo(() => new Map(index.course.grammar.map((g) => [g.id, searchText(g)])), [index]);
  const q = query.trim().toLocaleLowerCase('de');
  const list = index.course.grammar.filter((g) => !q || (haystacks.get(g.id) ?? '').includes(q));
  return (
    <>
      <PageHeader title="Grammatik" lead="Kurze, verständliche Artikel mit Beispielen und Übungen – auch ohne die Lektion nutzbar." />
      <div className="search">
        <label htmlFor="gr-search" className="field-label">Artikel durchsuchen</label>
        <input id="gr-search" type="search" className="text-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="z. B. Plural, estar, Uhrzeit" />
      </div>
      <p role="status" aria-live="polite" className="note">{list.length} von {index.course.grammar.length} Artikeln</p>
      <ul className="card-list">
        {list.map((g) => (
          <li key={g.id} className="card">
            <h2>
              <a href={link.article(g.id)}>{g.title}</a>
            </h2>
            <p>
              <Inline text={g.summary} />
            </p>
            <div className="link-row note">
              <span>In:</span>
              {g.lessonIds.map((id) => {
                const l = index.lessonById.get(id);
                return l ? <a key={id} href={link.lesson(id, 'grammatik')}>Lektion {l.number}</a> : null;
              })}
            </div>
          </li>
        ))}
        {list.length === 0 ? <li className="note">Keine Treffer.</li> : null}
      </ul>
    </>
  );
}

export function ArticlePage({ grammarId }: { grammarId: string }) {
  const index = useCourse();
  const { known } = useAppState();
  const g = index.grammarById.get(grammarId);
  if (!g) {
    return (
      <>
        <PageHeader title="Artikel nicht gefunden" />
        <p>Diesen Grammatikartikel gibt es nicht. <a href={link.grammar()}>Zur Grammatikübersicht</a></p>
      </>
    );
  }
  return (
    <>
      <PageHeader title={g.title} lead={<Inline text={g.summary} />} />
      <p className="breadcrumb"><a href={link.grammar()}>← Alle Artikel</a></p>
      <div className="article">
        {g.blocks.map((b, i) => (
          <Block key={i} block={b} />
        ))}
      </div>
      <section aria-labelledby="art-lessons">
        <h2 id="art-lessons">In diesen Lektionen</h2>
        <ul className="link-list">
          {g.lessonIds.map((id) => {
            const l = index.lessonById.get(id);
            return l ? <li key={id}><a href={link.lesson(id)}>Lektion {l.number}: {l.title}</a></li> : null;
          })}
        </ul>
      </section>
      <section aria-labelledby="art-ex">
        <h2 id="art-ex">Übungen zu diesem Artikel</h2>
        <p className="note">Dieselben Aufgaben wie in den Lektionen – dein Stand wird gemeinsam gespeichert.</p>
        {g.exerciseIds.map((id) => {
          const ex = index.exerciseById.get(id);
          if (!ex) return null;
          const rec = known.exercises.find((e) => e.exerciseId === id);
          const st = exerciseStatus(rec, { id, revision: ex.revision, ...(ex.resetsProgressSince !== undefined ? { resetsProgressSince: ex.resetsProgressSince } : {}) });
          return (
            <details key={id} className="exercise-details">
              <summary>
                {ex.title}
                <StatusChips status={st} />
              </summary>
              <ExerciseView exerciseId={id} level={3} showLessonLink />
            </details>
          );
        })}
      </section>
      <EditorialNote review={g.review} rights={g.rights} />
    </>
  );
}
