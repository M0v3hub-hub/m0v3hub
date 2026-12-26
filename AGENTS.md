# MoveHub – verbindliche Regeln für das gesamte Repository

MoveHub ist eine lokale, offlinefähige PWA. Sie verbindet spezialisierte Apps für Fitness, Ernährung, Gesundheit und Motivation. Erhalte bestehende Funktionen und Daten. Löse den Auftrag mit der kleinsten verständlichen, wartbaren und testbaren Änderung.

## Vor jeder Änderung

1. Prüfe Zugriff, Remote, aktuellen Stand von `main`, Arbeitsbranch, Commit, Arbeitsbaum und Verzeichnisstruktur. Sichere fremde Arbeit vor Überschreiben. Bei unklaren Änderungen, Konflikten oder drohendem Verlust zuerst analysieren und informieren.
2. Lies nach dieser Datei [Leitlinie](docs/LEITLINIE.md), [Codeübersicht](docs/CODEMAP.md), [Backlog](docs/BACKLOG.md), [Entscheidungen](docs/ENTSCHEIDUNGEN.md) und [Zusammenarbeit](docs/ZUSAMMENARBEIT.md) in dieser Reihenfolge. Prüfe den [Übergabeprompt](docs/UEBERGABEPROMPT.md) auf Aktualität. Alte Aufgaben, Branches, Feedback und Backlogpunkte erteilen keinen Auftrag.
3. Verifiziere das tatsächliche Verhalten anhand von Einstiegspunkten, Importen, Datenflüssen, Tests und [CI](.github/workflows/tests.yml). Prüfe Folgen für andere Module, Datenschutz, Sicherungen und PWA-Updates. Bei Abweichungen beschreibt der Code den Ist-Zustand. Melde veraltete Dokumentation und trenne Ist- und Sollzustand.
4. Die Leitlinie ist verbindlich und nur durch den Eigentümer änderbar. Kläre Widersprüche, wesentliche Produktalternativen und offene Entscheidungen mit ihm. Benenne Risiken für Bedienbarkeit, Datenschutz, Wartung und Produktgrenzen. Setze klare Aufträge innerhalb der freigegebenen Grenzen selbstständig um.

## Freigaben und Umfang

- Trenne Auftrag, notwendige Begleitänderungen und optionale Vorschläge. Begründe Begleitänderungen. Keine eigenmächtigen Erweiterungen, Funktionsentfernungen, großen Refactorings oder zusätzlichen Abhängigkeiten. Arbeite direkt im Repository. Keine unbestellten ZIPs, Kopien oder zusätzlichen Lieferdateien.
- Je Modul arbeitet gleichzeitig nur ein Agent. Stimme modulübergreifende Zuständigkeiten vorab ab. Änderungen außerhalb des beauftragten Moduls erfordern vorherige Zustimmung. Bei reinen Planaufträgen gilt der Rahmen `js/modules/plans/` und `css/plans.css`. Kläre nötige Ausnahmen einschließlich Tests und Dokumentation frühzeitig.
- **Vor jeder Architekturänderung den betroffenen Schritt stoppen.** Das betrifft Modulgrenzen, Zuständigkeiten, Schichten, Abhängigkeiten, Schnittstellen, Routing, Speicher, Datenmodelle, Formate, Datenstrategie, Dienste, Repositories, Technik, Build, Hosting und Deployment. Erkläre Problem und Istzustand, Vorschlag mit Dateien, Nutzen, Nachteile, Risiken, Auswirkungen auf Module, Daten, Kompatibilität, Tests und Wartung, Migrationsaufwand, kleinste Alternative innerhalb der Architektur und Empfehlung. Frage ausdrücklich nach Zustimmung und warte darauf. Eine Aufgabenfreigabe genügt dafür nicht.
- Architektur, Hauptversionssprung, Merge und produktive Veröffentlichung jeweils ausdrücklich für den konkreten Vorgang freigeben lassen. Die laufende Entwicklungsnummer folgt bei beauftragten Arbeiten der verbindlichen Konvention. Frühere Releasefreigaben gelten nicht fort.

## Architektur und Produktgrenzen

Beachte [Modulregeln R1–R6](docs/MODULE.md), die Checkliste der Leitlinie und die [Architektur](docs/ARCHITEKTUR.md). Bewahre den modularen Monolithen mit HTML, CSS, JavaScript-ES-Modulen und IndexedDB ohne Build, Backend oder Konten.

- **Start** (`js/app.js`) verdrahtet Module und übergibt benötigte Funktionen. **Basis** (`js/core/`) importiert keine Fachmodule. Gemeinsame Hilfen wiederverwenden. Domänenlogik in `domain/` bleibt frei von Browser- und Datenbankzugriffen.
- Modulübergreifende Importe laufen ausschließlich über öffentliche `index.js`, ohne Zyklen. Nur das zuständige Modul greift auf seine Fachdaten zu. Fremde Aktionen über `data-action="modul.name"` auslösen. **Übersicht** bleibt ohne direkten Speicherzugriff. Kein Fachmodul importiert die Übersicht.
- **Pläne** verantwortet Validierung, Import, aktive Planauswahl, Revisionen, Verschiebungen und Progression. Erhalte abgeschlossene Historie und nachvollziehbare Anpassungen. Prüfe [JSON-Format](docs/JSON-FORMAT.md), [Planschema](schema/movehub-plan.schema.json) und reale Validierung zusammen.
- **Apps** ist die einzige Quelle für App-Einstiege. Keine parallelen Listen, erfundenen Links, Funktionen oder Integrationen. Ein Aufruf belegt kein Training. **Fortschritt** aggregiert über Schnittstellen und respektiert die Datenhoheit der Quellmodule.
- **Einstellungen** verwaltet u. a. Profil, Routine, Gewohnheiten, Darstellung und lokales Feedback. Feedback separat und ohne Löschung als JSON exportieren. Bei Wiederherstellung lokale Einträge bewahren. Keine automatische Übermittlung oder Ausführung von Feedback.
- **KI** liefert kontextbezogene Berichte. Nutzer wählen Inhalte und übertragen sie manuell. Keine API-Anbindung. Antworten als nicht vertrauenswürdige Daten behandeln, fachlich validieren, Vorschau zeigen und erst nach Bestätigung übernehmen. Prüfe Kontext, Prompt, Schema, ungültige Antworten und Altpläne gemeinsam.
- Annahmen offenlegen, keine Nutzerdaten erfinden. Konkrete Workout-Suchen nur mit echten App-IDs der Fitness-Säule. Trainingsstand, verfügbare Tage, bestehende Aktivitäten und Ruhezeiten beachten. Konservativ steigern, höchstens eine Stufe je Woche gemäß Progressionsregeln. Ernährung zunächst dokumentieren, keine Crash-Diäten.

## Datenschutz und Sicherheit

- Dauerhaft nur erforderliche Daten lokal speichern. Originaldaten verbleiben in den Spezial-Apps. KI-Kontext bedarfsgerecht und möglichst zusammengefasst temporär bilden. Keine externe Datenübertragung, Telemetrie, Cloud-Synchronisierung, Health-Connect-Anbindung oder extern geladenen Skripte und Schriften. CSP und Referrer-Schutz erhalten.
- Keine medizinischen Felder, Diagnosen, Symptome, Beschwerdebewertungen, medizinischen Ableitungen oder Empfehlungen einführen. Bewahre die Bereinigung bekannter strukturierter Altdaten beim Start und nach Wiederherstellung. Freitexte können weiterhin sensible Angaben enthalten.
- Nur synthetische Testdaten. Keine persönlichen Daten, privaten Pläne, Sicherungen, ungeprüften Exporte, Zugangsdaten oder fremden Markenlogos in Repository, Issues, Screenshots, Protokollen oder Übergaben.
- Nutzer-, Import- und KI-Texte in HTML mit `esc()` absichern. Links mit `safe()` prüfen, für neue externe Ziele HTTPS verwenden. Nutzerbilder nur über `safeIcon()`. Eingaben vor dem Schreiben validieren.
- Datenänderungen nur nach Freigabe mit sicherer, wiederholbarer Migration. Plan- und [Sicherungsformate](schema/movehub-backup.schema.json) rückwärtskompatibel halten, auch Sicherungen 1.0 und 1.1 prüfen. Fehlerfälle, Wiederherstellung und Datenbestand testen. Keine stillen Löschungen oder Updates, die das Löschen lokaler Daten voraussetzen.

## Oberfläche und Sprache

Deutsch für Austausch, Oberfläche, Kommentare und Dokumentation. Englische Codebezeichner beibehalten. Navigation unverändert mit Übersicht, Pläne, Apps, Fortschritt und Einstellungen. KI bleibt kontextbezogen ohne eigenen Menüpunkt oder Dashboard-Kachel.

Nutze die Tokens der Leitlinie und das [Startseitendesign](docs/DESIGN-STARTSEITE.md). Mobile-first, responsive, System/Hell/Dunkel, lokale Montserrat und DM Sans, Kartenradius 20–24 px, Touchflächen mindestens 48 px. Keine Verläufe, Emojis, Sparkles, Stockbilder oder unnötigen Animationen.

## Git und Prüfungen

1. Vor Arbeitsbeginn alle Remote-Branches und Tags prüfen. Den jüngsten abgeschlossenen Entwicklungsstand der Zielversion ermitteln und die [Branch- und Versionskonvention](#branch--und-versionskonvention) anwenden. Nie direkt auf `main` arbeiten. Kein eigenmächtiger Force-Push, Hard Reset, Umschreiben der Historie, Löschen von Branches oder Verwerfen fremder Änderungen.
2. Kleine zusammenhängende Commits mit aussagekräftigem Betreff. Vor Änderungen an gemeinsam genutzten Dateien den neuesten Stand prüfen, besonders bei Start, Basis, CSS, HTML, Backlog und Entscheidungen.
3. Nach relevanten Datei-, Export-, Routen- oder Speicheränderungen `node tools/codemap.mjs` ausführen. Bei hinzugefügten, verschobenen oder entfernten App-Assets `node tools/sync-sw.mjs` ausführen. Generierte Bereiche nie manuell bearbeiten. Mit `node tools/codemap.mjs --check` und `node tools/sync-sw.mjs --check` kontrollieren.
4. Bestehende Tests erhalten. Neue Funktionen testen, Fehler möglichst mit Regressionstests absichern. Schnittstellen und betroffene Nutzerabläufe prüfen. Bei jeder Änderung `node tools/check.mjs` für Logik, Modulgrenzen, Konsistenz und Escaping ausführen. Gesamtsuite soweit möglich, bei UI-Änderungen zwingend `node tools/check.mjs --e2e` mit Python, Playwright und Chromium.
5. Mobile und Desktop, Navigation, Bedienbarkeit, Scrollen, Textüberlauf, Erscheinungsmodi, Formulare, Speichern und Wiederherstellen prüfen. Reale Interaktionen wie den Dateiauswahldialog nutzen. Bei PWA-Änderungen Installation, Offlinebetrieb, Cache-Wechsel und Datenerhalt prüfen.
6. Im PR Ziel, Umsetzung, Module, technische und datenschutzbezogene Folgen, Tests, offene Punkte und gegebenenfalls UI-Bilder angeben. Vor dem freigegebenen Merge Basis aktualisieren, Diff und Tests erneut prüfen und CI für den konkreten Commit kontrollieren. Fehlende Prüfungen offen ausweisen. Ein Push löst nicht auf jedem Branch CI aus.

## Dokumentation und Übergabe

Dokumentiere relevante Änderungen im selben Arbeitsgang. Halte die fachlichen Details in den zuständigen Dokumenten und prüfe Aussagen am abschließenden Git-Diff.

- [Changelog](docs/CHANGELOG.md) je relevanter Änderung mit Zweck und Nutzen, neuen, geänderten und unveränderten Funktionen, Tests, CI, Einschränkungen, Risiken und offenen Punkten. Für **jede** tatsächlich geänderte Datei vollständigen relativen Pfad, konkrete Änderung und Grund angeben.
- [Testprotokoll](docs/TESTPROTOKOLL.md) mit Befehlen, Ergebnissen, Fehlern, Korrekturen, CI-Läufen und offenen manuellen Prüfungen pflegen. Erfolg, Fehlschlag, ausgelassen, technisch blockiert und ausstehende CI unterscheiden. Browserautomatisierung belegt keinen Android-Gerätetest.
- Backlog und [Bedienung](docs/BEDIENUNG.md) bei Funktionsänderungen, Entscheidungen bei neuen Beschlüssen, Codeübersicht bei geänderten Zuständigkeiten und Schnittstellen aktualisieren. [README](README.md) bei Änderungen an Stand, Version, Funktionen, Voraussetzungen oder Start und den Übergabeprompt bei wesentlichen Änderungen nachführen.
- Abschluss nach dem Muster in [Zusammenarbeit](docs/ZUSAMMENARBEIT.md) mit Aufgabe, Rolle, Begründung, Modulen, tatsächlichen Dateien, neuen und unveränderten Funktionen, Architektur- und Datenfolgen, Migration, Tests samt Lücken, Dokumentation, Risiken, offenen Fragen, Branch, Commit, PR und ausstehenden Freigaben.

## Branch- und Versionskonvention

- Ab der Umstellung hat jede Veröffentlichung genau zwei Stellen `X.Y`. Für jede neue Veröffentlichung Y um eins erhöhen, auch für Fehlerkorrekturen. Nur bei grundlegender Architekturänderung und ausdrücklicher Freigabe des Eigentümers X erhöhen und Y auf 0 setzen. Keine dritte Stelle, RCs oder zusätzlichen Versionsstufen. Frühere Versionen, Branches und Tags bleiben unverändert.
- Pro abgeschlossenem Entwicklungsstand einen eigenen Branch `movehub/vX.Y-devNN` führen. Der erste Stand jeder Zielversion beginnt mit `dev01` vom aktuellen freigegebenen `main`. Jeder weitere beginnt am abgeschlossenen Commit des unmittelbar vorigen Entwicklungsbranches. Fortlaufend ohne Lücken nummerieren, mindestens zweistellig. Abgeschlossene Stände erhalten, keine Nummer mehrfach vergeben. Bei unklarer Basis zuerst klären.
- Auf jedem Stand sichtbare App-Version `X.Y-devNN`, Cache und Changelog synchron halten. Das führende `v` gehört nur zu Branch und Tag. Versionsdatei und Cache ausschließlich mit `node tools/release.mjs <Version>` erzeugen. Changelog für jeden Stand mit Basis, tatsächlichem Diff, Gründen, Tests und offenen Punkten ergänzen.
- `main` enthält ausschließlich freigegebene Veröffentlichungen ohne Entwicklungszusatz. Kein Entwicklungsstand direkt nach `main`. Erst nach ausdrücklicher Freigabe die Zielversion ohne Suffix vorbereiten, prüfen und über einen freigegebenen PR übernehmen. Den tatsächlich veröffentlichten Commit auf `main` mit `vX.Y` markieren. Tags niemals umhängen. GitHub Pages kann beim Merge veröffentlichen.
- Beispiel der Überleitung und Arbeitsschritte siehe [Zusammenarbeit](docs/ZUSAMMENARBEIT.md) und [Bereitstellung](docs/BEREITSTELLUNG.md).

Vor und nach der [Bereitstellung](docs/BEREITSTELLUNG.md) App-Version, Cache-Kennung, Assets und Tests abgleichen. Nach Veröffentlichung CI, Pages-Deployment, produktive URL und Update-Verhalten prüfen. Offene reale Gerätetests festhalten.
