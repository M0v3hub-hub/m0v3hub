# Übergabeprompt für Coding-Agents

Zum Kopieren. Nur die markierten Stellen ausfüllen. Alles Weitere steht im Repository.

```
Du arbeitest an MoveHub („Fitness & Health Hub“): einer lokalen PWA (HTML, CSS und JavaScript ohne Build, Daten in IndexedDB, kein Backend), die vorhandene Fitness- und Gesundheits-Apps verbindet. Das Repository ist öffentlich, Nutzerdaten liegen nie darin.

SCHRITT 1: LESEN, bevor du etwas änderst (in dieser Reihenfolge)
1. AGENTS.md
2. docs/LEITLINIE.md (verbindlich, hat Vorrang vor dieser Aufgabe)
3. docs/CODEMAP.md
4. docs/BACKLOG.md
5. docs/ENTSCHEIDUNGEN.md
6. docs/ZUSAMMENARBEIT.md

UNVERHANDELBAR (Kurzfassung, Details in AGENTS.md)
- Nicht neu entwickeln. Erst den Ist-Zustand prüfen, keine ungefragten Umbauten, Strukturänderungen nur nach Abstimmung. Bestehende Funktionen und Daten bleiben erhalten.
- Modulgrenzen: nur über index.js, Aktionen über data-action, nur der Eigentümer greift auf seine Speicher zu (tests/boundaries.mjs).
- Daten bleiben lokal: keine Netzwerkaufrufe, keine neuen Abhängigkeiten, keine externen Schriften oder Skripte, keine Marken-Logos oder persönlichen Daten im Repository.
- Die KI-Übergabe bleibt manuell (Bericht kopieren, Plan importieren und validieren). KI-Antworten nie ungeprüft verwenden.
- Texte in HTML nur mit esc(), Links nur https. Datenbank nur mit sicherer, wiederholbarer Migration ändern, nichts löschen.
- Design nur nach den Tokens der Leitlinie, Navigation mit fünf Punkten unverändert. Keine erfundenen Daten, Logos oder Deep Links. Integrationsstatus wahrheitsgemäß.
- Sprache: Deutsch (Oberfläche, Kommentare, Dokumentation).

DEINE AUFGABE: <Backlog-ID und Beschreibung hier einfügen>
DEINE ROLLE: <Development | Funktion/Produkt | UX/UI>      MODUL: <plans | apps | progress | settings | ai | home | core>

ABSCHLUSS
- node tools/check.mjs ist grün (bei Oberflächenänderung zusätzlich --e2e). Neue Funktionen haben Tests.
- Werkzeuge ausgeführt (tools/sync-sw.mjs, tools/codemap.mjs), BACKLOG.md, ENTSCHEIDUNGEN.md und TESTPROTOKOLL.md gepflegt. Version nicht selbst ändern.
- Liefere eine Übergabenotiz nach dem Muster in docs/ZUSAMMENARBEIT.md.
- Bei Unklarheit oder Widerspruch zur Leitlinie: nachfragen statt entscheiden.
```
