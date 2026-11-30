/**
 * Brücke zwischen Service-Worker-Adapter und Oberfläche: Die Oberfläche löst die Aktualisierung
 * erst aus, nachdem alle Eingaben gespeichert sind (siehe App.tsx).
 */
let handler: (() => Promise<void>) | null = null;

export function setUpdateHandler(fn: (() => Promise<void>) | null): void {
  handler = fn;
}

export async function applyUpdate(): Promise<void> {
  if (handler) await handler();
}
