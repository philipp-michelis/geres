import { describe, expect, it } from 'vitest';
import { link, parseRoute, toHash, type Route } from './router.ts';

describe('Hash-Router', () => {
  it('leerer Hash und #/ führen zur Kursübersicht', () => {
    expect(parseRoute('')).toEqual({ name: 'learn' });
    expect(parseRoute('#')).toEqual({ name: 'learn' });
    expect(parseRoute('#/')).toEqual({ name: 'learn' });
    expect(parseRoute('#/lernen')).toEqual({ name: 'learn' });
  });

  it.each<[string, Route]>([
    ['#/lernen/geres-a1-l01', { name: 'lesson', lessonId: 'geres-a1-l01', section: 'ziele' }],
    ['#/lernen/geres-a1-l01/text', { name: 'lesson', lessonId: 'geres-a1-l01', section: 'text' }],
    ['#/lernen/geres-a1-l01/aufgaben/geres-ex-a1-l01-003', { name: 'lesson', lessonId: 'geres-a1-l01', section: 'aufgaben', exerciseId: 'geres-ex-a1-l01-003' }],
    ['#/lernen/geres-a1-l01/schritt/ich-du-er', { name: 'step', lessonId: 'geres-a1-l01', stepKey: 'ich-du-er' }],
    ['#/texte', { name: 'texts' }],
    ['#/texte/geres-text-a1-l02', { name: 'text', textId: 'geres-text-a1-l02' }],
    ['#/vokabeln', { name: 'vocab' }],
    ['#/vokabeln/ueben', { name: 'review' }],
    ['#/grammatik', { name: 'grammar' }],
    ['#/grammatik/geres-grammar-ser', { name: 'article', grammarId: 'geres-grammar-ser' }],
    ['#/mein-lernen', { name: 'mine', tab: 'ueberblick' }],
    ['#/mein-lernen/sicherung', { name: 'mine', tab: 'sicherung' }],
  ])('%s', (hash, route) => {
    expect(parseRoute(hash)).toEqual(route);
  });

  it('Hin- und Rückweg sind verlustfrei', () => {
    const routes: Route[] = [
      { name: 'learn' },
      { name: 'lesson', lessonId: 'geres-a1-l03', section: 'woerter' },
      { name: 'lesson', lessonId: 'geres-a1-l03', section: 'aufgaben', exerciseId: 'geres-ex-a1-l03-004' },
      { name: 'step', lessonId: 'geres-a1-l02', stepKey: 'hay-estar' },
      { name: 'text', textId: 'geres-text-a1-l04' },
      { name: 'review' },
      { name: 'article', grammarId: 'geres-grammar-gustar' },
      { name: 'mine', tab: 'einstellungen' },
    ];
    for (const r of routes) expect(parseRoute(toHash(r))).toEqual(r);
  });

  it('unbekannte Pfade werden als „nicht gefunden“ erkannt, ohne zu werfen', () => {
    expect(parseRoute('#/gibt-es-nicht')).toMatchObject({ name: 'notfound' });
    expect(parseRoute('#/lernen/geres-a1-l01/unsinn')).toMatchObject({ name: 'notfound' });
    expect(parseRoute('#/mein-lernen/unsinn')).toMatchObject({ name: 'notfound' });
    expect(parseRoute('#/lernen/geres-a1-l01/schritt')).toMatchObject({ name: 'notfound' }); // Schritt ohne Schlüssel
    expect(parseRoute('#/vokabeln/xyz')).toMatchObject({ name: 'notfound' });
    expect(parseRoute('#/lernen/%E0%A4%A')).toMatchObject({ name: 'lesson' }); // kaputte Prozentkodierung stürzt nicht ab
  });

  it('Verweis-Hilfen erzeugen gültige Hashes', () => {
    expect(link.lesson('geres-a1-l02')).toBe('#/lernen/geres-a1-l02');
    expect(link.lesson('geres-a1-l02', 'text')).toBe('#/lernen/geres-a1-l02/text');
    expect(link.mine('sicherung')).toBe('#/mein-lernen/sicherung');
    expect(link.step('geres-a1-l01', 'wir-ihr-sie')).toBe('#/lernen/geres-a1-l01/schritt/wir-ihr-sie');
  });
});
