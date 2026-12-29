# Release 1.4

Basis ist `movehub/v1.4-dev05` bei `8f245d0`. Der Release übernimmt die Entwicklungsstände dev01 bis dev05 ausgehend von Version 1.3.

- `node tools/check.mjs --e2e` bestand in allen fünf Prüfschritten. Die Logik-Suite umfasst 148 Prüfungen. Die vollständige Browserregression lief mit dem von Playwright verwalteten Chromium und synthetischen Testdaten.
- Versionskonsistenz, generierte Codeübersicht, Service-Worker-Assetliste und `git diff --check` bestanden.
- In einer bestehenden Chromium-Sitzung von 1.3 wurde über „Jetzt aktualisieren“ der Cache 1.4 aktiviert und der alte Cache entfernt. Nach explizitem Neuladen blieben der gespeicherte Dunkelmodus und ein synthetischer Gewichtseintrag erhalten. Die App startete danach offline. Der zusätzliche Lauf verwendet einen lokalen HTTP-Server ohne HTTP-Cache. Die automatische Aktualisierung der sichtbaren Seite wurde dabei nicht durchgehend bestätigt.
- Die Android-Geräteabnahme einschließlich Launcher und Update einer installierten PWA bleibt offen. Der manuelle ChatGPT-Praxistest ist separat zu betrachten.

# 1.4-dev05 – Spontane Aktivitäten und Abschlussschutz

Basis `954d90d` aus `movehub/v1.4-dev04`. Entwicklungsmodus mit synthetischen Testdaten.

- `node tools/check.mjs` bestand in allen vier Prüfschritten, darunter 148 Logikprüfungen. Geprüft wurden unter anderem getrennte Planerfüllung und Aktivitätszeit, fehlende Ist-Dauer bei Ersatz, die Sicherungsprüfung und die KI-Zusammenfassung. Modulgrenzen und 480 HTML-Einsetzstellen waren unauffällig. Die generierte Codeübersicht und die Cache-Dateiliste sind aktuell.
- Gezieltes Playwright-Szenario `check_spontaneous_activities` aus `tests/e2e.py` mit System-Chromium. Je 14 Prüfungen bestanden bei 390 px in Dunkel und 1280 px in Hell. Das Szenario deckt den Einstieg von „Heute“, Sportarten aus dem Profil, Nachtrag, Planerfüllung, Namensbestand, Datumssperren, bestätigte Korrektur, Archivierung, Revisionsvorschau und Sicherungswiederherstellung ab.
- Der Browserlauf für Gewichtsnachträge aus dev04 bestand mit sieben Prüfungen als gezielte Regression.
- Die ersten Läufe zeigten, dass archivierte Originalpläne irrtümlich aus der Bibliothek ausgefiltert wurden. Die Liste verwendet jetzt dieselbe Revisionserkennung wie der Verlauf. Außerdem warteten die Tests vor Prüfung des nächsten Tages und des Importdialogs ausdrücklich auf den neuen Zustand der Ansicht.
- Die vollständige Release-Regression und die Abnahme auf einem Android-Gerät stehen aus. Der Entwicklungsbranch löst beim Push keine automatische CI aus.

# 1.4-dev04 – Gewichtsnachträge

Basis `5f79387` aus `movehub/v1.4-dev03`. Entwicklungsmodus mit synthetischen Testdaten.

- `node tools/release.mjs 1.4-dev04` und `node tools/codemap.mjs` liefen erfolgreich.
- `node tools/check.mjs` bestand in allen vier Prüfschritten. `git diff --check` meldete keine Probleme.
- Die gezielte Playwright-Funktion `check_weight_backfill` aus `tests/e2e.py` lief mit lokalem Chromium bei 390 px in Dunkel und bei 1280 px in Hell. Beide Läufe bestanden mit je sieben Prüfungen. Die Browserläufe prüften den Einstieg über die Wochenübersicht, den offenen Tagesfortschritt, die Erledigung nach Eintrag und Neuladen, den gespeicherten Messwert am ausgewählten Datum ohne Uhrzeit sowie die heutige Eingabe. Eingabeversuche für ein ungültiges oder künftiges Datum erzeugten keinen Datensatz. An einem vergangenen Nicht-Wiegetag und an einem künftigen Wiegetag wurde kein Formular angeboten.
- Die vollständige Release-Regression und ein Test auf einem Android-Gerät stehen aus. Der Entwicklungsbranch löst beim Push keine automatische CI aus.

# 1.4-dev03 – Tagesdetails, Meilensteine, Wochenansicht und Markensymbole

Basis `996dc51` aus `movehub/v1.4-dev02`. Entwicklungsmodus mit synthetischen Daten.

## Ausgeführt

Der Cloud-Rechner scheiterte beim Start. Die Prüfungen liefen mit GitHub-Dateien in V8, angepasster Modulladung und virtuellem Dateisystem. Die Projektwerkzeuge `tools/release.mjs`, `tools/sync-sw.mjs` und `tools/codemap.mjs` wurden in dieser Umgebung für den Zielbranch ausgeführt. Die Versionsänderung betrifft App und Cache.

- `tests/run.mjs` bestand mit 145 Prüfungen einschließlich vier neuer Linkprüfungen. Geprüft wurden passender HTTPS-Host und Inhaltslink, fehlende App-Adresse, fremde Hosts, Start- und Suchseiten, mehrere Links, unsichere Protokolle, Zugangsdaten, Ports und auffällige Pfade.
- `tests/boundaries.mjs` meldete keine Verstöße. `tests/escaping.mjs` fand bei 461 Einsetzstellen keine ungesicherten Ausgaben. Alle 14 Prüfungen aus `tests/consistency.mjs` bestanden einschließlich Branch, Version, Cache, Codeübersicht und Dateiverweisen.
- In der ersten isolierten Prüfung der Oberfläche konnte der Hilfslader einen Export in der Mitte einer Zeile nicht einlesen. Nur die temporäre Modulladung wurde korrigiert. Danach bestanden 17 Prüfungen mit simuliertem Speicher und dem erzeugten HTML aus Plänen und Fortschritt. Dazu gehörten Import, aktive Planung, Tagesansichten, beide Direktaktionen, unveränderte App-Starts, getrennte Erledigungen, Rücknahme, fremde und mehrdeutige URLs, fehlende App, Store-Fallback, Altplan und geschützte Textausgabe. Ein weiterer Durchlauf der ersten fünf Prüfungen mit einem Planstart in der Zukunft bestätigte die Sichtbarkeit geplanter Meilensteine vor Planbeginn.
- Erneut bestanden 13 simulierte Prüfungen zu Import, Historie, Kopien und Sicherungen 1.0 und 1.1, zehn zum Ablauf von Bericht, Musterplan und Revision sowie fünf zur Kontextauswahl und Vorschau.
- Die Rechnung mit den CSS-Regeln ergab für ganzzahlige Breiten von 320 bis 1440 px mindestens 48 px je Wochentag. Bei 360 px belegt das Raster 348 px. Unter 336 px greift bei den geprüften Breiten die zweite Zeile. Dies ist eine rechnerische Prüfung ohne Browserlayout.
- Die zehn Dateien unter `icons/`, die Einbindung in HTML, Header und Stylesheet sowie das Manifest stimmen laut Git-Dateivergleich mit `main` bei `fe39f61` überein. Alle zehn Dateien sind in der Cache-Liste. Die sechs PNG-Dateiköpfe bestätigen die vier Manifestgrößen für `any` und `maskable` mit jeweils 192 und 512 px sowie Apple-Touch-Icon mit 180 px und Favicon mit 32 px.

## Ausstehend

- Node-Kommandozeile und Playwright mit Chromium waren technisch blockiert. Die Ergänzungen in `tests/e2e.py` für die beiden Kopfzeilenlogos, sieben Fensterbreiten, Inhaltslinks und Meilensteine sind noch nicht ausgeführt. Browserabnahme auf Mobil- und Desktopgrößen in Hell und Dunkel, Tastaturfokus, Scrollen und lange Texte bleiben offen.
- Keine externen Inhalte geöffnet. Die Linkprüfung belegt weder Verfügbarkeit noch Inhalt oder Verhalten bei Weiterleitungen. Praxistest mit synthetischen Angaben in ChatGPT, Android-Installation, Launcher, Offline-Update und Datenerhalt auf einem Gerät bleiben offen.
- Der Push auf diesen Entwicklungsbranch löst laut `.github/workflows/tests.yml` keine automatische CI aus. Keine manuelle CI oder vollständige Release-Regression gestartet. Vor einem freigegebenen Merge oder Release steht `node tools/check.mjs --e2e` aus.

# 1.4-dev02 – Planungsauftrag 2.6

Basis `fdd0c0f` aus `movehub/v1.4-dev01`. Synthetische Daten, Entwicklungsmodus.

- Der Cloud-Rechner war nicht verfügbar. Die Prüfungen verwendeten die GitHub-Dateien in V8 mit angepasster Modulladung und einem virtuellen Dateisystem. Die Versions- und Cache-Werkzeuge liefen mit dem Branch und der Vorgängerversion aus dem geprüften Stand. Keine Ausführung über die Node-Kommandozeile.
- Im ersten Logiklauf schlugen drei Erwartungen fehl. Zwei bezogen sich auf Version 2.5. Eine forderte beim Prüfen die direkte JSON-Ausgabe. Die Versionsprüfungen erwarten 2.6. Direkte Planausgabe und bedingte Revision werden getrennt geprüft.
- Danach bestanden 141 Prüfungen aus `tests/run.mjs`, die Modulgrenzen ohne Verstöße, 14 Konsistenzprüfungen und 457 kontrollierte Einsetzstellen der Escaping-Prüfung. Das schließt die bisherige Abwahl des Plans, die vier App-Bereiche, Trainingsmittel, Audioangebote, Altpläne und die importierbare Planrevision ein.
- Zehn isolierte Ablaufprüfungen bestanden mit simuliertem Speicher. Eingabe war ein synthetisches Profil mit vier manuell zugeordneten Apps, einem wöchentlichen Zeitfenster im Stadtpark, Ernährung und Wiegetag. Der von Hand erstellte Musterplan enthielt zwei Montagsrunden, Phasenstrategie, selbstgeführte Einheit und optionale Begleitung. Geprüft wurden Bericht, Vorschau, Import und Aktivierung, Durchführung und unveränderter Aufgabenzähler, Prüfung ohne Schreibzugriff, erneutes Einlesen und ausdrückliche Verlängerung. Eine rückwirkende Zieländerung wurde gesperrt. Die zulässige Revision erhielt Archiv und Trainingsprotokoll.
- Die 13 simulierten Funktionsprüfungen und fünf Dialogprüfungen aus dev01 bestanden erneut. Keine echten Geräte-, Browser- oder Zwischenablagezugriffe in diesen Simulationen.

Offen bleiben der reguläre Projektlauf, die in `tests/e2e.py` ergänzten Chromium-Prüfungen mit echter IndexedDB und die manuelle Abnahme einer externen ChatGPT-Antwort einschließlich Recherche und Import. Die lokalen Prüfungen belegen die erzeugten Anweisungen und die Verarbeitung der Testdaten. Sie können die Befolgung der Vorgaben durch ein externes Modell nicht garantieren. Kein Release oder vollständiger Regressionstest.

# 1.4-dev01 – Gezielte Prüfung im Entwicklungsmodus

Basis `fe39f61`. Ausschließlich synthetische Testdaten.

- Vor dem Ausfall des Cloud-Rechners bestanden die dort ausgeführten Logiktests mit `TZ=Europe/Berlin`, die Modulgrenzen und die Escaping-Prüfung auf einem Zwischenstand. Die veraltete Codeübersicht wurde neu erzeugt.
- Der abschließende Stand wurde aus dem gleichen GitHub-Basiscommit wieder aufgebaut. Die folgenden Prüfungen liefen mit V8, den Repository-Dateien im Arbeitsspeicher und angepasster Modulladung anstelle der Node-Laufzeit. Der reguläre Projektlauf steht aus.
- `tests/run.mjs` bestand mit 130 Logikprüfungen. Neu sind zwölf Fälle für die Terminverschiebung einschließlich Wochenende, Sicherungsprüfung 1.0 und 1.1, historische und protokollierte Einheiten, Verschiebungen, die Freigabe von Berichtsteilen und die Zeitgrenzen.
- `tests/boundaries.mjs` meldete keine Verstöße. `tests/escaping.mjs` bestand mit 457 geprüften Einsetzstellen. `tests/consistency.mjs` bestand nach Ergänzung des Changelogs mit 14 Prüfungen. Version, Cache und Codeübersicht wurden mit der Logik der vorhandenen Werkzeuge im virtuellen Dateisystem abgeglichen.
- 13 zusätzliche isolierte Prüfungen der Anwendungsfunktionen mit simuliertem Speicher und Ereignissen bestanden. Geprüft wurden Import, Aktivierung, Anzeige und Schreibsperre für zukünftige Einheiten, ein vorhandener Zukunftseintrag, eine rückwirkende Rückmeldung, Berichtsauswahl, abgewiesene Revision und manuelle Änderung, erlaubte Umbenennung, Abbruch und Bestätigung des Montagstarts sowie Export und Wiederherstellung mit Formatkennung 1.0 und 1.1. Die Prüfung mit Kennung 1.0 verwendete den synthetischen Export mit geänderter Kennung.
- Fünf isolierte Prüfungen des ChatGPT-Dialogs mit simulierten Eingabefeldern bestanden. Geprüft wurden die freigegebene Überprüfung, das sofortige Leeren der Vorschau, die Kopiersperre, ein verspätetes Ergebnis und die Neuerstellung ohne alten Plan.

**Offen** bleiben der Lauf mit `node tools/check.mjs`, der ergänzte Chromium-Fall in `tests/e2e.py` mit echter IndexedDB und Dateiauswahl, Mobile und Desktop in beiden Themes sowie CI. Der Cloud-Rechner war nach dem Sitzungsabbruch nicht verfügbar. Kein projektweiter Regressionslauf und keine Release-Abnahme in diesem Schritt.

# Release 1.3

- Basis: `movehub/v1.3-dev01` bis `movehub/v1.3-dev13` plus Brand Kit 1.0 aus `25e41dc`.
- Prüfauftrag: vollständige Suite `node tools/check.mjs --e2e` auf dem Release-Branch und GitHub Actions für den konkreten PR-Stand.
- Erster lokaler Lauf: Logik, Modulgrenzen, Konsistenz und Escaping bestanden. 95 von 96 Browserprüfungen bestanden. Der Test zur Rückkehr aus den Tagesdetails klickte während des asynchronen Wochenwechsels. Er wartet nun auf das erwartete Kalenderdatum in Woche, Auswahl und Detailziel.
- Gezielter Chromium-Update-Test von dev13 auf 1.3: Theme-Einstellung erhalten, neue Cache-Inhalte und Icon-Pfade verfügbar, Offline-Neuladen und Themes geprüft. Die produktiven Markenassets sind bytegleich mit den Quellen.
- Android-Geräteprüfung bleibt separat offen: Launcher- und Maskable-Darstellung, System-Icon-Caches und Update einer bestehenden Installation mit lokalem Datenbestand.

---

# 1.3-dev13 – Branding-Integration

- `node tools/check.mjs`: Logik, Modulgrenzen und Escaping bestanden. Konsistenzprüfung meldet die Abweichung zwischen `feature/branding` und dem für `1.3-dev13` erwarteten Branch `movehub/v1.3-dev13`. Versionsformat, App-/Cache-Gleichheit, Changelog, JSON, Codeübersicht und Assetliste bestanden. Branch und Version folgen dem konkreten Branding-Auftrag.
- Gezielter Playwright-Lauf unter Chromium mit synthetischem Browserprofil: Update vom bisherigen dev13 über „Jetzt aktualisieren“ und anschließenden Reload geprüft. Die zuvor gespeicherte Theme-Einstellung blieb erhalten. Logo, Proportionen und horizontaler Überlauf bei 360 und 1440 Pixeln, Hell/Dunkel/System einschließlich Wechsel, Offline-Neuladen und gecachte Manifest-/HTML-Icons geprüft. Alle Produktionsassets sind bytegleich mit den Quellen. Die PNG-Installationsgrößen und Manifest-Purposes stimmen.
- Testkorrektur: CSP blockierte die erste Wartemethode. Der gezielte Lauf bestand mit einem Service-Worker-Ereignis und explizitem Neuladen nach Aktivierung. Automatisches Neuladen ist durch diesen Lauf nicht belegt.
- Offen: bestehende und neue Android-PWA-Installation am Gerät, Launcher-/Maskable-Darstellung, systembedingte Icon-Caches und Update mit lokalem Datenbestand auf Android. Keine projektweite Browserregression und kein CI-Lauf für diesen lokalen Stand.

---

# Branding-Assets – Light-Installationsicons (29.12.2026)

- Fünf Light-PNG-Dateien aus dem bestehenden Brand Kit 1.0 unverändert übernommen. ZIP-Integrität, Bytegleichheit, Bildgrößen und Opazität: bestanden.
- `node tools/codemap.mjs --check`, `node tools/sync-sw.mjs --check`, `node tools/check.mjs`: bestanden.
- Keine App-/UI-Änderung; Browser-E2E und Android-Gerätetest folgen bei Integration. Kein PR oder Release; kein automatischer CI-Lauf für diesen Branch erwartet.

---

# Branding-Assets – 29.12.2026 (Vorbereitung, kein Release)

- Basis: `main`, Commit `b1267df734ab3f278b1ecceb280c7dd9c8c3c423`; für die Prüfungen benötigte Dateien über den GitHub-Connector abgerufen und gegen ihre Git-Blob-SHAs geprüft (82 Dateien).
- 20 Dateien aus dem unveränderten Brand-Kit-ZIP extrahiert; ZIP-Integrität und Bytegleichheit geprüft. SVG XML-Parsing; PNG-Bildgrößen und vollständig opake App-Icon-Hintergründe; ICO-Größen 16, 32, 48 px: **bestanden**.
- Der erste lokale Bildprüfversuch nutzte Pillow `verify()` nach dem Einlesen der Pixel und brach deshalb ab. Prüfreihenfolge korrigiert (separates Öffnen für Integrität und Pixelprüfung); vollständige Prüfung anschließend bestanden. Kein Asset verändert.
- `node tools/codemap.mjs`, `node tools/sync-sw.mjs`: **bestanden**, generierte Dateien unverändert (SHA-256-Abgleich).
- `node tools/codemap.mjs --check`, `node tools/sync-sw.mjs --check`: **bestanden**.
- `node tools/check.mjs`: **bestanden** (Logik, Modulgrenzen, Konsistenz, Escaping).
- Browser-E2E und echtes Android-Gerät: **nicht durchgeführt**, da keine App- oder UI-Integration. Für die spätere Integration vorgesehen. CI: **nicht ausgelöst** durch regulären Push auf Feature-Branch; kein PR/Merge/Release.
- Direkter Git-Checkout war wegen TLS-Zertifikatsfehler nicht möglich; die Prüfkopie wurde über den autorisierten Connector vollständig für die Prüfbefehle rekonstruiert.

---

# MoveHub 1.2.5 – Testprotokoll

## Historischer Prüfstand des Entwicklungszweigs `agent/settings-ai-ui`

Die folgenden Angaben dokumentieren den damaligen Stand vor Abschluss der CI-Läufe und dem Merge. Der aktuelle Merge- und Teststatus steht im Abschlussabschnitt am Ende dieser Datei.

- Implementierte Änderungen: Einstellungsoberfläche, optionale maximale Trainingsdauer, A/B/C-KI-Kontext und zweistufiger Workout-Abgleich.
- Neue Logikprüfungen in `tests/run.mjs`: Kontexttrennung, Fitness-App-Filter, Annahme vor JSON, neuer Planentwurf ohne JSON, Routinenzeitlimit.
- GitHub Actions wurde für Pushes auf `agent/settings-ai-ui`, Pull Requests nach `main` und manuelle Starts ergänzt; Node.js 22, Python 3.12 sowie Playwright mit Chromium werden eingerichtet.
- Der damalige Prüfstatus war noch offen; spätere erfolgreiche Läufe und die Merge-Übernahme sind im Abschlussabschnitt dokumentiert.
- Die vorhandenen Testzahlen weiter unten beziehen sich auf den vorherigen Stand und sind kein Nachweis für diesen Branch.
- `tests/e2e.py` wurde an die Prompt-Version 2.2 und die A/B/C-Gliederung angepasst. Zusätzlich prüft der Browser-Test das Speichern von `maxTrainingDurationMin` sowie einspaltige mobile Einstellungsgruppen ohne horizontalen Überlauf.
- Ein lokaler Checkout-/Testversuch war in dieser Umgebung wegen nicht auflösbarer GitHub-Netzwerkadresse nicht möglich. Deshalb keine Testergebnisse für diesen Branch behauptet.

Getestet in Chromium (headless, Viewport 390 × 844, ähnlich einem Smartphone) und mit Node. Datum der Tests: 17.12.2026.

## 1. Automatische Tests der Logik (`node tests/run.mjs`)

71 Prüfungen, alle bestanden (12 für die Startseite, 3 neu für die Sicherungsprüfung mit Plan-Validierung).
- Planwochen, Wochentage, Jahreswechsel, Planstart und Planende
- Stufenauswahl und Verzögerung, nur bestätigte Anpassungen zählen
- Planprüfung: gültiger Beispielplan, fehlerhafter Plan, unbekannte Version, Kreuzprüfung der IDs
- Vorschlagsregeln: Wiederholen, Reduzieren, Krankheit, Aufholen (nur ohne Beschwerden), keine Doppelvorschläge, Tennis-Ersatz, abgelehnte Vorschläge ändern nichts
- ChatGPT-Bericht: Revision und Plan-ID, abgewählte Abschnitte fehlen, Format und Regeln immer enthalten, nächster Montag

## 2. Ende-zu-Ende-Test im Browser (`python3 tests/e2e.py`)

61 Prüfungen, alle bestanden (22 aus 1.0, 20 aus 1.1, 14 aus 1.2, 3 neu für 1.2.1). Mehrfach hintereinander ohne Ausreißer.

| Prüfung | Ergebnis |
|---|---|
| Start mit fünf Hauptbereichen | bestanden |
| Offline: App startet ohne Netz (Service Worker) | bestanden |
| App-Hub: 8 Standard-Apps | bestanden |
| Unsichere Links (`javascript:`) werden abgelehnt | bestanden |
| Neue App und Kategorie bleiben nach Neustart erhalten | bestanden |
| App löschen | bestanden |
| Profil bleibt nach Neustart erhalten | bestanden |
| Fehlerhafter Plan wird mit Ursache abgelehnt | bestanden |
| Plan importieren (auch mit Markdown-Zaun), aktivieren, 14-Tage-Vorschau | bestanden |
| Phasenhinweis (Gate) erscheint vor der Phase | bestanden |
| Heute zeigt Einheit, App und Ablauf | bestanden |
| Rückmeldung wird gespeichert | bestanden |
| Vorschlag zur Wiederholung erscheint mit Begründung | bestanden |
| Bestätigter Vorschlag senkt die Stufe | bestanden |
| Fortschritt: Verlauf, Gewicht, Planänderung, Diagramm | bestanden |
| ChatGPT-Bericht enthält Auftrag, Plan, Protokoll, Format | bestanden |
| Abgewählter Abschnitt fehlt im Bericht | bestanden |
| Backup-Datei vollständig | bestanden |
| Zurücksetzen löscht Daten | bestanden |
| Wiederherstellung bringt Plan, Protokoll, Apps und Phasenbestätigung zurück | bestanden |
| Fremde Datei wird abgefangen | bestanden |
| Keine Fehler in der Browser-Konsole | bestanden |

**Beim Testen gefunden und behoben:**
- Phasenbestätigungen gingen bei der Wiederherstellung verloren (jetzt Teil der Sicherung).
- Buttons in Reihen waren auf dem schmalen Bildschirm abgeschnitten, ein Link war unterstrichen (behoben).

### Neu in Version 1.1

| Prüfung | Ergebnis |
|---|---|
| Ernährung erscheint ohne Trainingsplan, Gewicht nicht als Aufgabe | bestanden |
| Ernährung als dokumentiert markieren, bleibt nach Neustart, zurücknehmen | bestanden |
| Wiegetag per Tipp wählbar, Aufgabe erscheint nur an diesem Tag | bestanden |
| Nach Gewichtseingabe gilt die Aufgabe als erledigt | bestanden |
| Mehrere Einträge am selben Tag bleiben erhalten (mit Kommentar) | bestanden |
| Ohne Wiegetage keine Aufgabe, manuelle Eingabe bleibt möglich | bestanden |
| Deaktivierte Gewohnheit erscheint nicht mehr | bestanden |
| Alltagsroutine speichern und nach Neustart wiederfinden | bestanden |
| Planänderung zeigt Unterschiede und Beschreibung, Ersetzen mit Bestätigung | bestanden |
| Plan-Import verändert Profil, Routine und Gewohnheiten nicht | bestanden |
| ChatGPT-Bericht enthält Standard-Regeln, Profil, Routine, Gewohnheiten | bestanden |
| Migration: Rohdaten-Sicherung vor dem Update | bestanden |
| Migration: altes Gewicht, Protokoll, Plan, Profil erhalten, Gewohnheiten angelegt | bestanden |
| Migration: alte Ernährungsabhakung wird übernommen, Wiederholung ohne Fehler | bestanden |
| Sicherung im Format 1.0 lässt sich wiederherstellen | bestanden |

Logik-Tests neu: Fälligkeit von täglichen, wochentäglichen, Intervall- und freiwilligen Gewohnheiten, Gewicht am Wiegetag, letzter Eintrag je Tag, fünf Ebenen des Prompts in fester Reihenfolge, nur vorhandene Angaben, Abwahl von Abschnitten, Fortschrittsbewertung als Text, `changeLog`.

### Neu in Version 1.2 (Startseite)

| Prüfung | Ergebnis |
|---|---|
| Marke, Claim, Motto vorhanden, keine Begrüßung | bestanden |
| Vier gleich große Kacheln (Höhe 112 bis 124 px) mit richtigen Zielen | bestanden |
| Statuskarte in Brand Navy `#1A2B3C` mit weißer Schrift | bestanden |
| Keine dauerhaft sichtbaren Eingabefelder auf der Startseite | bestanden |
| Dein Tag: Ernährung, heutige Einheit, Tennis; kein Wiegetag ohne Auswahl | bestanden |
| Gewicht freiwillig über Dialog, Entwicklung zeigt echte Daten | bestanden |
| Schriften Montserrat und DM Sans geladen | bestanden |
| Keine externen Netzwerkzugriffe, auch keine Schriften | bestanden |
| Dunkelmodus: Hintergrund `#0E151D`, Karten `#17212C`, Text `#F0F4F8` | bestanden |
| Desktop: linke Navigation, große Ränder, Kacheln in einer Reihe | bestanden |
| Ruhetag positiv dargestellt (Status und Dein Tag) | bestanden |
| Wiegetag als Aufgabe auf der Startseite, danach erledigt | bestanden |

Zusätzlich behoben: Beim allerersten Besuch lud die App sich einmal unnötig neu (Service Worker). Das geschieht jetzt nur noch bei Updates.

### Neu in Version 1.2.1 (Sicherheitskorrekturen)

| Prüfung | Ergebnis |
|---|---|
| Eingeschleuster HTML-Code im Plan wird als Text angezeigt und nie ausgeführt | bestanden |
| Content-Security-Policy und Referrer-Policy sind gesetzt, keine Verstöße in der Konsole | bestanden |
| Sicherung mit fehlerhaftem Plan wird abgelehnt, bestehende Daten bleiben | bestanden |

Die Browser-Tests laufen mit aktiver Content-Security-Policy (kein `eval`).

### Phase P1 (Modulumbau, Basis)

Reiner Umbau ohne Funktionsänderung: dieselben 71 Logik-Tests und 59 Browser-Prüfungen bestehen unverändert (Browser-Tests dreimal in Folge). Neu: `tests/consistency.mjs` (8 Prüfungen: Importe, Service-Worker-Liste, Version, JSON-Dateien) und `tests/boundaries.mjs` (keine neuen Verstöße gegen die Modulgrenzen, Basislinie 35).

### Phase P2 (Module in eigenen Ordnern)

Reiner Umbau ohne sichtbare Funktionsänderung. Alle 71 Logik-Tests (Importe und Prompt-Tests an die neuen Schnittstellen angepasst) und alle 59 Browser-Prüfungen bestehen, die Browser-Tests mehrfach. `tests/boundaries.mjs` meldet **null Verstöße** (vorher 35), `tests/consistency.mjs` ist grün. Der Browser-Test ist jetzt unabhängig vom Wochentag des Testlaufs.

Einzige sichtbare Änderung: Die Erinnerung zur Datensicherung steht nur noch auf der Übersicht, nicht mehr zusätzlich auf „Heute im Detail“.

Zusatzregeln für ChatGPT liegen jetzt beim KI-Modul (`meta`). Bestehende Einträge werden beim Start einmalig übernommen, die Sicherung enthält sie.

### Phase P3 (zentrale Ereignisse)

Reiner Umbau. Zusätzlich im Browser geprüft: Gewohnheit auf der Startseite abhaken und zurücknehmen sowie Tennis eintragen, beides über benannte Aktionen. Ergebnis: 61 von 61 Browser-Prüfungen und alle 71 Logik-Tests bestehen, Grenzen-Test (jetzt mit Regel R6) und Konsistenztest sind grün.

### Phasen S1 und S2 (Datenschutz und Sicherheit)

| Prüfung | Ergebnis |
|---|---|
| ChatGPT-Dialog: Datenschutzhinweis, Markierung „enthält Gesundheitsangaben“, Hinweis auf Kontoeinstellungen | bestanden |
| Körperdaten des Plans werden nicht gespeichert und nicht an ChatGPT übergeben, Format verlangt leeres Profil | bestanden |
| Plan ersetzen archiviert die alte Fassung („… (Revision 1)“) | bestanden |
| Zurücksetzen weist auf Sicherungsdateien und Zwischenablage hin | bestanden |
| Plausibilitätswarnungen: Einheit über 90 Minuten, mehr als 5 Einheiten pro Woche, Lauf an aufeinanderfolgenden Tagen, mehrere Stufen in einer Woche; Beispielplan ohne Warnung | bestanden |
| `durationMin` muss eine Zahl sein | bestanden |
| Icons nur als PNG, JPEG, WebP oder GIF, kein SVG | bestanden |
| `tests/escaping.mjs`: keine unescapten Nutzerdaten in 306 geprüften Einsetzstellen. Der Test erkennt eine absichtlich eingebaute Lücke | bestanden |

Stand: 65 von 65 Browser-Prüfungen (dreimal in Folge), alle Logik-Tests, Grenzen-, Konsistenz- und Escaping-Test grün.

## 3. Statische Prüfungen

Syntax aller Skripte, alle Importe auflösbar, Service-Worker-Dateiliste vollständig, Versionsnummer in App und Service Worker gleich, Manifest und Icons vorhanden, Schema- und Beispieldateien gültiges JSON: alle bestanden.

## 4. Nicht getestet – bitte selbst prüfen

Diese Punkte ließen sich ohne echtes Android-Gerät und ohne HTTPS-Adresse nicht prüfen. Bitte nach der Bereitstellung durchgehen und Auffälligkeiten melden.

| Nr. | Prüfpunkt | Ergebnis (selbst eintragen) |
|---|---|---|
| 1 | Installation über Chrome-Menü („App installieren“) auf dem Android-Handy | |
| 2 | Icon und Name auf dem Startbildschirm, App startet im Vollbild | |
| 3 | Flugmodus: App startet und zeigt Daten | |
| 4 | Nach Neustart des Handys sind Daten noch da | |
| 5 | Update: neue Version hochladen, Hinweis „Neue Version verfügbar“ erscheint, Daten bleiben | |
| 6 | Apps: Tippen auf jede der 8 Kacheln führt zur richtigen App bzw. Store-Seite (Nike, Spotify, ChatGPT, Health Connect nicht per Suche geprüft) | |
| 7 | „Workout-Namen kopieren“ und „Kopieren und ChatGPT öffnen“ (Zwischenablage kann blockiert sein) | |
| 8 | Dateiauswahl für Plan-Import und Sicherung auf Android | |
| 9 | Download der Sicherungsdatei auf Android (Ordner „Downloads“) | |
| 10 | Eingabe von Dezimalzahlen (Komma) beim Gewicht mit der Handytastatur | |
| 11 | Dunkelmodus des Handys: Lesbarkeit, Farben der vier Säulen im Dunkeln (abgeleitete Werte, siehe docs/DESIGN-STARTSEITE.md) | |
| 13 | Schriften Montserrat und DM Sans sehen auf dem Handy richtig aus | |
| 14 | Startseite: Kacheln, Statuskarte und Dein Tag wirken auf dem echten Display ruhig und gut lesbar | |
| 12 | Eigenes Icon hochladen (Foto aus Galerie) | |

## 5. Bekannte Einschränkungen

- Ausgefallene Einheiten werden nicht automatisch auf einen anderen Tag verschoben. Sie führen zu einer Wiederholung der Stufe (Vorschlag).
- Health Connect, Kalenderintegration, Hörbücher und Gerätesynchronisation sind nicht enthalten (Version 1.1 bzw. 2.0). Health Connect lässt sich aus einer reinen PWA voraussichtlich nicht lesen.
- Ob Android eine App direkt startet, hängt von App und Gerät ab. Ohne sichere Startlinks öffnet MoveHub deren Store-Seite.
- Der Browser kann lokale Daten bei Speichermangel löschen. Regelmäßige Sicherung bleibt nötig.
- Der Beispielplan ist erfunden und keine persönliche Empfehlung.

## 6. Ergänzung Backlog-Durchlauf (A1/A2, K1–K4, D2, F1–F5, D3)

Datum: 20.12.2026 (Arbeitskopie `d:\movehubfiles\KI\movehub`).

**Ausgeführte statische Prüfungen (PowerShell-Nachbildung von `boundaries.mjs`, `consistency.mjs`, `escaping.mjs`, `sync-sw.mjs`):**
- `sw.js`: alle 40 Assets vorhanden, alle 31 JS-Dateien in exakter `sync-sw.mjs`-Reihenfolge enthalten
- Modulgrenzen (R1–R6): **0 Verstöße**, Abhängigkeiten unverändert (`settings -> progress, apps | progress -> plans | plans -> apps, ai`), **0 Zyklen**
- Escaping-Prüfung: **0 Fundstellen** bei 364 geprüften Einsetzstellen
- Version `1.2.5` in `js/core/version.js` und `sw.js` unverändert und konsistent
- Alle JSON-Dateien (`manifest.webmanifest`, `schema/*`, `examples/*`, `tests/modules.json`) gültig

**Nicht ausgeführt (bitte lokal nachholen):**
- `node tools/check.mjs` und `node tools/check.mjs --e2e` konnten auf diesem Rechner nicht laufen, da weder Node.js noch Python/Playwright installiert sind.
- `tests/run.mjs` wurde um Unit-Tests für `A1`/`A2`, `K1`–`K4`, `D2`, `F2` und `F4` erweitert und muss nach Node.js-Installation ausgeführt werden.
- `tests/e2e.py` prüft teilweise noch die frühere Kategorien-Verwaltung auf der Apps-Seite und sollte beim nächsten Browser-Testlauf an das Säulenmodell angepasst werden.
- `tools/codemap.mjs` wurde in `docs/CODEMAP.md` manuell nachgeführt; bitte nach Node-Installation mit `node tools/codemap.mjs --check` bestätigen.

### Ergänzung T1, T3 und O1–O6 (20.12.2026)

- **T1:** `css/style.css` in modulare Dateien aufgeteilt (`css/{base,components,home,apps,plans,progress,settings,ai}.css`), über `@import` aus `css/style.css` geladen; `tools/sync-sw.mjs` sammelt jetzt automatisch alle `css/*.css`.
- **T3:** `js/modules/settings/personal.js` in `routine.js` (Alltagsroutine) und `habits.js` (Gewohnheiten) aufgeteilt; `personal.js` bleibt als schlanke Fassade erhalten.
- **O1–O6:** Laut Eigentümer abgeschlossen (`docs/BACKLOG.md` aktualisiert).
- **A3:** Pausiert wegen Widerspruch zu `AGENTS.md` Regel 4 / Entscheidung `X1` (keine fremden Marken-Logos im öffentlichen Repository).


## 7. Ergänzung F2 und Pläne-Seite (21.12.2026)

### F2 – Verschieben von Einheiten

- Der vorhandene F2-Code in `js/modules/plans/domain/calendar.js` und `training.js` wurde geprüft. Die ursprüngliche F2-Prüfung schlug fehl, weil der Test `workout:w-str-1` verwendete, obwohl der Montagseintrag im Beispielplan über die Progressionsreihe `track:t-strength` referenziert wird.
- Testreferenz korrigiert.
- Zusätzlicher Test ergänzt: Eine bereits verschobene Einheit wird erneut verschoben und erscheint anschließend nur am letzten Zieltag.
- Ergebnis: beide Verschiebetests und der Terminvorschlagstest bestanden.

### Pläne-Seite

- Aktiver Plan als primärer Bereich mit Status, Laufzeit, Planwoche und Fortschrittsanzeige.
- Kompakte 7-Tage-Wochenübersicht mit Kalenderwoche, Planwoche, Tagesauswahl, Heute-Sprung und sichtbaren Tagesstatus.
- Tagesdetails direkt unter der Wochenübersicht; Ruhetage, geplante Einheiten und manuell protokollierte Aktivitäten außerhalb des Plans werden unterschieden.
- App-Einstiege werden aus dem bestehenden Modul `apps` über dessen öffentliche Schnittstelle bezogen. Das Öffnen einer App markiert keine Einheit als erledigt.
- Manuelle Rückmeldung (erledigt/ausgefallen), Verschieben auf einen späteren Tag und Planverwaltung ergänzt.
- Statusverwaltung für Entwurf, geplant, aktiv, pausiert, abgeschlossen, abgebrochen und archiviert; Aktivierung pausiert einen zuvor aktiven Plan, sodass nur ein aktiver Plan besteht.
- Frühere Planfassungen werden mit `revisionOf` und `revisionNumber` nachvollziehbar zugeordnet. Wiederverwendung abgeschlossener/abgebrochener/archivierter Pläne erstellt eine neue Planphase mit neuer ID und aktuellem Startdatum.
- Keine Änderung an Datenbankversion, Plan-JSON-Schema, Router, `app.js`, anderen Fachmodulen oder Modulabhängigkeiten.

### Automatische Prüfungen

| Prüfung | Ergebnis |
|---|---|
| `node --check js/modules/plans/training.js` | bestanden |
| `node tests/run.mjs` | 93 Prüfungen bestanden |
| `node tools/codemap.mjs` | ausgeführt; Codeübersicht aktualisiert |
| `node tools/check.mjs` | alle statischen Prüfungen bestanden (Logik, Modulgrenzen, Konsistenz, Escaping) |
| `node tools/check.mjs --e2e` | **nicht erfolgreich ausführbar**: Playwright-Standardbrowser fehlt; System-Chromium ist vorhanden, blockiert aber den lokalen Testserver mit `ERR_BLOCKED_BY_ADMINISTRATOR` |

**Nicht abgenommen:** tatsächliche Browserdarstellung, Interaktionen auf Android, responsives Verhalten auf realen Geräten sowie Light-/Dark-Mode. Dafür ist ein lokaler Browser-/Gerätetest nach dem GitHub-Upload erforderlich.


## CI-Folgekorrekturen (21.12.2026)

- CI-Lauf 50710203824 hat Modulgrenzen, Konsistenz und Escaping bestanden.
- Logiktests scheiterten wegen eines doppelten Imports von `transferOverview`; der zusätzliche Import in `tests/run.mjs` wurde entfernt.
- Browserprüfung: Der App-Hub-Test nutzte einen zu breiten DOM-Selektor; der Selektor wurde auf `.pillars .pillar-body .app-item` eingegrenzt. Der Planimport-Test verwendete einen Selektor, der zwei Buttons traf; er verwendet nun den eindeutigen Buttonnamen „Plan importieren“.
- `tools/check.mjs` gibt vollständige Fehlerausgaben aus, damit Folgefehler diagnostizierbar sind.
- Ergebnis der Korrekturen: noch nicht durch einen nachfolgenden CI-Lauf bestätigt.


## Folgekorrekturen nach CI-Lauf 50710397595 (21.12.2026)

- **Produktiver Fehler behoben:** `js/modules/plans/training.js` verwendete `safe()` beim Erzeugen der App-Verknüpfung in der Trainingsansicht, importierte die Funktion aber nicht. Der fehlende Import wurde ergänzt. Der CI-Fehler `ReferenceError: safe is not defined` erklärte auch, warum die Heute-Ansicht und nachgelagerte Browserprüfungen scheiterten.
- **Logiktest korrigiert:** Die Fixture für die Workout-App-Liste enthält nun die Säulenzuordnung der Apps. Die Produktionslogik filtert absichtlich nur `pillar === 'fitness'`.
- **Apps-Browserprüfung korrigiert:** Die Zählung umfasst jetzt auch die zwei bewusst nicht zugeordneten Standard-Apps im Bereich „Nicht zugeordnete Apps“.
- **Vorherige Fehler:** Modulgrenzen, Konsistenz und Escaping waren in diesem Lauf erfolgreich. Logik- und Browserprüfungen blieben wegen der oben dokumentierten Fehler erfolglos.
- **Status:** Korrekturen eingepflegt; erneuter CI-Lauf ausstehend. Android-/Gerätetest nicht durchgeführt.


## Folgekorrekturen nach CI-Lauf 50710885665 (21.12.2026)

- **CI-Ergebnis:** Logiktests, Modulgrenzen, Konsistenz und Escaping erfolgreich. Browser-Tests scheiterten bei der veralteten Erwartung einer wörtlichen 14-Tage-Vorschau, beim fehlenden ChatGPT-Einstieg mit aktivem Plan und bei einer Revisionsprüfung, die eingeklappte Details nicht öffnete.
- **Bedienbarkeit:** Aktive Planansicht erhält denselben ChatGPT-Einstieg wie die leere Planansicht. Die bestehende KI-Funktion wird nur zugänglich gemacht; ihre Logik bleibt unverändert.
- **Browserprüfung:** Der Test prüft die Erreichbarkeit der Folgewoche über die vorhandene Wochen-Navigation. Für Revisionen öffnet er die Planverwaltung und prüft den aktuellen Plan (Revision 2) sowie den archivierten Datensatz (Revision 1) direkt in IndexedDB.
- **Status:** Korrekturen eingepflegt; neuer CI-Lauf ausstehend. Android-/Gerätetest nicht durchgeführt.


### CI-Folgekorrekturen nach Lauf 50711294673 (21.12.2026)

- Browserprüfung ChatGPT: Einzelprotokoll ist standardmäßig deaktiviert. Der Test prüft stattdessen die standardmäßig enthaltene Trainingszusammenfassung und nach Abwahl deren Entfernung.
- Browserprüfung Zurücksetzen: Der Test öffnet nun den eingeklappten Bereich „Lokale Daten zurücksetzen“, bevor Hinweis und Button geprüft bzw. bedient werden.
- Keine Produktionsdateien geändert. Logik-, Modulgrenzen-, Konsistenz- und Escaping-Prüfungen waren im Lauf 50711294673 erfolgreich; Browserprüfung fehlgeschlagen. Neuer CI-Lauf ausstehend; Android-/Gerätetest offen.


### Weitere CI-Folgekorrektur nach Lauf 50711611479 (21.12.2026)

- ChatGPT-Bericht und Zurücksetzen: beide Prüfungen bestanden.
- Desktop-/Ruhetag-Test: Der Planimport-Selektor traf zwei Schaltflächen. Auf den eindeutigen Buttonnamen „Plan importieren“ umgestellt.
- Alle vor dieser Stelle erreichten Browserprüfungen bestanden; Gesamtlauf blieb wegen des Selektors erfolglos. Neuer CI-Lauf ausstehend. Keine Produktionsdatei geändert.


### Abschluss der CI-Fehlerkorrekturen (21.12.2026)

- Erfolgreicher GitHub-Actions-Lauf: [50711828706](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50711828706), Commit `802deea0f7f6dfe94a629c05f5dc4dc823d64228`.
- Logiktests, Modulgrenzen, Konsistenz, Escaping und Browser-Tests: **alle erfolgreich**; Gesamtergebnis `success`.
- Browserkorrekturen: Trainingszusammenfassung statt standardmäßig deaktiviertem Einzelprotokoll geprüft; Reset-Details vor dem Test geöffnet; Desktop-Planimport über eindeutigen Buttonnamen ausgewählt.
- Geänderte Dateien dieser Korrekturrunde: `tests/e2e.py`, `docs/CHANGELOG.md`, `docs/TESTPROTOKOLL.md`. Keine Produktionsdateien geändert.
- Android-/Gerätetest bleibt offen.


## CI-Workflow-Stabilisierung (21.12.2026)

### Geänderte Dateien und Gründe

| Datei | Änderung | Grund |
|---|---|---|
| `.github/workflows/tests.yml` | Ubuntu 24.04, Node 22.24.0, Python 3.12.16 und Actions v7 per Commit-SHA festgesetzt; laufende Jobs werden nicht mehr abgebrochen; Fehlerartefakt-Upload ergänzt. | Stabilere Umgebung, keine Node-20-Deprecation-Warnungen und bessere Fehleranalyse. |
| `tests/requirements-ci.txt` | Playwright 1.66.1 und Greenlet 3.5.6 gepinnt. | Verhindert unbemerkte Änderungen der Browser-Testabhängigkeiten. |
| `tests/e2e.py` | Playwright-Trace und Fehler-Screenshot ergänzt; Exit-Handler sichert Diagnosen soweit möglich auch bei unerwarteten Ausnahmen. | Browserfehler sollen anhand konkreter Abläufe und Screenshots untersucht werden können. |
| `docs/CHANGELOG.md` | Vollständige Änderungsübersicht mit Gründen, Tests und offenen Punkten ergänzt. | Änderungsverlauf nachvollziehbar dokumentieren. |
| `docs/TESTPROTOKOLL.md` | CI-Konfiguration, Ergebnisse und Grenzen dokumentiert. | Teststatus aktuell halten. |

### Neue und unverändert gebliebene Funktionen

- Neue MoveHub-Fachfunktionen: **keine**.
- Unverändert: App-Funktionen, UI, Datenmodell, Datenbankversion, Architektur, Modulgrenzen und Apps-Seite.
- Die vorhandenen fünf Prüfschritte laufen weiterhin in derselben Reihenfolge.

### Testergebnis

GitHub-Actions-Lauf [50712545815](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50712545815), Commit `acdf4a9d42803e4ceabc4372f5065935d8a61db5`:

| Prüfung | Ergebnis |
|---|---|
| Logik-Tests | bestanden |
| Modulgrenzen | bestanden |
| Konsistenz | bestanden |
| Escaping | bestanden |
| Browser-Tests | bestanden |
| Gesamtlauf | **success – Alle Prüfungen bestanden** |

Die festgesetzten Playwright-Abhängigkeiten wurden erfolgreich installiert. Die frühere Node-20-Deprecation-Warnung trat in diesem Lauf nicht mehr auf.

### Offene Punkte

- Android-/Gerätetest weiterhin nicht durchgeführt.
- Fehlerartefakt-Upload ist eingerichtet; sein Verhalten bei einem tatsächlichen Fehler wurde noch nicht separat mit einem absichtlich fehlschlagenden Lauf geprüft.
- CI deckt die dokumentierten automatisierten Szenarien ab, nicht jede reale Geräte-/Browserkombination.


## Abschluss der Übernahme in main – PR #1 (21.12.2026)

### Repository- und Merge-Stand

- Pull Request [#1 – Agent/settings-ai-UI](https://github.com/M0v3hub-hub/m0v3hub/pull/1) wurde nach Freigabe vollständig gemergt.
- Zielbranch: `main`.
- Merge-Commit: `7d9b9af18aaaff24873de178262bea778440c189`.
- Umfang des Pull Requests: 62 Commits, 21 geänderte Dateien. Die vollständige Datei-für-Datei-Aufstellung mit konkreten Änderungen und Gründen steht im Abschlussabschnitt von `docs/CHANGELOG.md`.

### Erfolgreich nachgewiesene CI-Läufe

| Lauf | Commit | Ergebnis |
|---|---|---|
| [50712545815](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50712545815) | `acdf4a9d42803e4ceabc4372f5065935d8a61db5` | success |
| [50712741129](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50712741129) | `7266d8bb7a9cc540c58cd416b2b3b37439c7325e` | success |

In beiden Läufen waren die folgenden Prüfschritte erfolgreich:
- Logik-Tests
- Modulgrenzen
- Konsistenz
- Escaping
- Browser-Tests

Abschlussmeldung der Läufe: „Alle Prüfungen bestanden“.

**Wichtige Abgrenzung:** Für den Merge-Commit `7d9b9af18aaaff24873de178262bea778440c189` wurde bei der Abschlussprüfung kein eigener Push-Workflow-Lauf gefunden. Die beiden oben genannten erfolgreichen Läufe beziehen sich auf die Implementierungs- und PR-Branch-Commits vor dem Merge, nicht auf den Merge-Commit selbst.

### Zusätzliche Rückmeldung / nicht automatisiert abgedeckt

- Der Nutzer meldete zum ersten Android-Test: „sieht ganz gut aus“. Eine vollständige Geräte-Testmatrix mit einzeln dokumentierten Prüfpunkten und Ergebnissen liegt nicht vor.
- Android-Installation, Offline-Verhalten, Update, Dateiauswahl/Downloads, Tastatureingaben und Darstellung auf unterschiedlichen Geräten bleiben als separate manuelle Prüfpunkte bestehen.
- Fehlerartefakt-Upload bei absichtlich provoziertem CI-Fehler nicht separat getestet.
- CI-Erfolg deckt die vorhandenen automatisierten Szenarien ab, nicht jede reale Geräte-/Browserkombination.

### Ergebnis

Der PR-Stand ist in `main` übernommen. Die automatisierten CI-Prüfungen waren auf dem letzten Branch-Commit erfolgreich. Ein gesonderter CI-Nachweis für den Merge-Commit selbst liegt nicht vor. Keine Aussage über darüber hinausgehende vollständige Geräteabnahme.


## Apps-Design und globaler Light-/Dark-Mode

### Geprüfte Anforderungen / ergänzte Browserprüfungen

- Auswahl in Einstellungen: Hell, Dunkel und Systemeinstellung; Standardwert bei neuen Installationen ist Systemeinstellung.
- Sofortige Anwendung ohne Neuladen, Speicherung und Wiederherstellung der Auswahl.
- Systemeinstellung folgt sowohl dem dunklen als auch dem hellen Betriebssystem-Farbschema.
- Apps-Seite: Hintergrund und neutrale Textfarben folgen dem globalen Modus; die vier Bereichsfarben bleiben exakt erhalten.
- Apps-Seite: 2-Spalten-Anordnung, App-Verknüpfungen und transparente Logo-Darstellung bleiben erhalten.
- Desktop- und Smartphone-Viewport werden geprüft.

### Geänderte Dateien

Die vollständige Dateiliste mit konkreten Änderungen und Gründen steht im aktuellen Abschnitt „Apps-Design und globaler Light-/Dark-Mode“ in `docs/CHANGELOG.md`: `css/apps.css`, `css/base.css`, `js/app.js`, `js/modules/settings/settings.js`, `tests/e2e.py`, `docs/CHANGELOG.md` und `docs/TESTPROTOKOLL.md`.

### Tatsächliche Testergebnisse

- Abschließender erfolgreicher CI-Lauf [50901822731](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50901822731), Test-/Code-Commit `b5bb2fe9cf43011f34f04d7fa33c24a1ba94e2fe`: Gesamtergebnis **success**. Der vorherige Lauf [50901004604](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50901004604) war ebenfalls erfolgreich.
- Bestanden: Logiktests, Modulgrenzen, Konsistenz, Escaping und vollständige Browser-Tests; Logabschluss: „Alle Prüfungen bestanden“.
- Die neuen Browserprüfungen für Hell/Dunkel/System, Systemwechsel, Speicherung nach Reload, Apps-Farbwerte, neutrale Oberflächen, Links, die transparente CSS-Darstellungsklasse der App-Logos und beide Viewports liefen erfolgreich. Die Logo-CSS-Prüfung verwendet ein synthetisches `img.app-logo`-Element; persönliche Logo-Dateien liegen in der frischen CI-Datenbank nicht vor und wurden nicht auf einem realen Gerät geprüft.
- Vorherige Läufe `50900694519` und `50900854548` scheiterten im Offline-Test, weil die neue Prüfung vor dem Offline-Reload auf Einstellungen stehen blieb. Die Theme-Prüfungen waren erfolgreich. Die Testnavigation zur Übersicht wurde korrigiert und im finalen Lauf bestätigt.
- Der Push-Branchfilter der Workflow-Datei wurde für die Testausführung vorübergehend erweitert und danach zurückgesetzt. Er ist nicht Teil des finalen PR-Diffs. Der erfolgreiche Lauf prüfte denselben Produktions- und Testcode wie der endgültige PR.

### Nicht durch CI abgedeckt

- Android-/Gerätetest, Prüfung der tatsächlich hinterlegten persönlichen Logo-Dateien und reale Darstellung der nativen Statusleiste bleiben separat offen.
- Der finale Branch enthält nach dem erfolgreichen Code-/Testlauf nur noch die Rücknahme des temporären Workflow-Triggers und Dokumentationsaktualisierungen; diese reinen Workflow-/Dokumentationsänderungen wurden nicht separat erneut getestet.


## Release 1.2.6 – Cache-Update der installierten PWA (21.12.2026)

### Anlass
Die Änderungen an Einstellungen und Apps-Seite waren im Repository enthalten, wurden in der installierten PWA aber nicht sichtbar. Die App-Version und der Service-Worker-Cache-Name standen weiterhin auf 1.2.5. Damit konnte der bereits installierte Service Worker die vorherigen Dateien weiter aus seinem Cache ausliefern.

### Geänderte Dateien
- `js/core/version.js`: Versionskonstante auf 1.2.6.
- `sw.js`: Cache-Kennung auf `movehub-1.2.6`; Asset-Dateiliste unverändert.
- `docs/BEREITSTELLUNG.md`: Release-Befehl und PWA-Update-Ablauf berichtigt.
- `docs/CHANGELOG.md`: vollständige Änderungs- und Statusdokumentation ergänzt.

### Prüfungen
| Prüfung | Ergebnis |
|---|---|
| Release-Werkzeug mit Version 1.2.6 ausgeführt (lokale Validierungsstruktur mit der vorhandenen Asset-Liste) | bestanden |
| Versionswert in `js/core/version.js` und Cache-Kennung in `sw.js` stimmen überein | bestanden |
| `node tools/sync-sw.mjs --check` in der Validierungsstruktur | bestanden |
| Vollständige Repository-Prüfung `node tools/check.mjs` | CI-Nachweis für diesen Branch ausstehend |
| Browser-E2E `node tools/check.mjs --e2e` | CI-Nachweis für diesen Branch ausstehend |
| Android/PWA: Update-Hinweis, Neustart und Datenerhalt | noch nicht auf echtem Gerät geprüft |

### Erwartetes Verhalten nach Veröffentlichung
Nach erfolgreicher Veröffentlichung von Release 1.2.6 sollte MoveHub beim nächsten Online-Aufruf den neuen Service Worker erkennen und „Neue Version verfügbar“ anzeigen. Nach Antippen von „Jetzt aktualisieren“ wird der neue Cache aktiviert und die Anwendung neu geladen. Die vorhandenen persönlichen Daten bleiben in IndexedDB erhalten. Falls kein Hinweis erscheint, zuerst den Abschluss der GitHub-Pages-Veröffentlichung abwarten und MoveHub anschließend vollständig schließen und online erneut öffnen. App-Daten nicht löschen.

## Fortschritt: Säulenlayout und Ausschluss von Gesundheitsdaten (21.12.2026)

### Prüfziele

- Aktiver Plan: Nur bis heute fällige Pflichttermine zählen; zukünftige Termine verändern den Nenner nicht. Verschiebungen und bestätigte Auslassungen werden über die bestehende Kalenderlogik berücksichtigt.
- Gesamtzahl: Abgeschlossene Protokolleinträge werden gezählt; Tennis wird als abgeschlossene Aktivität mitgezählt.
- Planhistorie: Nur Datensätze mit dem expliziten Status `completed` erscheinen.
- Abschlusschronik: Nur tatsächliche `loggedAt`-Zeitstempel verwenden; fehlende Zeitstempel nicht schätzen.
- Körperentwicklung: Nur bestehende Gewichtseinträge.
- Ernährung/Gewohnheiten: Nur tatsächlich vorhandene Abhakungen; keine Rekonstruktion aus aktuellem Zustand, keine Kalorien-/Makro-/Qualitätsbewertung.
- Datenschutz: Keine Schmerz-/Krankheitsfelder, Gesundheitsnotizen, medizinischen Phasenfreigaben oder entsprechenden KI-Berichtsabschnitte. Alte bekannte Felder aus Profil, Plänen, Trainingsprotokollen und Anpassungen werden beim Start entfernt.
- Layout: Fitness oben volle Breite; Health und Nutrition nebeneinander am Desktop; Motivation unten volle Breite; auf schmalen Viewports vertikal gestapelt. Säulenfarben müssen in Light und Dark unverändert bleiben.

### Geänderte Dateien

Die vollständige Liste aller Code- und Testdateien mit konkretem Änderungsinhalt und Grund steht im Abschnitt „Fortschritt: Vier Bereiche und Ausschluss von Gesundheitsdaten“ in `docs/CHANGELOG.md`. Die dortige Liste umfasst `js/modules/progress/history.js`, `css/progress.css`, Plan-/Einstellungs-/KI-Schnittstellen, `js/app.js`, `tests/run.mjs` und `tests/e2e.py`; die Dokumentationsdateien `docs/CHANGELOG.md`, `docs/TESTPROTOKOLL.md` und `docs/CODEMAP.md` selbst sind ebenfalls geändert.

### Tatsächliche Testergebnisse

<badge color="success">Bestanden</badge> GitHub Actions „MoveHub Tests“, Lauf **#60**, Run-ID `50917571416`, Code-/Test-Commit `4ede2fd3edec13f4451ed79e34758614efaad162` (zusätzlich bestätigt: Lauf #53, Run-ID `50916047040`).

| Prüfung | Ergebnis |
|---|---|
| Logik-Tests | Bestanden |
| Modulgrenzen | Bestanden |
| Konsistenz inkl. `docs/CODEMAP.md` | Bestanden |
| Escaping | Bestanden |
| Browser-E2E | Bestanden |
| Gesamtergebnis `node tools/check.mjs --e2e` | **Alle Prüfungen bestanden** |

Die Browserprüfung bestätigte die vier Bereichsflächen, exakte Säulenfarben, Desktop-Zweispaltenlayout, mobilen horizontalen Überlauf, unveränderte Farben im Dark Mode, entfernte medizinische Phasenfreigaben, bereinigte Planimporte, vorhandene Gewichtsdaten, die Entfernung alter Profilnotizen sowie die historische Gewohnheitsanzeige. Ein zusätzlicher Migrationstest prüft die Entfernung alter Schmerz-/Krankheitsfelder aus Plan, Protokoll und Anpassungsdaten. Der Read-only-Test vergleicht den gespeicherten Gewohnheitsbestand vor und nach dem Aufruf der Fortschrittsseite; er blieb unverändert.

Nach dem erfolgreichen Lauf wurde nur die Dokumentation um diese Ergebnisse ergänzt; der reine Dokumentations-Folgecommit wurde nicht separat erneut getestet.

### Noch offen

- Sichtprüfung auf einem realen Android-Gerät; diese kann die automatisierte Chromium-Prüfung nicht ersetzen.
- PWA-Update und tatsächliche Darstellung nach Veröffentlichung separat verifizieren.
- Die nach Lauf #60 erfolgte reine Dokumentationsaktualisierung wurde nicht erneut ausgeführt.


## Einstellungen: lokales Feedback und Darstellungsposition (21.12.2026)

### Automatisierte Prüfpunkte
- Position der Darstellungsauswahl direkt vor „Erinnerung speichern“; bestehende Theme-Auswahl bleibt nach Reload erhalten.
- Feedback-Bereich steht als letzter Einstellungsbereich am Seitenende und ist initial eingeklappt.
- Feedback-Eintrag mit Kategorie, Titel und Beschreibung anlegen und nach Seitenneuladen wiederfinden.
- Vorhandenen Eintrag bearbeiten; Titel, Beschreibung und Status aktualisieren.
- Separaten JSON-Export prüfen: gültiges Format, Einträge enthalten, keine Profil-/Plan-/Gewichts- oder sonstigen MoveHub-Daten enthalten.
- Feedback-Eintrag nach normaler Backup-Wiederherstellung weiterhin vorhanden.
- Feedback-Eintrag löschen.
- Vorhandene Browserprüfung auf externe Netzwerkanfragen bleibt aktiv; Feedback darf keine Übertragung auslösen.

### Ergebnis
- Testcode ergänzt in tests/e2e.py.
- Erfolgreicher GitHub-Actions-Lauf [#73](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50920625847), Run-ID 50920625847, getesteter Commit c41034e2247ba365b6672f3d5134e0592c6d4b17.
- Gesamtergebnis: success – „Alle Prüfungen bestanden“.
- Logik-Tests: bestanden.
- Modulgrenzen: bestanden.
- Konsistenz: bestanden.
- Escaping: bestanden.
- Browser-E2E: bestanden; einschließlich aller oben genannten Feedback- und Darstellungsprüfungen sowie bestehender Regressionstests.
- Vorlauf #72 erreichte 90 von 91 Prüfungen. Die verbleibende Prüfung war eine zeitkritische Browserabfrage nach dem asynchronen Öffnen des Bearbeitungsformulars. Der Test wurde um ein explizites Warten auf den Formularwert ergänzt; Lauf #73 bestätigt alle Prüfschritte erfolgreich.
- Android-/PWA-Gerätetest: noch nicht durchgeführt.


## Release 1.2.7 – 22.12.2026

### Funktionspaket Fortschritt / Datenschutz
- GitHub Actions Lauf #60, Run-ID 50917571416, getesteter Code-/Test-Commit 4ede2fd3edec13f4451ed79e34758614efaad162.
- Gesamtergebnis: success. Logiktests, Modulgrenzen, Konsistenz, Escaping und Browser-Tests bestanden.
- Nach dem getesteten Commit erfolgten nur Dokumentationsänderungen am PR; diese wurden nicht separat getestet.

### Funktionspaket Einstellungen / Feedback
- GitHub Actions Lauf #75, Run-ID 50922071059, getesteter Commit e5bbcd278c5a4036e52df453ddf5770d3993d02d.
- Gesamtergebnis: success. Vollständige Prüfsuite einschließlich Browser-E2E bestanden.
- Lauf #74 (Commit 8b2d4a188ea7070fda4d91ec5e001db85dca223a) scheiterte bei der Testsequenz zur Backup-Wiederherstellung: Der Test setzte das versteckte Datei-Input direkt, statt den vorhandenen Button „Sicherung wiederherstellen“ und den Dateiauswahldialog zu verwenden. Die Testsequenz wurde auf den tatsächlichen UI-Ablauf umgestellt; Lauf #75 bestand anschließend vollständig.

### Release-Prüfung
- Versions- und Cacheänderung auf 1.2.7 sowie synchronisierte Asset-Liste sind im Release-PR enthalten.
- Release-PR #7: CI-Lauf #76, Run-ID 50922590686, getesteter Commit 8a83b91545c2eef489ddf761a9056cce60cf4e44: success. Die vollständige Prüfsuite einschließlich Browser-E2E bestanden.
- Android-/PWA-Sichtprüfung nach Veröffentlichung: offen.

## Dokumentationsabgleich zu 1.2.7

Geprüfte Anwendungsbasis `e0c5883`, Arbeitsbranch `agent/docs-entwicklungsregeln`. Keine Änderung an ausführbaren Dateien.

- `PLAYWRIGHT_BROWSERS_PATH=/tmp/movehub-browser node tools/check.mjs --e2e` bestand lokal mit System-Chromium. Logik, Modulgrenzen, Konsistenz, Escaping und Browserabläufe waren erfolgreich. Der Browserpfad war eine lokale Testeinrichtung.
- Manueller Quellcodeabgleich zu IndexedDB, Planbereinigung, Feedbackexport und Wiederherstellung sowie den Auslösern von GitHub Actions. Keine Tests mit echten Nutzerdaten.
- Kein CI-Ergebnis für diesen Dokumentationsstand. Der Branch-Push allein startet den Testworkflow nicht. Android-Gerät, Installation, Offline-Update und produktive Bereitstellung wurden nicht geprüft.

## 1.3-dev01 – Versionswechsel

- Ausgangspunkt war `main` bei `b1267df`. Die produktive Versionsdatei lieferte `1.2.7`.
- `node tools/check.mjs --e2e` bestand lokal mit System-Chromium über PLAYWRIGHT_BROWSERS_PATH. Logik, Modulgrenzen, Konsistenz, Escaping und Browserabläufe einschließlich sichtbarer App-Version waren erfolgreich.
- Übergänge in einer isolierten Git-Testkopie mit dem echten Werkzeug geprüft. Von `1.3-dev01` über `1.3-dev02` und `1.3` nach `1.4-dev01` erfolgreich. Schreiben auf `main` scheiterte erwartungsgemäß ohne Versionsänderung. Keine dieser Folgeversionen wurde auf GitHub angelegt.
- Keine CI-Ausführung für diesen Stand nachgewiesen. Kein Test auf einem Android-Gerät, kein produktiver Update-Test und kein Release-Tag. Freigabe und tatsächliche Abstammung sind weiterhin vor jedem Release zu prüfen.

## 1.3-dev02 – Wochen- und Tagesplanung

Chromium mit synthetischen Daten. Der erste Lauf meldete zwei Fehler. Die Leeransicht nach dem Zurücksetzen bekam die erwartete Beschriftung zurück. Beim Löschen von Feedback wartet der Test nun auf das Entfernen des Eintrags aus dem DOM. Ein zusätzlicher Test bei 360 Pixeln zeigte einen Überlauf der Wochensteuerung. Nach dem Umbruch bestanden der Rückweg aus den Tagesdetails, die gemeinsame Ernährungsabhakung, die Breitenprüfung und die Ablehnung eines ungültigen Kalenderdatums. Android-Gerät und produktives Update sind offen.

Der Wiederholungslauf mit `node tools/check.mjs --e2e` bestand in allen fünf Prüfbereichen einschließlich der Browser-Regressionen. Die abschließenden lokalen Basisprüfungen bestanden ebenfalls.

## 1.3-dev03 – Pläne und Tagesdetails

Die Basisprüfungen für Logik, Modulgrenzen, Konsistenz und Escaping bestanden. Der erste Browserlauf zeigte eine fehlende Indexübergabe beim Rendern der Woche. Nach der Korrektur funktionierten sieben Wochentage ohne horizontalen Überlauf, Tagesfortschritt und Rücknavigation im Chromium bei 360 Pixeln im Hellmodus und 1280 Pixeln im Dunkelmodus. Die Prüfung auf einem echten Android-Gerät bleibt offen.

Der vollständige Browser-Regressionstest wurde auf Wunsch abgebrochen.

## 1.3-dev04 – Import und KI-Prompt

`node tools/check.mjs` bestand in den Bereichen Logik, Modulgrenzen, Konsistenz und Escaping. Geprüft wurden auch Altplan, optionale Erweiterungen, ungültige Referenz und Kalenderdatum, Erhalt der Tageshistorie sowie direkte JSON-Ausgabe und Textempfehlung bei der Überprüfung. Der vollständige Browsertest und die Geräteabnahme bleiben offen.

## 1.3-dev05 – Planinhalte und Aufgaben

`node tools/check.mjs` bestand in allen vier Bereichen. Eine gezielte Chromium-Prüfung mit synthetischem, über die Oberfläche importiertem Plan bestand bei 360 Pixeln im Hellmodus und 1280 Pixeln im Dunkelmodus. Geprüft wurden eingeklappter Plan, Strategie, Ernährungsroutine, Impuls, Fortschrittszählung, Speichern über Neuladen, Tageszusammenfassung, Überprüfungsprompt und horizontale Breite. Projektweite Browserregression und reales Android-Gerät bleiben offen.

## 1.3-dev06 – Planzeitraum und Sicherung

`node tools/check.mjs` bestand in allen vier Bereichen. Mit dem JSON-Schema-Validator wurden herkömmliche Trainingsprotokolle, erledigte Planungsaufgaben und ungültige Einträge geprüft. Chromium bei 360 Pixeln im Hellmodus exportierte einen Plan mit erledigter Aufgabe und stellte ihn über den Dateiauswahldialog in einem frischen Browserkontext wieder her. Der Status war vorhanden und ließ sich zurücknehmen. Vollständige Browserregression und reales Android-Gerät bleiben offen.

## 1.3-dev07 – Doppelte Routinen

`node tools/check.mjs` bestand in allen vier Bereichen. Der gezielte Chromium-Test blockierte eine zusätzliche Ernährungsdokumentation am fälligen Tag und speicherte denselben Plan mit eigenständiger Ernährungsreflexion. Die Logiktests decken auch Wiegetage, erledigte Routinen und Tage ohne passende Routine ab. Projektweite Browserregression und Geräteabnahme bleiben offen.

## 1.3-dev08 – KI-Planungsauftrag 2.4

`node tools/check.mjs` bestand in den Bereichen Logik, Modulgrenzen, Konsistenz und Escaping. Die Prompt-Tests prüfen die drei Planungsebenen, Ersatzaktivitäten, Phasenwechsel und App-Auswahl sowie den bestehenden direkten JSON-Ablauf und die manuelle Planüberprüfung. Die erwartete Prompt-Version im Browsertest wurde angepasst. Die vollständige Browserregression, die Android-Abnahme und ein Live-Test mit einer KI-Antwort wurden nicht durchgeführt.

## 1.3-dev09 – App-Katalog im KI-Bericht

`node tools/check.mjs` bestand in allen vier Bereichen. In Chromium wurden vier synthetische Apps über die Apps-Seite mit Status „Manuell zugeordnet“ gespeichert. Die Berichtsvorschau enthielt alle vier Namen und IDs, obwohl „Verwendete Fitness-Apps“ leer war. Die im Profil eingetragenen Trainingsmittel waren enthalten. Das Abwählen des App-Katalogs entfernte dessen Einträge aus der Vorschau. Die vollständige Browserregression und Geräteabnahme bleiben offen.

## 1.3-dev10 – Audioangebote im KI-Prompt

`node tools/check.mjs` bestand in allen vier Bereichen. Die Prompt-Tests prüfen verifizierten Inhalt mit direktem Link, das Weglassen ohne Mehrwert, die Abgrenzung zu vorhandenen Audioangeboten und die vorhandenen JSON-Felder. Eine Live-Antwort und der vollständige Browserlauf wurden nicht geprüft.

## 1.3-dev11 – Tageskarte und Trainingsplan

`node tools/check.mjs` bestand in allen vier Bereichen. Chromium bei 360 Pixeln im Hellmodus und 1280 Pixeln im Dunkelmodus bestätigte die geschlossene Kurzinfo, Öffnen per Tastatur, Schließen per Klick, erhaltene Phasen, entfernte Wochenblöcke und weiterhin erreichbare Ziele in den Tagesdetails. Die vollständige Browserregression und Android-Abnahme wurden nicht durchgeführt.

## 1.3-dev12 – App-Einstiege in der Tageskarte

`node tools/check.mjs` bestand in allen vier Bereichen. Chromium bei 360 Pixeln im Hellmodus und 1280 Pixeln im Dunkelmodus bestätigte verborgene Links im geschlossenen Zustand, FDDB und Spotify nach dem Öffnen, keinen Link ohne App und unveränderten Fortschritt nach einem Klick. Der neue Tab wurde mit einer synthetischen Antwort geprüft. Das Öffnen einer installierten Android-App wurde nicht getestet.

## 1.3-dev13 – Reihenfolge der Tagesdetails

`node tools/check.mjs` bestand in allen vier Bereichen. Die gezielte Chromium-Prüfung bestätigte bei 360 Pixeln im Hellmodus und 1280 Pixeln im Dunkelmodus, dass heute Training vor Ernährungsroutine und Motivationsaufgabe steht. Am ausgewählten Folgetag stand das Training ebenfalls vor den Routinen. Die vollständige Browserregression bleibt offen.
