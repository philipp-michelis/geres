# Inhaltsprüfung Sitzung 02

Stand: 7. Dezember 2026. Gegenstand: die didaktische Überarbeitung der vier A1-Einstiegslektionen in Sitzung 02 (Gliederung in Lernschritte, neue Zwischenerklärungen, sieben neue Kurzaufgaben, Korrekturen) in `src/content`. Grundlage ist das Protokoll der Sitzung 01 (`docs/reviews/S01-content-review.md`); dessen Status der Befunde 17, 21, 22, 24 und 35 wird unten fortgeschrieben.

## Wer hat was geprüft?

| Prüfung | Durchgeführt von | Ergebnis |
| --- | --- | --- |
| Entwurf und Selbstdurchsicht der Änderungen | Claude (Autor der Änderungen) | während des Schreibens; Progression, Lösungen, Gliederung und Verweise zusätzlich durch die automatische Validierung (`npm run validate:content`) und Negativtests abgesichert |
| Unabhängige Gegenprüfung der geänderten Inhalte | Ein getrennter Claude-Kontext, nur lesender Zugriff auf Inhaltsdateien, Differenz zu Sitzung 01, Antwortlogik und Leitfäden | 20 Befunde plus Hinweise zur Regionalität (siehe unten); kein fachlicher Fehler der Stufe „hoch“ gemeldet |
| Prüfung durch Muttersprachler, Lehrkräfte oder Lernende | **nicht erfolgt** | offen |

Beide Prüfungen sind **KI-Prüfungen**. Sie ersetzen weder eine muttersprachliche oder fachdidaktische Durchsicht noch eine Erprobung mit Lernenden. Der Reviewstatus bleibt `reviewed-with-findings`; die offenen Punkte stehen in den Inhaltsdaten und werden in der App unter „Redaktioneller Stand“ angezeigt.

**Grenzen der Gegenprüfung** (vom Prüfkontext selbst benannt): keine Muttersprachlerin und keine Lehrkraft; Natürlichkeit, Regionalität und Lernbelastung sind Einschätzungen; die Prüfung las nur Dateien und führte App, Tests, Validierung und Oberfläche nicht aus (insbesondere sah sie die Anzeige der Schritte und die neue Aufgabenreihenfolge nicht); Antwortlisten wurden nach Plausibilität bewertet, nicht nach Lernendendaten.

## Was in Sitzung 02 inhaltlich geändert wurde

- **Lernschritte**: Jede Lektion ist in Schritte gegliedert (L1: 5, L2: 5, L3: 6, L4: 3) mit Titel, „Wozu?“, kurzer Zwischenerklärung, zugehörigen Wörtern und Aufgaben. Die Aufgabenreihenfolge einer Lektion folgt jetzt den Schritten; die Abschlussaufgaben (Schreiben, Sprechen) stehen zuletzt. L4 wurde nur gegliedert, nicht erweitert.
- **Sieben neue Kurzaufgaben (Mini-Checks)**: `l01-011`, `l01-012`, `l02-012`, `l02-013`, `l03-012`, `l03-013`, `l03-014`. Sie sind geschlossene Aufgaben mit genau einer vertretbaren Lösung und Feedback je Antwortoption; die Aufgaben-IDs der bestehenden Übungen sind unverändert.
- **Fortschritt**: Nur `l01-007` (Kachel `¿De dónde eres?` ohne erzwungenes `tú`) hat eine neue Fassung mit Fortschrittsrücksetzung; alle anderen Korrekturen lassen den Lernstand unberührt.
- **Weitere Korrekturen vor der Gegenprüfung** (Selbstdurchsicht): Dialog in L1 (Marta stellt Elena vor), einheitliche Schreib- und Sprechmuster in L1, `encantado/-a` als zulässige Antwort für `mucho gusto`, engere deutsche Antworten bei `lernende(r)`, `raum`, `gut`, aktualisierter Feedbacktext in `l03-002`, Ziffernantworten als erklärte Beinahe-Antworten.

## Befunde der KI-Gegenprüfung und Status

„Korrigiert“ bedeutet: im Inhalt geändert, Validierung und Tests laufen durch – **nicht**, dass die Korrektur fachkundig bestätigt wäre.

| Nr. | Schwere | Befund (Kurzfassung) | Status |
| --- | --- | --- | --- |
| 1 | mittel | `l03-006/-007`: Ziffernantworten (`Son las 3 y media`) sind übliches Spanisch, zählen aber nicht, und die Aufgabe verlangt Zahlwörter nirgends; `l04-008` ohne Hinweis bei `a las 8` | korrigiert: Aufgabentext verlangt ausdrücklich „Zahl als Wort“; `l04-008` mit erklärter Beinahe-Antwort. Ziffern werden bewusst weiter nicht als gelöst gewertet (Zahlwörter sind Lernziel der Lektion 3) |
| 2 | mittel | `l02-009`: Variantenmatrix lückenhaft | korrigiert: alle zehn Kombinationen (mit/ohne Artikel × fünf Satzstellungen) |
| 3 | mittel | `l03-001`: „Uhrzeit folgt immer nach `a las`“ widerspricht `a la una` | korrigiert |
| 4 | mittel | `l01-001`: Erklärung/Feedback passen nicht zum umgebauten Dialog | korrigiert |
| 5 | mittel | L2 Schritt 1 verlangt `cerca`/`lejos`, die erst in Schritt 4 stehen | korrigiert: beide Lagewörter in Schritt 1 mit Beispiel; Hinweis auf die Adjektive aus Schritt 3 |
| 6 | mittel | L1 Schritt 3: Länder/Nationalitäten zu spät, Schritt 3 zu schwer | korrigiert: Länder in Schritt 1, Nationalitäten samt Hinweis in Schritt 2; Schritt 3 enthält nur noch die Pluralpronomen |
| 7 | mittel | L2 Schritt „hay und estar“ überladen | teilweise: Tabelle auf `está/están` verkürzt, zwei Lagewörter ausgelagert; der Schritt hat weiter vier Aufgaben – **Belastung nicht erprobt** |
| 8 | mittel | L3 Zahlen: zwölf neue Wörter, nur drei geprüft | korrigiert: neue Lückenaufgabe `l03-014` (L3 hat damit die Obergrenze von 14 Aufgaben erreicht) |
| 9 | mittel | „drei Uhr und halb“ wiederholt S01-Befund 8 | korrigiert (Schritt und Artikel 7) |
| 10 | mittel | „im Alltag meist die Tageszeit“ zu pauschal | korrigiert: nur wenn aus dem Zusammenhang unklar |
| 11 | niedrig | `l03-004`: Muster `a las doce` vor der Einführung | korrigiert: `comer en la universidad` |
| 12 | niedrig | `l01-010`: „in einer späteren Sitzung“ intern, Wirkbehauptung unbelegt | korrigiert |
| 13 | niedrig | Verallgemeinerungen (Pronomen „nur“, Wir-Form „schlägt vor“, Akzent bei `-ción`) | korrigiert: „meist“, „kann … vorschlagen“, Akzentregel auf `-ción` begrenzt |
| 14 | niedrig | `saludos 3`: unklar, wessen Geschlecht gemeint ist | korrigiert |
| 15 | niedrig | L1-Dialog: Elena fragt `¿eres alemán?`, obwohl Lukas Deutschland schon nannte; `No soy de Berlín` unmotiviert | **offen**: Dialog unverändert (Text, Aufgaben und Glossar hängen daran); Natürlichkeit gehört zur menschlichen Prüfung |
| 16 | niedrig | `l01-008`: `Elena no es alemán` ohne Genushinweis | korrigiert |
| 17 | niedrig | `l04-010`: doppelter Punkt; Muster mit `ser` fehlt im Schritt | korrigiert |
| 18 | niedrig | `uno` vs. `la una` im Schritt nicht erwähnt | korrigiert: Hinweis im Zahlenschritt |
| 19 | niedrig | neue Mini-Checks stehen nicht in den Aufgabenlisten der Grammatikartikel | bewusst unverändert (die Checks gehören zu den Lernschritten); `l03-014` wurde dem Zahlenartikel hinzugefügt |
| 20 | niedrig | `acceptDe` bei `quedar` (`treffen`) und `hay` (`da ist`) lockerer als erklärt | **offen**: nicht geändert; Abwägung zwischen Strenge und Akzeptanz gehört zur menschlichen Prüfung |
| F | unsicher | Regionales: `ustedes` „überall“, `vosotros`, `vale` als „Standardsprache“, `mucho gusto` vs. `encantado/-a`, Mittagessenszeit | teilweise: Formulierungen abgeschwächt („in der Regel“, „meist“, „üblich“). `mucho gusto` (dreimal im Dialog, `encantado/-a` nur als Variante) und die Zeitangaben bleiben **offen** für eine Prüfung durch Muttersprachler |

## Fortschreibung der S01-Befunde

| S01-Nr. | Stand nach Sitzung 02 |
| --- | --- |
| 17 (Lernbelastung L2/L3) | **teilweise bearbeitet**: Lektionen sind in überschaubare Schritte gegliedert, mit Zwischenerklärungen, Kurzaufgaben und gezielter Wiederholung. `-ir`-Verben bleiben in L3 (der Text nutzt `vive`). Ob die Belastung für Lernende jetzt angemessen ist, ist **nicht erprobt** und bleibt offen |
| 21 (Dialog, `mucho gusto`) | **teilweise**: Marta stellt Elena jetzt selbst vor; `encantado/-a` ist zulässige Antwort. `mucho gusto` ohne Alternative im Dialog bleibt offen (siehe F) |
| 22 (Sprech-/Schreibmuster, Mittagessenszeit) | **teilweise**: L1-Muster angeglichen; `las doce y media` bleibt bewusst |
| 24 (zu weite Glossierungen) | **teilweise**: `lernende(r)`, `raum`, `gut` entfernt; `treffen` bei `quedar` und `da ist` bei `hay` bleiben (siehe Nr. 20) |
| 35 (Wochentage ohne Vokabeleintrag) | **unverändert teilweise**: Wochentage sind in der Progressionsprüfung als dokumentierte Ausnahme geführt, Vokabeleinträge fehlen weiter |

## Offen für die menschliche Fachprüfung (Muttersprachler/Lehrkraft)

1. Natürlichkeit des L1-Dialogs (Nr. 15) und der Mustertexte.
2. Häufigkeit und Regionalität: `mucho gusto`/`encantado/-a`, `vale`, `¿Quedamos?`, `vosotros`/`ustedes`, Mittagessenszeit.
3. Grenzfälle bei zulässigen deutschen Antworten (Nr. 20).
4. Schwierigkeitsgrad und Reihenfolge der Schritte (L2 `hay und estar`, L3 Zahlen/Uhrzeit) – braucht Lernende.
5. Alle sieben neuen Kurzaufgaben und die neuen Zwischenerklärungen.

Eine Prüfung durch Muttersprachler, Lehrkräfte oder Lernende hat **nicht** stattgefunden.
