import type { TimeContext } from '../domain/time.ts';

/** Die einzige Stelle, an der die Systemuhr gelesen wird. Tests übergeben stattdessen eine eigene Uhr. */
export type Clock = () => TimeContext;

export const systemClock: Clock = () => ({
  now: Date.now(),
  // getTimezoneOffset liefert „UTC minus lokal“; die Domäne erwartet „lokal minus UTC“.
  tzOffsetMin: -new Date().getTimezoneOffset(),
});

export function fixedClock(now: number, tzOffsetMin = 60): Clock {
  return () => ({ now, tzOffsetMin });
}

export function generateId(prefix: string): string {
  const uuid = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${uuid.slice(0, 18)}`;
}
