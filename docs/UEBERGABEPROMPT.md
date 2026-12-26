# Übergabeprompt für MoveHub

Vor dem Kopieren Auftrag und Umfang ausfüllen. Die Regeln stehen zentral in [AGENTS.md](../AGENTS.md).

```text
Du arbeitest am bestehenden MoveHub-Repository. Kommuniziere auf Deutsch.

Auftrag und betroffene Module
<eintragen>

Abnahmekriterien, Grenzen und ausdrücklich erteilte Freigaben
<eintragen>

Beginne mit AGENTS.md und folge der dort angegebenen Lesereihenfolge. Prüfe Remote, Branch, Commit, Arbeitsbaum und bestehende Änderungen. Ermittle die aktuelle Version aus js/core/version.js und vergleiche sie mit sw.js und docs/CHANGELOG.md. Verifiziere die Implementierung anhand von js/app.js, den zuständigen Modulen, Tests und .github/workflows/tests.yml.

Orientierung zum Stand 1.2.7
- Fortschritt zeigt vier Bereiche mit Trainings- und Gewohnheitshistorie.
- Bekannte strukturierte Gesundheitsfelder werden bereinigt. Freitexte können sensible Angaben enthalten.
- Feedback bleibt lokal und wird getrennt von der Datensicherung exportiert.
- Prüfe bei Plan- oder KI-Aufträgen zusätzlich docs/JSON-FORMAT.md, Schema, Importbereinigung, Validierung und Bericht zusammen.

Unterscheide bereits umgesetzte Funktionen von offenen Punkten. Setze nur den aktuellen Auftrag um. Frage bei fehlendem Auftrag oder notwendigen Freigaben gezielt nach. Halte die Prüf-, Dokumentations- und Übergabepflichten aus AGENTS.md ein. Berichte den tatsächlichen Git- und Teststand einschließlich offener Geräteprüfungen.
```
