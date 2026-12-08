import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { TextDoc, VocabEntry } from '../../domain/content-types.ts';
import { tokenize } from '../../domain/words.ts';
import { lookupAt, textWords } from '../../content/glossary.ts';
import type { WordSpan } from '../../content/glossary.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { FocusLink } from '../../ui/FocusLink.tsx';
import { Inline } from '../../ui/Inline.tsx';
import { ListenButton } from '../../ui/ListenButton.tsx';
import { isReaderKey, movePos } from '../../ui/reader-nav.ts';
import type { ReaderPos } from '../../ui/reader-nav.ts';
import { posLabel } from '../vocab/VocabTable.tsx';

/** Auswahl im Text: Absatz, angeklicktes Wort, optional bevorzugter Eintrag/Bereich (aus der Wortliste). */
interface Selection {
  block: number;
  anchor: number;
  preferId?: string;
  span?: WordSpan;
  /** Wo wurde gewählt? Nur bei Auswahl im Text wird das Wort über das Glossar-Sheet hinaus gescrollt. */
  source: 'text' | 'list';
}

/**
 * Lesetext mit Glossar. Jedes Wort ist nachschlagbar (Maus, Touch, Tastatur); die Einträge stammen
 * aus denselben Vokabeln wie der Vokabeltrainer – „zur Wiederholung hinzufügen“ legt Karten über
 * dieselbe ID an und erzeugt nie ein Duplikat.
 *
 * Tastatur: Der ganze Text ist EIN Tab-Stopp (Roving-Tabindex). Pfeiltasten wechseln das Wort,
 * ↑/↓ den Absatz, Enter oder Leertaste schlagen nach, Esc schließt das Glossar. Jedes Wort bleibt
 * eine echte Schaltfläche, damit Screenreader es auch ohne Pfeiltasten ansteuern und auslösen können.
 */
export function TextReader({ text }: { text: TextDoc }) {
  const index = useCourse();
  const store = useStore();
  const { data, known } = useAppState();
  const [showDe, setShowDe] = useState(data.settings.showTranslation);
  const [sel, setSel] = useState<Selection | null>(null);
  const [pos, setPos] = useState<ReaderPos>({ block: 0, word: 0 });
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const allow = useMemo(() => new Set(index.course.lexicalAllowlist.flatMap((a) => a.tokens)), [index]);

  const lesson = index.lessonById.get(text.lessonId);
  const exercises = index.exercisesByText.get(text.id) ?? [];
  const wholeText = text.blocks.map((b) => b.es).join(' ');
  const lessonNo = lesson?.number ?? Number.POSITIVE_INFINITY;

  // Je Absatz: Zwischenstücke und Wörter (mit Wortindex), dazu Schlüssel und Anzahl für Navigation und Nachschlagen.
  const blocks = useMemo(
    () =>
      text.blocks.map((b) => {
        let w = 0;
        const tokens = tokenize(b.es).map((t) => ({ ...t, w: t.isWord ? w++ : -1 }));
        const words = tokens.filter((t) => t.isWord);
        return { tokens, keys: words.map((t) => t.key), texts: words.map((t) => t.text) };
      }),
    [text],
  );
  const blocksKeys = useMemo(() => blocks.map((b) => b.keys), [blocks]);
  const counts = useMemo(() => blocks.map((b) => b.keys.length), [blocks]);

  // Alle Wörter/Wendungen des Textes (Reihenfolge des ersten Vorkommens) – jede Wortlisten-Zeile kennt ihre Textstelle.
  const wordsHere = textWords(index, lessonNo, blocksKeys);

  const look = sel ? lookupAt(index, lessonNo, blocksKeys[sel.block] ?? [], sel.anchor) : null;
  const pref = sel?.preferId;
  const entries: VocabEntry[] = !look ? [] : pref ? [...look.entries].sort((a, b) => Number(b.id === pref) - Number(a.id === pref)) : look.entries;
  const span: WordSpan | null = sel ? (sel.span ?? look?.span ?? { from: sel.anchor, to: sel.anchor }) : null;
  const selKey = sel ? (blocksKeys[sel.block]?.[sel.anchor] ?? '') : '';
  const selText = sel ? (blocks[sel.block]?.texts[sel.anchor] ?? '') : '';

  const cardsByVocab = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of known.cards) m.set(c.vocabId, (m.get(c.vocabId) ?? 0) + 1);
    return m;
  }, [known.cards]);

  // Nach der Auswahl im Text: das Wort sichtbar halten (über dem Glossar-Sheet, siehe scroll-margin im CSS).
  useEffect(() => {
    if (!sel || sel.source !== 'text') return;
    textRef.current?.querySelector<HTMLElement>(`[data-b="${sel.block}"][data-w="${sel.anchor}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  function wordEl(block: number, word: number): HTMLElement | null {
    return textRef.current?.querySelector<HTMLElement>(`[data-b="${block}"][data-w="${word}"]`) ?? null;
  }

  function choose(next: Selection) {
    setSel(next);
    setNotice(null);
  }

  function close(returnFocus: boolean) {
    const was = sel;
    setSel(null);
    setNotice(null);
    if (returnFocus && was) wordEl(was.block, was.anchor)?.focus();
  }

  async function add(vocabId: string) {
    if (busy) return;
    setBusy(true);
    try {
      const r = await store.addToLearning([vocabId]);
      setNotice(r.ok ? ((r.added ?? 0) > 0 ? 'Zur Wiederholung hinzugefügt (beide Richtungen).' : 'Dieses Wort ist schon in der Wiederholung.') : `Nicht gespeichert: ${r.message}`);
    } finally {
      setBusy(false);
    }
  }

  function onTextKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey || !isReaderKey(e.key)) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-b]');
    if (!el) return;
    e.preventDefault();
    const from: ReaderPos = { block: Number(el.dataset.b), word: Number(el.dataset.w) };
    const to = movePos(counts, from, e.key);
    wordEl(to.block, to.word)?.focus();
  }

  function onReaderKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key !== 'Escape' || !sel) return;
    e.preventDefault();
    close(true);
  }

  const announcement = notice ?? (sel ? (entries.length > 0 ? entries.map((v) => `${v.es}: ${v.de}`).join('; ') : `${selText}: kein Glossareintrag`) : '');
  const glossaryId = `glossary-${text.id}`;
  const inSpan = (b: number, w: number) => sel !== null && span !== null && sel.block === b && w >= span.from && w <= span.to;

  return (
    <section className="reader" aria-labelledby={`text-${text.id}`} data-sheet={sel ? 'open' : 'closed'} onKeyDown={onReaderKeyDown}>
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
          <FocusLink targetId={`words-${text.id}`} className="btn btn-small btn-quiet">
            Zur Wortliste springen
          </FocusLink>
        </div>
        <p className="note reader-hint">
          Tippe oder klicke ein spanisches Wort an – das Glossar zeigt dann die Bedeutung.
          <span className="reader-hint-keys"> Mit der Tastatur: Tab springt in den Text, Pfeiltasten wechseln das Wort (↑ ↓ den Absatz), Enter schlägt nach, Esc schließt das Glossar.</span>
        </p>
      </header>

      <div className="reader-layout">
        <div className="text-blocks" lang="es" data-testid="reader-text" ref={textRef} onKeyDown={onTextKeyDown}>
          {text.blocks.map((b, bi) => (
            <div key={bi} className="text-block">
              {b.heading ? <h3 className="text-heading es" lang="es">{b.heading}</h3> : null}
              <p className="es-text">
                {b.speaker ? <strong className="speaker">{b.speaker}: </strong> : null}
                {(blocks[bi]?.tokens ?? []).map((tok, j) => {
                  if (!tok.isWord) return <span key={j}>{tok.text}</span>;
                  const on = inSpan(bi, tok.w);
                  const active = pos.block === bi && pos.word === tok.w;
                  return (
                    <button
                      key={j}
                      type="button"
                      className={`word${on ? ' word-selected' : ''}`}
                      data-b={bi}
                      data-w={tok.w}
                      tabIndex={active ? 0 : -1}
                      aria-current={on ? 'true' : undefined}
                      aria-controls={on ? glossaryId : undefined}
                      onFocus={() => setPos({ block: bi, word: tok.w })}
                      onClick={() => choose({ block: bi, anchor: tok.w, source: 'text' })}
                    >
                      {tok.text}
                    </button>
                  );
                })}
              </p>
              {showDe ? (
                <p className="translation" lang="de">
                  {b.de}
                </p>
              ) : null}
            </div>
          ))}
        </div>

        <section className="glossary-panel" aria-label="Glossar" id={glossaryId} tabIndex={-1} data-open={sel ? 'true' : 'false'}>
          <div className="glossary-head">
            <h3>Glossar</h3>
            {sel ? (
              <button type="button" className="btn btn-small btn-quiet glossary-close" onClick={() => close(true)}>
                Schließen
              </button>
            ) : null}
          </div>
          {!sel ? <p className="note">Noch kein Wort ausgewählt.</p> : null}
          {sel && entries.length === 0 ? (
            <p>
              <span lang="es" className="es">{selText}</span>:{' '}
              {/^\d/.test(selKey) ? 'Zahl – kein Glossareintrag nötig.' : /^[ab]$/.test(selKey) ? 'Buchstabe als Etikett der Anzeige (Zimmer A oder B) – kein Glossareintrag nötig.' : allow.has(selKey) ? 'Eigenname oder Buchstabe – kein Glossareintrag nötig.' : 'Kein Glossareintrag vorhanden.'}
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
                <button
                  type="button"
                  className="btn btn-small"
                  aria-disabled={inLearning || busy ? 'true' : undefined}
                  onClick={() => {
                    if (!inLearning) void add(v.id);
                  }}
                >
                  {inLearning ? 'In der Wiederholung' : 'Zur Wiederholung hinzufügen'}
                </button>
              </div>
            );
          })}
          {notice ? <p className="note">{notice}</p> : null}
        </section>

        <div className="reader-rest">
          <section aria-labelledby={`words-${text.id}`}>
            <h3 id={`words-${text.id}`} tabIndex={-1} className="focus-target">Wörter in diesem Text</h3>
            <p className="note">Ein Tipp auf ein Wort markiert die Stelle im Text und öffnet das Glossar.</p>
            <ul className="word-list" lang="es">
              {wordsHere.map(({ entry, occurrence: occ }) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className="btn btn-small btn-quiet"
                    aria-controls={glossaryId}
                    onClick={() => choose({ block: occ.block, anchor: occ.from, preferId: entry.id, span: { from: occ.from, to: occ.to }, source: 'list' })}
                  >
                    <span lang="es" className="es">{entry.es}</span> <span lang="de" className="note-inline">– {entry.de}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={`tasks-${text.id}`}>
            <h3 id={`tasks-${text.id}`}>Passende Aufgaben</h3>
            <ul className="link-list">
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
        </div>
      </div>

      {/* Kurze Ansage für Screenreader – bewusst nur ein Satz statt das ganze Glossar als Live-Region. */}
      <div className="sr-only" role="status" aria-atomic="true">{announcement}</div>
    </section>
  );
}
