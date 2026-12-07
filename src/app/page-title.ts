import type { CourseIndex } from '../content/indexes.ts';
import { LESSON_SECTION_LABEL, type MineTab, type Route } from './router.ts';

export const APP_NAME = 'geres';

const MINE_LABEL: Record<MineTab, string> = {
  ueberblick: 'Überblick',
  wiederholungen: 'Wiederholungen',
  'eigene-texte': 'Eigene Texte',
  sicherung: 'Datensicherung',
  einstellungen: 'Einstellungen',
};

/**
 * Titel des Browser-Tabs je Seite. Ein sprechender Titel hilft Screenreader-Nutzenden und dem Verlauf des Browsers,
 * weil die App ein Ein-Seiten-Programm mit Hash-Routen ist (der Browser lädt beim Wechsel nicht neu).
 */
export function pageTitle(route: Route, index: CourseIndex): string {
  const lessonName = (lessonId: string): string => {
    const l = index.lessonById.get(lessonId);
    return l ? `Lektion ${l.number}` : 'Lektion';
  };
  const part = ((): string => {
    switch (route.name) {
      case 'learn':
        return 'Lernen';
      case 'lesson': {
        const l = index.lessonById.get(route.lessonId);
        if (!l) return 'Lektion nicht gefunden';
        if (route.exerciseId) {
          const ex = index.exerciseById.get(route.exerciseId);
          return `${ex ? ex.title : 'Aufgabe'} – ${lessonName(l.id)}`;
        }
        return `${lessonName(l.id)}: ${l.title} – ${LESSON_SECTION_LABEL[route.section]}`;
      }
      case 'step': {
        const l = index.lessonById.get(route.lessonId);
        const steps = l?.parts ?? [];
        const i = steps.findIndex((p) => p.key === route.stepKey);
        if (!l || i < 0) return 'Schritt nicht gefunden';
        return `Schritt ${i + 1} von ${steps.length}: ${steps[i]?.title ?? ''} – ${lessonName(l.id)}`;
      }
      case 'texts':
        return 'Texte';
      case 'text':
        return index.textById.get(route.textId)?.titleEs ?? 'Text nicht gefunden';
      case 'vocab':
        return 'Vokabeln';
      case 'review':
        return 'Vokabeln üben';
      case 'grammar':
        return 'Grammatik';
      case 'article':
        return index.grammarById.get(route.grammarId)?.title ?? 'Artikel nicht gefunden';
      case 'mine':
        return `Mein Lernen – ${MINE_LABEL[route.tab]}`;
      case 'notfound':
        return 'Seite nicht gefunden';
    }
  })();
  return `${part} · ${APP_NAME}`;
}
