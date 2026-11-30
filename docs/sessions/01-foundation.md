# Claude Code: erste Webversion von geres

Kopiere den folgenden Auftrag in eine normale Claude-Code-Sitzung mit Zugriff auf `philipp-michelis/geres`.

---

Bitte entwickle in dieser Sitzung die erste tatsächlich nutzbare Webversion von **geres** im Repository **`philipp-michelis/geres`**.

geres ist eine Spanisch-Lernanwendung für Deutschsprachige, zunächst für mein eigenes Lernen und später kostenlos öffentlich nutzbar. Ich möchte einen nachvollziehbaren Kurs wie im schulischen Fremdsprachenunterricht: zusammenhängende Lektionen, Texte und Fallbeispiele, verständliche Grammatik, aktives Vokabellernen und eigene Sprachproduktion. Die Anwendung soll im Browser beginnen und später eine Android-App sowie gegebenenfalls eine iOS-App ermöglichen.

## Beginne mit dem vorhandenen Stand

Lies zuerst die README, `docs/PRODUCT_PLAN.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/CONTENT_GUIDE.md` und vorhandene Repository-Anweisungen. Falls die Planungsunterlagen noch nicht im Repository liegen, übernimm sie aus dem mitgegebenen Paket `geres-planungspr.zip`; prüfe vorher den aktuellen Stand und erhalte neuere Änderungen. Fehlt auch das Paket, verwende die konkreten Anforderungen dieses Prompts als Grundlage und dokumentiere die fehlende ergänzende Roadmap. Prüfe Branch, Arbeitsverzeichnis, vorhandenen Code und offene Änderungen. Die Planungsbasis vom 30.11.2026 enthielt zunächst nur eine README; verlasse dich bei Sitzungsbeginn auf den aktuellen Stand. Erhalte vorhandene Arbeit und arbeite in einem passenden Featurebranch.

Erstelle einen kurzen Umsetzungsplan und arbeite ihn anschließend ab. Triff normale Implementierungsentscheidungen selbstständig und dokumentiere wesentliche Abweichungen. Das Ergebnis dieser Sitzung soll eine benutzbare Anwendung mit echten Inhalten sein. Die übrigen Roadmap-Sitzungen liefern den Kontext; diese Sitzung umfasst Sitzung 01.

## Produkt und Lernkonzept

Starte bei A1. „Wie in der Oberstufe“ beschreibt die strukturierte Arbeit mit Sprache und Texten; es setzt keine fortgeschrittenen Vorkenntnisse voraus. Die vier ersten Lektionen sind ein **A1-Einstiegsmodul**, kein vollständiger A1-Kurs und kein Sprachzertifikat.

Verwende deutsche Erklärungen und eine erwachsene, ruhige Gestaltung. Europäisches Spanisch ist zunächst der redaktionelle Ausgangspunkt. Gültige andere Standardvarianten sollen nicht pauschal als falsch gelten. Alle vorhandenen Lernbereiche bleiben frei erreichbar; empfohlene Vorkenntnisse dürfen angezeigt werden.

Baue diese fünf miteinander verbundenen Bereiche:

1. **Lernen:** Kursübersicht, Lernziele, Lektionen und an der zuletzt bearbeiteten Stelle fortsetzen.
2. **Texte:** Dieselben Lektionstexte auch unabhängig lesen, Begriffe im mitgelieferten Glossar nachschlagen und zu passenden Aufgaben wechseln.
3. **Vokabeln:** Aktiver Abruf in beide Sprachrichtungen, sinnvolle Beispielsätze, gezielte Auswahl und fällige Wiederholungen.
4. **Grammatik:** Kurze verständliche Artikel mit Beispielen, Übungen und Verweisen auf Lektionen.
5. **Mein Lernen:** Bearbeitete Aufgaben, gespeicherte eigene Texte, Selbsteinschätzung, Wiederholungen und Datensicherung.

Diese Bereiche müssen gemeinsame Inhalts-IDs und denselben Lernstand verwenden. Vokabeln oder Aufgaben dürfen nicht allein durch den Wechsel des Bereichs doppelt angelegt werden. Eine kleine gut funktionierende Navigation genügt. Halte zukünftige, noch nicht verfügbare Kursstufen aus der aktiven Lernnavigation heraus.

## Echte erste Inhalte

Erstelle vier zusammenhängende Lektionen:

- **Ankommen und sich vorstellen:** Sprachkurs, Kennenlernen, Herkunft; `ser`, einfache Fragen und `me llamo` als erklärte Wendung. Abschluss: eine kurze Vorstellung für die Gruppe.
- **Ein Zimmer und seine Umgebung:** Zwei einfache Zimmeranzeigen vergleichen; Artikel, Plural, Adjektivangleichung, `hay`, `estar` und wenige Ortsangaben. Abschluss: Zimmer und Lage beschreiben.
- **Lernen, arbeiten und sich verabreden:** Tagesübersicht und Termin-Nachrichten; regelmäßige Präsensformen, Negation und Uhrzeit. Abschluss: einen Termin vereinbaren.
- **Gemeinsam Freizeit planen:** Interessen und kurze Veranstaltungshinweise; begrenzte Muster mit `me/te gusta/n`, bekannte Orts-/Zeitangaben wiederholen. Abschluss: Aktivität auswählen und Einladung schreiben.

Je Lektion: klares Lernziel, ein neu verfasster sinnvoller Text/Dialog, Worterklärungen, Grammatikbezug, ungefähr 8–12 Übungen mit verschiedenen Anforderungen, mindestens eine eigene Schreibaufgabe und eine einfache Sprechaufgabe zur Selbstübung. Die Texte dürfen von etwa 60–90 zu 100–150 spanischen Wörtern wachsen. Schreibe einfaches natürliches Spanisch; verlängere Texte nicht künstlich, um eine Zahl zu treffen.

Liefere insgesamt ungefähr **80–100 eindeutige Wörter oder Wendungen** und **acht kurze, tatsächlich erklärte Grammatikartikel**: Pronomen/`ser`, Fragen/Negation, Artikel/Genus, Plural/Adjektivangleichung, `hay`/`estar`/`ser` nach Funktion, regelmäßiges Präsens, Zahlen/Uhrzeit/Zeitangaben, `gustar` als Basismuster. Artikel, Vokabeln und Übungen müssen mit den Lektionen verknüpft sein. Vorhandene Aufgaben können aus mehreren Bereichen referenziert werden.

Führe neue Formen nachvollziehbar ein. Die systematische Behandlung von `ir a + Infinitiv`, weiteren unregelmäßigen und reflexiven Verben gehört in spätere Lektionen. Nötige einzelne Wendungen können als solche erklärt werden. Beschreibe `ser` und `estar` nicht ausschließlich mit der unzutreffenden Faustregel „dauerhaft/vorübergehend“. Verwende das Inhaltskonzept und die dort verlinkten offiziellen Referenzen zur Plausibilitätsprüfung.

Verfasse eigene Texte, Beispiele und Erklärungen. Erfasse Herkunft, Rechtehinweis und redaktionellen Prüfstatus der Inhalte. Kopiere keine Lehrbuchtexte. Behaupte keine Prüfung durch Muttersprachler, Lehrkräfte oder Lernende, wenn sie nicht stattgefunden hat.

## Übungen und hilfreiches Feedback

Implementiere einen kleinen wiederverwendbaren Satz von Aufgabentypen: Auswahlfragen für Verständnis, klar begrenzte Kurzeingaben/Lücken, Satzordnung mit Tastatur- und Touch-Alternative sowie freie Schreibaufgaben. Aktives Eingeben im Vokabeltrainer gehört dazu; die Lernreise darf nicht ausschließlich aus Multiple Choice bestehen.

Geschlossene Aufgaben erhalten explizite Antwortvarianten und eine kurze deutsche Erklärung. Verwende Unicode-Normalisierung und sinnvolle Behandlung von Leerzeichen/Großschreibung. Entferne nicht pauschal alle Akzente und bewahre `ñ`. Unterschiede wie `sí/si`, `él/el` oder `está/esta` dürfen nicht verschwinden. Unterscheide je Lernziel zwischen fachlich falscher Antwort und einem separat erklärten Schreibfehler. Normalisiere Satzzeichen nur, wenn sie nicht selbst das Lernziel sind.

Freie Texte bekommen einen gespeicherten Entwurf, eine Musterantwort und eine konkrete Selbstprüf-Checkliste. Automatische Noten anhand von Textlänge oder Schlüsselwörtern sind ungeeignet. Die App soll erkennen lassen, ob etwas nur bearbeitet, automatisch richtig beantwortet, mit Hilfe gelöst oder selbst eingeschätzt wurde. Diese Angaben dürfen nebeneinander bestehen; sie sind keine erreichte GER-Stufe.

Nutze für Vokabeln eine einfache dokumentierte Wiederholungsplanung mit fälligen Zeitpunkten und nachvollziehbaren Bewertungen. Halte den Scheduler austauschbar und die Zeit testbar. Eine aufwendige adaptive Optimierung ist für dieses erste Modul nicht erforderlich. Wiederholungen lassen sich starten, beenden und nach einem Neustart nachvollziehen.

## Technische Grundlage

Verwende als Ausgangspunkt **React, TypeScript und Vite** mit einem statisch auslieferbaren Build. Prüfe bei Sitzungsbeginn aktuelle kompatible stabile Abhängigkeiten, nutze einen Paketmanager und ein Lockfile. Ein übersichtliches Projekt mit getrennten Bereichen für Oberfläche, reine Lernlogik, Inhaltsdaten und Plattformadapter genügt.

Halte Inhaltsmodelle, Antwortprüfung, Wiederholungsplanung und Lernstandmodelle frei von DOM-, React- und Browserdatenbank-Abhängigkeiten. Browserfunktionen wie IndexedDB, Dateiimport/-export und optionales Audio gehören in Adapter. Das bereitet spätere Wiederverwendung des Kerns vor. Dokumentiere den Unterschied zwischen einer Capacitor-App mit Weboberfläche und einer echten nativen Oberfläche mit Expo/React Native; baue in dieser Sitzung nur die Web-App.

Speichere Fortschritt, Wiederholungszustand, Schreibentwürfe und Einstellungen lokal in IndexedDB. Verwende stabile IDs und Versionen für Inhalte und Exportformat. Ein Inhaltsupdate darf vorhandenen Lernstand nicht kommentarlos löschen. Zeige Speicherfehler ehrlich an; „gespeichert“ darf erst nach erfolgreichem Schreiben erscheinen.

Implementiere einen **versionierten JSON-Export/-Import**. Prüfe Format, Version, Werte und Referenzen vollständig vor einer Veränderung. Weise syntaktisch gültige, aber im aktuellen Kurs unbekannte Inhalts-IDs aus kompatiblen Sicherungen als nicht zuordenbar aus; erhalte diese Daten für den Export, ohne sie im aktuellen Lernstand mitzuzählen. Erkläre vor dem Import, welche lokalen Daten ersetzt werden. Erzeuge eine rückspielbare Sicherung des bisherigen Zustands, biete zusätzlich JSON-Export an und verlange eine bewusste Bestätigung. Übernimm gültige Daten atomar. Beschädigte Dateien und nicht unterstützte Formatversionen müssen ohne Verlust bestehender Daten abgewiesen werden; bei fehlgeschlagener Sicherung erfolgt keine Ersetzung. Importierte Texte werden als Daten behandelt und nicht als HTML oder Code ausgeführt. Nutze für diese erste Version einen klaren Ersetzen-Workflow; ein komplizierter automatischer Merge ist nicht nötig.

Der Lernkern funktioniert ohne Konto, Backend, Tracking, KI-API und bezahlten Dienst. Persönliche Exporte oder Lerntexte gehören nicht ins öffentliche Repository. Erkläre in den Einstellungen knapp, dass der Lernstand zunächst an Browser/Gerät gebunden ist und durch Löschen der Browserdaten verloren gehen kann; Export ist die Sicherung.

## Offlinebetrieb, Audio und Hosting

Richte die Web-App als PWA ein. Nach erfolgreichem erstmaligem Laden und bestätigter Offline-Bereitschaft sollen App, alle vier Lektionen und benötigte lokale Assets auch bei einem Offline-Neustart funktionieren. Versioniere Caches und verhindere, dass ein Update eine laufende Texteingabe verwirft. Prüfe den Produktionsbuild, nicht nur den Entwicklungsserver.

Bereite einen statischen Betrieb auf GitHub Pages vor. Berücksichtige `/geres/` konsistent in Build, Router, Assets, Manifest und Service Worker. Ein zuverlässiger Hash-Router ist für die erste Version akzeptabel. Dokumentiere Start, Build, Vorschau und einen zunächst manuell auslösbaren Veröffentlichungsworkflow. Nutze eine verfügbare Cloud-Vorschau zur Prüfung; melde eine URL nur dann als erreichbar, wenn sie tatsächlich geprüft wurde. Die öffentliche Produktveröffentlichung ist in Sitzung 05 vorgesehen.

Eine optionale Browser-Vorlesehilfe darf geeignete lokale spanische Stimmen verwenden. Wenn keine verfügbar ist, bleibt der Lernablauf funktionsfähig. Kennzeichne synthetisches Vorlesen und aktiviere keinen entfernten Sprachdienst als versteckten Ersatz. Kuratierte Audiolektionen und automatische Aussprachebewertung gehören nicht zu dieser Sitzung.

## Oberfläche und Prüfung

Gestalte für Desktop und Smartphone mit gut lesbaren Texten, klarer Hierarchie und sparsamen Bedienelementen. Achte auf Tastaturbedienung, sichtbaren Fokus, Labels, Kontrast, Touch-Ziele, Sprachkennzeichnung deutscher/spanischer Passagen und eine praktische Zeichenhilfe für spanische Eingaben. Speichere Schreibentwürfe auch beim Bereichswechsel. Eine helle konsistente Gestaltung genügt für den Einstieg.

Prüfe die tatsächlichen Risiken:

- Typprüfung, Lint, Produktionsbuild und Inhaltsvalidierung: eindeutige IDs, gültige Verknüpfungen, vollständige Lösungen/Erklärungen und keine als fertig ausgegebenen Platzhalter.
- Antwortprüfung einschließlich Akzenten, `ñ`, gültigen Varianten und Hilfezuständen; Wiederholungsplanung mit kontrollierbarer Zeit.
- Speichern/Laden, Browser-Neustart, gültiger Export/Import und zerstörungsfreie Ablehnung beschädigter oder nicht unterstützter Importe.
- Eine vollständige Lernreise im Browser einschließlich eigener Texte, Wechsel zwischen Bereichen und schmalem Smartphone-Viewport.
- Offline-Neustart nach initialer Bereitstellung sowie direkte Navigation/Neuladen unter `/geres/`.

Nutze passende schlanke Unit- und Browsertests; Vitest und Playwright sind geeignete Optionen. Führe eine eigene sprachlich-didaktische Durchsicht der vier Lektionen durch und verwende bei vorhandener Möglichkeit einen unabhängigen Prüfkontext. Berichte präzise, welche Browser-, Offline- und Inhaltsprüfungen tatsächlich ausgeführt wurden. Nicht ausführbare Prüfungen werden als offen dokumentiert.

## Abschluss der Sitzung

Behebe gefundene Fehler und stelle die Änderungen mit verständlichen Commits als reviewbare PR bereit, sofern die Cloud-Integration dies ermöglicht. Aktualisiere README und Roadmap entsprechend dem belegten Stand. Dokumentiere kurz, wie ich die Anwendung starte, eine Lektion teste, meinen Lernstand sichere und eine neue Lektion ergänze.

Gib mir zum Abschluss den erreichten Funktionsumfang, die Vorschau beziehungsweise Startanleitung, die durchgeführten Prüfungen, konkrete Grenzen und die sinnvollsten nächsten Aufgaben aus Sitzung 02. Markiere nur tatsächlich fertiggestellte Arbeit als erledigt. Ein Plan, ein UI-Mockup oder eine Sammlung leerer Seiten ist noch nicht das beabsichtigte Ergebnis.
