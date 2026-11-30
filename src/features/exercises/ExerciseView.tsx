import { exerciseStatus } from '../../domain/progress.ts';
import { useAppState, useCourse } from '../../app/StoreContext.tsx';
import { link } from '../../app/router.ts';
import { Inline } from '../../ui/Inline.tsx';
import { StatusChips } from '../../ui/StatusChips.tsx';
import { ChoiceBody, GapBody, OrderBody, ShortBody } from './ClosedExercises.tsx';
import { SpeakBody, WriteBody } from './FreeExercises.tsx';

const TYPE_LABEL: Record<string, string> = {
  choice: 'Auswahl',
  gap: 'Lückentext',
  short: 'Kurzantwort',
  order: 'Satzordnung',
  write: 'Schreiben',
  speak: 'Sprechen (Selbstübung)',
};

/**
 * Eine Aufgabe – dieselbe Komponente und derselbe Lernstand in Lektion, Grammatikartikel und
 * „Mein Lernen“. Wichtig: `key={exerciseId}` beim Einbinden, damit lokale Eingaben nicht wandern.
 */
export function ExerciseView({ exerciseId, level = 2, showLessonLink = false }: { exerciseId: string; level?: 2 | 3; showLessonLink?: boolean }) {
  const index = useCourse();
  const { known } = useAppState();
  const exercise = index.exerciseById.get(exerciseId);
  if (!exercise) return <p className="feedback feedback-bad">Diese Aufgabe gibt es im aktuellen Kurs nicht.</p>;
  const lesson = index.lessonById.get(exercise.lessonId);
  const record = known.exercises.find((e) => e.exerciseId === exerciseId);
  const status = exerciseStatus(record, { id: exercise.id, revision: exercise.revision, ...(exercise.resetsProgressSince !== undefined ? { resetsProgressSince: exercise.resetsProgressSince } : {}) });
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <article className="exercise" aria-labelledby={`ex-title-${exercise.id}`}>
      <header>
        <p className="exercise-type">{TYPE_LABEL[exercise.type]}</p>
        <Heading id={`ex-title-${exercise.id}`}>{exercise.title}</Heading>
        <StatusChips status={status} />
        <p className="goal">
          <strong>Lernziel:</strong> <Inline text={exercise.goal} />
        </p>
        {showLessonLink && lesson ? (
          <p className="note">
            Aus <a href={link.lesson(lesson.id)}>Lektion {lesson.number}: {lesson.title}</a>
          </p>
        ) : null}
      </header>
      <p className="prompt">
        <Inline text={exercise.prompt} />
      </p>
      {exercise.type === 'choice' ? <ChoiceBody exercise={exercise} /> : null}
      {exercise.type === 'gap' ? <GapBody exercise={exercise} /> : null}
      {exercise.type === 'short' ? <ShortBody exercise={exercise} /> : null}
      {exercise.type === 'order' ? <OrderBody exercise={exercise} /> : null}
      {exercise.type === 'write' ? <WriteBody exercise={exercise} /> : null}
      {exercise.type === 'speak' ? <SpeakBody exercise={exercise} /> : null}
    </article>
  );
}
