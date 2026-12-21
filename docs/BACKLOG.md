# MoveHub – Backlog (Quelle der Wahrheit für Offenes)

Stand: Version 1.2.5 (Arbeitskopie aus dem Projektarchiv, aktualisiert am 21.12.2026). Erledigte Punkte sind als **umgesetzt** markiert, wenn Code und passende Logiktests vorhanden sind. `node tools/check.mjs` wurde für diesen Stand erfolgreich ausgeführt; Browser-/Geräteabnahme ist separat ausgewiesen. Entscheidungen stehen in `docs/ENTSCHEIDUNGEN.md`.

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
| K3 | Prompt: Annahmen und Unsicherheiten benennen. Übersicht „Das wird übertragen“ mit Anzahl und Zeitraum je Abschnitt | **umgesetzt** (Prompt-Version `2.1`, `transferOverview` + Live-Übersicht in `chatgpt.js`) |
| K4 | Konvention für künftige Datenquellen (z. B. Health Connect): nur mit Freigabe, Standard aus, mit Hinweis | **umgesetzt** (`FUTURE_SOURCES` in `report.js`, Anzeige in `chatgpt.js`) |

## 3. Einstellungen und KI-Übergabe

| ID | Aufgabe | Status / Hinweise |
|---|---|---|
| S4 | Einstellungen responsiv neu strukturieren und optional maximale gewünschte Trainingsdauer ergänzen | implementiert auf Branch `agent/settings-ai-ui`; Routinenfeld rückwärtskompatibel, UI ohne Änderung der Modulgrenzen; Browser-/Lokaltests noch offen |
| K5 | KI-Kontext in Stammdaten, aktuellen Kontext und Gewohnheiten gliedern; Workout-Abgleich mit Fitness-Apps und zweistufiger Annahme/Ablehnung | implementiert auf Branch `agent/settings-ai-ui`; Apps bleiben dynamische Quelle, keine Änderung an Apps- oder Pläne-Modul; automatisierte Prüfungen noch offen |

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
| F1 | Trainingspläne in der App bearbeiten (heute nur Import, Ersetzen, Export) | **umgesetzt** (`editPlanView` in `training.js`: validiert über `validatePlan`, erhöht Revision, ergänzt `changeLog`, archiviert Vorversion) |
| F2 | Einheiten auf andere Tage verschieben, Terminvorschläge mit der Alltagsroutine | **umgesetzt und geprüft** (`move_session` & `suggestDays` in `calendar.js`; der Test verwendete zunächst eine falsche Workout-Referenz statt der tatsächlichen Track-Referenz `track:t-strength`; Test korrigiert und Mehrfachverschiebung ergänzt) |
| F3 | Erinnerungen: eine PWA kann keine zuverlässigen Benachrichtigungen. Die Uhrzeit wird nur angezeigt | **umgesetzt (Hinweis präzisiert)** in `settings/personal.js` |
| F4 | Fortschritt: Zusammenhänge der vier Säulen, Erkenntnisse und Empfehlungen, Entwicklung der Ziele | **umgesetzt** (`goalProgress`, `insights` in `progress/domain/facts.js`, Anzeige in `history.js`; Hinweis zu Gewohnheiten in Einstellungen) |
| F5 | Einstellungen: Datenübersicht und Bereinigung, einzelne Protokolleinträge löschen | **umgesetzt** (Datenübersicht in `settings.js`, Einzellöschen über `data-action="plans.delLog"` in `history.js`) |
| F6 | Health Connect aus einer PWA wahrscheinlich nicht lesbar, Alternative prüfen (nur nach Freigabe) | **offen (Freigabe/Machbarkeit)** |

## 6. Optionale Verbesserungen aus dem Review

| ID | Aufgabe | Status / Hinweise |
|---|---|---|
| D1 | Verschlüsselte Sicherung (Passphrase) | **offen (Rückfrage: ändert Sicherungsformat)** |
| D2 | Einzelne Gesundheitsfelder im Bericht abwählbar | **umgesetzt** (`profileHealth`, `logsPain` in `report.js`/`chatgpt.js`) |
| D3 | Aufbewahrungsgrenze oder Bereinigung nach Zeitraum | **umgesetzt** (6 / 12 / 24 Monate je Eigentümer: Protokolle in `plans`, Gewicht in `progress`, Abhakungen in `settings`) |
| R14 | Host mit echten HTTP-Headern (vollständige CSP, `frame-ancestors`) | **offen (Hosting-Entscheidung)** |

## 7. Technische Schulden

| ID | Thema |
|---|---|
| T1 | `css/style.css` ist eine gemeinsame Datei (Konfliktrisiko bei mehreren Agents), ggf. nach Modulen teilen | **umgesetzt** (`css/{base,components,home,apps,plans,progress,settings,ai}.css` + `@import`-Einstieg `css/style.css`; `tools/sync-sw.mjs` liest jetzt alle `css/*.css`) |
| T2 | Keine automatische Pipeline (bewusst). Prüfungen laufen lokal mit `node tools/check.mjs` | bewusst offen |
| T3 | `settings/personal.js` enthält Routine und Gewohnheiten, bei Wachstum aufteilen | **umgesetzt** (`routine.js` + `habits.js` + schlanke Fassade `personal.js`) |
| T4 | Browser-Tests nur lokal (Python, Playwright) | bewusst offen |


## 8. Pläne-Seite (UX-/Funktionsausbau)

| ID | Aufgabe | Status / Hinweise |
|---|---|---|
| P1 | Persönlichen Trainingsbereich umsetzen: aktiver Plan im Fokus, kompakte Wochenübersicht, Tagesdetails, getrennte Kalender-/Planwoche, Statusrückmeldung, App-Einstiege, Planstatus und nachvollziehbare Revisionen | **umgesetzt im Modul `plans`** (`training.js`, `plans.css`); Browser-Abnahme bleibt offen, da Chromium in der aktuellen Arbeitsumgebung nicht installiert ist |
| P2 | Mobile-/Desktop-Abnahme und Light-/Dark-Mode auf echtem Android-Gerät | **offen – Eigentümer-Abnahme** |
| P3 | Original-App-Logos auf Apps-Seite ergänzen | **wartet auf Logo-Dateien des Eigentümers**; keine Änderungen an Apps in diesem Arbeitsschritt |
