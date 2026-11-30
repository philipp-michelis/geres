import { MAX_BACKUP_CHARS } from '../domain/backup.ts';

/** Datei-Adapter: Download einer Textdatei und Einlesen einer gewählten Datei (nur als Text, nie als HTML). */

export function downloadTextFile(filename: string, text: string, mime = 'application/json'): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Freigabe etwas später, damit der Download sicher gestartet ist.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export type ReadFileResult = { ok: true; text: string } | { ok: false; message: string };

export async function readFileAsText(file: File): Promise<ReadFileResult> {
  if (file.size > MAX_BACKUP_CHARS * 2) {
    return { ok: false, message: 'Die Datei ist zu groß für eine geres-Sicherung (Grenze: 10 MB). Es wurde nichts verändert.' };
  }
  try {
    return { ok: true, text: await file.text() };
  } catch {
    return { ok: false, message: 'Die Datei konnte nicht gelesen werden. Es wurde nichts verändert.' };
  }
}
