# MoveHub – Zusammenarbeit mehrerer Agents

Für alle Coding-Agents gelten die [Projektregeln](../AGENTS.md). Lokale Prüfungen und GitHub Actions ergänzen einander.

## Automatische Prüfungen

[MoveHub Tests](../.github/workflows/tests.yml) startet bei Pull Requests gegen `main`, manuell über `workflow_dispatch` und bei Pushes auf `agent/settings-ai-ui`. Ein gewöhnlicher Push auf andere Arbeitsbranches startet diesen Workflow allein nicht.

Für lokale Browserprüfungen in einer Python-Umgebung `python3 -m pip install -r tests/requirements-ci.txt` und `python3 -m playwright install chromium` ausführen. Im Projektstamm prüft `node tools/check.mjs --e2e` dieselben fünf Bereiche wie die CI. Der Workflow sichert bei Fehlern verfügbare Diagnosedateien sieben Tage. Lokales Ergebnis, CI für den konkreten Commit und Android-Abnahme getrennt belegen.

## Freigaben

Verbindlich ist die [Branch- und Versionskonvention](../AGENTS.md#branch--und-versionskonvention). Die App-Version folgt dem Branch. Datenbank, Sicherungsformat und KI-Prompt besitzen eigene Versionsfolgen.

## Entwicklungsstände anlegen

| Ausgangspunkt | Neuer Branch | Sichtbare App-Version |
|---|---|---|
| `main` bei `b1267df`, veröffentlicht als `1.2.7` | `movehub/v1.3-dev01` | `1.3-dev01` |
| Abschluss von `movehub/v1.3-dev01` | `movehub/v1.3-dev02` | `1.3-dev02` |
| Abschluss von `movehub/v1.3-dev02` | `movehub/v1.3-dev03` | `1.3-dev03` |
| Nach Veröffentlichung von `1.3` auf `main` | `movehub/v1.4-dev01` | `1.4-dev01` |

Nur die erste Zeile beschreibt die Umstellung. Die weiteren Zeilen zeigen Beispiele. Der historische Stand `1.2.7` erhält weder einen neuen Namen noch einen rückwirkenden Tag.

1. Remote-Stand und Tags abrufen. Bei einem neuen Ziel von `origin/main` ausgehen, sonst vom letzten abgeschlossenen Entwicklungscommit. Bei flachem Checkout den benötigten Branch ausdrücklich abrufen. Versionsfolge numerisch prüfen.
2. Beispiel für den zweiten Stand beim vorliegenden Abschluss von dev01
   ```sh
   git fetch origin movehub/v1.3-dev01
   git switch -c movehub/v1.3-dev02 FETCH_HEAD
   node tools/release.mjs 1.3-dev02
   ```
3. Mehrere zusammengehörige Commits sind innerhalb eines offenen Standes möglich. Vor Abschluss den Changelog mit `# 1.3-dev02 – …` beginnen, den Diff gegen den Vorgänger prüfen und alle Prüfungen dokumentieren. Branch und Abschlusscommit in der Übergabe nennen. Bei weiteren Arbeiten den nächsten Branch erstellen.
4. Die Versionsprüfung kontrolliert Format und Übergang. Abstammung, Vollständigkeit des Changelogs und Zustimmung zusätzlich prüfen. Für den ausdrücklich genehmigten Architekturwechsel beispielsweise `node tools/release.mjs 2.0-dev01 --major-approved` auf dem dazugehörigen Branch verwenden. Das Argument ersetzt keine Freigabe.
5. Tests bei Bedarf manuell über GitHub Actions starten. Entwicklungsbranches werden nicht nach `main` gemergt. Für den freigegebenen Stand gilt die [Release-Anleitung](BEREITSTELLUNG.md#aktualisieren).

## Rollen

| Rolle | Aufgabe |
|---|---|
| Development | Struktur, Technik, Migrationen, Sicherheit, Tests. Hält die Modulgrenzen ein |
| Funktion/Produkt | neue Funktionen im richtigen Modul, klare Zuständigkeit, keine doppelte Logik, Produktphilosophie schützen |
| UX/UI | Gestaltung nach Designsystem, Konsistenz zwischen Modulen, Navigation unverändert |
| Maintainer (Eigentümer oder von ihm bestimmter Agent) | führt nach Freigabe zusammen und setzt freigegebene Versionen. Nur der Eigentümer ändert die Leitlinie |

## Regeln für paralleles Arbeiten

1. **Ein Agent je Modul gleichzeitig.** Modulübergreifende Aufgaben vorher mit dem Eigentümer abstimmen und die Zuständigkeit festlegen.
2. **Ein Branch je Entwicklungsstand.** Parallele Arbeiten koordinieren und keine konkurrierenden Nachfolger anlegen.
3. **Vor dem Start** den neuesten Stand holen und die Dokumente lesen (Reihenfolge in `AGENTS.md`). **Vor dem Zusammenführen** erneut den Stand holen und neu prüfen.
4. **Dateien mit Konfliktrisiko** nur mit kleinen, gezielten Änderungen anfassen: `js/core/*`, `js/app.js`, `css/style.css`, `index.html`, `docs/BACKLOG.md`, `docs/ENTSCHEIDUNGEN.md`. `sw.js` und der markierte Teil von `docs/CODEMAP.md` werden nie von Hand bearbeitet, sondern mit den Werkzeugen erzeugt (Konflikte dort: Werkzeug neu ausführen).
5. **Neue Datei:** in ein Modul oder in `core/` (Ordner entscheidet die Zuordnung), dann `node tools/sync-sw.mjs` und `node tools/codemap.mjs`.
6. **Versionen** nach der obigen Folge setzen. Changelog und App-Version bei jedem Entwicklungsstand aktualisieren.
7. **Datenbank, Plan-Format, Sicherungsformat:** nur mit Migration und Abstimmung, Rückwärtskompatibilität prüfen.
8. **Leitlinie und Entscheidungen:** Konflikte nicht selbst auflösen, sondern in der Übergabenotiz als Frage an den Eigentümer stellen.
9. Keine persönlichen Daten, keine Marken-Logos, keine Zugangsdaten in Commits, Issues oder Notizen.

## Definition of Done

Die [Abschlusskriterien](../AGENTS.md) gelten für Tests, generierte Dateien, Dokumentation und Übergabe. Dokumentiere offene Prüfungen ausdrücklich.

## Übergabenotiz (in die Beschreibung des Branches oder als Antwort)

```
Aufgabe:            <ID aus dem Backlog, Kurzbeschreibung>
Rolle / Modul:      <Development | Funktion | UX>  /  <plans | apps | progress | settings | ai | home | core>
Geändert:           <Dateien und was>
Datenmodell:        <unverändert | Änderung und Migration>
Tests:              <Befehle und Ergebnis, z. B. check.mjs grün, e2e 65/65>
Nicht getestet:     <z. B. echtes Android-Gerät>
Offene Punkte:      <für BACKLOG.md>
Fragen / Konflikte: <an den Eigentümer, besonders zur Leitlinie>
```

## Hinweise für Agents ohne Git-Zugriff

Melde den fehlenden Zugriff und stimme die Übergabe ab. Dateien oder ZIP nur auf ausdrücklichen Wunsch. Vor einem freigegebenen Merge prüft der Maintainer den Stand gemäß Release-Modus in AGENTS.md.
