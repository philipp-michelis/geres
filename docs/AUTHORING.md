# Neue Lektion ergänzen

Dieses Dokument beschreibt, wie ein Inhalt nach dem vorhandenen Schema ergänzt wird. Die redaktionellen Regeln (Progression, Antwortprüfung, Originalität, Review) stehen im [Inhaltsleitfaden](CONTENT_GUIDE.md); hier geht es um die technische Umsetzung. Alle Inhalte sind getypte TypeScript-Module (`src/content`), geprüft von `npm run validate:content`.

## 1. Bausteine und IDs

| Baustein | ID-Muster | Datei |
| --- | --- | --- |
| Lektion | `geres-a1-l05` | `src/content/course/l05.ts` (Lektion + Text + Übungen) |
| Lernschritt | Schlüssel, z. B. `ich-und-du` (nur innerhalb der Lektion eindeutig; **keine** globale ID) | `Lesson.parts` in derselben Datei |
| Text | `geres-text-a1-l05` | dieselbe Datei |
| Vokabel | `geres-vocab-<thema>-NNN` | `src/content/vocab/l05.ts` |
| Grammatikartikel | `geres-grammar-<slug>` | `src/content/grammar/…` |
| Übung | `geres-ex-a1-l05-NNN` | in der Lektionsdatei |

IDs sind **dauerhaft**. Eine Rechtschreibkorrektur erzeugt keine neue ID und setzt keinen Lernstand zurück; eine wesentlich andere Aufgabe bekommt eine **neue** ID. Soll eine überarbeitete Aufgabe früheren Fortschritt nicht mehr als Nachweis zählen, erhöht man `revision` und setzt `resetsProgressSince` auf diese Revision (die Versuche bleiben gespeichert und werden nur als „Aufgabe überarbeitet“ markiert; seit Sitzung 02 werden beide Werte aus den Inhalten übernommen und nach dem Reset zählen alte Marken wie „automatisch richtig“ nicht wieder). Reine Korrekturen (Schreibweise, Feedbacktext) lassen `revision` unverändert. Fortschritt verweist immer auf IDs, nie auf Positionen.

Eine Übung gehört **genau einer** Lektion. Grammatikartikel verweisen nur auf diese Übungen (`exerciseIds`), kopieren sie nicht – so gibt es keinen doppelten Lernstand.

## 2. Schritte

1. **Vokabeln** in `src/content/vocab/l05.ts` mit `vocab(vocabId('thema', n), 5, { … })` (Hilfsfunktionen in `src/content/builders.ts`):
   `es` (bei Nomen mit Artikel), `de`, `pos`, `gender` (`m`/`f`/`mf`, nur Nomen), `acceptDe`/`acceptEs` (zusätzlich zulässige Antworten; die Anzeigeform ist immer zulässig), `forms` (alle im Kurs vorkommenden Formen, klein geschrieben – sie speisen das Glossar im Text; sonst werden sie aus `es`/`plural` abgeleitet), `example`, `context` (Inline-Markup erlaubt).
2. **Text** und **Lektion** in `src/content/course/l05.ts` nach dem Muster von `l04.ts`: `TextDoc` mit Absätzen (`es` als Klartext, `de` als Übersetzung), `Lesson` mit 2–3 Lernzielen, `recommended` (nur Anzeige, keine Sperre), `focus`, `grammarIds`, `vocabIds`, `exerciseIds`, `parts`, `rights`, `review`.
   **Lernschritte (`parts`):** Jede Lektion wird in überschaubare Schritte gegliedert (Vorbild: `l01.ts`). Ein Schritt (`LessonPart`) hat einen kurzen deutschen `title`, `purpose` („Wozu?“, ein Satz), `explain` (Zwischenerklärung als `GrammarBlock[]` in Portionen, darf leer sein, wenn der Schritt nur übt), optional `grammarIds`, `vocabIds` (die Wörter dieses Schritts) und `exerciseIds` in Arbeitsreihenfolge; die letzten `checkCount` Aufgaben (0–2) sind kurze Verständnischecks (keine offenen Aufgaben `write`/`speak`). Jede Vokabel der Lektion gehört genau einem Schritt. `Lesson.exerciseIds` ist dieselbe Folge wie `parts.flatMap(p => p.exerciseIds)` – die Reihenfolge der Lektion **ist** die Arbeitsreihenfolge, die Abschlussaufgaben (Schreiben, Sprechen) stehen zuletzt. Die Validierung prüft das (siehe §3): 2–6 Schritte je Lektion, ein gültiger Schlüssel (Kleinbuchstaben/Ziffern/Bindestrich, in der Lektion eindeutig), mindestens eine Aufgabe je Schritt. Erklärungen und „Wozu?“-Sätze unterliegen der lexikalischen Progression.
3. **Übungen** mit den Hilfsfunktionen `choice`, `gap`, `short`, `order`, `write`, `speak`:
   - 8–14 Übungen je Lektion (Konstanten `MIN_EXERCISES_PER_LESSON`/`MAX_EXERCISES_PER_LESSON` in `validate.ts`), mindestens eine `write` und eine `speak` (die letzten beiden Aufgaben der Lektion), mindestens vier verschiedene Typen. Kurzchecks sollten geschlossene Aufgaben (`choice`/`gap`) mit genau einer vertretbaren Lösung sein.
   - Jede Übung hat `title`, `goal`, `prompt`, `explanation` (≥ 25 Zeichen, kurze deutsche Erklärung), optional `hints`.
   - `choice`: genau eine richtige Option, jede Option mit `feedback`.
   - `gap`: Lücken `[[1]]`, `[[2]]` … im Spanischtext; je Lücke ein `AnswerSpec`.
   - `short`/`gap`: `AnswerSpec { accepted, variants?, nearMisses?, knownWrong?, policy? }`. Zulässige Varianten ausdrücklich angeben. `policy.accents` ist standardmäßig `'required'`; `'tolerated'` nur, wenn der Akzent nicht Lernziel ist. `policy.punctuation: 'required'`, wenn Satzzeichen (`¿ ?`) Lernziel sind.
   - `order`: Kacheln in gemischter Reihenfolge, `solutions` als Token-Folgen (mehrere gültige Lösungen möglich).
   - `write`/`speak`: `brief`/`role`+`cues`, Musterantwort, Checkliste mit ≥ 3 konkreten Punkten. Es gibt **keine** automatische Note.
4. **Grammatikartikel** (falls nötig) mit Blöcken `p`, `rule`, `examples`, `table`, `contrast`, `warn`; `lessonIds` und `exerciseIds` setzen **und** den Artikel in `Lesson.grammarIds` eintragen (die Verweise müssen in beide Richtungen stimmen).
5. **Kurs zusammensetzen** in `src/content/index.ts`: Lektion/Text/Vokabeln/Artikel/Übungen eintragen, die Lektions-ID in `modules[0].lessonIds` (oder ein neues Modul mit ehrlichem `scopeNote`), ggf. Einträge in `lexicalAllowlist` (nur mit Begründung: Eigennamen, Zahlen).
6. `CONTENT_VERSION` in `src/content/index.ts` erhöhen.
7. `npm run validate:content` ausführen und Befunde beheben, dann `npm run check`.

## 3. Was die Validierung prüft

`src/content/validate.ts` meldet als Fehler: ungültige oder doppelte IDs · kaputte oder einseitige Verweise · Vokabeln/Übungen ohne Lektion · Lektion ohne Text/Schreib-/Sprechaufgabe · weniger als 8 oder mehr als 14 Übungen · fehlerhafte Lernschritte (Aufgaben/Vokabeln nicht genau einmal zugeordnet, Reihenfolge weicht von `exerciseIds` ab, doppelter Schlüssel, `checkCount` außerhalb 0–2, `resetsProgressSince` außerhalb von 2…`revision`) · zu wenige Aufgabentypen · fehlende Lösung/Erklärung/Checkliste · Auswahlaufgabe ohne genau eine richtige Option · Lücken, die nicht zu den Antworten passen · Satzordnung, deren Lösung nicht genau aus den Kacheln besteht · Musterantworten, die die eigene Prüfung ablehnt, und bekannte Fehlantworten, die sie akzeptieren würde · Platzhalter (`TODO`, `TBD`, `lorem`, `???`, …) · leere Texte · fehlende Rechteangaben oder Reviewprotokolle · und die **lexikalische Progression**: Jedes spanische Wort in Texten, Beispielsätzen, Lösungen und markierten Passagen muss durch eine Vokabel (`forms`) der gleichen oder einer früheren Lektion gedeckt sein. Passagen mit Bindestrich (Endungsschreibweise wie `{es|-ar}`) sind ausgenommen. Die Erklärungen und „Wozu?“-Sätze der Lernschritte werden mit derselben Progressionsprüfung geprüft wie Grammatikartikel.

Hinweis: `src/content/content.test.ts` enthält Aussagen, die den **Umfang von Sitzung 01** festschreiben (vier Lektionen, genau acht Artikel, 80–100 Vokabeln, Textlängen). Eine fünfte Lektion ändert diesen Umfang bewusst; die betreffenden Erwartungen sind dann zu aktualisieren (nicht abzuschwächen, ohne die Roadmap anzupassen). `TEXT_WORD_RANGES` in `validate.ts` gilt bisher nur für die Lektionen 1–4.

Nach jeder inhaltlichen Änderung: `npm run validate:content`, dann `npm run check`; bei geänderten Aufgaben zusätzlich `npm run e2e`, weil die Lernreise Aufgaben über ihren Titel anspricht (Titel dürfen sich nicht überschneiden, z. B. „ser: Singular“ vs. „ser: Plural“).

## 4. Inline-Markup (kein HTML)

`{es|Soy de Alemania}` kennzeichnet eine spanische Passage (`lang="es"`), `**fett**` hebt hervor. Alles andere ist Klartext; HTML wird nie interpretiert. Spanische Wörter in deutschen Erklärungen immer mit `{es|…}` markieren – das ist für Screenreader und für die Prüfung wichtig.

## 5. Herkunft, Rechte, Review

Jede Lektion und jeder Grammatikartikel trägt `rights` (Herkunft, Autor, Lizenz, Drittmaterial) und `review` (Status `draft` | `reviewed-with-findings` | `reviewed` mit Protokolleinträgen). Hilfsfunktionen: `RIGHTS` und `review(…)` in `builders.ts`.

- Texte, Beispiele und Aufgaben werden neu verfasst; **keine** Lehrbuch-, Web- oder Fremdtexte übernehmen.
- Der Status `reviewed` darf nur gesetzt werden, wenn eine qualifizierte Prüfung tatsächlich stattgefunden hat und im Protokoll benannt ist. Eine KI-Gegenprüfung darf als solche dokumentiert werden (`reviewed-with-findings`), nie als Prüfung durch Muttersprachler oder Lehrkräfte.
- Offene Befunde gehören in `openFindings` und werden in der App angezeigt.
- Details der Prüfung von Sitzung 01: [reviews/S01-content-review.md](reviews/S01-content-review.md).
