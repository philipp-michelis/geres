# Produktplan

Stand: 30. November 2026. Status: Planung; die erste Webversion (Sitzung 01) ist implementiert – siehe [README](../README.md) und [Roadmap](ROADMAP.md). Dieses Dokument bleibt die Planungsgrundlage, Abweichungen der Umsetzung stehen in [ARCHITECTURE.md](ARCHITECTURE.md) §9.

## 1. Ziel und Zielgruppe

geres hilft deutschsprachigen Erwachsenen, Spanisch systematisch zu lernen. Der persönliche Nutzen steht zuerst; eine kostenlose öffentliche Webversion folgt nach fachlicher und technischer Erprobung. Android ist das nächste Plattformziel, iOS eine spätere Option.

Die zentrale Erfahrung ist ein digitales Lehrbuch mit interaktiven Übungen: Eine sinnvolle Situation wird durch einen Text oder Dialog eingeführt, sprachliche Mittel werden erklärt und geübt, anschließend setzt der Lernende sie selbst ein. Wortschatz und Grammatik sind jederzeit auch unabhängig vom Kurs zugänglich.

## 2. Bestätigte Anforderungen und Arbeitsannahmen

Aus dem Projektauftrag stammen: Deutsch als Ausgangssprache, Spanisch als Lernsprache, schulische Struktur, Lektionen mit Texten und Fallbeispielen, parallel nutzbare Vokabel- und Grammatikbereiche, Web zuerst, spätere Übertragbarkeit auf Android und gegebenenfalls iOS, kostenloses öffentliches Angebot als zweites Ziel.

Für die Umsetzung empfohlene Defaults:

| Entscheidung | Arbeitsannahme und Grund |
| --- | --- |
| Einstieg | A1 ab grundlegenden Sprachmitteln; vorhandene Kenntnisse ermöglichen freies Überspringen |
| Langfristige Perspektive | A1 → A2 → B1 → B2; Veröffentlichungen weisen den tatsächlich vorhandenen Inhalt aus |
| Unterrichtssprache | Deutsche Erklärungen und Aufgabenhilfe, zunehmend mehr spanische Arbeitssprache |
| Spanische Varietät | Europäisches Spanisch als redaktioneller Ausgangspunkt; andere Standardvarianten werden passend erklärt |
| Motivation | Lernziele, sichtbarer Fortschritt und freiwillige Wiederholung; ohne Herzen, künstliche Wartezeiten oder Pflichtserien |
| Daten | Lernstand zunächst lokal im Browser, mit Export/Import; ohne Konto und automatische Cloud-Synchronisation |
| Technik | React, TypeScript und Vite; statischer Build, installierbare PWA und sauber getrennte Lernlogik |
| Umfang der ersten Sitzung | Vier ausgearbeitete A1-Einstiegslektionen, 80–100 eindeutige Wörter/Wendungen, acht kurze Grammatikartikel |

Diese Defaults ermöglichen einen konkreten ersten Bauauftrag. Sie sind keine Behauptung, dass persönliche Vorkenntnisse bereits erhoben oder alle späteren Produktentscheidungen endgültig getroffen wurden. Spätere Änderungen werden in der zuständigen Dokumentation mit ihrem Grund festgehalten.

## 3. Was schulisch aufgebaut bedeutet

Oberstufenorientierung beschreibt die Arbeitsweise: Texte verstehen, Aussagen begründen, Regeln erkennen, Sprachmittel bewusst anwenden und zunehmend eigene Texte verfassen. Sie setzt keinen Einstieg auf B1 oder B2 voraus. Als Beispiel unterscheidet der NRW-Kernlehrplan ausdrücklich neu einsetzendes und fortgeführtes Spanisch mit unterschiedlichen Zielständen. geres übernimmt daraus die Kompetenzorientierung, nicht einen Anspruch auf bundesweite Lehrplankonformität. [1]

Der GER-Begleitband berücksichtigt unter anderem Interaktion und Sprachmittlung; der handlungsorientierte Ansatz verbindet Aufgaben mit sinnvollen Situationen. Für geres leiten wir daraus eigene Lernsequenzen ab. [2][3]

Eine typische Lektion enthält:

1. Ein konkretes Lernziel und eine Alltagssituation.
2. Einen zusammenhängenden spanischen Originaltext oder Dialog mit optionalen Worterklärungen.
3. Aufgaben zum globalen und genauen Verstehen.
4. Grammatik und Wortschatz aus dem Text, verständlich auf Deutsch erklärt.
5. Kontrollierte Übungen mit nachvollziehbarem Feedback.
6. Eine eigene kurze Nachricht, Beschreibung, Sprachmittlungs- oder Sprechaufgabe.
7. Wiederholung passender Sprachmittel zu einem späteren Zeitpunkt.

Hören und Sprechen gehören zum Gesamtprodukt. In der ersten Sitzung gibt es einfache Sprechaufträge zur Selbstübung. Kuratierte Hörmaterialien werden in Sitzung 04 ergänzt; synthetisches Vorlesen ersetzt diesen Ausbau nicht.

## 4. Lernbereiche und gemeinsamer Lernstand

| Bereich | Konkreter Nutzen |
| --- | --- |
| Lernen | Empfohlener Kursweg, Lernziele, zuletzt bearbeitete Stelle, Abschlussaufgaben |
| Texte | Wieder auffindbare Dialoge, Anzeigen und kurze Sachtexte; mitgeliefertes Glossar, Verständnisfragen und passende Aufgaben |
| Vokabeln | Aktiver Abruf Deutsch–Spanisch und Spanisch–Deutsch, Kontextbeispiele, Wiederholungen und gezielte Auswahl |
| Grammatik | Suchbarer Regelbereich mit Beispielen, Erklärungen, Übungen und Verweisen auf Lektionen |
| Mein Lernen | Fällige Wiederholungen, gespeicherte Arbeiten, bearbeitete Aufgaben, Selbsteinschätzung und Datensicherung |

Alle Bereiche verwenden dieselben stabilen Inhaltskennungen. Ein aus einem Text übernommener Vokabeleintrag ist derselbe Eintrag, den der Trainer verwendet. Das bloße Lesen einer Erklärung erhöht noch keinen Leistungsnachweis. Aufgaben dürfen erneut bearbeitet werden; Versuche mit Hilfe bleiben erkennbar.

Empfohlene Vorkenntnisse werden angezeigt. Inhalte sind nicht durch künstliche Freischaltsperren blockiert. Unfertige zukünftige Kursstufen erscheinen nicht als anklickbare, vermeintlich vorhandene Lektionen.

## 5. Erste nutzbare Version

| Lektion | Fallbeispiel | Sprachlicher Schwerpunkt | Eigene Anwendung |
| --- | --- | --- | --- |
| 1. Ankommen und sich vorstellen | Kennenlernen in einem Sprachkurs | `ser`, einfache Fragen, `me llamo` als erklärte Wendung | Kurze Vorstellung für die Kursgruppe |
| 2. Ein Zimmer und seine Umgebung | Zwei einfache Zimmeranzeigen | Artikel, Plural, Adjektivangleichung, `hay` und `estar`, Ortsangaben | Zimmer und Lage beschreiben |
| 3. Lernen, arbeiten und sich verabreden | Tagesübersicht und Termin-Nachrichten | Regelmäßiges Präsens, Negation, Uhrzeit und Zeitangaben | Einen passenden Termin vereinbaren |
| 4. Gemeinsam Freizeit planen | Interessen und kurze Veranstaltungshinweise | Begrenzte Muster mit `me/te gusta/n`, Wiederholung | Aktivität auswählen und eine Einladung schreiben |

Die vier Lektionen sind ein Einstieg innerhalb von A1. Die Zahlen zu Texten, Übungen und Wortschatz sind redaktionelle Zielgrößen und kein wissenschaftlicher Nachweis einer Niveaustufe. Die detaillierte Progression steht im [Inhaltsleitfaden](CONTENT_GUIDE.md).

Die erste Version muss einen durchgehenden Lernablauf beherrschen: Lektion öffnen, Text lesen, Grammatik vertiefen, Wortschatz üben, eigene Arbeit speichern, Browser neu öffnen und fortfahren. Danach folgen gezielte Korrekturen und der Ausbau des Inhalts.

## 6. Lernerfolg und Feedback

Automatische Auswertung wird auf Aufgaben mit fachlich definierten Antworten begrenzt. Zulässige Varianten und spanische Schreibweisen müssen berücksichtigt werden. Freie Texte erhalten Musterlösungen, Checklisten und Selbsteinschätzung. Eine Wortzahl oder ein passendes Schlüsselwort ist keine belastbare Bewertung der Schreibkompetenz.

Der Lernstand unterscheidet mindestens bearbeitet, automatisch richtig gelöst, mit Hilfe gelöst und selbst eingeschätzt. Die App vergibt keine erreichte GER-Stufe aus Klicks, Streaks oder einer Anzahl abgeschlossener Lektionen. Späteres Audio und mündliche Übungen bekommen ebenfalls ihre eigenen, ehrlich beschriebenen Bewertungsgrenzen.

## 7. Bedienung und Gestaltung

Ruhige, erwachsene Lernoberfläche mit gut lesbaren Texten, klarer Hierarchie und kompakten Werkzeugen. Desktop und Smartphone werden gleichwertig unterstützt. Eine helle Leseoberfläche mit dunkelblauen und zurückhaltenden warmen Akzenten ist ein möglicher erster Entwurf; Verständlichkeit, Kontrast und Nutzbarkeit haben Vorrang.

Wichtige Anforderungen: vollständige Tastaturbedienung, sichtbarer Fokus, Touch-Ziele, skalierbare Schrift, verständliche Rückmeldungen, spanische Zeichenhilfe und kein ausschließliches Drag-and-drop. Bildschirmleser müssen deutsche und spanische Textpassagen unterscheiden können. Die erste Sitzung liefert eine kleine konsistente Oberfläche; zusätzliche Themes oder eine umfangreiche Markenwelt sind nachrangig.

## 8. Kostenloser Betrieb und Veröffentlichung

Der Lernkern benötigt zunächst weder Benutzerkonto noch KI-API, Abonnement oder eigenen Anwendungsserver. GitHub Pages ist ein geeigneter erster Hosting-Kandidat für einen statischen Build und steht für öffentliche Repositories auch mit GitHub Free bereit. Das ist eine Hosting-Option, noch keine aktive Website. Anbietergrenzen und die aktuelle Konfiguration werden vor Veröffentlichung geprüft. [4]

Lokale Speicherung bedeutet zunächst geräte- und browserbezogenen Fortschritt. Export/Import ist Teil des ersten Nutzwerts; ein späterer freiwilliger Geräteabgleich ist ein eigenständiges Vorhaben. In das öffentliche Repository gehören nur Inhalte, Code und synthetische Testdaten, keine privaten Lernnotizen oder persönlichen Exporte.

Eine öffentliche kostenlose Anwendung und eine Open-Source-Lizenz sind unterschiedliche Entscheidungen. Als Vorschlag für die spätere Rechtefreigabe gelten MIT für eigenen Code und CC BY 4.0 für selbst erstellte Lerninhalte, jeweils unter Beachtung fremder Rechte. Diese Lizenzen erlauben auch kommerzielle Weiterverwendung unter ihren Bedingungen. Diese Planungs-PR erteilt keine solche Lizenz; die Entscheidung wird vor der öffentlichen Produktveröffentlichung dokumentiert. [5][6][7]

## 9. Späterer Ausbau

Die [Roadmap](ROADMAP.md) beschreibt alle derzeit vorgesehenen Sitzungen bis B2 und den mobilen Ausgaben. KI-Tutor, automatische freie Textkorrektur, automatische Aussprachebewertung, Konten, Cloud-Sync, Klassenverwaltung und ein eigenes Content-CMS sind keine Voraussetzungen für die erste Version. Neue Funktionen werden nach ihrem Lernnutzen und den tatsächlich entstehenden Betriebskosten priorisiert.

## Quellen und Einordnung

Recherchestand: 30. November 2026. Die konkrete Kursfolge und Architektur sind Projektvorschläge, nicht Vorgaben der folgenden Quellen.

1. [NRW: Kernlehrplan Spanisch, gymnasiale Oberstufe](https://lehrplannavigator.nrw.de/system/files/media/document/file/klp_gost_spanisch.pdf), Abschnitte zu neu einsetzendem/fortgeführtem Spanisch und Kompetenzbereichen. Die 2026 festgesetzten Nachfolger treten laut [BASS-Erlass](https://bass.schule.nrw/20322.htm) ab 1. August 2027 aufsteigend in Kraft; vor curricularen Zusagen erneut prüfen.
2. [Europarat: GER und Begleitband](https://www.coe.int/en/web/common-european-framework-reference-languages).
3. [Europarat: handlungsorientierter Ansatz](https://www.coe.int/en/web/common-european-framework-reference-languages/the-action-oriented-approach).
4. [GitHub: What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).
5. [GitHub: Licensing a repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository).
6. [MIT-Lizenz](https://choosealicense.com/licenses/mit/).
7. [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).
