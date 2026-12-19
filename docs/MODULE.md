# MoveHub – Modulkarte und Regeln

Verbindlich für alle künftigen Änderungen (Entwicklung, Funktion, Design). Quelle: die modulare Leitlinie. Stand: Phase P3. Die Module liegen in eigenen Ordnern, die Ereignisse laufen zentral über `core/events.js`.

## Ordnerstruktur

```
js/
  app.js                 Start: setzt Module zusammen (einzige Stelle, die alle kennt)
  core/                  gemeinsame Basis (kein Fachwissen)
    router.js  format.js  ui.js  registry.js  events.js  dates.js  version.js
    data/db.js  data/backup.js
  modules/
    plans/     index.js  training.js  domain/ (calendar, progression, validate)
    apps/      index.js  apps.js
    progress/  index.js  history.js  domain/ (weights, facts)
    settings/  index.js  settings.js  personal.js  domain/habits.js
    ai/        index.js  chatgpt.js  domain/report.js
  home/      home.js  domain/home.js      Dashboard und „Heute im Detail“
```

## Module und öffentliche Schnittstellen (`index.js`)

| Modul | Verantwortung | Öffentlich (Auswahl) |
|---|---|---|
| Trainingspläne (`plans`) | Pläne, Import und Validierung, Progression, Tagesansicht | `plansScreen`, `dayScreen(habitsHtml)`, `todaySummary(date)`, `getLogs()`, `getAdaptations()`, `workoutNames()`, `validatePlan`, `aiContext()` |
| Apps & Integrationen (`apps`) | App-Katalog, Kategorien, Einstiegslinks | `appsScreen`, `listApps()`, `appUrl(app)`, `aiContext()` |
| Fortschritt (`progress`) | Gewichtsverlauf (Eigentümer von `weights`), Kennzahlen, Meilensteine, Diagramme | `progressScreen`, `weightForm()`, `weightsOn(date)`, `weightsDaily()`, `developmentFor(date)`, `aiContext()` |
| Einstellungen (`settings`) | Profil, Routine, Gewohnheiten, Datenverwaltung | `settingsScreen`, `habitsDue(date)`, `habitsToday(date)`, `backupStatus()`, `defaultHabits`, `aiContext()` |
| KI-Integration (`ai`) | Bericht und Prompt, Standard-Regeln (versioniert) | `gptScreen`, `prepareRequest(kind, note, sections, context)`; kennt keine Fachmodule |
| Dashboard (`home/`) | setzt Schnittstellen der Module zusammen, kein Datenzugriff | `homeScreen`, `detailScreen` |

**Abhängigkeiten (geprüft, keine Zyklen):** plans → apps, ai · progress → plans · settings → progress, apps · home → plans, progress, settings · app.js → alle.

## KI-Zusammenspiel

Das KI-Modul importiert kein Fachmodul. Jedes Modul liefert seinen Beitrag über `aiContext()`, `app.js` meldet diese beim `core/registry` an. Das KI-Modul sammelt und baut den Bericht. Das Ergebnis (der Plan als JSON) wird vom Modul **Trainingspläne** geprüft und gespeichert.

## Ereignisse und Aktionen

Es gibt je Ereignisart (Klick, Absenden, Ändern, Eingabe) genau einen Browser-Listener in `core/events.js`. Module melden ihre Handler mit `listen(art, besitzer, fn)` an. Was ein Modul für ein anderes anbietet, ist eine **benannte Aktion**: `action('plans.tennis', fn)`, ausgelöst im Markup mit `data-action="plans.tennis"`. Die Startseite nutzt nur solche Aktionen, nie die internen `data-t`, `data-p` usw. der Module.

## Datenverantwortung (ein Eigentümer je Speicher)

| Speicher | Eigentümer |
|---|---|
| `plans`, `sessionLogs`, `adaptationLog` | Trainingspläne |
| `apps`, `categories` | Apps & Integrationen |
| `weights` | Fortschritt |
| `profile`, `settings`, `routine`, `habits`, `habitCompletions` | Einstellungen |
| `meta` (u. a. Zusatzregeln für ChatGPT, Phasenbestätigungen), Altbestand, Sicherung, Reset, Migration | Gemeinsame Basis |

Eine Datenbank für alle. Andere Module lesen fremde Daten nur über die Schnittstelle des Eigentümers.

## Regeln (geprüft von `node tests/boundaries.mjs`, aktuell null Verstöße)

1. **R1:** Module importieren andere Module nur über deren `index.js`. Nichts importiert `home/`.
2. **R2:** `core/` importiert kein Modul. Fachwissen, das die Basis braucht (Planprüfung, Standardgewohnheiten für die Sicherung), wird beim Start über `configureBackup` übergeben.
3. **R3:** `domain/`-Dateien bleiben rein (kein Browser, keine Datenbank).
4. **R4:** Nur der Eigentümer greift auf seine Speicher zu. `home/` greift gar nicht auf Speicher zu.
5. **R5:** Keine Abhängigkeitszyklen zwischen Modulen.
6. **R6:** Die Startseite löst fremde Aktionen nur über `data-action="modul.name"` aus.

Neue Dateien gehören in `core/`, `modules/<name>/` oder `home/`, sonst schlägt der Test fehl. Zusätzlich prüft `node tests/consistency.mjs` Importe, Service-Worker-Liste und Version.

## Checkliste vor jeder größeren Erweiterung

1. Welchem Modul gehört die Funktion fachlich?
2. Gibt es sie schon in einem anderen Modul?
3. Welche Daten braucht sie, und welches Modul besitzt sie?
4. Welche Schnittstellen sind nötig? Ist eine Änderung an anderen Modulen wirklich notwendig?
5. Wie wirkt sich die Änderung auf Dashboard und Benutzerführung aus?
6. Passt sie zu Datenschutz und Sicherheit (Datensparsamkeit, Daten bleiben in den Spezial-Apps)?
7. Betrifft sie mehrere Module: Ist die Zuständigkeit eindeutig festgelegt? Nicht jede Querfunktion braucht eine neue Abstraktion.

KI: Das KI-Modul bekommt keine Seite und keinen Navigationspunkt. Es liefert Berichte, das Trainingsplanmodul prüft und entscheidet über Ergebnisse.
