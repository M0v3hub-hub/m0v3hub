# MoveHub – Entscheidungen

Status: **bestätigt** (ausdrücklich vom Eigentümer), **angewendet** (Empfehlung umgesetzt, nicht widersprochen), **offen**.

## Branches und App-Versionen

**Bestätigt durch den Eigentümer.** Ab `1.3-dev01` gilt die [Versionskonvention](../AGENTS.md#branch--und-versionskonvention). Die dritte Stelle von `1.2.7` bleibt Teil der Veröffentlichungshistorie. Die nächste reguläre Zielversion ist daher `1.3`.

## Grundsatz und Architektur

| ID | Entscheidung | Status |
|---|---|---|
| E01 | PWA aus HTML, CSS, JavaScript ohne Build, IndexedDB, GitHub Pages, keine Konten, kein Backend | bestätigt (Master-Prompt) |
| E02 | Modularer Monolith: Basis `core/`, Module `plans`, `apps`, `progress`, `settings`, `ai`, Dashboard `home`. KI ohne eigene Seite | bestätigt (Leitlinie) |
| E03 | Eigentümer je Speicher: Gewicht bei Fortschritt, Profil, Routine und Gewohnheiten bei Einstellungen | angewendet |
| E04 | Keine Authentifizierung, Autorisierung oder dauerhafte Protokollierung (Einzelnutzer, lokal, Datensparsamkeit). Nur zentrale Fehlerbehandlung | angewendet, widerspricht dem Wortlaut der Leitlinie, offen zur Bestätigung |
| E05 | KI-Übergabe bleibt manuell (Kopieren und Importieren), Schnittstelle nur austauschbar geschnitten | angewendet |
| E06 | Gewicht wird zusätzlich in MoveHub geführt („Arbeitskopie“, FDDB hat keine Schnittstelle) | angewendet |
| E07 | Keine automatische Pipeline vorerst (Aufwand), Prüfungen lokal | bestätigt |
| E08 | Das Repository ist öffentlich, die Leitlinie darf sichtbar sein | bestätigt |
| E09 | Mehrere verschiedene Coding-Agents, Übergabe über `AGENTS.md` und `docs/` | bestätigt |
| E10 | Altbestand löschen (S3) vorerst nicht | bestätigt |
| E11 | Reihenfolge: Modulumbau, Security, Apps-Seite | bestätigt |
| E12 | Plan-Format 1.0 mit optionalem `changeLog`, Sicherung 1.1 (liest 1.0), Datenbank Version 2 | angewendet |
| E13 | Plan ersetzen archiviert die alte Fassung, Körperdaten werden nicht im Plan gespeichert | angewendet |
| E14 | Schriften lokal gebündelt (OFL), keine externen Ressourcen, Content-Security-Policy | angewendet |
| E15 | Keine Architekturänderung ohne vorherige konkrete Erklärung (Vorhaben, Grund, Auswirkungen/Risiken, Alternative) und ausdrückliche Zustimmung des Eigentümers | bestätigt (21.12.2026) |
| E16 | Optionale `routine.maxTrainingDurationMin` als maximale gewünschte Trainingsdauer, getrennt von verfügbaren Zeitfenstern; alte Daten bleiben gültig | bestätigt im Arbeitsauftrag (21.12.2026) |
| E17 | Workout-Abgleich zuerst als Empfehlung mit Annahme/Ablehnung in ChatGPT; neue Apps fügt Nutzer manuell hinzu; Plan bleibt unverändert bis Entscheidung | bestätigt (Variante A) |

## Apps-Seite

| ID | Frage | Vorschlag | Status |
|---|---|---|---|
| X1 | Logos: ohne Dateien kein Endzustand | Eigentümer liefert PNG mit Transparenz und hinterlegt sie lokal über den Icon-Upload, keine fremden Marken im öffentlichen Repository | offen (wartet auf Dateien) |
| X2 | Bestehende 8 Apps und frei anlegbare Kategorien vs. 6 Apps und 4 feste Säulen | Säulen ersetzen Kategorien. Health Connect und ChatGPT bleiben gespeichert unter „Nicht zugeordnete Apps“. Eigene Apps einer Säule zuordnen | bestätigt / umgesetzt |
| X3 | Weiße Schrift auf `#E9762B` hat ca. 3,0:1 Kontrast (empfohlen 4,5:1) | Wie beauftragt weiß, über ein Token `--on-motivation`, dunkle Schrift (ca. 4,9:1) wäre eine Zeile | bestätigt / umgesetzt (Standard: weiß) |
| X4 | Dunkle Seite im hellen Modus bei heller Bottom Navigation | Wie beauftragt umsetzen (`body[data-route="apps"]`), auf dem Gerät prüfen | bestätigt / umgesetzt |
| X5 | Integrationsstatus | Heute alles „Nur verlinkt“, weitere Stufen im Datenmodell, aber nicht angezeigt, solange es sie nicht gibt | bestätigt / umgesetzt |
| X6 | Karten mit mehr als zwei Apps (eigene Apps) | zwei Spalten, Karten einer Reihe gleich hoch | bestätigt / umgesetzt |

## Sonstiges

| ID | Frage | Status |
|---|---|---|
| Y1 | Phase K (KI-Kontext) vor oder nach der Apps-Seite | umgesetzt nach Apps-Seite |
| Y2 | Abgeleitete Dunkelmodus-Farben (siehe Leitlinie, mit * markiert) bestätigen | offen |

## Planungszentrale in 1.3-dev02

Start reicht den lesenden Zugriff auf fällige Gewohnheiten an Pläne weiter. Jede Quelle bleibt für ihre Einträge zuständig. Für heutige Gewohnheiten sind die vorhandenen Schreibaktionen erreichbar. An anderen Tagen zeigt die Tagesansicht den Verlauf beziehungsweise die Vorschau. Die Datumsnavigation nutzt den bestehenden Hash-Pfad.
