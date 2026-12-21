# MoveHub bereitstellen (GitHub Pages)

Dauer: etwa 10 Minuten. Du brauchst einen PC (oder Tablet) mit Browser und ein kostenloses GitHub-Konto.

## Erstveröffentlichung

1. Auf github.com anmelden. Oben rechts „+“ → „New repository“.
2. Name z. B. `movehub`. Sichtbarkeit **Public** (nötig für kostenloses GitHub Pages). „Create repository“.
3. „uploading an existing file“ wählen. Den Ordner `movehub` auf dem PC öffnen, **alles darin** markieren und ins Browserfenster ziehen. Der Inhalt, nicht der Ordner selbst: `index.html` muss ganz oben im Repository liegen. Versteckte Dateien (`.gitignore`) werden vom Browser-Upload oft nicht mitgenommen. Das ist unkritisch.
4. Unten „Commit changes“.
5. „Settings“ → „Pages“ → „Source“: „Deploy from a branch“ → Branch `main`, Ordner `/ (root)` → „Save“.
6. Nach 1 bis 2 Minuten steht oben auf der Pages-Seite die Adresse: `https://DEINNAME.github.io/movehub/`.

## Auf dem Handy installieren

1. Die Adresse in **Chrome** öffnen.
2. Menü (drei Punkte) → „App installieren“ oder „Zum Startbildschirm hinzufügen“.
3. MoveHub öffnen, unter Einstellungen das Profil ausfüllen.

Die App läuft danach auch ohne Netz. Nur das Öffnen anderer Apps, ChatGPT und Webseiten braucht Internet.

## Aktualisieren

1. Neue Dateien auf GitHub hochladen (gleicher Weg wie oben; bestehende Dateien werden überschrieben).
2. Beim nächsten Öffnen zeigt MoveHub oben „Neue Version verfügbar“. Auf „Jetzt aktualisieren“ tippen.
3. Deine Daten bleiben erhalten. Sie liegen nicht in den App-Dateien.

**Für jedes neue Release:** Versionsnummer ausschließlich mit `node tools/release.mjs X.Y.Z` erhöhen (zum Beispiel `node tools/release.mjs 1.2.6`). Das Werkzeug aktualisiert gemeinsam `js/core/version.js`, den Cache-Namen in `sw.js` und die dortige Asset-Dateiliste. Diese Werte nicht von Hand ändern. Anschließend `node tools/check.mjs` ausführen und alle Änderungen committen bzw. nach `main` übernehmen. So erhält der Service Worker einen neuen Cache-Namen und installiert die aktuellen App-Dateien.

**PWA nach einem Update aktualisieren:** Gerät online verbinden und MoveHub öffnen. Sobald „Neue Version verfügbar“ erscheint, „Jetzt aktualisieren“ antippen. MoveHub lädt danach die neue Version und startet neu; persönliche Daten in IndexedDB bleiben erhalten. Erscheint kein Hinweis, zuerst prüfen, ob GitHub Pages die aktuelle `main`-Version bereits veröffentlicht hat, dann MoveHub vollständig schließen und erneut online öffnen. App-Daten nicht löschen.

## Lokal ausprobieren (optional)

`index.html` lässt sich nicht per Doppelklick öffnen. Im Ordner `movehub` auf dem PC: `python3 -m http.server 8000` und dann `http://localhost:8000` im Browser öffnen.

## Gerätewechsel

1. Altes Gerät: Einstellungen → „Alle Daten sichern (Datei)“.
2. Datei sicher aufbewahren, **nicht** auf GitHub hochladen.
3. Neues Gerät: App installieren → Einstellungen → „Sicherung wiederherstellen“.

## Alternativen zu GitHub Pages

Jeder Dienst, der statische Dateien über **HTTPS** ausliefert, funktioniert (z. B. Netlify oder Cloudflare Pages). Ohne HTTPS lässt sich die App nicht installieren.
