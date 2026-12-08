# Sitzungsroadmap

Stand: 8. Dezember 2026. **Sitzung 01 und Sitzung 02 sind umgesetzt (Umfang, Prüfungen und Grenzen siehe unten); alle übrigen Sitzungen sind offen.** Diese Roadmap ist die Arbeitsplanung für die beabsichtigte Produktentwicklung. Als erledigt gilt nur, was tatsächlich geprüft wurde.

## Vorgehen

Jede Sitzung beginnt mit dem tatsächlichen Repository-Stand und den Befunden der vorigen Sitzung. Sie endet mit einem nutzbaren, prüfbaren Ergebnis, einer normalen PR und einem kurzen Bericht zu Änderungen, Prüfungen und verbleibenden Aufgaben. Die erste Sitzung ist bereits als [kopierbarer Claude-Code-Prompt](sessions/01-foundation.md) ausgearbeitet. Folgeprompts werden anhand des dann vorhandenen Codes konkretisiert.

Die zehn Sitzungen sind fachlich abgegrenzte Arbeitspakete. Besonders umfangreiche Inhaltspakete dürfen in mehrere normale Sitzungen aufgeteilt werden, etwa 03a/03b, ohne den Anspruch an Richtigkeit zu reduzieren. Es gibt keine zugesagte Kalenderdauer und keinen Automatismus, der einen ausgefüllten Plan als Fertigstellung wertet.

## Überblick

| Sitzung | Ergebnis | Voraussetzung | Status |
| --- | --- | --- | --- |
| 01 | Nutzbare Webgrundlage mit vier A1-Einstiegslektionen | Planungsdokumente | **Umgesetzt**, Review ausstehend (Restarbeit siehe „Stand Sitzung 01“) |
| 02 | Inhaltlich und technisch überprüfter Einstieg; Fehler und Bedienprobleme behoben | 01 | **Umgesetzt** (KI-Prüfung, keine menschliche Fachprüfung, keine Geräte-/Screenreader-Prüfung; Restarbeit siehe „Stand Sitzung 02“) |
| 03 | Systematisch erweiterter A1-Kurs mit wiederkehrenden Aufgaben und Wiederholung | 02 | Offen – nächste Sitzung (Planungsentwurf: [A1-Abdeckungsmatrix](A1-ABDECKUNGSMATRIX.md)) |
| 04 | Qualifizierte Hörmaterialien und gezielte mündliche Übung im A1-Kurs | 03; Audioarbeit kann früher beginnen | Offen |
| 05 | Persönlich erprobte, öffentlich nutzbare kostenlose Webbeta | 02–04 | Offen |
| 06 | A2-Kurs und stabilisierte Webversion 1.0 | 05 | Offen |
| 07 | Android-App mit überprüftem Lernstandtransfer | 05; unabhängig von 06 möglich | Offen |
| 08 | B1-Kurs mit längeren Texten, Schreiben und Sprachmittlung | 06 | Offen |
| 09 | B2-Ausbau mit anspruchsvoller Textarbeit und Argumentation | 08 | Offen |
| 10 | Optionale iOS-App mit plattformgerechter Bedienung | 07 und bewusste iOS-Priorisierung | Optional – offen |

Die Webbeta wartet nicht auf B1/B2 oder die mobilen Apps. Version 1.0 bezeichnet hier einen stabilisierten Produktstand mit A1/A2-Angebot, keine Sprachzertifizierung. Die Verfügbarkeit von A1/A2-Inhalten wird über Lernziele und Abdeckung beurteilt, nicht durch eine feste Anzahl von Lektionen.

## Sitzung 01 – Webgrundlage und erster Lernnutzen

**Ziel:** Die gesamte Lernerfahrung einmal mit echten Inhalten durchlaufen können.

**Umsetzung:** React/TypeScript/Vite, responsive Oberfläche, fünf miteinander verbundene Lernbereiche, validierbare Inhalte mit stabilen IDs, vier A1-Einstiegslektionen, 80–100 eindeutige Wörter/Wendungen, acht kurze Grammatikartikel und ein kleiner Satz wiederverwendbarer Aufgabentypen. Lokaler Lernstand, gespeicherte Schreibentwürfe, begrenzte automatische Antwortprüfung, Selbstreflexion für freie Aufgaben, einfache dokumentierte Wiederholungsplanung sowie versionierter Export/Import. Offlinebetrieb für das erste Modul nach erfolgreichem Erstladen. Cloud-Vorschau und statisch auslieferbarer Produktionsbuild.

**Fertig, wenn:** Eine Person eine Lektion bearbeiten, in Grammatik/Vokabeln wechseln, ihre eigene Nachricht speichern, den Browser neu öffnen und weiterlernen kann. Ein Export lässt sich in einen leeren Lernstand importieren; ein ungültiger Import beschädigt keine Daten. Der Offline-Neustart und der Build unter dem vorgesehenen Projekt-Unterpfad sind geprüft. Inhalte und Anzeigen behaupten keinen vollständigen A1-Abschluss.

### Stand Sitzung 01 (30. November 2026)

**Erledigt und geprüft** (Details und Befehle: [DEVELOPMENT.md](DEVELOPMENT.md) §10):

- Web-App (React/TypeScript/Vite, statischer Build unter `/geres/`, installierbare PWA) mit den fünf verbundenen Bereichen Lernen, Texte, Vokabeln, Grammatik und Mein Lernen; gemeinsame Inhalts-IDs und ein gemeinsamer Lernstand.
- Vier Lektionen, 98 Vokabeleinträge (Wörter und Wendungen, teils gebündelt; keine Lexemzählung), acht Grammatikartikel, 42 Übungen (Auswahl, Lücken, Kurzantwort, Satzordnung, Schreiben, Sprechen als Selbstübung); alles neu verfasst, mit Herkunfts-, Rechte- und Prüfangaben.
- Antwortprüfung mit Akzent-/`ñ`-/Variantenlogik, einfache dokumentierte Wiederholungsplanung mit testbarer Zeit, fortsetzbare Wiederholungssitzungen, lokale Speicherung in IndexedDB, Schreibentwürfe, Selbsteinschätzung.
- Versionierter Export/Import mit vollständiger Vorabprüfung, Vorschau, ausdrücklicher Bestätigung, verifizierter Sicherung vor dem Ersetzen und atomarem Ersetzen; unbekannte Inhalts-IDs bleiben erhalten.
- Offline-Neustart des Produktionsbuilds (Chromium), Update nur auf Klick ohne Verlust laufender Eingaben, Direktaufruf/Neuladen unter `/geres/`.
- 181 Unit-/Inhaltstests, 17 Browsertests (Desktop und Smartphone-Viewport), axe-Prüfung aller Hauptseiten; Typprüfung, Lint und Produktionsbuild ohne Fehler.
- Eigene sprachlich-didaktische Durchsicht und eine KI-Gegenprüfung in einem getrennten Kontext mit 36 Befunden; hohe und mittlere Befunde (außer der Lernbelastung der Lektionen 2 und 3) wurden korrigiert, einige niedrige blieben teils offen ([reviews/S01-content-review.md](reviews/S01-content-review.md)).

**Offen – nicht erledigt und nicht als erledigt zu behandeln:**

- **Keine fachkundige menschliche Prüfung** (Muttersprachler/Lehrkraft) und **keine Erprobung mit Lernenden**; der Prüfstand der Inhalte bleibt `reviewed-with-findings` mit ausdrücklich offenen Punkten.
- Keine Prüfung in Firefox und Safari, auf iOS und auf echten Android-Geräten; keine Prüfung mit Screenreadern (NVDA, VoiceOver, TalkBack); keine manuelle Bedienung auf einem physischen Smartphone.
- `ci.yml` lief auf der PR zu Sitzung 01 erfolgreich (Jobs `check` und `e2e`). **`deploy-pages.yml` wurde nicht ausgeführt**, ebenso wenig die Pages-Actions; ob neuere Hauptversionen der Actions existieren, wurde nicht geprüft. Es gibt **keine veröffentlichte Website** und keine öffentliche Vorschau-URL.
- Die Vorlesehilfe wurde nicht mit einer echten lokalen spanischen Stimme getestet.
- Keine kuratierten Audios, keine Aussprachebewertung (Sitzung 04); Lizenzentscheidung für Code und Inhalte (vor Sitzung 05).
- Der Kurs ist ein Einstiegsmodul mit vier Lektionen – kein vollständiger A1-Kurs.

**Konkrete Aufgaben für Sitzung 02** (aus Prüfung und Tests abgeleitet; Bearbeitungsstand: siehe „Stand Sitzung 02“ unten): Fachprüfung und persönlicher Testdurchlauf mit Rückmeldung einholen; Belastung durch neue Formen in Lektion 1 (sieben Pronomen + `ser`) und Lektion 3 (zwölf Zahlen + drei Verbklassen) prüfen und ggf. entzerren; Tastaturbedienung des Lesetextes verbessern (viele Wortschaltflächen); Such-/Filterfunktion und gezielte Fehlerwiederholung nur dort ergänzen, wo sie den Einstieg konkret verbessert; Browser-/Gerätetests (Firefox, Safari, Android) und Screenreader-Durchlauf; `deploy-pages.yml` einmal real ausführen (Pages-Einstellungen vorausgesetzt).

## Sitzung 02 – Einstiegsmodul prüfen und verbessern

**Ziel:** Die Grundlage vor größerer Inhaltsproduktion anhand echter Nutzung verbessern.

**Umsetzung:** Alle vier Lektionen separat auf sprachliche Richtigkeit, eindeutige Antworten, Belastung durch neue Formen und deutsche Verständlichkeit prüfen. Reviewer und Prüfumfang festhalten; wenn keine fachkundige menschliche Prüfung verfügbar ist, verbleibende Unsicherheit ausdrücklich dokumentieren. Persönlichen Testdurchlauf durchführen, sofern Rückmeldung vorliegt; unabhängig davon bekannte technische Fehler bearbeiten. Navigation, mobile Eingabe, Zeichenhilfe, Lesefluss, Feedback und Wiederholungsplanung nach Befunden verbessern. Schlanke Anleitung zum Hinzufügen einer Lektion und automatisierte Inhaltsprüfung vervollständigen. Such-/Filterfunktionen und gezielte Fehlerwiederholung nur dort ergänzen, wo sie den Einstieg konkret verbessern.

**Fertig, wenn:** Fachliche Fehler und Blocker aus der Prüfung behoben sind, Überschneidungen keine doppelten Lernstände erzeugen und ein neuer Inhalt nach dem dokumentierten Schema ergänzt werden kann. Technische Abnahme und redaktioneller Review bleiben getrennt nachweisbar.

### Stand Sitzung 02 (8. Dezember 2026)

Bericht mit Befunden und Prüfumfang: [sessions/02-qualification.md](sessions/02-qualification.md). Inhaltsprüfung: [reviews/S02-content-review.md](reviews/S02-content-review.md). Tatsächlich ausgeführte und nicht ausgeführte Tests: [DEVELOPMENT.md](DEVELOPMENT.md) §10.

**Umgesetzt:**

- **Fundament-Fehler behoben und abgesichert:** Aufgabenfassungen (`revision`/`resetsProgressSince`) werden aus den Inhalten übernommen, veraltete Fortschrittsmarken zählen nach einem Reset nicht wieder; das IndexedDB-Upgrade legt nur fehlende Speicher an (`DB_VERSION` bleibt 1, Test mit simuliertem Versionssprung); Wiederholungssitzungen haben Obergrenzen, doppelte Karten werden entfernt.
- **Lernweg:** Lektionen sind in Lernschritte gegliedert (5/5/6/3) mit „Wozu?“, Zwischenerklärung in Portionen, Wörtern, Aufgaben und sieben neuen Kurzchecks; eigene Schritt-Route `#/lernen/<lektion>/schritt/<schlüssel>`; Kurzorientierung beim ersten Start, „Weiterlernen“ mit nächstem Schritt; klarere Rückmeldung bei Aufgaben (keine Lösung bei leerer Eingabe, markierte Antworten, Fokus auf der Rückmeldung).
- **Inhalte L1–L4:** Befunde aus Sitzung 01 teilweise abgearbeitet, 20 weitere Befunde einer unabhängigen **KI**-Gegenprüfung bewertet (Status je Befund im S02-Protokoll); Inhaltsversion 0.2.0. **Keine** Prüfung durch Muttersprachler, Lehrkräfte oder Lernende.
- **Textleser:** ein Tab-Stopp je Absatz (Roving-Tabindex), Pfeiltasten, Esc, Wendungen als Ganzes, Glossar seitlich bzw. als Bottom-Sheet, Wortliste, „Zur Wiederholung hinzufügen“ ohne Fokusverlust; Trefferflächen der Wörter ≥ 44 px.
- **Vokabeltrainer:** Zähler und Start je Richtung/Lektion korrekt; Phasen neu · fällig · heute bearbeitet · später; Suche mit Beugungsformen und ohne Akzente; „Schwierige Karten üben“; Ergebnisübersicht je Karte und „Fehler nochmal üben“; Rückfrage statt stillem Abbruch einer laufenden Sitzung; Zeichenleiste und Tastaturverhalten auf schmalen Bildschirmen.
- **Gestaltung (gezielt, kein Redesign):** Touch-Ziele, Scroll-Abstände unter Kopfzeile und Navigation, scrollbare Tabellen (Tastaturfokus), kompakter Wiederholungsstand; Sichtprüfung von 320 bis 1920 px.
- **Tests und CI:** erweiterte Unit-, Inhalts- und Browsertests; Firefox, WebKit und WebKit mit iPhone-Emulation als zusätzliche Engine-Läufe; CI-Jobs `e2e-engines` und `testkandidat` (herunterladbares Artefakt); `deploy-pages.yml` mit Bestätigungswächter. **Nichts davon ist eine Veröffentlichung.**
- **Planung:** [A1-Abdeckungsmatrix](A1-ABDECKUNGSMATRIX.md) als Entwurf für Sitzung 03 (kein A1-Nachweis).

**Weiterhin offen (nicht als erledigt zu behandeln):**

- Fachkundige Prüfung der Inhalte (Muttersprachler/Lehrkraft) und Erprobung mit Lernenden; ob die Lernbelastung der neu gegliederten Lektionen angemessen ist, ist **nicht erprobt**.
- Prüfung auf **echten Geräten** (Smartphone/Tablet), insbesondere das Verhalten mit **echter Bildschirmtastatur** (Zeichenleiste über der Tastatur). Die Engine-Läufe (Firefox/WebKit) und die iPhone-Emulation sind automatisierte Läufe, **keine** Geräteprüfung.
- Screenreader-Durchlauf (NVDA, VoiceOver, TalkBack); axe prüft nur einen Teil der Barrierefreiheit.
- `deploy-pages.yml` wurde **nie ausgeführt**; Pages ist im Repository nicht eingerichtet; die Funktion des Workflows ist ungeprüft. Es gibt keine veröffentlichte Website.
- Offline-Betrieb und Updates über längere Zeit auf echten Geräten; Erstbesuch ohne Verbindung; Vorlesehilfe mit echter lokaler spanischer Stimme.
- Hör- und Sprechanteile (Sitzung 04); Lizenzentscheidung (vor Sitzung 05).
- Offene Befunde im S02-Protokoll (u. a. Natürlichkeit des L1-Dialogs, `mucho gusto`/`encantado/-a`, `acceptDe` bei `quedar`/`hay`, Belastung des Schritts „hay und estar“).

**Vorbereitung Sitzung 03:** Die [Abdeckungsmatrix](A1-ABDECKUNGSMATRIX.md) skizziert ca. zwölf Lektionen (Ziele, Situationen, Grammatikvoraussetzungen, Wortschatzbereiche, Wiederholungspunkte, Abhängigkeiten, offene Hör-/Sprechanteile) und listet die vor dem Schreiben zu entscheidenden Fragen (Einführung von `tener`/`ir`, Stammwechselverben, Sprachvarietät). Das Lernweg-Modell (`Lesson.parts`), die Validierung (8–14 Aufgaben je Lektion, lexikalische Progression) und der Ablauf in [AUTHORING.md](AUTHORING.md) tragen neue Lektionen ohne weiteren Umbau; vor dem Ausbau sollte – wenn möglich – die menschliche Fachprüfung der Lektionen 1–4 und ein persönlicher Testdurchlauf mit Rückmeldung stehen.

## Sitzung 03 – A1 systematisch ausbauen

**Ziel:** Vom Einstiegsmodul zu einem zusammenhängenden Anfängerangebot gelangen.

**Umsetzung:** Eine Abdeckungsmatrix mit Lernzielen, Sprachmitteln, Aufgaben und Wiederholung erstellen. Die vier vorhandenen Lektionen fortführen, etwa zu Einkaufen, Essen, Orientierung, Familie, Tagesablauf, Bedürfnissen, Reisen und einfachen Plänen. Zusätzliche Verben und Formen transparent einführen; `tener`, `ir`, häufige unregelmäßige Verben und reflexive Alltagsverben passend einordnen. Als Arbeitsgröße zunächst ungefähr zwölf Lektionen insgesamt anstreben; die fachliche Abdeckung bestimmt den tatsächlichen Umfang. Vokabeln und Grammatik aus denselben Inhalten erweitern. Zwischenwiederholungen, einfache Sprachmittlung und gespeicherte eigene Texte ergänzen.

**Fertig, wenn:** Neue Formen vorbereitet sind, das Niveau nicht unvermittelt springt, Wiederholungen frühere Inhalte erneut verlangen und die tatsächliche Abdeckung ausgewiesen ist. Fehlende Hör-/Sprechanteile erscheinen als offener Ausbau für Sitzung 04; die Zahl zwölf wird nicht als A1-Nachweis verwendet.

## Sitzung 04 – Hören, Aussprache und Sprechen

**Ziel:** Den Kurs um tatsächlich nutzbare auditive und mündliche Lerngelegenheiten erweitern.

**Umsetzung:** Eigene oder passend lizenzierte, sprachlich geprüfte Audioaufnahmen mit Sprecher-/Quellen-/Rechteangaben ergänzen. Für wesentliche A1-Szenarien Hörziele, passende Aufgaben und nachträglich einblendbare Transkripte erstellen. Natürliches und lernfreundlich langsames Abspielen, Wiederholen und zugängliche Audiosteuerung. Aussprachehinweise für Deutschsprachige mit begrenzten Übungszielen. Sprechen über vorbereitete Dialoge, Rollen und Selbstvergleich; eine lokale Aufnahmefunktion nur nach bewusster Aktion und ohne versteckte Übertragung. Vorlese-TTS separat als synthetische Hilfe kennzeichnen.

**Fertig, wenn:** Audios technisch und inhaltlich geprüft sind, Transkripte/Antworten übereinstimmen und der Offlineumfang verständlich ist. Sprechübung oder Aufnahme wird nicht automatisch als korrekte Aussprache bewertet. Fehlende qualifizierte Audiodateien werden offen als Restarbeit geführt, ohne Hörkompetenz als erledigt zu markieren.

## Sitzung 05 – Öffentliche Webbeta

**Ziel:** Eine kostenlose, verlässlich nutzbare Webversion veröffentlichen.

**Umsetzung:** Durchgehende persönliche Nutzung und unabhängige fachliche Prüfung der verfügbaren Kursinhalte auswerten. Mobile und Desktop-Bedienung, Tastatur-/Screenreader-Zugänglichkeit, Offline-Neustarts, Speicherfehler, Export/Import und Inhaltsupdates mit vorhandenem Lernstand prüfen. Drittanbieteraufrufe und Abhängigkeiten inventarisieren. Quellcode-/Inhaltslizenzen, Audio-/Bildrechte und notwendige Anbieter-/Datenschutzhinweise für das tatsächlich gewählte Hosting fertigstellen. Der Hostinganbieter kann Verbindungsdaten verarbeiten, auch wenn Lernstände lokal bleiben; pauschale Aussagen wie „keine Datenverarbeitung“ vermeiden. Dokumentierte Veröffentlichung mit überprüfter URL, Versionsangabe und einfachem Rückweg auf den vorigen Build.

**Fertig, wenn:** Die veröffentlichte Website tatsächlich erreichbar ist, ihr vorhandener Lernumfang korrekt beschrieben wird und keine bekannten Blocker den vorgesehenen Lernablauf verhindern. Die persönliche Erprobung wird durch ein tatsächliches Ergebnis belegt. Falls sie noch fehlt, endet die technische Arbeit mit einem reviewbaren Kandidaten und einer kurzen konkreten Testanleitung.

## Sitzung 06 – A2 und stabile Webversion 1.0

**Ziel:** Alltagssituationen ausführlicher behandeln und das Produkt auf Basis der Webbeta stabilisieren.

**Umsetzung:** Niveaugerechte Erzählungen, Nachrichten, Erfahrungen, Pläne, Vergleiche und begründete Entscheidungen. Vergangenheitsformen, Objektpronomen und weitere Sprachmittel anhand der Abdeckungsmatrix dosieren und kontrastiv erklären. Lesen, Hören, Schreiben, Sprechen und Sprachmittlung gemeinsam ausbauen. Varianten und Mehrdeutigkeiten in Antwortmodellen prüfen. Freie Aufgaben weiterhin mit klaren Bewertungskriterien; keine unbelegte KI-Gesamtnote. Technische und redaktionelle Befunde aus dem öffentlichen Einsatz bearbeiten.

**Fertig, wenn:** A2-Lernziele durch passende Inhalte und Aufgaben repräsentiert sind, A1-Fortschritt bei Updates erhalten bleibt und die Webversion im vorgesehenen Umfang stabil nutzbar ist. Veröffentlichung benennt Inhaltsabdeckung und Grenzen.

## Sitzung 07 – Android

**Ziel:** Die mobile Nutzung über eine getestete Android-App ermöglichen.

**Umsetzung:** Zu Beginn die Anforderungen an die Oberfläche konkretisieren: Wenn native Bedienelemente gewünscht sind, Expo/React Native mit eigener mobiler Oberfläche und gemeinsamem TypeScript-Kern verwenden. Wenn die bewährte Weboberfläche im App-Paket genügt, Capacitor mit gezielten nativen Anpassungen wählen und ausdrücklich als diesen Weg dokumentieren. Diese Entscheidung nicht durch einen leeren Scaffold vorwegnehmen. Offlineinhalte, Android-Speicheradapter, Dateiexport/-import, Audio, Tastatur, Zurück-Navigation, Systemdarstellung und Barrierefreiheit prüfen. Versionierte Datenformate übernehmen; Datentransfer zunächst bewusst durch Export/Import. Geräteübergreifenden automatischen Sync nicht suggerieren.

**Fertig, wenn:** Ein installierbares Testartefakt existiert und auf einem realen Android-Gerät der Lernablauf einschließlich Offlinebetrieb und Datenübernahme geprüft ist. UI-Wiederverwendung und verbleibende plattformspezifische Arbeit werden ehrlich ausgewiesen. Store-Veröffentlichung ist ein separater Auslieferungsschritt, wenn gewünscht.

## Sitzung 08 – B1 und selbstständige Anwendung

**Ziel:** Zusammenhängendes Verstehen und Äußern zu vertrauten und gesellschaftsnahen Themen ausbauen.

**Umsetzung:** Längere Texte und Dialoge zu Arbeit, Reisen, Zusammenleben, Medien und Kultur. Erfahrungen strukturiert erzählen, Meinungen begründen, Informationen für andere zusammenfassen und alltägliche Probleme lösen. Grammatik systematisch wiederholen und situationsbezogen erweitern; erforderliche neue Formen erklären. Portfolio aus eigenen Arbeiten mit transparenten Checklisten und optionalem fachkundigem Feedback. Hör- und Sprechanteile parallel erweitern, nicht erst als späteres Zusatzpaket anhängen.

**Fertig, wenn:** B1-Inhalte in der Abdeckungsmatrix nachvollziehbar sind, Rückgriffe auf A1/A2 funktionieren und anspruchsvollere freie Aufgaben ehrliches Feedback bieten. Ein absolvierter Kurs wird nicht als offizieller B1-Nachweis ausgegeben.

## Sitzung 09 – B2 und vertiefte Oberstufenarbeit

**Ziel:** Differenzierte Textarbeit, Argumentation und Perspektivwechsel ermöglichen.

**Umsetzung:** Thematische Dossiers zu gesellschaftlichen Fragen, Arbeitswelt, Medien und unterschiedlichen Regionen der spanischsprachigen Welt. Texte erschließen und vergleichen, begründet Stellung nehmen, Positionen abwägen und Informationen adressatengerecht vermitteln. Komplexere Grammatik und Register in ihren Funktionen erarbeiten. Originalmaterialien selbst erstellen oder Nutzungserlaubnis dokumentieren. Aktuelle Sachinformationen mit Quellen und Stand versehen. Hörmaterialien, Sprechaufträge und Schreibaufgaben auf das Niveau abstimmen.

**Fertig, wenn:** Dossiers sprachlich und fachlich geprüft sind, die Aufgaben tieferes Verstehen verlangen und die behauptete Abdeckung zutrifft. Eine konkrete Abitur- oder Bundeslandzuordnung wird nur mit eigener, aktueller Zuordnungsmatrix ergänzt; die allgemeine Oberstufenorientierung bleibt davon getrennt.

## Sitzung 10 – iOS, optional

**Ziel:** Den vorhandenen mobilen Ansatz bei entsprechendem Bedarf auf iPhone/iPad bringen.

**Umsetzung:** Den in Sitzung 07 gewählten Mobile-Weg verwenden. iOS-spezifische Dateien, Audiofreigaben, Hintergrund-/Speicherverhalten, Safe Areas, Tastatur, Schriftvergrößerung und Screenreader prüfen. Signierung und Testverteilung in einer geeigneten Buildumgebung vorbereiten. Verfügbare Apple-Zugänge und mögliche Kosten erst für den konkret gewählten Auslieferungsweg klären.

**Fertig, wenn:** Ein realer iOS-Build und ein dokumentierter Gerätetest vorliegen; vorhandener Web-/Android-Fortschritt per unterstütztem Format übertragbar ist. Ein bloß kompilierender Webbuild wird nicht als iOS-Abnahme bezeichnet.

## Bewusst eigenständige spätere Vorhaben

Optionaler verschlüsselter Geräteabgleich, freiwilliger KI-Tutor, qualifizierte automatische Text-/Aussprachebewertung, Lehrkräftefunktionen, weitere Ausgangssprachen und Community-Autorenwerkzeuge erhalten bei tatsächlichem Bedarf eigene Sessions. Sie sind kein Bestandteil der zehn derzeit geplanten Pakete und blockieren den kostenlosen Lernkern nicht.

## Pflege der Roadmap

Nach jeder Sitzung Status, PR/Commit, tatsächlich geprüften Umfang und konkrete Restarbeit ergänzen. Offene Arbeit bleibt offen. Fachliche Prüfung, persönliche Erprobung, Browser-/Gerätetests und Veröffentlichung werden nur dann als erfolgt markiert, wenn sie tatsächlich stattgefunden haben. Bekannte Fehler aus einer früheren Sitzung haben Vorrang vor kosmetischem Umfangswachstum.
