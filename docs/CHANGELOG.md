# 1.4 – Spontane Aktivitäten, Gewichtsnachträge und Planüberprüfung

Übernimmt die Entwicklungsstände `movehub/v1.4-dev01` bis `movehub/v1.4-dev05`. Ausgangspunkt ist Version 1.3.

- **Planung und Bestandsschutz.** Wiederverwendete Pläne behalten die Abstände ihrer Termine. Revisionen und manuelle Änderungen schützen vergangene oder protokollierte Einheiten. Die Rückmeldung für eine Einheit steht ab dem vorgesehenen Tag zur Verfügung.
- **KI-Planung.** Prompt 2.6 konkretisiert Gesamtstrategie, Phasen, die vier Bereiche und spontane Ersatzaktivitäten. Die manuelle Überprüfung liefert zunächst eine Empfehlung. Eine ausdrücklich beauftragte Revision kann weiterhin importiert werden. Vorschau und Bericht respektieren die gewählten Datenquellen. Zusammenfassung und Einzelprotokoll unterscheiden Zusatzaktivität und Ersatz.
- **Tagesdetails und Wochenübersicht.** Konkrete Motivationsangebote können über geprüfte HTTPS-Ziele direkt geöffnet werden. Schmale Wochenansichten bieten 48 px breite Touchflächen. Gewichtsnachträge für vergangene eingestellte Wiegetage speichern den Wert am ausgewählten Datum.
- **Spontane Aktivitäten und Fortschritt.** Die Aktion ersetzt die tägliche Tennisabfrage und verwendet die konfigurierten Sportarten. Zusätzliche Aktivitäten erscheinen im Verlauf. Ersatz zählt einmal zur Planerfüllung. Geplante Meilensteine sind von belegten Erfolgen unterscheidbar.
- **Abschluss und Sicherung.** Nach ausdrücklichem Planabschluss braucht jeder Aktivitätsnachtrag oder jede Rücknahme eine bewusste Bestätigung. Neue Sicherungen bewahren den Abschlusszeitpunkt, vorhandene Tennis-Einträge und den dokumentierten Ersatz. Ältere Sicherungen bleiben lesbar.

### Dateien gegenüber Version 1.3

| Datei | Änderung und Grund |
|---|---|
| `README.md` | Version 1.4 und ihre wichtigsten Bedienwege im Projekteinstieg nennen. |
| `css/plans.css` | Wochenraster, Umbruch langer Namen und Aktivitätenformular an schmale Ansichten anpassen. |
| `docs/BACKLOG.md` | Übernommene Verbesserungen und offene Geräte- und ChatGPT-Abnahme trennen. |
| `docs/BEDIENUNG.md` | Ablauf für Planüberprüfung, Direktangebote, Meilensteine, Nachträge und Aktivitätskorrekturen erklären. |
| `docs/BEREITSTELLUNG.md` | Versionsbeispiele für Release und nächste Entwicklung nachführen. |
| `docs/CHANGELOG.md` | Zusammengefassten Releaseumfang, Dateiliste und die ausführlichen Entwicklungsstände erhalten. |
| `docs/CODEMAP.md` | Generierte Übersicht der geänderten Module, Exporte und Verdrahtung abgleichen. |
| `docs/JSON-FORMAT.md` | Ausgabe je KI-Auftrag, Import- und Sicherungskompatibilität sowie Aktivitäts- und Linkfelder beschreiben. |
| `docs/TESTPROTOKOLL.md` | Prüfungen der Entwicklungsstände und der Veröffentlichung festhalten. |
| `js/app.js` | Das einzelne Profilfeld für weitere Sportarten an das Planmodul übergeben. |
| `js/core/data/backup.js` | Abschlusszeitpunkt bewahren und optionale Ersetzungen in der Sicherung prüfen. |
| `js/core/version.js` | App-Version auf 1.4 setzen. |
| `js/home/home.js` | Spontane Aktivitäten und Ersatz anzeigen und zur gemeinsamen Erfassung führen. |
| `js/modules/ai/chatgpt.js` | Vorschau für Auftrag und Datenauswahl absichern und die Ausgabe erklären. |
| `js/modules/ai/domain/report.js` | Prompt 2.6, bewusst gewählten Kontext, getrennten Rückblick und Aktivitätsauswertung erzeugen. |
| `js/modules/plans/domain/calendar.js` | Historie, Termine und protokollierte Bezüge bei Kopie und Revision schützen. |
| `js/modules/plans/domain/validate.js` | Eindeutige HTTPS-Inhaltslinks für die Anzeige prüfen. |
| `js/modules/plans/training.js` | Kopie, Revisionsschutz, Tagesaktionen, Inhaltseinstiege, Zusatzaktivität und Ersatz integrieren. |
| `js/modules/progress/domain/facts.js` | Aktivitätsminuten und Planerfüllung getrennt auswerten. |
| `js/modules/progress/history.js` | Nachträgliche Gewichtseingabe, Aktivitätsverlauf und Meilensteine ergänzen. |
| `js/modules/settings/habits.js` | Fehlende Messwerte an vergangenen Wiegetagen als nachtragbar anzeigen. |
| `js/modules/settings/index.js` | Das Feld für weitere Sportarten öffentlich bereitstellen. |
| `js/modules/settings/settings.js` | Nur das benötigte Feld aus dem Profil lesen. |
| `schema/movehub-backup.schema.json` | Optionale Abschluss- und Ersatzangaben sowie die Planstatus dokumentieren. |
| `sw.js` | Cache auf 1.4 setzen und Assetliste prüfen. |
| `tests/e2e.py` | Neue und betroffene bestehende Bedienwege im Browser absichern. |
| `tests/run.mjs` | Termine, Historie, Prompt, Links, Sicherungen und Aktivitätsminuten prüfen. |

Durchgeführte Prüfungen und offene Geräteabnahme stehen im [Testprotokoll](TESTPROTOKOLL.md).

# 1.4-dev05 – Spontane Aktivitäten und Korrekturen nach Planabschluss

Grundlage ist `movehub/v1.4-dev04` bei `954d90d`.

- „Spontane Aktivität eintragen“ ersetzt die optionale tägliche Tennisabfrage. Tennis, Radfahren, konfigurierte Sportarten und Freitext sind auswählbar. Gespeicherte Namen bleiben bei Änderungen der Einstellungen erhalten.
- Aktive Pläne erlauben Nachträge an vergangenen Plantagen. Zusatzaktivitäten erscheinen im Verlauf und in den dokumentierten Trainingsminuten. Ein bestätigter Ersatz zählt einmal zur Planerfüllung und verwendet die Referenz der ausgewählten Einheit desselben Tages.
- Ein ausdrücklich abgeschlossener Plan hat einen eigenen Einstieg für einzeln bestätigte Aktivitätskorrekturen. Revisionen können als neuer Plan hinzugefügt werden. Bestehende Tennis-Einträge bleiben erhalten.

| Datei | Änderung und Grund |
|---|---|
| `README.md` | Entwicklungsstand und neuen Bedienweg nennen. |
| `css/plans.css` | Aktivitätenformular und Umbruch längerer Sportnamen in der Tagesansicht absichern. |
| `docs/BACKLOG.md` | Die Qualitätsrunde und den vereinbarten Umfang nachführen. |
| `docs/BEDIENUNG.md` | Auswahl, Nachtrag, Ersatz, Aktivitätsverlauf und Korrektur erklären. |
| `docs/CHANGELOG.md` | Basis, Dateiliste, Funktionsumfang und Tests dokumentieren. |
| `docs/CODEMAP.md` | Die generierte Übersicht der Modul-Exporte und Verdrahtung aktualisieren. |
| `docs/JSON-FORMAT.md` | Zusatzaktivität, Ersatzfeld und Abschlusszeitpunkt in der Sicherung erklären. |
| `docs/TESTPROTOKOLL.md` | Prüfungen, Korrekturen und verbleibende Abnahme festhalten. |
| `js/app.js` | Das einzelne Profilfeld der Sportarten an das Planmodul übergeben. |
| `js/core/data/backup.js` | Ersatzfeld prüfen und den bestehenden Abschlusszeitpunkt exportieren und wiederherstellen. |
| `js/core/version.js` | Sichtbaren Entwicklungsstand auf 1.4-dev05 setzen. |
| `js/home/home.js` | Die Startseite an die gemeinsame Tagesansicht anbinden und Zusatzaktivitäten anzeigen. |
| `js/modules/ai/domain/report.js` | Aktivitäten und Ersatz getrennt zusammenfassen und Sportnamen bei gewähltem Einzelprotokoll zeigen. |
| `js/modules/plans/training.js` | Aktivitäten erfassen, Ersetzungen an die konkrete Einheit binden, abgeschlossene Pläne schützen und Aktivitäten bewusst korrigieren. |
| `js/modules/progress/domain/facts.js` | Dokumentierte Minuten und zusätzliche Aktivitäten getrennt von plangebundenen Aussagen auswerten. |
| `js/modules/progress/history.js` | Zusatz und Ersatz im Verlauf sowie die dokumentierte Dauer in den Minutenwerten zeigen. |
| `js/modules/settings/index.js` | Den Zugriff auf „Weitere Sportarten“ über den vorhandenen Moduleinstieg anbieten. |
| `js/modules/settings/settings.js` | Ausschließlich das Feld „Weitere Sportarten“ bereitstellen. |
| `schema/movehub-backup.schema.json` | Freigegebene optionale Protokollangaben, Abschlusszeitpunkt und tatsächliche Planstatus beschreiben. |
| `sw.js` | Cache-Version an den Entwicklungsstand binden. |
| `tests/e2e.py` | Normalen Einstieg, Nachtrag, Zählung, Korrektur und Abschlussschutz im Browser prüfen. |
| `tests/run.mjs` | Minuten ohne Schätzung, Sicherungsvalidierung und KI-Zusammenfassung prüfen. |

Der vorhandene Datenspeicher braucht keine Migration. Prüfergebnisse stehen im [Testprotokoll](TESTPROTOKOLL.md).

# 1.4-dev04 – Gewicht an vergangenen Wiegetagen nachtragen

Basis ist `movehub/v1.4-dev03` bei `5f79387`.

Ein vergangener Wiegetag ohne Messwert bietet in den Tagesdetails „Gewicht nachtragen“. Nach dem Speichern zählt die Aufgabe am ausgewählten Tag als erledigt. Maßgeblich sind die aktuell konfigurierten Wiegetage. Beim Nachtrag bleibt die Uhrzeit leer.

Der heutige Eintrag, vorhandene Messwerte, die Aufgabenerstellung aus Einstellungen, KI-Aufgaben und Sicherungsformate behalten ihre bestehende Logik. Zukünftige Gewichtseingaben werden abgewiesen. Es gibt keine Datenmigration.

| Datei | Änderung und Grund |
|---|---|
| `README.md` | Aktuellen Entwicklungsstand und Gewichtsnachträge nennen. |
| `docs/BACKLOG.md` | Den umgesetzten Nachtrag in der Qualitätsrunde dokumentieren. |
| `docs/BEDIENUNG.md` | Weg zum Nachtrag, Datumszuordnung und Geltung des aktuellen Wiegeplans erklären. |
| `docs/CHANGELOG.md` | Basis, Dateiliste, Funktionsumfang und Tests festhalten. |
| `docs/TESTPROTOKOLL.md` | Gezielte Abnahme und offene Prüfungen dokumentieren. |
| `js/core/version.js` | Sichtbaren Entwicklungsstand auf 1.4-dev04 setzen. |
| `js/modules/progress/history.js` | Das vorhandene Formular optional an einen Kalendertag binden, das Datum beim Speichern prüfen und Nachträge ohne Uhrzeit speichern. |
| `js/modules/settings/habits.js` | Offene vergangene Wiegetage aus den Einstellungen als Tagesaufgabe zeigen und die vorhandene Eingabe anbieten. |
| `sw.js` | Den Cache an die Entwicklungsversion binden. |
| `tests/e2e.py` | Den Nachtrag über die Wochenplanung, den Tagesstatus, die Datumssperren und die heutige Erfassung im Browser prüfen. |

Prüfungen stehen im [Testprotokoll](TESTPROTOKOLL.md).

# 1.4-dev03 – Motivationsangebote, Meilensteine und mobile Wochenübersicht

Der Branch `movehub/v1.4-dev03` baut auf `movehub/v1.4-dev02` bei `996dc51` auf.

- In den Tagesdetails führt eine zusätzliche Aktion direkt zum konkreten Inhalt einer Begleitung oder Motivationsaufgabe. Voraussetzung ist ein eindeutiger HTTPS-Link zum Start-Host der zugeordneten App. Der normale App-Zugang bleibt erhalten. MoveHub ruft Inhalte ausschließlich auf Wunsch auf und prüft ihre Verfügbarkeit nicht online.
- „Fortschritt“ zeigt unter „Motivation“ die geplanten Meilensteine des aktiven Plans bereits vor der ersten erledigten Einheit. „Erreicht“ kennzeichnet die bisherigen belegten Trainingserfolge. Für freie Kriterien bleibt die Beurteilung beim Nutzer.
- Ab 336 px Breite stehen alle sieben Wochentage in einer Zeile. Darunter verteilen sie sich auf vier und drei Felder, damit jede Touchfläche mindestens 48 px breit bleibt.

| Datei | Änderung und Grund |
|---|---|
| `README.md` | Den sichtbaren Entwicklungsstand und die drei Änderungen der Bedienung für den Projekteinstieg zusammenfassen. |
| `css/plans.css` | Die sieben Tagesknöpfe auf schmalen Bildschirmen über den seitlichen Innenabstand hinaus zentrieren, unter 336 px umbrechen und lange Linktexte umbrechen lassen. |
| `docs/BACKLOG.md` | Die umgesetzten Oberflächen und die offenen Browser-, Geräte- und ChatGPT-Prüfungen trennen. |
| `docs/BEDIENUNG.md` | Erklären, wie man einen konkreten Inhalt öffnet und wo die Planvorgaben vor dem ersten Training sichtbar sind. Den Umbruch sehr schmaler Wochenansichten beschreiben. |
| `docs/CHANGELOG.md` | Basis, Nutzen, Dateiliste, Prüfungen und Grenzen für diesen Entwicklungsstand festhalten. |
| `docs/CODEMAP.md` | Den internen Export `motivationLink` im generierten Modulverzeichnis nachführen. |
| `docs/JSON-FORMAT.md` | Dokumentieren, unter welchen Bedingungen vorhandene Angebotsfelder eine Direktaktion erhalten, damit die bisherige Importkompatibilität klar bleibt. |
| `docs/TESTPROTOKOLL.md` | Durchgeführte Prüfungen, technische Grenzen der Simulation und ausstehende Abnahme festhalten. |
| `js/core/version.js` | Die in der App sichtbare Entwicklungsversion auf 1.4-dev03 setzen. |
| `js/modules/plans/domain/validate.js` | Eine reine Prüfung für eindeutige HTTPS-Inhaltslinks zum hinterlegten App-Host ergänzen. Unklare Ziele bleiben Text. |
| `js/modules/plans/training.js` | In den Tagesdetails passende Inhalte bei Begleitungen und eigenständigen Motivationsaufgaben als separate Aktion neben dem bisherigen App-Zugang anbieten. |
| `js/modules/progress/history.js` | Die Meilensteine des aktiven Plans mit Kriterium und optionalem Phasennamen in die bestehende Ansicht integrieren. Belegte Trainingserfolge eindeutig beschriften. |
| `sw.js` | Den Offline-Cache passend zur App-Version wechseln. Die Assetliste bleibt unverändert. |
| `tests/e2e.py` | Den vorhandenen isolierten Browserablauf um Prüfungen für Kopfzeilenlogos, Zielgrößen, beide Linkarten und Meilensteine vor und nach einer Einheit erweitern. |
| `tests/run.mjs` | Einen gültigen Direktlink und Gegenbeispiele für fehlende App-Startadresse, fremde Hosts, unsichere, mehrdeutige und generische Ziele absichern. |

Unverändert bleiben der KI-Prompt 2.6, die Modulgrenzen, App-Verwaltung, Navigation, Status- und Fortschrittsberechnung, Speicherung, Plan- und Sicherungsformate sowie Markenassets. Keine Migration und keine Veröffentlichung.

Im virtuellen V8-Testlauf bestanden 145 Logikprüfungen und 14 Konsistenzprüfungen. Die Modulgrenzen und 461 kontrollierte HTML-Einsetzstellen waren unauffällig. Die simulierten Abläufe für Pläne, Fortschritt, Sicherungen und KI-Vorschau bestanden. Rasterbreiten wurden rechnerisch und die Symbolverweise sowie PNG-Größen statisch geprüft.

Der Cloud-Rechner startete nicht. Node- und Browserabnahme, reale Geräteprüfung und Live-Verfügbarkeit externer Angebote sind offen. Keine CI auf diesem Branch ausgelöst. Einzelheiten und Grenzen stehen im [Testprotokoll](TESTPROTOKOLL.md).

# 1.4-dev02 – KI-Planungsauftrag 2.6

Der Branch `movehub/v1.4-dev02` baut auf `movehub/v1.4-dev01` bei `fdd0c0f` auf.

- Eine Überprüfung empfiehlt zunächst die Fortsetzung oder einen gezielten Wiedereinstieg. Eine vollständige Revision setzt Änderungsbedarf und einen ausdrücklichen Auftrag voraus. Die Fortschrittsbewertung bleibt eine Textantwort.
- Neue Pläne sollen Gesamtstrategie, Phasenziele und Ernährung sowie je Workout eine eigenständig verständliche Beschreibung, ein Ziel und eine Anleitung enthalten. Die Regeln berücksichtigen auch spontane Aktivitäten mit abweichender Belastung.
- Die Planung prüft vorhandene Apps, selbstgeführte Maßnahmen, verifizierbare Zusatzvorteile und konkrete Audioangebote. Ohne belegten Mehrwert und direkten Link entfällt der Audiovorschlag.
- Die Schlussprüfung umfasst Plausibilität, doppelte Aufgaben, technische Grenzen und bestehende Historie. Änderungen sollen auch die laufende Woche und mehrfach genutzte Trainingsvorlagen schützen.

| Datei | Änderung und Grund |
|---|---|
| `README.md` | Entwicklungsstand und Verhalten bei Planprüfungen im Einstieg erklären. |
| `docs/BACKLOG.md` | Prompt-Stand, offene Live-Abnahme und verbleibende UX-Arbeit trennen. |
| `docs/BEDIENUNG.md` | Den manuellen Weg für eine Textempfehlung und die Übernahme eines beauftragten Plans erklären. |
| `docs/CHANGELOG.md` | Diesen Entwicklungsstand mit Basis, Dateiliste, Zweck, Prüfungen und Grenzen dokumentieren. |
| `docs/JSON-FORMAT.md` | Die bisherige pauschale JSON-Anweisung korrigieren. Ausgabe je Modus, persönliche Planangaben und Kompatibilität zum bestehenden Import beschreiben. |
| `docs/TESTPROTOKOLL.md` | Durchgeführte Prüfungen, korrigierte Testerwartungen und offene Abnahmen festhalten. |
| `js/core/version.js` | Die in MoveHub angezeigte Entwicklungsversion auf 1.4-dev02 setzen. |
| `js/modules/ai/chatgpt.js` | Den Hinweis unter der Vorschau an Textempfehlungen und ausdrückliche Änderungen anpassen. |
| `js/modules/ai/domain/report.js` | Standardregeln 2.6 in 14 Abschnitten, verbindliche Inhalte für neue Pläne, Historienregeln, Feldgrenzen und auftragsabhängige Ausgabe im vorhandenen Generator umsetzen. |
| `sw.js` | Den Offline-Cache an 1.4-dev02 binden, damit die neue Promptfassung nach dem Update verfügbar ist. |
| `tests/e2e.py` | Versionserwartung und Abgrenzung von Prüfung und Neuerstellung im Browserfall aktualisieren. |
| `tests/run.mjs` | Die widersprüchliche JSON-Erwartung ersetzen und fachliche Vorgaben, Auftragsarten sowie einen Plan mit Revision und Historie testen. |

Die bestehende manuelle Übergabe, die Auswahl der Datenquellen und die Importlogik bleiben erhalten. Keine neue Schnittstelle, kein geändertes Schema und keine Migration. Die Regeln für neue Pläne ändern die Annahme älterer Pläne nicht.

141 Logikprüfungen sowie die Prüfungen von Modulgrenzen, Konsistenz und HTML-Ausgabe bestanden im V8-Testlauf. Ein synthetischer Plan wurde mit simuliertem Speicher geprüft. Der Node- und Browserlauf sowie eine echte externe Antwort sind offen. Einzelheiten im [Testprotokoll](TESTPROTOKOLL.md).

# 1.4-dev01 – Planhistorie, Sicherungen und KI-Datenschutz

Basis ist `main` bei `fe39f61` (Release 1.3). Branch `movehub/v1.4-dev01`.

- Wiederverwendete Pläne behalten die zeitlichen Abstände datierter Aufgaben und Impulse. Falls der letzte Termin außerhalb der verkürzten Startwoche und der verbleibenden Wochen läge, bietet MoveHub nach Rückfrage einen Start am kommenden Montag an.
- Revisionsimport und manuelle Bearbeitung schützen auch die persönlichen Angaben zu vergangenen und protokollierten Einheiten.
- Für zukünftige Einheiten bleibt Verschieben verfügbar. Vorzeitige Rückmeldungen sind gesperrt. Vorhandene Zukunftseinträge bleiben gespeichert und zählen erst ab ihrem Datum.
- Der manuell kopierte KI-Bericht respektiert die Auswahl. Eine Prüfung oder Anpassung ohne ausgewählten Plan lässt sich nicht kopieren. Die Vorschau unterscheidet Anzahl und Einzelheiten erledigter Planungsaufgaben.

| Datei | Änderung und Grund |
|---|---|
| `README.md` | Aktuellen Entwicklungsstand und veröffentlichte Basis unterscheiden. |
| `docs/BACKLOG.md` | Abnahmelücken, Grenzen einer Altdatenreparatur und Folgestände festhalten. |
| `docs/BEDIENUNG.md` | Startwahl bei Kopien, Rückmeldungen, geschützte Historie und Auswahl beim Kopieren erklären. |
| `docs/CHANGELOG.md` | Änderungen, Gründe und Grenzen dieses Entwicklungsstands dateibezogen nachweisen. |
| `docs/CODEMAP.md` | Generierte Exportliste für die Datumsverschiebung nachführen. |
| `docs/JSON-FORMAT.md` | Revisionsprüfung, Terminabstände und Datenauswahl im Bericht beschreiben. |
| `docs/TESTPROTOKOLL.md` | Durchgeführte Prüfungen und offene Browserabnahme getrennt belegen. |
| `js/core/version.js` | Sichtbare Entwicklungsversion mit der Branchfolge synchronisieren. |
| `js/modules/ai/chatgpt.js` | Während der Aktualisierung und bei fehlender Planfreigabe die Zwischenablage schützen. Veraltete Vorschauen verwerfen und auf Freitexte hinweisen. |
| `js/modules/ai/domain/report.js` | Nur bekannte, gewählte Felder übernehmen. Erledigungen getrennt zählen, Einzelheiten nur auf Wunsch zeigen und den Rückblick zeitlich begrenzen. |
| `js/modules/plans/domain/calendar.js` | Termine relativ zum neuen Start verschieben. Persönliche Hinweise, protokollierte Stufen, Impulse und verschobene Referenzen in der Historienprüfung berücksichtigen. |
| `js/modules/plans/training.js` | Kopien vor dem Speichern validieren, Bearbeitungen auf Historienkonflikte prüfen und künftige Rückmeldungen bei Anzeige, Schreiben und Auswertung ausschließen. Verschieben bleibt möglich. |
| `sw.js` | Den Offline-Cache an die Entwicklungsversion binden. |
| `tests/e2e.py` | Browserfall mit echtem Dateiimport der Sicherung, Rückmeldesperre, Planbearbeitung und Berichtsauswahl ergänzen. |
| `tests/run.mjs` | Zwölf zusätzliche Logikfälle für Termine, Rückblick, Revisionen, Datenschutz und Sicherungen ergänzen. |

Die Logiktests und isolierten Funktionsprüfungen sind bestanden. Die abschließenden Prüfungen liefen mit einer V8-Testumgebung und simulierten Schnittstellen. Browserabnahme und regulärer Projektlauf stehen noch aus. Details im [Testprotokoll](TESTPROTOKOLL.md).

Unverändert bleiben der fachliche Prompt 2.5, Plan- und Sicherungsformate, Navigation, Logos und Speicherstruktur. Keine automatische Reparatur fehlerhafter Altbestände. Die bestehende Schnittstelle für Trainingsprotokolle liefert dem Fortschrittsmodul nur Einträge bis einschließlich heute.

# 1.3 – Intelligente Plansteuerung und MoveHub Brand Kit

Enthält die aufeinander aufbauenden Entwicklungsstände 1.3-dev01 bis 1.3-dev13 und die Branding-Integration aus `25e41dc`. Die Entwicklungsprotokolle darunter bleiben Teil der Historie.

- **Planung und Tagesdetails.** Kompakter aktiver Plan, sieben Wochentage mit Trainingsstatus und Bereichspunkten, ausgewählter Tag mit Fortschritt, standardmäßig eingeklappten Aufgabeninfos und direkten App-Links. Gemeinsame Tagesdetails in derselben Bereichsreihenfolge, mit visueller Gruppierung eindeutig zusammengehöriger Trainingsaufgaben. Sportliche Ruhetage können andere Aufgaben enthalten. Die Gesamtansicht zeigt die Phasen ohne zusätzliche Planwoche-Blöcke.
- **Intelligente Plansteuerung.** Gesamtziel, Strategie, Phasen, Aufgabenbeschreibung, Ziel, Durchführung und geplante Meilensteinkriterien im bestehenden Plan. Optionale Begleitungen und Impulse haben keinen eigenen Status. Nachweisbare Trainingsmeilensteine erscheinen in der bestehenden Fortschrittsansicht.
- **ChatGPT.** Manueller Ablauf für neuen Plan und bewusst gestartete Planüberprüfung. Prompt 2.5 berücksichtigt flexible Ersatzaktivitäten, Planungsebenen, Phasenkriterien und Maßnahmen ohne App. Konkrete Audioangebote nur mit verifiziertem Titel und direktem Link. App-Katalog aller vier Bereiche aus der Apps-Seite einschließlich Kennungen, Profil und Trainingsmittel aus den Einstellungen.
- **Import und Historie.** Optionale, rückwärtskompatible Planfelder, Prüfung doppelter Standardroutinen und des Aufgabenzeitraums. Revisionen erhalten bisherige Historie. Sichere Wiederherstellung im vorhandenen Sicherungsformat. Lokale IndexedDB und bestehende manuelle Datenübertragung bleiben erhalten.
- **Marke und PWA.** Originale Light-/Dark-Symbole im Startseiten-Header, helle Installationsicons für beide Themes und Simple-Standard-Favicons. Offline-Cache und App-Version tragen 1.3.
- **Entwicklung.** Zweistellige Release-Versionen, fortlaufende Entwicklungsbranches und gezielte Prüfungen im Entwicklungsmodus. Vollständige Prüfsuite vor dem Release.

## Vollständiger Dateidiff seit 1.2.7

| Datei | Änderung und Grund |
|---|---|
| `AGENTS.md` | Verbindliche Agentenregeln, fokussierter Entwicklungsmodus und zweistellige Releases. |
| `README.md` | Release-Stand und Funktionsübersicht aktualisiert. |
| `css/home.css` | Themeabhängiges Markensymbol im bestehenden Header. |
| `css/plans.css` | Kompakte Kalender- und Tageskarten, Bereichsakzente und Aufklappdarstellung. |
| `docs/ARCHITEKTUR.md` | Tagesdatenfluss, Aufgabenstatus, KI-Kontext und Datenmodell auf 1.3 abgeglichen. |
| `docs/BACKLOG.md` | Umsetzungsstand, Profilfeld und offene Android-Abnahme dokumentiert. |
| `docs/BEDIENUNG.md` | Wochenplanung, geteilte Tagesansicht, App-Links und manuelle KI-Überprüfung beschrieben. |
| `docs/BEREITSTELLUNG.md` | Release-, Tag-, Pages- und Aktualisierungsablauf dokumentiert. |
| `docs/CHANGELOG.md` | Release-Übersicht, vollständiger Dateidiff und Entwicklungsprotokolle. |
| `docs/CODEMAP.md` | Generierte Übersicht mit tatsächlichen Abhängigkeiten aktualisiert. |
| `docs/DESIGN-STARTSEITE.md` | Nutzung des Brand Kits im bestehenden Markenheader beschrieben. |
| `docs/ENTSCHEIDUNGEN.md` | Branch- und Versionskonvention festgehalten. |
| `docs/JSON-FORMAT.md` | Persönliche Planung, Importgrenzen und Rückwärtskompatibilität beschrieben. |
| `docs/TESTPROTOKOLL.md` | Release-Prüfungen und offene Geräteabnahme dokumentiert. |
| `docs/UEBERGABEPROMPT.md` | Kompakte Auftragsvorlage mit Verweis auf AGENTS.md. |
| `docs/ZUSAMMENARBEIT.md` | Entwicklungsbranchfolge und Freigabeablauf dokumentiert. |
| `docs/branding/app-icons/movehub-app-dark-any-192.png` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/app-icons/movehub-app-dark-any-512.png` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/app-icons/movehub-app-dark-maskable-192.png` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/app-icons/movehub-app-dark-maskable-512.png` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/app-icons/movehub-apple-touch-dark-180.png` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/lockups/movehub-dark-horizontal-full.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/lockups/movehub-dark-horizontal-slogan.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/lockups/movehub-dark-horizontal-wordmark.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/lockups/movehub-dark-stacked-full.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/lockups/movehub-light-horizontal-full.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/lockups/movehub-light-horizontal-slogan.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/lockups/movehub-light-horizontal-wordmark.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/lockups/movehub-light-stacked-full.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/logos/movehub-simple-multicolor.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `docs/branding/logos/movehub-simple-standard.svg` | Alternative Originalvariante aus Brand Kit 1.0 für die Markendokumentation aufgenommen. |
| `icons/favicon-32.png` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/favicon.ico` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/icon-192.png` | Alticon durch das entsprechende Original aus Brand Kit 1.0 ersetzt. |
| `icons/icon-512.png` | Alticon durch das entsprechende Original aus Brand Kit 1.0 ersetzt. |
| `icons/icon.svg` | Alticon durch das entsprechende Original aus Brand Kit 1.0 ersetzt. |
| `icons/movehub-app-light-any-192.png` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/movehub-app-light-any-512.png` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/movehub-app-light-maskable-192.png` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/movehub-app-light-maskable-512.png` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/movehub-apple-touch-light-180.png` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/movehub-dark.svg` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/movehub-favicon.svg` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `icons/movehub-light.svg` | Unverändertes Original aus Brand Kit 1.0 als lokal verfügbares Produktionsasset eingebunden. |
| `index.html` | Neue Favicons und helles Apple Touch Icon referenziert. |
| `js/app.js` | Fällige Gewohnheiten über die vorhandene Settings-Schnittstelle an Pläne übergeben. |
| `js/core/version.js` | Sichtbare App-Version 1.3 gesetzt. |
| `js/home/home.js` | Gemeinsame datumsbezogene Tagesdetails, Trainingsgruppierung, Bereichsreihenfolge und Markensymbol. |
| `js/modules/ai/chatgpt.js` | Manuelle Planüberprüfung und App-Katalog im bestehenden Berichtsvorgang. |
| `js/modules/ai/domain/report.js` | Prompt 2.5 mit bereichsübergreifender Planung, Phasenregeln, App-Kennungen und verifizierbaren Audioangeboten. |
| `js/modules/plans/domain/calendar.js` | Planwoche, datierte Aufgaben und Bereichsreihenfolge für gemeinsame Planung. |
| `js/modules/plans/domain/validate.js` | Persönliche Planung, Verweise, Datumsgrenzen und Doppelerfassung von Standardroutinen validiert. |
| `js/modules/plans/training.js` | Aktiver Plan, Wochenübersicht, Aufgabenstatus, App-Einstiege und Import/Revision erweitert. |
| `js/modules/settings/habits.js` | Historische Gewohnheiten und Hinweise zur Ernährungsstrategie dargestellt. |
| `js/modules/settings/settings.js` | Persönliche Aufgabenstatus aus der Anzahl der Trainingsprotokolle herausgenommen. |
| `manifest.webmanifest` | Helle any- und maskable-Icons in 192 und 512 Pixeln deklariert. |
| `schema/movehub-backup.schema.json` | Aufgabenstatus im vorhandenen Sicherungsformat berücksichtigt. |
| `schema/movehub-plan.schema.json` | Optionale persönliche Planung und Importgrenzen beschrieben. |
| `sw.js` | Offline-Assetliste aktualisiert, Cache-Kennung auf movehub-1.3 gesetzt. |
| `tests/consistency.mjs` | Versions-, Branch- und Changelog-Prüfungen ergänzt. |
| `tests/e2e.py` | Browserabläufe für Wochenplanung, Tagesdetails und KI ergänzt. Die Rückkehrprüfung wartet auf das tatsächlich ausgewählte Datum. |
| `tests/run.mjs` | Domänentests für Planformat, Kalender, Prompt und Routinen ergänzt. |
| `tools/release.mjs` | Versionsfolge und gemeinsame Aktualisierung von App und Cache abgesichert. |

Release-Prüfungen und Geräteabnahme siehe [Testprotokoll](TESTPROTOKOLL.md).

---

# 1.3-dev13 – Brand Kit 1.0

Integration auf `feature/branding` auf Basis des abgeschlossenen Stands `848cf62`. Der bestehende Markenheader verwendet das zum Theme passende Standardsymbol. Die PWA verwendet den hellen Icon-Satz, Favicons verwenden Simple Standard. Nicht eingebundene Varianten verbleiben im Brand Kit. Navigation, Layoutstruktur, Funktionen, Design-Tokens, Drittanbieter-Logos und Datenspeicherung werden durch die Integration nicht geändert. Die App-Version bleibt auf ausdrücklichen Auftrag bei 1.3-dev13.

| Datei | Änderung und Grund |
|---|---|
| `css/home.css` | Bindet Standard Light und Standard Dark über die vorhandene Theme-Auswahl ein. |
| `docs/CHANGELOG.md` | Dokumentiert die Branding-Integration und den vollständigen Dateidiff. |
| `docs/TESTPROTOKOLL.md` | Protokolliert die gezielten Prüfungen und offenen Geräteprüfungen. |
| `docs/branding/app-icons/movehub-app-light-any-192.png` | Verschoben nach `icons/movehub-app-light-any-192.png`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/app-icons/movehub-app-light-any-512.png` | Verschoben nach `icons/movehub-app-light-any-512.png`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/app-icons/movehub-app-light-maskable-192.png` | Verschoben nach `icons/movehub-app-light-maskable-192.png`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/app-icons/movehub-app-light-maskable-512.png` | Verschoben nach `icons/movehub-app-light-maskable-512.png`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/app-icons/movehub-apple-touch-light-180.png` | Verschoben nach `icons/movehub-apple-touch-light-180.png`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/favicons/favicon-32.png` | Verschoben nach `icons/favicon-32.png`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/favicons/favicon.ico` | Verschoben nach `icons/favicon.ico`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/favicons/movehub-favicon.svg` | Verschoben nach `icons/movehub-favicon.svg`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/logos/movehub-dark.svg` | Verschoben nach `icons/movehub-dark.svg`, damit die Laufzeitdatei nur einmal vorliegt. |
| `docs/branding/logos/movehub-light.svg` | Verschoben nach `icons/movehub-light.svg`, damit die Laufzeitdatei nur einmal vorliegt. |
| `icons/favicon-32.png` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/favicon.ico` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/icon-192.png` | Entfernt das durch Brand Kit 1.0 ersetzte Alticon. |
| `icons/icon-512.png` | Entfernt das durch Brand Kit 1.0 ersetzte Alticon. |
| `icons/icon.svg` | Entfernt das durch Brand Kit 1.0 ersetzte Alticon. |
| `icons/movehub-app-light-any-192.png` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/movehub-app-light-any-512.png` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/movehub-app-light-maskable-192.png` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/movehub-app-light-maskable-512.png` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/movehub-apple-touch-light-180.png` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/movehub-dark.svg` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/movehub-favicon.svg` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `icons/movehub-light.svg` | Unveränderte Originaldatei aus Brand Kit 1.0 für den jeweiligen Einsatz übernommen. |
| `index.html` | Verweist auf die SVG-, PNG- und ICO-Favicons und das helle Apple Touch Icon. |
| `js/home/home.js` | Ersetzt das Platzhalterzeichen im bestehenden Markenheader. Name, Claim und Motto bleiben als Text erhalten. |
| `manifest.webmanifest` | Deklariert die hellen Installationsicons separat für any und maskable in 192 und 512 Pixeln. |
| `sw.js` | Übernimmt die neu generierte Offline-Assetliste bei gleichbleibender Cache-Kennung. |

Tests, Einschränkungen und Geräteabnahme siehe [Testprotokoll](TESTPROTOKOLL.md).

---

# Branding-Assets – Ergänzung Light-Installationsicons (29.12.2026)

Eigentümerentscheidung: Standard-App-Icon ist **Light**, unabhängig vom App-Theme. Die Dark-Icons bleiben als alternative Assets verfügbar; die frühere Empfehlung zugunsten Dark ist damit überholt. Die fünf Light-Assets werden zur späteren Integration unter `docs/branding/app-icons/` bereitgestellt. Keine Softwareintegration, kein Versionswechsel, kein Merge, kein Release.

| Datei | Änderung und Grund |
|---|---|
| `docs/branding/app-icons/movehub-app-light-any-192.png` | Unveränderte Light-Produktionsdatei aus Brand Kit 1.0 für den Installationsicon-Satz. |
| `docs/branding/app-icons/movehub-app-light-any-512.png` | Unveränderte Light-Produktionsdatei aus Brand Kit 1.0 für den Installationsicon-Satz. |
| `docs/branding/app-icons/movehub-app-light-maskable-192.png` | Unveränderte Light-Produktionsdatei aus Brand Kit 1.0 für den Installationsicon-Satz. |
| `docs/branding/app-icons/movehub-app-light-maskable-512.png` | Unveränderte Light-Produktionsdatei aus Brand Kit 1.0 für den Installationsicon-Satz. |
| `docs/branding/app-icons/movehub-apple-touch-light-180.png` | Unveränderte Light-Produktionsdatei aus Brand Kit 1.0 für den Installationsicon-Satz. |
| `docs/CHANGELOG.md` | Eigentümerentscheidung und Asset-Umfang dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Prüfung der ergänzten Dateien dokumentiert. |

---

# Branding-Assets – 29.12.2026 (Vorbereitung, kein Release)

**Zweck:** 20 ausgewählte Produktionsassets aus MoveHub Brand Kit 1.0 für die anschließende Branding-Integration bereitstellen. Keine neuen oder geänderten App-Funktionen; bestehende Icons, Layout, Design-Tokens, Datenmodell, Architektur, Version und Cache bleiben unverändert.

Die Dateien liegen bewusst in `docs/branding/`, außerhalb des von `tools/sync-sw.mjs` erfassten Laufzeitordners `icons/`. Bei der späteren Integration sind die benötigten Dateien in die produktive Asset-Struktur zu verschieben und HTML, Manifest und Service Worker gezielt anzupassen. Der Standard-Installationsicon-Satz ist die Dark-Variante aus dem vorherigen Branding-Auftrag; Favicons sind Simple Standard. Die bereitgestellten SVGs sind die bereits vorhandenen nachgezeichneten Brand-Kit-Produktionsversionen, keine hier neu erstellten Grafiken.

| Datei | Änderung und Grund |
|---|---|
| `docs/branding/logos/movehub-light.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`01_Logos/SVG/movehub-light.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/logos/movehub-dark.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`01_Logos/SVG/movehub-dark.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/logos/movehub-simple-standard.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`01_Logos/SVG/movehub-simple-standard.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/logos/movehub-simple-multicolor.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`01_Logos/SVG/movehub-simple-multicolor.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/lockups/movehub-light-horizontal-wordmark.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`02_Lockups/SVG/movehub-light-horizontal-wordmark.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/lockups/movehub-light-horizontal-slogan.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`02_Lockups/SVG/movehub-light-horizontal-slogan.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/lockups/movehub-light-horizontal-full.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`02_Lockups/SVG/movehub-light-horizontal-full.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/lockups/movehub-light-stacked-full.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`02_Lockups/SVG/movehub-light-stacked-full.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/lockups/movehub-dark-horizontal-wordmark.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`02_Lockups/SVG/movehub-dark-horizontal-wordmark.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/lockups/movehub-dark-horizontal-slogan.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`02_Lockups/SVG/movehub-dark-horizontal-slogan.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/lockups/movehub-dark-horizontal-full.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`02_Lockups/SVG/movehub-dark-horizontal-full.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/lockups/movehub-dark-stacked-full.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`02_Lockups/SVG/movehub-dark-stacked-full.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/app-icons/movehub-app-dark-any-192.png` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`03_App-Icons/movehub-app-dark-any-192.png`); zur späteren Integration bereitgestellt. |
| `docs/branding/app-icons/movehub-app-dark-any-512.png` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`03_App-Icons/movehub-app-dark-any-512.png`); zur späteren Integration bereitgestellt. |
| `docs/branding/app-icons/movehub-app-dark-maskable-192.png` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`03_App-Icons/movehub-app-dark-maskable-192.png`); zur späteren Integration bereitgestellt. |
| `docs/branding/app-icons/movehub-app-dark-maskable-512.png` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`03_App-Icons/movehub-app-dark-maskable-512.png`); zur späteren Integration bereitgestellt. |
| `docs/branding/app-icons/movehub-apple-touch-dark-180.png` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`03_App-Icons/movehub-apple-touch-dark-180.png`); zur späteren Integration bereitgestellt. |
| `docs/branding/favicons/movehub-favicon.svg` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`04_Favicons/movehub-favicon.svg`); zur späteren Integration bereitgestellt. |
| `docs/branding/favicons/favicon.ico` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`04_Favicons/favicon.ico`); zur späteren Integration bereitgestellt. |
| `docs/branding/favicons/favicon-32.png` | Unveränderte Produktionsdatei aus Brand Kit 1.0 (`04_Favicons/favicon-32.png`); zur späteren Integration bereitgestellt. |
| `docs/CHANGELOG.md` | Umfang und Abgrenzung dieser Asset-Bereitstellung dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Integritäts- und Projektprüfungen, offene CI- und Geräteabnahme dokumentiert. |

**Prüfungen:** ZIP-Integrität, Bytegleichheit aller 20 Assets, SVG-XML, PNG-Größen/Opazität und ICO-Größen geprüft. Generatoren und Prüfläufe erfolgreich, `sw.js` und `docs/CODEMAP.md` bytegleich. Kein UI-E2E oder Android-Gerätetest, da noch keine Integration erfolgt. Der gewöhnliche Push auf diesen Branch löst laut Workflow keine CI aus. Kein PR, Merge, Versionswechsel oder Release.

---

---

# 1.3-dev13 – Gleiche Reihenfolge in Woche und Tagesdetails

Die Tagesdetails zeigen Training zuerst, danach die bestehenden Routinen und dann die zusätzlichen Planaufgaben. So stimmt ihre Reihenfolge mit der Tageskarte der Woche überein.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Entwicklungsstand aktualisiert. |
| `docs/CHANGELOG.md` | Umfang und Prüfung dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Basis- und Browserergebnisse festgehalten. |
| `js/core/version.js` | Entwicklungsstand gesetzt. |
| `js/modules/plans/training.js` | Reihenfolge in den Tagesdetails für heute und andere Daten angeglichen. |
| `sw.js` | Cache mit der App-Version synchronisiert. |

Basisprüfungen und gezielte Chromium-Tests sind bestanden. Die vollständige Browserregression bleibt offen.

# 1.3-dev12 – Apps aus der Wochenübersicht öffnen

In der aufgeklappten Kurzinfo öffnen vorhandene App-Links die zugeordnete Trainings-, Routine- oder Planungs-App. Aufgabenstatus und Tagesfortschritt bleiben beim Öffnen unverändert.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Entwicklungsstand aktualisiert. |
| `css/plans.css` | App-Link mit ausreichender Touchfläche gestaltet. |
| `docs/BEDIENUNG.md` | App-Einstieg in der Kurzinfo beschrieben. |
| `docs/CHANGELOG.md` | Umfang und Prüfung dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Basis- und Browserergebnisse festgehalten. |
| `js/core/version.js` | Entwicklungsstand gesetzt. |
| `js/modules/plans/training.js` | Vorhandene App-Verknüpfungen in den Kurzinfos verwendet. |
| `sw.js` | Cache mit der App-Version synchronisiert. |

Basisprüfungen und gezielte Chromium-Tests sind bestanden. Ein Test mit installierten Android-Apps steht aus.

# 1.3-dev11 – Tagesaufgaben kompakt aufklappen

Aufgaben der ausgewählten Tageskarte bleiben standardmäßig geschlossen. Der Pfeil öffnet die Kurzinfo. Ziel und ausführliche Durchführung bleiben in den Tagesdetails. Der gesamte Trainingsplan zeigt die Phasen ohne einzelne Wochenblöcke.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Entwicklungsstand aktualisiert. |
| `css/plans.css` | Aufklapppfeil, Status und Tastaturfokus gestaltet. |
| `docs/BEDIENUNG.md` | Bedienung der Kurzinfo beschrieben. |
| `docs/CHANGELOG.md` | Umfang und Prüfung dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Basis- und Browserergebnisse festgehalten. |
| `js/core/version.js` | Entwicklungsstand gesetzt. |
| `js/modules/plans/training.js` | Kurzinfos aufklappbar gemacht und Wochenblöcke entfernt. |
| `sw.js` | Cache mit der App-Version synchronisiert. |

Basisprüfungen und gezielte Chromium-Tests bestanden. Planimport und Tagesfortschritt bleiben erhalten.

# 1.3-dev10 – Konkrete Audioangebote im KI-Prompt

KI-Prompt 2.5 verlangt bei Audioangeboten einen verifizierten Inhalt mit exaktem Titel, App und direktem Inhaltslink. Ohne geeigneten und belegten Mehrwert entfällt der Vorschlag. Das JSON-Format bleibt erhalten. Der Inhaltslink steht im bestehenden Textfeld. Der App-Button nutzt wie bisher die Apps-Seite.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Entwicklungsstand aktualisiert. |
| `docs/CHANGELOG.md` | Regeln und Änderungsliste dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Prüfungen und offene Abnahme festgehalten. |
| `js/core/version.js` | Entwicklungsstand gesetzt. |
| `js/modules/ai/domain/report.js` | Verifizierte Audioangebote und Weglassregeln im KI-Prompt festgelegt. |
| `sw.js` | Cache-Version synchronisiert. |
| `tests/e2e.py` | Erwartete Promptversion angepasst. |
| `tests/run.mjs` | Muss- und Weglassregeln im generierten Prompt geprüft. |

Alle Basisprüfungen bestanden. Eine Live-Antwort und die vollständige Browserregression bleiben offen.

# 1.3-dev09 – App-Katalog eindeutig in den KI-Bericht übernehmen

Der KI-Bericht weist Apps nach MoveHub-Bereichen mit Kennung und hinterlegtem Status aus. Der lokale Profilfreitext über verwendete Fitness-Apps bleibt gespeichert, dient aber nicht mehr als zweite Quelle für den App-Katalog. Trainingsmittel und weitere Profilangaben bleiben im wählbaren Bericht. Grundlage ist 1.3-dev08.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Entwicklungsstand aktualisiert. |
| `docs/BEDIENUNG.md` | App-Quelle, Auswahl und Profilangaben erläutert. |
| `docs/CHANGELOG.md` | Umfang und Prüfung beschrieben. |
| `docs/TESTPROTOKOLL.md` | Basis- und Browserergebnisse dokumentiert. |
| `js/core/version.js` | Entwicklungsstand gesetzt. |
| `js/modules/ai/domain/report.js` | Vorhandenen App-Katalog gruppiert ausgeben und Profilfreitext aus der App-Auswahl entfernen. |
| `sw.js` | Cache mit der App-Version synchronisiert. |
| `tests/run.mjs` | App-IDs, manuelle Zuordnung und unabhängige Profildaten geprüft. |

Basisprüfungen und gezielter Chromium-Test bestanden. Das Einstellungsfeld wurde beibehalten.

# 1.3-dev08 – Fachliche Regeln für den KI-Planungsauftrag

Der fachliche KI-Auftrag 2.4 unterscheidet Planungsebenen, beschreibbare Ersatzaktivitäten, Kriterien für Phasenwechsel und die Wahl einer geeigneten Umsetzung mit oder ohne App. Die Anpassungen liegen im bestehenden Regeltext. Importvertrag, Kalenderlogik und Darstellungen bleiben erhalten. Grundlage ist 1.3-dev07.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Aktuellen Entwicklungsstand ausgewiesen. |
| `docs/CHANGELOG.md` | Umfang und Prüfung dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Geprüfte Prompt-Regeln und offene Abnahme festgehalten. |
| `js/core/version.js` | Sichtbaren Entwicklungsstand gesetzt. |
| `js/modules/ai/domain/report.js` | Freigegebene Regeln im Standardprompt ergänzt und Prompt-Version erhöht. |
| `sw.js` | Cache mit der App-Version synchronisiert. |
| `tests/e2e.py` | Versionsprüfung für den sichtbaren Prompt angepasst. |
| `tests/run.mjs` | Freigegebene Regeln in generierten Prompts geprüft. |

Alle Basisprüfungen bestanden. Vollständige Browserregression und Geräteabnahme bleiben offen.

# 1.3-dev07 – Doppelte Routinen beim Planimport erkennen

Der Import weist eindeutig benannte Kopien einer fälligen Ernährungs- oder Wiegeroutine bei Vorschau und Bestätigung ab. Dabei zählen aktuelle Namen und wenige feste Standardbezeichnungen. Ähnliche Freitextaufgaben bleiben zulässig. Grundlage ist 1.3-dev06.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Entwicklungsstand aktualisiert. |
| `docs/CHANGELOG.md` | Umfang und Prüfung beschrieben. |
| `docs/CODEMAP.md` | Export der Duplikatprüfung dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Basis- und Browserergebnisse dokumentiert. |
| `js/core/version.js` | Entwicklungsstand gesetzt. |
| `js/modules/plans/domain/validate.js` | Eindeutige Übereinstimmung mit fälligen Standardroutinen prüfen. |
| `js/modules/plans/training.js` | Konflikte beim Prüfen und vor dem Speichern anzeigen. |
| `sw.js` | Cache mit der App-Version synchronisiert. |
| `tests/run.mjs` | Positive und negative Fälle der Duplikaterkennung geprüft. |

Die Basisprüfungen und der gezielte Chromium-Importtest bestanden. Keine Migration und keine Änderung bestehender Routinen.

# 1.3-dev06 – Planungsdaten absichern

Der Import weist datierte Aufgaben und Impulse außerhalb des Plans ab. Das Sicherungsschema beschreibt erledigte Planungsaufgaben mit ihrer vorhandenen Aufgabenreferenz. Version des Sicherungsformats und Datenbankstruktur bleiben erhalten.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Entwicklungsstand aktualisiert. |
| `docs/CHANGELOG.md` | Korrekturen und Prüfumfang dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Basisprüfungen, Sicherungsprüfung und Abnahmelücken erfasst. |
| `js/core/version.js` | Sichtbaren Entwicklungsstand gesetzt. |
| `js/modules/plans/domain/validate.js` | Termine auf den Planzeitraum begrenzt. |
| `schema/movehub-backup.schema.json` | Planungsaufgaben und sportliche Protokolle im Export beschrieben. |
| `sw.js` | Cache mit der App-Version synchronisiert. |
| `tests/run.mjs` | Zu frühe Aufgaben und zu späte Impulse geprüft. |

Basisprüfungen, gezielte Schemaprüfung und Chromium-Sicherungsrundlauf bestanden. Die vollständige Browserregression und die Geräteabnahme bleiben offen.

# 1.3-dev05 – Intelligente Plansteuerung in Pläne und Tagesdetails

Der aufgeklappte Plan zeigt Gesamtziel, Strategie und Phaseninformationen. Tagesdetails ergänzen Ziele, Durchführung und Begleitung. Eigenständige Aufgaben lassen sich ab dem vorgesehenen Tag bestätigen. Der bestehende Fortschrittsbereich bleibt für belegte Trainingsmeilensteine zuständig. Geplante Kriterien stehen im aktiven Plan.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Aktuellen Entwicklungsstand ausgewiesen. |
| `css/plans.css` | Begleitung und Phasenhinweise mit vorhandenen Oberflächen gestaltet. |
| `docs/BEDIENUNG.md` | Nutzerwege für Strategie, Aufgaben und Überprüfung beschrieben. |
| `docs/CHANGELOG.md` | Dateiumfang und Prüfergebnisse festgehalten. |
| `docs/JSON-FORMAT.md` | Speicherschlüssel und Abgrenzung zur Trainingsstatistik erläutert. |
| `docs/TESTPROTOKOLL.md` | Gezielte Prüfungen und offene Abnahme dokumentiert. |
| `js/core/version.js` | Sichtbare Version gesetzt. |
| `js/home/home.js` | Gemeinsame Tagesansicht mit dem bestehenden Routinenrenderer verbunden. |
| `js/modules/ai/chatgpt.js` | Zwei bewusst wählbare Einstiege ergänzt. |
| `js/modules/ai/domain/report.js` | Dokumentierte Aufgabenerledigungen bei gewählter Protokollübertragung im Überprüfungsprompt berücksichtigt. |
| `js/modules/plans/training.js` | Strategien und Tagesaufgaben dargestellt, Erledigungen gespeichert und von Trainingsauswertungen getrennt. |
| `js/modules/settings/habits.js` | Phasenstrategie innerhalb der bestehenden Ernährungsaufgabe dargestellt. |
| `js/modules/settings/settings.js` | Anzahl sportlicher Protokolle von allgemeinen Aufgaben getrennt. |
| `sw.js` | App-Cache an die Version gebunden. |

Basisprüfungen und gezielte Chromium-Prüfungen bestanden. Vollständige Browserregression und Geräteabnahme bleiben offen. Datenbankstruktur, Sicherungsformat und Navigation bleiben erhalten.

# 1.3-dev04 – Intelligente Plansteuerung

Der neue KI-Auftrag verbindet die vier Bereiche. Nach der Recherche kann ChatGPT direkt Plan-JSON liefern. „Aktuellen Plan überprüfen“ erlaubt eine reine Empfehlung zur Fortsetzung. Optionale Informationen bleiben im selben Plan. Der Import schützt die aufgelöste Historie beim Ersetzen. Basis ist 1.3-dev03 mit den Regeln des Dokumentationsbranches.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Aktuellen Entwicklungsstand ausgewiesen. |
| `docs/CHANGELOG.md` | Änderungen und Prüfergebnis festgehalten. |
| `docs/CODEMAP.md` | Codeübersicht mit den aktualisierten Exporten erzeugt. |
| `docs/JSON-FORMAT.md` | Erweiterung und Schutz bisheriger Tage erklärt. |
| `docs/TESTPROTOKOLL.md` | Ausgeführte Prüfungen dokumentiert. |
| `js/core/version.js` | Anzeige auf dev04 gesetzt. |
| `js/modules/ai/chatgpt.js` | Importhinweis für die reine Fortsetzung ergänzt. |
| `js/modules/ai/domain/report.js` | Auftrag 2.3 mit bereichsübergreifender Planung und optionaler Überprüfung integriert. |
| `js/modules/plans/domain/calendar.js` | Aufgelöste Tageshistorie vor Revision vergleichen. |
| `js/modules/plans/domain/validate.js` | Optionale Planinformationen und Referenzen prüfen. |
| `js/modules/plans/training.js` | Historienprüfung in Vorschau und Bestätigung anwenden. |
| `schema/movehub-plan.schema.json` | Optionale persönliche Planung definiert. |
| `sw.js` | PWA-Cache an die App-Version gekoppelt. |
| `tests/e2e.py` | Erwartete Prompt-Version aktualisiert. |
| `tests/run.mjs` | Planformat, Prompt und Revisionsschutz geprüft. |

Die Basisprüfungen einschließlich der neuen Fachtests bestanden. Die neue Darstellung und Statusführung eigenständiger Aufgaben folgen im nächsten Stand. Vollständiger Browserlauf und Android-Abnahme stehen aus.

# 1.3-dev03 – Kompakte Wochenplanung

Die Woche zeigt Trainingsstatus und Bereichspunkte. Die ausgewählte Tageskarte und die Tagesdetails verwenden denselben Fortschritt. Der Plankopf zeigt eingeklappt den Plannamen. Trainingsschritte bleiben in ihrer Einheit und ihrer Reihenfolge.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Entwicklungsstand aktualisiert. |
| `css/plans.css` | Kompakte Kalenderkarten, Aufgabenakzente und Fortschrittsanzeige gestaltet. |
| `docs/BEDIENUNG.md` | Tagesauswahl, Fortschritt und Einstieg beschrieben. |
| `docs/CHANGELOG.md` | Umfang des Entwicklungsstands dokumentiert. |
| `docs/TESTPROTOKOLL.md` | Tests und offene Geräteabnahme dokumentiert. |
| `js/core/version.js` | App-Version mit dem Release-Werkzeug gesetzt. |
| `js/modules/plans/training.js` | Kalender, Tageskarte, Trainingsablauf und Wochenzusammenfassungen ergänzt. |
| `sw.js` | Cache mit der App-Version synchronisiert. |
| `tests/e2e.py` | Tagesauswahl, Einstieg, Rückkehr und Breite geprüft. |

Der Stand basiert auf 1.3-dev02. Trainingsaktionen, Datenmodell und Auswertungen bleiben erhalten. Ergebnisse stehen im [Testprotokoll](TESTPROTOKOLL.md).

## Ergänzung zur Entwicklungsdokumentation

Die Arbeitsregeln begrenzen Analyse und Tests während der Entwicklung auf die Auswirkungen des Auftrags. Die vollständige Regression bleibt vor Release oder Merge nach main verpflichtend. Dieser Dokumentationszweig basiert auf 1.3-dev03. App-Version und Cache bleiben bei 1.3-dev03.

| Datei | Änderung und Zweck |
|---|---|
| `AGENTS.md` | Kontext bedarfsgerecht laden, Entwicklungs- und Release-Modus festlegen und Wiederholungsschleifen begrenzen. |
| `docs/UEBERGABEPROMPT.md` | Sechs auftragsspezifische Felder und Verweis auf die zentralen Regeln aufnehmen. |
| `docs/ZUSAMMENARBEIT.md` | Prüfpflicht bei Übergaben ohne Git-Zugriff an den Release-Modus angleichen. |
| `docs/CHANGELOG.md` | Umfang und Prüfung der Dokumentationsänderung festhalten. |

Dokumentationsabgleich und Git-Diff geprüft. Die Änderung betrifft ausschließlich Markdown. App- und Browser-Tests wurden für diesen Auftrag ausgelassen.

# 1.3-dev02 – Gemeinsame Wochenplanung

Basis ist 1.3-dev01. Die Woche bündelt Training, Ernährungsdokumentation, Gewicht und konfigurierte Gewohnheiten. Der sportliche Fortschritt, die KI-Übergabe, Datenmodell und Sicherungsformat bleiben erhalten. Die Gewichtsmessung selbst bestätigt die Wiegeaufgabe. Der aktive Plan öffnet sich auf Wunsch. Frühere Solltermine von Gewohnheiten werden nicht rekonstruiert.

| Datei | Änderung und Zweck |
|---|---|
| `README.md` | Einstieg und Entwicklungsstand aktualisiert. |
| `css/plans.css` | Tageskarten, Klappkopf und mobile Wochensteuerung gestaltet. |
| `docs/BACKLOG.md` | Lieferumfang und spätere KI-Motivation vermerkt. |
| `docs/BEDIENUNG.md` | Zugänge und datumsbezogene Bedienung beschrieben. |
| `docs/CHANGELOG.md` | Änderungen gegenüber dev01 dokumentiert. |
| `docs/CODEMAP.md` | Verdrahtung und Tagesroute zugeordnet. |
| `docs/ENTSCHEIDUNGEN.md` | Datenverantwortung und Schreibumfang festgehalten. |
| `docs/TESTPROTOKOLL.md` | Browserprüfungen, Korrekturen und offene Gerätetests festgehalten. |
| `docs/UEBERGABEPROMPT.md` | Einstieg für spätere Aufträge ergänzt. |
| `js/app.js` | Lesende Gewohnheitsabfrage an Pläne übergeben. |
| `js/core/version.js` | Sichtbare Version auf dev02 gesetzt. |
| `js/home/home.js` | Startkachel, Trainingsstatus und Datumsnavigation angepasst. |
| `js/modules/plans/training.js` | Gemeinsame Woche, klappbaren Trainingsplan und Tagesdetails bereitgestellt. |
| `js/modules/settings/habits.js` | Gewohnheitsvorschau und datumsbezogene Erledigungen bereitgestellt. |
| `sw.js` | App-Cache an den Entwicklungsstand gekoppelt. |
| `tests/e2e.py` | Woche ohne Plan, Vorschau, Tastaturbedienung und bestehende Nutzerwege geprüft. |

Lokale Prüfergebnisse stehen im [Testprotokoll](TESTPROTOKOLL.md). Die spätere KI-Motivationsplanung und die Abnahme auf einem Android-Gerät sind offen.

# 1.3-dev01 – Branch- und Versionskonvention

**Entwicklungsstand auf `movehub/v1.3-dev01`**, abgeleitet vom freigegebenen `main` bei `b1267df`. Die veröffentlichte App bleibt bei `1.2.7`. Nächste Zielversion ist `1.3`.

Die App zeigt in den Einstellungen den Entwicklungsstand. Der Cache hat dieselbe Versionskennung. Das Werkzeug prüft Branch und Versionsfolge, damit abgeschlossene Stände eindeutig zugeordnet werden können. Trainingsfunktionen, Datenmodelle, Nutzerdaten, Import und KI bleiben unverändert.

| Datei | Änderung und Grund |
|---|---|
| `AGENTS.md` | Alte Branchvorgaben durch verbindliche Nummerierung, Vorgängerregel, Freigaben und Tagpflicht ersetzen. |
| `README.md` | Entwicklungsstand und Veröffentlichung unterscheidbar machen. |
| `docs/BEREITSTELLUNG.md` | Release-PR und Tag auf dem freigegebenen Hauptbranch erklären, um dev-Versionen aus main herauszuhalten. |
| `docs/CHANGELOG.md` | Erste Überleitung und tatsächlichen Dateiumfang dokumentieren. |
| `docs/CODEMAP.md` | Generierte Beschreibung von Versionsdatei und Werkzeug aktualisieren. |
| `docs/ENTSCHEIDUNGEN.md` | Entscheidung und historisches Ausgangsformat festhalten. |
| `docs/TESTPROTOKOLL.md` | Lokale Tests und Grenzen der Prüfung nachweisen. |
| `docs/UEBERGABEPROMPT.md` | Für Folgeaufträge die richtige Ausgangsbasis prüfen lassen. |
| `docs/ZUSAMMENARBEIT.md` | Anlage und Abschluss fortlaufender Entwicklungsstände erläutern. |
| `js/core/version.js` | App-Version für Anzeige und bestehende Exportmetadaten setzen. |
| `sw.js` | Cache nach dem Entwicklungsstand benennen, um alte Assets zu trennen. |
| `tests/consistency.mjs` | Version, Cache, Branch, Changelog und zulässige Übergänge prüfen. |
| `tests/e2e.py` | Die sichtbare Version in den Einstellungen kontrollieren. |
| `tools/release.mjs` | Entwicklungs- und Releaseformate zulassen und ungültige Wechsel vor dem Schreiben abweisen. |

Alle fünf lokalen Prüfbereiche und die isolierte Versionsfolge bestanden. Kein CI- oder Android-Nachweis. Abstammung, Freigaben und Tags müssen zusätzlich verifiziert werden. Keine Architekturänderung und keine Veröffentlichung. Details im [Testprotokoll](TESTPROTOKOLL.md).

# Dokumentationspflege zu 1.2.7 – ohne Versionswechsel

Die Anleitung erklärt, wie Feedback vor einem Gerätewechsel separat exportiert wird und welche älteren Planfelder entfallen. Die Übergabe enthält keinen früheren Entwicklungsauftrag mehr. Es gibt keine neuen oder geänderten App-Funktionen. Architektur, Daten, Version und Cache bleiben unverändert.

| Datei | Änderung und Grund |
|---|---|
| `AGENTS.md` | Freigaben, Modulgrenzen und Nachweispflichten bündeln, damit Folgeaufträge kontrolliert bleiben. |
| `README.md` | Einstieg, Verzeichnisstruktur und Testbefehle an die vorhandenen Werkzeuge anpassen. |
| `docs/ARCHITEKTUR.md` | Datenbankversion 2, Migration, Bereinigung und Sicherungsumfang statt veralteter Entwurfsannahmen beschreiben. |
| `docs/BACKLOG.md` | Erledigte Arbeiten und überholte Gesundheitsoptionen kennzeichnen, um Doppelarbeit zu vermeiden. |
| `docs/BEDIENUNG.md` | Fortschritt, Darstellung und Feedback erklären und auf Grenzen der Sicherung hinweisen. |
| `docs/JSON-FORMAT.md` | Ältere Schemafelder von tatsächlich übernommenen Inhalten unterscheiden. |
| `docs/UEBERGABEPROMPT.md` | Wiederverwendbare Auftragsvorlage mit Verweis auf die zentralen Regeln einführen. |
| `docs/ZUSAMMENARBEIT.md` | Lokale Tests, CI-Auslöser und Freigaben aufeinander abstimmen. |
| `docs/TESTPROTOKOLL.md` | Lokale Ergebnisse von ausstehenden Geräte- und CI-Nachweisen trennen. |
| `docs/CHANGELOG.md` | Umfang des Dokumentationsabgleichs für die Freigabe festhalten. |

Alle fünf lokalen Prüfbereiche einschließlich Chromium bestanden. Für diesen Stand liegen keine CI- oder Android-Ergebnisse vor. Alte Schemafelder bleiben aus Kompatibilitätsgründen dokumentiert. Freitexte können sensible Angaben enthalten. Siehe [Testprotokoll](TESTPROTOKOLL.md).

# Release 1.2.7 – 22.12.2026

**Status:** Release-Paket 1.2.7; die Veröffentlichung erfolgt über den aktualisierten Hauptbranch und GitHub Pages.

## Umfang dieses Releases

- Fortschritt: vier übersichtliche Bereiche, aktive Planentwicklung, abgeschlossene Planhistorie, Trainingseinheiten und historische Gewohnheiten.
- Datenschutz: strukturierte Gesundheits-, Krankheits-, Schmerz- und Beschwerdefelder sowie medizinische Plan-Gates aus den betreffenden Oberflächen und KI-Berichten entfernt; bekannte Altbestände werden bereinigt. Allgemeine Freitextfelder außerhalb der erfassten Felder können weiterhin beliebige Nutzereingaben enthalten.
- Einstellungen: Darstellungsauswahl Hell/Dunkel/System an das Ende des Einstellungsformulars verschoben.
- Feedback: lokale Einträge für Fehler, Verbesserungen, Feature-Wünsche und Beobachtungen, mit Bearbeiten/Löschen/Status und eigenständigem JSON-Export. Keine Cloud oder externe Übertragung.
- Alle persönlichen Daten bleiben lokal; es wurde keine neue Datenbankstruktur eingeführt.

## Versions- und Cache-Änderungen

- js/core/version.js: Version auf 1.2.7 erhöht.
- sw.js: Cache auf movehub-1.2.7 erhöht und Asset-Liste mit tools/sync-sw.mjs aus dem aktuellen Projektbaum neu erzeugt.
- Der Release-Schritt folgt dem vorgesehenen Verfahren node tools/release.mjs 1.2.7; die resultierende Asset-Liste wurde gegen den aktuellen Git-Baum geprüft.

## Release-Dateien

| Datei | Inhalt / Grund |
|---|---|
| js/core/version.js | neue App-Version 1.2.7 |
| sw.js | neuer Cache-Name und synchronisierte Asset-Liste, damit Geräte die aktualisierten App-Dateien laden |
| README.md | Release-Abschnitt und Funktionsübersicht |
| docs/CHANGELOG.md | dieser Release-Überblick; Detailabschnitte zu PR #4 und PR #6 folgen weiter unten |
| docs/TESTPROTOKOLL.md | Release-Testnachweise und offene manuelle Prüfung |

Die vollständigen dateibezogenen Änderungslisten für die beiden Funktionspakete stehen in den jeweiligen Detailabschnitten dieses Changelogs.

## Tests und Freigabe

- PR #4 – Fortschritt/Datenschutz: GitHub Actions Lauf #60, Run-ID 50917571416, getesteter Code-/Test-Commit 4ede2fd3edec13f4451ed79e34758614efaad162: **success** (Logik, Modulgrenzen, Konsistenz, Escaping und Browser-Tests).
- PR #6 – Einstellungen/Feedback: GitHub Actions Lauf #75, Run-ID 50922071059, getesteter Commit e5bbcd278c5a4036e52df453ddf5770d3993d02d: **success** (vollständige Prüfsuite einschließlich Browser-E2E).
- Lauf #74 schlug zunächst bei einer neuen Restore-Testsequenz fehl, weil der Test das versteckte Datei-Input direkt statt über die UI-Dateiauswahl bediente. Der Test wurde auf den tatsächlichen Button-/Dateiauswahlablauf umgestellt; Lauf #75 bestätigt den Erfolg.
- Release-PR #7: GitHub Actions Lauf #76, Run-ID 50922590686, getesteter Commit 8a83b91545c2eef489ddf761a9056cce60cf4e44: **success**. Die vollständige Prüfsuite einschließlich Browser-E2E ist erfolgreich.

## Offen / Einschränkungen

- Eine manuelle Sichtprüfung auf einem realen Android-Gerät ist nicht Bestandteil der CI und muss nach dem Pages-Update erfolgen.
- Feedback ist lokal im jeweiligen Browserprofil. Für einen Gerätewechsel ist der JSON-Export manuell zu übertragen; ein Import ist nicht enthalten.
- Die bekannte Alt-Datenbereinigung entfernt strukturierte bekannte Felder, kann aber keine beliebigen Gesundheitsangaben in generischen Freitextfeldern erkennen.

---

# Abschlussdokumentation – Übernahme des Entwicklungsstands in main (21.12.2026)

Der Pull Request [#1 – Agent/settings-ai-UI](https://github.com/M0v3hub-hub/m0v3hub/pull/1) wurde nach Freigabe vollständig in `main` übernommen. Merge-Commit: `7d9b9af18aaaff24873de178262bea778440c189`. Der PR enthielt 62 Commits und Änderungen an 21 Dateien. Die folgende Liste beschreibt den gesamten im Pull Request ausgewiesenen Datei-Umfang; sie ergänzt die weiter unten stehenden Detailabschnitte zu einzelnen Entwicklungs- und Korrekturrunden.

## Apps-Design und globaler Light-/Dark-Mode

### Ziel und Umsetzung

Die Apps-Seite übernimmt für Hintergrund, äußere Flächen und neutrale Texte die globalen Design-Tokens. Die vier farbigen Bereichskästen, ihre Farben, die interne App-Anordnung, Original-Logos und App-Verknüpfungen bleiben bestehen. Zusätzlich gibt es unter Einstellungen einen zentralen Darstellungsmodus: **Hell**, **Dunkel** oder **Systemeinstellung**. Die Auswahl wird im bestehenden lokalen Datensatz `settings/main` gespeichert, wirkt sofort ohne Neuladen und gilt anwendungsweit. Bei „Systemeinstellung“ reagiert MoveHub auch auf einen Wechsel des Betriebssystem-Farbschemas.

### Vollständige Liste der geänderten Dateien

| Datei | Konkreter Änderungsinhalt | Grund |
|---|---|---|
| `css/apps.css` | Den fest erzwungenen dunklen Hintergrund und die fest codierten neutralen Text-/Flächenfarben der Apps-Seite entfernt. Äußere Flächen, Bearbeiten-Schaltfläche, Status-/Hinweistexte, nicht zugeordnete Apps, App-Formular und Logo-Vorschau verwenden nun `var(--bg)`/globale Tokens über die vorhandenen Grundstile. Die vier Säulenfarben und das Grid bleiben unverändert. | Die Apps-Seite soll sich in Light und Dark wie ein natürlicher Teil der restlichen Anwendung verhalten, ohne ihr Säulenlayout neu zu gestalten. |
| `css/base.css` | Bestehende globale Tokens um explizite Theme-Auswahl erweitert: Systemeinstellung über `prefers-color-scheme`, erzwungenes Hell und erzwungenes Dunkel über `data-theme`; zusätzlich `color-scheme` für native Formelemente. | Alle Seiten und systemnahe Steuerelemente sollen denselben ausgewählten Modus verwenden. |
| `js/app.js` | Globale Theme-Anwendung ergänzt, die gespeicherte Auswahl beim Start lädt, die Browser-/PWA-Theme-Farbe aktualisiert und bei Systemeinstellung auf Änderungen des Betriebssystems reagiert. Neue Installationen erhalten `appearance: 'system'`; der Theme-Handler wird den Einstellungen bereitgestellt. | Die Auswahl muss ohne Neuladen global wirksam sein und beim nächsten Start erhalten bleiben. |
| `js/modules/settings/settings.js` | Abschnitt „Darstellung“ mit den drei Auswahlwerten ergänzt; Änderung wird sofort in `settings/main` gespeichert und angewendet. Wiederherstellung übernimmt das Erscheinungsbild aus der Sicherung; lokales Zurücksetzen stellt die Systemeinstellung wieder her. | Den Modus direkt in den vorhandenen Einstellungen steuerbar machen und konsistent mit Sicherung/Wiederherstellung halten. |
| `tests/e2e.py` | Browserprüfungen für Standardwert, sofortige globale Wirkung, Light/Dark/System, Betriebssystemwechsel, Apps-Hintergrund, Bereichsfarben, App-Links, Logo-Transparenz sowie Desktop-/Smartphone-Layout ergänzt. | Die neue Funktion und die ausdrücklich unveränderten Apps-Eigenschaften gegen Regressionen absichern. |
| `docs/CHANGELOG.md` | Ziel, vollständige Dateiliste, Änderungsgründe, unveränderte Funktionen und Prüfstatus dieser Runde dokumentiert. | Änderungen und Grenzen dauerhaft nachvollziehbar halten. |
| `docs/TESTPROTOKOLL.md` | Die geplanten konkreten Theme- und Apps-Browserprüfungen sowie den zunächst ausstehenden CI-Nachweis dokumentiert. | Tatsächlich ausgeführte Tests von noch ausstehenden Prüfungen unterscheiden. |

### Neue bzw. angepasste Funktionen

- Neu: globale Auswahl Hell/Dunkel/Systemeinstellung in den Einstellungen.
- Neu: sofortige Anwendung, Speicherung und Wiederherstellung des gewählten Modus.
- Neu: automatische Reaktion auf Änderungen des Betriebssystem-Farbschemas, wenn „Systemeinstellung“ gewählt ist.
- Angepasst: neutrale äußere Gestaltung der Apps-Seite verwendet die globalen Tokens.

### Unverändert gebliebene Funktionen und Bereiche

- Die vier Säulen bleiben in Farbe, Reihenfolge, Aufbau und Position erhalten: Fitness `#0F7A7A`, Ernährung `#5C7A2E`, Gesundheit `#1E4E9A`, Motivation `#E9762B`.
- App-Logos, ihre transparente Darstellung, App-Größe und -Anordnung, Verlinkungen, Bearbeiten/Hinzufügen/Löschen und sonstige Interaktionen werden funktional nicht geändert.
- Datenbankversion, Stores, Datenmodell der Fachmodule, Router, Navigation und Modulgrenzen bleiben unverändert. Die Darstellungseinstellung ist ein optionales Feld im bereits vorhandenen Settings-Datensatz; keine Datenbankmigration ist erforderlich.
- Andere Fachmodule behalten ihre bestehende Struktur und Funktion; sie verwenden lediglich die zentralen CSS-Tokens, die nun manuell überschrieben werden können.

### Tests und Ergebnis

- Erfolgreicher vollständiger und abschließender CI-Lauf: [50901822731](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50901822731), Test-/Code-Commit `b5bb2fe9cf43011f34f04d7fa33c24a1ba94e2fe`, Ergebnis **success**. Der vorherige vollständige Lauf [50901004604](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50901004604) war ebenfalls erfolgreich.
- Im Log bestätigt: `OK Logik-Tests`, `OK Modulgrenzen`, `OK Konsistenz`, `OK Escaping`, `OK Browser-Tests`, Abschlussmeldung `Alle Prüfungen bestanden`.
- Die Browserprüfungen deckten die drei Modi, sofortige Anwendung, Systemwechsel, Speichern nach Reload, Apps-Hintergrund und -Texte, die vier exakten Bereichsfarben, App-Links, die transparente Darstellungsklasse der App-Logos sowie Desktop-/Smartphone-Layout ab. Für die Logo-CSS-Prüfung wurde ein synthetisches `img.app-logo`-Element verwendet, weil die frische CI-Datenbank keine persönlichen Logo-Dateien enthält; die tatsächlichen benutzerdefinierten Bilddateien wurden nicht auf einem realen Gerät geprüft.
- Zwei vorherige Läufe (`50900694519` und `50900854548`) scheiterten erst beim bestehenden Offline-Test: Nach dem neuen Reload-/Speichertest stand die Seite noch auf Einstellungen, während der Offline-Test die Übersicht erwartete. Die neuen Theme-Prüfungen waren in diesen Läufen bereits erfolgreich. Die Testnavigation wurde vor dem finalen Lauf korrigiert; im finalen Lauf waren alle Prüfungen erfolgreich.
- Für den Push-Test wurde der Workflow-Branchfilter vorübergehend um diesen Feature-Branch ergänzt und danach auf den unveränderten Stand von `main` zurückgesetzt. Die Workflow-Datei ist daher **nicht** Teil der endgültigen PR-Dateiliste. Der erfolgreiche Lauf lief mit identischem Produktions- und Testcode; der einzige temporäre Unterschied war der zusätzliche Push-Trigger. Der finale Testlauf enthält zusätzlich die synthetische Logo-Bildprüfung.
- Nach dem erfolgreichen Lauf wurden nur Dokumentation und die Rücknahme dieses temporären Workflow-Triggers aktualisiert. Der endgültige PR umfasst weiterhin sieben Dateien.

### Unverändert / nicht getestet

- Keine Android-/Geräteprüfung durchgeführt; reale Darstellung auf dem Smartphone und native Statusleiste bleiben separat zu prüfen.
- Der erfolgreiche CI-Lauf belegt die vorhandenen Ubuntu-/Chromium-Prüfungen, nicht sämtliche denkbaren Geräte-/Browserkombinationen.

### Offene Punkte

- Android-/Gerätetest, Prüfung der tatsächlich hinterlegten persönlichen Logo-Dateien und Sichtprüfung der Statusleiste auf einem realen Gerät.

## Vollständige Dateiliste des Pull Requests

| Datei | Konkreter Änderungsinhalt | Grund |
|---|---|---|
| `.github/workflows/tests.yml` | GitHub-Actions-Testworkflow ergänzt und anschließend stabilisiert: feste Runner-/Action-/Node-/Python-Versionen, reproduzierbare Playwright-Installation, Timeout, Concurrency-Regel und Diagnoseartefakte bei Fehlern. | Automatisierte und reproduzierbare Prüfungen für Pushes, Pull Requests und manuelle Läufe ermöglichen und Fehler besser untersuchbar machen. |
| `css/settings.css` | Responsive Gestaltung der Einstellungsbereiche, Tagesfenster und Gewohnheitsgruppen sowie Abstände und Hell-/Dunkel-Darstellung über vorhandene Designvariablen angepasst. | Die Einstellungen gemäß dem abgestimmten UI-Konzept übersichtlicher und auf schmalen Displays nutzbar machen. |
| `docs/ARCHITEKTUR.md` | Optionales Routinenfeld `maxTrainingDurationMin` in der Beschreibung des Datenmodells ergänzt. | Die Speicherung und Verwendung der maximal gewünschten Trainingsdauer nachvollziehbar dokumentieren. |
| `docs/BACKLOG.md` | Die zugehörigen Aufgaben S4/K5 auf den implementierten Stand gesetzt und den Teststatus nachgeführt. | Backlog und tatsächlichen Umsetzungsstand synchron halten. |
| `docs/CHANGELOG.md` | Funktionsübersicht, Entwicklungs- und CI-Korrekturen, Dateilisten, Gründe, Testergebnisse und Einschränkungen dokumentiert; dieser Abschluss ergänzt Merge und vollständigen PR-Dateiumfang. | Dauerhafte Änderungsnachvollziehbarkeit und eine verlässliche Projektübergabe gewährleisten. |
| `docs/CODEMAP.md` | Zuordnung/Beschreibung des KI-Berichtsmoduls `report.js` auf die aktuelle A/B/C-Kontextstruktur aktualisiert. | Codeübersicht mit der tatsächlichen Modulverantwortung in Einklang halten. |
| `docs/ENTSCHEIDUNGEN.md` | Entscheidungen E16/E17 zu Routinenfeld und Variante A des KI-Workout-Abgleichs dokumentiert. | Verbindliche Produkt- und Umsetzungsentscheidungen nachvollziehbar festhalten. |
| `docs/TESTPROTOKOLL.md` | Neue KI-/Einstellungsprüfungen, CI-Fehlerverlauf, erfolgreiche CI-Läufe und Testgrenzen dokumentiert; dieser Abschluss ergänzt Merge-Stand und PR-Dateiliste. | Tatsächliche Prüfergebnisse von offenen bzw. nicht geprüften Bereichen trennen. |
| `docs/UEBERGABEPROMPT.md` | Branch- und Funktionsstand sowie den verbindlichen Umfang für die Weiterarbeit aktualisiert. | Anschlussarbeiten auf den tatsächlich umgesetzten Stand ausrichten. |
| `js/modules/ai/chatgpt.js` | Erläuterung im ChatGPT-Dialog an die drei Kontextbereiche A/B/C angepasst. | Die sichtbare Erklärung soll der tatsächlichen Struktur des übergebenen KI-Berichts entsprechen. |
| `js/modules/ai/domain/report.js` | Prompt-Version 2.2 und A/B/C-Datenstruktur umgesetzt; aktueller Leistungsstand und Gewicht dem Bereich B zugeordnet; Fitness-App-Liste dynamisch und separat abwählbar gemacht; zweistufigen Workout-Abgleich mit Nutzerentscheidung beschrieben. | Stammdaten, aktuellen Kontext und Gewohnheiten trennen sowie zuerst vorhandene Workouts abgleichen und vor einem Plan-JSON die Nutzerentscheidung abwarten. |
| `js/modules/plans/training.js` | ChatGPT-Einstieg auch bei aktivem Trainingsplan verfügbar gemacht; fehlenden Import des bereits verwendeten URL-/Formathelfers `safe` ergänzt. | KI-Bericht auch aus dem Zustand mit aktivem Plan erreichbar machen und einen Renderfehler in der Trainingsansicht beheben. |
| `js/modules/settings/domain/habits.js` | Routinentext um die optionale maximale gewünschte Trainingsdauer ergänzt. | Die Angabe ohne separate Datenkopie für den KI-Kontext bereitstellen. |
| `js/modules/settings/habits.js` | Gewohnheitskarten semantisch gruppiert; bestehende Funktionen und Handler beibehalten. | Die Darstellung strukturieren, ohne das Verhalten der Gewohnheiten zu ändern. |
| `js/modules/settings/routine.js` | Tagesfenster responsiv gruppiert; optionales Feld `maxTrainingDurationMin` validiert und gespeichert; vorhandene Routinenfelder beim Speichern erhalten. | Verfügbare Zeitfenster von der maximal gewünschten Dauer einer Trainingseinheit unterscheiden und bestehende Routinenwerte schützen. |
| `js/modules/settings/settings.js` | Einstellungsbereiche für Profil, Routine, Gewohnheiten, Sicherung und Wartung strukturiert. | Die Einstellungsseite klarer gliedern und Bedienbereiche besser auffindbar machen. |
| `schema/movehub-backup.schema.json` | Optionales Feld `data.routine.maxTrainingDurationMin` im Backup-Schema ergänzt. | Das Sicherungsformat dokumentieren und die neue Angabe schema-seitig abbilden; das Feld bleibt optional. |
| `tests/e2e.py` | Browserprüfungen für A/B/C-Prompt, Routinezeitlimit, mobile Darstellung und tatsächliche UI-Zustände angepasst; fehlerhafte/mehrdeutige Selektoren korrigiert; Playwright-Trace und Fehler-Screenshots ergänzt. | Die neuen Einstellungen und KI-Abläufe regressionsprüfen und Tests an die tatsächliche Oberfläche statt an veraltete Erwartungen anpassen. |
| `tests/requirements-ci.txt` | Neue CI-Abhängigkeitsdatei mit fest gepinnten Versionen `playwright==1.66.1` und `greenlet==3.5.6`. | Reproduzierbare Browser-Testumgebung sicherstellen. |
| `tests/run.mjs` | Logiktests für A/B/C-Kontext, Fitness-App-Filter, Nutzerentscheidung und Routinezeitlimit ergänzt; Test-Fixtures um tatsächliche App-Säulenzuordnungen korrigiert und doppelten Import entfernt. | Neue Anforderungen absichern und Testdaten/Syntax an die tatsächlichen Schnittstellen anpassen. |
| `tools/check.mjs` | Bei fehlgeschlagenen Teilprüfungen vollständige Standard- und Fehlerausgabe in den CI-Logs ausgeben. | Fehlerursachen statt nur verkürzter Fehlermeldungen sichtbar machen. |

## Funktionsumfang und Abgrenzung

**Neu bzw. angepasst**
- Einstellungsoberfläche für Profil, Alltagsroutine, Gewohnheiten, Sicherung und Wartung neu gegliedert.
- Optionale maximale Trainingsdauer in der Alltagsroutine; Validierung, Speicherung, Routinentext und Backup-Schema berücksichtigen das Feld.
- KI-Bericht mit getrennten Bereichen A (Stammdaten/Routine), B (aktueller Kontext/Fortschritt) und C (Gewohnheiten/tägliche Aufgaben).
- Fitness-Apps werden dynamisch als Trainingsquellen übergeben und können im Bericht separat abgewählt werden.
- KI-Workflow: zuerst vorhandene Workouts abgleichen; neue Apps/Workouts erst erwägen, wenn kein passender Treffer vorhanden ist; vor einem Plan-JSON die Nutzerentscheidung abwarten. Die Annahme/Verwerfung erfolgt im ChatGPT-Dialog; die App-Verwaltung in MoveHub bleibt manuell über die bestehende Apps-Verwaltung.
- ChatGPT-Einstieg auch bei aktivem Trainingsplan; fehlender Helferimport in der Trainingsansicht behoben.
- CI-Umgebung und Browserdiagnostik reproduzierbarer gemacht.

**Unverändert bzw. bewusst nicht erweitert**
- Keine neue exportierte Modul-Funktion und kein neuer Speicher-Store aus den Einstellungs-/KI-Ergänzungen.
- Datenbankversion bleibt 2; App-Version bleibt 1.2.5.
- Keine Änderung an Router, `js/app.js`, Kern-Modularchitektur oder Modulabhängigkeiten.
- Die produktive Apps-Seite und `js/modules/apps/` wurden nicht geändert; Anpassungen an Tests, die Apps prüfen, sind reine Testkorrekturen.
- Keine automatische App-Aufnahme oder zusätzliche Freigabeoberfläche in MoveHub; akzeptierte Apps werden weiterhin manuell über die bestehende Apps-Verwaltung ergänzt.
- Vorhandene Gewohnheits-, Wiegetag-, Sicherungs-, Wiederherstellungs- und Wartungsabläufe bleiben erhalten. Das neue Routinenfeld ist optional; ältere Backups bleiben ohne dieses Feld gültig.

## Merge- und Prüfstatus

- Pull Request: [#1](https://github.com/M0v3hub-hub/m0v3hub/pull/1), vollständig gemergt.
- Zielbranch: `main`.
- Merge-Commit: `7d9b9af18aaaff24873de178262bea778440c189`.
- CI-Lauf [50712545815](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50712545815) auf Implementierungscommit: **success**.
- CI-Lauf [50712741129](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50712741129) auf dem abschließenden PR-Branch-Commit vor dem Merge: **success**.
- Beide erfolgreichen Läufe meldeten Logiktests, Modulgrenzen, Konsistenz, Escaping und Browser-Tests als erfolgreich sowie „Alle Prüfungen bestanden“.
- Für den Merge-Commit selbst wurde bei der Abschlussprüfung kein eigener Push-Workflow-Lauf zurückgegeben. Daher wird hier kein separater CI-Erfolg für genau den Merge-Commit behauptet.
- Rückmeldung des Nutzers zum Android-Test: „sieht ganz gut aus“. Eine vollständige dokumentierte Geräte-Testmatrix liegt damit nicht vor.

## Verbleibende Einschränkungen

- Android-/Gerätetest ist nicht vollständig anhand einer Testmatrix dokumentiert; reale Geräte-/Browserkombinationen sind nicht durch CI abgedeckt.
- Der Fehlerartefakt-Upload ist konfiguriert, sein Verhalten bei einem absichtlich provozierten Workflow-Fehler wurde aber nicht separat verifiziert.
- Ein grüner CI-Lauf bestätigt die vorhandenen automatisierten Szenarien, nicht alle denkbaren Nutzungssituationen.

---

## Folgekorrekturen nach CI-Lauf 50710885665

Umsetzung: Commit `ecfc2f4` auf `agent/settings-ai-ui`.

### Geänderte Dateien

| Datei | Konkrete Änderung | Grund |
|---|---|---|
| `js/modules/plans/training.js` | Im aktiven Plan wird ein zusätzlicher Button „Mit ChatGPT planen“ mit dem bereits vorhandenen `data-g="open"` ergänzt. | Der ChatGPT-Einstieg war bisher nur im Zustand ohne aktiven Plan sichtbar. Das verhinderte den Zugriff auf den KI-Bericht, sobald ein Plan aktiviert war. |
| `tests/e2e.py` | Die 14-Tage-Prüfung prüft nun die Wochenübersicht und den Wechsel in die Folgewoche. Die Revisionsprüfung öffnet die Planverwaltung und prüft zusätzlich die gespeicherten aktiven/archivierten Datensätze in IndexedDB. | Die alte Prüfung erwartete eine nicht vorhandene wörtliche „14-Tage-Vorschau“ und suchte Archivdetails innerhalb eingeklappter Bereiche. |

### Neue bzw. unverändert gebliebene Funktionen

- Neu sichtbar: ChatGPT-Bericht kann auch bei vorhandenem aktivem Trainingsplan geöffnet werden; vorhandener KI-Dialog und bestehende Event-Verarbeitung bleiben unverändert.
- Test präzisiert: 14-Tage-Erreichbarkeit wird über die Wochen-Navigation geprüft, nicht über einen nicht existierenden statischen Text.
- Test präzisiert: Revision 1 muss als archivierter Datensatz gespeichert bleiben, Revision 2 muss der aktuelle Plan sein.
- Unverändert: Datenmodell, Datenbankversion, Plan-Import-/Revisionslogik, Router, Apps-Seite und Modularchitektur.

### Tests und Ergebnis

- CI-Lauf `50710885665`: Logiktests, Modulgrenzen, Konsistenz und Escaping erfolgreich; Browser-Tests fehlgeschlagen.
- Der Lauf bestätigte, dass der Apps-Test und die übrigen zuvor behobenen Prüfungen jetzt durchlaufen.
- Die drei oben beschriebenen Browserkorrekturen sind eingepflegt; der nächste CI-Lauf muss sie bestätigen.
- Keine Android-/Geräteprüfung durchgeführt.

### Offene Punkte

- Vollständigen CI-Lauf abwarten; weitere Fehler ausschließlich anhand des neuen Logs beheben.

---

## Folgekorrekturen nach CI-Lauf 50710397595

Umsetzung: Commit `4b298a1` auf `agent/settings-ai-ui`.

### Geänderte Dateien

| Datei | Konkrete Änderung | Grund |
|---|---|---|
| `js/modules/plans/training.js` | `safe` zusätzlich aus `core/format.js` importiert. | Die Heute-/Tagesansicht rief `safe()` zur Prüfung von App-Links auf, ohne die Funktion zu importieren. Das verursachte `ReferenceError: safe is not defined` und unterbrach das Rendern. |
| `tests/run.mjs` | Test-Fixture für die Workout-App-Liste um die tatsächlichen `pillar`-Werte ergänzt. | Der Prompt filtert absichtlich ausschließlich Apps der Säule `fitness`; die Testdaten hatten keine Säulenzuordnung und bildeten echte App-Datensätze nicht korrekt ab. |
| `tests/e2e.py` | App-Anzahl über `.apps-page .app-item` statt nur innerhalb der vier Säulenkarten geprüft. | Zwei der acht Standard-Apps sind bewusst nicht zugeordnet und erscheinen im separaten Bereich „Nicht zugeordnete Apps“. |

### Neue bzw. unverändert gebliebene Funktionen

- Behoben: App-URL-Prüfung in der Trainingsansicht verwendet jetzt den bereits bestehenden gemeinsamen URL-Validator.
- Korrigiert: Testdaten und DOM-Auswahl bilden die bestehende Apps-Architektur korrekt ab.
- Unverändert: Apps-Seite und ihre produktive Implementierung, Datenmodell, Datenbank und Modularchitektur.
- Unverändert: Planimport- und Aktivierungslogik; die Korrektur behebt den anschließenden Renderfehler.

### Tests und Ergebnis

- CI-Lauf `50710397595`: fehlgeschlagen.
- Bestanden: Modulgrenzen, Konsistenz und Escaping.
- Logiktest fehlgeschlagen: Fitness-App-Testdaten ohne `pillar: 'fitness'`; Ursache identifiziert und Test-Fixture korrigiert.
- Browserprüfungen fehlgeschlagen: App-Anzahl zählte nicht zugeordnete Apps nicht mit; Selektor korrigiert.
- Browserfehler `safe is not defined` identifiziert; fehlender Import in `training.js` ergänzt.
- Die Änderungen sind noch nicht durch einen nachfolgenden CI-Lauf bestätigt. Kein Test wird vor erfolgreichem Lauf als bestanden bezeichnet.

### Offene Punkte

- Vollständigen CI-Lauf abwarten und alle verbleibenden Fehler anhand des Logs beheben.
- Android-/Gerätetest bleibt separat offen.

---

# MoveHub – Changelog

## Korrekturen nach CI-Lauf 50710203824

### Geänderte Dateien

| Datei | Konkrete Änderung | Grund |
|---|---|---|
| `tests/run.mjs` | Den zweiten Import von `transferOverview` aus `report.js` entfernt; der erste Import bleibt bestehen. | Verhindert den Syntaxfehler „Identifier has already been declared“. |
| `tests/e2e.py` | App-Anzahl über `.pillars .pillar-body .app-item` geprüft; Test-App im Bearbeitungsmodus über den tatsächlichen App-Button selektiert; Planimport über den eindeutigen Buttonnamen „Plan importieren“ ausgelöst. | Die bisherigen Selektoren entsprachen nicht der tatsächlichen DOM-Struktur bzw. waren nicht eindeutig. |
| `tools/check.mjs` | Vollständige Standard- und Fehlerausgabe fehlgeschlagener Teilprüfungen ausgegeben. | Damit konkrete Ursachen in CI-Logs sichtbar sind. |
| `docs/CODEMAP.md` | Beschreibung von `report.js` auf die aktuelle A/B/C-Kontextstruktur angepasst. | Dokumentation an den tatsächlichen Code angepasst. |

### Neue bzw. unveränderte Funktionen

- Neu: aussagekräftigere CI-Fehlerausgaben.
- Korrigiert: reine Testselektoren und ein doppelter Testimport.
- Unverändert: produktive App-Funktionen, Datenhaltung und Modulverhalten.
- Unverändert: Apps-Seite und ihre Implementierung; es wurden nur Tests angepasst, die sie prüfen.

### Tests und Ergebnis

- CI-Lauf `50710203824`: fehlgeschlagen.
- Bestanden: Modulgrenzen, Konsistenz und Escaping.
- Noch fehlgeschlagen: Logiktests wegen doppeltem Import; Browserprüfung wegen App-Selektor und mehrdeutigem Planimport-Selektor.
- Diese Ursachen sind in den Folge-Commits `57aab1a` und `158e163` korrigiert.
- Ein erfolgreicher Folgelauf steht noch aus. Keine der neuen Korrekturen wird vor einem erfolgreichen Lauf als bestanden bezeichnet.

### Offene Punkte

- Vollständige CI-Prüfung erneut ausführen und Ergebnis dokumentieren.
- Falls weitere Fehler auftreten, ausschließlich die konkret nachgewiesenen Ursachen beheben.
- Android-/Gerätetest bleibt separat offen.

---

Hier stehen die sichtbaren Neuerungen des jeweiligen Entwicklungsstands. Der neueste Eintrag steht oben.

## Aktueller Arbeitsstand – MoveHub 1.2.5

### Entwicklungszweig `agent/settings-ai-ui` – umgesetzte Dateien

> Historischer Stand zum Zeitpunkt dieses Eintrags: Der Entwicklungszweig war implementiert, aber noch nicht gemergt. Die spätere Übernahme in `main` und der abschließende Prüfstatus sind im aktuellen Abschlussabschnitt am Anfang dieser Datei dokumentiert.

| Datei | Konkrete Änderung | Grund |
|---|---|---|
| `js/modules/settings/routine.js` | Tagesfenster responsiv gruppiert; optionales Feld `maxTrainingDurationMin` validiert und gespeichert, bestehende Routinenfelder beim Speichern erhalten | Verfügbare Zeit und gewünschte maximale Trainingsdauer trennen |
| `js/modules/settings/domain/habits.js` | Routinentext enthält maximale gewünschte Dauer | KI erhält die Angabe ohne separate Datenkopie |
| `js/modules/settings/settings.js` | Einstellungsbereiche strukturiert, Gruppen für Profil, Routine, Gewohnheiten, Sicherung und Wartung | Bedienbarkeit und Übersicht verbessern |
| `js/modules/settings/habits.js` | Gewohnheitskarten semantisch gruppiert; Funktionen und Handler unverändert | Neue Gestaltung ohne Funktionsverlust |
| `css/settings.css` | Responsive Gruppen, Tageskarten, Grid, Abstände und Hell-/Dunkel-Token über bestehende CSS-Variablen | UI-Prompt umsetzen |
| `js/modules/ai/chatgpt.js` | Erklärung im ChatGPT-Dialog auf drei Datenbereiche A/B/C aktualisiert | Nutzer sieht die neue Kontextgliederung direkt in der Übergabe |
| `js/modules/ai/domain/report.js` | Prompt 2.2; A/B/C-Datenbereiche, aktuelle Leistung/Gewicht in B, separat abwählbare dynamische Fitness-App-Liste, zweistufiger Workout-Abgleich | Saubere Trennung und expliziter Empfehlungs-/Entscheidungsablauf |
| `schema/movehub-backup.schema.json` | Optionales `data.routine.maxTrainingDurationMin` dokumentiert | Sicherungsformat transparent und rückwärtskompatibel halten |
| `docs/ARCHITEKTUR.md` | Routinenfeld im Datenmodell dokumentiert | Quelle der Daten dokumentieren |
| `tests/run.mjs` | Prüfungen für A/B/C, Fitness-App-Filter, Nutzerentscheidung und Routinezeitlimit ergänzt | Regressionen gezielt erkennen |
| `docs/BACKLOG.md` | S4/K5 auf implementiert gesetzt, Tests noch offen | Arbeitsstand nachhalten |
| `docs/TESTPROTOKOLL.md` | Ausstehende Testläufe ausdrücklich dokumentiert | Keine unbestätigten Testergebnisse |
| `tests/e2e.py` | Veraltete KI-Prompt-Erwartungen auf Version 2.2/A-B-C aktualisiert; Speichern der maximalen Trainingsdauer und mobile einspaltige Darstellung/Überlauf ergänzt | Browser-Regressionen für neue Funktion und Einstellungen-UI abdecken |
| `docs/ENTSCHEIDUNGEN.md` | E16/E17 dokumentiert | Datenfeld und Variante A festhalten |
| `docs/CHANGELOG.md` | Dieser Dateiüberblick | Vollständige Änderungsnachvollziehbarkeit |
| `docs/UEBERGABEPROMPT.md` | Branch und verbindlicher Funktionsumfang aktualisiert | Nächste Arbeit korrekt übergeben |
| `.github/workflows/tests.yml` | GitHub-Actions-Workflow für Push auf `agent/settings-ai-ui`, Pull Requests nach `main` und manuellen Start ergänzt; richtet Node.js 22, Python 3.12 und Playwright/Chromium ein und führt `node tools/check.mjs --e2e` aus | Automatische, reproduzierbare Ausführung der Logik-, Modulgrenzen-, Konsistenz-, Escaping- und Browser-Tests |

**Neue/angepasste Funktionen:** optionale Routinenangabe `maxTrainingDurationMin`; getrennte KI-Auswahl für aktuellen Leistungsstand und Fitness-Apps; A/B/C-Kontext im Bericht; verbindlicher zweistufiger Ablauf für Workout-Abgleich und Nutzerentscheidung. Es wurden keine neuen exportierten Modul-Funktionen und keine neuen Speicher-Stores angelegt.

**Unverändert gebliebene Funktionen und Bereiche:** Profil speichern, Tagesgewohnheiten abhaken/zurücknehmen, Wiegetage, Gewohnheitsvorlagen und App-Verknüpfungen, Datensicherung, Wiederherstellung, Speicher-Schutz, Bereinigung und lokales Zurücksetzen behalten ihre bisherigen Handler und Abläufe. `js/modules/apps/`, `js/modules/plans/`, `js/core/`, `js/app.js`, `js/home/`, Fortschritt, Datenbankversion 2 und die manuelle ChatGPT-Übergabe bleiben unverändert. Neue Routinenangabe ist optional; alte Backups bleiben lesbar.

## Vorheriger Arbeitsstand – MoveHub 1.2.5

> **Schwerpunkt: Trainingspläne und F2 – Einheiten verschieben**
>
> Die Apps-Seite wurde in diesem Arbeitsschritt nicht verändert.

### Neu für dich

- **Einheiten verschieben (F2):** Eine geplante Einheit kann auf ein anderes Datum verschoben werden.
- **Terminvorschläge aus deiner Alltagsroutine:** Wenn du in den Einstellungen Trainingsfenster hinterlegt hast, schlägt MoveHub passende Tage vor. Freie Zeitfenster werden bevorzugt; Tage ohne Training und bevorzugte Ruhetage werden berücksichtigt.
- **Mehrfaches Verschieben:** Eine erneut verschobene Einheit erscheint nur am zuletzt gewählten Zieltag – nicht zusätzlich an früheren Verschiebetagen.
- **Wochenübersicht in „Pläne“:** Die Woche lässt sich tageweise ansehen; der ausgewählte Tag zeigt seine Einheiten und deren Status.
- **Status auf einen Blick:** Geplant, erledigt, ausgefallen, teilweise erledigt, verschoben und Ruhetag werden unterscheidbar dargestellt.
- **Rückmeldung zu Einheiten:** Einheiten lassen sich als erledigt oder ausgefallen markieren; eine gespeicherte Rückmeldung kann geändert werden.
- **Planverwaltung:** Aktive und weitere gespeicherte Pläne werden getrennt dargestellt. Pläne lassen sich unter anderem aktivieren, pausieren, abschließen, abbrechen, archivieren und exportieren.
- **Revisionen und Verlauf:** Beim Ersetzen durch eine höhere Planrevision bleibt die vorherige Fassung archiviert. Frühere Fassungen können im Verlauf eingesehen bzw. exportiert werden.
- **Plan als neue Phase wiederverwenden:** Ein gespeicherter Plan kann als neuer geplanter Plan übernommen werden, ohne die bisherige Historie zu überschreiben.

### Technische und dokumentarische Änderungen

- Verschiebe- und Terminvorschlagslogik in der Plankalender-Domäne ergänzt bzw. erweitert.
- Bedienoberfläche und Darstellung der Pläne angepasst.
- Automatisierte Prüfungen für F2 ergänzt: Verschiebung auf den Zieltag, erneutes Verschieben und Priorisierung passender Terminvorschläge.
- Bedienungsanleitung, Testprotokoll, Codemap, Leitlinien, Entscheidungen, Backlog und Übergabedokumentation aktualisiert.
- Entwicklungsregel festgehalten: Architekturänderungen müssen vor der Umsetzung mit Zweck, Auswirkungen und ausdrücklicher Zustimmung abgestimmt werden.

### Nicht geändert

- **Apps-Seite:** in diesem Arbeitsschritt bewusst nicht angefasst.
- **App-Version:** bleibt bei 1.2.5; es wurde keine neue Release-Version vergeben.

### Teststatus

`node tests/run.mjs` wurde im Arbeitsverzeichnis ausgeführt. Alle enthaltenen automatisierten Logikprüfungen liefen erfolgreich durch, einschließlich der drei F2-Prüfungen. Ein erfolgreicher Browser-Ende-zu-Ende-Test ist damit nicht belegt.

---

## Frühere Versionen

Ältere Versionshistorie siehe [Änderungen 1.1](AENDERUNGEN-1.1.md) und die jeweiligen Abschnitte „Neu in Version …“ im [Testprotokoll](TESTPROTOKOLL.md).


## Folgekorrekturen nach CI-Lauf 50711294673 (21.12.2026)

- **CI-Ergebnis:** Logiktests, Modulgrenzen, Konsistenz und Escaping erfolgreich. Im Browser-Test schlug die ChatGPT-Berichtserwartung fehl, weil das Einzelprotokoll (`logsRaw`) standardmäßig bewusst deaktiviert ist; außerdem war der Reset-Dialog (`details.settings-reset`) im Test geschlossen, sodass der darin liegende Hinweis und Button nicht sichtbar waren.
- **Browserprüfung ChatGPT:** Prüft nun die standardmäßig enthaltene Trainingszusammenfassung. Nach Abwahl des Abschnitts „Trainingszusammenfassung“ wird geprüft, dass diese Zusammenfassung vollständig aus dem Bericht verschwindet. Die bestehende Datenschutz- und Abschnittslogik bleibt unverändert.
- **Browserprüfung Zurücksetzen:** Öffnet vor der Sichtbarkeits- und Funktionsprüfung den vorhandenen Bereich „Lokale Daten zurücksetzen“. Es wurde keine Produktfunktion geändert.
- **Geänderte Dateien:** `tests/e2e.py` – nur die beiden fehlerhaften Browserprüfungen an das tatsächliche UI-/Standardverhalten angepasst; Produktionscode unverändert. `docs/CHANGELOG.md` und `docs/TESTPROTOKOLL.md` – Ursachen, Korrekturen und ausstehender CI-Status dokumentiert.
- **Unverändert:** `js/modules/ai/`, `js/modules/settings/`, Datenmodell, Modulgrenzen und Apps-Seite.
- **Tests:** Im CI-Lauf 50711294673 waren Logik, Modulgrenzen, Konsistenz und Escaping erfolgreich; Browserprüfung fehlgeschlagen. Die Korrekturen sind eingespielt; erneuter CI-Nachweis steht aus. Android-/Gerätetest nicht durchgeführt.


## Weitere Browser-Testkorrektur nach CI-Lauf 50711611479 (21.12.2026)

- **CI-Ergebnis:** Logik-, Modulgrenzen-, Konsistenz- und Escaping-Prüfungen erfolgreich. Die zuvor fehlerhaften ChatGPT- und Zurücksetzen-Prüfungen sind nun erfolgreich. Der Browser-Test lief bis in den Desktop-/Ruhetag-Abschnitt; dort traf ein weiterer mehrdeutiger Selektor `[data-t=imp-new]` zwei vorhandene Schaltflächen (Import-Aktion und Plus-Schaltfläche).
- **Korrektur:** `tests/e2e.py` verwendet im Desktop-Test jetzt den eindeutigen Buttonnamen „Plan importieren“, wie bereits an anderer Stelle im Test.
- **Geänderte Datei:** `tests/e2e.py` – eindeutiger Selektor für den Desktop-Test; keine Produktionsfunktion geändert.
- **Unverändert:** Produktionscode, Architektur, Datenmodell und Apps-Seite.
- **Tests:** Lauf 50711611479: alle bis zur Desktop-Importstelle erreichten Browserprüfungen erfolgreich; Gesamtlauf wegen Selektor-Mehrdeutigkeit fehlgeschlagen. Neuer CI-Nachweis ausstehend; Android-/Gerätetest nicht durchgeführt.


## Abschluss der CI-Fehlerkorrekturen (21.12.2026)

- **Erfolgreicher CI-Lauf:** [50711828706](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50711828706), Commit `802deea0f7f6dfe94a629c05f5dc4dc823d64228`, Ergebnis `success`.
- **Geänderte Dateien in dieser Korrekturrunde:**
  - `tests/e2e.py` – Berichtstest an das bewusst standardmäßig deaktivierte Einzelprotokoll angepasst; stattdessen wird die Trainingszusammenfassung geprüft und nach Abwahl deren Entfernung. Vor der Reset-Prüfung wird der eingeklappte Bereich „Lokale Daten zurücksetzen“ geöffnet. Der Desktop-Test nutzt für den Planimport den eindeutigen Buttonnamen statt eines Selektors, der zwei Buttons trifft. Kommentare erläutern die Testannahmen.
  - `docs/CHANGELOG.md` – Ursachen, konkrete Korrekturen, Dateiliste, unveränderte Bereiche und abschließendes CI-Ergebnis dokumentiert.
  - `docs/TESTPROTOKOLL.md` – Fehlerverlauf und finalen erfolgreichen Prüflauf dokumentiert.
- **Neue Funktionen:** keine.
- **Unverändert:** Produktionscode, UI-Funktionen, Datenmodell, Architektur, Modulgrenzen und Apps-Seite. `main` blieb unberührt.
- **Tests:** GitHub Actions meldet Logiktests, Modulgrenzen, Konsistenz, Escaping und Browser-Tests sämtlich erfolgreich; Gesamtergebnis `success`.
- **Offen:** Android-/Gerätetest und reale Darstellung auf dem Nutzergerät sind weiterhin nicht durchgeführt.


## CI-Workflow-Stabilisierung (21.12.2026)

### Ziel und Umsetzung

Der GitHub-Actions-Workflow wurde stabilisiert, ohne MoveHub-Fachfunktionen oder die App-Architektur zu ändern. Ziel war eine reproduzierbarere Testumgebung, keine unnötigen Abbrüche laufender Prüfungen und verwertbare Browserdiagnosen bei künftigen Fehlern.

### Vollständige Liste der geänderten Dateien

| Datei | Konkreter Änderungsinhalt | Grund |
|---|---|---|
| `.github/workflows/tests.yml` | Runner auf `ubuntu-24.04` festgesetzt; Checkout v7, Setup Node v7, Setup Python v7 und Upload Artifact v7 jeweils über konkrete Commit-SHAs eingebunden; Node.js `22.24.0` und Python `3.12.16` festgesetzt; Concurrency auf `cancel-in-progress: false` geändert; Fehlerartefakt-Upload mit sieben Tagen Aufbewahrung ergänzt; Timeout auf 30 Minuten gesetzt. | Verhindert ungeplante Tool-/Runner-Wechsel, Node-20-Action-Warnungen und Abbruch eines laufenden Tests durch einen Folge-Push. Sichert bei Fehlern Diagnosematerial. |
| `tests/requirements-ci.txt` | Neue Datei mit festen Versionen `playwright==1.66.1` und `greenlet==3.5.6`. | Die zuvor ungebundene Playwright-Installation konnte sich bei späteren Läufen unbemerkt ändern. |
| `tests/e2e.py` | Playwright-Trace-Aufzeichnung aktiviert; Ausgabeordner über `MOVEHUB_TEST_RESULTS` steuerbar; bei fehlgeschlagenen Prüfungen Screenshot `failure.png` und Trace `playwright-trace.zip`; Exit-Handler versucht dieselben Diagnosen auch bei unerwarteten Python-Ausnahmen zu sichern und beendet den lokalen Testserver. | Browserfehler sollen künftig reproduzierbar analysiert werden können, statt nur einen Timeout-Text zu liefern. |
| `docs/CHANGELOG.md` | Stabilisierung, vollständige Dateiliste, Gründe, Testergebnis und offene Grenzen dokumentiert. | Dauerhafte, nachvollziehbare Änderungsübersicht. |
| `docs/TESTPROTOKOLL.md` | Neue CI-Konfiguration, Testlauf, Ergebnisse und nicht abgedeckte Punkte dokumentiert. | Prüfstatus und Grenzen der Testabdeckung nachvollziehbar halten. |

### Neue Funktionen

Keine neuen MoveHub-Funktionen und keine neuen exportierten Modul-Funktionen. Ergänzt wurden ausschließlich CI-Konfiguration, Testabhängigkeits-Pinning und Browserdiagnostik.

### Unverändert gebliebene Funktionen und Bereiche

- MoveHub-Anwendungslogik, UI, Navigation, Datenmodell und Datenbankversion.
- Sämtliche bestehenden Logik-, Modulgrenzen-, Konsistenz-, Escaping- und Browserprüfungen samt ihrer Reihenfolge.
- Apps-Seite und `js/modules/apps/`.
- Trainingsplan-, Einstellungs-, KI-, Fortschritts- und Startseitenmodule.
- `main` und die Release-Version 1.2.5.

### Tatsächlich ausgeführte Tests

- GitHub-Actions-Lauf [50712545815](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50712545815), Commit `acdf4a9d42803e4ceabc4372f5065935d8a61db5`: Gesamtergebnis **success**.
- `OK Logik-Tests`
- `OK Modulgrenzen`
- `OK Konsistenz`
- `OK Escaping`
- `OK Browser-Tests`
- Abschlussmeldung: **Alle Prüfungen bestanden**.
- Setup der festgelegten Python-Abhängigkeiten erfolgreich; Playwright `1.66.1` und Greenlet `3.5.6` wurden installiert.
- In diesem Lauf keine Node-20-Deprecation-Warnung mehr.
- Der Diagnose-Upload wurde bei diesem erfolgreichen Lauf erwartungsgemäß übersprungen; der Uploadpfad bei einem absichtlich provozierten Fehler wurde noch nicht separat getestet.

### Offene Punkte und Einschränkungen

- Android-/Gerätetest und reale Darstellung auf dem Nutzergerät sind weiterhin nicht Bestandteil dieser CI.
- Das Verhalten des Artefakt-Uploads bei einem tatsächlichen Fehler ist konfiguriert, aber noch nicht durch einen absichtlich fehlschlagenden Workflow-Lauf verifiziert.
- Ein grüner CI-Lauf belegt die vorhandenen automatisierten Prüfungen auf dem festgesetzten Ubuntu-Runner, nicht die Fehlerfreiheit aller denkbaren Geräte- und Nutzungsszenarien.


## Release 1.2.6 – Service-Worker-Cache erneuern (21.12.2026)

### Ziel und Umsetzung
Nach dem Merge der globalen Darstellungseinstellung und der Apps-Designanpassung blieben auf der installierten PWA die alten Oberflächen sichtbar. Ursache: Die App-Dateien wurden weiterhin unter dem unveränderten Service-Worker-Cache-Namen `movehub-1.2.5` bereitgestellt. Dadurch konnte der Browser die alten CSS- und JavaScript-Dateien aus dem bestehenden Cache weiterverwenden.

Das Patch-Release 1.2.6 erhöht die App-Version und den Service-Worker-Cache-Namen gemeinsam. Beim Update installiert der Browser damit einen neuen Cache mit den aktuellen Dateien. Die bestehende Update-Benachrichtigung („Neue Version verfügbar“ / „Jetzt aktualisieren“) übernimmt den Wechsel. Datenbank, IndexedDB-Inhalte und fachliche Funktionen werden nicht verändert.

### Vollständige Liste der geänderten Dateien

| Datei | Konkreter Änderungsinhalt | Grund |
|---|---|---|
| `js/core/version.js` | App-Versionskonstante von `1.2.5` auf `1.2.6` erhöht. | Die im Projekt geführte App-Version muss dem Release entsprechen. |
| `sw.js` | Cache-Kennung von `movehub-1.2.5` auf `movehub-1.2.6` erhöht; die bestehende Asset-Dateiliste bleibt unverändert. | Ein neuer Cache erzwingt die Installation der aktuellen App-Dateien und entfernt beim Aktivieren den alten Cache. |
| `docs/BEREITSTELLUNG.md` | Veraltete Anweisung zur manuellen Änderung einer Versionskonstante in `js/app.js` ersetzt. Dokumentiert nun `tools/release.mjs`, die synchronisierte Versionierung und das Aktualisieren einer installierten PWA. | Release-Ablauf und tatsächliche Projektstruktur wieder in Übereinstimmung bringen. |
| `docs/CHANGELOG.md` | Ursache, Lösung, Dateiliste, unveränderte Funktionen, Prüfstatus und offene Geräteprüfung ergänzt. | Release dauerhaft nachvollziehbar dokumentieren. |
| `docs/TESTPROTOKOLL.md` | Cache-Update-Prüfungen und noch ausstehende CI-/Android-Prüfungen ergänzt. | Verifizieren, dass die App nicht nur auf GitHub, sondern auch in der installierten PWA aktualisiert wird. |

### Neue bzw. angepasste Funktionen
- Keine neue fachliche Funktion.
- Angepasst: Release 1.2.6 verwendet einen neuen Service-Worker-Cache und kann dadurch die bereits vorhandenen aktuellen App-Dateien installieren.
- Die bestehende Update-Anzeige und der Ablauf über „Jetzt aktualisieren“ bleiben unverändert.

### Unverändert gebliebene Funktionen und Daten
- Keine Änderung an HTML, CSS, App-Logik, Einstellungen, Apps-Seite oder Navigation.
- Keine Änderung an Datenbankversion, IndexedDB-Speichern, Sicherungsformaten oder persönlichen Daten.
- Die Asset-Dateiliste in `sw.js` bleibt unverändert.
- Der Update-Ablauf bleibt: neue Version installieren, auf ausdrückliche Nutzeraktion warten, anschließend den neuen Service Worker aktivieren und die Seite neu laden.

### Tests und Ergebnis
- Das Release-Werkzeug `tools/release.mjs 1.2.6` wurde mit der vorhandenen Release-/Service-Worker-Logik in einer lokalen Validierungsstruktur ausgeführt. Es erzeugte `VERSION = '1.2.6'` und `const V='movehub-1.2.6'`; `tools/sync-sw.mjs --check` meldete `OK Dateiliste in sw.js ist aktuell`. Die Validierungsstruktur bildet die im aktuellen `sw.js` aufgeführte Asset-Dateiliste ab; sie ersetzt keinen vollständigen Testlauf im Repository.
- Der vollständige Repository-Testlauf `node tools/check.mjs` bzw. `node tools/check.mjs --e2e` ist für diesen Release-Branch noch durch CI zu bestätigen.
- Offen: Update auf einem echten Android-Gerät bzw. in der installierten PWA prüfen; sicherstellen, dass der Hinweis erscheint, die App neu startet und die persönlichen Daten erhalten bleiben.

## Fortschritt: Vier Bereiche und Ausschluss von Gesundheitsdaten (21.12.2026)

### Ziel und Umsetzung

Die Fortschrittsseite wird innerhalb des bestehenden Moduls `progress` in vier farbige Bereiche gegliedert: Fitness (volle Breite), Health und Nutrition (nebeneinander auf größeren Bildschirmen) sowie Motivation (volle Breite). Auf schmalen Bildschirmen stehen die vier Bereiche untereinander. Die Säulenfarben bleiben in Hell- und Dunkelmodus identisch.

Die Funktionsdaten stammen ausschließlich aus bereits vorhandenen Speichern und Schnittstellen. Neu sichtbar werden: Fortschritt des aktiven Plans nur über bis zum heutigen Tag fällige Pflichteinheiten, Gesamtzahl abgeschlossener Trainingseinheiten, ausdrücklich abgeschlossene Pläne, eine Abschlusschronik anhand von `loggedAt` sowie tatsächlich gespeicherte Gewohnheits-Abhakungen. Die Körperentwicklung nutzt nur vorhandene Gewichtseinträge. Gewohnheitsverläufe werden nicht aus dem aktuellen Zustand rekonstruiert.

**Gesundheitsdaten werden nicht mehr dokumentiert oder an ChatGPT übergeben.** Die Eingaben für Schmerzen/Beschwerden und Krankheit sowie Gesundheitsnotizen, medizinische Freigaben, Sicherheitsnotizen und entsprechende KI-Berichtsabschnitte entfallen. Beim Start werden die bekannten alten Gesundheitsfelder aus den bestehenden Profil-, Plan-, Protokoll- und Anpassungsdatensätzen sowie die zugehörigen Phasenfreigabe-Metadaten entfernt. Das Trainingsniveau bleibt als eigenständige Profilangabe verfügbar. Die Gewohnheitshistorie wird über eine minimale, rein lesende Funktion an Fortschritt übergeben; es gibt keinen Schreibzugriff von Fortschritt auf Einstellungen.

### Vollständige Liste der geänderten Dateien

| Datei | Konkreter Änderungsinhalt | Grund |
|---|---|---|
| `js/modules/progress/history.js` | Fortschrittsseite in die vier Säulen gegliedert. Aktiver Plan mit bisher fälligen Pflichteinheiten, Abschlussquote und Phase; Gesamtzahl erledigter Einheiten; Abschlusschronik mit vorhandenem tatsächlichem Zeitstempel `loggedAt`; abgeschlossene Pläne; Gewichtsdaten; tatsächlich gespeicherte Gewohnheits-Abhakungen; Ziele, Meilensteine und vorhandene Erkenntnisse integriert. Vorhandene Gewichtseingabe, Einzelwert-Löschung, Bereinigung, Gewichtsdiagramm, Minutenchart und Planänderungshistorie bleiben erhalten. | Gewünschte neue Informationsarchitektur und Fortschrittskennzahlen innerhalb des bestehenden Moduls umsetzen, ohne bisherige Gewichts- und Verlaufsfunktionen zu verlieren. |
| `css/progress.css` | Vier Bereichsflächen mit den fest vorgegebenen Farben, responsives 2-Spalten-Layout für Health/Nutrition, volle Breite für Fitness/Motivation, mobile Stapelung, kontrastierende Innenflächen und mindestens 48 px hohe Schaltflächen ergänzt. Farben werden unabhängig vom globalen Theme fest beibehalten. | Das gewünschte mobile-first Säulenlayout in Hell und Dunkel konsistent gestalten. |
| `js/modules/plans/training.js` | Lesende Funktionen `progressSnapshot` und `completedPlanHistory` ergänzt. `progressSnapshot` zählt nur bis zum Stichtag tatsächlich fällige, nicht-optionale Einheiten und berücksichtigt den bestehenden Verschiebungs-/Anpassungskalender; vor Planstart bleibt der Zähler null. Plan- und Protokolllesezugriffe bereinigen bekannte Gesundheitsfelder. Dedizierte Schmerz-/Krankheitsfelder aus der Rückmeldung, entsprechende Hinweise und Sicherheits-/Freigabefelder aus der Anzeige und aus importierten/gespeicherten Plänen entfernt. Beim Start und direkt nach einer Sicherungswiederherstellung werden bekannte Altbestände in den bestehenden Stores bereinigt. | Korrekte Planfortschrittsdaten bereitstellen und die nicht mehr gewünschten Gesundheitsdaten aus Erfassung, Speicherung, Anzeige und Altbestand entfernen. |
| `js/modules/plans/index.js` | `progressSnapshot`, `completedPlanHistory` und `purgeHealthData` über die bestehende öffentliche Pläne-Schnittstelle exportiert. | Fortschritt darf Planhistorie lesen; wiederhergestellte Altbestände können ohne direkte Modulabhängigkeit bereinigt werden. |
| `js/modules/plans/domain/progression.js` | Schmerz- und Krankheitsfelder aus Progressionsentscheidungen entfernt; alte entsprechende Felder beeinflussen neue automatische Vorschläge nicht mehr. | Keine Gesundheitsangaben mehr für die Trainingssteuerung verwenden. |
| `js/modules/settings/habits.js` | `getHabitHistory` ergänzt. Die Funktion gibt ausschließlich Gewohnheits-ID, Name, Kategorie, Typ sowie vorhandene Abhakungsdaten zurück; sie verändert keine Daten. | Historische Gewohnheitsdokumentation für Fortschritt bereitstellen, ohne Einstellungen oder Daten zu verändern. |
| `js/modules/settings/personal.js` | `getHabitHistory` weitergereicht; alte Profilfelder `healthNotes` und `notes` aus dem KI-Profilkontext herausgefiltert. | Die bestehende Schnittstelle aus Einstellungen nutzen und alte Gesundheits-/Freitextnotizen nicht an ChatGPT übergeben. |
| `js/modules/settings/index.js` | Lesende Gewohnheitshistorie über die öffentliche Einstellungs-Schnittstelle exportiert. | Die Startzusammensetzung kann die Funktion über die bestehende Modulgrenze übergeben. |
| `js/modules/settings/settings.js` | Freies Profilnotizfeld entfernt; beim Start und nach Backup-Wiederherstellung werden vorhandene `healthNotes` und allgemeine Profilnotizen gelöscht. Nach Wiederherstellung wird zusätzlich die Pläne-Bereinigungsfunktion aufgerufen. | Kein Profilfeld mehr für Gesundheits- oder unstrukturierte medizinische Angaben anbieten und Altbestände nicht durch ältere Sicherungen erneut speichern. |
| `js/app.js` | Minimierte Funktion `getHabitHistory` an `initProgress` übergeben; `purgeHealthData` als Bereinigungs-Callback an Einstellungen übergeben. Startbereinigungen werden vor der ersten Anzeige abgewartet. | Lesende Gewohnheitsübergabe und sofortige Bereinigung nach Wiederherstellung ohne direkte Modulabhängigkeit sicherstellen. |
| `js/modules/ai/domain/report.js` | Gesundheitsabschnitte aus der Auswahl und Zusammenfassung entfernt. Vor jedem Prompt werden Profilnotizen, bekannte Gesundheitsfelder aus Protokollen, medizinische Planfelder und gesundheitsbezogene Anpassungen zusätzlich herausgefiltert. Das Planformat enthält keine medizinischen Freigabefelder mehr. | Sicherstellen, dass bekannte alte Gesundheitsdaten auch dann nicht in den KI-Bericht gelangen, wenn ein Altbestand oder ein nicht bereinigtes Objekt übergeben wird. |
| `js/modules/ai/chatgpt.js` | Gesundheitsbezogene Auswahl-/Markierungslogik entfernt; Datenschutztext stellt klar, dass Krankheiten, Beschwerden und körperliche Einschränkungen nicht erfasst und nicht an ChatGPT übergeben werden. | Die Oberfläche muss den tatsächlichen Ausschluss korrekt darstellen. |
| `js/modules/progress/domain/facts.js` | Erkenntnis aus Schmerz- und Krankheitsprotokollen entfernt; Gewichts- und Trainingsfakten bleiben erhalten. | Keine Gesundheitsauswertung auf der Fortschrittsseite erzeugen. |
| `tests/run.mjs` | Tests aktualisiert: alte Gesundheitsfelder dürfen Progressionsentscheidungen nicht beeinflussen, nicht in KI-Zusammenfassungen gelangen und werden auch aus alten Profil-/Plan-/Protokoll-/Anpassungsobjekten im Prompt entfernt. | Regressionen beim Ausschluss der Gesundheitsdaten verhindern. |
| `tests/e2e.py` | Browserprüfungen für den Ausschluss medizinischer Phasenfreigaben, bereinigte Planimporte und migrierte Altbestände (Plan, Protokoll, Anpassung, Profil), die vier Fortschrittsbereiche, exakte Säulenfarben, Desktop-Anordnung, mobilen Überlauf, identische Farben im Dunkelmodus sowie die historische Gewohnheitsanzeige und ihren reinen Lesezugriff ergänzt/angepasst. | Datenbereinigung, Oberfläche und die unabhängige Read-only-Übergabe im Browser prüfen. |
| `docs/CHANGELOG.md` | Ziel, Funktionsumfang, vollständige Dateiliste, Änderungsgründe, erhaltene Funktionen und offene Prüfungen dokumentiert. | Vollständige und nachvollziehbare Änderungsdokumentation. |
| `docs/TESTPROTOKOLL.md` | Neue Logik- und Browserprüfungen, die tatsächlich erfolgreichen CI-Läufe sowie die noch offenen Android-/PWA-Prüfungen dokumentiert. | Tatsächliche Testergebnisse und manuelle Restprüfungen klar trennen. |
| `docs/CODEMAP.md` | Generierten Schnittstellenkatalog aktualisiert: neue Fortschritts- und Gewohnheitshistorie-Exporte aufgenommen, entfallenen KI-Gesundheitsexport entfernt. | Automatische Modulübersicht muss mit den tatsächlichen öffentlichen Schnittstellen übereinstimmen. |

### Neue bzw. angepasste Funktionen

- Neu: `progressSnapshot(date)` – aktive Planquote aus bis zum Stichtag fälligen Pflichteinheiten, inklusive bestehender Verschiebungen und bestätigter Anpassungen.
- Neu: `completedPlanHistory()` – ausschließlich Pläne mit Status `completed`, inklusive gespeichertem Abschlusszeitpunkt.
- Neu: `getHabitHistory()` – minimierter, rein lesender Snapshot bereits vorhandener Gewohnheits-Abhakungen.
- Neu: Fortschrittschronik abgeschlossener Trainingseinheiten auf Basis des gespeicherten `loggedAt`-Zeitpunkts. Einträge ohne tatsächlichen Zeitstempel werden nicht mit einem erfundenen Zeitpunkt ergänzt.
- Angepasst: Gesundheits- und Krankheitsdokumentation, medizinische Planfreigaben und deren KI-Übertragung vollständig entfernt.
- Angepasst: Fortschrittsseite in vier farbige Säulen gegliedert.

### Unverändert gebliebene Funktionen und Daten

- Bestehende Gewichtseinträge und -speicherung, Tagesaggregation, Diagramm, Gewichtseingabe, Einzellöschung und Bereinigung bleiben bestehen.
- Vorhandene Trainingsminuten-Chart, Trainingsrückmeldungen zu Status/Belastungsgefühl/Dauer, Tennisprotokoll, Planänderungshistorie, Ziele und Meilensteine bleiben erhalten. Es wird keine neue Pace-, Distanz-, Intensitäts-, Kalorien- oder Makroanalyse ergänzt.
- Gewohnheitsdaten werden nur gelesen. Fortschritt kann Gewohnheiten oder Abhakungen nicht anlegen, bearbeiten oder löschen.
- Keine neuen Datenbank-Stores, Datenfelder, Migrationen, Abhängigkeiten oder Architekturänderungen. Die Bereinigung verwendet die bestehenden Stores.
- Die Apps-Seite, ihre Funktionen und andere Fachmodule außerhalb der ausdrücklich beschriebenen kleinen Schnittstellen-/Datenflussanpassungen bleiben unverändert.

### Tests und Ergebnis

- **Erfolgreiche CI-Läufe:** GitHub Actions „MoveHub Tests“ Lauf **#53** (Run-ID `50916047040`, Code-Commit `5ec36812ff5ce2784a2a9eca44f4c08dcc6ea478`) und Lauf **#60** (Run-ID `50917571416`, Code-/Test-Commit `4ede2fd3edec13f4451ed79e34758614efaad162`). Beide Läufe meldeten `success`.
- Lauf #60 prüfte zusätzlich die neue Browserprüfung der historischen Gewohnheitsanzeige und den Nachweis, dass das Lesen die gespeicherten Abhakungen nicht verändert.
- Ergebnis des vollständigen Befehls `node tools/check.mjs --e2e` in Lauf #60: `OK Logik-Tests`, `OK Modulgrenzen`, `OK Konsistenz`, `OK Escaping`, `OK Browser-Tests`, abschließend `Alle Prüfungen bestanden`.
- Die Browserprüfungen bestätigen auch die vier Fortschrittsbereiche, die exakten Säulenfarben, Desktop-Zweispaltenlayout, mobilen Überlauf, unveränderte Säulenfarben im Dark Mode, den Wegfall medizinischer Phasenfreigaben, bereinigte Planimporte und das Entfernen alter Profilnotizen.
- Nach Lauf #60 wurde ausschließlich die Dokumentation präzisiert (Commit `7471510a847038c8655f5937062629ba45e5657e`); dieser reine Dokumentations-Folgecommit wurde nicht separat erneut getestet.
- Nicht durch CI ersetzbar: Sichtprüfung auf einem realen Android-Gerät und Prüfung der tatsächlichen PWA-Aktualisierung.

### Offene Punkte und Grenzen

- Gewohnheitshistorie zeigt ausschließlich vorhandene Abhakungen. Wenn keine historischen Abhakungen gespeichert sind, wird kein Verlauf aus dem heutigen Aktiv-/Inaktiv-Status erfunden.
- Die Health-Säule verwendet ausschließlich bereits gespeicherte Gewichtsdaten; es entsteht kein Gesundheits- oder medizinischer Score.
- Der Abschlussverlauf zeigt nur Einheiten mit vorhandenem `loggedAt`-Zeitstempel; alte Einträge ohne diesen Zeitstempel erscheinen nicht in dieser Chronik.
- Die Gesamtzahl erledigter Einheiten zählt alle abgeschlossenen Protokolleinträge einschließlich manuell erfasstem Tennis. Die aktive Planquote zählt dagegen ausschließlich Pflichttermine des aktiven Plans.
- Allgemeine Trainingsnotizen bleiben lokale Trainingsnotizen; sie werden nicht als Rohkommentar an ChatGPT übertragen. Freitext kann grundsätzlich beliebige Inhalte enthalten und wird nicht automatisch medizinisch interpretiert.
- Android-/PWA-Gerätetest steht noch aus.


## Einstellungen: Darstellung verschieben und lokales Feedback (21.12.2026)

### Ziel und Umsetzung
- Die Auswahl Hell/Dunkel/Systemeinstellung wurde aus dem oberen Einstellungsbereich entfernt und in den bestehenden Datensicherungsbereich direkt vor dessen Speichern-Schaltfläche verschoben. Speicherung und sofortige globale Theme-Anwendung bleiben unverändert.
- Am Ende der Einstellungsseite gibt es einen standardmäßig eingeklappten Bereich „Feedback & Weiterentwicklung“.
- Feedback kann als Fehler/Bug, Verbesserung, Feature-Wunsch oder Beobachtung angelegt werden. Jeder Eintrag enthält Titel, Beschreibung, Status, Erstellungs- und Änderungszeitpunkt.
- Einträge können bearbeitet und gelöscht werden. Der Status kann Offen, In Bearbeitung oder Erledigt sein.
- Speicherung ausschließlich lokal im bestehenden IndexedDB-Metadatenspeicher (meta, Schlüssel feedbackEntries). Kein neuer Store, keine Migration, keine externe Übertragung, kein GitHub-Zugriff und keine Abhängigkeit.
- Separater JSON-Export im Format movehub-feedback enthält ausschließlich Feedback-Einträge sowie Export-/App-Metadaten. Export löscht keine lokalen Einträge und enthält keine Profil-, Trainings-, Gewichts- oder sonstigen MoveHub-Daten.
- Eine normale MoveHub-Backup-Wiederherstellung erhält die bereits lokal vorhandenen Feedback-Einträge. Das vollständige Zurücksetzen lokaler MoveHub-Daten entfernt sie wie die übrigen lokalen Daten.

### Vollständige Liste der geänderten Dateien

| Datei | Konkreter Änderungsinhalt | Grund |
|---|---|---|
| js/modules/settings/settings.js | Darstellungsblock innerhalb des bestehenden Einstellungsformulars direkt vor den Speichern-Button verschoben. Feedback aus meta/feedbackEntries lesen und als eingeklappten letzten Bereich darstellen. Erstellen, Bearbeiten, Löschen, Statuspflege und separaten JSON-Export ergänzt. Bestehende Feedback-Einträge werden bei einer Backup-Wiederherstellung erhalten; vollständiger Reset löscht sie über die vorhandene Datenbank-Resetfunktion. | Feedback ohne neue Datenbankstruktur und ohne Cloud-Dienst erfassen; vorhandene Darstellungseinstellung an die gewünschte Position verschieben. |
| css/settings.css | Zurückhaltende Gestaltung des Feedback-Details-Bereichs, der Eintragsliste, Statusanzeige und mobil umbrechenden Aktionen ergänzt. | Der Bereich soll am Seitenende unaufdringlich bleiben und auf schmalen Displays bedienbar sein. |
| tests/e2e.py | Browserprüfungen für Position der Darstellungsauswahl, standardmäßig eingeklappten letzten Feedback-Bereich, Erstellen, Anzeige nach Rendern, Bearbeiten, Status, isolierten JSON-Export und Löschen ergänzt. | Tatsächliche Benutzerabläufe und Exportumfang automatisiert absichern. |
| docs/CHANGELOG.md | Diesen Abschnitt mit vollständiger Dateiübersicht, Gründen, Funktionsabgrenzung und Teststatus ergänzt. | Änderungen nachvollziehbar und vollständig dokumentieren. |
| docs/TESTPROTOKOLL.md | Testziele und tatsächliche CI-Ergebnisse dieses Änderungspakets ergänzen, sobald der Lauf abgeschlossen ist. | Testnachweise und offene Einschränkungen transparent halten. |

### Neue und unverändert gebliebene Funktionen
- Neu: lokales Feedback mit vier Kategorien, drei Statuswerten, Bearbeiten, Löschen und eigenständigem JSON-Export.
- Neu: Feedback bleibt bei normaler Backup-Wiederherstellung auf dem Gerät erhalten.
- Unverändert: Darstellungsauswahl, Theme-Anwendung und Speicherung im bestehenden Einstellungsdatensatz.
- Unverändert: übrige Profil-, Routine-, Gewohnheits-, Sicherungs-, Datenübersichts- und Wartungsfunktionen.
- Nicht enthalten: Cloud-Synchronisierung, GitHub-Integration, automatische Übermittlung, Feedback-Import oder neue Datenbank-Stores.

### Tests und Ergebnis
- Erfolgreicher GitHub-Actions-Lauf [#73](https://github.com/M0v3hub-hub/m0v3hub/actions/runs/50920625847), Run-ID 50920625847, getesteter Code-/Test-Commit c41034e2247ba365b6672f3d5134e0592c6d4b17.
- Bestanden: Logiktests, Modulgrenzen, Konsistenz, Escaping und vollständige Browser-E2E-Prüfung; Gesamtergebnis success, Abschlussmeldung „Alle Prüfungen bestanden“.
- Die Browserprüfungen bestätigen Position und Speicherung der Darstellungsauswahl, den eingeklappten Feedback-Bereich, Anlegen, Wiederfinden nach Reload, Bearbeiten/Status, den isolierten JSON-Export, Erhalt bei Backup-Wiederherstellung und Löschen. Die bestehende Prüfung auf externe Netzwerkanfragen blieb ebenfalls erfolgreich.
- Vorläufe #70 und #71 scheiterten zunächst an einem fehlenden Template-String-Ausdruck für den verschobenen Darstellungsblock; dies wurde behoben. Lauf #72 erreichte 90/91 Prüfungen; die einzige Restabweichung war eine asynchrone Testabfrage unmittelbar nach dem Klick auf „Bearbeiten“. Der Test wartet nun ausdrücklich auf das geladene Formularfeld; Lauf #73 bestätigt den vollständigen Erfolg.
- Manuelle Android-/PWA-Sichtprüfung ist separat erforderlich; ein CI-Erfolg ersetzt sie nicht.

### Offene Punkte / Einschränkungen
- Feedback ist geräte- bzw. Browserprofil-lokal. Für einen Gerätewechsel muss der JSON-Export manuell übertragen werden; ein Import ist bewusst nicht Teil dieses Umfangs.
- Wie alle lokalen IndexedDB-Daten kann Feedback durch Browserdatenlöschung oder den vollständigen MoveHub-Reset verloren gehen. Der separate JSON-Export ist dafür die vorgesehene Sicherung.
- Die Darstellung auf einem realen Android-Gerät wurde mit der automatisierten Browserprüfung nicht nachgewiesen.
