import { useMemo, useState } from 'react';
import type { TextDoc } from '../../domain/content-types.ts';
import { tokenize, wordKeys } from '../../domain/words.ts';
import { lookupInText, wordsInText } from '../../content/glossary.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { FocusLink } from '../../ui/FocusLink.tsx';
import { Inline } from '../../ui/Inline.tsx';
import { ListenButton } from '../../ui/ListenButton.tsx';
import { posLabel } from '../vocab/VocabTable.tsx';

/**
 * Lesetext mit Glossar. Jedes Wort ist nachschlagbar (Maus, Touch, Tastatur); die Einträge stammen
 * aus denselben Vokabeln wie der Vokabeltrainer – „zur Wiederholung hinzufügen“ legt Karten über
 * dieselbe ID an und erzeugt nie ein Duplikat.
 */
export function TextReader({ text }: { text: TextDoc }) {
  const index = useCourse();
  const store = useStore();
  const { data, known } = useAppState();
  const [showDe, setShowDe] = useState(data.settings.showTranslation);
  const [selected, setSelected] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const allow = useMemo(() => new Set(index.course.lexicalAllowlist.flatMap((a) => a.tokens)), [index]);

  const lesson = index.lessonById.get(text.lessonId);
  const exercises = index.exercisesByText.get(text.id) ?? [];
  const wholeText = text.blocks.map((b) => b.es).join(' ');

  const lessonNo = lesson?.number ?? Number.POSITIVE_INFINITY;
  const textKeys = text.blocks.flatMap((b) => wordKeys(b.es));
  // Nur Einträge der Lektion des Textes oder früherer Lektionen; Wendungen nur bei tatsächlichem Vorkommen.
  const wordsHere = wordsInText(index, lessonNo, textKeys);
  const entries = selected ? lookupInText(index, lessonNo, textKeys, selected) : [];
  const cardsByVocab = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of known.cards) m.set(c.vocabId, (m.get(c.vocabId) ?? 0) + 1);
    return m;
  }, [known.cards]);

  async function add(vocabId: string) {
    const r = await store.addToLearning([vocabId]);
    setNotice(r.ok ? ((r.added ?? 0) > 0 ? 'Zur Wiederholung hinzugefügt (beide Richtungen).' : 'Dieses Wort ist schon in der Wiederholung.') : `Nicht gespeichert: ${r.message}`);
  }

  return (
    <section className="reader" aria-labelledby={`text-${text.id}`}>
      <header>
        <h2 id={`text-${text.id}`}>
          <span lang="es" className="es">{text.titleEs}</span>
        </h2>
        <p className="note">{text.titleDe} · {lesson ? `Lektion ${lesson.number}` : ''}</p>
        <p>
          <Inline text={text.intro} />
        </p>
        <div className="reader-tools">
          <label className="check">
            <input type="checkbox" checked={showDe} onChange={(e) => setShowDe(e.target.checked)} />
            <span>Deutsche Übersetzung einblenden</span>
          </label>
          <ListenButton text={wholeText} label="Text vorlesen" />
          <FocusLink targetId={`glossary-${text.id}`} className="btn btn-small btn-quiet">
            Zum Wörterverzeichnis springen
          </FocusLink>
        </div>
        <p className="note">Tippe oder klicke ein spanisches Wort an, um es im Glossar nachzuschlagen.</p>
      </header>

      <div className="text-blocks" lang="es" data-testid="reader-text">
        {text.blocks.map((b, i) => (
          <div key={i} className="text-block">
            {b.heading ? <h3 className="text-heading es" lang="es">{b.heading}</h3> : null}
            <p className="es-text">
              {b.speaker ? <strong className="speaker">{b.speaker}: </strong> : null}
              {tokenize(b.es).map((tok, j) =>
                tok.isWord ? (
                  <button
                    key={j}
                    type="button"
                    className={`word${selected === tok.key ? ' word-selected' : ''}`}
                    aria-pressed={selected === tok.key}
                    onClick={() => {
                      setSelected(tok.key);
                      setNotice(null);
                    }}
                  >
                    {tok.text}
                  </button>
                ) : (
                  <span key={j}>{tok.text}</span>
                ),
              )}
            </p>
            {showDe ? (
              <p className="translation" lang="de">
                {b.de}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      <section className="glossary-panel" aria-label="Glossar" aria-live="polite" id={`glossary-${text.id}`} tabIndex={-1}>
        <h3>Glossar</h3>
        {!selected ? <p className="note">Noch kein Wort ausgewählt.</p> : null}
        {selected && entries.length === 0 ? (
          <p>
            <span lang="es" className="es">{selected}</span>:{' '}
            {/^\d/.test(selected) ? 'Zahl – kein Glossareintrag nötig.' : /^[ab]$/.test(selected) ? 'Buchstabe als Etikett der Anzeige (Zimmer A oder B) – kein Glossareintrag nötig.' : allow.has(selected) ? 'Eigenname oder Buchstabe – kein Glossareintrag nötig.' : 'Kein Glossareintrag vorhanden.'}
          </p>
        ) : null}
        {entries.map((v) => {
          const inLearning = (cardsByVocab.get(v.id) ?? 0) > 0;
          return (
            <div key={v.id} className="glossary-entry">
              <p>
                <strong lang="es" className="es">{v.es}</strong> – {v.de} <span className="note-inline">({posLabel(v.pos)})</span>
              </p>
              <p className="note">
                Beispiel: <span lang="es" className="es">{v.example.es}</span> – {v.example.de}
              </p>
              <p className="note">
                <Inline text={v.context} />
              </p>
              <button type="button" className="btn btn-small" onClick={() => void add(v.id)} disabled={inLearning}>
                {inLearning ? 'In der Wiederholung' : 'Zur Wiederholung hinzufügen'}
              </button>
            </div>
          );
        })}
        {notice ? <p role="status" className="note">{notice}</p> : null}
      </section>

      <section aria-labelledby={`words-${text.id}`}>
        <h3 id={`words-${text.id}`}>Wörter in diesem Text</h3>
        <ul className="word-list" lang="es">
          {wordsHere.map((v) => {
            return (
              <li key={v.id}>
                <button type="button" className="btn btn-small btn-quiet" onClick={() => { setSelected(v.forms[0] ?? null); setNotice(null); }}>
                  <span lang="es" className="es">{v.es}</span> <span lang="de" className="note-inline">– {v.de}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby={`tasks-${text.id}`}>
        <h3 id={`tasks-${text.id}`}>Passende Aufgaben</h3>
        <ul>
          {exercises.map((id) => {
            const ex = index.exerciseById.get(id);
            return ex ? (
              <li key={id}>
                <a href={link.exercise(ex.lessonId, ex.id)}>{ex.title}</a>
              </li>
            ) : null;
          })}
          {lesson ? (
            <li>
              <a href={link.lesson(lesson.id, 'aufgaben')}>Alle Aufgaben zu Lektion {lesson.number}</a>
            </li>
          ) : null}
        </ul>
      </section>
    </section>
  );
}
