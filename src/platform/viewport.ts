/**
 * Bildschirmtastatur: Browser melden sie nicht direkt. Auf Smartphones verkleinert sie aber den sichtbaren
 * Bereich (`visualViewport`), ohne dass sich das Layout-Viewport ändert – feste Leisten am unteren Rand liegen
 * dann hinter der Tastatur. Dieses Modul berechnet, wie viele Pixel unten verdeckt sind.
 *
 * Nur auf echten Geräten prüfbar (siehe docs/DEVELOPMENT.md, „Offene Prüfungen“); die Berechnung selbst ist getestet.
 */

export interface ViewportMetrics {
  /** `window.innerHeight` (Layout-Viewport). */
  layoutHeight: number;
  /** `visualViewport.height`. */
  visualHeight: number;
  /** `visualViewport.offsetTop`. */
  visualOffsetTop: number;
  /** `visualViewport.scale` (Pinch-Zoom verkleinert den sichtbaren Bereich ebenfalls, ist aber keine Tastatur). */
  scale: number;
  /** Ein Eingabefeld hat den Fokus. */
  editableFocused: boolean;
}

/** Ab dieser verdeckten Höhe gilt die Tastatur als offen (kleinere Änderungen sind Browserleisten). */
export const KEYBOARD_MIN_INSET = 150;

/** Verdeckte Höhe am unteren Rand in Pixeln; 0, wenn keine Tastatur erkennbar ist. */
export function keyboardInset(m: ViewportMetrics): number {
  if (!m.editableFocused || m.scale > 1.01) return 0;
  const covered = Math.round(m.layoutHeight - m.visualHeight - m.visualOffsetTop);
  return covered >= KEYBOARD_MIN_INSET ? covered : 0;
}

let inset = 0;
let started = false;
const listeners = new Set<() => void>();

function isEditable(el: Element | null): boolean {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return !['button', 'checkbox', 'radio', 'submit', 'reset', 'range', 'file', 'color', 'image'].includes(el.type);
  return el instanceof HTMLElement && el.isContentEditable;
}

function measure(): void {
  const vv = window.visualViewport;
  const next = vv
    ? keyboardInset({ layoutHeight: window.innerHeight, visualHeight: vv.height, visualOffsetTop: vv.offsetTop, scale: vv.scale, editableFocused: isEditable(document.activeElement) })
    : 0;
  if (next === inset) return;
  inset = next;
  // Für CSS: untere Navigation ausblenden, solange die Tastatur offen ist (sie läge sonst über den Eingabefeldern).
  if (inset > 0) document.documentElement.dataset['keyboard'] = 'open';
  else delete document.documentElement.dataset['keyboard'];
  for (const l of listeners) l();
}

/** Beginnt die Beobachtung (einmal beim Start). Ohne `visualViewport` bleibt der Wert 0 und die Seite unverändert. */
export function installKeyboardWatch(): void {
  if (started || typeof window === 'undefined' || !window.visualViewport) return;
  started = true;
  window.visualViewport.addEventListener('resize', measure);
  window.visualViewport.addEventListener('scroll', measure);
  document.addEventListener('focusin', measure);
  document.addEventListener('focusout', () => window.setTimeout(measure, 50));
}

export function subscribeKeyboardInset(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export const getKeyboardInset = (): number => inset;
