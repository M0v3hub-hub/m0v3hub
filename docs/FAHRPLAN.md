# MoveHub – Fahrplan: Modulumbau, Security, Apps-Seite

> Historie der Phasen. Das **aktuell Offene** steht in `docs/BACKLOG.md`.

Grundlage: die verbindliche Leitlinie (gespeichert) und der Auftrag Apps-Seite. Reihenfolge laut Vorgabe: **Modulumbau → Security → Apps-Seite**. Jede Phase endet mit grünen Tests, eigenem ZIP-Stand und einer Freigabe von dir („Weiter“).

Zwei Dinge bleiben in allen Phasen unverändert: **Nutzerdaten und Datenbank (Version 2)** sowie Aussehen und Navigation, bis die Apps-Seite an der Reihe ist.

| Phase | Inhalt | Status |
|---|---|---|
| **P0** | Grenzen-Test, Modulkarte | erledigt |
| **P1 (M1)** | Basis `core/` herauslösen: gemeinsame Helfer, Router, Daten. Einstellungen als eigenes Modul. `app.js` nur noch Start | **erledigt** (1.2.2) |
| **P2 (M2)** | Ordner `modules/` und `home/`, Schnittstellen je Modul (`index.js`), Datenverantwortung umsetzen: Gewicht zu Fortschritt, Gewohnheiten zu Einstellungen. Startseite nutzt nur Schnittstellen. KI-Modul über `core/registry` entkoppelt | **erledigt** (1.2.3, null Verstöße) |
| **P3 (M3)** | Zentrale Ereignisverteilung statt sieben globaler Listener, benannte Aktionen zwischen Modulen, Regel R6 | **erledigt** (1.2.4) |
| **S1** | Security Teil 1, kleine Datenschutz-Maßnahmen: Hinweis beim Kopieren in ChatGPT mit Markierung der Gesundheitsangaben (C1), Profilblock im Plan leer lassen (C4), Hinweis beim Zurücksetzen (C7), Konvention `source` dokumentieren (C5) | **erledigt** (1.2.5) |
| **S2** | Security Teil 2: alte Planfassung beim Ersetzen archivieren (C2), Plausibilitätswarnungen beim Import (C6), automatischer Escaping-Test (D4), Bild-Formate für Icons einschränken | **erledigt** (1.2.5) |
| **S3** | Altbestand-Speicher nach bestätigter Sicherung löschen (C3, unumkehrbar, mit Freigabe) | **zurückgestellt** auf deinen Wunsch |
| **A1** | Apps-Seite, Daten: jede App bekommt Säule und Integrationsstatus, bestehende Apps und Kategorien werden verlustfrei zugeordnet | offen |
| **A2** | Apps-Seite, Oberfläche: dunkle Seite, vier Säulenkarten, Kartenaufbau, Symmetrie, responsiv, ehrlicher Integrationsstatus | offen |
| **A3** | Logos und Abnahme: echte Logos einbinden (siehe unten), Checkliste aus Abschnitt 12 des Auftrags, Tests, Doku | offen, braucht deine Dateien |

## Ergänzung: Datenprinzip und Qualität der KI-Planung

**Grundsatz (verbindlich):** So wenig Daten wie möglich dauerhaft speichern, aber so viele relevante Informationen wie nötig für eine gute und sichere Trainingsplanung nutzen. Dauerhafte Speicherung in MoveHub und temporäre Bereitstellung für eine KI-Anfrage sind getrennt zu betrachten. Der Bericht entsteht nur für die Anfrage und wird nicht gespeichert (die Zwischenablage ausgenommen).

| Anforderung | Stand 1.2.5 |
|---|---|
| Temporär alles Nötige bereitstellen | Teilweise: Profil, Ziele, Routine, Gewohnheiten, Plan, Protokoll, Gewicht und Planänderungen gehen in den Bericht. Es fehlen strukturierte Angaben zu Leistungsniveau, Trainingserfahrung, Bestleistungen und weiteren Sportarten (z. B. Radfahren). Erholung wird nicht erfasst |
| Zusammenfassen statt Rohdaten | **Lücke:** Das Protokoll geht als Einzelzeilen der letzten 8 Wochen in den Bericht. Kennzahlen (Wochenvolumen, Erfüllungsquote, Belastungsverteilung, Stufenstand, Gewichtstrend) werden nicht berechnet. GPS-Rohdaten werden nie gespeichert oder übergeben |
| Keine unnötige Dauerspeicherung | Erfüllt: Der Bericht wird nicht gespeichert, die Originaldaten bleiben in den Quell-Apps |
| Transparenz und Kontrolle | Weitgehend erfüllt: Vorschau des vollständigen Berichts, Abschnitte abwählbar, Hinweis auf Gesundheitsangaben und Anbieter. Lücke: Einzelfelder (z. B. nur die gesundheitlichen Hinweise) sind nicht einzeln abwählbar. Optionale Datenquellen gibt es noch nicht (Regel für später: nur mit Berechtigung und Information, standardmäßig aus) |
| Qualität, keine erfundenen Daten, Unsicherheiten | Teilweise: Der Standard-Prompt verbietet erfundene Angaben und verlangt flexible Planung bei Lücken. Die KI wird noch nicht aufgefordert, Annahmen und Unsicherheiten im Plan zu nennen |

**Vorgeschlagene Phase K (KI-Kontext), nach Freigabe:**
- **K1:** Kennzahlen-Zusammenfassung statt Einzelprotokoll: Wochenvolumen, Erfüllungsquote, Belastungsverteilung, Stufenstand je Reihe, Ausfälle mit Gründen, Beschwerden und Krankheit (Datum und Anzahl), Tennis je Woche, Gewichtstrend. Das Einzelprotokoll bleibt als abwählbarer Abschnitt, standardmäßig aus.
- **K2:** Profil um optionale Felder ergänzen: aktuelles Leistungsniveau und Bestleistungen, Trainingserfahrung, weitere Sportarten (Radfahren u. a.). Nur im Profil gespeichert, wenn du sie einträgst.
- **K3:** Prompt: Die KI nennt Annahmen und Unsicherheiten im Plan (Beschreibung und Änderungsprotokoll). Der Bericht zeigt eine Übersicht „Das wird übertragen“ mit Anzahl und Zeitraum je Abschnitt, damit nachvollziehbar ist, was an den Anbieter geht.
- **K4:** Regel für künftige Datenquellen (z. B. Health Connect): nur nach Freigabe, standardmäßig aus, mit Hinweis. Kein Code, nur Konvention.

## Security-Schritte im Überblick

**In den Phasen:** S1 bis S3 (oben) plus bei jeder Phase der Grenzen-Test, der Konsistenztest und die Browser-Tests mit aktiver Content-Security-Policy.

**Bereits umgesetzt:** Content-Security-Policy, Referrer-Policy, Prüfung der Pläne in Sicherungen, Test gegen eingeschleusten HTML-Code.

**Für dich (ohne Code):** MoveHub in ein eigenes GitHub-Konto oder eine Organisation legen (gleiche Origin wie andere Seiten, Risiko R1), Zwei-Faktor-Anmeldung, ChatGPT-Datenschutzeinstellungen prüfen, Sicherungen nicht in Cloud-Ordner.

## Apps-Seite: Abweichungen und Entscheidungen

| Nr. | Punkt | Vorschlag |
|---|---|---|
| X1 | **Logos:** Ich habe keinen Zugriff auf offizielle Logo-Dateien und erfinde keine. Ohne sie bleibt ein neutrales Platzhalterfeld mit Anfangsbuchstaben, **das ist kein Endzustand** | Du lieferst die sechs Logos als **PNG mit Transparenz** (oder SVG), Namen: `nrc`, `ntc`, `fddb`, `tk-app`, `tk-coach`, `spotify`. Sie kommen in `icons/apps/`. Die Nutzungsrechte der Marken liegen bei dir (private Nutzung) |
| X2 | **Bestehende Apps und Kategorien:** Heute gibt es 8 Apps (zusätzlich Health Connect und ChatGPT) und frei anlegbare Kategorien. Der Auftrag nennt 6 Apps und vier feste Säulen | Die vier Säulen ersetzen die Kategorien. Health Connect und ChatGPT bleiben gespeichert, erscheinen aber nur unter „Nicht zugeordnete Apps“ unter dem Grid. Eigene Apps kannst du weiter anlegen, ändern, löschen und einer Säule zuordnen. Das Anlegen eigener Kategorien entfällt |
| X3 | **Kontrast Motivation:** Weiße Schrift auf `#E9762B` hat nur etwa 3,0:1 (empfohlen 4,5:1 für kleinen Text) | Wie vorgegeben weiß umsetzen, aber über ein einziges Token, damit ein Wechsel auf Navy (ca. 4,9:1) eine Zeile ist. Entscheidung bei dir |
| X4 | **Dunkler Seitenhintergrund im hellen Modus:** Die untere Navigation bleibt unverändert hell, die Seite darüber ist dunkel | Wie beauftragt umsetzen und beim Test auf dem Handy prüfen |
| X5 | **Integrationsstatus:** Alle Apps sind nur verlinkt | Seite zeigt wahrheitsgemäß „Nur verlinkt“ (Hinweiszeile und im Bearbeiten-Modus je App). Weitere Stufen im Datenmodell, aber nicht angezeigt, solange es sie nicht gibt |
| X6 | **Karten mit mehr als zwei Apps** (eigene Apps) | Raster mit zwei Spalten. Karten einer Reihe bleiben gleich hoch |

## Entscheidungen aus der Modularisierung (Empfehlungen werden angewendet, falls du nicht widersprichst)

Gewicht gehört zu Fortschritt; Profil, Routine und Gewohnheiten zu Einstellungen; Ordnerstruktur `core/`, `modules/`, `home/`; keine Anmeldung, Autorisierung oder dauerhafte Protokollierung (nur zentrale Fehlerbehandlung); die KI-Übergabe bleibt manuell.
