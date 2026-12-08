import { expect, test, type Page } from '@playwright/test';
import { go, noHorizontalOverflow, openApp } from './helpers.ts';

/**
 * Automatische Viewport-Prüfung (Chromium, emulierte Bildschirmgrößen) – ersetzt KEINE Prüfung auf echten Geräten:
 * kein horizontaler Überlauf, Touch-Zielgrößen bis 820 px, Navigation erreichbar, Fokus nicht unter festen Leisten.
 */

const VIEWPORTS: [number, number][] = [[320, 640], [375, 800], [412, 915], [768, 1024], [820, 1180], [1280, 800], [1920, 1080]];

const PAGES = [
  '#/lernen',
  '#/lernen/geres-a1-l01',
  '#/lernen/geres-a1-l01/schritt/ich-du-er',
  '#/lernen/geres-a1-l01/text',
  '#/lernen/geres-a1-l01/woerter',
  '#/lernen/geres-a1-l01/aufgaben',
  '#/lernen/geres-a1-l01/aufgaben/geres-ex-a1-l01-003',
  '#/lernen/geres-a1-l02/aufgaben/geres-ex-a1-l02-008',
  '#/lernen/geres-a1-l03/aufgaben/geres-ex-a1-l03-010',
  '#/texte',
  '#/vokabeln',
  '#/grammatik',
  '#/grammatik/geres-grammar-ser',
  '#/mein-lernen',
  '#/mein-lernen/wiederholungen',
  '#/mein-lernen/sicherung',
  '#/mein-lernen/einstellungen',
];

/**
 * Bewusste Ausnahmen von der 44-px-Zielgröße (jeweils begründet):
 *  - `button.word`: Wörter im Lesetext sind Fließtext; die Trefferfläche wird per ::after vergrößert (reader.spec.ts).
 *  - Links mitten im Satz (Text umgibt den Link): kleine Ziele sind dort nach WCAG 2.5.8 zulässig („inline“).
 */
async function undersizedTargets(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const sel = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button]';
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden') continue;
      if (el.closest('.sr-only') || el.closest('.skip-link') || el.classList.contains('skip-link')) continue;
      if (el.matches('button.word')) continue;
      let w = r.width;
      let h = r.height;
      if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
        const l = el.closest('label');
        if (l) {
          const lr = l.getBoundingClientRect();
          w = Math.max(w, lr.width);
          h = Math.max(h, lr.height);
        }
      }
      if (w >= 43.5 && h >= 43.5) continue;
      const parent = el.parentElement;
      const inline = el.tagName === 'A' && parent && parent.textContent && parent.textContent.trim().length > (el.textContent ?? '').trim().length + 12;
      if (inline) continue;
      out.push(`${el.tagName.toLowerCase()} „${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}“ ${Math.round(w)}×${Math.round(h)}`);
    }
    return out;
  });
}

/**
 * Der Hinweis „Offline bereit“ erscheint erst, wenn der Service Worker installiert ist – zeitabhängig und je Engine
 * unterschiedlich. Für einen verlässlichen Worst-Case der Kopfzeile wird er bei Bedarf wie im Original eingefügt
 * (gefunden in der CI: mit breiterer Systemschrift lief die Kopfzeile bei 768 px um 16 px über).
 */
async function ensureOfflinePill(page: Page): Promise<void> {
  await page.evaluate(() => {
    if (document.querySelector('.offline-pill')) return;
    const pill = document.createElement('span');
    pill.className = 'offline-pill';
    pill.textContent = 'Offline bereit';
    document.querySelector('.site-header-inner')?.append(pill);
  });
}

/** Breite Systemschriften (wie auf CI-Runnern) und große Schrift; nicht vorhandene Schriften fallen auf die nächste zurück. */
const WIDE_FONTS = ":root{--font-ui:'DejaVu Sans','Liberation Sans',sans-serif !important;--font-read:'DejaVu Serif','Liberation Serif',serif !important}";

for (const [width, height] of VIEWPORTS) {
  test(`Viewport ${width} × ${height}: kein Überlauf, Zielgrößen, Navigation`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openApp(page);
    await ensureOfflinePill(page);
    const problems: string[] = [];
    for (const hash of PAGES) {
      await go(page, hash);
      await noHorizontalOverflow(page, `${hash} @${width}`);
      if (width <= 820) {
        const small = await undersizedTargets(page);
        if (small.length > 0) problems.push(`${hash}: ${[...new Set(small)].slice(0, 6).join('; ')}`);
      }
    }
    expect(problems, 'Touch-Ziele unter 44 px').toEqual([]);

    // Hauptnavigation: alle fünf Bereiche sichtbar und bedienbar
    const nav = page.getByRole('navigation', { name: 'Hauptnavigation' });
    await expect(nav).toBeInViewport();
    for (const name of ['Lernen', 'Texte', 'Vokabeln', 'Grammatik', 'Mein Lernen']) {
      await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
    }
  });
}

for (const [label, css] of [['breite Systemschrift', WIDE_FONTS], ['Textvergrößerung 125 %', 'html{font-size:125% !important}'], ['breite Schrift und 150 %', `${WIDE_FONTS}html{font-size:150% !important}`]] as const) {
  test(`Kein horizontaler Überlauf bei 768 und 820 px mit „Offline bereit“ – ${label}`, async ({ page }) => {
    for (const [width, height] of [[768, 1024], [820, 1180]] as const) {
      await page.setViewportSize({ width, height });
      await openApp(page);
      await page.addStyleTag({ content: css });
      await ensureOfflinePill(page);
      for (const hash of PAGES) {
        await go(page, hash);
        await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
        await noHorizontalOverflow(page, `${hash} @${width} (${label})`);
      }
    }
  });
}

async function scanFocus(page: Page, key: 'Tab' | 'Shift+Tab', steps: number, width: number): Promise<string[]> {
  const covered: string[] = [];
  for (let i = 0; i < steps; i += 1) {
    await page.keyboard.press(key);
    // Fokus-Scrollen läuft je Engine einen Frame später; erst danach messen
    await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    const r = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body || el.closest('.main-nav, .site-header') || el.classList.contains('skip-link')) return null;
      const b = el.getBoundingClientRect();
      const header = document.querySelector('.site-header');
      const nav = document.querySelector('.main-nav');
      const headerBottom = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom : 0;
      const navTop = nav && getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : window.innerHeight;
      return { name: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 28), top: b.top, bottom: b.bottom, headerBottom, navTop };
    });
    if (r && (r.top < r.headerBottom - 1 || r.bottom > r.navTop + 1)) {
      covered.push(`${width}px ${key}: „${r.name}“ top=${Math.round(r.top)} bottom=${Math.round(r.bottom)} (Kopf bis ${Math.round(r.headerBottom)}, Navigation ab ${Math.round(r.navTop)})`);
    }
  }
  return covered;
}

// Ohne scroll-padding liegt der Fokus beim Rückwärts-Tabben unter dem festen Kopf bzw. beim Vorwärts-Tabben unter der
// unteren Navigation (im Entwurf nachgewiesen: 9 Treffer bei Abstand 0).
// Mit breiterer Systemschrift lag in Firefox ein Link 8 px unter der unteren Navigation (Fokus-Scrollen ignoriert dort
// `scroll-padding`, solange das Element im Layout-Viewport liegt) – der Fokus-Wächter in `platform/viewport.ts` korrigiert das.
for (const [label, css] of [['Systemschrift der Umgebung', ''], ['breite Systemschrift', WIDE_FONTS]] as const) {
  test(`Tastaturfokus liegt nie unter dem festen Kopf (ab 761 px) bzw. der unteren Navigation (bis 760 px) – ${label}`, async ({ page }) => {
    for (const [width, height] of [[375, 700], [1280, 700]] as const) {
      await page.setViewportSize({ width, height });
      await openApp(page, '#/vokabeln');
      if (css) await page.addStyleTag({ content: css });
      const covered = await scanFocus(page, 'Tab', 40, width);
      // von der letzten Tabellenzeile rückwärts
      await page.locator('.vocab-table tbody tr:last-child input[type=checkbox]').focus();
      covered.push(...(await scanFocus(page, 'Shift+Tab', 60, width)));
      expect(covered).toEqual([]);
    }
  });
}
