import type { Course } from '../domain/content-types.ts';
import { buildIndex, type CourseIndex } from './indexes.ts';
import { exercisesL01 } from './course/l01.ts';
import { exercisesL02 } from './course/l02.ts';
import { exercisesL03 } from './course/l03.ts';
import { exercisesL04 } from './course/l04.ts';
import { lesson01, textL01 } from './course/l01.ts';
import { lesson02, textL02 } from './course/l02.ts';
import { lesson03, textL03 } from './course/l03.ts';
import { lesson04, textL04 } from './course/l04.ts';
import { grammarArtikel, grammarFragen, grammarPlural, grammarSer } from './grammar/g1-g4.ts';
import { grammarGustar, grammarHayEstar, grammarPraesens, grammarZahlen } from './grammar/g5-g8.ts';
import { vocabL01 } from './vocab/l01.ts';
import { vocabL02 } from './vocab/l02.ts';
import { vocabL03 } from './vocab/l03.ts';
import { vocabL04 } from './vocab/l04.ts';

/**
 * Der Kurs. Die Inhalte sind neu verfasst (siehe `rights` und `review` je Lektion);
 * die ersten vier Lektionen sind ein A1-EINSTIEGSMODUL, kein vollständiger A1-Kurs.
 */
export const COURSE_ID = 'geres-course-es-de';
export const CONTENT_VERSION = '0.1.0';

export const course: Course = {
  id: COURSE_ID,
  title: 'Spanisch für Deutschsprachige',
  contentVersion: CONTENT_VERSION,
  language: { learning: 'es', instruction: 'de' },
  modules: [
    {
      id: 'geres-module-a1-einstieg',
      title: 'A1-Einstieg',
      description: 'Vier zusammenhängende Lektionen: sich vorstellen, ein Zimmer beschreiben, Termine vereinbaren und Freizeit planen.',
      scopeNote: 'Dies ist ein Einstiegsmodul mit vier Lektionen, kein vollständiger A1-Kurs und kein Sprachzertifikat.',
      lessonIds: [lesson01.id, lesson02.id, lesson03.id, lesson04.id],
    },
  ],
  lessons: [lesson01, lesson02, lesson03, lesson04],
  texts: [textL01, textL02, textL03, textL04],
  vocab: [...vocabL01, ...vocabL02, ...vocabL03, ...vocabL04],
  grammar: [grammarSer, grammarFragen, grammarArtikel, grammarPlural, grammarHayEstar, grammarPraesens, grammarZahlen, grammarGustar],
  exercises: [...exercisesL01, ...exercisesL02, ...exercisesL03, ...exercisesL04],
  lexicalAllowlist: [
    {
      tokens: ['lukas', 'marta', 'elena', 'ana', 'madrid', 'valencia', 'berlín', 'hamburgo'],
      reason: 'Eigennamen der Figuren und Orte. (Die Etiketten „Habitación A/B“ werden gesondert ausgenommen.)',
    },
    {
      tokens: ['ustedes', 'día'],
      reason: 'Wörter, die ausschließlich im Grammatikartikel erklärt werden (Varietätenhinweis bzw. Genus-Ausnahme), nicht aktiv geübt.',
    },
    {
      tokens: ['lunes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
      reason: 'Wochentage stehen nur in der Übersichtstabelle von geres-grammar-zahlen-uhrzeit (zur Orientierung, ohne Übung); als Wörter kommen im Kurs nur martes und sábado vor. Aktive Vokabeln folgen im A1-Ausbau.',
    },
    {
      tokens: ['tu', 'si', 'mi', 'que', 'esta', 'el', 'bueno'],
      reason: 'Kontrastwörter in Akzentwarnungen (tu, si, mi, que, esta, el) und ein Variantenhinweis (bueno); sie werden genannt, nicht aktiv geübt.',
    },
  ],
};

export const courseIndex: CourseIndex = buildIndex(course);
