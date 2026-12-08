import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { courseIndex } from '../content/index.ts';
import { systemClock } from '../platform/clock.ts';
import { registerServiceWorker } from '../platform/sw.ts';
import { installFocusGuard, installKeyboardWatch } from '../platform/viewport.ts';
import { openIdbRepository } from '../platform/storage/idb-repository.ts';
import { MemoryRepository } from '../platform/storage/memory-repository.ts';
import { StorageError, type ProgressRepository } from '../platform/storage/repository.ts';
import { installActiveFieldTracking } from '../ui/active-field.ts';
import { App } from './App.tsx';
import { StoreProvider } from './StoreContext.tsx';
import { LearningStore } from './store.ts';
import { setUpdateHandler } from './updates.ts';
import { APP_VERSION, IS_PREVIEW } from './version.ts';
import './styles.css';

async function start() {
  installActiveFieldTracking();
  installKeyboardWatch();
  installFocusGuard();

  // Dauerhafter Speicher, sonst ehrlicher Notbetrieb im Arbeitsspeicher (mit Hinweis in der Oberfläche).
  let repo: ProgressRepository;
  let degradedReason: string | null = null;
  try {
    repo = await openIdbRepository();
  } catch (error) {
    repo = new MemoryRepository();
    degradedReason = error instanceof StorageError ? error.message : 'Der lokale Speicher ist nicht verfügbar.';
  }

  const store = new LearningStore({ repo, index: courseIndex, clock: systemClock, appVersion: APP_VERSION, degradedReason });
  await store.init();
  // Zeit für „fällig“ aktuell halten: im Minutentakt und wenn der Tab wieder sichtbar wird.
  window.setInterval(() => store.refreshNow(), 60_000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') store.refreshNow();
  });

  const root = document.getElementById('root');
  if (!root) throw new Error('Wurzelelement fehlt');
  createRoot(root).render(
    <StrictMode>
      <StoreProvider store={store} index={courseIndex}>
        <App />
      </StoreProvider>
    </StrictMode>,
  );

  // Service Worker erst nach dem Start: eine neue Version wird nur nach Bestätigung aktiv.
  // Einzeldatei-Vorschau (npm run build:preview): bewusst ohne Service Worker (unter file:// nicht ladbar).
  const handle = IS_PREVIEW
    ? { supported: false, applyUpdate: async () => undefined }
    : await registerServiceWorker({
        onOfflineReady: () => void store.markOfflineReady(APP_VERSION),
        onUpdateReady: () => store.markUpdateReady(),
        onError: (e) => store.markOfflineError(e instanceof Error ? e.message : 'Der Service Worker konnte nicht registriert werden.'),
      });
  await store.setOfflineSupport(handle.supported);
  setUpdateHandler(handle.applyUpdate);
}

void start();
