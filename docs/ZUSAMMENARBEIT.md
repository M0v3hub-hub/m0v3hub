# MoveHub – Zusammenarbeit mehrerer Agents

Gilt für beliebige Coding-Agents (verschiedene Anbieter und Werkzeuge). Es gibt bewusst **keine automatische Pipeline**. Die Prüfung läuft lokal beim jeweiligen Agent, das Ergebnis steht in der Übergabenotiz.

## Architekturänderungen – vorherige Freigabe ist Pflicht

Kein Coding-Agent darf Architekturänderungen eigenständig durchführen oder als stillschweigende Voraussetzung einer Aufgabe behandeln. Das gilt auch dann, wenn die Änderung technisch einfacher, sauberer oder zukunftssicherer erscheint.

Vor einer möglichen Architekturänderung muss der Agent die Umsetzung an dieser Stelle stoppen und dem Eigentümer konkret mitteilen:

1. **Was hast du vor?** Die geplante Änderung und betroffene Dateien/Module/Schnittstellen konkret benennen.
2. **Warum?** Das konkrete Problem erklären, das damit gelöst werden soll.
3. **Welche Auswirkungen hat das?** Betroffene Funktionen, Daten, Kompatibilität, Tests, Wartung und mögliche Risiken benennen.
4. **Welche Alternative gibt es?** Die kleinstmögliche Lösung ohne Architekturänderung nennen, sofern vorhanden.
5. **Freigabe:** Explizit fragen, ob der Eigentümer einverstanden ist. Bis zur Zustimmung keine Architekturänderung durchführen.

Eine allgemeine Aufgabenfreigabe gilt nicht als Freigabe für eine Architekturänderung. Bei Ablehnung bleibt die bestehende Architektur verbindlich; die Aufgabe wird innerhalb dieser Grenzen gelöst oder mit einer klaren Begründung zurückgestellt.

## Rollen

| Rolle | Aufgabe |
|---|---|
| Development | Struktur, Technik, Migrationen, Sicherheit, Tests. Hält die Modulgrenzen ein |
| Funktion/Produkt | neue Funktionen im richtigen Modul, klare Zuständigkeit, keine doppelte Logik, Produktphilosophie schützen |
| UX/UI | Gestaltung nach Designsystem, Konsistenz zwischen Modulen, Navigation unverändert |
| Maintainer (Eigentümer oder von ihm bestimmter Agent) | führt zusammen, setzt Versionen, pflegt die Leitlinie |

## Regeln für paralleles Arbeiten

1. **Ein Agent je Modul gleichzeitig.** Modulübergreifende Aufgaben vorher mit dem Eigentümer abstimmen und die Zuständigkeit festlegen.
2. **Ein Branch je Aufgabe:** `agent/<modul>-<thema>`, z. B. `agent/apps-seite-a1`. Nie direkt auf `main`.
3. **Vor dem Start** den neuesten Stand holen und die Dokumente lesen (Reihenfolge in `AGENTS.md`). **Vor dem Zusammenführen** erneut den Stand holen und neu prüfen.
4. **Dateien mit Konfliktrisiko** nur mit kleinen, gezielten Änderungen anfassen: `js/core/*`, `js/app.js`, `css/style.css`, `index.html`, `docs/BACKLOG.md`, `docs/ENTSCHEIDUNGEN.md`. `sw.js` und der markierte Teil von `docs/CODEMAP.md` werden nie von Hand bearbeitet, sondern mit den Werkzeugen erzeugt (Konflikte dort: Werkzeug neu ausführen).
5. **Neue Datei:** in ein Modul oder in `core/` (Ordner entscheidet die Zuordnung), dann `node tools/sync-sw.mjs` und `node tools/codemap.mjs`.
6. **Versionen:** nur der Maintainer mit `node tools/release.mjs X.Y.Z`. Feature-Branches ändern `js/core/version.js` und die Version in `sw.js` nicht.
7. **Datenbank, Plan-Format, Sicherungsformat:** nur mit Migration und Abstimmung, Rückwärtskompatibilität prüfen.
8. **Leitlinie und Entscheidungen:** Konflikte nicht selbst auflösen, sondern in der Übergabenotiz als Frage an den Eigentümer stellen.
9. Keine persönlichen Daten, keine Marken-Logos, keine Zugangsdaten in Commits, Issues oder Notizen.

## Definition of Done

`node tools/check.mjs` grün (bei Oberflächenänderung `--e2e` dazu), neue Funktionen mit Tests, Werkzeuge ausgeführt, Backlog und Entscheidungen aktualisiert, Testprotokoll ergänzt, Übergabenotiz geschrieben.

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

Liefere einen Patch oder eine ZIP mit nur den geänderten Dateien plus Übergabenotiz. Der Maintainer führt zusammen und führt `node tools/check.mjs` aus.
