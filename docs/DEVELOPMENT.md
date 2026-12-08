# Entwicklung und Betrieb

Stand: 8. Dezember 2026 (Sitzung 02; Grundlage aus Sitzung 01). Dieses Dokument beschreibt die **tatsächlich umgesetzte** Anwendung. Die Planung steht in [ARCHITECTURE.md](ARCHITECTURE.md), die redaktionellen Regeln im [Inhaltsleitfaden](CONTENT_GUIDE.md).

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
| `npm run build:preview` | Einzeldatei-Vorschau `dist-preview/geres-vorschau.html` (ohne Service Worker/Offline; nur zum Ansehen) |
| `npm run e2e` | Playwright (Chromium; Projekte `desktop` und `mobile` = Pixel-7-**Emulation**) gegen den **Produktionsbuild** unter `/geres/` (baut selbst und startet `vite preview`) |
| `npm run e2e:engines` | dieselben engine-neutralen Spezifikationen in **Firefox**, **WebKit** und **WebKit mit iPhone-14-Emulation** (`playwright.engines.config.ts`); setzt `npx playwright install --with-deps firefox webkit` voraus |
| `npm run check` | typecheck + lint + test + build |

Der Basispfad `/geres/` ist der Standard (`GERES_BASE` überschreibt ihn nur für Sonderfälle). Er gilt konsistent für Vite, Manifest (`start_url`, `scope`, `id`), Icons, Service Worker und Preview. Routing erfolgt per Hash (`#/…`), deshalb braucht GitHub Pages keine Umleitung und Direktaufruf/Neuladen funktionieren.

## 2. Struktur

```
src/domain    reines TypeScript – kein React/DOM/IndexedDB, keine Systemuhr (Zeit als TimeContext)
              answers (Antwortprüfung) · srs (Wiederholungsplanung) · progress (Aufgabenstand)
              vocab-stats (Phasen, schwierige Karten, Sitzungsergebnis, Reihenfolge, Suche) · learning-path (Schrittstatus, nächster Schritt)
              backup (Exportformat, Prüfung, Partition) · learning-types (zod-Schemas) · inline/words/ids/time
src/content   Kursdaten als getypte TS-Module + Validierung
              course/l01..l04 · vocab/ · grammar/ · validate · glossary · indexes · builders · index (Kurs)
src/platform  Browser-Adapter: storage (IndexedDB/Arbeitsspeicher), backup-service, files, tts, persist, sw, clock, viewport (Tastaturabstand)
src/app       Einstieg, App-Hülle, Router, Store (gemeinsamer Lernstand), Version
src/features  learn · texts · vocab · grammar · my-learning · exercises (je ein Renderer pro Aufgabentyp)
src/ui        gemeinsame Bausteine (Inline-Markup, Zeichenleiste, Statuschips, Grammatikblöcke, ScrollRegion, Tastaturabstand, …)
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
| Lernschritte | optionales `Lesson.parts`; Schrittschlüssel nur innerhalb der Lektion, kein eigener Fortschritt | additiv: keine neue ID-Art, kein Schema-/Formatbruch; Aufgabenreihenfolge der Lektion = Arbeitsreihenfolge |
| Gezielte Wiederholung | `mode: 'selection'` des vorhandenen Sitzungsmodells (schwierige Karten, Fehler nochmal) | kein zweites Wiederholungssystem; `PositionSchema`, `CardState`, `formatVersion 1`, `DB_VERSION 1` unverändert |
| Textleser | ein Tab-Stopp je Absatz (Roving-Tabindex), Wortschaltflächen bleiben für Hilfstechnik bedienbar | löst die Tab-Last aus Sitzung 01, ohne den Text in Pseudo-Widgets umzubauen |
| Browser-Engines | `playwright.engines.config.ts`; im CI-Job `e2e-engines` nicht blockierend | ein erster Stabilitätsnachweis über mehrere Läufe fehlt noch |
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

**Auswertung seit Sitzung 02 (`src/domain/vocab-stats.ts`, keine Schemaänderung):** Jede Karte steht in genau einer Phase – **neu** (noch nie bewertet; terminlich sofort fällig, wird aber getrennt gezählt), **fällig** (schon bewertet und jetzt wieder dran), **heute bearbeitet** (heute lokal bewertet, noch nicht wieder dran) oder **später**. „Fällig“-Zahlen und der Startknopf beziehen sich auf die gewählte Richtung und Lektion. **Schwierig** = bereits bewertet und (schon einmal aus Box ≥ 1 vergessen, in Box 0 nach „Erneut“ oder zuletzt „Erneut“/„Schwer“); neue Karten gelten nie als schwierig. Gezielte Wiederholungen („Schwierige Karten üben“, „Fehler nochmal üben“) sind gewöhnliche Sitzungen im Modus `selection` mit denselben Karten. Grenzen: höchstens 200 Karten je Sitzung (`MAX_SESSION_CARDS`), Warteschlange höchstens 1 000 Einträge (`MAX_QUEUE_LENGTH`; sie nimmt die Wiederholungen nach „Erneut“ auf), Bezeichnung höchstens 120 Zeichen; Standard-Sitzungsgröße 15 (einstellbar 3–50). Die Reihenfolge einer Sitzung vermeidet, dass beide Richtungen derselben Vokabel direkt aufeinander folgen (die Antwort der ersten würde die zweite verraten); bei nur einer Vokabel ist das nicht möglich.

## 7. Exportformat Version 1

```json
{
  "format": "geres-export", "formatVersion": 1, "exportedAt": "2026-12-08T12:00:00.000Z",
  "app": { "name": "geres", "version": "0.2.0" },
  "content": { "courseId": "geres-course-es-de", "contentVersion": "0.2.0" },
  "data": { "exercises": [], "drafts": [], "cards": [], "reviewLog": [], "reviewSessions": [], "position": null, "settings": {} }
}
```

Der Import prüft **vollständig vor jeder Änderung**: Größe (≤ 10 MB), JSON, Kennung, Formatversion (nur 1; neuere werden abgewiesen), Struktur und Wertebereiche (strikte zod-Schemas), doppelte IDs, interne Referenzen (Sitzungen → Karten) und Widersprüche zu bekannten Inhalten (z. B. Entwurf auf einer Nicht-Schreibaufgabe). Im Kurs unbekannte, aber gültige IDs sind **kein Fehler**: Sie werden in der Vorschau als „nicht zuordenbar“ ausgewiesen, bleiben erhalten und zählen nicht. Ablauf zum Ersetzen: Datei prüfen → Vorschau → optionaler Datei-Export des bisherigen Stands → ausdrückliche Bestätigung → Sicherung des bisherigen Stands in IndexedDB **schreiben und zurücklesen** (scheitert das, wird nichts ersetzt) → Ersetzen in einer Transaktion. Texte werden nur als React-Textknoten dargestellt (ein Test sperrt `innerHTML`, `dangerouslySetInnerHTML`, `eval` u. a. im Quellcode).

## 8. PWA, Offline und Updates

- Der Service Worker (Workbox `generateSW`) legt App, alle vier Lektionen (sie liegen im JavaScript-Bundle), Manifest und Icons in einen versionierten Cache; veraltete Caches werden entfernt. Es gibt keine Webfonts und keine Drittanbieter-Aufrufe (ein Test prüft, dass der Quellcode keine externen URLs enthält).
- „**Offline bereit**“ wird erst angezeigt, wenn der Service Worker die Erstinstallation bestätigt hat (`onOfflineReady`); der Zustand wird lokal gespeichert und erscheint auch nach einem Offline-Neustart.
- Eine neue Version **wartet** (`skipWaiting: false`), bis „Jetzt aktualisieren“ geklickt wird. Davor werden alle Editoren gespeichert (`flushAll`); schlägt das fehl, wird nicht aktualisiert. Nach der Bestätigung übernimmt die neue Version die Seite (`clientsClaim: true`), und die App lädt neu. Weil `workbox-window` nur bei beim Laden bereits kontrollierten Seiten selbst neu lädt, registriert `src/platform/sw.ts` nach der Bestätigung zusätzlich einen eigenen Neustart bei `controllerchange` – sonst bliebe eine seit der Erstinstallation offene Seite auf der alten Version. Dieser Fehler wurde durch den Update-Test gefunden.
- Der Browser-Vorlesedienst gilt nicht als Offline-Hörunterricht: genutzt werden nur **lokale** spanische Stimmen; ohne sie bleibt die Funktion ausgeblendet.

## 9. GitHub Pages, CI und Testkandidat

**Es gibt keine veröffentlichte Website, und in Sitzung 02 wurde nichts veröffentlicht.** Das Repository meldet keine eingerichteten Pages (`has_pages: false`, über die API gelesen); die Pages-Einstellung wurde aus der Entwicklungsumgebung nicht verändert.

**`ci.yml`** läuft bei Push auf `main`, bei Pull Requests und manuell. Jobs:

| Job | Inhalt | blockierend |
| --- | --- | --- |
| `check` | `npm ci`, Typprüfung, Lint, Unit-/Inhaltstests, Produktionsbuild | ja |
| `e2e` | Chromium installieren, `npm run e2e` (Desktop- und Smartphone-**Emulation**) | ja |
| `e2e-engines` | Firefox/WebKit installieren, `npm run e2e:engines` | **nein** (`continue-on-error`), bis das Ergebnis über mehrere Läufe stabil ist |
| `testkandidat` | Build, `build:preview`, Testkandidat zusammenstellen, unter `/geres/` mit `http.server` ausliefern und per `curl` prüfen, als **Workflow-Artefakt** hochladen; zusätzlich Pages-**Trockenlauf** (`upload-pages-artifact`, kein `configure-pages`, kein `deploy-pages`) | ja |

**Ergebnis auf der PR zu Sitzung 02:** Erster Lauf auf Commit `3fbde32` (PR #2): `check` ✓ und `testkandidat` ✓ (inkl. Auslieferungsprobe und Pages-Trockenlauf); `e2e` ✗ (1 von 50 Tests) und `e2e-engines` ✗ (3 von 100) – die Ursachen (Kopfzeile bei 768 px, Firefox-Fokus unter der Navigation, beide nur mit den Systemschriften der Runner) sind in §10 beschrieben und behoben. **Zweiter Lauf auf Commit `56c315b`** (Code identisch mit dem Endstand, danach nur Dokumentation): alle vier Jobs ✓ – `check` mit 264 Vitest-Tests, `e2e` mit 54 und `e2e-engines` mit 108 bestandenen Tests, `testkandidat` ✓ (Artefakt `geres-testkandidat-47954782801`). Spätere Läufe (jeder Push löst einen aus) stehen in der Pull Request.

**`deploy-pages.yml`** ist weiterhin **nur manuell** auslösbar (`workflow_dispatch`) und seit Sitzung 02 zusätzlich durch einen Wächter-Job geschützt: Es muss `OEFFENTLICH-VEROEFFENTLICHEN` eingetippt werden (Eingabe wird über `env:` ausgewertet, nicht in die Shell interpoliert); erst danach laufen Build und Deployment. Er wurde **nie ausgeführt** – auch nicht als Test –, weil das eine öffentliche Veröffentlichung wäre. Ungeprüft sind damit: die Pages-Einstellung des Repositories, `actions/configure-pages@v6` und `actions/deploy-pages@v5`. Die Action-Versionen (`checkout@v7`, `setup-node@v7`, `upload-artifact@v7`, `upload-pages-artifact@v5`, `configure-pages@v6`, `deploy-pages@v5`) wurden per Websuche ermittelt; **bewiesen** ist ihre Lauffähigkeit nur für die im CI-Lauf tatsächlich ausgeführten (`checkout`, `setup-node`, `upload-artifact`, `upload-pages-artifact`). Für eine echte Veröffentlichung ist ein ausdrückliches Okay nötig; die Webbeta (Sitzung 05) ist davon getrennt.

**Persönlicher Testkandidat:** Der Job `testkandidat` erzeugt das Artefakt `geres-testkandidat-<Lauf-ID>` (14 Tage aufbewahrt) mit `geres/` (Produktionsbuild unter dem echten Unterpfad), `geres-vorschau.html` (Einzeldatei, ohne Offline), `VERSION.txt` und `TESTANLEITUNG.md`. Der Download braucht eine GitHub-Anmeldung mit Lesezugriff auf das Repository. Der Inhalt des Artefakts wurde in der Entwicklungsumgebung **nicht** heruntergeladen und entpackt (der Download-Host ist dort gesperrt); geprüft ist nur, dass der CI-Schritt „Testkandidat unter /geres/ ausliefern und prüfen“ erfolgreich lief. Lokal erzeugt `npm run build:preview` dieselbe Einzeldatei (`dist-preview/geres-vorschau.html`); sie wurde mit dem Produktionsbuild verglichen und läuft ohne Service Worker (kein CORS-Fehler unter `file://`), ist aber **nicht** auf einem echten Gerät geöffnet worden. Das ist keine Veröffentlichung der App.

## 10. Tests und ihr tatsächlicher Umfang

Ausgeführt am 8. Dezember 2026 in der Cloud-Umgebung (Linux, Node 22; Chromium 158.0.8127.88, Firefox 155.0, WebKit 26.6 über Playwright 1.63.0; Firefox/WebKit in einer dafür freigegebenen Umgebung installiert). Es werden drei **verschiedene** Arten von Prüfung unterschieden:

1. **Automatisierte Viewport-Tests** – Chromium (und die anderen Engines) mit *eingestellter* Bildschirmgröße bzw. Pixel-7-/iPhone-14-Emulation (Größe, Touch, User-Agent). Sie messen Layout, Überlauf, Zielgrößen und Fokus. Sie sind **keine** Prüfung auf echten Geräten.
2. **Browser-Engine-Tests** – dieselben Spezifikationen in Firefox (Gecko) und WebKit. WebKit ist die Engine von Safari, aber **nicht** Safari/iOS-Safari.
3. **Physische Geräte** – **nicht** durchgeführt.

| Prüfung | Ergebnis (lokal, Endstand) |
| --- | --- |
| `npm run check`: Typprüfung (3 Konfigurationen), Lint, 264 Vitest-Tests, Produktionsbuild | ohne Fehler |
| `npm run validate:content` (Inhaltsvalidierung inkl. Negativtests) | 53 Tests in 2 Dateien bestanden |
| `npm run e2e` (Chromium: `desktop` und `mobile`-Emulation) | 54 bestanden |
| `npm run e2e:engines` (Firefox, WebKit, WebKit mit iPhone-14-Emulation) | 108 bestanden (Firefox, WebKit, WebKit mit iPhone-14-Emulation) |

Inhalt der Tests:

- **Vitest (Domäne, Inhalte, Speicher):** Antwortprüfung, Scheduler mit fester Zeit/Zeitzone, Fortschritt (inkl. Reset und veraltete Marken), Vokabel-Auswertungen (Phasen, schwierige Karten, Sitzungsergebnis, Reihenfolge, Suche), Lernweg, Exportformat, IndexedDB (inkl. simuliertem Versionssprung, Atomarität, Obergrenzen), Backup-Dienst mit Fehlerinjektion, Store, Router, Glossar (`lookupAt`, Wendungen, Progressionsfilter), Tastaturnavigation des Lesers, Tastaturabstand und Fokus-Scrollen, **Inhaltsvalidierung inkl. Negativtests** (Partition der Lernschritte, Cap, Progression), Kontraste, Hygiene (kein `innerHTML`, keine externen URLs).
- **Playwright (Chromium):** Lernreise mit echtem Browser-Neustart (persistentes Profil) · Aufgabentypen · Datensicherung/Import/Ablehnung/Wiederherstellung · Smartphone-Emulation (Touch, kein Überlauf) · Offline-Neustart (mit Gegenprobe ohne Service Worker) · Direktaufruf/Neuladen unter `/geres/` · Update-Szenario mit zwei Builds · Tastaturbedienung · axe-Scan (WCAG 2.1 A/AA) aller Hauptseiten · Textleser (ein Tab-Stopp je Absatz, Pfeiltasten, Esc, Wendungen, Glossar im Sichtfeld auf Phone/Tablet) · Vokabeltrainer (Richtung/Lektion/Stand, Suche mit/ohne Akzent, Fehlerliste, Rückfrage, Zeichenleiste) · Lernweg · **Viewports 320/375/412/768/820/1280/1920** (kein Überlauf, Zielgrößen, Navigation, Fokus nicht unter festen Leisten; zusätzlich 768/820 px mit „Offline bereit“, breiter Systemschrift und Textvergrößerung 125/150 %).
- **Engine-Läufe:** engine-neutrale Kernspezifikationen (`cross`, `reader`, `vocab`, `path`, `viewports`, `a11y`) in Firefox und WebKit, ohne `viewports` auch in der iPhone-Emulation.

**Gefunden durch die CI und behoben (Beispiele für den Wert der Läufe):** Auf den GitHub-Runnern (andere Systemschriften) schlugen im ersten Lauf vier Tests fehl, die lokal grün waren: (1) die Kopfzeile lief bei 768 px um 16 px über, sobald „Offline bereit“ erschien (zeit- und schriftabhängig; die Kopfzeile umbricht jetzt), (2) in Firefox lag ein Link beim Tabben 8 px unter der unteren Navigation, weil Firefox `scroll-padding` beim Fokus-Scrollen nicht anwendet (Fokus-Wächter in `src/platform/viewport.ts`). Beide Fälle wurden mit breiter Systemschrift lokal reproduziert, die neuen Tests schlagen am alten Stand fehl und am neuen nicht.

**Nicht geprüft / OFFEN** (nicht als bestanden zu behandeln):

- **Echte Smartphones/Tablets** (Android, iOS), insbesondere die **echte Bildschirmtastatur** und die Zeichenleiste darüber (`visualViewport`), Safe Areas, Touch-Gesten.
- **Safari/iOS-Safari** (WebKit in Playwright ist nicht dasselbe), Edge, ältere Browser.
- **Screenreader** (NVDA, JAWS, VoiceOver, TalkBack); axe findet nur einen Teil der Barrierefreiheitsprobleme. Der Textleser (Roving-Tabindex, Wortschaltflächen, Bottom-Sheet) und die Aufgaben-Rückmeldung sind damit **nicht** mit Hilfstechnik geprüft.
- **Menschliche Inhaltsprüfung** (Muttersprachler, Lehrkräfte) und **Lernende**; die Lernbelastung der gegliederten Lektionen ist nicht erprobt.
- **`deploy-pages.yml`**, Pages-Einrichtung, echtes Deployment; `configure-pages@v6`/`deploy-pages@v5`.
- **Download und Test des Testkandidaten** auf einem anderen Rechner; Offline-Verhalten bei Erstbesuch ohne Verbindung; Offline und Updates über längere Zeit auf echten Geräten.
- Vorlesehilfe mit echter lokaler spanischer Stimme; sehr große Lernstände (Leistung); Hörverstehen/Aussprache (nicht vorhanden).

## 11. Bekannte Grenzen

- Der Kurs ist ein Einstiegsmodul mit vier Lektionen; keine kuratierten Audios, keine Aussprachebewertung, keine automatische Bewertung freier Texte.
- Das Wörterverzeichnis ist auf die Vokabeln des Kurses begrenzt; Eigennamen und Zahlen erscheinen nicht als Einträge; Wochentage haben (bis auf `martes`, `sábado`) keine Vokabeleinträge (S01-Befund 35).
- Der Textleser nutzt einen Tab-Stopp je Absatz; die einzelnen Wörter bleiben für Hilfstechnik als Schaltflächen erreichbar. Die Bedienung mit Screenreadern ist ungeprüft.
- Die Bildschirmtastatur-Behandlung (Zeichenleiste über der Tastatur, Ausblenden der unteren Navigation) beruht auf `visualViewport` und ist nur automatisiert, nicht auf Geräten geprüft.
- Ein Gerätewechsel ist nur per Export/Import möglich.
- Die Zeitzone wird zum Zeitpunkt der Bewertung aus dem Browser gelesen; Sommerzeitwechsel können Fälligkeitsgrenzen um eine Stunde verschieben.
- Die einfache Intervallplanung (`geres-simple-v1`) ist kein FSRS und nicht an Lernenden kalibriert; „schwierige Karten“ sind eine einfache Ableitung aus Fehlern und Box 0.
