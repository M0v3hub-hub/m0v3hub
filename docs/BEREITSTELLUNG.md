# MoveHub bereitstellen (GitHub Pages)

Dauer: etwa 10 Minuten. Du brauchst einen PC (oder Tablet) mit Browser und ein kostenloses GitHub-Konto.

## Produktivquelle

Die bestehende [MoveHub-PWA](https://m0v3hub-hub.github.io/m0v3hub/) wird über GitHub Pages aus dem Stamm von `main` veröffentlicht. Entwicklungsbranches lokal prüfen. Keine Dateien direkt auf `main` hochladen.

## Auf dem Handy installieren

1. Die Adresse in **Chrome** öffnen.
2. Menü (drei Punkte) → „App installieren“ oder „Zum Startbildschirm hinzufügen“.
3. MoveHub öffnen, unter Einstellungen das Profil ausfüllen.

Die App läuft danach auch ohne Netz. Nur das Öffnen anderer Apps, ChatGPT und Webseiten braucht Internet.

## Aktualisieren

1. Freigabe des Eigentümers für den konkreten Abschlusscommit, Merge und produktive Veröffentlichung prüfen. [Versionsregeln](../AGENTS.md#branch--und-versionskonvention) beachten. Zielversion und freien Tag vorab prüfen.
2. Vom letzten freigegebenen Entwicklungscommit einen temporären Branch für den Release-PR erstellen, zum Beispiel `movehub/v1.3`. Er enthält nur die abschließende Vorbereitung derselben Zielversion. Der nummerierte Entwicklungsbranch bleibt erhalten.
3. Dort `node tools/release.mjs 1.3` ausführen. Das entfernt den Entwicklungszusatz aus App-Version und Cache und synchronisiert die Assets. Changelog mit `# 1.3 – …` beginnen und die Entwicklungsstände darunter erhalten. README, Testprotokoll und Codeübersicht prüfen.
4. `node tools/check.mjs --e2e` ausführen, PR gegen `main` öffnen und CI für den finalen Commit kontrollieren. Den PR nach Freigabe per Squash übernehmen, damit kein Zwischencommit mit Entwicklungszusatz auf der Hauptlinie landet.
5. Den tatsächlichen freigegebenen Commit auf `main` verifizieren und als Maintainer mit `git tag -a v1.3 <Commit-SHA> -m "MoveHub 1.3"` markieren. Mit `git push origin refs/tags/v1.3` nur diesen Tag übertragen. Zuordnung kontrollieren. Keine vorhandenen Tags ersetzen.
6. Falls GitHub Pages vorübergehend auf einen Entwicklungsbranch zeigt, nach dem Merge die Quelle auf `main` und `/(root)` zurückstellen. Einen erfolgreichen Pages-Lauf für den tatsächlichen Release-Commit abwarten. Live-Version, Cache, Asset-Liste und Update-Verhalten prüfen. Anschließend beginnt die reguläre Folge mit `movehub/v1.4-dev01` vom veröffentlichten `main`.

**PWA nach einem Update aktualisieren:** Gerät online verbinden und MoveHub öffnen. Sobald „Neue Version verfügbar“ erscheint, „Jetzt aktualisieren“ antippen. MoveHub lädt danach die neue Version und startet neu; persönliche Daten in IndexedDB bleiben erhalten. Erscheint kein Hinweis, zuerst prüfen, ob GitHub Pages die aktuelle `main`-Version bereits veröffentlicht hat, dann MoveHub vollständig schließen und erneut online öffnen. App-Daten nicht löschen.

## Lokal ausprobieren (optional)

`index.html` lässt sich nicht per Doppelklick öffnen. Im Ordner `movehub` auf dem PC: `python3 -m http.server 8000` und dann `http://localhost:8000` im Browser öffnen.

## Gerätewechsel

1. Altes Gerät: Einstellungen → „Alle Daten sichern (Datei)“.
2. Datei sicher aufbewahren, **nicht** auf GitHub hochladen.
3. Neues Gerät: App installieren → Einstellungen → „Sicherung wiederherstellen“.

## Alternativen zu GitHub Pages

Jeder Dienst, der statische Dateien über **HTTPS** ausliefert, funktioniert (z. B. Netlify oder Cloudflare Pages). Ohne HTTPS lässt sich die App nicht installieren.
