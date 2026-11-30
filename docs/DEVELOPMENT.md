# Entwicklung und Betrieb

Stand: 30. November 2026 (Sitzung 01). Dieses Dokument beschreibt die **tatsächlich umgesetzte** Anwendung. Die Planung steht in [ARCHITECTURE.md](ARCHITECTURE.md), die redaktionellen Regeln im [Inhaltsleitfaden](CONTENT_GUIDE.md).

## 1. Befehle

Voraussetzung: Node.js ≥ 22.12, npm. Abhängigkeiten sind durch `package-lock.json` festgelegt.

| Befehl | Zweck |
| --- | --- |
| `npm ci` | Abhängigkeiten installieren (Lockfile) |
| `npm run dev` | Entwicklungsserver, `http://localhost:5173/geres/` (ohne Service Worker) |
| `npm run build` | Produktionsbuild nach `dist/` inkl. Service Worker und Manifest |
| `npm run preview` | liefert `dist/` unter `http://localhost:4173/geres/` aus |
| `npm run typecheck` | TypeScript für App, reine Domäne/Inhalte (ohne DOM-Lib) und Node-/Testcode |
| `npm run lint` | ESLint (inkl. React-Hooks/Compiler-Regeln, Sperren für Browser-APIs in der Domäne) |
| `npm test` | Vitest: Domäne, Inhalte, Speicher, Store, Router, Kontrast, Hygiene |
| `npm run validate:content` | nur die Inhaltsvalidierung (`src/content/content.test.ts`, `glossary.test.ts`) |
| `npm run e2e` | Playwright (Chromium) gegen den **Produktionsbuild** unter `/geres/` (baut selbst und startet `vite preview`) |
| `npm run check` | typecheck + lint + test + build |

Der Basispfad `/geres/` ist der Standard (`GERES_BASE` überschreibt ihn nur für Sonderfälle). Er gilt konsistent für Vite, Manifest (`start_url`, `scope`, `id`), Icons, Service Worker und Preview. Routing erfolgt per Hash (`#/…`), deshalb braucht GitHub Pages keine Umleitung und Direktaufruf/Neuladen funktionieren.

## 2. Struktur

```
src/domain    reines TypeScript – kein React/DOM/IndexedDB, keine Systemuhr (Zeit als TimeContext)
              answers (Antwortprüfung) · srs (Wiederholungsplanung) · progress (Aufgabenstand)
              backup (Exportformat, Prüfung, Partition) · learning-types (zod-Schemas) · inline/words/ids/time
src/content   Kursdaten als getypte TS-Module + Validierung
              course/l01..l04 · vocab/ · grammar/ · validate · glossary · indexes · builders · index (Kurs)
src/platform  Browser-Adapter: storage (IndexedDB/Arbeitsspeicher), backup-service, files, tts, persist, sw, clock
src/app       Einstieg, App-Hülle, Router, Store (gemeinsamer Lernstand), Version
src/features  learn · texts · vocab · grammar · my-learning · exercises (je ein Renderer pro Aufgabentyp)
src/ui        gemeinsame Bausteine (Inline-Markup, Zeichenleiste, Statuschips, …)
tests/e2e     Playwright · tests/unit  Kontrast- und Hygienetests
```

Die Trennung ist durch Werkzeuge erzwungen: `tsconfig.domain.json` kompiliert `src/domain` und `src/content` **ohne DOM-Bibliothek**, ESLint verbietet dort `window`, `document`, `indexedDB`, `fetch`, React-/idb-Importe, `Date.now()`, `new Date()` ohne Argument und `Math.random()`.

## 3. Entscheidungen und Abweichungen vom Plan

| Thema | Umsetzung | Grund |
| --- | --- | --- |
| TypeScript | `~6.0.3` statt 7.0.2 | `typescript-eslint` 8.74 verlangt `typescript <6.1.0`; Lint hat Vorrang. Erneut prüfen, sobald typescript-eslint TS 7 unterstützt |
| Playwright | `@playwright/test` exakt `1.63.0` statt neuestem 1.65.1 | passt zum in der Cloud-Umgebung vorinstallierten Chromium; kein `playwright install` nötig. Im CI wird der Browser passend installiert |
| Router | eigener, getesteter Hash-Router (`src/app/router.ts`) | weniger Abhängigkeiten; robust unter `/geres/` |
| PWA | `vite-plugin-pwa` 2.0.0 (Workbox `generateSW`, `registerType: 'prompt'`) | Vite 8 wird unterstützt (im Build geprüft). `skipWaiting: false`, aber `clientsClaim: true` (siehe §8) |
| Inhalte | getypte TS-Module + eigener Validator | Typfehler schon beim Kompilieren; kein JSON-/Markdown-Parser nötig; Inline-Markup `{es|…}` statt HTML |
| Antwortverdikte | zusätzlich zu `correct/variant/spelling/wrong/empty` das Verdikt `incomplete` | „Nomen ohne Artikel“ ist weder falsch noch Schreibfehler; es zählt noch nicht als richtig, wird aber erklärt |
| Unbekannte IDs | bleiben in ihren normalen Speichern und werden nur zur Laufzeit herausgefiltert (kein eigener `unmapped`-Speicher) | einfacher und verlustfrei; Export nimmt sie unverändert mit |
| Vokabelumfang | 98 Einträge (Wörter und Wendungen, teils gebündelt) | `¿cómo?` und `¿dónde?` kamen nach dem Glossar-Test hinzu (Zahl 96 → 98): beide kommen in Lektion 2 allein vor, waren aber nur Bestandteil einer Phrase |
| `npm audit` | 4 Funde (moderate) in `workbox-build` → `glob`/`minimatch` | nur Build-Zeit, nicht im ausgelieferten Bundle; ein Update auf `vite-plugin-pwa@1.1.0` wäre ein Rückschritt |

## 4. Lernstand und Speicher

IndexedDB-Datenbank `geres`, Version 1 (`src/platform/storage/idb-repository.ts`). Fortschritt verweist **nur auf Inhalts-IDs**.

| Speicher | Schlüssel | Inhalt |
| --- | --- | --- |
| `exercises` | `exerciseId` | bearbeitet / automatisch richtig / mit Hilfe gelöst / selbst eingeschätzt, ≤ 20 Versuche, Revision |
| `drafts` | `exerciseId` | Schreibentwurf (≤ 20 000 Zeichen) |
| `cards` | `cardId` = `<vocabId>:de-es` oder `:es-de` | Wiederholungszustand je Richtung |
| `reviewLog` | automatisch | Bewertungsprotokoll (letzte 5 000) |
| `reviewSessions` | `id` | Wiederholungssitzungen (aktiv/beendet/abgebrochen; letzte 50) |
| `kv` | `position`, `settings` | zuletzt bearbeitete Stelle, Einstellungen |
| `snapshots` | `id` | die letzten 3 Sicherungen vor Import/Wiederherstellung |
| `device` | `state` | gerätebezogen, **nicht exportiert**: Offline-Bereitschaft, letzter Export/Import |

Garantien:

- **„Gespeichert“ erst nach bestätigtem Schreiben.** Der Store ändert Zustand und Statusanzeige erst, wenn `repo.commit` erfolgreich war; bei Fehlern bleibt der Zustand unverändert und ein Banner zeigt den Fehler (Test mit angehaltenem Schreibvorgang).
- Schreibvorgänge laufen nacheinander (Warteschlange); zusammengehörige Änderungen (z. B. Bewertung einer Karte: Karte + Protokoll + Sitzung) werden in **einer** Transaktion geschrieben.
- Ohne IndexedDB (z. B. privates Fenster) startet die App im Arbeitsspeicher mit deutlichem Hinweis, dass der Stand nicht dauerhaft gespeichert wird.
- Unlesbare Datensätze werden übersprungen und gemeldet, **nicht gelöscht**.
- **Inhaltsupdates löschen nichts.** Datensätze mit im Kurs unbekannten IDs bleiben erhalten, zählen nicht und werden exportiert. Eine Aufgabe mit `resetsProgressSince` markiert ältere Versuche als „Aufgabe überarbeitet“, ohne sie zu löschen. Inhalts- und Datenformatversion sind getrennt (`contentVersion` vs. `formatVersion`).
- Entwürfe: Speichern nach 800 ms Pause sowie sofort beim Verlassen des Feldes, bei Bereichswechsel, `pagehide`, Tab-Wechsel, Import und App-Update.

## 5. Antwortprüfung (`src/domain/answers.ts`)

- Normalisiert: Unicode NFC, Leerzeichen, Groß-/Kleinschreibung (je Aufgabe), Satzzeichen **nur wenn sie nicht Lernziel** sind (`policy.punctuation: 'required'` verlangt `¿ ?`).
- **Akzente werden nicht pauschal entfernt; `ñ` ist ein eigener Buchstabe** (`ano` ≠ `año`).
- Ergebnisse: `correct` · `variant` (ausdrücklich erlaubte Alternative) · `spelling` (nur Akzent/Schreibung; mit `policy.accents: 'required'` – Standard – zählt es **noch nicht** als richtig, `'tolerated'` zählt es mit Hinweis) · `incomplete` · `wrong` · `empty`.
- Wörter, deren Akzent die Bedeutung ändert (`sí/si`, `él/el`, `está/esta`, `tú/tu`, `qué/que`, …), sind **nie** nur ein Schreibfehler, sondern `wrong` mit Erklärung.
- Jede Aufgabe hat Erklärung, explizite Varianten und optionale gezielte Rückmeldungen (`knownWrong`, `nearMisses`). Die Validierung verlangt, dass jede Musterantwort von der eigenen Prüfung akzeptiert wird und keine bekannte Fehlantwort akzeptiert würde.
- Freie Aufgaben (Schreiben/Sprechen) werden **nicht** automatisch bewertet.

## 6. Wiederholungsplanung (`src/domain/srs.ts`)

Austauschbar hinter der Schnittstelle `Scheduler`; implementiert ist `geres-simple-v1` (Intervallleiter, **nicht FSRS**, keine adaptive Optimierung).

| Bewertung | Wirkung |
| --- | --- |
| Erneut | Box 0; in 10 Minuten wieder fällig; die Karte kommt in derselben Sitzung nochmals (höchstens 3 Wiederholungen je Karte) |
| Schwer | Box bleibt (mindestens 1); Fälligkeit nach der Hälfte des Boxintervalls (mindestens 1 Tag) |
| Gewusst | nächste Box |

Intervalle je Box in Tagen: 0 · 1 · 3 · 7 · 14 · 30 · 60 · 120. Eine Fälligkeit „in n Tagen“ beginnt am **lokalen Tagesbeginn** des Zieltags. Zeit kommt immer als `TimeContext { now, tzOffsetMin }` (kein `Date.now()` in der Domäne; Tests fixieren Zeit und Zeitzone). Die Bewertung ist an die Antwortprüfung gekoppelt: Eine falsche Antwort kann nur „Erneut“ ergeben. Karten entstehen erst durch bewusstes „Zur Wiederholung hinzufügen“ (beide Richtungen). Die laufende Sitzung wird nach jeder Karte gespeichert und ist nach einem Neustart fortsetzbar oder beendbar.

## 7. Exportformat Version 1

```json
{
  "format": "geres-export", "formatVersion": 1, "exportedAt": "2026-11-30T12:00:00.000Z",
  "app": { "name": "geres", "version": "0.1.0" },
  "content": { "courseId": "geres-course-es-de", "contentVersion": "0.1.0" },
  "data": { "exercises": [], "drafts": [], "cards": [], "reviewLog": [], "reviewSessions": [], "position": null, "settings": {} }
}
```

Der Import prüft **vollständig vor jeder Änderung**: Größe (≤ 10 MB), JSON, Kennung, Formatversion (nur 1; neuere werden abgewiesen), Struktur und Wertebereiche (strikte zod-Schemas), doppelte IDs, interne Referenzen (Sitzungen → Karten) und Widersprüche zu bekannten Inhalten (z. B. Entwurf auf einer Nicht-Schreibaufgabe). Im Kurs unbekannte, aber gültige IDs sind **kein Fehler**: Sie werden in der Vorschau als „nicht zuordenbar“ ausgewiesen, bleiben erhalten und zählen nicht. Ablauf zum Ersetzen: Datei prüfen → Vorschau → optionaler Datei-Export des bisherigen Stands → ausdrückliche Bestätigung → Sicherung des bisherigen Stands in IndexedDB **schreiben und zurücklesen** (scheitert das, wird nichts ersetzt) → Ersetzen in einer Transaktion. Texte werden nur als React-Textknoten dargestellt (ein Test sperrt `innerHTML`, `dangerouslySetInnerHTML`, `eval` u. a. im Quellcode).

## 8. PWA, Offline und Updates

- Der Service Worker (Workbox `generateSW`) legt App, alle vier Lektionen (sie liegen im JavaScript-Bundle), Manifest und Icons in einen versionierten Cache; veraltete Caches werden entfernt. Es gibt keine Webfonts und keine Drittanbieter-Aufrufe (ein Test prüft, dass der Quellcode keine externen URLs enthält).
- „**Offline bereit**“ wird erst angezeigt, wenn der Service Worker die Erstinstallation bestätigt hat (`onOfflineReady`); der Zustand wird lokal gespeichert und erscheint auch nach einem Offline-Neustart.
- Eine neue Version **wartet** (`skipWaiting: false`), bis „Jetzt aktualisieren“ geklickt wird. Davor werden alle Editoren gespeichert (`flushAll`); schlägt das fehl, wird nicht aktualisiert. Nach der Bestätigung übernimmt die neue Version die Seite (`clientsClaim: true`), und die App lädt neu. Weil `workbox-window` nur bei beim Laden bereits kontrollierten Seiten selbst neu lädt, registriert `src/platform/sw.ts` nach der Bestätigung zusätzlich einen eigenen Neustart bei `controllerchange` – sonst bliebe eine seit der Erstinstallation offene Seite auf der alten Version. Dieser Fehler wurde durch den Update-Test gefunden.
- Der Browser-Vorlesedienst gilt nicht als Offline-Hörunterricht: genutzt werden nur **lokale** spanische Stimmen; ohne sie bleibt die Funktion ausgeblendet.

## 9. GitHub Pages

`.github/workflows/deploy-pages.yml` baut und veröffentlicht `dist/`, ist aber **nur manuell auslösbar** (`workflow_dispatch`). Voraussetzung: Repository-Einstellungen → Pages → Source „GitHub Actions“. `ci.yml` führt bei Push/PR Typcheck, Lint, Tests, Build und die Browsertests aus. **`ci.yml` lief am 30. November 2026 auf der PR zu Sitzung 01 erfolgreich** (Jobs `check`: Typen, Lint, Tests, Build; `e2e`: 17 Browsertests unter `/geres/` auf GitHub-Runnern mit frisch installiertem Chromium). **`deploy-pages.yml` wurde nicht ausgeführt**, und es gibt kein Pages-Deployment. Von den Actions kamen in `ci.yml` nur `checkout@v4` und `setup-node@v4` zum Einsatz; `upload-artifact@v4` (läuft nur bei Fehlern) sowie `configure-pages@v5`, `upload-pages-artifact@v3` und `deploy-pages@v4` (nur im Pages-Workflow) wurden nicht ausgeführt. Ob neuere Hauptversionen existieren, wurde nicht geprüft. Eine Cloud-Vorschau mit öffentlicher URL stand in der Entwicklungsumgebung nicht zur Verfügung; geprüft wurde der Produktionsbuild über `vite preview` unter `/geres/`. Zum bloßen Ausprobieren der Oberfläche erzeugt `npm run build:preview` eine **einzelne HTML-Datei** ohne Service Worker (`dist-preview/geres-vorschau.html`; ein Hinweisbanner weist auf fehlenden Offline-Betrieb und blockierte Downloads hin). Sie wurde als privates Artifact veröffentlicht und lokal in einer nachgebauten Artifact-Hülle (Sandbox-Frame, Desktop und Pixel-7-Viewport) geprüft – **nicht** im echten Artifact-Viewer. Das ist keine Veröffentlichung der App.

## 10. Tests und ihr tatsächlicher Umfang

Ausgeführt am 30. November 2026 in der Cloud-Umgebung (Linux, Chromium 158 über Playwright 1.63.0):

| Prüfung | Ergebnis |
| --- | --- |
| Typprüfung (3 Konfigurationen), Lint, Produktionsbuild | ohne Fehler |
| 181 Vitest-Tests | Antwortprüfung (Akzente, `ñ`, Verwechslungspaare, Varianten, Policies), Scheduler mit fester Zeit/Zeitzone, Fortschrittsangaben, Exportformat (Roundtrip, kaputt/fremd/zukünftig/ungültig/doppelt, unbekannte IDs), IndexedDB (Neustart, Atomarität, überspringen unlesbarer Daten, Protokollgrenze), Backup-Dienst mit Fehlerinjektion, Store, Router, Glossar, **Inhaltsvalidierung inkl. Negativtests** (auch für Vokabel-Hinweise und Etiketten-Ausnahme), Kontraste, Hygiene |
| 17 Playwright-Tests | Lernreise mit echtem Browser-Neustart (persistentes Profil) · Aufgabentypen · Datensicherung/Import/Ablehnung/Wiederherstellung · Smartphone (Pixel-7-Viewport, Touch, kein horizontaler Überlauf) · Offline-Neustart (mit Gegenprobe ohne Service Worker) · Direktaufruf/Neuladen unter `/geres/` · Update-Szenario mit zwei Builds · Tastaturbedienung · axe-Scan (WCAG 2.1 A/AA) aller Hauptseiten |

**Nicht geprüft / offen:** Firefox, Safari, iOS, echte Android-Geräte; Screenreader (NVDA, VoiceOver, TalkBack); manuelle Bedienung auf einem physischen Smartphone; echte Lernende; Ausführung von `deploy-pages.yml` und ein echtes Pages-Deployment; die Vorlesehilfe mit einer echten lokalen spanischen Stimme; Offline-Verhalten bei einem Erstbesuch ohne Verbindung; sehr große Lernstände (Leistung); menschliche Prüfung der Inhalte. Axe findet nur einen Teil der Barrierefreiheitsprobleme und ersetzt keine Prüfung mit Hilfstechnik.

## 11. Bekannte Grenzen

- Der Kurs ist ein Einstiegsmodul mit vier Lektionen; keine kuratierten Audios, keine Aussprachebewertung, keine automatische Bewertung freier Texte.
- Wörter im Lesetext sind einzelne Schaltflächen (ca. 60–120 Tab-Stopps); ein Sprunglink zum Glossar und die Liste „Wörter in diesem Text“ erleichtern die Tastaturbedienung, eine bessere Lösung steht aus.
- Das Wörterverzeichnis ist auf die Vokabeln des Kurses begrenzt; Eigennamen und Zahlen erscheinen nicht als Einträge.
- Ein Gerätewechsel ist nur per Export/Import möglich.
- Die Zeitzone wird zum Zeitpunkt der Bewertung aus dem Browser gelesen; Sommerzeitwechsel können Fälligkeitsgrenzen um eine Stunde verschieben.
