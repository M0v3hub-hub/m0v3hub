# MoveHub – Zusammenarbeit mehrerer Agents

Für alle Coding-Agents gelten die [Projektregeln](../AGENTS.md). Lokale Prüfungen und GitHub Actions ergänzen einander.

## Automatische Prüfungen

[MoveHub Tests](../.github/workflows/tests.yml) startet bei Pull Requests gegen `main`, manuell über `workflow_dispatch` und bei Pushes auf `agent/settings-ai-ui`. Ein gewöhnlicher Push auf andere Arbeitsbranches startet diesen Workflow allein nicht.

Für lokale Browserprüfungen in einer Python-Umgebung `python3 -m pip install -r tests/requirements-ci.txt` und `python3 -m playwright install chromium` ausführen. Im Projektstamm prüft `node tools/check.mjs --e2e` dieselben fünf Bereiche wie die CI. Der Workflow sichert bei Fehlern verfügbare Diagnosedateien sieben Tage. Lokales Ergebnis, CI für den konkreten Commit und Android-Abnahme getrennt belegen.

## Freigaben

Für Architektur, Versionswechsel, Merge und Veröffentlichung gilt der Freigabeprozess in [AGENTS.md](../AGENTS.md).

## Rollen

| Rolle | Aufgabe |
|---|---|
| Development | Struktur, Technik, Migrationen, Sicherheit, Tests. Hält die Modulgrenzen ein |
| Funktion/Produkt | neue Funktionen im richtigen Modul, klare Zuständigkeit, keine doppelte Logik, Produktphilosophie schützen |
| UX/UI | Gestaltung nach Designsystem, Konsistenz zwischen Modulen, Navigation unverändert |
| Maintainer (Eigentümer oder von ihm bestimmter Agent) | führt nach Freigabe zusammen und setzt freigegebene Versionen. Nur der Eigentümer ändert die Leitlinie |

## Regeln für paralleles Arbeiten

1. **Ein Agent je Modul gleichzeitig.** Modulübergreifende Aufgaben vorher mit dem Eigentümer abstimmen und die Zuständigkeit festlegen.
2. **Ein Branch je Aufgabe.** Benennung und zulässige Arbeitsbranches siehe [Projektregeln](../AGENTS.md). Nie direkt auf `main`.
3. **Vor dem Start** den neuesten Stand holen und die Dokumente lesen (Reihenfolge in `AGENTS.md`). **Vor dem Zusammenführen** erneut den Stand holen und neu prüfen.
4. **Dateien mit Konfliktrisiko** nur mit kleinen, gezielten Änderungen anfassen: `js/core/*`, `js/app.js`, `css/style.css`, `index.html`, `docs/BACKLOG.md`, `docs/ENTSCHEIDUNGEN.md`. `sw.js` und der markierte Teil von `docs/CODEMAP.md` werden nie von Hand bearbeitet, sondern mit den Werkzeugen erzeugt (Konflikte dort: Werkzeug neu ausführen).
5. **Neue Datei:** in ein Modul oder in `core/` (Ordner entscheidet die Zuordnung), dann `node tools/sync-sw.mjs` und `node tools/codemap.mjs`.
6. **Versionen:** nur der Maintainer mit `node tools/release.mjs X.Y.Z`. Feature-Branches ändern `js/core/version.js` und die Version in `sw.js` nicht.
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

Melde den fehlenden Zugriff und stimme die Übergabe ab. Dateien oder ZIP nur auf ausdrücklichen Wunsch. Der Maintainer führt zusammen und führt `node tools/check.mjs` aus.
