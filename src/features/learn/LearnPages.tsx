import { useEffect, useMemo, useState } from 'react';
import { summarizeProgress } from '../../domain/progress.ts';
import type { ExerciseMeta } from '../../domain/progress.ts';
import type { Lesson, LessonPart } from '../../domain/content-types.ts';
import type { PathStep, StepProgress } from '../../domain/learning-path.ts';
import { countByPhase } from '../../domain/vocab-stats.ts';
import { useAppState, useCourse, useStore } from '../../app/StoreContext.tsx';
import { link, LESSON_SECTIONS, LESSON_SECTION_LABEL as SECTION_LABEL, type LessonSection } from '../../app/router.ts';
import { EditorialNote } from '../../ui/EditorialNote.tsx';
import { Block } from '../../ui/GrammarBlocks.tsx';
import { Inline } from '../../ui/Inline.tsx';
import { PageHeader } from '../../ui/PageHeader.tsx';
import { StatusChips } from '../../ui/StatusChips.tsx';
import { exerciseStatus } from '../../domain/progress.ts';
import { ExerciseView } from '../exercises/ExerciseView.tsx';
import { ExerciseNavContext } from '../exercises/common.tsx';
import { TextReader } from '../texts/TextReader.tsx';
import { VocabTable } from '../vocab/VocabTable.tsx';
import { useCardsByVocab, useExerciseMeta, useNow, useTime } from '../shared.ts';
import { useLearningPath } from './useLearningPath.ts';

// ------------------------------------------------------------------ Bausteine

/** Kleiner Balken zum Bearbeitungsstand. Rein optisch (`aria-hidden`): dieselbe Angabe steht immer auch als Text daneben. */
function Meter({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <span className="meter" aria-hidden="true">
      <span style={{ width: `${pct}%` }} />
    </span>
  );
}

/** Wortlaut des Schrittstands – nur „bearbeitet“, nie „gelernt“ oder „abgeschlossen“. */
export function stepStatusText(p: StepProgress): string {
  if (p.total === 0) return 'Keine Aufgaben';
  if (p.state === 'worked') return `Alle ${p.total} Aufgaben bearbeitet`;
  if (p.state === 'started') return `${p.worked} von ${p.total} Aufgaben bearbeitet`;
  return 'Noch nicht begonnen';
}

export function ProgressLine({ lesson }: { lesson: Lesson }) {
  const { known } = useAppState();
  const metas = useExerciseMeta(lesson.exerciseIds);
  const records = useMemo(() => new Map(known.exercises.map((e) => [e.exerciseId, e])), [known.exercises]);
  const s = summarizeProgress(metas, records);
  return (
    <div className="progress-block">
      <p className="progress-line" data-testid={`progress-${lesson.id}`}>
        {s.worked} von {s.total} Aufgaben bearbeitet · {s.autoCorrect} automatisch richtig · {s.withHelp} mit Hilfe gelöst · {s.selfAssessed} selbst eingeschätzt
      </p>
      <Meter done={s.worked} total={s.total} />
    </div>
  );
}

function partOf(lesson: Lesson, step: PathStep): LessonPart | undefined {
  return lesson.parts?.[step.index];
}

// ------------------------------------------------------------------ Kursübersicht

export function CourseOverview() {
  const index = useCourse();
  const { known } = useAppState();
  const lp = useLearningPath();
  const time = useTime();
  const module = index.course.modules[0];
  const position = known.position;
  const resumeLesson = position ? index.lessonById.get(position.lessonId) : undefined;
  const resumeHref = position && resumeLesson
    ? position.section === 'aufgaben' && position.exerciseId && index.exerciseById.has(position.exerciseId)
      ? link.exercise(position.lessonId, position.exerciseId)
      : link.lesson(position.lessonId, position.section)
    : null;
  const first = index.course.lessons[0];
  const counts = countByPhase(known.cards, time);
  // Erster Start: nichts bearbeitet, keine Karten, keine Position – abgeleitet aus dem Zustand, nicht gespeichert.
  const fresh = known.exercises.length === 0 && known.cards.length === 0 && !position;
  const next = lp.resume;
  const nextLesson = next ? index.lessonById.get(next.lessonId) : undefined;
  const nextPart = next && nextLesson ? partOf(nextLesson, next) : undefined;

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
        {!fresh && next && nextLesson && nextPart ? (
          <p className="resume-extra" data-testid="next-step">
            Nächster Schritt im Lernweg:{' '}
            <a href={link.step(next.lessonId, next.key)}>
              Lektion {nextLesson.number} · Schritt {next.index + 1} von {next.count}: {nextPart.title}
            </a>
          </p>
        ) : null}
        {known.cards.length > 0 ? (
          <p className="resume-extra" data-testid="resume-cards">
            Wiederholung: <strong>{counts.due}</strong> {counts.due === 1 ? 'Karte' : 'Karten'} fällig
            {counts.new > 0 ? <> · {counts.new} neu</> : null} · <a href={link.vocab()}>Zum Vokabeltrainer</a>
          </p>
        ) : null}
      </section>

      {fresh ? (
        <section className="card orient" aria-labelledby="orient-h" data-testid="orientation">
          <h2 id="orient-h">So lernst du hier</h2>
          <ol className="orient-list">
            <li>
              <strong>Jede Lektion besteht aus kurzen Schritten.</strong> Ein Schritt erklärt eine Kleinigkeit und lässt dich sie gleich üben: lesen, verstehen, ausprobieren.
            </li>
            <li>
              <strong>Alles ist frei erreichbar.</strong> Du wechselst jederzeit zwischen Lernen, Texten, Vokabeln, Grammatik und „Mein Lernen“. Nichts ist gesperrt.
            </li>
            <li>
              <strong>Dein Lernstand bleibt auf diesem Gerät.</strong> Es gibt kein Konto. Sichere ihn regelmäßig unter „Mein Lernen“ → Datensicherung.
            </li>
          </ol>
        </section>
      ) : null}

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
                    {lesson.parts ? `${lesson.parts.length} Lernschritte · ` : ''}Empfohlene Vorkenntnisse: <Inline text={lesson.recommended} /> · ca. {lesson.estimatedMinutes} Minuten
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
  const showPager = !(section === 'aufgaben' && exerciseId);
  // Auf der Zielseite führt der empfohlene Lernschritt weiter; ein zweiter „Weiter“-Knopf würde konkurrieren.
  const showNextSection = nextSection && section !== 'aufgaben' && !(section === 'ziele' && lesson.parts);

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

      {showPager ? (
        <div className="pager">
          {showNextSection ? (
            <a className="btn btn-primary" href={link.lesson(lessonId, nextSection)}>
              Weiter: {SECTION_LABEL[nextSection]}
            </a>
          ) : null}
          {section === 'aufgaben' && next ? (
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
      ) : null}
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
      {lesson.parts ? <StepCards lesson={lesson} /> : null}
      <h3>Dein Stand in dieser Lektion</h3>
      <ProgressLine lesson={lesson} />
      <p className="note">Diese Angaben beschreiben deine Bearbeitung der Aufgaben – sie sind keine Einstufung deines Sprachniveaus.</p>
      <EditorialNote review={lesson.review} rights={lesson.rights} />
    </section>
  );
}

/** Der Lernweg einer Lektion: eine Karte je Schritt, der empfohlene Schritt hat den klaren Hauptknopf. */
function StepCards({ lesson }: { lesson: Lesson }) {
  const lp = useLearningPath();
  const steps = lp.path.filter((s) => s.lessonId === lesson.id);
  const firstOpen = steps.find((s) => lp.stateOf(s) !== 'worked');
  return (
    <section aria-labelledby="path-h" className="path">
      <h3 id="path-h">Dein Lernweg in dieser Lektion</h3>
      <p className="note">{steps.length} kurze Schritte. Du kannst jeden Schritt jederzeit öffnen, auch in anderer Reihenfolge.</p>
      <ol className="step-list">
        {steps.map((s) => {
          const part = partOf(lesson, s);
          if (!part) return null;
          const pr = lp.progressOf(s);
          const recommended = firstOpen?.key === s.key;
          const cta = pr.state === 'worked' ? 'Schritt wiederholen' : pr.state === 'started' ? 'Schritt fortsetzen' : 'Schritt beginnen';
          return (
            <li key={s.key} className={`card step-card${recommended ? ' step-recommended' : ''}`} aria-current={recommended ? 'step' : undefined} data-state={pr.state}>
              <p className="step-count">
                Schritt {s.index + 1} von {s.count}
                {recommended ? <span className="step-flag"> · empfohlen als Nächstes</span> : null}
              </p>
              <h4>
                <a href={link.step(lesson.id, s.key)}>{part.title}</a>
              </h4>
              <p>
                <Inline text={part.purpose} />
              </p>
              <p className="step-status">{stepStatusText(pr)}</p>
              <Meter done={pr.worked} total={pr.total} />
              <a className={`btn ${recommended ? 'btn-primary' : 'btn-quiet'}`} href={link.step(lesson.id, s.key)}>
                {cta}
                <span className="sr-only">: {part.title}</span>
              </a>
            </li>
          );
        })}
      </ol>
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

/** Wörterliste mit „zur Wiederholung hinzufügen“ – für eine ganze Lektion oder einen einzelnen Schritt. */
function WordsPanel({ vocabIds, caption }: { vocabIds: readonly string[]; caption: string }) {
  const index = useCourse();
  const store = useStore();
  const cardsByVocab = useCardsByVocab();
  const now = useNow();
  const [message, setMessage] = useState<string | null>(null);
  const entries = vocabIds.map((id) => index.vocabById.get(id)).filter((v): v is NonNullable<typeof v> => Boolean(v));
  const missing = vocabIds.filter((id) => !(cardsByVocab.get(id)?.length));

  async function addAll() {
    const r = await store.addToLearning([...vocabIds]);
    setMessage(r.ok ? 'Zur Wiederholung hinzugefügt (beide Richtungen).' : `Nicht gespeichert: ${r.message}`);
  }

  return (
    <>
      <div className="actions">
        <button type="button" className="btn btn-primary" disabled={missing.length === 0} onClick={() => void addAll()}>
          {missing.length === 0 ? 'Alle Wörter sind in der Wiederholung' : `Alle Wörter zur Wiederholung hinzufügen (${missing.length} neu)`}
        </button>
        <a className="btn btn-quiet" href={link.vocab()}>Zum Vokabeltrainer</a>
      </div>
      <div role="status" aria-live="polite">{message ? <p className="note">{message}</p> : null}</div>
      <VocabTable entries={entries} cardsByVocab={cardsByVocab} now={now} caption={caption} />
    </>
  );
}

function WordsSection({ lesson }: { lesson: Lesson }) {
  return (
    <section aria-labelledby="wo-h">
      <h2 id="wo-h">Wörter dieser Lektion ({lesson.vocabIds.length})</h2>
      <p>Dieselben Einträge findest du im Bereich „Vokabeln“. Beide Richtungen werden aktiv abgefragt (du tippst die Antwort).</p>
      <WordsPanel vocabIds={lesson.vocabIds} caption={`Wörter der Lektion ${lesson.number}`} />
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
    const ref = index.partOfExercise.get(exerciseId);
    const part = ref ? lesson.parts?.[ref.index] : undefined;
    const isCheck = part ? part.exerciseIds.slice(part.exerciseIds.length - part.checkCount).includes(exerciseId) : false;
    const nextRef = nextId ? index.partOfExercise.get(nextId) : undefined;
    // Am Ende eines Schritts führt „weiter“ zur Seite des nächsten Schritts (erst die Erklärung, dann die Aufgaben).
    const stepChange = Boolean(nextRef && ref && nextRef.key !== ref.key);
    const nextPart = nextRef ? lesson.parts?.[nextRef.index] : undefined;
    const lessons = index.course.lessons;
    const nextLesson = lessons[lessons.findIndex((l) => l.id === lesson.id) + 1];
    const primary: { href: string; label: string } = nextId
      ? stepChange && nextRef && nextPart
        ? { href: link.step(lesson.id, nextRef.key), label: `Weiter: Schritt ${nextRef.index + 1} – ${nextPart.title}` }
        : { href: link.exercise(lesson.id, nextId), label: 'Nächste Aufgabe' }
      : nextLesson
        ? { href: link.lesson(nextLesson.id), label: `Weiter: Lektion ${nextLesson.number}` }
        : { href: link.learn(), label: 'Zur Kursübersicht' };
    return (
      <ExerciseNavContext.Provider value={primary}>
        <p className="breadcrumb" data-testid="exercise-context">
          <a href={link.lesson(lesson.id, 'aufgaben')}>← Alle Aufgaben</a>
          {ref && part ? (
            <>
              {' · '}
              <a href={link.step(lesson.id, ref.key)}>Schritt {ref.index + 1} von {lesson.parts?.length ?? 1}: {part.title}</a>
            </>
          ) : null}
          {' · '}Aufgabe {pos + 1} von {lesson.exerciseIds.length}
          {isCheck ? ' · Kurzer Check' : ''}
        </p>
        <ExerciseView key={exercise.id} exerciseId={exercise.id} />
        <div className="pager">
          <a className="btn btn-primary" href={primary.href}>{primary.label}</a>
          {prevId ? <a className="btn btn-quiet" href={link.exercise(lesson.id, prevId)}>← Vorherige Aufgabe</a> : null}
        </div>
      </ExerciseNavContext.Provider>
    );
  }

  return (
    <section aria-labelledby="ta-h">
      <h2 id="ta-h">Aufgaben ({lesson.exerciseIds.length})</h2>
      <p>Die Aufgaben dürfen beliebig oft bearbeitet werden. Versuche mit Hilfe bleiben erkennbar. Die Reihenfolge folgt den Lernschritten; die letzten beiden sind die Abschlussaufgaben: eigener Text und Sprechübung.</p>
      <ol className="task-list">
        {lesson.exerciseIds.map((id, i) => {
          const ex = index.exerciseById.get(id);
          const meta: ExerciseMeta | undefined = metas.find((m) => m.id === id);
          if (!ex || !meta) return null;
          const ref = index.partOfExercise.get(id);
          return (
            <li key={id} className="card task-card">
              <h3>
                <a href={link.exercise(lesson.id, id)}>
                  {i + 1}. {ex.title}
                </a>
              </h3>
              {ref && lesson.parts ? (
                <p className="note">
                  <a href={link.step(lesson.id, ref.key)}>Schritt {ref.index + 1}: {lesson.parts[ref.index]?.title}</a>
                </p>
              ) : null}
              <StatusChips status={exerciseStatus(records.get(id), meta)} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ------------------------------------------------------------------ Lernschritt

function stepTitle(index: ReturnType<typeof useCourse>, step: PathStep): string {
  return index.lessonById.get(step.lessonId)?.parts?.[step.index]?.title ?? step.key;
}

/** Eine Seite je Lernschritt: Wozu, kurz erklärt, Wörter, Aufgaben. Setzt bewusst keine „zuletzt“-Position. */
export function StepView({ lessonId, stepKey }: { lessonId: string; stepKey: string }) {
  const index = useCourse();
  const lp = useLearningPath();
  const lesson = index.lessonById.get(lessonId);
  const idx = lesson?.parts?.findIndex((p) => p.key === stepKey) ?? -1;
  const part = lesson?.parts?.[idx];
  const step = lp.path.find((s) => s.lessonId === lessonId && s.key === stepKey);

  if (!lesson || !part || !step) {
    return (
      <>
        <PageHeader title="Schritt nicht gefunden" />
        <p>
          Diesen Lernschritt gibt es im aktuellen Kurs nicht. <a href={lesson ? link.lesson(lesson.id) : link.learn()}>{lesson ? `Zur Lektion ${lesson.number}` : 'Zur Kursübersicht'}</a>
        </p>
      </>
    );
  }

  const pr = lp.progressOf(step);
  const next = lp.after(lessonId, stepKey);
  const prevStep = idx > 0 ? lp.path.find((s) => s.lessonId === lessonId && s.index === idx - 1) : undefined;
  const checkIds = new Set(part.exerciseIds.slice(part.exerciseIds.length - part.checkCount));
  const todo = part.exerciseIds.find((id) => {
    const r = lp.records.get(id);
    const meta = index.exerciseById.get(id);
    return meta ? !exerciseStatus(r, { id, revision: meta.revision, ...(meta.resetsProgressSince !== undefined ? { resetsProgressSince: meta.resetsProgressSince } : {}) }).worked : false;
  });
  const startId = todo ?? part.exerciseIds[0];
  const startLabel = pr.state === 'worked' ? 'Aufgaben noch einmal ansehen' : pr.state === 'started' ? 'Mit der nächsten Aufgabe weitermachen' : 'Mit der ersten Aufgabe beginnen';
  const nextLesson = next && next.lessonId !== lessonId ? index.lessonById.get(next.lessonId) : undefined;
  const grammarLinks = (part.grammarIds ?? []).flatMap((id) => {
    const g = index.grammarById.get(id);
    return g ? [g] : [];
  });
  const text = index.textById.get(lesson.textId);

  return (
    <>
      <p className="breadcrumb">
        <a href={link.lesson(lesson.id)}>← Lektion {lesson.number}: {lesson.title}</a>
      </p>
      <PageHeader title={part.title} lead={<Inline text={part.purpose} />} />
      <p className="step-context" data-testid="step-context">
        Lektion {lesson.number} · Schritt {idx + 1} von {lesson.parts?.length ?? 1} · <span data-state={pr.state}>{stepStatusText(pr)}</span>
      </p>
      <Meter done={pr.worked} total={pr.total} />

      {idx === 0 && text ? (
        <p className="notice" role="note">
          Lies zuerst den Text „<span lang="es" className="es">{text.titleEs}</span>“: <a href={link.lesson(lesson.id, 'text')}>Zum Text</a>. Fahre mit der Maus oder dem Finger über ein Wort, um es im Glossar nachzuschlagen.
        </p>
      ) : null}

      {part.explain.length > 0 ? (
        <section aria-labelledby="st-explain" className="step-explain">
          <h2 id="st-explain">Kurz erklärt</h2>
          {part.explain.map((b, i) => (
            <Block key={i} block={b} />
          ))}
          {grammarLinks.length > 0 ? (
            <p className="note">
              Mehr dazu: {grammarLinks.map((g, i) => (
                <span key={g.id}>{i > 0 ? ' · ' : ''}<a href={link.article(g.id)}>{g.title}</a></span>
              ))}
            </p>
          ) : null}
        </section>
      ) : null}

      {part.vocabIds.length > 0 ? (
        <section aria-labelledby="st-words">
          <h2 id="st-words">Wörter in diesem Schritt ({part.vocabIds.length})</h2>
          <WordsPanel vocabIds={part.vocabIds} caption={`Wörter des Schritts „${part.title}“`} />
        </section>
      ) : null}

      <section aria-labelledby="st-tasks">
        <h2 id="st-tasks">Aufgaben in diesem Schritt ({part.exerciseIds.length})</h2>
        <ol className="task-list">
          {part.exerciseIds.map((id) => {
            const ex = index.exerciseById.get(id);
            const meta = ex ? { id, revision: ex.revision, ...(ex.resetsProgressSince !== undefined ? { resetsProgressSince: ex.resetsProgressSince } : {}) } : undefined;
            if (!ex || !meta) return null;
            return (
              <li key={id} className="card task-card">
                <h3>
                  <a href={link.exercise(lesson.id, id)}>{ex.title}</a>
                  {checkIds.has(id) ? <span className="chip chip-check">Kurzer Check</span> : null}
                </h3>
                <StatusChips status={exerciseStatus(lp.records.get(id), meta)} />
              </li>
            );
          })}
        </ol>
        {startId ? (
          <p>
            <a className="btn btn-primary" href={link.exercise(lesson.id, startId)}>{startLabel}</a>
          </p>
        ) : null}
        <p className="note">Du kannst alles beliebig oft wiederholen. „Bearbeitet“ heißt nur, dass du die Aufgabe versucht hast – nicht, dass du den Stoff beherrschst.</p>
      </section>

      <div className="pager">
        {next ? (
          <a className="btn btn-quiet" href={link.step(next.lessonId, next.key)}>
            {nextLesson ? `Weiter: Lektion ${nextLesson.number} – ${stepTitle(index, next)}` : `Weiter: Schritt ${next.index + 1} – ${stepTitle(index, next)}`}
          </a>
        ) : (
          <a className="btn btn-quiet" href={link.learn()}>Zur Kursübersicht</a>
        )}
        {prevStep ? <a className="btn btn-quiet" href={link.step(prevStep.lessonId, prevStep.key)}>← Schritt {prevStep.index + 1}</a> : null}
      </div>
    </>
  );
}

