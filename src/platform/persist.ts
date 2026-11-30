/** Persistenter Speicher: eine Ergänzung zum Export, kein Ersatz dafür. */
export interface StorageStatus {
  supported: boolean;
  persisted: boolean | null;
  usage?: number;
  quota?: number;
}

export async function getStorageStatus(): Promise<StorageStatus> {
  const s = typeof navigator !== 'undefined' ? navigator.storage : undefined;
  if (!s) return { supported: false, persisted: null };
  try {
    const persisted = s.persisted ? await s.persisted() : null;
    const est = s.estimate ? await s.estimate() : undefined;
    return { supported: true, persisted, ...(est?.usage !== undefined ? { usage: est.usage } : {}), ...(est?.quota !== undefined ? { quota: est.quota } : {}) };
  } catch {
    return { supported: true, persisted: null };
  }
}

/** Fragt den Browser nach persistentem Speicher. Der Browser darf ablehnen; das Ergebnis wird ehrlich gemeldet. */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
