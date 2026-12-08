# Sitzung 02 – Didaktische Qualifizierung, UX-Optimierung und technische Stabilisierung

Stand: 8. Dezember 2026. Branch `ccr-4055bee1-uuwebg`, Basis `main`. Dieser Bericht hält Auftrag, Vorgehen, Ergebnisse und – getrennt – die tatsächlich ausgeführten und die **nicht** ausgeführten Prüfungen fest. Was nicht geprüft wurde, steht unter „Offen“ und gilt nicht als bestanden.

## 1. Auftrag (Kurzfassung)

Das Einstiegsmodul (vier Lektionen) didaktisch qualifizieren, die Bedienung verbessern und die technische Basis stabilisieren – ohne Architekturbruch, ohne neue Abhängigkeiten, ohne Konto/Backend/Tracking, ohne bezahlte Dienste oder KI-APIs, ohne Android/iOS-Portierung und **ohne öffentliche Veröffentlichung**. Zusätzlich: ein persönlicher Testkandidat mit Testanleitung und eine vorläufige A1-Abdeckungsmatrix als Planung für Sitzung 03. Behauptet werden darf nur, was tatsächlich geprüft wurde; insbesondere gab es **keine** Prüfung durch Muttersprachler, Lehrkräfte oder Lernende.

## 2. Ausgangslage und gefundene Fehler

Die Sitzung begann mit dem tatsächlichen Repository-Stand (v0.1.0) und dem Protokoll [S01](../reviews/S01-content-review.md). Eine Analyse von Code und Inhalten ergab zusätzlich konkrete Fehler, die als Regressionstests abgesichert wurden:

| Befund | Behebung |
| --- | --- |
| Fälligkeitszähler und Startknopf des Vokabeltrainers ignorierten die gewählte Richtung; „Es gibt keine Karten zum Üben“ möglich | Zähler und Start folgen Richtung und Lektion; neu und fällig getrennt |
| Zusammenfassung zählte Bewertungsereignisse statt Karten; keine Fehlerliste | Ergebnis je Karte, Fehlerliste, „Fehler nochmal üben“ |
| Eine laufende Wiederholung wurde ohne Rückfrage abgebrochen; Auswahlsitzungen waren nicht gedeckelt (Export hätte ungültig werden können); beide Richtungen derselben Vokabel lagen nebeneinander | Rückfrage, Obergrenzen, doppelte Karten entfernt, Reihenfolge ohne direkte Nachbarn derselben Vokabel |
| `revision`/`resetsProgressSince` gingen beim Aufbau der Aufgaben verloren; nach einem Reset galten alte Marken (`automatisch richtig` …) wieder | Werte werden durchgereicht, veraltete Marken bereinigt |
| IndexedDB-Upgrade legte Speicher ohne Versionsprüfung an (künftige Versionserhöhung = scheinbarer Datenverlust) | Upgrade legt nur fehlende Speicher an; `DB_VERSION` bleibt 1; Test mit simuliertem Versionssprung |
| Leerer „Prüfen“-Klick zeigte die Erklärung; Rückmeldung teils außerhalb des Sichtfelds; Eingabe in der Wiederholung nach „Prüfen“ `disabled` (Tastaturfokus weg) | keine Lösung ohne Versuch, markierte Antworten, Fokus/Scroll auf Rückmeldung, `readOnly` statt `disabled` |
| Lesetext: ein Tab-Stopp je Wort (ca. 60–120), Sprunglink zeigte auf leeres Glossar, Glossar außerhalb des Sichtfelds, Wendungen über den ganzen Text gesucht | ein Tab-Stopp je Absatz, Wortliste, Glossar als Seitenleiste/Bottom-Sheet, Nachschlagen an der Klickposition |
| Inhalt: veralteter Feedbacktext, `mucho gusto` ohne `encantado/-a`, gestellter Dialog, uneinheitliche Muster, zu weite deutsche Antworten, Ziffernantworten abgelehnt, Vorgriffe im Grammatikartikel 1 | siehe [S02-Prüfprotokoll](../reviews/S02-content-review.md) |
| Touch-Ziele < 44 px, Fokus unter fester Kopfzeile/Navigation, kein Scroll-Abstand, Tabellen ohne Tastaturzugang | siehe §4 „Design/UX“ |

## 3. Funktionale Verbesserungen

- **Lernweg:** Lektionen sind in Lernschritte gegliedert (5/5/6/3) mit „Wozu?“, Zwischenerklärung in Portionen, Wörtern, Aufgaben und sieben neuen Kurzchecks; Schritt-Seiten (`#/lernen/<lektion>/schritt/<schlüssel>`); Kurzorientierung beim ersten Start (aus dem leeren Zustand abgeleitet, nicht gespeichert); „Weiterlernen“ nennt den nächsten Schritt; am Ende eines Schritts bzw. einer Lektion führt der Pager weiter; Seitentitel je Seite. Lernstand verweist weiterhin nur auf Aufgaben-/Vokabel-IDs; Schritte haben keinen eigenen Fortschritt.
- **Aufgaben-Rückmeldung:** keine Lösung bei leerer Eingabe; Auswahl und Lücken werden nach dem Prüfen markiert (nicht nur durch Farbe); Fokus bzw. Scroll auf die Rückmeldung.
- **Textleser:** ein Tab-Stopp je Absatz (Roving-Tabindex), ←/→/↑/↓/Home/End, Enter/Leertaste öffnet, Esc schließt; Phrasen werden als Ganzes erkannt; Wortliste „Wörter in diesem Text“; Glossar ≥ 62 rem als Seitenleiste, darunter als nicht-modales Bottom-Sheet (Schließen-Knopf ≥ 44 px, scrollbar); „Zur Wiederholung hinzufügen“ ohne Fokusverlust; Trefferfläche je Wort ≥ 44 px; kurze Statusansage statt Live-Region am ganzen Panel.
- **Vokabeltrainer:** Zähler/Start je Richtung und Lektion; Phasen neu · fällig · heute bearbeitet · später; Filter nach Lektion, Wortart, Richtung und Stand (inkl. „Schwierig“); Suche mit Beugungsformen, ohne Akzentpflicht (`habitacion` findet `habitación`), `ß`/`ss`, `ñ`; „Schwierige Karten üben (n)“; Ergebnisübersicht je Karte, „Fehler nochmal üben“; Rückfrage statt stillem Abbruch; ehrlicher Hinweis, dass beim Auswählen beide Richtungen als Karten angelegt werden („Gespeichert: …“ erst nach erfolgreichem Schreiben); Standard-Sitzungsgröße 15, Obergrenze 200 Karten; **kein** zweites Wiederholungssystem, kein FSRS.
- **Mein Lernen:** Wiederholungsstand trennt „fällig“ von „neu“.
- **Stabilisierung:** siehe §2 (Fassungen, IndexedDB-Upgrade, Obergrenzen) sowie Tests für Persistenz, Neustart mit laufender Sitzung, Schreibentwürfe, Export/Import/Wiederherstellung, Schreibfehler, Offline-Neustart, Update-Szenario, Inhaltskorrekturen ohne Verlust von Lernstand, keine doppelten Zustände und Direktaufruf unter `/geres/`.

## 4. Design/UX (gezielt, kein Redesign)

Sichtprüfung der Hauptseiten bei 320, 375, 412, 768, 820, 1280 und 1920 px (Playwright-Screenshots, selbst gesichtet; Befunde einzeln behoben):

- Touch-Ziele ≥ 44 px (`--tap`), auch die Auswahl-Kontrollkästchen der Wortliste, Links in Karten und Tabellen; Ausnahmen sind Fließtext-Links (inline) und die Wortschaltflächen im Lesetext (Treffer über `::after` vergrößert).
- `scroll-padding` unter fester Kopfzeile (ab 761 px) bzw. oberhalb der unteren Navigation (bis 760 px): Fokus liegt beim Tabben nicht mehr darunter (Test mit Messung).
- Tabellen als fokussierbare Scrollbereiche (`ScrollRegion`, axe-Regel `scrollable-region-focusable`).
- Zeichenleiste (á é í ó ú ü ñ ¿ ¡): einzeilig scrollbar, auf schmalen Bildschirmen über der Bildschirmtastatur (`visualViewport`), aktives Feld pro Leiste, sichtbares Feedback, wenn kein Feld aktiv ist; untere Navigation wird bei geöffneter Tastatur ausgeblendet. **Das Verhalten mit einer echten Bildschirmtastatur ist nicht auf einem Gerät geprüft** (siehe „Offen“).
- Kompakter Wiederholungsstand in der Wortliste (Status je Karte als Text, nicht nur Farbe), `enterKeyHint` an Eingabefeldern, `readOnly` statt `disabled`.

## 5. Inhalte (Kurzfassung)

Details und Status jedes Befunds: [S02-Prüfprotokoll](../reviews/S02-content-review.md). Kernpunkte: Gliederung in Lernschritte, sieben neue Kurzchecks, Korrekturen laut Selbstdurchsicht, **20 Befunde** einer unabhängigen **KI**-Gegenprüfung (getrennter Kontext, nur lesend) bewertet und überwiegend behoben, einige bewusst offen für die menschliche Prüfung (Natürlichkeit des L1-Dialogs, `mucho gusto`/`encantado/-a`, Regionalität, Grenzfälle bei zulässigen deutschen Antworten, Belastung des Schritts „hay und estar“). Aufgaben-IDs sind unverändert; nur `l01-007` bekam eine neue Fassung mit Fortschrittsrücksetzung. Inhaltsversion 0.2.0.

**Es hat keine Prüfung durch Muttersprachler, Lehrkräfte oder Lernende stattgefunden.** Der Reviewstatus bleibt `reviewed-with-findings`.

## 6. Prüfungen – tatsächlich ausgeführt

| Prüfung | Art | Ergebnis |
| --- | --- | --- |
| `npm ci` (Sitzungsbeginn) | Abhängigkeiten aus dem Lockfile | ohne Fehler |
| `npm run check` | Typprüfung (3 Konfigurationen), Lint (inkl. React-Hooks-Compiler-Regeln), **264 Vitest-Tests** in 16 Dateien, Produktionsbuild | ohne Fehler |
| `npm run validate:content` | Inhaltsvalidierung inkl. Negativtests | 53 Tests in 2 Dateien bestanden |
| `npm run e2e` | **Chromium 158**; Projekte `desktop` (Viewports 320–1920 px **eingestellt**) und `mobile` (Pixel-7-**Emulation**) | **54 bestanden** |
| `npm run e2e:engines` | **Firefox 155**, **WebKit 26.6**, WebKit mit **iPhone-14-Emulation** | **108 bestanden** |
| `npm run build:preview` | Einzeldatei-Vorschau, per `file://` in Chromium geöffnet (Startseite und Aufgabenseite, Konsole ohne Fehler/Warnungen) | bestanden; **nicht** auf einem echten Gerät geöffnet |
| GitHub Actions, erster Lauf auf der PR (Commit `3fbde32`) | `check` ✓, `testkandidat` ✓, `e2e` ✗ (1 Test), `e2e-engines` ✗ (3 Tests) | Fehler gefunden und behoben (siehe unten) |
| GitHub Actions, zweiter Lauf (Commit `56c315b`) | `check` ✓ (264 Tests), `e2e` ✓ (54), `e2e-engines` ✓ (108), `testkandidat` ✓ | auf den GitHub-Runnern bestanden – deckungsgleich mit dem lokalen Lauf |

**Was die Läufe aufgedeckt haben (nicht verschwiegen):**

- **CI, Kopfzeile bei 768 px:** Sobald der Hinweis „Offline bereit“ erschien, lief die Kopfzeile mit den breiteren Systemschriften der Runner um 16 px über den Bildschirm (Chromium, Firefox und WebKit je auf einer anderen Seite, weil der Hinweis erst nach der Service-Worker-Installation erscheint). Lokal war das mit der Schrift der Entwicklungsumgebung nicht sichtbar. Behoben: Die Kopfzeile umbricht. Reproduziert mit DejaVu Sans (17 von 17 Seiten betroffen vorher, 0 nachher; auch bei 125 %/150 % Textgröße).
- **CI, Firefox:** Ein Link lag beim Tabben 8 px unter der unteren Navigation (Firefox wendet `scroll-padding` beim Fokus-Scrollen nicht an, solange das Element im Layout-Viewport liegt). Behoben durch einen kleinen Fokus-Wächter (`src/platform/viewport.ts`), der nur bei Tastaturbedienung und nur bei tatsächlicher Verdeckung scrollt.
- **Neue Regressionstests** dafür (`viewports.spec.ts`: Kopfzeile mit „Offline bereit“, breite Schrift, Textvergrößerung; Fokus mit breiter Schrift) schlagen am alten Stand fehl (Chromium und Firefox geprüft) und laufen am neuen durch.
- **Zufallsabhängiger Test:** Im lokalen Engine-Lauf schlug in WebKit ein Test fehl, weil er Teilstrings verglich (`y` steckt in `yo`; je nach Kartenreihenfolge). Der Test vergleicht jetzt genau; danach 4 × Wiederholung je Engine und ein kompletter Lauf ohne Fehler (108 bestanden).

**Zählungen aus den Läufen:** 4 Lektionen, 98 Vokabeleinträge (28/24/31/15), 8 Grammatikartikel, 49 Übungen (12/13/14/10; Auswahl 15, Lücke 11, Kurzantwort 11, Satzordnung 4, Schreiben 4, Sprechen 4), Texte mit 59/80/97/120 spanischen Wörtern (direkt aus dem Inhalt gezählt).

## 7. Offen (nicht geprüft – nicht als bestanden zu behandeln)

| Prüfung | Stand |
| --- | --- |
| Echte Smartphones/Tablets (iOS, Android), insbesondere **echte Bildschirmtastatur** und die Zeichenleiste darüber, Touch-Gesten, Safe Areas | **OFFEN** – nur emulierte Viewports (Chromium) und iPhone-**Emulation** in WebKit liefen |
| Safari/iOS-Safari | **OFFEN** – WebKit (Playwright) ist nicht Safari |
| Screenreader (NVDA, JAWS, VoiceOver, TalkBack) mit Textleser, Aufgaben-Rückmeldung, Bottom-Sheet | **OFFEN** – nur axe (Teilmenge) und Tastaturtests |
| Muttersprachler-/Lehrkraft-Prüfung der Inhalte; Erprobung mit Lernenden (Belastung, Verständlichkeit) | **OFFEN** – nicht erfolgt |
| `deploy-pages.yml`, Pages-Einrichtung, echtes Deployment | **OFFEN** – nie ausgeführt, bewusst nicht ausgelöst (öffentliche Veröffentlichung bedarf ausdrücklicher Freigabe) |
| Offline-Betrieb und Update auf echten Geräten über längere Zeit; Erstbesuch ohne Verbindung | **OFFEN** |
| Vorlesehilfe mit echter lokaler spanischer Stimme | **OFFEN** |
| Leistung mit sehr großen Lernständen | **OFFEN** |
| Hören/Aussprache | nicht vorhanden (Sitzung 04) |

## 8. Persönlicher Testkandidat

Der persönliche Testkandidat ist **kein Deployment**:

- **Workflow-Artefakt** `geres-testkandidat-<Lauf-ID>` des CI-Jobs `testkandidat` (14 Tage aufbewahrt, GitHub-Anmeldung mit Lesezugriff nötig). Er enthält `geres/` (Produktionsbuild unter dem echten Unterpfad, mit Offline-Fähigkeit), `geres-vorschau.html` (Einzeldatei), `VERSION.txt` (Commit, Lauf-ID, Version) und `TESTANLEITUNG.md`. Die konkrete Lauf-ID und der Link zum **aktuellen** Artefakt stehen in der Pull Request bzw. im Abschlussbericht, weil jeder Push einen neuen Lauf mit neuem Artefakt erzeugt.
- **Lokal:** `npm run build && npm run preview` → `http://localhost:4173/geres/` (Offline testbar); `npm run build:preview` → `dist-preview/geres-vorschau.html` (Einzeldatei, ohne Offline).
- **Testanleitung:** [TESTANLEITUNG.md](../TESTANLEITUNG.md) (Start, 30-Minuten-Durchlauf, Rückmeldungen, offene Prüfungen).
- **Geprüft:** Der CI-Schritt „Testkandidat unter /geres/ ausliefern und prüfen“ (Auslieferung per `http.server`, `curl` auf Startseite, Manifest, Service Worker, Einzeldatei) lief im ersten Lauf erfolgreich. **Nicht** geprüft: Download und Entpacken des Artefakts in der Entwicklungsumgebung (Download-Host gesperrt), Öffnen auf einem anderen Rechner oder Gerät.
- **Nicht veröffentlicht:** `deploy-pages.yml` wurde nicht ausgelöst, Pages ist nicht eingerichtet. Ein öffentliches Deployment braucht eine ausdrückliche Freigabe.

## 9. Empfehlungen für Sitzung 03

1. **Zuerst die offenen Prüfungen anstoßen**, die den Ausbau tragen: Muttersprachler-/Lehrkraftdurchsicht der Lektionen 1–4 und ein persönlicher Testdurchlauf mit Rückmeldung (Anleitung: [TESTANLEITUNG](../TESTANLEITUNG.md)). Ob die gegliederten Lektionen für Lernende angemessen dosiert sind, ist unbekannt – bevor weitere Lektionen nach demselben Muster entstehen, sollte das in einem Durchlauf sichtbar werden.
2. **Entscheidungen vor dem Schreiben** (siehe [A1-Abdeckungsmatrix](../A1-ABDECKUNGSMATRIX.md) §3): Einführung von `tener`/`ir`, Stammwechselverben, Sprachvarietät (`vosotros`/`ustedes`), höfliche Wendungen.
3. **Mit dem vorhandenen Modell arbeiten:** `Lesson.parts`, Validierung (8–14 Aufgaben, lexikalische Progression), Ablauf in [AUTHORING.md](../AUTHORING.md). Je Lektion Reviewprotokoll und ehrlicher Prüfstatus.
4. **Wiederholung früherer Lektionen** in jede neue Lektion einplanen (Matrix §5) und prüfen, ob die einfache Intervallplanung dafür reicht; ein Wechsel des Verfahrens ist nicht Teil der Empfehlung.
5. **Hör-/Sprechziele vormerken**, damit Sitzung 04 sie ohne Umbau ergänzen kann.
6. **Technik:** Engine-Läufe (Firefox/WebKit) im CI nach mehreren stabilen Läufen blockierend schalten; Screenreader-Durchlauf einplanen; Wortschatzliste um Wochentage ergänzen (S01-Befund 35, weiter offen).
