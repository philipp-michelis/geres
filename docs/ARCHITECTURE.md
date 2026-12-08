# Architektur von geres

Status: Architekturvorschlag für die erste Implementierung, in Sitzung 01 umgesetzt. Abschnitte 1–8 beschreiben die geplante Lösung; **Abschnitt 9 hält fest, was tatsächlich umgesetzt wurde und wo die Umsetzung abweicht** (Details: [DEVELOPMENT.md](DEVELOPMENT.md)). Ein veröffentlichtes Hosting wird nicht behauptet.

## 1. Ausgangspunkt und technische Entscheidung

geres startet als statisch auslieferbare Web-App mit React, TypeScript und Vite. Die Anwendung soll auf Desktop und Smartphone gut lesbar und bedienbar sein und nach dem Laden des ersten Lernmoduls offline weiterarbeiten. Die Cloud-Umgebung ist der Entwicklungsarbeitsplatz von Claude Code. Persönliche Lernstände benötigen dafür keinen Cloud-Dienst.

Zum Sitzungsbeginn werden aktuelle, miteinander kompatible stabile Bibliotheksversionen geprüft, installiert und durch ein Lockfile festgehalten. Ein dokumentierter Installations- und Buildweg genügt. Backend, Benutzerkonten, Analytics und externe KI-Dienste gehören nicht zum ersten Umfang. Die erste Implementierung umfasst vier vollständige A1-Einstiegslektionen, 80–100 lexikalische Einträge und acht Grammatikartikel.

## 2. Verständliche Struktur und wiederverwendbarer Kern

Eine einzelne Anwendung mit wenigen klaren Verzeichnissen reicht aus:

| Bereich | Verantwortung |
| --- | --- |
| `src/app` | Navigation, Bildschirmzusammensetzung und globale Einstellungen |
| `src/features` | Lektionen, Textarbeit, Grammatik, Vokabeltraining und Lernübersicht |
| `src/domain` | Lernstandmodelle, Antwortbewertung und Wiederholungsplanung in reinem TypeScript |
| `src/content` | Kursdaten, Inhaltsreferenzen und Schemaprüfung |
| `src/platform` | Browserzugriffe für Speicherung, Dateien und optionale Sprachausgabe |
| `src/ui` | Gemeinsam verwendete zugängliche Oberflächenelemente |

Die Domäne importiert weder React noch DOM- oder IndexedDB-APIs. Bildschirmkomponenten verwenden einen kleinen Speicheradapter, beispielsweise `ProgressRepository`, statt Datenbankzugriffe zu verteilen. Zusätzliche Abstraktionen entstehen erst bei einem konkreten Bedarf. Ein Monorepo oder parallele Mobile-Projekte sind zunächst unnötig.

## 3. Inhaltsmodell und fachliche Daten

Lektionen, Texte, Übungen, Vokabeln und Grammatikartikel erhalten dauerhafte IDs. Das Schema prüft Pflichtfelder, erlaubte Aufgabentypen, eindeutige IDs und auflösbare Verweise. Ein Inhaltseintrag enthält seine Revision, Lernziele, Niveauzuordnung und erforderliche Quellen- beziehungsweise Lizenzhinweise. Die Zuordnung zu A1 beschreibt den vorgesehenen Schwierigkeitsbereich und keine zertifizierte Kompetenz.

Bewertungsregeln gehören zur jeweiligen Aufgabe: zulässige Antworten, Normalisierung und passende Rückmeldung. Spanische Akzente und `ñ` dürfen nicht pauschal entfernt werden. Bei freien Texten werden Entwurf, Musterlösung und Selbstbewertung getrennt gespeichert. Eine Selbstbewertung erscheint nicht als objektiv nachgewiesene Sprachbeherrschung.

Fortschritt verweist auf Inhalts-IDs statt auf Positionen in Listen. Eine redaktionelle Korrektur setzt deshalb keine gesamte Lektion zurück. Bei fachlich veränderten Übungen entscheidet eine dokumentierte Migrationsregel, ob bisherige Versuche weiter gelten. Entfernte Inhalte dürfen gespeicherte Daten nicht still löschen; nicht zuordenbare Einträge bleiben beim Export erhalten. Datenformatversion und Inhaltsversion werden getrennt geführt.

## 4. Lernstand, Entwürfe und Wiederholung

IndexedDB speichert Fortschritt, Übungsversuche, Wiederholungszustand, Einstellungen und Schreibentwürfe. Änderungen an Entwürfen werden verzögert zusammengefasst gespeichert; Navigation und kontrolliertes Verlassen eines Editors lösen zusätzlich einen Speicherabschluss aus. Die Oberfläche zeigt ausstehende oder fehlgeschlagene Speicherung an. Ein Browserabsturz kann letzte noch ungespeicherte Eingaben verlieren; ein grüner Speicherstatus darf deshalb erst nach erfolgreichem Schreiben erscheinen.

Browserdaten sind geräte- und browserbezogen. Sie können durch Nutzende oder den Browser gelöscht werden. Eine Anfrage auf persistenten Speicher ist eine Ergänzung, kein Ersatz für Export. Private Browserfenster und Speicherfehler müssen verständliche Hinweise auslösen, soweit diese Zustände zuverlässig erkennbar sind.

Der erste Wiederholungsalgorithmus bleibt klein und dokumentiert: wenige Bewertungen wie „erneut“, „schwer“ und „gewusst“, festgelegte Intervallregeln und eindeutig gespeicherte Fälligkeiten. Er wird nicht als FSRS bezeichnet. Zeit wird als Parameter eingebracht, damit Tageswechsel und Fälligkeit reproduzierbar prüfbar sind. Ein späterer Algorithmuswechsel muss vorhandene Zustände migrieren können; UI und Inhaltsmodell hängen nicht an seiner internen Berechnung.

## 5. Vollständiger Export und sicherer Import

Ein versioniertes JSON-Format enthält alle persönlichen Lerninformationen einschließlich Entwürfen und Wiederholungszustand. Ein Export muss wieder einlesbar sein, ohne dass derselbe Browser oder dieselbe Sitzung erforderlich ist.

Vor einem Import werden Dateigröße, Formatversion, Struktur, Wertebereiche, doppelte IDs und Inhaltsreferenzen vollständig geprüft. Unbekannte zukünftige Formatversionen werden verständlich abgelehnt. Syntaktisch gültige, aber im aktuellen Kursbestand unbekannte Inhalts-IDs aus kompatiblen Sicherungen werden in der Vorschau als nicht zuordenbar ausgewiesen: Ihr Fortschritt bleibt zum späteren Export erhalten, fließt jedoch nicht in aktuelle Übungen oder Fortschrittsanzeigen ein. Sie allein blockieren den Import nicht. Ungültige Strukturen oder Werte werden dagegen abgewiesen. Texte werden als Daten behandelt; importiertes HTML oder Skriptcode wird nicht ausgeführt.

Die erste Version bietet eine klar bezeichnete Wiederherstellung, keine undurchsichtige Zusammenführung. Vor dem Ersetzen zeigt sie eine Vorschau der enthaltenen Daten mit dem Hinweis auf die Ersetzung. Sie erzeugt eine wiederherstellbare Sicherung des bisherigen Zustands, etwa als rückspielbaren lokalen Snapshot, bietet zusätzlich den JSON-Export an und verlangt anschließend eine ausdrückliche Bestätigung. Scheitert die Sicherung oder Validierung, bleibt der aktuelle Zustand erhalten. Das eigentliche Ersetzen erfolgt atomar in einer Transaktion. Fehler dürfen weder Teilimporte noch eine falsche Erfolgsmeldung hinterlassen.

## 6. Offline-Betrieb und Aktualisierungen

Der Service Worker speichert Anwendung und erstes Lernmodul nach erfolgreichem Download. Dazu gehören die benötigten Texte, Übungen, Schriftdateien und sonstigen Assets. Die App kennzeichnet, wann dieses Modul offline verfügbar ist. Erstbesuche ohne Verbindung oder noch nicht gespeicherte Zusatzinhalte bekommen einen verständlichen Zustand.

Caches erhalten Versionen. Eine neue App-Version wird erst nach vollständiger Bereitstellung aktiviert; laufende Übungen und offene Editoren werden nicht ungefragt neu geladen. Inhalts- und Datenmigrationen dürfen gespeicherte Fortschritte nicht zurücksetzen. Optionale Browser-Sprachausgabe gilt nicht als garantiert offline verfügbarer Hörunterricht: Stimmen hängen vom Gerät ab und können entfernte Dienste verwenden. Ohne geeignete lokale Stimme bleibt die Funktion entbehrlich.

## 7. Auslieferung und mobile Perspektive

GitHub Pages ist ein möglicher erster statischer Host. Beim Projektpfad `/geres/` müssen Vite-Basispfad, Router, Asset-URLs, Manifest und Service-Worker-Scope zusammenpassen. Hash-Routing ist eine einfache mögliche Lösung für direkte Aufrufe ohne serverseitige Umleitung. Cloud-Vorschau und Produktionsbuild werden getrennt dokumentiert. Ein manuell auslösbarer Deployment-Workflow darf vorbereitet werden; erfolgreiches Hosting wird erst nach tatsächlich geprüftem Deployment gemeldet.

Die Android-Entscheidung fällt in S07 anhand der erprobten Web-App. Capacitor bietet eine native App-Hülle mit Weboberfläche und Zugriff auf Gerätefunktionen. Expo beziehungsweise React Native ermöglicht eine native Oberfläche, erfordert aber eine passende UI-Implementierung; vorhandenes HTML wird nicht automatisch zu nativen Bedienelementen. Beide Wege können Inhalte und plattformunabhängige Lernlogik verwenden. Heute werden keine Mobile-Gerüste angelegt.

### Capacitor-Hülle oder native Oberfläche – der Unterschied

Für Android (Sitzung 07) und iOS (Sitzung 10) gibt es zwei verschiedene Wege, die nicht dasselbe sind:

| | **Capacitor** (App mit Weboberfläche) | **Expo / React Native** (echte native Oberfläche) |
| --- | --- | --- |
| Was läuft | Die vorhandene React-Weboberfläche in einer nativen App-Hülle (WebView) | Eine eigene Oberfläche aus nativen Bedienelementen (`View`, `Text`, …) |
| Wiederverwendung | Praktisch die gesamte Web-App; nur gezielte native Anpassungen (Dateien, Teilen, Statusleiste, Zurück-Taste) | Nur der plattformunabhängige Kern (`src/domain`, `src/content`, Datenformate); **die Oberfläche muss neu gebaut werden** – vorhandenes HTML/CSS wird nicht automatisch zu nativen Elementen |
| Speicher | IndexedDB der WebView oder ein Capacitor-Plugin hinter `ProgressRepository` | ein nativer Speicheradapter hinter `ProgressRepository` (z. B. SQLite) |
| Aufwand und Risiko | geringer; Aussehen und Verhalten bleiben Web | höher; dafür plattformgerechte Bedienung und Gesten |

Die Entscheidung fällt in Sitzung 07 anhand der erprobten Web-App und der gewünschten Bedienung; in Sitzung 01 wurde **kein** Mobile-Gerüst angelegt. Die Trennung von Kern und Oberfläche (§2) macht beide Wege möglich: Der Kern ist ohne DOM/React/IndexedDB kompilierbar (durch `tsconfig.domain.json` erzwungen), und die Speicherschnittstelle `ProgressRepository` ist der Austauschpunkt.

## 8. Bedienbarkeit und gezielte Prüfung

Die Oberfläche benötigt Tastaturbedienung, sichtbaren Fokus, beschriftete Eingaben, verständliche Fehlermeldungen, ausreichenden Kontrast und brauchbare Darstellung bei vergrößerter Schrift. Spanische Textpassagen erhalten passende Sprachkennzeichnung. Eine Zertifizierung wird daraus nicht abgeleitet.

| Prüfung | Erwartetes Ergebnis |
| --- | --- |
| Inhaltsvalidierung | Alle veröffentlichten Referenzen und Antwortregeln sind gültig. |
| Bewertung und Wiederholung | Varianten, Akzente und Fälligkeiten verhalten sich nachvollziehbar. |
| Speichern und Neustart | Fortschritt und bestätigte Entwürfe bleiben erhalten. |
| Export und Import | Vollständige Wiederherstellung; kaputte Dateien verändern keine Daten. |
| Offline-Neustart und Update | Erstes Modul funktioniert; Aktualisierung erhält Lernstand und aktive Eingaben. |
| Produktionspfad und Mobilansicht | Direktaufruf, Reload, Navigation und Eingaben funktionieren unter `/geres/`. |

## 9. Umsetzungsstand Sitzung 01 und Abweichungen

Umgesetzt entsprechend den Abschnitten 1–8: React/TypeScript/Vite-PWA mit der Verzeichnisstruktur aus §2, getypte Inhalte mit stabilen IDs (§3), IndexedDB-Speicher mit Entwürfen, Wiederholungszustand und Einstellungen (§4), versionierter Export mit vollständiger Vorabprüfung, Sicherung vor dem Ersetzen und atomarem Import (§5), Offline-Betrieb mit bestätigter Bereitschaft und Update nur auf Klick (§6) sowie Basispfad `/geres/` mit Hash-Router (§7).

Abweichungen und Ergänzungen:

- **TypeScript 6.0 statt 7.0**, weil `typescript-eslint` TS 7 noch nicht unterstützt; **Playwright 1.63.0** passend zum vorinstallierten Browser.
- **Eigener Hash-Router** statt einer Routing-Bibliothek.
- **Zusätzliches Antwortverdikt `incomplete`** (z. B. Nomen ohne Artikel).
- **Unbekannte IDs** werden nicht in einen eigenen Speicher verschoben, sondern bleiben in ihren Speichern und werden nur zur Laufzeit herausgefiltert; der Export nimmt sie unverändert mit.
- **Zusätzliche Gerätedaten** (`device`: Offline-Bereitschaft, letzter Export/Import) werden bewusst nicht exportiert.
- **Update-Ablauf:** `clientsClaim: true` und ein eigener Neustart bei `controllerchange` nach der Bestätigung, weil `workbox-window` allein eine seit der Erstinstallation offene Seite nicht neu lädt (durch den Update-Test gefunden).
- **Glossar:** zeigt nur Einträge der Lektion des Textes oder früherer Lektionen; Mehrwort-Wendungen erscheinen nur bei zusammenhängendem Vorkommen.
- **Nicht umgesetzt (bewusst, spätere Sitzungen):** kuratierte Audios, Aussprachebewertung, Mobile-Gerüste, öffentliches Hosting.

## 10. Umsetzungsstand Sitzung 02 (additive Änderungen, keine Brüche)

Sitzung 02 hat die Architektur **nicht** umgebaut. Geändert oder ergänzt wurde nur, was in der Struktur aus §2 vorgesehen ist:

- **Inhaltsmodell:** optionales `Lesson.parts` (Lernschritte) ordnet bestehende Aufgaben- und Vokabel-IDs; es erfindet keine IDs und speichert keinen eigenen Fortschritt. Die Validierung prüft Partition, Reihenfolge und lexikalische Progression der Erklärtexte.
- **Fortschritt:** Aufgabenfassungen (`revision`, `resetsProgressSince`) werden aus den Inhalten übernommen; nach einem Reset zählen alte Marken nicht erneut. `PositionSchema`, `CardState`, Exportformat (`formatVersion 1`) und IndexedDB-Version (`DB_VERSION 1`) sind **unverändert**; das Upgrade legt nur fehlende Speicher an und ist damit für künftige Versionssprünge vorbereitet (Test mit simuliertem Versionssprung).
- **Domäne (rein, ohne DOM/Uhr):** `vocab-stats` (Phasen neu · fällig · heute bearbeitet · später, schwierige Karten, Sitzungsergebnis je Karte, Reihenfolge ohne direkte Nachbarn derselben Vokabel, Suche mit Diakritika-Faltung), `learning-path` (Schrittstatus, nächster Schritt). Gezielte Wiederholungen nutzen den vorhandenen Sitzungsmodus `selection` – es gibt **kein** zweites Wiederholungssystem und weiterhin keinen FSRS.
- **Router:** additive Route `#/lernen/<lektion>/schritt/<schlüssel>`; bestehende Adressen bleiben gültig. Eine Schritt-Seite setzt keine Position.
- **Oberfläche:** Textleser mit einem Tab-Stopp je Absatz (Roving-Tabindex) und Glossar als Seitenleiste bzw. Bottom-Sheet; `ScrollRegion` für scrollbare Tabellen; Zeichenleiste und Tastaturabstand über `src/platform/viewport.ts` (`visualViewport`, nur dort Browserzugriff).
- **Build/CI:** `playwright.engines.config.ts` (Firefox, WebKit, iPhone-Emulation), CI-Jobs `e2e-engines` und `testkandidat` (Artefakt, keine Veröffentlichung), `deploy-pages.yml` mit Bestätigungswächter (nie ausgeführt).

Weiterhin **nicht** umgesetzt: Hörmaterial, Aussprachebewertung, Mobile-Gerüste, öffentliches Hosting. Die Bildschirmtastatur-Behandlung ist nur automatisiert geprüft, **nicht** auf echten Geräten.

## Technische Quellen

- [Vite: statisches Deployment](https://vite.dev/guide/static-deploy)
- [GitHub: GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [MDN: IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [MDN: Speicherpersistenz und Löschkriterien](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- [MDN: Service Worker](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers)
- [MDN: lokale und entfernte Sprachdienste](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService)
- [Capacitor: Architektur und Einführung](https://capacitorjs.com/docs)
- [Expo: Web und plattformübergreifende Komponenten](https://docs.expo.dev/workflow/web/)
