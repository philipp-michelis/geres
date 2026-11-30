/**
 * Service-Worker-Adapter (PWA). Eine neue Version wird erst auf ausdrückliche Bestätigung aktiv,
 * damit laufende Texteingaben nie ungefragt verworfen werden.
 */
export interface ServiceWorkerHooks {
  /** Erstinstallation abgeschlossen: App und alle Lektionen liegen im Cache. */
  onOfflineReady(): void;
  /** Eine neue App-Version wartet auf Aktivierung. */
  onUpdateReady(): void;
  onError(error: unknown): void;
}

export interface ServiceWorkerHandle {
  supported: boolean;
  /** Aktiviert die wartende Version und lädt neu. Nur nach gespeicherten Eingaben aufrufen. */
  applyUpdate(): Promise<void>;
}

export async function registerServiceWorker(hooks: ServiceWorkerHooks): Promise<ServiceWorkerHandle> {
  if (!import.meta.env.PROD || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return { supported: false, applyUpdate: async () => undefined };
  }
  try {
    const { registerSW } = await import('virtual:pwa-register');
    const update = registerSW({
      immediate: true,
      onOfflineReady: () => hooks.onOfflineReady(),
      onNeedRefresh: () => hooks.onUpdateReady(),
      onRegisterError: (error) => hooks.onError(error),
    });
    return {
      supported: true,
      applyUpdate: async () => {
        // workbox-window lädt nur neu, wenn die Seite schon beim Laden kontrolliert war. Damit auch eine seit der
        // Erstinstallation offene Seite nach der Bestätigung die neue Version bekommt, laden wir bei der
        // Übernahme durch den neuen Service Worker selbst neu – registriert erst NACH der Bestätigung.
        const reloadOnce = () => {
          navigator.serviceWorker.removeEventListener('controllerchange', reloadOnce);
          window.location.reload();
        };
        navigator.serviceWorker.addEventListener('controllerchange', reloadOnce);
        await update(true);
      },
    };
  } catch (error) {
    hooks.onError(error);
    return { supported: false, applyUpdate: async () => undefined };
  }
}
