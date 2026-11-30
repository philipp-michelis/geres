import type { ExerciseStatus } from '../domain/progress.ts';

/**
 * Bearbeitungsstand einer Aufgabe. Die vier Angaben bestehen nebeneinander und sind kein
 * Sprachniveau: bearbeitet · automatisch richtig · mit Hilfe gelöst · selbst eingeschätzt.
 */
export function StatusChips({ status }: { status: ExerciseStatus }) {
  if (status.outdated) {
    return (
      <ul className="chips" aria-label="Bearbeitungsstand">
        <li className="chip chip-warn">Aufgabe überarbeitet – erneut bearbeiten</li>
      </ul>
    );
  }
  const chips: { label: string; cls: string }[] = [];
  if (status.worked) chips.push({ label: 'Bearbeitet', cls: 'chip-neutral' });
  if (status.autoCorrect) chips.push({ label: 'Automatisch richtig', cls: 'chip-ok' });
  if (status.withHelp) chips.push({ label: 'Mit Hilfe gelöst', cls: 'chip-help' });
  if (status.selfAssessed) chips.push({ label: 'Selbst eingeschätzt', cls: 'chip-self' });
  if (chips.length === 0) chips.push({ label: 'Noch nicht bearbeitet', cls: 'chip-none' });
  return (
    <ul className="chips" aria-label="Bearbeitungsstand">
      {chips.map((c) => (
        <li key={c.label} className={`chip ${c.cls}`}>
          {c.label}
        </li>
      ))}
    </ul>
  );
}
