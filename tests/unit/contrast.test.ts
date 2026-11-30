import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Prüft die Kontraste der Farbvariablen aus src/app/styles.css (WCAG 2.1: Text ≥ 4,5:1, Bedienelemente ≥ 3:1). */
const css = readFileSync(new URL('../../src/app/styles.css', import.meta.url), 'utf8');
const vars = new Map([...css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1] as string, m[2] as string]));

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
const v = (name: string): string => {
  const c = vars.get(name);
  if (!c) throw new Error(`Variable --${name} fehlt`);
  return c;
};

describe('Farbkontraste', () => {
  const text: [string, string, string][] = [
    ['ink', 'bg', 'Fließtext auf Hintergrund'],
    ['ink', 'surface', 'Fließtext auf Fläche'],
    ['ink-soft', 'bg', 'Nebentext auf Hintergrund'],
    ['ink-soft', 'surface', 'Nebentext auf Fläche'],
    ['ink-soft', 'surface-alt', 'Nebentext auf Zusatzfläche'],
    ['primary', 'bg', 'Links/Überschriften'],
    ['primary', 'primary-soft', 'aktiver Reiter'],
    ['primary-ink', 'primary', 'Text auf Primärschaltfläche'],
    ['accent', 'bg', 'Akzenttext'],
    ['accent', 'accent-soft', 'Akzent auf Akzentfläche'],
    ['ok', 'ok-soft', 'Erfolg'],
    ['warn', 'warn-soft', 'Hinweis'],
    ['bad', 'bad-soft', 'Fehler'],
    ['bad', 'surface', 'Fehler auf Fläche'],
    ['ink', 'accent-soft', 'Tipp-Box'],
  ];
  it.each(text)('%s auf %s ≥ 4,5:1 (%s)', (fg, bg) => {
    expect(ratio(v(fg), v(bg))).toBeGreaterThanOrEqual(4.5);
  });

  it('Fokusumriss ≥ 3:1 gegen Hintergrund und Flächen', () => {
    for (const bg of ['bg', 'surface', 'surface-alt', 'primary-soft']) {
      expect(ratio(v('focus'), v(bg)), bg).toBeGreaterThanOrEqual(3);
    }
  });
});
