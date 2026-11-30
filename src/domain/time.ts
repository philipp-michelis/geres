/**
 * Zeit wird immer als Parameter übergeben (nie über die Systemuhr gelesen), damit
 * Fälligkeiten und Tageswechsel in Tests reproduzierbar sind.
 */
export interface TimeContext {
  /** Zeitpunkt in Millisekunden seit 1970 (UTC). */
  now: number;
  /** Minuten, die zur UTC-Zeit addiert werden, um die lokale Zeit zu erhalten (CET: +60). */
  tzOffsetMin: number;
}

export const MINUTE = 60_000;
export const DAY = 86_400_000;

/** Beginn des lokalen Kalendertags, in dem `ts` liegt (als UTC-Millisekunden). */
export function startOfLocalDay(ts: number, tzOffsetMin: number): number {
  const local = ts + tzOffsetMin * MINUTE;
  return Math.floor(local / DAY) * DAY - tzOffsetMin * MINUTE;
}
