import { useSyncExternalStore } from 'react';
import { parseRoute, type Route } from './router.ts';

function subscribe(cb: () => void): () => void {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

const getHash = () => window.location.hash;

/** Aktuelle Route; reagiert auf Hash-Änderungen (Navigation, Zurück-Taste, Neuladen). */
export function useHash(): string {
  return useSyncExternalStore(subscribe, getHash, () => '');
}

export function useRoute(): Route {
  return parseRoute(useHash());
}

/** Wechselt programmatisch zu einer Adresse (nach einer Aktion, z. B. Wiederholung gestartet). */
export function navigateTo(hash: string): void {
  window.location.hash = hash;
}
