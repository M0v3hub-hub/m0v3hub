# MoveHub

Persönlicher Fitness- und Gesundheits-Hub als Progressive Web App (PWA): Trainingsplan, Tagesaufgabe, Rückmeldungen, Fortschritt und eine Schnittstelle zu ChatGPT. Alle persönlichen Daten bleiben lokal auf dem Gerät (IndexedDB). Es gibt keinen Server, keine Konten und kein Tracking.

**Wichtig:** MoveHub unterstützt Training, ersetzt aber keine ärztliche Beratung.

## Versionsstand

**Entwicklungsstand 1.4-dev03** mit Inhaltslinks in den Tagesdetails, geplanten Meilensteinen im Fortschritt und größeren Touchflächen in schmalen Wochenansichten. Der KI-Prompt bleibt auf Stand 2.6. Eine Prüfung liefert eine Empfehlung in Textform. Für neue oder ausdrücklich gewünschte Planänderungen gelten die [Importvorgaben](docs/JSON-FORMAT.md). Die Schutzmaßnahmen aus dev01 bleiben erhalten. Die veröffentlichte Version ist 1.3. Details stehen im [Changelog](docs/CHANGELOG.md). Für weitere Stände gelten die [Versionsregeln](AGENTS.md#branch--und-versionskonvention) und die [Branchfolge](docs/ZUSAMMENARBEIT.md).

## Version 1.3

„Pläne“ verbindet Training, Ernährung, Gesundheit und Motivation in einer Wochenansicht. Die ausgewählte Tageskarte bietet Kurzinfos und App-Links, die gemeinsamen Tagesdetails zeigen Durchführung und Status. ChatGPT erstellt oder überprüft bereichsübergreifende Pläne über denselben manuellen Prompt-/JSON-Ablauf. Das Brand Kit 1.0 liefert die themeabhängigen Header-Logos und helle Installationsicons für die PWA. [Alle Release-Änderungen](docs/CHANGELOG.md)

## Version 1.1

Neu: Gewohnheiten (Ernährung, Wiegetage), Alltagsroutine, zentraler ChatGPT-Kontext in fünf Ebenen, sichere Datenmigration. Siehe `docs/AENDERUNGEN-1.1.md`.

## Version 1.2

Neue Startseite „Übersicht“ mit Design-Tokens (Hell/Dunkel), lokalen Schriften und linker Navigation am Desktop. Siehe `docs/DESIGN-STARTSEITE.md`.

## Version 1.2.7

Release vom 22.12.2026: Fortschrittsübersicht mit vier Bereichen und historischen Trainings-/Gewohnheitsdaten, Entfernung strukturierter Gesundheits- und Beschwerdedaten aus Erfassung und KI-Bericht sowie lokale Feedbackverwaltung mit eigenständigem JSON-Export. Die Darstellungsauswahl befindet sich jetzt am Ende der Einstellungen. Details: [Changelog](docs/CHANGELOG.md).

## Für Entwickler und Coding-Agents

Einstieg: [AGENTS.md](AGENTS.md). Danach `docs/LEITLINIE.md`, `docs/CODEMAP.md`, `docs/BACKLOG.md`, `docs/ENTSCHEIDUNGEN.md`, `docs/ZUSAMMENARBEIT.md`. Basisprüfungen mit `node tools/check.mjs`, vollständige Suite mit `node tools/check.mjs --e2e`. Übergabeprompt zum Kopieren: `docs/UEBERGABEPROMPT.md`.

## Inhalt

| Ordner / Datei | Zweck |
|---|---|
| `index.html`, `manifest.webmanifest`, `sw.js` | App, Installierbarkeit, Offlinebetrieb |
| `js/` | `app.js` verbindet `core/`, `home/` und `modules/`. IndexedDB und Sicherung liegen in `core/data/`, reine Fachlogik in den jeweiligen `domain/`-Ordnern |
| `css/`, `icons/` | Aussehen |
| `schema/`, `examples/` | JSON-Formate und ein erfundener Beispielplan |
| `tests/` | Logik, Modulgrenzen, Konsistenz, Escaping und Browserabläufe (Python, Playwright, Chromium) |
| `docs/` | Bedienung, Bereitstellung, Architektur, JSON-Format, Testprotokoll |

## Schnellstart

1. Bereitstellen: `docs/BEREITSTELLUNG.md` (GitHub Pages, ca. 10 Minuten).
2. Auf dem Handy in Chrome öffnen und „App installieren“ wählen.
3. Bedienen: `docs/BEDIENUNG.md`.

Für den lokalen Start im Projektordner `python3 -m http.server 8000` ausführen und [localhost](http://localhost:8000) öffnen. Für Browserprüfungen siehe [Zusammenarbeit](docs/ZUSAMMENARBEIT.md).

## Datenschutz

Dieses Repository ist öffentlich. Es enthält nur Programmcode und erfundene Beispieldaten. **Sicherungsdateien und echte Pläne mit persönlichen Angaben gehören nicht hierher.** Die `.gitignore` schützt vor versehentlichem Hochladen von Sicherungsdateien beim Arbeiten mit Git.
