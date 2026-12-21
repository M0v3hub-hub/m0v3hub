# MoveHub – Leitlinie (verbindlich)

Diese Leitlinie gilt für alle Agents (Entwicklung, Funktion/Produkt, UX/UI) und alle künftigen Chats. Sie hat **Vorrang vor Einzelaufträgen**. Änderungen daran nimmt nur der Eigentümer vor. Die Fassung des Eigentümers ist zusätzlich in dessen Notizen hinterlegt; bei Abweichung gilt das, was der Eigentümer zuletzt ausdrücklich gesagt hat.

## 1. Vision und Prinzipien

**MoveHub – Fitness & Health Hub. Everything connected. One intelligent hub.** Persönliche, KI-gestützte Drehscheibe für Fitness und Gesundheit. Sie verbindet vorhandene Spezial-Apps (z. B. Nike Run Club, Nike Training Club, FDDB, TK-App, TK-Coach, Spotify, später Schlaf- und Gesundheitsanwendungen) und koordiniert Ziele, Trainingsplanung, Routinen, Fortschritt und KI. Sie ersetzt keine Spezial-App.

- Connect, don't duplicate. One source of truth. Data minimization by design.
- Originaldaten bleiben grundsätzlich in den Spezial-Apps. MoveHub speichert nur, was es selbst braucht: Profil und Einstellungen, Ziele, Pläne und Versionen, Routinen, App-Verknüpfungen, notwendige manuelle Rückmeldungen. Keine Ernährungstagebücher, GPS-, Schlaf- oder Detail-Workoutdaten.
- Oberstes Prinzip: so modular wie sinnvoll, so einfach wie möglich, so sicher wie notwendig.
- Die vier inhaltlichen Säulen **Fitness, Ernährung, Gesundheit, Motivation** sind keine technischen Module.

## 2. Module (modularer Monolith)

Bestehendes Repository, bestehender Stack und bestehende Datenbank bleiben. Keine Microservices, keine weiteren Repositories, keine Datenbank je Modul, keine Abstraktionen oder Integrationsframeworks auf Vorrat.

| Modul | Seite | Verantwortung |
|---|---|---|
| 1 Trainingspläne (`plans`) | Pläne | Pläne erstellen, verwalten, versionieren, Ziele, Einheiten, Progression, KI-Pläne übernehmen und validieren, Pläne anpassen, passende Spezial-Apps empfehlen |
| 2 Apps & Integrationen (`apps`) | Apps | Spezial-Apps verwalten, Zuständigkeiten darstellen, Verknüpfungen, Einstiege. Die tatsächliche Integrationstiefe wird transparent gezeigt |
| 3 Fortschritt (`progress`) | Fortschritt | übergreifende Übersicht, Zielentwicklung, Kennzahlen, Meilensteine, Zusammenhänge der Säulen, Erkenntnisse. Nutzt Daten anderer Module, übernimmt aber nicht deren Verantwortung, dupliziert keine externen Datenbestände |
| 4 Einstellungen (`settings`) | Einstellungen | Profil, Präferenzen, Ziele und Routinen, Datenschutz und Datenverwaltung, Konfiguration |
| 5 KI-Integration (`ai`) | keine, kein Menüpunkt | technisches Querschnittsmodul: strukturierte Anfragen, Berichte, Validierung und Versionierung der Formate, Datenschutz. Das **fachliche Modul entscheidet** über Ergebnisse (z. B. Pläne prüft, übernimmt und speichert `plans`) |
| Übersicht (`home`) | Übersicht | Dashboard, setzt Angaben der Module zusammen, keine eigene Fachlogik |

**Gemeinsame Basis (`core`, kein Fachmodul):** Navigation und Routing, Datenzugriff, Ereignisse, Konfiguration, Fehlerbehandlung, gemeinsame UI-Hilfen, Designsystem. Nicht mehrfach in Modulen nachbauen. (Authentifizierung, Autorisierung und dauerhafte Protokollierung nennt die Leitlinie der Eigentümerin bzw. des Eigentümers; sie sind bewusst nicht umgesetzt, siehe `docs/ENTSCHEIDUNGEN.md`.)

Regeln (Details `docs/MODULE.md`): R1 nur über `index.js`, R2 Basis ohne Module, R3 `domain/` rein, R4 Eigentümer je Speicher, R5 keine Zyklen, R6 Startseite nur über benannte Aktionen.

**Checkliste vor jeder größeren Erweiterung:** 1 Welchem Modul gehört die Funktion? 2 Gibt es sie schon anderswo? 3 Welche Daten braucht sie? 4 Welches Modul besitzt sie? 5 Welche Schnittstellen sind nötig? 6 Ist eine Änderung an anderen Modulen wirklich nötig? 7 Wie wirkt sie auf Dashboard und Benutzerführung? 8 Passt sie zu Datenschutz und Sicherheit? Betrifft sie mehrere Module, muss die Zuständigkeit eindeutig festgelegt werden. Nicht jede Querfunktion braucht eine neue Abstraktion. Architekturänderungen benötigen immer eine ausdrückliche vorherige Freigabe des Eigentümers: Vor einer Umsetzung sind Vorhaben, Begründung, Auswirkungen/Risiken und eine Alternative ohne Architekturänderung konkret darzustellen; bis zur Zustimmung wird nicht geändert.

## 3. Navigation und Startseite

Fünf Punkte, unverändert: **Übersicht, Pläne, Apps, Fortschritt, Einstellungen.** Smartphone: Bottom Navigation. Desktop: linke Navigation mit großzügigen Rändern. Kein Navigationspunkt und keine Dashboard-Kachel für KI. KI wird kontextbezogen dort eingebunden, wo sie gebraucht wird, klar erkennbar, aber zurückhaltend.

Startseite: kompakter Markenheader (MoveHub, Fitness & Health Hub, Motto, optional Profil-Icon), keine Begrüßung, keine Überschrift „Deine Zentrale“. 2×2-Grid gleich gewichteter Kacheln (Trainingspläne, Apps, Fortschritt, Einstellungen), Statuskarte (Brand Navy), „Dein Tag“, „Deine Entwicklung“. Details: `docs/DESIGN-STARTSEITE.md`.

## 4. Designsystem (unverändert verbindlich)

| Token | Hell | Dunkel |
|---|---|---|
| Hintergrund | `#F6F8FA` | `#0E151D` |
| Karte | `#FFFFFF` | `#17212C` |
| Sekundäre Fläche / erhöht | `#EDF1F5` | `#1F2C3A` |
| Linien | `#E2E8F0` | `#2A3A4A`* |
| Text | `#142334` | `#F0F4F8` |
| Text sekundär | `#536475` | `#9FB0C0`* |
| Brand Navy | `#1A2B3C` | `#1A2B3C` |
| Fitness | `#0F7A7A` | `#3DBDBD`* |
| Ernährung | `#5C7A2E` | `#9BBF5B`* |
| Gesundheit | `#1E4E9A` | `#6FA3F0`* |
| Motivation | `#E9762B` | `#F59A5A`* |
| KI (Soft Iris, sparsam, nur KI) | `#5E5CE6` | `#8E8CF5`* |

\* vom Eigentümer nicht vorgegeben, abgeleitet für Lesbarkeit im Dunkelmodus. Säulenfarben normalerweise nur als kleine Akzente (Punkte, Icons, Fortschritt, Badges), nie als Kartenfläche. **Ausnahme: die Apps-Seite** (bestätigt).

Typografie: Montserrat Bold für Überschriften und Kennzahlen, DM Sans für Fließtext und Bedienelemente (beide lokal gebündelt). Mobile-first, responsiv, klare Hierarchie. Kartenradius 20 bis 24 px, Buttonradius ca. 12 px, Touchflächen mindestens 48 px. Keine Farbverläufe, keine unnötigen Animationen, keine Emojis, keine Sparkles, keine Stockbilder.

Jede Modulseite hat eine eigene fachliche Identität, nutzt gemeinsame Komponenten und Interaktionsmuster, vermeidet Doppelungen zwischen Modulen und bietet klare Übergänge. Bei größeren funktionalen Änderungen prüfen, ob die Benutzerführung zwischen den Modulen logisch bleibt.

## 5. Datenprinzip und KI

- **Dauerhafte Speicherung** (MoveHub) und **temporäre Verarbeitung** (eine KI-Anfrage) sind getrennt zu betrachten. Der Bericht wird nicht gespeichert.
- Für eine Anfrage darf und soll MoveHub alles zusammenstellen, was für eine gute und sichere Planung nötig ist: Profil und Ziele, Leistungsniveau, Trainingserfahrung, relevante Lauf-, Kraft- und Ausdauerleistungen, Trainingstage und zeitliche Einschränkungen, weitere Aktivitäten (Tennis, Radfahren), relevante gesundheitliche Einschränkungen, auf Wunsch Ernährungs- und Erholungsinformationen.
- Datenminimierung: möglichst **zusammenfassen** (Kennzahlen statt GPS-Rohdaten oder umfangreicher Einzelprotokolle).
- Transparenz: nachvollziehbar, was an den KI-Anbieter geht (Vorschau, Abschnitte abwählbar). Optionale Datenquellen nur mit Berechtigung und Information, Gesundheitsangaben besonders behandeln.
- Qualität: die KI nicht künstlich auf wenige Profilangaben beschränken, fehlende Daten nie erfinden, Unsicherheiten und Einschränkungen nennen.
- Grundsatz: **so wenig Daten wie möglich dauerhaft speichern, aber so viele relevante Informationen wie nötig für gute und sichere Planung nutzen.**
- Die Übergabe an ChatGPT bleibt manuell (Kopieren und Importieren). Der Standard-Prompt liegt zentral und versioniert in `modules/ai/domain/report.js`, ein Planimport verändert nur Pläne.

## 6. Datenschutz und Sicherheit (Stand des Reviews)

Keine Konten, kein Backend, keine Übertragung. Alle Daten lokal in IndexedDB. Content-Security-Policy und Referrer-Policy gesetzt. Nutzerdaten, Importe und KI-Antworten werden escaped und validiert. Sicherungen enthalten Gesundheitsdaten und sind im Klartext, gehören nie ins Repository. Die rechtliche Prüfung (DSGVO, Art. 9) ist bei Weitergabe an Dritte offen, es gibt keine Konformitätsbehauptung. Offene Maßnahmen: `docs/BACKLOG.md`.

## 7. Apps-Seite (Grundumsetzung abgeschlossen; Logos/Abnahme noch offen)

Die Apps-Seite gehört zum Modul Apps & Integrationen.

- **Seite:** Hintergrund immer Dark `#0E151D`, keine weißen Flächen, keine hellen Karten. Titel „Deine Apps“, Untertitel „Deine Anwendungen, sinnvoll verbunden.“, kompakt.
- **Grid:** symmetrisches 2×2: Fitness | Ernährung, Gesundheit | Motivation. Alle Karten gleich groß (mobil ca. 200 bis 210 px hoch), gleiche Abstände, Innenabstände, Radien und gleicher Aufbau. Karten dürfen vollflächig in der Säulenfarbe sein.
- **Kartenaufbau:** Bereichstitel oben links (weiß), Untertitel (weiß, reduzierte Deckkraft, kleiner), feine horizontale Trennlinie (weiß, reduzierte Deckkraft), darunter App-Logos mit weißem Namen direkt darunter. Titel, Untertitel und Linie bei allen Karten an exakt derselben Position.
- **Zuordnung:** Fitness („Training & Bewegung“): Nike Run Club, Nike Training Club. Ernährung („Essen & Gewicht“): FDDB. Gesundheit („Gesundheit & Vorsorge“): TK-App und TK-Coach als zwei eigenständige Apps. Motivation („Musik & Inspiration“): Spotify.
- **Anordnung:** zwei Apps nebeneinander, gleicher Abstand, zentriert. Eine App horizontal und vertikal mittig im Inhaltsbereich. FDDB- und Spotify-Karte nicht anders aufgebaut oder niedriger.
- **Logos:** möglichst offizielle Originale in Originalfarben und Originalform, transparent, ohne zusätzliche weiße Kacheln, Ränder, Schatten oder Effekte, nicht an Bereichsfarben angepasst. Weiße Bestandteile des Originals bleiben. Einheitliche Größe (ca. 56 bis 62 px), Name direkt darunter. Keine erfundenen Logos, keine Stockbilder, **keine Platzhalter als endgültige Logos**.
- **Status:** ehrlich unterscheiden: nur hinterlegt/verlinkt, manuell zugeordnet, tatsächlich verbunden, Datenimport tatsächlich verfügbar. Verlinkung ist keine Integration, keine vorgetäuschte Synchronisation. Interaktion: die hinterlegte App öffnen, wo möglich. Automatische Integrationen (Health Connect, HealthKit, Anbieter-APIs) nur nach gesonderter Freigabe.
- **Responsiv:** mobil 2×2 ohne horizontales Scrollen, Tablet proportional, Desktop nutzt die Fläche, die vier Karten bleiben als Einheit erkennbar.
- **Nicht-Ziele:** neue Tracking-Funktionen, eigene Ernährungstagebücher, Kalorienzähler, Gewichtssysteme, Workout-Bibliotheken, Musikverwaltung, Schlaftracking, neue Datenbanken oder Module, Änderungen an Navigation und übrigem Designsystem, automatische Integrationen ohne Freigabe.
- **Vor der Umsetzung:** bestehende Seite und Daten analysieren, Abweichungen zum Zielbild benennen, vorhandene Apps und Verknüpfungen erhalten.
- **Abnahme:** gleich große Karten? Farben und Abstände korrekt? Titel und Untertitel stimmen? Alle sechs Apps da, TK-App und TK-Coach getrennt? Logos ohne weiße Kacheln und Ränder? Einzel- und Doppelkarten symmetrisch? Responsiv? Navigation unverändert? Integrationsstatus wahrheitsgemäß? Bestehende Funktionen und Daten erhalten?

Offene Abweichungen und Entscheidungen dazu: `docs/ENTSCHEIDUNGEN.md` (X1 bis X6).

## 8. Reihenfolge der Weiterentwicklung

Modulumbau (erledigt) → Security (erledigt, ohne S3) → Apps-Seite → KI-Kontext (Phase K, Reihenfolge offen). Umsetzung in Phasen, jede mit Freigabe.
