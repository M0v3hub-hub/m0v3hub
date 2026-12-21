# MoveHub – Changelog

Hier stehen die sichtbaren Neuerungen des jeweiligen Entwicklungsstands. Der neueste Eintrag steht oben.

## Aktueller Arbeitsstand – MoveHub 1.2.5

### Entwicklungszweig `agent/settings-ai-ui` – umgesetzte Dateien

| Datei | Konkrete Änderung | Grund |
|---|---|---|
| `js/modules/settings/routine.js` | Tagesfenster responsiv gruppiert; optionales Feld `maxTrainingDurationMin` validiert und gespeichert, bestehende Routinenfelder beim Speichern erhalten | Verfügbare Zeit und gewünschte maximale Trainingsdauer trennen |
| `js/modules/settings/domain/habits.js` | Routinentext enthält maximale gewünschte Dauer | KI erhält die Angabe ohne separate Datenkopie |
| `js/modules/settings/settings.js` | Einstellungsbereiche strukturiert, Gruppen für Profil, Routine, Gewohnheiten, Sicherung und Wartung | Bedienbarkeit und Übersicht verbessern |
| `js/modules/settings/habits.js` | Gewohnheitskarten semantisch gruppiert; Funktionen und Handler unverändert | Neue Gestaltung ohne Funktionsverlust |
| `css/settings.css` | Responsive Gruppen, Tageskarten, Grid, Abstände und Hell-/Dunkel-Token über bestehende CSS-Variablen | UI-Prompt umsetzen |
| `js/modules/ai/domain/report.js` | Prompt 2.2; A/B/C-Datenbereiche, aktuelle Leistung/Gewicht in B, Fitness-App-Filter, zweistufiger Workout-Abgleich | Saubere Trennung und expliziter Empfehlungs-/Entscheidungsablauf |
| `schema/movehub-backup.schema.json` | Optionales `data.routine.maxTrainingDurationMin` dokumentiert | Sicherungsformat transparent und rückwärtskompatibel halten |
| `docs/ARCHITEKTUR.md` | Routinenfeld im Datenmodell dokumentiert | Quelle der Daten dokumentieren |
| `tests/run.mjs` | Prüfungen für A/B/C, Fitness-App-Filter, Nutzerentscheidung und Routinezeitlimit ergänzt | Regressionen gezielt erkennen |
| `docs/BACKLOG.md` | S4/K5 auf implementiert gesetzt, Tests noch offen | Arbeitsstand nachhalten |
| `docs/TESTPROTOKOLL.md` | Ausstehende Testläufe ausdrücklich dokumentiert | Keine unbestätigten Testergebnisse |
| `docs/ENTSCHEIDUNGEN.md` | E16/E17 dokumentiert | Datenfeld und Variante A festhalten |
| `docs/CHANGELOG.md` | Dieser Dateiüberblick | Vollständige Änderungsnachvollziehbarkeit |
| `docs/UEBERGABEPROMPT.md` | Branch und verbindlicher Funktionsumfang aktualisiert | Nächste Arbeit korrekt übergeben |

**Unverändert geblieben:** `js/modules/apps/`, `js/modules/plans/`, `js/core/`, `js/app.js`, `js/home/`, Fortschritt, Datenbankversion 2 und die manuelle ChatGPT-Übergabe. Bestehende Profil-, Gewohnheits-, Sicherungs-, Wiederherstellungs- und Löschfunktionen wurden nicht entfernt. Neue Routinenangabe optional; alte Backups bleiben lesbar.

## Aktueller Arbeitsstand – MoveHub 1.2.5

> **Neuer Entwicklungszweig: Einstellungen und KI-Übergabe (in Umsetzung)**
>
> Die Arbeit erfolgt auf `agent/settings-ai-ui`. `main` bleibt unangetastet; Apps- und Pläne-Modul werden nicht verändert.
>
> - Einstellungen werden in Profil, Routine, Gewohnheiten und Datenverwaltung klarer gruppiert und responsiv gestaltet.
> - Optionales Feld `routine.maxTrainingDurationMin` trennt verfügbare Zeit von der maximal gewünschten Trainingsdauer. Alte Routinen und Sicherungen bleiben kompatibel.
> - KI-Bericht wird in A) Stammdaten/Routine, B) aktuellen Kontext/Fortschritt und C) Gewohnheiten gegliedert.
> - ChatGPT soll konkrete Workouts in dynamisch gelieferten Fitness-Apps suchen und zuerst Empfehlungen zur Annahme/Ablehnung vorlegen. Neue Apps werden manuell vom Nutzer hinzugefügt; der Plan bleibt bis zur Entscheidung unverändert.
> - Änderungen und Dateiliste siehe Abschnitt „Technische und dokumentarische Änderungen“ unten. Node-/Browser-Tests wurden in dieser Umgebung noch nicht ausgeführt; siehe Testprotokoll.

## Aktueller Arbeitsstand – MoveHub 1.2.5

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
