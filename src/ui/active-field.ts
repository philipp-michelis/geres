/**
 * Merkt sich das zuletzt fokussierte spanische Eingabefeld, damit die Zeichenleiste (á é í ó ú ü ñ ¿ ¡)
 * am Cursor einfügen kann – auch per Touch und Tastatur. Felder markieren sich mit `data-es-input`.
 */
let active: HTMLInputElement | HTMLTextAreaElement | null = null;
let installed = false;

export function installActiveFieldTracking(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('focusin', (e) => {
    const t = e.target;
    if ((t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) && t.hasAttribute('data-es-input')) active = t;
  });
}

export function getActiveField(): HTMLInputElement | HTMLTextAreaElement | null {
  return active && document.contains(active) ? active : null;
}

/** Fügt Text am Cursor ein und löst ein echtes `input`-Ereignis aus, damit React-Zustände mitgehen. */
export function insertAtCursor(el: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  const next = el.value.slice(0, start) + text + el.value.slice(end);
  if (setter) setter.call(el, next);
  else el.value = next;
  el.focus();
  el.setSelectionRange(start + text.length, start + text.length);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
