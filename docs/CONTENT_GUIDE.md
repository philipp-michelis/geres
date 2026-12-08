# Inhaltsleitfaden für geres

Stand: 30. November 2026. Dieser Leitfaden beschreibt die redaktionellen Anforderungen für die erste Umsetzungssitzung S01 und den späteren Inhaltsausbau.

## 1. Didaktische Ausrichtung

geres vermittelt Spanisch für Deutschsprachige anhand zusammenhängender Situationen, verständlicher Erklärungen und eigener Anwendung. Die Arbeitsweise orientiert sich am schulischen Fremdsprachenunterricht: lesen, sprachliche Muster erkennen, Regeln verstehen, üben und etwas selbst ausdrücken. Erwachsenengerechte Themen beginnen mit einfachen sprachlichen Mitteln. „Oberstufe“ bezeichnet diese Arbeitsweise; Vorwissen auf B1 oder B2 wird nicht vorausgesetzt.

Der GER und ausgewählte deutsche Lehrpläne dienen als Orientierung. geres behauptet weder Zertifizierung noch vollständige Lehrplanabdeckung. Vier Starterlektionen ergeben keinen vollständigen A1-Kurs. Die Niveaueinordnung einzelner Materialien bleibt eine redaktionelle Einschätzung, die im Review überprüft wird.

Kurs, Texte, Vokabeln und Grammatik sind parallel zugänglich. Sie greifen auf dieselben Inhalte zurück. Empfohlene Voraussetzungen werden angezeigt, ohne fortgeschrittenere Inhalte künstlich zu sperren. Sprachmittel haben einen erkennbaren Zweck innerhalb einer Situation.

## 2. Verbindlicher Inhalt für S01

S01 liefert vier vollständige A1-Einstiegslektionen mit insgesamt **80–100 eindeutigen Wörtern und Wendungen**. Wiederverwendete Einträge zählen einmal; Artikel und Beispielsätze erhöhen die Anzahl nicht künstlich. Diese Mengen sind redaktionelle Zielgrößen.

| Lektion | Situation und eigene Anwendung | Neuer Schwerpunkt |
| --- | --- | --- |
| `geres-a1-l01` | Im Sprachkurs ankommen, sich vorstellen, eine kurze Vorstellung für die Gruppe verfassen | Pronomen und `ser`; `me llamo` als erklärte feste Wendung; einfache Fragen |
| `geres-a1-l02` | Zimmeranzeigen und Wohnumgebung verstehen; ein Zimmer beschreiben | Artikel, Genus, Plural und Adjektivangleichung; `hay` und `estar`; wenige Ortsangaben |
| `geres-a1-l03` | Lernen, Arbeiten und Termine besprechen; eine kurze Terminabsprache schreiben | Regelmäßiges Präsens, Negation, Uhrzeit und einfache Zeitangaben |
| `geres-a1-l04` | Interessen vergleichen und gemeinsame Freizeit planen; eine passende Aktivität vorschlagen | Auf `me/te gusta/gustan` begrenzte Muster; bekannte Sprachmittel wiederholen |

Jede Lektion enthält einen eigenen zusammenhängenden Text oder Dialog, **8–14 Übungen**, mindestens eine eigene Schreibaufgabe und eine einfache Sprech-/Selbstübung. Diese Aufgaben zählen zur Übungsmenge. Die Textlänge steigt ungefähr von **60–90 auf 100–150 Wörter**. Entscheidend bleiben Verständlichkeit und Zusammenhang.

`ir`, `ir a + Infinitiv` sowie bisher ungelehrte reflexive und unregelmäßige Verben gehören in spätere Inhalte. Unvermeidbare Wendungen werden als Chunks erklärt und nicht stillschweigend als beherrscht vorausgesetzt. Auch attraktive Fallbeispiele dürfen die Progression nicht überfordern.

Genau acht kurze Grammatikartikel begleiten S01:

1. Pronomen und `ser`.
2. Fragen und Negation.
3. Artikel und Genus.
4. Plural und Adjektivangleichung.
5. `hay`, `estar` und `ser` nach kommunikativer Funktion.
6. Regelmäßiges Präsens.
7. Zahlen, Uhrzeit und Zeitangaben.
8. `gustar`: die vereinbarten Grundmuster.

Artikel können mehrere Lektionen unterstützen. Ihre Übungen referenzieren kanonische Aufgaben, statt unabhängige Kopien anzulegen.

## 3. Aufbau einer Lektion

Am Anfang stehen zwei oder drei konkrete Lernziele, etwa „Ich kann Herkunft und Namen nennen“. Danach folgen Situation, Text und Aufgaben zum Gesamtverständnis sowie zu ausgewählten Informationen. Wortschatzhilfen sind gezielt abrufbar; eine vollständige Übersetzung wird nicht ungefragt vorgeschaltet.

Die Regelerklärung erfolgt auf Deutsch mit kurzen spanischen Beispielen und passenden Gegenbeispielen. Kontrollierte Übungen führen zur Abschlussaufgabe. Lösungen erklären, warum eine Antwort passt. Fehler führen zu einem verständlichen Hinweis und einer passenden Wiederholungsmöglichkeit.

Eine Schreibaufgabe benennt Adressat, Zweck und benötigte Informationen. Eine Sprechaufgabe bietet eine Rolle, wenige Stichpunkte und einen Mustervergleich. Selbstübungen verlangen weder Mikrofonfreigabe noch automatisierte Sprachanalyse. Kulturelle Hinweise beschreiben konkrete Situationen und vermeiden pauschale Aussagen über Menschen oder Länder.

## 4. Wiederverwendbare Inhaltsdaten

Inhalte erhalten stabile, sprechende IDs, beispielsweise `geres-a1-l01`, `geres-grammar-ser`, `geres-vocab-saludos-001` und `geres-ex-a1-l01-001` (die tatsächlichen Artikel-IDs stehen in `src/content/builders.ts`). Lernschritte (`Lesson.parts`) sind **keine** eigene ID-Art: Sie werden über einen Schlüssel innerhalb der Lektion angesprochen und speichern keinen eigenen Fortschritt. Lernschritte sind **keine** eigene ID-Art: Sie werden über einen Schlüssel innerhalb der Lektion angesprochen (`Lesson.parts`) und speichern keinen eigenen Fortschritt. Eine Rechtschreibkorrektur erzeugt keine neue Identität. Eine wesentlich andere Aufgabe erhält eine neue ID; Migrationen werden dokumentiert.

Jeder Inhaltsdatensatz besitzt Typ, Titel, Sprache beziehungsweise Varietät, Niveauempfehlung, Version, Quellen-/Rechteangaben und Reviewstatus. Lektionen referenzieren Texte, Vokabeleinträge, Grammatikartikel und Übungen über IDs. Referenzen müssen auflösbar und IDs eindeutig sein.

Vokabeleinträge enthalten spanisches Wort oder Wendung, deutsche Bedeutung, Wortart, nötigen Artikel beziehungsweise Genus, gegebenenfalls Plural, einen passenden Beispielsatz und eine Kontextzuordnung. Mehrdeutige Wörter erhalten erklärten Kontext. Legitime regionale Varianten werden gekennzeichnet; europäisches Spanisch kann redaktioneller Standard sein, ohne andere Standardvarianten pauschal abzuwerten.

Übungen speichern Aufgabenart, Lernziel, Lösung beziehungsweise Bewertungsraster, erlaubte Varianten, Erklärung und benötigte Inhaltsreferenzen. Lesereihenfolge, Darstellungsform und Lernfortschritt bleiben von der fachlichen Inhaltsidentität getrennt.

Die technische Umsetzung dieser Regeln (Schema, Validierung, lexikalische Progressionsprüfung, Neuanlage von Lektionen) beschreibt [AUTHORING.md](AUTHORING.md); geprüft wird sie durch `npm run validate:content`.

## 5. Antwortprüfung und Lernstand

Automatische Bewertung ist auf geschlossene oder klar begrenzte Antworten beschränkt. Normalisierung darf Unicode-Darstellung, überflüssige Leerzeichen und aufgabenabhängig Großschreibung berücksichtigen. Sie darf Akzente oder `ñ` nicht pauschal entfernen. `sí/si`, `él/el` oder `está/esta` können verschiedene Funktionen haben. Erlaubte Antworten und Orthografietoleranzen werden je Aufgabe festgelegt.

Feedback unterscheidet fachlich richtige Antwort, Orthografiehinweis und inhaltlichen Fehler. Bei Aufgaben zur Akzentsetzung ist der Akzent selbst Teil des Lernziels. Eine deutsche Tastatur erhält zugängliche Hilfen für spanische Zeichen.

Freie Texte bekommen Musterantwort, transparente Checkliste und Selbstreflexion. Länge, Schlüsselwörter oder Absenden begründen keine automatische Note. Selbstbewertung gilt nicht als objektiver Kompetenznachweis. Der Lernstand unterscheidet mindestens bearbeitet, automatisch geprüft, mit Hilfe gelöst und selbst eingeschätzt. Er vergibt keine vermeintlich bestätigten GER-Niveaus.

Für Deutschsprachige werden relevante Kontraste ausdrücklich erklärt: Artikel und Genus, Adjektivangleichung, Pronomengebrauch und Negation. `ser/estar` wird nicht allein durch „dauerhaft/vorübergehend“ erklärt. Weitere Kontraste erscheinen erst, wenn die zugehörigen Sprachmittel eingeführt werden.

## 6. Originalität, Quellen und redaktioneller Review

Texte, Dialoge, Beispiele und Aufgaben werden für geres neu verfasst. Quellen dienen der fachlichen Orientierung; eine Quellenangabe ersetzt keine Nutzungsrechte. Fremde Texte, Bilder oder Audios werden nur mit dokumentierter Erlaubnis beziehungsweise geeigneter Lizenz übernommen. Die Herkunft eigener und KI-unterstützter Inhalte wird transparent erfasst.

Zulässige Reviewstatus sind `draft`, `reviewed-with-findings` und `reviewed`. Ein Review protokolliert Datum, prüfende Instanz, sprachliche Richtigkeit, Progression, Lösungen, Varianten und verbleibende Findings. KI-Gegenprüfung darf als solche dokumentiert werden; sie wird nicht als Prüfung durch eine qualifizierte Lehrkraft dargestellt.

S02 prüft Inhalte und korrigiert Fehler. S03 erweitert A1 systematisch. S04 ergänzt redaktionell geprüftes Hörmaterial. Optionale TTS-Wiedergabe in S01 ist eine Vorlesehilfe und belegt keine Hörkompetenz. S05 bereitet die öffentliche Webbeta vor. Jede Erweiterung erhält dieselben Inhalts- und Reviewanforderungen.

## 7. Fachliche Referenzen

- [Europarat: handlungsorientierter Ansatz](https://www.coe.int/en/web/common-european-framework-reference-languages/the-action-oriented-approach) – zusammenhängende Szenarien und kommunikative Aufgaben.
- [GER-Begleitband 2020](https://book.coe.int/en/education-and-modern-languages/8150-common-european-framework-of-reference-for-languages-learning-teaching-assessment-companion-volume.html) – Orientierung für Kompetenzbeschreibungen.
- [NRW: Kernlehrplan Spanisch, Fassung 2014](https://lehrplannavigator.nrw.de/system/files/media/document/file/klp_gost_spanisch.pdf) – neu einsetzendes und fortgeführtes Spanisch; zum Leitfadenstand noch geltende Fassung.
- [Hessen: Kerncurriculum Spanisch 2024](https://kultus.hessen.de/sites/kultus.hessen.de/files/2024-11/kerncurriculum_gymnasiale_oberstufe-spanisch.pdf) – verknüpfte kommunikative, kulturelle und methodische Kompetenzen.
- [Instituto Cervantes: Grammatik A1–A2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm) – sprachspezifische Orientierung; keine verbindliche Reihenfolge der geres-Lektionen.
- [RAE: Orthografie](https://www.rae.es/diccionario-estudiante/docs/ortografia.pdf) – Referenz für Schreibweise und Akzentsetzung.
