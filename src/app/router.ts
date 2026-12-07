/**
 * Minimaler Hash-Router. Hash-Routing funktioniert unter dem Unterpfad /geres/ ohne serverseitige
 * Umleitung (GitHub Pages) und bei direktem Aufruf und Neuladen jeder Seite.
 *
 *   #/lernen                                  Kursübersicht
 *   #/lernen/<lektion>[/<abschnitt>[/<aufgabe>]]
 *   #/lernen/<lektion>/schritt/<schritt>      Lernschritt einer Lektion (Erklärung, Wörter, Aufgaben)
 *   #/texte[/<text>]
 *   #/vokabeln                                Wortschatz        #/vokabeln/ueben  Wiederholung
 *   #/grammatik[/<artikel>]
 *   #/mein-lernen[/<tab>]
 */
export type LessonSection = 'ziele' | 'text' | 'grammatik' | 'woerter' | 'aufgaben';
export const LESSON_SECTIONS: readonly LessonSection[] = ['ziele', 'text', 'grammatik', 'woerter', 'aufgaben'];

export const LESSON_SECTION_LABEL: Record<LessonSection, string> = {
  ziele: 'Ziele',
  text: 'Text',
  grammatik: 'Grammatik',
  woerter: 'Wörter',
  aufgaben: 'Aufgaben',
};

export type MineTab = 'ueberblick' | 'wiederholungen' | 'eigene-texte' | 'sicherung' | 'einstellungen';
export const MINE_TABS: readonly MineTab[] = ['ueberblick', 'wiederholungen', 'eigene-texte', 'sicherung', 'einstellungen'];

export type Route =
  | { name: 'learn' }
  | { name: 'lesson'; lessonId: string; section: LessonSection; exerciseId?: string }
  | { name: 'step'; lessonId: string; stepKey: string }
  | { name: 'texts' }
  | { name: 'text'; textId: string }
  | { name: 'vocab' }
  | { name: 'review' }
  | { name: 'grammar' }
  | { name: 'article'; grammarId: string }
  | { name: 'mine'; tab: MineTab }
  | { name: 'notfound'; hash: string };

export type AreaKey = 'learn' | 'texts' | 'vocab' | 'grammar' | 'mine';

export function areaOf(route: Route): AreaKey | null {
  switch (route.name) {
    case 'learn':
    case 'lesson':
    case 'step':
      return 'learn';
    case 'texts':
    case 'text':
      return 'texts';
    case 'vocab':
    case 'review':
      return 'vocab';
    case 'grammar':
    case 'article':
      return 'grammar';
    case 'mine':
      return 'mine';
    default:
      return null;
  }
}

function seg(hash: string): string[] {
  const clean = hash.replace(/^#\/?/, '').split('?')[0] ?? '';
  return clean
    .split('/')
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });
}

export function parseRoute(hash: string): Route {
  const [area, a, b, c] = seg(hash);
  switch (area) {
    case undefined:
    case 'lernen':
      if (!a) return { name: 'learn' };
      if (b === 'schritt') return c ? { name: 'step', lessonId: a, stepKey: c } : { name: 'notfound', hash };
      if (b !== undefined && !(LESSON_SECTIONS as readonly string[]).includes(b)) return { name: 'notfound', hash };
      return {
        name: 'lesson',
        lessonId: a,
        section: (b as LessonSection | undefined) ?? 'ziele',
        ...(c && b === 'aufgaben' ? { exerciseId: c } : {}),
      };
    case 'texte':
      return a ? { name: 'text', textId: a } : { name: 'texts' };
    case 'vokabeln':
      if (a === 'ueben') return { name: 'review' };
      return a ? { name: 'notfound', hash } : { name: 'vocab' };
    case 'grammatik':
      return a ? { name: 'article', grammarId: a } : { name: 'grammar' };
    case 'mein-lernen':
      if (!a) return { name: 'mine', tab: 'ueberblick' };
      return (MINE_TABS as readonly string[]).includes(a) ? { name: 'mine', tab: a as MineTab } : { name: 'notfound', hash };
    default:
      return { name: 'notfound', hash };
  }
}

const enc = encodeURIComponent;

export function toHash(route: Route): string {
  switch (route.name) {
    case 'learn':
      return '#/lernen';
    case 'lesson': {
      const base = `#/lernen/${enc(route.lessonId)}`;
      if (route.section === 'ziele') return base;
      return `${base}/${route.section}${route.exerciseId ? `/${enc(route.exerciseId)}` : ''}`;
    }
    case 'step':
      return `#/lernen/${enc(route.lessonId)}/schritt/${enc(route.stepKey)}`;
    case 'texts':
      return '#/texte';
    case 'text':
      return `#/texte/${enc(route.textId)}`;
    case 'vocab':
      return '#/vokabeln';
    case 'review':
      return '#/vokabeln/ueben';
    case 'grammar':
      return '#/grammatik';
    case 'article':
      return `#/grammatik/${enc(route.grammarId)}`;
    case 'mine':
      return route.tab === 'ueberblick' ? '#/mein-lernen' : `#/mein-lernen/${route.tab}`;
    case 'notfound':
      return '#/lernen';
  }
}

/** Kurzformen für Verweise in der Oberfläche. */
export const link = {
  learn: () => toHash({ name: 'learn' }),
  lesson: (lessonId: string, section: LessonSection = 'ziele') => toHash({ name: 'lesson', lessonId, section }),
  step: (lessonId: string, stepKey: string) => toHash({ name: 'step', lessonId, stepKey }),
  exercise: (lessonId: string, exerciseId: string) => toHash({ name: 'lesson', lessonId, section: 'aufgaben', exerciseId }),
  texts: () => toHash({ name: 'texts' }),
  text: (textId: string) => toHash({ name: 'text', textId }),
  vocab: () => toHash({ name: 'vocab' }),
  review: () => toHash({ name: 'review' }),
  grammar: () => toHash({ name: 'grammar' }),
  article: (grammarId: string) => toHash({ name: 'article', grammarId }),
  mine: (tab: MineTab = 'ueberblick') => toHash({ name: 'mine', tab }),
};
