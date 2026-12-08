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

/* ------------------------------------------------------------------------------------------------------------------
 * Fokus nicht unter festen Leisten
 *
 * `scroll-padding` (styles.css) reicht nicht in jeder Engine: Firefox scrollt beim Tabben nicht, solange das Element
 * noch im Layout-Viewport liegt – auch wenn die untere Navigation es verdeckt (in der CI mit breiteren Systemschriften
 * gemessen: 8 px Überlappung). Dieser Wächter misst nach dem Browser-Scrollen und korrigiert nur bei Tastaturbedienung.
 * ---------------------------------------------------------------------------------------------------------------- */

export interface FocusRect {
  top: number;
  bottom: number;
  /** Unterkante der festen/klebenden Kopfzeile (0, wenn sie nicht verdeckt). */
  headerBottom: number;
  /** Oberkante der festen unteren Navigation (Fensterhöhe, wenn es keine gibt). */
  navTop: number;
}

/** Luft zwischen fokussiertem Element und Leiste in Pixeln. */
export const FOCUS_GAP = 8;

/**
 * Wie weit (in Pixeln, positiv = nach unten) muss gescrollt werden, damit das Element nicht unter Kopfzeile oder
 * Navigation liegt? Ist das Element höher als der freie Bereich, bleibt sein Anfang sichtbar.
 */
export function focusScrollDelta(r: FocusRect): number {
  if (r.top < r.headerBottom) return Math.round(r.top - r.headerBottom - FOCUS_GAP);
  if (r.bottom > r.navTop) {
    const needed = r.bottom - r.navTop + FOCUS_GAP;
    const room = r.top - (r.headerBottom + FOCUS_GAP); // so weit darf es hoch, ohne mit dem Anfang unter den Kopf zu geraten
    return Math.round(Math.max(0, Math.min(needed, room)));
  }
  return 0;
}

let guardStarted = false;
let keyboardDriven = false;

function fixedBars(): { headerBottom: number; navTop: number } {
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('.main-nav');
  const headerBottom = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom : 0;
  const navStyle = nav ? getComputedStyle(nav) : null;
  const navTop = nav && navStyle && navStyle.position === 'fixed' && navStyle.display !== 'none' ? nav.getBoundingClientRect().top : window.innerHeight;
  return { headerBottom, navTop };
}

/** Einmal beim Start. Wirkt nur, wenn zuletzt die Tastatur (nicht Maus/Touch) bedient wurde. */
export function installFocusGuard(): void {
  if (guardStarted || typeof document === 'undefined') return;
  guardStarted = true;
  document.addEventListener('keydown', () => { keyboardDriven = true; }, true);
  document.addEventListener('pointerdown', () => { keyboardDriven = false; }, true);
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!keyboardDriven || !(el instanceof HTMLElement) || el === document.body) return;
    // Erst messen, wenn der Browser sein eigenes Fokus-Scrollen beendet hat.
    window.requestAnimationFrame(() => {
      if (document.activeElement !== el || el.closest('.main-nav, .site-header, .skip-link, .chars-floating, .glossary-panel')) return;
      const b = el.getBoundingClientRect();
      const { headerBottom, navTop } = fixedBars();
      const dy = focusScrollDelta({ top: b.top, bottom: b.bottom, headerBottom, navTop });
      if (dy !== 0) window.scrollBy({ top: dy, behavior: 'instant' });
    });
  });
}
