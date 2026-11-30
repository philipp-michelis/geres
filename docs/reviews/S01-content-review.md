# Inhaltsprüfung Sitzung 01

Stand: 30. November 2026. Gegenstand: die vier A1-Einstiegslektionen (Texte, 98 Vokabeleinträge, 8 Grammatikartikel, 42 Übungen) in `src/content`.

## Wer hat was geprüft?

| Prüfung | Durchgeführt von | Ergebnis |
| --- | --- | --- |
| Entwurf und Selbstdurchsicht | Claude (Autor der Inhalte) | während des Schreibens; Progression und Lösungen zusätzlich durch automatische Validierung (`npm run validate:content`) abgesichert |
| Unabhängige Gegenprüfung | Ein zweiter Claude-Kontext ohne Kenntnis der Entstehung, nur lesender Zugriff auf Inhaltsdateien und Leitfaden | 36 Befunde (siehe unten) |
| Prüfung durch Muttersprachler, Lehrkräfte oder Lernende | **nicht erfolgt** | offen |

Beide Prüfungen sind KI-Prüfungen. Sie ersetzen **keine** muttersprachliche oder fachdidaktische Durchsicht und keine Erprobung mit Lernenden. Der Reviewstatus aller Lektionen und Artikel ist deshalb höchstens `reviewed-with-findings` (nicht `reviewed`); die offenen Punkte stehen in den Inhaltsdaten und werden in der App unter „Redaktioneller Stand“ angezeigt.

**Grenzen der Gegenprüfung** (vom Prüfkontext selbst benannt): keine Muttersprachlerin und keine Lehrkraft; unsicher bei Häufigkeit und Regionalität einzelner Wendungen (z. B. `mucho gusto` vs. `encantado/-a` in Spanien, Verbreitung von `ustedes` für „ihr“, `¿Quedamos?` außerhalb Spaniens); didaktische Urteile (Belastung, Natürlichkeit) sind Einschätzungen; die Prüfung las nur die Dateien und führte die App, die Tests und die Validierung nicht aus; die Listen zulässiger Antworten sind nach Plausibilität bewertet, nicht nach Lernendendaten.

Zusätzlich lief ein mechanischer Check (Markup-Klammern, Leerzeichen, unmarkierte spanische Wörter in deutschen Texten); die Validierung wurde als Folge der Gegenprüfung verschärft (Befund 34).

## Befunde und Status

Schwere: hoch = fachlicher Fehler oder falsche Bewertung · mittel = Verbesserung nötig · niedrig = Hinweis. „Korrigiert“ bedeutet: im Inhalt geändert und die Validierung/Tests laufen durch – es bedeutet **nicht**, dass die Korrektur fachkundig bestätigt wäre.

| Nr. | Schwere | Befund (Kurzfassung) | Status |
| --- | --- | --- | --- |
| 1 | hoch | l02-006: Lücken mit Wortbank erlaubten sechs richtige Zuordnungen, nur eine wurde akzeptiert | korrigiert: Adjektiv je Lücke vorgegeben |
| 2 | hoch | l02-009: übliche Varianten (`No hay mesa en la habitación`, `No hay una mesa`) fehlten | korrigiert: Varianten mit Hinweis ergänzt |
| 3 | hoch | l03-005: `Yo no trabajo hoy` wurde als falsch gewertet | korrigiert: Varianten mit `yo` |
| 4 | mittel | l01-005: Erklärung nennt `Soy Lukas`, die Eingabe wurde ohne Hinweis abgelehnt | korrigiert: erklärte Beinahe-Antwort (zählt hier bewusst noch nicht, weil `me llamo` geübt wird) |
| 5 | mittel | l03-006/007: Kurzantworten `Las tres y media`, `La una y cuarto` fehlten | korrigiert |
| 6 | mittel | l04-005/006: `A mí me gusta …`, `Los conciertos no me gustan` fehlten; Tipp passte nicht | korrigiert |
| 7 | mittel | l03-002: Erklärung deutete `No` als Verbverneinung | korrigiert |
| 8 | mittel | `y media` als „und halb“ glossiert – trifft die Falle, vor der der Kontext warnt | korrigiert: „und 30 Minuten (…:30)“, unidiomatische Antworten entfernt |
| 9 | mittel | `mañana`: „der Zusammenhang entscheidet“ ungenau | korrigiert: Form entscheidet (mit/ohne Artikel) |
| 10 | mittel | Artikel 4: „Akzent entfällt“ bei `español` falsch | korrigiert |
| 11 | mittel | `escuchar`: „hören“ und „zuhören“ gleichgesetzt | korrigiert |
| 12 | mittel | Elena: „A las ocho no estudio“ widerspricht ihrem Plan (a.m./p.m.); Artikel 7 ohne Hinweis auf Tageszeit bei Uhrzeit | korrigiert: Zeile ersetzt, Beispiel in Artikel 2 ersetzt, Hinweis in Artikel 7 |
| 13 | mittel | l04-009: Musterantwort erfüllte die eigene Checkliste nicht (Uhrzeit des Konzerts) | korrigiert |
| 14 | mittel | l02-Text: „Zahlwörter folgen in Lektion 3“ – Preise sind später nicht lesbar | korrigiert: Aussage präzisiert |
| 15 | mittel | Artikel 6: „Wir-Form schlägt vor“ zu allgemein | korrigiert: Frage vs. Aussage |
| 16 | mittel | Artikel 8: zwei Infinitive, `A mí también`, `no me gusta mucho` nicht erklärt | korrigiert: drei Zusätze |
| 17 | mittel | Lektionen 2 und 3 führen viele Neuerungen zugleich ein | **offen**: als offener Befund in den Inhaltsdaten, Aufgabe für Sitzung 02 (Erprobung mit Lernenden) |
| 18 | niedrig | Tippfehler/Sprachmix im Tipp zu l02-004 | korrigiert |
| 19 | niedrig | „Die Fragen heißt“ in Artikel 5 | korrigiert |
| 20 | niedrig | `Escribo a Ana` steht nirgends im Material | nicht zutreffend (kein Handlungsbedarf); bewusst nicht aufgenommen, da `a` + Person nicht eingeführt ist |
| 21 | niedrig | `mucho gusto` vs. `encantado/-a`; Dialog „gestellt“ | teilweise: Hinweis auf „ebenfalls gebräuchlich“ geändert und `encantado/-a` als Variante eingeführt; Dialog unverändert |
| 22 | niedrig | l03-011 Mustermonolog mit Frage und Antwort; Mittagessenszeit | teilweise: Sprechmuster korrigiert; `las doce y media` bleibt bewusst (Kontrast „halb eins“), ohne Aussage über „die Spanier“ |
| 23 | niedrig | l04: Elenas Aufzählung ohne Bezug beim Kochen | korrigiert |
| 24 | niedrig | zu weite Glossierungen (`wann`, `abends`, `nahe von/an`, `lernende`, `Raum`) | teilweise: `wann`, `abends`, `nahe von/an` gestrichen; `lernende`, `Raum` belassen |
| 25 | niedrig | uneinheitliche Artikelvarianten; ASCII-Varianten fehlen | korrigiert |
| 26 | niedrig | `de` nur „von“; `Professor/in` fehlt; `profesor` ohne Hinweis | korrigiert |
| 27 | niedrig | Hinweis zu `ustedes` unvollständig | korrigiert (Regionalnuancen bewusst nicht ergänzt: nicht sicher) |
| 28 | niedrig | Genus-Kontraste `la habitación`, `el concierto` fehlen | korrigiert: `la habitación` in Artikel 3, `el concierto` im Vokabelhinweis (L4-Wort, daher nicht in Artikel 3) |
| 29 | niedrig | generischer Artikel in Artikel 3 nicht genannt | korrigiert |
| 30 | niedrig | pauschale Regionalhinweise (`dale`, `quedar`) | korrigiert: neutral formuliert |
| 31 | niedrig | `amigo/amiga` ≠ Partner/in | korrigiert |
| 32 | niedrig | „Reihenfolge bleibt immer so“ zu stark | korrigiert |
| 33 | niedrig | `ser` bei Zeitpunkt/Veranstaltung nur im Ausblick | korrigiert: Tabellenzeile in Artikel 5, Artikel auch in Lektion 3 und 4 verknüpft |
| 34 | niedrig | Lücken der Progressionsprüfung (`a` freigegeben, Vokabel-Hinweise ungeprüft) | korrigiert: Prüfung verschärft, Negativtests ergänzt; dabei fünf weitere Stellen umformuliert, wenige Kontrastwörter begründet in die Ausnahmeliste aufgenommen (`tu`, `si`, `mi`, `que`, `esta`, `el`, `bueno`) |
| 35 | niedrig | Wochentage nur in der Artikeltabelle ohne Vokabeleintrag | teilweise: als „zur Übersicht“ gekennzeichnet; keine Einträge ergänzt |
| 36 | niedrig | dieses Dokument fehlte; `findings` leer; Zählung „98 Wörter“ uneindeutig | korrigiert: Dokument angelegt, Befundzusammenfassung im Reviewprotokoll, Zählung als „98 Vokabeleinträge“ beschrieben |

Zählung der Vokabeln: 98 **Einträge**. Einige bündeln Formen (`él / ella`, `el / la / los / las`, `me gusta / te gusta`) oder überschneiden sich mit Wendungen (`¿de dónde?`, `de`, `¿dónde?`); die Zahl ist keine Lexemzählung.

## Was bestätigt wurde (Auszug aus dem Prüfbericht)

Die Gegenprüfung hat keine Fehler gefunden bei: den Konjugationstabellen (`ser`, `estar`, regelmäßige Verben), der Uhrzeitbildung (3:30 = `las tres y media`, 6:45 = `las siete menos cuarto`, `es la una …`), der Verwendung von `ser`/`estar`/`hay` in Texten und Aufgaben, den Auswahlaufgaben (jeweils genau eine vertretbare Antwort), den Satzordnungen, den Akzenten und Satzzeichen sowie der Progression auf Wortebene (kein `ir`, kein `tener`, keine weiteren Reflexive). Die Faustregel „dauerhaft/vorübergehend“ wird im Artikel zu `hay`/`estar`/`ser` ausdrücklich als irreführend behandelt.

## Offen

- Fachkundige menschliche Prüfung (Muttersprachler, Lehrkraft) und Erprobung mit Lernenden.
- Lernbelastung der Lektionen 2 und 3 (Befund 17).
- Befunde 21, 22, 24, 35 nur teilweise umgesetzt (siehe Tabelle).
- Regionale und Häufigkeitsfragen (siehe „Grenzen“) sollten von einer fachkundigen Person beurteilt werden.
