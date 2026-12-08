# geres – Hinweise für Claude Code

Spanisch für Deutschsprachige. React + TypeScript + Vite, statisch ausgeliefert (GitHub Pages, Unterpfad `/geres/`).
Planung: `README.md`, `docs/PRODUCT_PLAN.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/CONTENT_GUIDE.md`.
Entwicklung/Betrieb: `docs/DEVELOPMENT.md`. Neue Lektion ergänzen: `docs/AUTHORING.md`.

## Befehle

```bash
npm ci                  # Abhängigkeiten (Lockfile)
npm run dev             # Entwicklungsserver (http://localhost:5173/geres/)
npm run check           # typecheck + lint + Unit-Tests + Produktionsbuild
npm run validate:content# Inhaltsvalidierung (IDs, Verweise, Lösungen, Progression)
npm run build && npm run preview   # Produktionsbuild unter http://localhost:4173/geres/
npm run e2e             # Playwright (Chromium: Desktop + Smartphone-Viewport) gegen den Produktionsbuild
npm run e2e:engines     # Firefox/WebKit/iPhone-Emulation (Browser vorher: npx playwright install --with-deps firefox webkit)
npm run build:preview   # Einzeldatei-Vorschau dist-preview/geres-vorschau.html (kein Offline-Betrieb)
```

## Regeln

- `src/domain` und `src/content` sind reines TypeScript: kein React, kein DOM, kein IndexedDB, keine Systemuhr
  (Zeit als `TimeContext`-Parameter). Erzwungen durch `tsconfig.domain.json` (ohne DOM-Lib) und ESLint.
- Browserzugriffe (IndexedDB, Dateien, Sprachausgabe, Service Worker) nur in `src/platform`.
- Inhalte haben stabile IDs (`geres-a1-l01`, `geres-vocab-…-001`, `geres-ex-a1-l01-001`, `geres-grammar-…`).
  Fortschritt verweist nur auf IDs. Eine Rechtschreibkorrektur erzeugt keine neue ID.
- Nie `dangerouslySetInnerHTML`/`innerHTML`: Inhalte und Importe sind Daten (Inline-Markup `{es|…}`, `**…**`).
- „Gespeichert“ erst nach erfolgreichem Schreiben anzeigen. Nichts als geprüft/fertig/erreicht ausgeben, was nicht
  tatsächlich geprüft wurde (kein GER-Nachweis, keine Muttersprachler-Prüfung behaupten).
- Lektionen sind in Lernschritte gegliedert (`Lesson.parts`); die Reihenfolge `parts.flatMap(exerciseIds)` ist die Arbeitsreihenfolge.
  Nach Inhaltsänderungen `npm run validate:content` ausführen. 8–14 Übungen je Lektion.
- Nichts öffentlich deployen (kein Dispatch von `deploy-pages.yml`) ohne ausdrückliche Freigabe. Tests für emulierte Viewports,
  Browser-Engines und echte Geräte getrennt benennen; nicht ausgeführte Prüfungen als OFFEN führen.
- TypeScript ist auf `~6.0` gepinnt (typescript-eslint unterstützt TS 7 noch nicht), `@playwright/test` auf `1.63.0`
  (passt zum vorinstallierten Chromium; für Chromium kein `playwright install` in der Cloud-Umgebung; Firefox/WebKit brauchen
  freigegebene Playwright-Downloadhosts, sonst laufen sie nur im CI-Job `e2e-engines`).
