# MoveHub – Code-Übersicht

Menschen und KI lesen hier zuerst. Der Teil zwischen den Markierungen wird automatisch erzeugt (`node tools/codemap.mjs`), nicht von Hand ändern. Wer Dateien, Exporte, Routen oder Speicher ändert, führt den Befehl aus; `node tests/consistency.mjs` meldet eine veraltete Datei.

## Namen zum Ansprechen

| Ansprechname | Code-Name | Ordner | Aufgabe |
|---|---|---|---|
| Start | `app.js` | `js/` | setzt Module zusammen, Datenbank, Updates |
| Basis | `core` | `js/core/` | Router, Daten (DB, Sicherung), Ereignisse, Hilfen, KI-Registry |
| Übersicht | `home` | `js/home/` | Startseite und „Heute im Detail“, kein Fachmodul, kein Datenzugriff |
| Pläne | `plans` | `js/modules/plans/` | Trainingspläne, Import, Progression, Tagesansicht |
| Apps | `apps` | `js/modules/apps/` | App-Katalog und Einstiegslinks |
| Fortschritt | `progress` | `js/modules/progress/` | Gewicht, Kennzahlen, Diagramme |
| Einstellungen | `settings` | `js/modules/settings/` | Profil, Routine, Gewohnheiten, Datenverwaltung |
| KI | `ai` | `js/modules/ai/` | Bericht und Prompt, keine eigene Seite |

„Pläne“, „Apps“, „Fortschritt“ und „Einstellungen“ meinen je Seite und Modul. „Übersicht“ ist immer die Startseite (`home`).

## Wie ein Modul aufgebaut ist

`index.js` ist die einzige öffentliche Schnittstelle. Daneben liegen Bildschirmdateien (HTML als Text, Handler) und `domain/` mit reiner Logik ohne Browser und Datenbank. Module sprechen sich nur über `index.js` an, Aktionen zwischen Modulen laufen über `data-action="modul.name"` (siehe `docs/LEITLINIE.md`, Regeln R1 bis R6).

## Schichtenbild

```
Start (app.js)
  Oberfläche: Übersicht | Heute im Detail | Pläne | Apps | Fortschritt | Einstellungen
  Module:     plans -> apps, ai | progress -> plans | settings -> progress, apps | ai (kennt keine Module)
  Basis:      Router | Daten | Ereignisse | Hilfen (core/)
```

## Welche Seite nutzt welche Module

| Seite | baut | liefert direkt Teile | indirekt |
|---|---|---|---|
| Übersicht | home | plans, progress, settings | apps |
| Heute im Detail | home | plans, settings | apps, progress |
| Pläne | plans | ai | – |
| ChatGPT-Dialog (in Pläne) | ai | plans, progress, settings, apps (über `core/registry`) | – |
| Apps | apps | – | – |
| Fortschritt | progress | plans (Protokoll, Planänderungen) | – |
| Einstellungen | settings | apps | – |

## Automatisch erzeugt

<!-- GENERIERT:START (node tools/codemap.mjs) -->

### Dateien (js/)

**start**

| Datei | Zweck | Exporte |
|---|---|---|
| `app.js` | Start der Anwendung (Kompositionswurzel): setzt Module zusammen, bereitet die Datenbank vor, registriert den Service Worker. | – |

**core**

| Datei | Zweck | Exporte |
|---|---|---|
| `core/data/backup.js` | Fachwissen (Planprüfung, Standardgewohnheiten) wird beim Start von außen übergeben: die Basis importiert keine Module. | `configureBackup`, `exportAll`, `checkBackup`, `restore`, `download` |
| `core/data/db.js` | IndexedDB-Schicht (siehe docs/ARCHITEKTUR.md, Abschnitt 3). | `STORES`, `open`, `get`, `all`, `put`, `del`, `replaceAll`, `exportRaw`, `needsMigration`, `legacyExport` |
| `core/dates.js` | Kalendertage als Text JJJJ-MM-TT (lokal), ISO-Wochentag 1 = Montag. | `iso`, `parse`, `addDays`, `weekday`, `monday`, `diffDays`, `today`, `fmt` |
| `core/events.js` | Zentrale Ereignisverteilung: je Ereignisart genau ein Browser-Listener. | `listen`, `action` |
| `core/format.js` | Gemeinsame reine Hilfsfunktionen (kein Browserbezug). | `esc`, `safe`, `safeIcon`, `kg`, `num` |
| `core/registry.js` | Beiträge der Module zum KI-Bericht. Das KI-Modul kennt die Module nicht, es sammelt nur. | `registerAiContext`, `collectAiContext` |
| `core/router.js` | Navigation und Routing (Basis). Bildschirme werden beim Start registriert, das Routing kennt keine Module. | `NAV`, `registerScreens`, `render`, `start` |
| `core/ui.js` | Gemeinsame Oberfläche: Hinweis-Toast. | `toast` |
| `core/version.js` | App-Version und Cache-Kennung gemeinsam über tools/release.mjs setzen. | `VERSION` |

**home**

| Datei | Zweck | Exporte |
|---|---|---|
| `home/domain/home.js` | Startseite: reine Entscheidungslogik für die Statuskarte und die Entwicklung. | `statusCard` |
| `home/home.js` | Startseite „Übersicht“ (Personal Health Command Center). | `homeScreen`, `detailScreen` |

**plans**

| Datei | Zweck | Exporte |
|---|---|---|
| `modules/plans/domain/calendar.js` | Planlogik (rein): Planwochen, Stufen, Verzögerung, Verschiebungen, Tagesaufgaben, Kalender. | `SKIP`, `MOVED`, `weekNo`, `totalWeeks`, `phaseAt`, `delays`, `effStep`, `resolve`, `sessionsOn`, `suggestDays`, `planNowText`, `logId`, `phaseDates`, `copyForStart`, `preservesPlanHistory` |
| `modules/plans/domain/progression.js` | Regelwerk: reine Funktion. Gleiche Eingabe liefert gleiche Vorschläge. Nichts wird still geändert. | `evaluate` |
| `modules/plans/domain/validate.js` | Planprüfung (rein): Pflichtfelder, Verweise, Plausibilitätshinweise. Meldungen sind für Nutzer gedacht. | `motivationLink`, `validatePlan`, `matchingRoutine` |
| `modules/plans/index.js` | Öffentliche Schnittstelle des Moduls Trainingspläne. | `plansScreen`, `dayScreen`, `initPlans`, `todaySummary`, `getLogs`, `getAdaptations`, `activePlanData`, `workoutNames`, `aiContext`, `progressSnapshot`, `completedPlanHistory`, `purgeHealthData`, `validatePlan` |
| `modules/plans/training.js` | Modul Trainingspläne: Seite „Pläne“, Import, Verwaltung, Tagesansicht, Rückmeldung, Vorschläge. | `initTraining`, `purgeHealthData`, `plansScreen`, `dayScreen`, `todaySummary`, `getLogs`, `getAdaptations`, `activePlanData`, `progressSnapshot`, `completedPlanHistory`, `workoutNames`, `aiContext` |

**apps**

| Datei | Zweck | Exporte |
|---|---|---|
| `modules/apps/apps.js` | Modul Apps & Integrationen: Seite „Apps“, Säulenmodell, App-Katalog, Icons, Einstiegslinks. | `initApps`, `migrateApps`, `seedApps`, `appsScreen` |
| `modules/apps/domain/pillars.js` | Säulen- und Integrationsmodell der Apps-Seite (rein, ohne Browser und Datenbank). | `PILLARS`, `PILLAR_IDS`, `INTEGRATIONS`, `resolvePillar`, `normalizeApp`, `needsAppMigration`, `integrationLabel`, `groupAppsByPillar` |
| `modules/apps/index.js` | Öffentliche Schnittstelle des Moduls Apps & Integrationen. | `listApps`, `appUrl`, `aiContext`, `appsScreen`, `seedApps`, `initApps`, `migrateApps` |

**progress**

| Datei | Zweck | Exporte |
|---|---|---|
| `modules/progress/domain/facts.js` | Nur echte Daten. Keine Platzhalter, keine Nullwerte. | `developmentFacts`, `goalProgress`, `insights` |
| `modules/progress/domain/weights.js` | Gewicht: alle Einträge bleiben erhalten; für Auswertungen zählt je Tag der letzte Eintrag. | `dailyWeights` |
| `modules/progress/history.js` | Modul Fortschritt: Seite „Fortschritt“, Gewichtseinträge (Eigentümer), Diagramme, Meilensteine. | `milestones`, `initHistory`, `weightsDaily`, `weightsOn`, `developmentFor`, `aiContext`, `weightForm`, `progressScreen` |
| `modules/progress/index.js` | Öffentliche Schnittstelle des Moduls Fortschritt (Eigentümer der Gewichtseinträge). | `progressScreen`, `initProgress`, `weightForm`, `weightsDaily`, `weightsOn`, `developmentFor`, `aiContext` |

**settings**

| Datei | Zweck | Exporte |
|---|---|---|
| `modules/settings/domain/habits.js` | Dauerhafte Gewohnheiten: unabhängig vom Trainingsplan. | `WD`, `CATEGORIES`, `defaultHabits`, `TEMPLATES`, `isDue`, `isDone`, `scheduleText`, `adherence`, `routineText`, `habitPromptLines` |
| `modules/settings/habits.js` | Dauerhafte Gewohnheiten: Oberfläche Einstellungen und Tagesansicht (aus personal.js ausgelagert, T3). | `initHabits`, `seedHabits`, `habitsToday`, `habitsSection`, `habitsDue`, `habitsPromptLines`, `getHabitHistory` |
| `modules/settings/index.js` | Öffentliche Schnittstelle des Moduls Einstellungen (Profil, Routine, Gewohnheiten, Datenverwaltung). | `settingsScreen`, `initSettings`, `backupStatus`, `habitsToday`, `habitsDue`, `seedHabits`, `initPersonal`, `getRoutine`, `aiContext`, `getHabitHistory`, `defaultHabits` |
| `modules/settings/personal.js` | Bündelt Alltagsroutine (routine.js) und Gewohnheiten (habits.js) – aufgeteilt in T3. | `initPersonal`, `personalSections`, `aiContext`, `seedHabits`, `habitsToday`, `habitsDue`, `getRoutine`, `getHabitHistory` |
| `modules/settings/routine.js` | Alltagsroutine und Verfügbarkeit (aus personal.js ausgelagert, T3). | `initRoutine`, `getRoutine`, `routineSection` |
| `modules/settings/settings.js` | Modul Einstellungen: Profil, Datensicherung, Speicher, Zurücksetzen (Routine und Gewohnheiten: personal.js). | `initSettings`, `backupStatus`, `settingsScreen` |

**ai**

| Datei | Zweck | Exporte |
|---|---|---|
| `modules/ai/chatgpt.js` | Oberfläche des KI-Moduls: Dialog „Mit ChatGPT planen“ (Auswahl, Übersicht, Vorschau, Kopieren). Kennt keine Fachmodule. | `gptOpen`, `initChatgpt`, `gptScreen` |
| `modules/ai/domain/report.js` | Zentraler Prompt- und Kontextgenerator. Drei Datenbereiche (A Stammdaten/Routine, B aktueller Kontext, C Gewohnheiten) plus Standard-Regeln und Auftrag. | `STANDARD_PROMPT_VERSION`, `SECTIONS`, `DEFAULT_ON`, `FUTURE_SOURCES`, `KINDS`, `summarizeLogs`, `summarizeWeights`, `transferOverview`, `buildPrompt` |
| `modules/ai/index.js` | Öffentliche Schnittstelle des KI-Moduls. Es sammelt Beiträge der Module (core/registry), baut den Bericht und kennt keine Fachdaten. | `gptOpen`, `gptScreen`, `initAi`, `prepareRequest`, `summarizeLogs`, `summarizeWeights`, `transferOverview`, `SECTIONS`, `DEFAULT_ON`, `FUTURE_SOURCES`, `KINDS`, `STANDARD_PROMPT_VERSION` |

### Abhängigkeiten zwischen Modulen

- `home` → `plans`, `progress`, `settings`
- `plans` → `apps`, `ai`
- `progress` → `plans`
- `settings` → `progress`, `apps`

### Routen (Hash-Adressen)

| Adresse | Funktion | Datei |
|---|---|---|
| `#/heute` | `homeScreen` | `home/home.js` |
| `#/tag` | `detailScreen` | `home/home.js` |
| `#/plaene` | `plansScreen` | `modules/plans/index.js` |
| `#/apps` | `appsScreen` | `modules/apps/apps.js` |
| `#/fortschritt` | `progressScreen` | `modules/progress/history.js` |
| `#/einstellungen` | `settingsScreen` | `modules/settings/index.js` |

### Datenverantwortung (ein Eigentümer je Speicher, aus tests/modules.json)

| Speicher | Eigentümer |
|---|---|
| `plans` | plans |
| `sessionLogs` | plans |
| `adaptationLog` | plans |
| `apps` | apps |
| `categories` | apps |
| `weights` | progress |
| `profile` | settings |
| `settings` | settings |
| `routine` | settings |
| `habits` | settings |
| `habitCompletions` | settings |
| `meta` | Basis |

### Tests und Werkzeuge

| Datei | Zweck |
|---|---|
| `tests/boundaries.mjs` | Modulgrenzen prüfen. Aufruf: node tests/boundaries.mjs  (bei Bedarf: --update-baseline) |
| `tests/consistency.mjs` | Konsistenz: Syntax-unabhängige Prüfungen, die bei Umbauten typischerweise brechen. Aufruf: node tests/consistency.mjs |
| `tests/e2e.py` | Ende-zu-Ende-Test im Browser (optional, Entwickler): python3 tests/e2e.py  (benötigt Playwright + Chromium). |
| `tests/escaping.mjs` | Sucht in den HTML-Vorlagen der Oberfläche Stellen, an denen Nutzer-, Import- oder KI-Daten ohne esc() eingesetzt werden. |
| `tests/run.mjs` | Tests der domain-Schicht: node tests/run.mjs |
| `tools/check.mjs` | Führt alle automatischen Prüfungen aus. Aufruf: node tools/check.mjs  (--e2e zusätzlich Browser-Tests, braucht Python und Playwright) |
| `tools/codemap.mjs` | Erzeugt den automatischen Teil von docs/CODEMAP.md (Dateien, Schnittstellen, Routen, Datenverantwortung). |
| `tools/release.mjs` | Setzt App- und Cache-Version für einen Entwicklungsstand oder ein freigegebenes Release. |
| `tools/sync-sw.mjs` | Erzeugt die Dateiliste (ASSETS) in sw.js aus den vorhandenen Dateien. Aufruf: node tools/sync-sw.mjs  (--check prüft nur) |

<!-- GENERIERT:ENDE -->

Die Wochenplanung in `js/modules/plans/training.js` liest Gewohnheiten über den beim Start übergebenen Zugriff `habitsDue`. Der Einstieg `detailScreen` in `js/home/home.js` validiert das lokale Datum für `#/tag?date=JJJJ-MM-TT`. Beide Einstiege verwenden die bestehende Tagesansicht.
