import { useEffect, useMemo } from 'react';
import { summarizeProgress } from '../../domain/progress.ts';
import type { ExerciseMeta } from '../../domain/progress.ts';
import type { Lesson } from '../../domain/content-types.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { link, LESSON_SECTIONS, type LessonSection } from '../../app/router.ts';
import { EditorialNote } from '../../ui/EditorialNote.tsx';
import { Inline } from '../../ui/Inline.tsx';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { StatusChips } from '../../ui/StatusChips.tsx';
import { exerciseStatus } from '../../domain/progress.ts';
import { ExerciseView } from '../exercises/ExerciseView.tsx';
import { TextReader } from '../texts/TextReader.tsx';
import { VocabTable } from '../vocab/VocabTable.tsx';
import { useCardsByVocab, useExerciseMeta, useNow } from '../shared.ts';

const SECTION_LABEL: Record<LessonSection, string> = {
  ziele: 'Ziele',
  text: 'Text',
  grammatik: 'Grammatik',
  woerter: 'Wörter',
  aufgaben: 'Aufgaben',
};

export function ProgressLine({ lesson }: { lesson: Lesson }) {
  const index = useCourse();
  const { known } = useAppState();
  const metas = useExerciseMeta(lesson.exerciseIds);
  const records = useMemo(() => new Map(known.exercises.map((e) => [e.exerciseId, e])), [known.exercises]);
  const s = summarizeProgress(metas, records);
  void index;
  return (
    <p className="progress-line" data-testid={`progress-${lesson.id}`}>
      {s.worked} von {s.total} Aufgaben bearbeitet · {s.autoCorrect} automatisch richtig · {s.withHelp} mit Hilfe gelöst · {s.selfAssessed} selbst eingeschätzt
    </p>
  );
}

// ------------------------------------------------------------------ Kursübersicht

export function CourseOverview() {
  const index = useCourse();
  const { known } = useAppState();
  const module = index.course.modules[0];
  const position = known.position;
  const resumeLesson = position ? index.lessonById.get(position.lessonId) : undefined;
  const resumeHref = position && resumeLesson
    ? position.section === 'aufgaben' && position.exerciseId && index.exerciseById.has(position.exerciseId)
      ? link.exercise(position.lessonId, position.exerciseId)
      : link.lesson(position.lessonId, position.section)
    : null;
  const first = index.course.lessons[0];

  return (
    <>
      <PageHeader title="Lernen" lead="Ein nachvollziehbarer Kurs: Texte, Grammatik, Wörter und eigene Sprachproduktion – alles frei erreichbar." />
      <section className="card resume" aria-labelledby="resume-h">
        <h2 id="resume-h">{resumeHref ? 'Weiterlernen' : 'Loslegen'}</h2>
        {resumeHref && resumeLesson && position ? (
          <p>
            Zuletzt: <strong>Lektion {resumeLesson.number}: {resumeLesson.title}</strong> – Abschnitt „{SECTION_LABEL[position.section]}“.
          </p>
        ) : (
          <p>Beginne mit der ersten Lektion. Du kannst jederzeit in jeden Bereich wechseln; nichts ist gesperrt.</p>
        )}
        <a className="btn btn-primary" href={resumeHref ?? (first ? link.lesson(first.id) : link.learn())}>
          {resumeHref ? 'An dieser Stelle fortsetzen' : 'Mit Lektion 1 beginnen'}
        </a>
      </section>

      {module ? (
        <section aria-labelledby="module-h">
          <h2 id="module-h">{module.title}</h2>
          <p>{module.description}</p>
          <p className="notice" role="note">{module.scopeNote}</p>
          <ol className="lesson-list">
            {module.lessonIds.map((id) => {
              const lesson = index.lessonById.get(id);
              if (!lesson) return null;
              return (
                <li key={id} className="card lesson-card">
                  <h3>
                    <a href={link.lesson(id)}>
                      Lektion {lesson.number}: {lesson.title}
                    </a>
                  </h3>
                  <p>
                    <Inline text={lesson.situation} />
                  </p>
                  <ul className="goal-list">
                    {lesson.goals.map((g) => (
                      <li key={g}>
                        <Inline text={g} />
                      </li>
                    ))}
                  </ul>
                  <p className="note">
                    Empfohlene Vorkenntnisse: <Inline text={lesson.recommended} /> · ca. {lesson.estimatedMinutes} Minuten
                  </p>
                  <ProgressLine lesson={lesson} />
                </li>
              );
            })}
          </ol>
          <p className="note">Weitere Lektionen sind für spätere Ausbaustufen geplant und noch nicht verfügbar.</p>
        </section>
      ) : null}
    </>
  );
}

// ------------------------------------------------------------------ Lektion

export function LessonView({ lessonId, section, exerciseId }: { lessonId: string; section: LessonSection; exerciseId?: string | undefined }) {
  const index = useCourse();
  const store = useStore();
  const lesson = index.lessonById.get(lessonId);

  useEffect(() => {
    if (!lesson) return;
    void store.setPosition({ lessonId, section, ...(exerciseId && index.exerciseById.has(exerciseId) ? { exerciseId } : {}) });
  }, [store, index, lesson, lessonId, section, exerciseId]);

  if (!lesson) {
    return (
      <>
        <PageHeader title="Lektion nicht gefunden" />
        <p>Diese Lektion gibt es im aktuellen Kurs nicht. <a href={link.learn()}>Zur Kursübersicht</a></p>
      </>
    );
  }
  const lessons = index.course.lessons;
  const i = lessons.findIndex((l) => l.id === lessonId);
  const prev = lessons[i - 1];
  const next = lessons[i + 1];
  const nextSection = LESSON_SECTIONS[LESSON_SECTIONS.indexOf(section) + 1];

  return (
    <>
      <PageHeader title={`Lektion ${lesson.number}: ${lesson.title}`} lead={<Inline text={lesson.situation} />} />
      <nav className="subnav" aria-label="Abschnitte dieser Lektion">
        <ul>
          {LESSON_SECTIONS.map((s) => (
            <li key={s}>
              <a href={link.lesson(lessonId, s)} aria-current={s === section ? 'page' : undefined}>
                {SECTION_LABEL[s]}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {section === 'ziele' ? <GoalsSection lesson={lesson} /> : null}
      {section === 'text' ? (() => {
        const text = index.textById.get(lesson.textId);
        return text ? <TextReader key={text.id} text={text} /> : <p>Der Text fehlt.</p>;
      })() : null}
      {section === 'grammatik' ? <GrammarSection lesson={lesson} /> : null}
      {section === 'woerter' ? <WordsSection lesson={lesson} /> : null}
      {section === 'aufgaben' ? <TasksSection lesson={lesson} exerciseId={exerciseId} /> : null}

      <div className="pager">
        {nextSection && section !== 'aufgaben' ? (
          <a className="btn btn-primary" href={link.lesson(lessonId, nextSection)}>
            Weiter: {SECTION_LABEL[nextSection]}
          </a>
        ) : null}
        {section === 'aufgaben' && next && !exerciseId ? (
          <a className="btn btn-primary" href={link.lesson(next.id)}>
            Weiter: Lektion {next.number}
          </a>
        ) : null}
        {prev ? (
          <a className="btn btn-quiet" href={link.lesson(prev.id)}>
            ← Lektion {prev.number}
          </a>
        ) : null}
      </div>
    </>
  );
}

function GoalsSection({ lesson }: { lesson: Lesson }) {
  return (
    <section aria-labelledby="goals-h">
      <h2 id="goals-h">Das lernst du</h2>
      <ul className="goal-list">
        {lesson.goals.map((g) => (
          <li key={g}>
            <Inline text={g} />
          </li>
        ))}
      </ul>
      <p>
        <strong>Neue Sprachmittel:</strong> {lesson.focus.join(' · ')}
      </p>
      <p className="note">
        Empfohlene Vorkenntnisse (keine Sperre): <Inline text={lesson.recommended} /> · ca. {lesson.estimatedMinutes} Minuten
      </p>
      <h3>Dein Stand in dieser Lektion</h3>
      <ProgressLine lesson={lesson} />
      <p className="note">Diese Angaben beschreiben deine Bearbeitung der Aufgaben – sie sind keine Einstufung deines Sprachniveaus.</p>
      <EditorialNote review={lesson.review} rights={lesson.rights} />
    </section>
  );
}

function GrammarSection({ lesson }: { lesson: Lesson }) {
  const index = useCourse();
  return (
    <section aria-labelledby="gr-h">
      <h2 id="gr-h">Grammatik zu dieser Lektion</h2>
      <p>Kurze Artikel mit Beispielen und Übungen. Sie sind auch unabhängig von der Lektion im Bereich „Grammatik“ erreichbar.</p>
      <ul className="card-list">
        {lesson.grammarIds.map((id) => {
          const g = index.grammarById.get(id);
          if (!g) return null;
          return (
            <li key={id} className="card">
              <h3>
                <a href={link.article(id)}>{g.title}</a>
              </h3>
              <p>
                <Inline text={g.summary} />
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function WordsSection({ lesson }: { lesson: Lesson }) {
  const index = useCourse();
  const store = useStore();
  const cardsByVocab = useCardsByVocab();
  const now = useNow();
  const entries = lesson.vocabIds.map((id) => index.vocabById.get(id)).filter((v): v is NonNullable<typeof v> => Boolean(v));
  const missing = lesson.vocabIds.filter((id) => !(cardsByVocab.get(id)?.length));
  return (
    <section aria-labelledby="wo-h">
      <h2 id="wo-h">Wörter dieser Lektion ({entries.length})</h2>
      <p>Dieselben Einträge findest du im Bereich „Vokabeln“. Beide Richtungen werden aktiv abgefragt (du tippst die Antwort).</p>
      <div className="actions">
        <button
          type="button"
          className="btn btn-primary"
          disabled={missing.length === 0}
          onClick={() => void store.addToLearning(lesson.vocabIds)}
        >
          {missing.length === 0 ? 'Alle Wörter sind in der Wiederholung' : `Alle Wörter dieser Lektion zur Wiederholung hinzufügen (${missing.length} neu)`}
        </button>
        <a className="btn btn-quiet" href={link.vocab()}>Zum Vokabeltrainer</a>
      </div>
      <VocabTable entries={entries} cardsByVocab={cardsByVocab} now={now} caption={`Wörter der Lektion ${lesson.number}`} />
    </section>
  );
}

function TasksSection({ lesson, exerciseId }: { lesson: Lesson; exerciseId?: string | undefined }) {
  const index = useCourse();
  const { known } = useAppState();
  const metas = useExerciseMeta(lesson.exerciseIds);
  const records = useMemo(() => new Map(known.exercises.map((e) => [e.exerciseId, e])), [known.exercises]);

  if (exerciseId) {
    const exercise = index.exerciseById.get(exerciseId);
    if (!exercise || exercise.lessonId !== lesson.id) {
      return (
        <p>
          Diese Aufgabe gehört nicht zu dieser Lektion. <a href={link.lesson(lesson.id, 'aufgaben')}>Zur Aufgabenliste</a>
        </p>
      );
    }
    const pos = lesson.exerciseIds.indexOf(exerciseId);
    const prevId = lesson.exerciseIds[pos - 1];
    const nextId = lesson.exerciseIds[pos + 1];
    return (
      <>
        <p className="breadcrumb">
          <a href={link.lesson(lesson.id, 'aufgaben')}>← Alle Aufgaben</a> · Aufgabe {pos + 1} von {lesson.exerciseIds.length}
        </p>
        <ExerciseView key={exercise.id} exerciseId={exercise.id} />
        <div className="pager">
          {nextId ? <a className="btn btn-primary" href={link.exercise(lesson.id, nextId)}>Nächste Aufgabe</a> : <a className="btn btn-primary" href={link.lesson(lesson.id, 'aufgaben')}>Zur Aufgabenliste</a>}
          {prevId ? <a className="btn btn-quiet" href={link.exercise(lesson.id, prevId)}>← Vorherige Aufgabe</a> : null}
        </div>
      </>
    );
  }

  return (
    <section aria-labelledby="ta-h">
      <h2 id="ta-h">Aufgaben ({lesson.exerciseIds.length})</h2>
      <p>Die Aufgaben dürfen beliebig oft bearbeitet werden. Versuche mit Hilfe bleiben erkennbar. Die letzten beiden sind die Abschlussaufgaben: eigener Text und Sprechübung.</p>
      <ol className="task-list">
        {lesson.exerciseIds.map((id, i) => {
          const ex = index.exerciseById.get(id);
          const meta: ExerciseMeta | undefined = metas.find((m) => m.id === id);
          if (!ex || !meta) return null;
          return (
            <li key={id} className="card task-card">
              <h3>
                <a href={link.exercise(lesson.id, id)}>
                  {i + 1}. {ex.title}
                </a>
              </h3>
              <StatusChips status={exerciseStatus(records.get(id), meta)} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
