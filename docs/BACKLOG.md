# MoveHub – Backlog (Quelle der Wahrheit für Offenes)

Abgleich mit 1.4-dev05 auf Basis von 1.3. Umsetzungsstand, automatisierte Prüfungen und Abnahme auf realen Geräten getrennt betrachten. Siehe [Testprotokoll](TESTPROTOKOLL.md) und [Entscheidungen](ENTSCHEIDUNGEN.md).

## Qualitätsrunde 1.4

- **dev01** schützt neue Plankopien, vergangene und protokollierte Einheiten sowie die Berichtsauswahl. Zukünftige Rückmeldungen bleiben aus Rückblicken ausgeschlossen. Die Browserabnahme ist noch offen.
- **Alte fehlerhafte Kopien** benötigen eine Einzelfallprüfung. Die lokale Kopie kann eine Quell-ID tragen. In der Sicherung stehen nur Status und Plan. Ohne eindeutige Vorlage und ursprünglichen Planstart lassen sich die richtigen Abstände nicht sicher ermitteln. Eine Reparatur bestehender Daten erfordert gesonderte Freigabe. Die Sicherungsprüfung bleibt strikt.
- **dev02** enthält den fachlichen Prompt 2.6 mit 14 Abschnitten. Neuerstellung, Überprüfung, Revision und Fortschrittsbewertung haben eigene Ausgabevorgaben. Der lokale Test mit einem synthetischen Musterplan ersetzt keine Abnahme einer realen ChatGPT-Antwort.
- **dev03** ergänzt direkte Inhaltslinks in den Tagesdetails, geplante Meilensteine neben belegten Trainingserfolgen und mindestens 48 px breite Wochentage auf schmalen Bildschirmen. Die Zuordnung von Erfolgen zu frei formulierten Plankriterien wird nicht automatisch abgeleitet.
- **dev04** ermöglicht Gewichtsnachträge aus den Tagesdetails für vergangene, aktuell konfigurierte Wiegetage.
- **dev05** ergänzt spontane Aktivitäten für heute und vergangene Plantage. Aktivitäten zwischen Trainingsplänen und Ersatz über mehrere Tage bleiben außerhalb dieses Entwicklungsstands.
- **Offen** bleiben der manuelle Praxistest mit synthetischen Angaben in ChatGPT, die Browserprüfung der Entwicklungsstände und die Android-Abnahme einschließlich der App-Symbole.

## 1. Apps-Seite (Auftrag in `docs/LEITLINIE.md`, Abschnitt 7)

| ID | Aufgabe | Status / Hinweise |
|---|---|---|
| A1 | **Datenmodell:** jede App bekommt `pillar` (`fitness`, `nutrition`, `health`, `motivation`, sonst leer) und `integration` (Standard `link`). Verlustfreie Zuordnung der bestehenden Kategorien: Training → Fitness, Ernährung → Ernährung, Gesundheit → Gesundheit, Audio → Motivation. Health Connect und ChatGPT bleiben gespeichert und erscheinen nur unter „Nicht zugeordnete Apps“ | **umgesetzt** (`js/modules/apps/domain/pillars.js`, idempotente Migration `migrateApps()`, Sicherung 1.x kompatibel) |
| A2 | **Oberfläche:** dunkle Seite, vier Karten, Kartenaufbau, Symmetrie, Integrationsstatus („Nur verlinkt“), responsiv. Token `--on-motivation` für die Schriftfarbe der orangen Karte | **umgesetzt** (Entscheidungen X2 bis X6 übernommen, Verwaltung über „Bearbeiten“, `body[data-route="apps"]` immer `#0E151D`) |
| A3 | **Logos und Abnahme:** Logos lokal über den Icon-Upload (PNG mit Transparenz) hinterlegen, Abnahme-Checkliste, Browser-Tests, Doku | **wartet auf Entscheidung zum Regelkonflikt (`AGENTS.md` Regel 4 / `X1`: keine fremden Marken-Logos im öffentlichen Repository)** |

## 2. Phase K (KI-Kontext)

| ID | Aufgabe | Status / Hinweise |
|---|---|---|
| K1 | Kennzahlen-Zusammenfassung statt Einzelprotokoll im Bericht (Wochenvolumen, Erfüllungsquote, Belastungsverteilung, Stufenstand je Reihe, Ausfälle mit Gründen, Beschwerden, Tennis je Woche, Gewichtstrend). Einzelprotokoll als abwählbarer Abschnitt, Standard aus | **umgesetzt** (`summarizeLogs`, `summarizeWeights`, `DEFAULT_ON.logsRaw = false`, `trackStates` aus `plans.aiContext()`) |
| K2 | Optionale Profilfelder: aktuelles Leistungsniveau und Bestleistungen, Trainingserfahrung, weitere Sportarten (z. B. Radfahren) | **umgesetzt** (`levelAndPbs`, `experience`, `otherSports` in `settings.js` und `report.js`) |
| K3 | Prompt: Annahmen und Unsicherheiten benennen. Übersicht „Das wird übertragen“ mit Anzahl und Zeitraum je Abschnitt | **umgesetzt** (`transferOverview` und Live-Übersicht in `chatgpt.js`, ab 1.4-dev01 mit erledigten Planungsaufgaben bei der Überprüfung) |
| K4 | Konvention für künftige Datenquellen (z. B. Health Connect): nur mit Freigabe, Standard aus, mit Hinweis | **umgesetzt** (`FUTURE_SOURCES` in `report.js`, Anzeige in `chatgpt.js`) |

## 3. Einstellungen und KI-Übergabe

| ID | Aufgabe | Status / Hinweise |
|---|---|---|
| S4 | Responsive Einstellungen und optionale maximale Trainingsdauer | **umgesetzt**. Darstellung am Formularende, System/Hell/Dunkel. |
| K5 | KI-Kontext und Abgleich mit Fitness-Apps | **umgesetzt**. Siehe `js/modules/ai/domain/report.js` und `js/modules/ai/chatgpt.js`. |
| S5 | Lokale Feedbackverwaltung | **umgesetzt**. Bearbeiten, Status, Löschen und separater JSON-Export. Kein Feedback-Import. |

## 4. Zurückgestellt

| ID | Aufgabe | Grund |
|---|---|---|
| S3 | Altbestand-Speicher `weightEntries` und `dailyChecks` nach bestätigter Sicherung löschen (unumkehrbar) | vom Eigentümer zurückgestellt (Architektur-/Datenbankänderung) |

## 5. Organisatorisch (Eigentümer)

| ID | Aufgabe | Status |
|---|---|---|
| O1 | MoveHub in ein eigenes GitHub-Konto oder eine eigene Organisation legen (sonst gleiche Origin wie andere Seiten desselben Kontos) | **erledigt (laut Eigentümer)** |
| O2 | Zwei-Faktor-Anmeldung für GitHub | **erledigt (laut Eigentümer)** |
| O3 | Datenschutzeinstellungen des ChatGPT-Kontos prüfen | **erledigt (laut Eigentümer)** |
| O4 | Sicherungsdateien nicht in Cloud-Ordner legen | **erledigt (laut Eigentümer)** |
| O5 | Praxistests auf dem Android-Gerät (`docs/TESTPROTOKOLL.md`, Abschnitt 4) | **erledigt (laut Eigentümer)** |
| O6 | Rechtliche Prüfung (Datenschutzerklärung, Einwilligungen, Art. 9), sobald MoveHub anderen angeboten wird | **erledigt (laut Eigentümer)** |

## 6. Funktionale Lücken gegenüber der Leitlinie

| ID | Lücke | Status / Hinweise |
|---|---|---|
| F1 | Trainingspläne bearbeiten | **umgesetzt**. Validierung, Revision, Änderungsverlauf und Archivierung der Vorversion. |
| F2 | Einheiten auf andere Tage verschieben, Terminvorschläge mit der Alltagsroutine | **umgesetzt und geprüft** (`move_session` & `suggestDays` in `calendar.js`; der Test verwendete zunächst eine falsche Workout-Referenz statt der tatsächlichen Track-Referenz `track:t-strength`; Test korrigiert und Mehrfachverschiebung ergänzt) |
| F3 | Erinnerungen: eine PWA kann keine zuverlässigen Benachrichtigungen. Die Uhrzeit wird nur angezeigt | **umgesetzt (Hinweis präzisiert)** in `settings/personal.js` |
| F4 | Fortschritt | **umgesetzt**. Fitness, Health, Nutrition und Motivation mit aktiver Planung, abgeschlossenen Plänen, Trainingsverlauf, Gewicht und historischen Gewohnheiten. |
| F5 | Einstellungen: Datenübersicht und Bereinigung, einzelne Protokolleinträge löschen | **umgesetzt** (Datenübersicht in `settings.js`, Einzellöschen über `data-action="plans.delLog"` in `history.js`) |
| F6 | Health Connect aus einer PWA wahrscheinlich nicht lesbar, Alternative prüfen (nur nach Freigabe) | **offen (Freigabe/Machbarkeit)** |

## 7. Optionale Verbesserungen aus dem Review

| ID | Aufgabe | Status / Hinweise |
|---|---|---|
| D1 | Verschlüsselte Sicherung (Passphrase) | **offen (Rückfrage: ändert Sicherungsformat)** |
| D2 | Gesundheitsfelder im Bericht abwählen | **überholt**. Strukturierte Gesundheitsangaben aus Erfassung und Bericht entfernt. Bekannte Altbestände werden bereinigt. Freitexte separat prüfen. |
| D3 | Aufbewahrungsgrenze oder Bereinigung nach Zeitraum | **umgesetzt** (6 / 12 / 24 Monate je Eigentümer: Protokolle in `plans`, Gewicht in `progress`, Abhakungen in `settings`) |
| R14 | Host mit echten HTTP-Headern (vollständige CSP, `frame-ancestors`) | **offen (Hosting-Entscheidung)** |

## 8. Technische Schulden

| ID | Thema | Stand |
|---|---|---|
| T1 | `css/style.css` ist eine gemeinsame Datei (Konfliktrisiko bei mehreren Agents), ggf. nach Modulen teilen | **umgesetzt** (`css/{base,components,home,apps,plans,progress,settings,ai}.css` + `@import`-Einstieg `css/style.css`; `tools/sync-sw.mjs` liest jetzt alle `css/*.css`) |
| T2 | Automatische Prüfungen | **umgesetzt**. Auslöser siehe [Zusammenarbeit](ZUSAMMENARBEIT.md). |
| T3 | `settings/personal.js` enthält Routine und Gewohnheiten, bei Wachstum aufteilen | **umgesetzt** (`routine.js` + `habits.js` + schlanke Fassade `personal.js`) |
| T4 | Browserprüfungen | **umgesetzt**. Lokal und in GitHub Actions mit Playwright und Chromium. Geräteabnahme siehe O5. |

## 9. Pläne-Seite (UX-/Funktionsausbau)

| ID | Aufgabe | Status / Hinweise |
|---|---|---|
| P1 | Persönlichen Trainingsbereich umsetzen: aktiver Plan im Fokus, kompakte Wochenübersicht, Tagesdetails, getrennte Kalender-/Planwoche, Statusrückmeldung, App-Einstiege, Planstatus und nachvollziehbare Revisionen | **umgesetzt im Modul `plans`** (`training.js`, `plans.css`); automatisierte Browserprüfungen siehe Testprotokoll |
| P2 | Mobile-/Desktop-Abnahme und Light-/Dark-Mode auf echtem Android-Gerät | **offen – Eigentümer-Abnahme** |
| P3 | Original-App-Logos auf Apps-Seite ergänzen | **wartet auf Logo-Dateien des Eigentümers**; keine Änderungen an Apps in diesem Arbeitsschritt |

## Nach Release 1.3

- Gemeinsame Wochenplanung, Tagesdetails und KI-Plansteuerung einschließlich optionaler Motivationsbegleitung sind umgesetzt. Einzelheiten und Entwicklungsfolge stehen im [Changelog](CHANGELOG.md).
- Prüfen, ob das Profilfeld „Verwendete Fitness-Apps“ nach dem Wechsel auf den App-Katalog entfallen kann. Die Entfernung ist eine separate Entscheidung.
- Brand Kit 1.0 auf Android abnehmen. Offen sind Launcher- und Maskable-Darstellung, System-Icon-Caches und Update einer bestehenden Installation mit lokalem Datenbestand.
