import { countWords } from '../../domain/words.ts';
import { useCourse } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { Inline } from '../../ui/Inline.tsx';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { TextReader } from './TextReader.tsx';

const KIND: Record<string, string> = {
  dialog: 'Dialog', anzeige: 'Anzeigen und Nachricht', nachrichten: 'Nachrichten', tagesuebersicht: 'Tagesübersicht und Nachrichten', hinweise: 'Veranstaltungshinweise und Gespräch',
};

export function TextsPage() {
  const index = useCourse();
  return (
    <>
      <PageHeader title="Texte" lead="Dieselben Texte wie in den Lektionen – hier unabhängig lesbar, mit Glossar und Sprung zu passenden Aufgaben." />
      <ul className="card-list">
        {index.course.texts.map((t) => {
          const lesson = index.lessonById.get(t.lessonId);
          return (
            <li key={t.id} className="card">
              <h2>
                <a href={link.text(t.id)} lang="es">{t.titleEs}</a>
              </h2>
              <p className="note">
                {KIND[t.kind] ?? t.kind} · Lektion {lesson?.number} · {t.blocks.reduce((n, b) => n + countWords(b.es), 0)} Wörter
              </p>
              <p>
                <Inline text={t.intro} />
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function TextPage({ textId }: { textId: string }) {
  const index = useCourse();
  const text = index.textById.get(textId);
  if (!text) {
    return (
      <>
        <PageHeader title="Text nicht gefunden" />
        <p>
          Diesen Text gibt es im aktuellen Kurs nicht. <a href={link.texts()}>Zur Textübersicht</a>
        </p>
      </>
    );
  }
  const lesson = index.lessonById.get(text.lessonId);
  return (
    <>
      <PageHeader title={`Text: ${text.titleEs}`} />
      <p className="breadcrumb">
        <a href={link.texts()}>← Alle Texte</a>
        {lesson ? <> · <a href={link.lesson(lesson.id)}>Zur Lektion {lesson.number}</a></> : null}
      </p>
      <TextReader key={text.id} text={text} />
    </>
  );
}
