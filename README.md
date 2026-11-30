# geres

Spanisch für Deutschsprachige: ein digitales Lehrbuch mit zusammenhängenden Lektionen, Textarbeit, Grammatik und einem verknüpften Vokabeltrainer.

Die Anwendung ist zunächst für persönliches Lernen gedacht und soll später öffentlich kostenlos nutzbar sein. Der Einstieg beginnt bei A1; der geplante Ausbau führt über A2 und B1 zu anspruchsvoller Textarbeit auf B2-Niveau. Die Arbeitsweise orientiert sich am schulischen Fremdsprachenunterricht. Eine Zertifizierung oder vollständige Abdeckung eines bestimmten Landeslehrplans wird nicht behauptet.

## Aktueller Stand

**Sitzung 01 ist umgesetzt (Stand 30. November 2026): eine benutzbare Web-App mit echten Inhalten.** Sie läuft als statisch ausgelieferte, installierbare PWA im Browser. Es gibt **keine veröffentlichte Website** und **keine Android-/iOS-App**; die öffentliche Webbeta ist für Sitzung 05 vorgesehen.

Was die App kann:

| Bereich | Inhalt |
| --- | --- |
| **Lernen** | Kursübersicht „A1-Einstieg“ mit Lernzielen und empfohlenen Vorkenntnissen (nichts ist gesperrt), „Weiterlernen“ an der zuletzt bearbeiteten Stelle, vier Lektionen mit Text, Grammatik, Wörtern und Aufgaben |
| **Texte** | Dieselben Lektionstexte unabhängig lesen, jedes Wort im mitgelieferten Glossar nachschlagen, Übersetzung auf Wunsch, Sprung zu passenden Aufgaben, optionales Vorlesen (nur lokale spanische Stimmen) |
| **Vokabeln** | Aktiver Abruf (Tippen) Deutsch → Spanisch und Spanisch → Deutsch, Beispielsätze, Auswahl nach Lektion/Wortart, fällige Wiederholungen, fortsetzbare Sitzungen |
| **Grammatik** | Acht kurze Artikel mit Beispielen, Übungen und Verweisen auf Lektionen |
| **Mein Lernen** | Bearbeitete Aufgaben, gespeicherte eigene Texte, Selbsteinschätzungen, Wiederholungen, Datensicherung (Export/Import), Einstellungen |

Alle Bereiche verwenden dieselben Inhalts-IDs und denselben Lernstand: Eine Vokabel oder Aufgabe wird nie doppelt angelegt, nur weil man den Bereich wechselt.

**Inhalt (Einstiegsmodul, kein vollständiger A1-Kurs, kein Sprachzertifikat):** 4 Lektionen · 98 Vokabeleinträge (Wörter und Wendungen; Formen wie „él / ella“ sind in einem Eintrag gebündelt) · 8 Grammatikartikel · 42 Übungen (Auswahl, Lücken, Kurzantwort, Satzordnung, Schreiben, Sprechen) · Texte mit 62, 80, 98 und 119 spanischen Wörtern. Alle Texte, Beispiele und Erklärungen sind neu verfasst (KI-unterstützt) und **noch nicht von Muttersprachlern, Lehrkräften oder Lernenden geprüft** – der Prüfstand steht in der App und in [docs/reviews/S01-content-review.md](docs/reviews/S01-content-review.md).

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

1. `http://localhost:4173/geres/` öffnen → **Mit Lektion 1 beginnen**.
2. **Text**: ein spanisches Wort anklicken → Glossar; „Deutsche Übersetzung einblenden“ nach Bedarf.
3. **Aufgaben**: Aufgaben lösen. „Tipp“ und „Lösung anzeigen“ zählen als Hilfe und bleiben im Stand sichtbar („mit Hilfe gelöst“).
4. Die vorletzte Aufgabe ist die **Schreibaufgabe**: Text eingeben (der Entwurf wird automatisch gespeichert; „Gespeichert um …“ erscheint erst nach erfolgreichem Schreiben), dann **Musterantwort** ansehen und die **Selbsteinschätzung** ausfüllen. Es gibt keine automatische Note.
5. In **Grammatik** und **Vokabeln** wechseln: Der Stand der Aufgaben ist derselbe. In „Vokabeln“ die Wörter der Lektion hinzufügen und eine Wiederholung starten.
6. Browser schließen und neu öffnen: Unter **Lernen** erscheint „Weiterlernen“; Entwürfe, Aufgabenstand und eine laufende Wiederholung sind noch da.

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
npm run e2e               # Browsertests (Chromium) gegen den Produktionsbuild unter /geres/
```

Was geprüft wurde und was nicht, steht in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) und in der [Roadmap](docs/ROADMAP.md).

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
| [Erster Claude-Code-Sitzungsprompt](docs/sessions/01-foundation.md) | Auftrag der ersten funktionsfähigen Webversion |

## Veröffentlichung

Der Build ist für GitHub Pages unter `/geres/` vorbereitet; ein **manuell auslösbarer** Workflow liegt in `.github/workflows/deploy-pages.yml`. Er wurde **noch nicht ausgeführt**, und es ist keine Website aktiv. Voraussetzung wäre u. a. Repository-Einstellungen → Pages → Source „GitHub Actions“. Die öffentliche Veröffentlichung ist für Sitzung 05 geplant.

## Nutzung und Lizenzen

Die kostenlose Nutzung der späteren Anwendung ist das Produktziel. Eine konkrete Quellcode- und Inhaltslizenz ist noch nicht festgelegt; Vorschläge und der Zeitpunkt der Entscheidung stehen im [Produktplan](docs/PRODUCT_PLAN.md). Das öffentliche Repository allein ist keine Erklärung einer bestimmten Open-Source-Lizenz.
