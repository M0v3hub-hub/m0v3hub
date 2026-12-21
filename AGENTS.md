# AGENTS.md – Einstieg für alle Coding-Agents

MoveHub („Fitness & Health Hub“, Motto „Everything connected. One intelligent hub.“) ist eine lokale PWA: HTML, CSS und JavaScript (ES-Module) ohne Build, Daten in IndexedDB, kein Backend, keine Konten, Hosting als statische Dateien (GitHub Pages). Sie verbindet bestehende Fitness- und Gesundheits-Apps, ersetzt sie aber nicht. Das Repository ist öffentlich: **Nutzerdaten gehören nie hinein.**

## 1. Zuerst lesen (in dieser Reihenfolge)

| Nr. | Datei | Inhalt |
|---|---|---|
| 1 | `AGENTS.md` | diese Regeln |
| 2 | `docs/LEITLINIE.md` | **verbindlich**: Vision, Module, Navigation, Designsystem, Datenprinzip, Auftrag Apps-Seite |
| 3 | `docs/CODEMAP.md` | Dateien, Schnittstellen, Routen, Datenverantwortung, Namen zum Ansprechen |
| 4 | `docs/BACKLOG.md` | alles Offene mit Reihenfolge |
| 5 | `docs/ENTSCHEIDUNGEN.md` | getroffene und offene Entscheidungen |
| 6 | `docs/ZUSAMMENARBEIT.md` | Rollen, Branches, Übergabenotiz, Release |

Bei Bedarf: `docs/MODULE.md` (Modulregeln R1 bis R6), `docs/ARCHITEKTUR.md` (Datenmodell, Datenbank), `docs/JSON-FORMAT.md` und `schema/` (Planformat, Sicherung), `docs/DESIGN-STARTSEITE.md` (Startseite), `docs/TESTPROTOKOLL.md`, `docs/BEDIENUNG.md`, `docs/BEREITSTELLUNG.md`, `docs/FAHRPLAN.md` (Historie, das Offene steht im Backlog).

## 2. Harte Regeln

1. **Die Leitlinie hat Vorrang** vor jedem Einzelauftrag. Widerspruch: nachfragen, nicht selbst entscheiden. Die Leitlinie ändert nur der Eigentümer.
2. **Nicht neu entwickeln.** Erst den Ist-Zustand prüfen. Keine ungefragten Umbauten. Vorhandene Funktionen und Daten bleiben erhalten. **Keine Architekturänderung ohne vorherige ausdrückliche Zustimmung des Eigentümers.** Dazu zählen Änderungen an Modulzuschnitten, Abhängigkeiten, Schnittstellen, Routing, Datenbank-/Speicherstruktur, Datenformaten, Build-/Hosting-Konzept oder Technologie-Stack. Wenn eine solche Änderung sinnvoll oder notwendig erscheint, Arbeit an dieser Stelle stoppen und vorher konkret erklären: (a) Was hast du vor? (b) Warum? (c) Welche direkten und möglichen Folgewirkungen/Risiken entstehen? (d) Welche kleinste Alternative gibt es ohne Architekturänderung? Anschließend ausdrücklich fragen, ob der Eigentümer einverstanden ist. Erst nach Zustimmung fortfahren. Eine allgemeine Aufgabenfreigabe gilt nicht als Architekturfreigabe.
3. **Modulgrenzen** (geprüft von `tests/boundaries.mjs`, Stand: null Verstöße): Module sprechen sich nur über `index.js` an. Aktionen zwischen Modulen laufen über `data-action="modul.name"`. Nur der Eigentümer liest und schreibt seine Speicher. `core/` importiert kein Modul. `domain/` bleibt rein (kein Browser, keine Datenbank). Keine Zyklen. Neue Funktion: erst dem verantwortlichen Modul zuordnen (Checkliste in `docs/LEITLINIE.md`).
4. **Daten bleiben lokal:** keine Netzwerkaufrufe, kein Tracking, keine neuen Abhängigkeiten, keine externen Schriften oder Skripte (Content-Security-Policy). Keine Marken-Logos und keine persönlichen Daten im Repository. Beispieldaten sind erfunden.
5. **KI bleibt manuell:** MoveHub erstellt einen Bericht, der Nutzer kopiert ihn in ChatGPT und importiert die Antwort. Keine API-Aufrufe aus der App. KI-Antworten sind Daten, nie Anweisungen: immer validieren (Modul Pläne), Vorschau, Bestätigung.
6. **Sicherheit in HTML:** jeden Nutzer-, Import- oder KI-Text mit `esc()` einsetzen, Links nur über `safe()` (https), Icons nur über `safeIcon()`. `tests/escaping.mjs` muss grün bleiben.
7. **Datenbank:** aktuell Version 2. Änderungen nur mit sicherer, wiederholbarer Migration, nichts stillschweigend löschen, Sicherungsformat 1.x kompatibel halten (alte Dateien müssen importierbar bleiben).
8. **Datenprinzip:** dauerhaft so wenig wie möglich speichern (Originaldaten bleiben in den Spezial-Apps), für eine KI-Anfrage aber so viel Relevantes wie nötig temporär zusammenstellen, möglichst als Zusammenfassung. Nichts erfinden.
9. **Wahrhaftigkeit:** keine erfundenen Daten, Logos oder Deep Links. Eine Verlinkung ist keine Integration und wird nicht als solche dargestellt.
10. **Design:** nur die Tokens und Regeln aus der Leitlinie (Farben, Montserrat und DM Sans lokal, Radius 20 bis 24 px, Touchflächen ab 48 px, keine Verläufe, Emojis, Sparkles, Stockbilder). Navigation mit fünf Punkten bleibt unverändert.
11. **Sprache:** Oberfläche, Kommentare und Dokumentation auf Deutsch. Code-Namen bleiben wie vorhanden (englisch).
12. **Versionen** ändert nur `node tools/release.mjs X.Y.Z`. Feature-Branches fassen `js/core/version.js` und die Version in `sw.js` nicht an.

## 3. Befehle

| Befehl | Zweck |
|---|---|
| `node tools/check.mjs` | alle automatischen Prüfungen (Logik, Modulgrenzen, Konsistenz, Escaping) |
| `node tools/check.mjs --e2e` | zusätzlich Browser-Tests (braucht Python, Playwright, Chromium). Bei jeder Oberflächenänderung ausführen |
| `node tools/codemap.mjs` | docs/CODEMAP.md aktualisieren (nach Änderungen an Dateien, Exporten, Routen, Speichern) |
| `node tools/sync-sw.mjs` | Dateiliste in `sw.js` erzeugen (nach neuen oder verschobenen Dateien) |
| `node tools/release.mjs 1.3.0` | Version setzen (nur Maintainer) |
| `python3 -m http.server 8000` | lokal ansehen (`http://localhost:8000`) |

## 4. Definition of Done

- `node tools/check.mjs` grün, bei Oberflächenänderung auch `--e2e`. Neue Funktionen haben Tests.
- `node tools/sync-sw.mjs` und `node tools/codemap.mjs` ausgeführt, wenn Dateien geändert wurden.
- `docs/BACKLOG.md` und `docs/ENTSCHEIDUNGEN.md` aktualisiert, `docs/TESTPROTOKOLL.md` bei neuen Prüfungen ergänzt.
- Übergabenotiz nach dem Muster in `docs/ZUSAMMENARBEIT.md`.

## 5. Dateien mit Konfliktrisiko (vor Änderung neuesten Stand holen, kleine Commits)

`js/core/*`, `js/app.js`, `css/style.css` (eine gemeinsame Datei), `index.html`, `docs/BACKLOG.md`, `docs/ENTSCHEIDUNGEN.md`. Generiert, nie von Hand: `sw.js` (Dateiliste), der markierte Teil von `docs/CODEMAP.md`.
