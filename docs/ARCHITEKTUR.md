# MoveHub – Architektur und Datenmodell

Stand 1.3. Für Zuständigkeiten siehe [Modulkarte](MODULE.md), für Pfade und Schnittstellen [Codeübersicht](CODEMAP.md).

## 1. Die wichtigsten Entscheidungen

| Nr. | Entscheidung | Begründung |
|---|---|---|
| E1 | Reines HTML, CSS und JavaScript (ES-Module), kein Build-Schritt | Dateien laufen direkt auf GitHub Pages. Weniger Technik, weniger Wartung. |
| E2 | Keine Frameworks, keine externen Bibliotheken zur Laufzeit | Offline und ohne Abhängigkeiten. Diagramme als eigenes schlankes SVG. |
| E3 | Modularer Monolith mit reiner Domänenlogik | Start verdrahtet die Module. Fachmodule kapseln Datenzugriffe und stellen öffentliche Schnittstellen bereit. |
| E4 | IndexedDB mit eigener Repository-Schicht und Versions-Migrationen | Updates dürfen Daten nie verlieren. Spätere Schemaänderungen bleiben an einer Stelle. |
| E5 | Navigation per `#/`-Adressen (Hash-Routing) | GitHub Pages kennt keine Server-Umleitungen. Funktioniert auch unter einem Unterpfad (`/repo-name/`). |
| E6 | Alle Pfade relativ, nie mit führendem `/` | Die App läuft im Unterpfad von GitHub Pages. |
| E7 | Kalendertage sind Text `JJJJ-MM-TT` (lokal), Wochentage nach ISO (1 = Montag) | Vermeidet Zeitzonen- und Sommerzeitfehler. Nur Zeitstempel sind UTC (`date-time`). |
| E8 | Der Kalender wird **berechnet**, nicht gespeichert | Quelle der Wahrheit sind Plan, Einheitenprotokoll und bestätigte Anpassungen. Es gibt keinen Zustand, der auseinanderlaufen kann. |
| E9 | ChatGPT liefert immer einen **vollständigen** Plan (neue `revision`), keine Teiländerungen | Einfacher und robuster. MoveHub zeigt eine Importvorschau. Eine manuelle Überprüfung kann auch mit einer Empfehlung ohne JSON enden. |
| E10 | Eigener kleiner Validator in JavaScript statt einer Schema-Bibliothek | Passt zu E2. Die Schema-Dateien dienen als Dokumentation und für externe Prüfung. |
| E11 | Vorschläge statt stiller Änderungen | Jede Planänderung ist ein Eintrag im Anpassungsprotokoll mit Begründung und Entscheidung. |

## 2. Ordnerstruktur

Die aktuelle Struktur mit Modulen, Schnittstellen und Regeln steht in `docs/MODULE.md`. Kurz: `js/core/` (Basis), `js/modules/<name>/` (plans, apps, progress, settings, ai), `js/home/` (Dashboard), `js/app.js` (Start).

## 3. Datenmodell (IndexedDB)

Datenbank `movehub`, Version 2. Schlüssel und Indizes definiert [db.js](../js/core/data/db.js). Die Versionsnummer der Datenbank ist unabhängig von App- und Austauschformaten.

| Store | Schlüssel | Indizes | Inhalt |
|---|---|---|---|
| `meta` | `key` | – | Unter anderem `lastBackupAt`, `createdAt`, `promptExtra` und `feedbackEntries` |
| `profile` | `id` | – | Lokales Profil, getrennt vom leeren Profil im Plan |
| `settings` | `id` | – | Einstellungen einschließlich Darstellung und Sicherungserinnerung |
| `routine` | feste ID `main` | – | Wochenverfügbarkeit, Termine, bevorzugte Zeiten und optional `maxTrainingDurationMin` (maximal gewünschte Trainingsdauer in Minuten) |
| `categories` | `id` | `order` | Kategorien des App-Hubs |
| `apps` | `id` | `categoryId`, `order` | Apps: Name, `launchUrl`, `fallbackUrl`, Icon, `builtIn` |
| `plans` | `planId` | `status`, `updatedAt` | Plan mit Status und bereinigtem Plan-JSON |
| `sessionLogs` | `id` | `planId`, `date`, `[planId, date]` | Einheitenprotokoll und Status datierter persönlicher Planaufgaben (`task:`-Referenzen) |
| `adaptationLog` | `id` | `planId`, `createdAt` | Vorschläge und Entscheidungen mit Begründung |
| `weights` | `id` | `date` | Mehrere Messungen pro Tag möglich |
| `habits` | `id` | – | Gewohnheiten |
| `habitCompletions` | `id` | `habitId`, `date` | Historische Abhakungen |
| `weightEntries`, `dailyChecks` | jeweils `date` | – | Altbestände der Datenbankversion 1 |

**Migration von 1 auf 2.** Beim Upgrade kopiert `onupgradeneeded` Gewichte nach `weights` und bestätigte Ernährungstage nach `habitCompletions`. Deterministische IDs verhindern Duplikate bei Wiederholung. Die alten Stores bleiben beim Upgrade erhalten. Das optionale Routinefeld `maxTrainingDurationMin` erfordert keine neue Datenbankversion.

**Sicherung.** [backup.js](../js/core/data/backup.js) schreibt Format 1.1 und liest auch 1.0. Das Exportfeld `weightEntries` stammt aus `weights`. Der reguläre Export enthält kein Feedback. [Einstellungen](../js/modules/settings/settings.js) liest lokale Einträge vor der Wiederherstellung und schreibt sie danach zurück. Der separate Feedbackexport hat das Format `movehub-feedback` 1.0 und keinen Import.

**Pläne.** Es kann höchstens ein Plan aktiv sein. Die Planverwaltung unterscheidet auch Entwürfe, geplante, pausierte, abgeschlossene, abgebrochene und archivierte Pläne.

**Persönliche Daten liegen nie im Code.** Das Profil startet leer bzw. mit neutralen Beispielwerten und wird im ersten Start oder in den Einstellungen ausgefüllt.

## 4. Datenfluss der Trainingssteuerung

```
Plan (JSON) ─┐
Protokoll ───┼─► calendar.js ─► Vorschau (14 Tage und ganzer Plan)
Anpassungen ─┘
Protokoll ───► progression.js ─► Vorschläge (mit Begründung) ─► adaptationLog (proposed)
                                                       Nutzer bestätigt/lehnt ab
                                                                   ▼
                                                  adaptationLog (accepted/rejected)
```

### 4.1 Planwochen und Stufen

- Woche 1 ist die Kalenderwoche (Mo–So) des `startDate`. Die Phasen laufen nacheinander (`durationWeeks`).
- Ein Eintrag im Wochenmuster verweist auf ein festes Workout **oder** auf eine *Progressionsreihe* (`track`). Eine Reihe besteht aus Stufen, jede mit einer `plannedWeek`.
- **Geplante Stufe** zu einem Datum = letzte Stufe mit `plannedWeek` ≤ aktuelle Planwoche. Daran sieht man schon heute, was in drei Wochen vorgesehen ist.
- **Tatsächliche Stufe** = geplante Stufe minus **Verzögerung** (ganze Zahl ≥ 0 je Reihe). Die Verzögerung ergibt sich aus der Summe der bestätigten `delay_steps`-Einträge im Anpassungsprotokoll.
- Stufe ist nie kleiner als die erste und nie größer als die letzte der Reihe.

### 4.2 Regelwerk (`progression.js`)

Reine Funktion: `evaluate(plan, logs, adaptations, today) → Vorschläge[]`. Keine Zeit-, Zufalls- oder Speicherzugriffe. Gleiche Eingabe liefert immer die gleiche Ausgabe.

| Situation | Vorschlag | Wirkung |
|---|---|---|
| Einheit erledigt, Belastung unkritisch, genügend Einheiten in Folge (`advance`) und Verzögerung > 0 | Aufholen | `delta: −1` (höchstens `maxStepsPerTrackPerWeek`) |
| Belastung oder Status laut `repeat` | Stufe wiederholen | `delta: +1` |
| Mehrere problematische Einheiten in Folge (`regress`) | Reduzieren | `delta: +stepsBack` |
| Einheit verpasst | Verschieben (höchstens `maxShiftDays`), kein Doppeltraining | `move_session` oder `skip_session` |
| Tennis gespielt | Nächste Laufeinheit in der Nähe darf entfallen | `replace_session` |
| Lange Pause | Planüberprüfung vorschlagen | Hinweis, optional ChatGPT-Bericht |

Ohne Vorschläge bleibt der Plan unverändert. Der Plan steigert sich **nie** von selbst über die geplante Stufe hinaus; es gibt nur Verzögerung und Aufholen bis zur Planlinie. Die Lauf- und Krafttraining-Regeln sind getrennt (`trackIds` bzw. `workoutTypes` je Regel).

### 4.3 Bereinigung von Altdaten

Bei der Initialisierung und nach der Wiederherstellung entfernen Einstellungen und Pläne bekannte Profil- und Protokollfelder. `purgeHealthData()` bereinigt auch bestehende Pläne. Die [Importregeln](JSON-FORMAT.md) beschreiben die Filter. Aus Freitexten lassen sich sensible Angaben nicht zuverlässig entfernen.

### 4.4 Bereichsübergreifende Tagesplanung

Pläne stellt datumsbezogen Training und optionale persönliche Planaufgaben bereit. Beim Start übergibt die App dem Planmodul die bestehende Funktion für fällige bzw. historisch dokumentierte Gewohnheiten. Die Wochenkarte und die gemeinsame Tagesdetailansicht verwenden den bestehenden Aufgabenstatus. Die Fortschrittsanzeige berücksichtigt erledigbare Einzelaufgaben. Empfehlungen, Impulse und reine Strategiehinweise erhalten keinen eigenen Aufgabenstatus. Details zu Format und Revisionen stehen im [JSON-Format](JSON-FORMAT.md).

## 5. App-Hub und Startlinks

Das Modul Apps verwaltet die Zuordnung zu den vier Säulen und die Start- und Ersatzlinks. Ein Link belegt weder eine Installation noch ein absolviertes Training. Der auswählbare KI-Kontext nutzt die Apps-Seite als Quelle für die Kennungen und Verknüpfungsinformationen aller vier Bereiche. Konkrete Workout-Suchen verwenden Fitness-Apps mit vorhandener ID.

## 6. PWA, Offline und Updates

- **Service Worker:** App-Shell (HTML, CSS, JS, Icons) wird bei der Installation vorab geladen und danach zuerst aus dem Cache bedient. Cache-Name enthält die App-Version.
- **Update:** Der neue Service Worker wartet. Die App zeigt „Neue Version verfügbar – jetzt aktualisieren“ und lädt erst nach Bestätigung neu.
- **Daten sind nie im Cache.** Sie liegen in IndexedDB und werden von Cache-Updates nicht berührt.
Die Einstellungen bieten Speicherschutz, Sicherungserinnerung und Dateiexport. Externe Dienste sind offline nicht zuverlässig erreichbar.

## 7. ChatGPT-Austausch

1. `report.js` baut einen Kontextbericht aus Profil, Zielen, Plan, Protokoll (letzte 8 Wochen), Gewicht und Regeln.
2. Der Nutzer sieht den Bericht als Vorschau und kann Abschnitte abwählen (z. B. Gewicht). Erst dann wird kopiert.
3. Die Standardregeln und Formatvorgaben entstehen in `js/modules/ai/domain/report.js`. Die Prompt-Version ist unabhängig von der App-Version.
4. Die Antwort wird eingefügt oder als Datei importiert: Validierung → Kreuzprüfung → Vorschau → „Ersetzen“ oder „Als neuen Plan hinzufügen“.

MoveHub behauptet nirgends, den ChatGPT-Verlauf zu kennen.

Für die Planübernahme bereinigt `training.js` das eingelesene JSON vor der Prüfung durch `validatePlan`. Siehe [JSON-Format](JSON-FORMAT.md) und [Bedienung](BEDIENUNG.md).

## 8. Tests

- Die lokale und automatisierte Prüfsuite ist in [Zusammenarbeit](ZUSAMMENARBEIT.md) beschrieben.

- Manuelle Tests (Android, Installation, Offline, Update) werden im Testprotokoll mit Datum und Ergebnis geführt. Was nicht geprüft werden konnte, steht dort ausdrücklich.

## 9. Datenschutz und GitHub

- GitHub Pages in der kostenlosen Variante setzt ein öffentliches Repository voraus. Im Repository liegt daher **nur Programmcode** und erfundene Beispieldaten.
- Alle persönlichen Daten bleiben in IndexedDB. Die Anwendung sendet keine Daten an Dritte und enthält keine Analyse- oder Trackingdienste.
- Backup-Dateien enthalten persönliche Daten. Sie gehören nie in das Repository, und die Anleitung weist darauf hin.

## 9.1 Datenprinzip für KI-Anfragen

Dauerhaft gespeichert wird nur, was MoveHub selbst braucht. Für eine KI-Anfrage darf und soll MoveHub dagegen alles temporär zusammenstellen, was für eine gute und sichere Planung nötig ist, möglichst als Zusammenfassung (Kennzahlen statt Rohdaten). Der Bericht wird nicht gespeichert. Der Nutzer sieht vor dem Kopieren genau, was übertragen wird. Fehlende Angaben werden nie erfunden, die KI nennt Annahmen und Unsicherheiten. Den Stand der KI-Aufgaben dokumentiert der [Backlog](BACKLOG.md).

## 9.2 Herkunft von Daten (Konvention)

Datensätze, die später aus externen Quellen kommen könnten (Gewicht, Protokolleinträge, Abhakungen), bekommen bei Bedarf ein optionales Feld `source` (z. B. `health-connect`) und, nur wenn nötig, `externalId`. **Ein fehlendes `source` bedeutet: manuell in MoveHub erfasst.** Dadurch ist keine Migration nötig, und externe Daten bleiben von eigenen unterscheidbar. Heute wird nichts davon gebraucht oder angelegt.

## 10. Produktgrenzen

Keine direkte Health-Connect-Anbindung oder Gerätesynchronisierung. Planänderungen aus ChatGPT werden als vollständiger Plan übergeben. Offene Themen stehen im [Backlog](BACKLOG.md).
