# geres – Testanleitung für den persönlichen Testkandidaten

Dies ist ein **Testkandidat**, keine Veröffentlichung. Er wird nicht im Internet bereitgestellt; die offizielle Webbeta
folgt erst in Sitzung 05 und braucht deine ausdrückliche Freigabe (siehe `docs/ROADMAP.md`).

Der Inhalt ist KI-unterstützt verfasst und **nicht** von Muttersprachlern, Lehrkräften oder Lernenden geprüft.
Es ist ein Einstiegsmodul mit vier Lektionen – kein vollständiger A1-Kurs und kein Sprachzertifikat.

## 1. Starten

Das Artefakt enthält:

| Datei/Ordner | Zweck |
|---|---|
| `geres/` | Die App unter dem echten Unterpfad `/geres/` (mit Offline-Fähigkeit) |
| `geres-vorschau.html` | Dieselbe App als **eine** Datei zum schnellen Ansehen – ohne Offline-Betrieb, Speichern nur, wenn der Browser es für `file://` erlaubt |
| `VERSION.txt` | Commit, Workflow-Lauf, App-Version |
| `TESTANLEITUNG.md` | Diese Datei |

**Empfohlen (Unterpfad `/geres/`, Offline testbar):** Ordner entpacken, darin einen kleinen Server starten und die Adresse öffnen.

```bash
cd <entpackter-ordner>
python3 -m http.server 8080          # oder: npx serve -l 8080 .
# Browser: http://localhost:8080/geres/
```

Der Server muss im **übergeordneten** Ordner von `geres/` laufen, sonst stimmt der Pfad `/geres/` nicht.
Der Service Worker (Offline) funktioniert nur über `http://localhost` oder `https://`, nicht über `file://`.

## 2. Was zu prüfen ist (Vorschlag, ca. 30 Minuten)

1. **Orientierung:** Beim ersten Start steht eine Kurzorientierung („So lernst du hier“). Nach der ersten Aufgabe erscheint „Weiterlernen“.
2. **Lernweg Lektion 1:** Lektion öffnen → Schritt für Schritt (Erklärung, Wörter, Aufgaben). Nächster Schritt jeweils eindeutig? Fühlt sich ein Schritt zu lang an?
3. **Aufgaben:** Falsch, leer und richtig abschicken. Erscheint die Erklärung nur nach einem echten Versuch? Siehst du die Rückmeldung, ohne zu scrollen?
4. **Textleser:** Wort antippen/anklicken → Glossar. Mit der Tastatur: ein Tab-Stopp für den Text, Pfeiltasten, Enter, Esc. „Zur Wiederholung hinzufügen“.
5. **Vokabeltrainer:** Wörter hinzufügen, nach Lektion/Wortart/Richtung/Stand filtern, suchen (z. B. „soy“, „habitacion“), Wiederholung starten, absichtlich Fehler machen, „Fehler nochmal üben“, „Schwierige Karten üben“.
6. **Sonderzeichen:** In Spanisch-Feldern á é í ó ú ü ñ ¿ ¡ über die Zeichenleiste eingeben.
7. **Schreiben:** Eigenen Text schreiben, Bereich wechseln, zurückkehren – bleibt der Entwurf erhalten? „Gespeichert“ erst nach dem Speichern?
8. **Neustart:** Seite neu laden / Browser schließen und öffnen – Position, Aufgabenstand und laufende Wiederholung noch da?
9. **Sicherung:** Mein Lernen → Datensicherung → Exportieren, später wieder importieren.
10. **Offline:** Nach „Offline bereit“ den Server beenden und die Seite neu laden – sie startet weiterhin.

Dein Lernstand liegt nur lokal im Browser. Zurücksetzen: Website-Daten für `localhost` im Browser löschen (vorher exportieren, wenn du ihn behalten willst).

## 3. Rückmeldungen festhalten

Bitte notieren: Gerät und Browser (mit Version), Seite/Adresse, was erwartet wurde, was passiert ist, ggf. Screenshot.
Besonders wertvoll: Stellen, an denen du dich verirrt hast; spanische Formulierungen, die unnatürlich klingen; Wörter, die in dieser Lektion zu früh vorkamen.

## 4. Was bisher NICHT geprüft ist (offen)

Diese Prüfungen konnten in der Entwicklungssitzung nicht stattfinden und sind **offen**, nicht bestanden:

- Bedienung auf echten Geräten (Smartphone, Tablet), einschließlich der Bildschirmtastatur (Zeichenleiste über der Tastatur)
- Screenreader (NVDA, JAWS, VoiceOver, TalkBack); automatische axe-Prüfung ersetzt das nicht
- Prüfung der Inhalte durch Muttersprachler und Lehrkräfte; Erprobung mit Lernenden
- Offline-Betrieb auf echten Geräten, Update-Verhalten über längere Zeit
- Der Pages-Deploy-Workflow (`deploy-pages.yml`) wurde nie ausgeführt
