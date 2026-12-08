import { useEffect, useRef, useState } from 'react';
import { CourseOverview, LessonView, StepView } from '../features/learn/LearnPages.tsx';
import { ArticlePage, GrammarPage } from '../features/grammar/GrammarPages.tsx';
import { MinePage } from '../features/my-learning/MinePage.tsx';
import { TextPage, TextsPage } from '../features/texts/TextsPages.tsx';
import { ReviewPage } from '../features/vocab/ReviewPage.tsx';
import { VocabPage } from '../features/vocab/VocabPage.tsx';
import { FocusLink } from '../ui/FocusLink.tsx';
import { PageHeader } from '../ui/PageHeader.tsx';
import { areaOf, link, type AreaKey, type Route } from './router.ts';
import { useAppState, useCourse, useStore } from './StoreContext.tsx';
import { pageTitle } from './page-title.ts';
import { applyUpdate } from './updates.ts';
import { IS_PREVIEW } from './version.ts';
import { useHash, useRoute } from './useRoute.ts';

const NAV: { key: AreaKey; label: string; href: string }[] = [
  { key: 'learn', label: 'Lernen', href: link.learn() },
  { key: 'texts', label: 'Texte', href: link.texts() },
  { key: 'vocab', label: 'Vokabeln', href: link.vocab() },
  { key: 'grammar', label: 'Grammatik', href: link.grammar() },
  { key: 'mine', label: 'Mein Lernen', href: link.mine() },
];

function Banners() {
  const store = useStore();
  const { storage, save, offline } = useAppState();
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  async function update() {
    setUpdating(true);
    setUpdateMsg(null);
    // Erst alle Eingaben sichern; nur wenn das gelingt, wird die neue Version aktiviert.
    const ok = await store.flushAll();
    if (!ok) {
      setUpdateMsg('Die Aktualisierung wurde zurückgestellt: Nicht alle Eingaben konnten gespeichert werden. Sichere sie zuerst (siehe Hinweis oben).');
      setUpdating(false);
      return;
    }
    try {
      await applyUpdate();
    } catch {
      setUpdateMsg('Die Aktualisierung ist fehlgeschlagen. Deine Daten sind unverändert.');
      setUpdating(false);
    }
  }

  return (
    <div className="banners">
      {IS_PREVIEW ? (
        <div className="banner banner-info" role="note" data-testid="preview-banner">
          <strong>Vorschau-Version.</strong> Zum Ausprobieren der Oberfläche. Hier gibt es keinen Offline-Betrieb, und Datei-Downloads (Export) können vom Browserfenster blockiert werden. Ob dein Stand gespeichert wird, zeigt der Hinweis „Gespeichert um …“ bzw. ein Warnbanner.
        </div>
      ) : null}
      {storage.degradedReason ? (
        <div className="banner banner-warn" role="alert">
          <strong>Dein Lernstand wird nicht dauerhaft gespeichert.</strong> {storage.degradedReason} Du kannst trotzdem lernen, aber ohne Export geht alles beim Schließen verloren.{' '}
          <a href={link.mine('sicherung')}>Zur Datensicherung</a>
        </div>
      ) : null}
      {save.state === 'error' ? (
        <div className="banner banner-bad" role="alert" data-testid="save-error">
          <strong>Speichern fehlgeschlagen.</strong> {save.message} Es wurde nichts als gespeichert angezeigt, das nicht gespeichert ist. <a href={link.mine('sicherung')}>Datensicherung</a>
        </div>
      ) : null}
      {storage.skipped > 0 ? (
        <div className="banner banner-warn" role="status">
          {storage.skipped} gespeicherte Datensätze konnten nicht gelesen werden und wurden übersprungen (nicht gelöscht).
        </div>
      ) : null}
      {offline.updateReady ? (
        <div className="banner banner-info" role="status" data-testid="update-banner">
          <strong>Eine neue Version von geres ist bereit.</strong> Deine Eingaben werden vor der Aktualisierung gespeichert.{' '}
          <button type="button" className="btn btn-small btn-primary" onClick={() => void update()} disabled={updating}>
            Jetzt aktualisieren
          </button>
          {updateMsg ? <p>{updateMsg}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

function NotFound({ route }: { route: Extract<Route, { name: 'notfound' }> }) {
  return (
    <>
      <PageHeader title="Seite nicht gefunden" />
      <p>
        Zu «{route.hash || '#'}» gibt es keine Seite. <a href={link.learn()}>Zur Kursübersicht</a>
      </p>
    </>
  );
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'learn':
      return <CourseOverview />;
    case 'lesson':
      return <LessonView key={route.lessonId} lessonId={route.lessonId} section={route.section} exerciseId={route.exerciseId} />;
    case 'step':
      return <StepView key={`${route.lessonId}/${route.stepKey}`} lessonId={route.lessonId} stepKey={route.stepKey} />;
    case 'texts':
      return <TextsPage />;
    case 'text':
      return <TextPage textId={route.textId} />;
    case 'vocab':
      return <VocabPage />;
    case 'review':
      return <ReviewPage />;
    case 'grammar':
      return <GrammarPage />;
    case 'article':
      return <ArticlePage grammarId={route.grammarId} />;
    case 'mine':
      return <MinePage tab={route.tab} />;
    case 'notfound':
      return <NotFound route={route} />;
  }
}

export function App() {
  const route = useRoute();
  const hash = useHash();
  const { phase, offline } = useAppState();
  const index = useCourse();
  const area = areaOf(route);
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  // Ein sprechender Tab-Titel je Seite (Verlauf, Screenreader).
  useEffect(() => {
    document.title = pageTitle(route, index);
  }, [route, index]);

  // Beim Seitenwechsel: nach oben und Fokus auf den Hauptbereich (Tastatur und Screenreader).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  }, [hash]);

  return (
    <div className="app">
      <FocusLink targetId="main">Zum Inhalt springen</FocusLink>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href={link.learn()} title="Zur Kursübersicht">
            <span className="brand-mark" aria-hidden="true">g</span>
            <span className="brand-name">geres</span>
          </a>
          <nav className="main-nav" aria-label="Hauptnavigation">
            <ul>
              {NAV.map((n) => (
                <li key={n.key}>
                  <a href={n.href} aria-current={area === n.key ? 'page' : undefined}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {offline.ready ? <span className="offline-pill" title="App und Lektionen sind auf diesem Gerät gespeichert">Offline bereit</span> : null}
        </div>
      </header>
      <Banners />
      <main id="main" ref={mainRef} tabIndex={-1} className="main">
        {phase === 'loading' ? <p role="status">Lade deinen Lernstand …</p> : <Screen route={route} />}
      </main>
      <footer className="site-footer">
        <p>
          geres · A1-Einstiegsmodul (vier Lektionen) · Inhalte KI-unterstützt verfasst, noch nicht von Muttersprachlern oder Lehrkräften geprüft · Lernstand nur lokal auf diesem Gerät
        </p>
      </footer>
    </div>
  );
}
