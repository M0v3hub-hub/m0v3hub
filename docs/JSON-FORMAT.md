# MoveHub – JSON-Format für Trainingspläne (Schema 1.0)

Das [Planschema](../schema/movehub-plan.schema.json) beschreibt das Austauschformat. Für die tatsächliche Übernahme gelten zusätzlich [Importbereinigung](../js/modules/plans/training.js) und [Validator](../js/modules/plans/domain/validate.js). Auch ältere Beispiele können Felder enthalten, die heute entfallen.

## Kompatibilität seit 1.3

Beim Import bereinigt `cleanPlan()` den Plan vor der Validierung. Die folgenden älteren Schemaelemente sind keine Aufträge für neue KI-Pläne.

- `profile` wird auf `{}` gesetzt. `safety`, sämtliche Phasenfelder `gate` und `workouts[].safetyNote` entfallen.
- Aus `hold` werden `onPain` und `onIllness` entfernt. Ein danach leeres `hold` entfällt.
- Anpassungsregeln mit medizinischen Ereignissen wie `illness_reported` oder `pain_reported` sowie Treffer des Gesundheitsfilters in Nachricht oder Beschreibung entfallen.
- Die Bereinigung lokaler Trainingsprotokolle entfernt bekannte Felder wie `pain` und `illness`. Freitexte vor jeder Weitergabe prüfen. Eine vollständige Erkennung sensibler Inhalte ist nicht gewährleistet.

## Grundregeln

- Zeichensatz UTF-8, gültiges JSON, keine Kommentare.
- IDs haben 2 bis 64 Zeichen. Sie beginnen mit einem Kleinbuchstaben (a–z) oder einer Ziffer. Danach sind zusätzlich `-` und `_` erlaubt.
- Kalendertage: `JJJJ-MM-TT`. Zeitstempel: ISO 8601 UTC, z. B. `2026-01-05T08:00:00Z`.
- Wochentage: 1 = Montag bis 7 = Sonntag.
- Skalen als feste Schlüsselwörter: Belastung `very_light`, `light`, `medium`, `hard`, `very_hard` (sehr leicht bis sehr anstrengend). Status `completed`, `partial`, `not_done`, `aborted`.
- Unbekannte Felder auf oberster Ebene lösen eine Warnung aus und können lokal erhalten bleiben. Der KI-Bericht gibt sie nicht weiter. Innerhalb von `extensions.personalPlanning` sind nur definierte Felder zulässig.
- Versionierung: `schemaVersion` = `MAJOR.MINOR`. Gleiche Hauptversion bleibt kompatibel.

## Oberste Ebene

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `schemaVersion` | ja | z. B. `"1.0"` |
| `planId` | ja | Dauerhafte Kennung des Plans |
| `revision` | nein | Ganze Zahl ab 1. Überarbeitung desselben Plans: gleiche `planId`, höhere `revision` |
| `planName`, `description` | ja / nein | Anzeigename und Beschreibung |
| `createdAt`, `updatedAt` | ja | Zeitstempel |
| `startDate` | ja | Woche 1 ist die Kalenderwoche (Montag bis Sonntag) dieses Datums |
| `source` | nein | `author` (`chatgpt`, `manual`, `other`) und Notiz |
| `profile` | ja | Leeres Objekt `{}`. Das persönliche Profil bleibt separat. |
| `goals` | ja | Liste mit `id`, `title`, optional `category`, `description`, `target` |
| `phases` | ja | Phasen in Reihenfolge, je `id`, `name`, `durationWeeks`, optional `goalIds` |
| `schedule` | ja | Wochenmuster je Phase |
| `workouts` | ja | Alle Einheiten |
| `progressionRules` | ja | Reihen (`tracks`), Regeln (`rules`), Grenzen (`limits`) |
| `adaptationRules` | ja | Ereignisbezogene Anpassungen |
| `safety` | nein | Altbestand, entfällt beim Import |
| `history` | nein | Protokoll, Gewicht, Anpassungen (für den Export an ChatGPT) |
| `changeLog` | nein | Bei Überarbeitungen: Liste `{revision, date, summary}`, was sich geändert hat und warum. MoveHub zeigt sie in der Importvorschau |
| `extensions` | nein | Freier Platz |

## Phasen und Wochenmuster

Jede Phase braucht genau einen Eintrag in `schedule`. Dessen `days` enthalten pro Trainingstag:

- `weekday`: Tag der Einheit.
- `ref`: `{ "kind": "workout", "id": ... }` für eine feste Einheit oder `{ "kind": "track", "id": ... }` für eine Progressionsreihe. Tage ohne Eintrag sind Ruhetage.
- `optional`: `true` für freiwillige Einheiten (zählen nicht als verpasst).
- `alternativeWeekdays`: Ausweichtage, die MoveHub bei Terminproblemen anbietet.

## Workouts

| Feld | Bedeutung |
|---|---|
| `type` | `walk`, `run_walk`, `run`, `strength`, `mobility`, `tennis`, `other` |
| `durationMin` | Gesamtdauer in Minuten |
| `intensity` | Zielbelastung (Skala oben) |
| `app` | `appId` (z. B. `nrc`, `ntc`, `none`), optional `workoutName` und `note` |
| `blocks` | Ablauf der Einheit |
| `safetyNote` | Altbestand, entfällt beim Import |

`app.workoutName` ist nur ein Name zum Suchen und Kopieren, nie ein Link. Steht dort `null`, gibt es keinen vorgegebenen Namen in der App.

Blöcke (`kind`):

| `kind` | Pflichtfelder | Beispiel |
|---|---|---|
| `warmup`, `walk`, `jog`, `run`, `recovery`, `cooldown`, `rest` | `durationSec` | 5 Minuten Gehen: `{ "kind": "walk", "durationSec": 300 }` |
| `exercise` | `name` sowie `reps`, `holdSec` oder `durationSec`; optional `sets`, `restSec`, `howTo` | Kniebeugen 2 × 8 |
| `group` | `repeat`, `steps` | 7 × (1 Min Joggen + 2 Min Gehen) |

Die Summe der Blockzeiten soll zu `durationMin` passen. MoveHub zeigt eine Abweichung als Hinweis, nicht als Fehler.

## Progression

`progressionRules.tracks`: Geordnete Stufen einer Einheitenart. Jede Stufe nennt `workoutId` und `plannedWeek` (Planwoche, in der die Stufe erreicht sein soll). Die Reihenfolge der Stufen entspricht der Reihenfolge der Schwierigkeit.

`progressionRules.rules`: Je Regel `trackIds` oder `workoutTypes` und:

- `advance`: Aufholen nach `minSessionsInRow` guten Einheiten (Status `completed`, Belastung aus `allowedEfforts`).
- `repeat`: Stufe wiederholen bei den genannten Belastungen oder Status.
- `regress`: Reduzieren um `stepsBack` nach `problemSessionsInRow` problematischen Einheiten in Folge.

`limits`: `maxStepsPerTrackPerWeek` (Standard 1) und `minRestDaysBetweenSessionsOfType` (z. B. `{ "run_walk": 1 }`).

Der Plan steigert sich nie von selbst über die geplante Stufe hinaus. Die Engine kann nur Stufen verzögern und bis zur Planlinie wieder aufholen.

## Anpassungsregeln

`adaptationRules` enthält Einträge mit `trigger.event` (`session_missed`, `session_aborted`, `tennis_played`, `repeated_hard_sessions`, `long_pause`), `action.type` (`reschedule`, `skip`, `replace_session`, `hold_progression`, `repeat_step`, `reduce_step`, `show_warning`, `suggest_plan_review`) und `message` (Begründung in einfacher Sprache). Mit `requiresConfirmation: true` (Standard) erscheint die Änderung als Vorschlag, den der Nutzer bestätigt.

## Protokoll (`history`, optional)

- `sessionLogs`: `id`, `date`, `workoutId`, `status`, optional `trackId`, `effort`, `plannedDurationMin`, `actualDurationMin`, `reason`, `comment`.
- `weightEntries`: `date`, `weightKg`, optional `note`.
- `adaptationLog`: `id`, `createdAt`, `status` (`proposed`, `accepted`, `rejected`), `reason`, `effects` (z. B. `delay_steps` mit `trackId` und `delta`).

## Ausgabevorgaben für ChatGPT ab Prompt 2.6

| Auftrag | Erwartetes Ergebnis |
|---|---|
| Neuer Plan | Nach der Recherche und Klärung wesentlicher Lücken ein vollständiger Gesamtplan. |
| Aktuellen Plan überprüfen | Textempfehlung zur Fortsetzung oder zum weiteren Vorgehen. Nur eine notwendige und ausdrücklich beauftragte Änderung erhält zusätzlich eine vollständige Revision. |
| Konkrete Anpassung | Vollständiger Plan mit gleicher `planId`, gleichem `startDate`, nächsthöherer `revision`, aktualisiertem `updatedAt` und begründetem `changeLog`-Eintrag. |
| Fortschritt bewerten | Ausschließlich Text. |

Für eine Planausgabe steht genau ein vollständiges JSON-Objekt in einem kopierbaren Codeblock. Erläuterungen und Hinweise zu nicht darstellbaren Angaben bleiben außerhalb. MoveHub akzeptiert das reine Objekt oder den einzelnen JSON-Codeblock. Für eine Empfehlung in Textform entfällt der Import.

Verwende nur die definierten Felder, gültige Referenzen und für neue Workout-Zuordnungen ausschließlich Fitness-Apps aus dem übermittelten Katalog. Bei selbstgeführten Einheiten gilt `app.appId = "none"`. Bei unabhängigen Aufgaben ohne App entfällt `appId`. Setze `profile` auf `{}`. Bestehende Gewohnheiten bleiben in den Einstellungen. Plane konservativ mit ausreichender Erholung und höchstens einer Steigerungsstufe je Woche.

## Optionale persönliche Plansteuerung

Der Import bleibt abwärtskompatibel. Bei neu erzeugten Plänen fordert Prompt 2.6 Gesamtziel, Strategie, Phasenziele, passende Bereichsstrategien einschließlich Ernährung und Übergangskriterien an. Je Training gehören die Kurzbeschreibung in `workouts[].summary` und Ziel sowie Anleitung in den über `workoutId` verknüpften Eintrag von `extensions.personalPlanning.workouts`. Die fachliche Vorgabe führt keine neuen Pflichtfelder für Altpläne ein.

In `personalPlanning` gelten höchstens 500 Einträge je Liste und 1 bis 1000 Zeichen je Text. Datierte Aufgaben und Impulse reichen vom Startdatum bis zum Sonntag der letzten Planwoche. Optionale Audiobegleitung verwendet `companion.text` für Titel, App und direkten HTTPS-Link sowie `companion.appId` für die Kennung. Eigenständige Audioaufgaben verwenden `title`, `appId` und `offer`. Die Prüfung der tatsächlichen Verfügbarkeit liegt bei ChatGPT.

Für die Direktaktion in den Tagesdetails den HTTPS-Link im Beschreibungstext durch ein Leerzeichen absetzen. MoveHub prüft bei der Anzeige von `companion.text` und bei `offer` einer Motivationsaufgabe die zugehörige `appId` im App-Katalog. Unterstützt wird genau ein Link mit demselben Host wie der HTTPS-Startlink, mindestens zwei einfachen Pfadsegmenten und gegebenenfalls einfachen Abfrageparametern. Die Startseite selbst, Suchpfade wie `/search/…`, Store-Fallbacks und uneindeutige Angaben erzeugen keine Direktaktion. Der Text bleibt in diesen Fällen lesbar. Diese Einschränkung betrifft nur die Anzeige. Import, Sicherung und unveränderter Originaltext bleiben erhalten.

Seit 1.3 kann ein Plan unter `extensions.personalPlanning` Gesamtziel und Strategie, Phasen- und Workout-Erläuterungen, datierte eigenständige Aufgaben, Impulse und Meilensteinkriterien speichern. Das Planschema beschreibt die Felder. Der Import prüft Referenzen, doppelte Kennungen und die Typen. Die bestehenden Pflichtfelder gelten weiter. Begleitungen, Strategiehinweise, Impulse und Kriterien erhalten keinen Erledigungsstatus. Eigenständige datierte Aufgaben werden in der Wochenplanung und den gemeinsamen Tagesdetails dargestellt. Erledigen und Zurücknehmen sind ab dem vorgesehenen Tag möglich.

Beim Import als Revision prüft MoveHub den bisherigen Kalender einschließlich Verschiebungen. Der Start bleibt erhalten. Änderungen an vergangenen oder protokollierten Tagen verhindern ein Ersetzen. Das umfasst zugehörige Workout-Hinweise in `personalPlanning.workouts`, Einzelaufgaben und Impulse. Protokollierte Workout-IDs bleiben auch nach Stufenwechseln geschützt. Für Änderungen an gemeinsam genutzten Workouts nur zukünftige Zuordnungen anpassen. Ein neuer Plan kann separat gespeichert werden.

Beim Wiederverwenden bleiben die Abstände zum Start in lokalen Kalendertagen erhalten. Die Kopie muss vor dem Speichern die bestehende Planprüfung und den Abgleich mit den fälligen Routinen bestehen. Plan- und Sicherungsformat bleiben unverändert.

Ab 1.3-dev05 sind eigenständige datierte Aufgaben in Woche und Tagesdetails sichtbar. Ihre Bestätigung wird unter der vorhandenen Plan-ID, dem lokalen Datum und der Referenz `task:<id>` im vorhandenen Protokoll gespeichert. Sicherungen enthalten diese Einträge. Sportliche Auswertungen und die Bereinigung alter Trainingsprotokolle lassen sie aus. Bei einer manuellen Planüberprüfung erscheint die Anzahl abgeschlossener Aufgaben in der gewählten Zusammenfassung. Details zur Erledigung erfordern zusätzlich das Einzelprotokoll.

Der Bericht übernimmt nur bekannte Planfelder, darunter die unterstützten Felder von `extensions.personalPlanning`. Unbekannte Zusatzfelder, eingebettete Historie und Quelldaten bleiben lokal. Das Profil im Plan-JSON ist leer. Für die eigenen Profildaten gilt die separate Auswahl. Bei abgewähltem App-Katalog entfallen strukturierte App-Verweise und zugehörige Empfehlungen. Freitexte können weiterhin Namen oder persönliche Angaben enthalten.


### Spontane Aktivitäten und Abschluss in der Sicherung

Zusätzliche Aktivitäten verwenden in `sessionLogs` eine eigene Referenz `extra:activity:<id>`. `name` hält die zum Eintrag gewählte Sportart fest. Ein Ersatz nutzt dieselbe Referenz wie die geplante Einheit und speichert den Namen der Ersatzsportart in `replacementActivity` (1 bis 100 Zeichen). Dauer und Belastung sind optional. Der Ersatz ist genau ein abgeschlossener Protokolleintrag. Ohne Ist-Dauer werden dafür keine Minuten aus der Planvorgabe abgeleitet. Historische Tennis-Einträge unter `extra:tennis` bleiben lesbar.

Sicherungen im Format 1.1 übernehmen den vorhandenen Abschlusszeitpunkt als optionales `completedAt` neben `status` und `plan`. Damit kann ein archivierter, abgeschlossener Plan nach dem Einlesen seinen Abschlussschutz behalten. Alte Sicherungen 1.0 und 1.1 bleiben lesbar. Ein fehlender Abschlusszeitpunkt lässt sich aus einem alten Archivstatus allein nicht rekonstruieren.
