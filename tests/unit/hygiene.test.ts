import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Inhalte und Importe sind Daten: Es darf keinen Weg geben, sie als HTML oder Code auszuführen.
 */
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [p] : [];
  });
}

describe('keine HTML-/Code-Injektionspfade im Quellcode', () => {
  const root = new URL('../../src', import.meta.url).pathname;
  const sources = files(root).map((p) => [p, readFileSync(p, 'utf8')] as const);
  const forbidden = [/dangerouslySetInnerHTML/, /\.innerHTML\b/, /\.outerHTML\b/, /insertAdjacentHTML/, /document\.write/, /\beval\s*\(/, /new Function\s*\(/];
  it.each(forbidden.map((r) => [String(r), r] as const))('verboten: %s', (_name, re) => {
    const hits = sources.filter(([, text]) => re.test(text)).map(([p]) => p);
    expect(hits).toEqual([]);
  });
  it('findet überhaupt Quelldateien (Test ist nicht leer)', () => {
    expect(sources.length).toBeGreaterThan(30);
  });
});

describe('keine Drittanbieter-Aufrufe im Lernkern', () => {
  it('Quellcode und index.html enthalten keine externen URLs', () => {
    const root = new URL('../../src', import.meta.url).pathname;
    const texts = [...files(root).map((p) => readFileSync(p, 'utf8')), readFileSync(new URL('../../index.html', import.meta.url), 'utf8')];
    const external = texts.flatMap((t) => [...t.matchAll(/https?:\/\/[^\s'"`)<>]+/g)].map((m) => m[0]));
    // Erlaubt sind nur reine Namensraum-/Verweis-URLs ohne Aufruf (XML-Namespace, Planungs-Verweise in Kommentaren).
    const calls = external.filter((u) => !/^https?:\/\/(www\.w3\.org|localhost|x\b)/.test(u));
    expect(calls).toEqual([]);
  });
});
