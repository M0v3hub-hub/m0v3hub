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

> Der Branch ist implementiert, aber noch nicht gemergt. `main` bleibt unverändert. Der GitHub-Actions-Testworkflow wurde ergänzt. Ein erfolgreicher Lauf ist erst nach Abschluss des ersten Actions-Durchlaufs belegt; lokal wurden die Tests in dieser Umgebung nicht ausgeführt.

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

- Workflow-Umgebung festgesetzt: `ubuntu-24.04`, Node.js `22.24.0`, Python `3.12.16`; Playwright `1.66.1` und Greenlet `3.5.6` sind in `tests/requirements-ci.txt` gepinnt. Die Chromium-Version wird dadurch passend zur festgelegten Playwright-Version installiert.
- GitHub-Actions werden auf konkrete Commit-SHAs der geprüften Major-Versionen festgelegt: Checkout v7, Setup Node v7, Setup Python v7 und Upload Artifact v7. Damit entfallen die Node-20-Deprecation-Warnungen der zuvor verwendeten Action-Versionen.
- Concurrency bricht laufende Prüfungen nicht mehr durch Folge-Pushes ab (`cancel-in-progress: false`). Ein neuerer wartender Lauf kann weiterhin einen älteren wartenden Lauf ersetzen.
- Bei fehlgeschlagenen Browserprüfungen erzeugt `tests/e2e.py` einen Screenshot und einen Playwright-Trace. GitHub Actions lädt diese Diagnose für sieben Tage als Artefakt hoch. Auch bei einer unerwarteten Python-Ausnahme werden Trace und Screenshot über einen Exit-Handler gesichert, soweit Browser und Kontext noch verfügbar sind.
- Anwendungslogik, UI, Datenmodell, Architektur und Apps-Seite wurden nicht geändert.
- **Neue Funktionen:** keine; ausschließlich Test-/CI-Diagnostik und reproduzierbarere Testumgebung.
- **Unverändert:** alle bisherigen fachlichen Prüfungen und deren Reihenfolge; `node tools/check.mjs --e2e` bleibt der zentrale Suite-Aufruf.
- **Tests:** Die Workflow-Änderung wird durch den nachfolgenden GitHub-Actions-Lauf geprüft. Ergebnis und Lauf-ID werden nach Abschluss ergänzt. Android-/Gerätetest bleibt außerhalb der CI und ist nicht Bestandteil dieses Nachweises.
