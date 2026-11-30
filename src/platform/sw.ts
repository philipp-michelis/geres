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
    return { supported: true, applyUpdate: () => update(true) };
  } catch (error) {
    hooks.onError(error);
    return { supported: false, applyUpdate: async () => undefined };
  }
}
