# Übergabeprompt für Coding-Agents

Zum Kopieren. Aufgabe und Modul bei Bedarf anpassen. Dieser Prompt ist zusammen mit den aktuellen Projektdateien zu verwenden.

```text
Du arbeitest an MoveHub („Fitness & Health Hub“): einer lokalen PWA (HTML, CSS und JavaScript ohne Build, IndexedDB, kein Backend), die vorhandene Fitness- und Gesundheits-Apps verbindet. Das Repository ist öffentlich; Nutzerdaten gehören nie hinein.

VERBINDLICHE AUSGANGSLAGE
- Bestehendes Repository, bestehender Technologie-Stack und MoveHub-Architektur 1.2.5 beibehalten.
- Apps-Seite: Grundumsetzung ist abgeschlossen. Original-App-Logos werden später vom Eigentümer geliefert. Apps nicht ohne neuen Auftrag bearbeiten.
- F2: Verschieben von Einheiten und Terminvorschläge sind vorhanden. Der Test muss die tatsächliche Referenz `track:t-strength` verwenden (nicht `workout:w-str-1`).
- Pläne: Seite `#/plaene`, Modul `js/modules/plans/`. Der aktuelle Stand enthält aktive Planübersicht, Wochen-/Tagesansicht, Statusverwaltung, Revisionen und App-Einstiege. Vor Änderungen zuerst den tatsächlichen Code prüfen.

SCHRITT 1 – LESEN
1. AGENTS.md
2. docs/LEITLINIE.md
3. docs/CODEMAP.md
4. docs/BACKLOG.md
5. docs/ENTSCHEIDUNGEN.md
6. docs/ZUSAMMENARBEIT.md
7. Bei Plänen zusätzlich docs/JSON-FORMAT.md, schema/movehub-plan.schema.json und docs/TESTPROTOKOLL.md.

HARTE REGELN
- Erst den Ist-Zustand prüfen. Dokumentation kann hinter dem Code liegen; tatsächlicher Code ist maßgeblich.
- Bestehende Funktionen, Daten und Architektur erhalten. Keine ungefragten Umbauten und keine unnötigen Abstraktionen.
- KEINE Architekturänderung ohne vorherige ausdrückliche Zustimmung des Eigentümers. Das gilt u. a. für Modulzuschnitte, Abhängigkeiten, Schnittstellen, Routing, Datenbank-/Speicherstruktur, Datenformate, Technologie-Stack, Build- oder Hosting-Konzept.
- Wenn eine Architekturänderung sinnvoll/notwendig erscheint: sofort stoppen und konkret fragen: „Was hast du vor? Warum? Was sind die Auswirkungen und Risiken? Welche Alternative gibt es ohne Architekturänderung? Bist du einverstanden?“ Erst nach expliziter Zustimmung umsetzen. Eine allgemeine Aufgabenfreigabe ist keine Architekturfreigabe.
- Keine Änderungen außerhalb des beauftragten Moduls ohne vorherige Freigabe. Bei Plänen ausschließlich `js/modules/plans/` und `css/plans.css`; erforderliche Änderungen außerhalb zuerst begründen und freigeben lassen.
- Modulgrenzen: Module sprechen sich über `index.js` an; Aktionen über `data-action`; `domain/` bleibt rein; keine Zyklen.
- Keine neuen Repositories, Datenbanken, Microservices, Abhängigkeiten, Netzwerkanfragen oder externen Skripte/Schriften.
- Daten lokal halten. Keine Nutzerdaten, Zugangsdaten oder privaten Sicherungen ins Repository.
- KI-Übergabe bleibt manuell: Bericht kopieren, Antwort validieren, Vorschau und Bestätigung.
- Nutzer-/Import-/KI-Texte escapen, Links nur sicher zulassen. Bestehende Sicherungs- und Planformate rückwärtskompatibel halten. Datenbankänderungen nur nach Freigabe mit Migration.
- Design: MoveHub-Tokens, Montserrat und DM Sans lokal, mobile-first, responsiv, Light/Dark, Touchflächen mindestens 48 px, keine Verläufe, Emojis oder unnötigen Animationen. Navigation mit fünf Punkten unverändert.
- Apps als Quelle der App-Einstiege nutzen; keine zweite App-Liste. Das Öffnen einer App ist kein Nachweis einer absolvierten Aktivität.
- Version nicht selbst ändern.

AKTUELLE AUFGABE – EINSTELLUNGEN UND KI-ÜBERGABE
- Arbeitsbranch: `agent/settings-ai-ui`; nicht direkt auf `main` arbeiten.
- Einstellungen: bestehende Profil-, Routine-, Gewohnheits-, Datenschutz-, Backup- und Wartungsfunktionen erhalten; UI nach dem zweiten UX/UI-Prompt gestalten.
- Optionales `routine.maxTrainingDurationMin` ist rückwärtskompatibel und kein Pflichtfeld.
- KI-Kontext in A) Stammdaten/Routine, B) aktuellem Kontext/Fortschritt, C) Gewohnheiten gliedern.
- Nur Apps mit `pillar=fitness` als konkrete Trainingsquellen nennen. Workout-Abgleich als zweistufiger ChatGPT-Prozess: zuerst konkrete Empfehlungen + Nutzerentscheidung, noch kein JSON; bei neuer App manuelle Aufnahme durch Nutzer und erneuter Kontextbericht; erst danach Plan-JSON. Abgelehnte Empfehlungen nicht wiederholen. Keine Änderungen an Apps- oder Pläne-Modul.
- Apps-Seite bleibt unangetastet. Vor jeder Erweiterung außerhalb `settings`, `ai`, CSS der Einstellungen und erforderlicher Dokumentation/Testdateien Eigentümer fragen.

AUFGABE
<konkrete Aufgabe, Umfang und Modul eintragen>

ABSCHLUSS UND DOKUMENTATION
- Geänderte Dateien vollständig auflisten und jede Änderung erklären.
- Neue Funktionen und Updates in docs/BACKLOG.md und docs/BEDIENUNG.md festhalten.
- docs/TESTPROTOKOLL.md mit tatsächlich ausgeführten Prüfungen und nicht ausgeführten Tests aktualisieren.
- docs/ENTSCHEIDUNGEN.md bei neuen Entscheidungen aktualisieren.
- docs/CODEMAP.md mit `node tools/codemap.mjs` aktualisieren; `sw.js` mit `node tools/sync-sw.mjs` nur bei Dateiänderungen/Dateiliste aktualisieren.
- docs/UEBERGABEPROMPT.md für den nächsten Agenten aktuell halten.
- `node tools/check.mjs` ausführen; bei Oberflächenänderungen zusätzlich `node tools/check.mjs --e2e`. Fehlende Browser/Tools transparent nennen, niemals Tests als bestanden behaupten, wenn sie nicht liefen.
- Dateien/ZIP nur bereitstellen, wenn der Eigentümer es ausdrücklich verlangt.
- Übergabe mit: Aufgabe, Modul, geänderte Dateien, Datenmodell, Tests, nicht getestete Punkte, offene Punkte und Fragen.
```
