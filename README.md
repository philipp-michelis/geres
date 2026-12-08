# geres

Spanisch für Deutschsprachige: ein digitales Lehrbuch mit zusammenhängenden Lektionen, Textarbeit, Grammatik und einem verknüpften Vokabeltrainer.

Die Anwendung ist zunächst für persönliches Lernen gedacht und soll später öffentlich kostenlos nutzbar sein. Der Einstieg beginnt bei A1; der geplante Ausbau führt über A2 und B1 zu anspruchsvoller Textarbeit auf B2-Niveau. Die Arbeitsweise orientiert sich am schulischen Fremdsprachenunterricht. Eine Zertifizierung oder vollständige Abdeckung eines bestimmten Landeslehrplans wird nicht behauptet.

## Aktueller Stand

**Sitzung 01 (Webgrundlage) und Sitzung 02 (didaktische Qualifizierung, Bedienung, Stabilisierung) sind umgesetzt (Stand 8. Dezember 2026): eine benutzbare Web-App mit echten Inhalten.** Sie läuft als statisch ausgelieferte, installierbare PWA im Browser. Es gibt **keine veröffentlichte Website** und **keine Android-/iOS-App**; die öffentliche Webbeta ist für Sitzung 05 vorgesehen und braucht eine ausdrückliche Freigabe. Für den persönlichen Test gibt es einen **Testkandidaten als Download-Artefakt** (siehe [Testanleitung](docs/TESTANLEITUNG.md)) – das ist keine Veröffentlichung.

Was die App kann:

| Bereich | Inhalt |
| --- | --- |
| **Lernen** | Kursübersicht „A1-Einstieg“ mit Lernzielen und empfohlenen Vorkenntnissen (nichts ist gesperrt), Kurzorientierung beim ersten Start, „Weiterlernen“ mit nächstem Schritt, vier Lektionen als **Lernweg in Schritten** (je Schritt: Wozu?, kurze Erklärung, Wörter, Aufgaben, ein bis zwei Kurzchecks) |
| **Texte** | Dieselben Lektionstexte unabhängig lesen; Wörter per Maus, Touch oder Tastatur im mitgelieferten Glossar nachschlagen (**ein Tab-Stopp je Absatz**, Pfeiltasten, Esc; Wendungen werden als Ganzes erkannt); Glossar als Seitenleiste bzw. auf kleinen Bildschirmen als Bottom-Sheet; Übersetzung auf Wunsch; „Zur Wiederholung hinzufügen“; optionales Vorlesen (nur lokale spanische Stimmen) |
| **Vokabeln** | Aktiver Abruf (Tippen) in beiden Richtungen; Auswahl nach Lektion, Wortart, Richtung und Stand (neu · fällig · heute bearbeitet · später · schwierig); Suche auch mit Beugungsformen und ohne Akzente; **„Schwierige Karten üben“** und **„Fehler nochmal üben“** nach einer Sitzung; Ergebnisübersicht je Karte; fortsetzbare Sitzungen; Zeichenleiste für á é í ó ú ü ñ ¿ ¡ (auf Smartphones über der Bildschirmtastatur) |
| **Grammatik** | Acht kurze Artikel mit Beispielen, Übungen und Verweisen auf Lektionen und Lernschritte |
| **Mein Lernen** | Bearbeitete Aufgaben, gespeicherte eigene Texte, Selbsteinschätzungen, Wiederholungsstand (neu/fällig getrennt), Datensicherung (Export/Import), Einstellungen |

Alle Bereiche verwenden dieselben Inhalts-IDs und denselben Lernstand: Eine Vokabel oder Aufgabe wird nie doppelt angelegt, nur weil man den Bereich wechselt.

**Inhalt (Einstiegsmodul, kein vollständiger A1-Kurs, kein Sprachzertifikat):** 4 Lektionen (in 5 / 5 / 6 / 3 Lernschritte gegliedert) · 98 Vokabeleinträge (Wörter und Wendungen; Formen wie „él / ella“ sind in einem Eintrag gebündelt) · 8 Grammatikartikel · 49 Übungen (Auswahl, Lücken, Kurzantwort, Satzordnung, Schreiben, Sprechen) · Texte mit 59, 80, 97 und 120 spanischen Wörtern. Alle Texte, Beispiele und Erklärungen sind neu verfasst (KI-unterstützt) und **noch nicht von Muttersprachlern, Lehrkräften oder Lernenden geprüft** – der Prüfstand steht in der App und in den Protokollen [S01](docs/reviews/S01-content-review.md) und [S02](docs/reviews/S02-content-review.md). Die KI-Gegenprüfung ersetzt keine fachkundige Durchsicht.

**Ohne Konto, Backend, Tracking, KI-API und bezahlten Dienst.** Der Lernstand liegt in IndexedDB im Browser und ist an Browser und Gerät gebunden; der Export ist die Sicherung.

## Schnellstart

Voraussetzung: Node.js ≥ 22.12.

```bash
npm ci
npm run dev
```

Der Entwicklungsserver läuft unter `http://localhost:5173/geres/` (der Pfad `/geres/` gilt überall, auch für GitHub Pages).

Produktionsbuild lokal ansehen (hier ist auch der Offline-Betrieb aktiv):

```bash
npm run build
npm run preview
```

Danach `http://localhost:4173/geres/` öffnen.

Zum schnellen Ansehen ohne Server: `npm run build:preview` erzeugt eine einzelne HTML-Datei (`dist-preview/geres-vorschau.html`) – ohne Offline-Betrieb und ohne verlässlichen Export-Download; sie ist nur zum Ausprobieren gedacht.

## Eine Lektion testen

1. `http://localhost:4173/geres/` öffnen → **Mit Lektion 1 beginnen**. Beim ersten Start erscheint eine Kurzorientierung.
2. **Lernweg**: Die Lektion ist in Schritte gegliedert (Erklärung, Wörter, Aufgaben). Jeder Schritt endet mit einem klaren „Weiter“.
3. **Text**: ein spanisches Wort anklicken oder mit Tab in den Absatz springen und die Pfeiltasten nutzen → Glossar; „Deutsche Übersetzung einblenden“ nach Bedarf.
4. **Aufgaben**: Aufgaben lösen. Eine leere Eingabe zeigt keine Lösung. „Tipp“ und „Lösung anzeigen“ zählen als Hilfe und bleiben im Stand sichtbar („mit Hilfe gelöst“).
5. Die vorletzte Aufgabe ist die **Schreibaufgabe**: Text eingeben (der Entwurf wird automatisch gespeichert; „Gespeichert um …“ erscheint erst nach erfolgreichem Schreiben), dann **Musterantwort** ansehen und die **Selbsteinschätzung** ausfüllen. Es gibt keine automatische Note.
6. In **Grammatik** und **Vokabeln** wechseln: Der Stand der Aufgaben ist derselbe. In „Vokabeln“ die Wörter der Lektion hinzufügen, eine Wiederholung starten, absichtlich Fehler machen und „Fehler nochmal üben“ ausprobieren.
7. Browser schließen und neu öffnen: Unter **Lernen** erscheint „Weiterlernen“; Entwürfe, Aufgabenstand und eine laufende Wiederholung sind noch da.

Die ausführliche Testanleitung für den persönlichen Testkandidaten steht in [docs/TESTANLEITUNG.md](docs/TESTANLEITUNG.md).

## Lernstand sichern

**Mein Lernen → Datensicherung**:

- **Exportieren** erzeugt eine JSON-Datei (kein Kursinhalt, nur dein Stand). Bewahre sie außerhalb des Browsers auf.
- **Importieren** *ersetzt* den lokalen Stand vollständig (keine automatische Zusammenführung). Die Datei wird vorher komplett geprüft; du siehst eine Vorschau, bestätigst ausdrücklich, und der bisherige Stand wird zuerst als wiederherstellbare Sicherung im Browser abgelegt. Beschädigte oder nicht unterstützte Dateien werden abgewiesen, ohne etwas zu verändern.
- Löschst du die Browserdaten, sind auch die Browser-Sicherungen weg – deshalb den Export regelmäßig machen.

## Eine neue Lektion ergänzen

Siehe [docs/AUTHORING.md](docs/AUTHORING.md): Lektion, Text, Vokabeln, Grammatikbezug und Übungen mit stabilen IDs anlegen und mit `npm run validate:content` prüfen (IDs, Verweise, vollständige Lösungen, Platzhalter, Textlängen, lexikalische Progression).

## Prüfungen

```bash
npm run check             # Typen, Lint, Unit-/Inhaltstests, Produktionsbuild
npm run validate:content  # nur die Inhaltsvalidierung
npm run e2e               # Browsertests (Chromium: Desktop und Smartphone-Viewport) gegen den Produktionsbuild unter /geres/
npm run e2e:engines       # Firefox, WebKit und WebKit mit iPhone-Emulation (benötigt: npx playwright install --with-deps firefox webkit)
```

**Wichtig:** „Smartphone-Viewport“ und „iPhone-Emulation“ sind automatisierte Tests mit emulierter Bildschirmgröße/Touch – **keine Prüfung auf echten Geräten**. WebKit ist die Engine von Safari, aber nicht dasselbe wie Safari auf iOS. Was tatsächlich geprüft wurde und was **offen** ist, steht in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) §10 und in der [Roadmap](docs/ROADMAP.md).

## Projektunterlagen

| Dokument | Inhalt |
| --- | --- |
| [Produktplan](docs/PRODUCT_PLAN.md) | Lernkonzept, Funktionen, Umfang und begründete Arbeitsannahmen |
| [Sitzungsroadmap](docs/ROADMAP.md) | Zehn geplante Arbeitspakete bis zu Web, Android und optional iOS, mit Stand |
| [Architektur](docs/ARCHITECTURE.md) | Web-Grundlage, lokale Speicherung, Offlinebetrieb, Mobile-Perspektive, Abweichungen der Umsetzung |
| [Inhaltsleitfaden](docs/CONTENT_GUIDE.md) | Lektionen, Sprache, Aufgaben, Feedback und redaktionelle Qualität |
| [Entwicklung und Betrieb](docs/DEVELOPMENT.md) | Befehle, Struktur, Speicher, Wiederholungsplanung, PWA, Hosting, Tests, bekannte Grenzen |
| [Neue Lektion ergänzen](docs/AUTHORING.md) | Datenschema, IDs, Validierung, Review-Angaben |
| [Inhaltsprüfung Sitzung 01](docs/reviews/S01-content-review.md) | Wer was geprüft hat, Befunde und offene Punkte |
| [Inhaltsprüfung Sitzung 02](docs/reviews/S02-content-review.md) | Was in Lektionen 1–4 geändert wurde, KI-Gegenprüfung, Status der Befunde, Liste für die menschliche Fachprüfung |
| [Sitzung 02 – Bericht](docs/sessions/02-qualification.md) | Auftrag, Ergebnisse, tatsächlich ausgeführte und offene Prüfungen |
| [Testanleitung](docs/TESTANLEITUNG.md) | Persönlicher Testkandidat: Start, Prüfpunkte, offene Prüfungen |
| [A1-Abdeckungsmatrix (Planungsentwurf)](docs/A1-ABDECKUNGSMATRIX.md) | Planung für Sitzung 03 – **kein** A1-Nachweis |
| [Erster Claude-Code-Sitzungsprompt](docs/sessions/01-foundation.md) | Auftrag der ersten funktionsfähigen Webversion |

## Veröffentlichung und Testkandidat

Es gibt **keine veröffentlichte Website**. Der Build ist für GitHub Pages unter `/geres/` vorbereitet; ein **manuell auslösbarer** Workflow liegt in `.github/workflows/deploy-pages.yml`. Er enthält jetzt einen Wächter (nur mit getippter Bestätigung), wurde aber **nicht ausgeführt**. Ein tatsächliches öffentliches Deployment braucht die ausdrückliche Freigabe der Repository-Verantwortlichen und bleibt von der offiziellen Webbeta in Sitzung 05 getrennt.

Zum privaten Ausprobieren erzeugt der CI-Job `testkandidat` bei jedem Lauf ein **herunterladbares Workflow-Artefakt** (Produktionsbuild unter `geres/`, Einzeldatei-Vorschau, Testanleitung). Wo es zu finden ist, steht im Sitzungsbericht und in der Pull Request; lokal erzeugt `npm run build:preview` dieselbe Einzeldatei (`dist-preview/geres-vorschau.html`).

## Nutzung und Lizenzen

Die kostenlose Nutzung der späteren Anwendung ist das Produktziel. Eine konkrete Quellcode- und Inhaltslizenz ist noch nicht festgelegt; Vorschläge und der Zeitpunkt der Entscheidung stehen im [Produktplan](docs/PRODUCT_PLAN.md). Das öffentliche Repository allein ist keine Erklärung einer bestimmten Open-Source-Lizenz.
