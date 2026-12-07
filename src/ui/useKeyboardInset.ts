import { useSyncExternalStore } from 'react';
import { getKeyboardInset, subscribeKeyboardInset } from '../platform/viewport.ts';

/** Höhe der Bildschirmtastatur in Pixeln (0 = nicht erkennbar/geschlossen). */
export function useKeyboardInset(): number {
  return useSyncExternalStore(subscribeKeyboardInset, getKeyboardInset, () => 0);
}
