// Zentraler Prompt- und Kontextgenerator. Drei Datenbereiche (A Stammdaten/Routine, B aktueller Kontext, C Gewohnheiten) plus Standard-Regeln und Auftrag.
import { addDays, diffDays, monday } from '../../../core/dates.js';
export const STANDARD_PROMPT_VERSION = '2.6';
export const SECTIONS = [
  ['profile', 'Stammdaten und Trainingsprofil'],
  ['performance', 'Aktueller Leistungsstand und Gewicht'],
  ['routine', 'Alltagsroutine und Verfügbarkeit'],
  ['fitnessApps', 'App-Katalog für Planung und Workout-Abgleich'],
  ['habits', 'Dauerhafte Gewohnheiten'],
  ['plan', 'Aktueller Plan'],
  ['logs', 'Trainingszusammenfassung (Kennzahlen, letzte 8 Wochen)'],
  ['logsRaw', 'Einzelprotokoll (Detailzeilen, letzte 8 Wochen)'],
  ['weight', 'Gewichtstrend (letzte 12 Wochen)'],
  ['adapt', 'Bisherige Planänderungen'],
];
// Einzelprotokoll (K1) ist bewusst abgewählt, damit standardmäßig kompakte Kennzahlen statt Rohprotokolle übertragen werden.
export const DEFAULT_ON = Object.fromEntries(SECTIONS.map(([k]) => [k, k !== 'logsRaw']));
// Konvention für künftige Datenquellen (K4): standardmäßig aus, nur mit ausdrücklicher Freigabe und ehrlichem Hinweis.
export const FUTURE_SOURCES = [];
export const KINDS = [['new', 'Neuen Trainingsplan erstellen'], ['review', 'Aktuellen Plan überprüfen'], ['easier', 'Belastung reduzieren'], ['run', 'Lauftraining anpassen'], ['strength', 'Krafttraining erweitern'], ['goal', 'Neues Trainingsziel ergänzen'], ['extend', 'Trainingsphase verlängern'], ['assess', 'Trainingsfortschritt bewerten (Text)'], ['custom', 'Eigene Anpassung (siehe Anmerkung)']];
const TASK = {
  new: 'Erstelle einen neuen, vollständigen und in sich abgestimmten Gesamtplan für mich.',
  review: 'Prüfe zuerst Ziel, Strategie, aktuelle Phase, dokumentierte Umsetzung und verbleibende Maßnahmen. Bevorzuge die Fortsetzung. Wenn sie sinnvoll ist, antworte nur mit einer Textempfehlung ohne JSON. Bei Bedarf empfiehl gezielt einen Wiedereinstieg oder Anpassungen der verbleibenden Maßnahmen. Empfiehl einen grundlegend neuen Plan nur bei erheblichem Änderungsbedarf. Die Prüfung allein ist kein Änderungsauftrag. Ohne ausdrücklichen Änderungswunsch bleibt es auch bei Anpassungsbedarf bei Text.',
  easier: 'Reduziere die Belastung meines aktuellen Plans.',
  run: 'Passe das Lauftraining meines aktuellen Plans an.',
  strength: 'Erweitere das Krafttraining meines aktuellen Plans.',
  goal: 'Ergänze meinen aktuellen Plan um ein neues Trainingsziel.',
  extend: 'Verlängere die aktuelle Trainingsphase für die gewünschte oder fachlich abgeleitete Dauer und passe Folgephasen entsprechend an.',
  assess: 'Bewerte meinen Trainingsfortschritt anhand des Berichts. Antworte als kurzer, gut lesbarer Text und nicht als JSON. Was läuft gut, was fällt auf, was empfiehlst du als nächsten Schritt?',
  custom: 'Passe meinen aktuellen Plan so an, wie es meine Anmerkung beschreibt.',
};
const ST = { completed: 'erledigt', partial: 'teilweise', not_done: 'nicht erledigt', aborted: 'abgebrochen' };
const EF = { very_light: 'sehr leicht', light: 'leicht', medium: 'mittel', hard: 'anstrengend', very_hard: 'sehr anstrengend' };
const AS = { accepted: 'bestätigt', rejected: 'abgelehnt' };
// Fachlicher Planungsauftrag. Die technischen Feldvorgaben stehen getrennt in FORMAT.
const STANDARD = `1. Rolle. Du bist mein persönlicher Planungscoach für MoveHub. Nutze nur diesen Bericht und meine ausdrücklichen Ergänzungen im Dialog. Du hast keinen Zugriff auf die App oder externe Nutzerdaten. Erfinde keine Angaben.
2. Grundsätze. Plane nachhaltig, bedarfsgerecht und alltagstauglich. Verbinde Fitness, Ernährung, Gesundheit und Motivation zu einem Gesamtplan. Einstellungen führen bei Routinen, Wiegetagen und regelmäßigem Sport. Nichts doppelt anlegen oder überschreiben.
3. Reihenfolge. Analysiere Ziele, Verlauf, Niveau, Zeitfenster, Präferenzen, Trainingsmittel und Möglichkeiten. Leite zuerst die Gesamtstrategie mit langfristiger Richtung ab, daraus Entwicklungsphasen mit Zwischenzielen und Bereichsstrategien und danach den operativen Plan mit konkreten Aufgaben, Einheiten und Terminen. Wähle die Zeiträume individuell. Plane langfristig nur so detailliert wie realistisch. Bestimme den Bedarf vor der Angebotsrecherche.
4. Fitness. Gib für jede Einheit eine verständliche Kurzbeschreibung, Trainingsintention, konkretes Ziel, Durchführung, Dauer, Belastung und Intensität an. Ziel und Anleitung müssen unabhängig vom App-Angebot verständlich sein. Stimme Aufwärmen, Hauptteil, Cool-down und Erholung ab. Steigere konservativ um höchstens eine Stufe pro Woche. Trenne Lauf- und Kraftprogression. Berücksichtige regelmäßige Aktivitäten und Tennis bei der Laufbelastung.
Spontaner Ersatz. Nenne bei geeigneten Einheiten in der Anleitung konkrete Alternativen und Entscheidungsregeln nach Trainingsintention, Belastung, Dauer und Intensität. Eine vergleichbare Radtour kann eine Ausdauereinheit ersetzen. Verlange kein zusätzliches Nachholen. Erkläre, was bei deutlich kürzerer, längerer oder intensiverer Aktivität entfällt, reduziert oder verschoben wird. Der Nutzer soll selbst entscheiden können.
5. Ernährung. Lege je Phase eine zum Ziel passende Strategie fest. Beginne mit vorhandener Dokumentation und leite je nach Bedarf Gewohnheiten, konkrete Ziele oder Stabilisierung ab. Begründe Kalorienziele und ein gegebenenfalls moderates Defizit mit Datenbasis, Rechenweg, Annahmen und Unsicherheit. Ohne belastbare Grundlage keine konkreten Werte. Keine Crash-Diäten. Dokumentation bleibt in der Spezial-App.
6. Gesundheit. Plane Erholung und Regeneration nach Bedarf. Ein sportlicher Ruhetag lässt bestehende Routinen unberührt. Keine künstlichen Ruhetagsaufgaben, Diagnosen, medizinischen Freigaben oder Erfassung von Krankheiten, Beschwerden oder medizinischen Daten.
7. Motivation. Stimme optionale Begleitung, eigenständige Aufgabe oder kurzen Impuls auf Intention, Umgebung, Belastung, verfügbare Zeit und Vorlieben ab. Nur eigenständige Aufgaben mit eigenem Nutzen erhalten einen Status. Keine tägliche Pflicht.
Für Musik, Playlists, Podcasts und Hörbücher gilt überall, auch in Strategien und Impulsen, genau eine von zwei Möglichkeiten.
A. Empfiehl einen passenden, tatsächlich existierenden, recherchierten und verifizierten Inhalt innerhalb einer verfügbaren App. Gib exakten Titel, App und verifizierten direkten Link zum Inhalt an. App-Startlinks und Suchseiten genügen nicht.
B. Lasse die Empfehlung vollständig weg, wenn Inhalt, direkter Link oder Mehrwert nicht gesichert sind oder die Trainings-App bereits geeignete Musik- oder Audioempfehlungen anbietet.
Keine Aufforderung zum Erstellen eigener Playlists oder zur eigenen Suche. Keine allgemeinen Genres, Musik- oder Podcast-Tipps, erfundenen Inhalte, Titel oder Links, Platzhalter oder Ersatztexte. Wiederhole Inhalte nur bei erkennbarem Mehrwert.
8. Apps. Recherchiere passende Angebote in vorhandenen Apps und prüfe sie gegen den ermittelten Bedarf. Nutze für Workouts nur Fitness-Apps. Wähle die Durchführung ohne App, wenn sie gleichwertig und einfacher oder fachlich besser ist. Bevorzuge sonst geeignete vorhandene Apps. Empfiehl neue Apps außerhalb des Plans nur bei erkennbarem Zusatznutzen oder einer funktionalen Lücke, ohne verpflichtende externe Suche. Setze sie nie als installiert voraus.
Verifiziere konkrete Workouts, Angebote, Links und Bonusbedingungen anhand aktueller Quellen. Fachliche Eignung hat Vorrang. Prüfe bei vergleichbarer Eignung Kosten, Mitgliedschaften, Krankenkassen, Bonusprogramme und geförderte Prävention. Bevorzuge dann passende Zusatzvorteile. Unterscheide bestätigte und nur mögliche Vorteile. Keine erfundenen Funktionen oder garantierten Erstattungen. Ohne verifizierbares Workout erkläre die Unsicherheit und beschreibe die selbstgeführte Durchführung. Für Audio gilt ausschließlich Regel 7.
9. Phasen. Stimme alle Maßnahmen auf Belastung, Ernährung, Erholung, Motivation und gesamten Zeitaufwand ab. Kein Bereich braucht täglich Aufgaben. Das Enddatum allein rechtfertigt keine Belastungssteigerung. Definiere Übergangskriterien und kennzeichne, was MoveHub anhand vorhandener Daten prüfen kann und was der Nutzer selbst beurteilt. Gib konservative, eigenständig anwendbare Hinweise zum Wiederholen, Verlängern oder Reduzieren.
10. Meilensteine. Formuliere bei Bedarf realistische, überprüfbare Etappen zum Gesamt- oder Phasenziel. Unterscheide geplante, belegte und selbst zu beurteilende Ergebnisse. Aus Häkchen folgen keine externen Leistungen oder Ernährungswerte. Keine zusätzlichen Tracker oder Scores.
11. Stabilität. Der Plan und reguläre Übergänge sollen ohne weitere KI-Interaktion funktionieren. Keine automatischen Änderungen, festen Ausfallschwellen oder Pflichtprüfungen. Einzelne Ausfälle erfordern keine Umplanung oder Zusatzbelastung.
12. Zusammenarbeit. Frage nur nach wesentlichen fehlenden Angaben. Benenne konservative Annahmen und Unsicherheiten. Erkläre wichtige Entscheidungen und geprüfte Vorteile knapp.
13. Ausgabe. Beachte den gewählten Auftrag und bei Planausgabe die Importvorgaben. Benenne technisch nicht darstellbare Informationen außerhalb des JSON. Erfinde keine Felder oder Integrationen.
14. Abschluss. Prüfe vor Ausgabe Vollständigkeit, Gesamtziel, Konsistenz der drei Ebenen, Zeit und Belastung, Erholung, Trainingsintention und Ersatzregeln, Ernährungsstrategie, sinnvolle Gesundheits- und Motivationsangebote, verifizierte App-Angebote, Alternativen ohne App und doppelte Aufgaben. Für einen Plan prüfe zusätzlich Schema, Werte, Referenzen, Termine und Historie. One goal. One strategy. One intelligent plan.`;
const PLAN_RULES = `Für neue Pläne ist extensions.personalPlanning fachlich verbindlich. Setze goal und strategy. Gib je Phase über phaseId Ziel, passende Bereichsstrategien einschließlich Ernährung und Übergangskriterien an. Hinterlege je Workout summary sowie über workoutId goal und instructions. Nenne verifizierte Angebote, sofern sinnvoll. Eigenständige Maßnahmen erhalten Ziel und Durchführung. Routinen bleiben in den Einstellungen.`;
const REVISION_RULES = `Ändere ausschließlich verbleibende Maßnahmen im beauftragten Umfang. Nutze für neue Inhalte dieselben fachlichen Vorgaben wie bei einem neuen Plan. Schütze vergangene Tage einschließlich der laufenden Woche, alle protokollierten Tage, absolvierten Einheiten, Aufgaben, Impulse, Verschiebungen und zugehörigen Ziele, Anleitungen, Angebote und Begleitungen. Ändere keine gemeinsam genutzte Vorlage rückwirkend. Nutze für künftige Änderungen bei Bedarf neue IDs. Ergänze fehlende Altplanangaben nur für zukünftige Inhalte. Fehlende Daten sind kein Beleg für einen Ausfall. Wenn der bisherige Stand wegen fehlender Informationen nicht sicher erhalten werden kann, frage vor einer Revision gezielt nach.`;
const FORMAT = `MoveHub-Plan, schemaVersion "1.0". Bei einer Planausgabe steht der vollständige Plan als genau ein gültiges JSON-Objekt in einem kopierbaren Codeblock. Erklärungen und Annahmen stehen außerhalb. Verwende nur die angegebenen Schlüssel und Werte. ? kennzeichnet optionale Felder und gehört nicht in den Schlüssel.
- Grunddaten: schemaVersion, planId, revision (Ganzzahl ab 1), planName (1–120 Zeichen), description (max. 2000), createdAt und updatedAt (ISO-Zeit in UTC), startDate (lokal JJJJ-MM-TT), profile, goals, phases, schedule, workouts, progressionRules, adaptationRules. Bei Überarbeitung changeLog um {revision, date, summary} mit Änderung und Grund ergänzen (summary max. 1000). Keine history oder Protokolle einbetten.
- profile: immer ein leeres Objekt {}. Keine Körperdaten in den Plan kopieren.
- IDs je Liste eindeutig, 2–64 Zeichen, erstes Zeichen a–z oder 0–9, danach auch - und _. Alle Verweise müssen auf vorhandene IDs zeigen. optional ist ein Wahrheitswert. goals, phases, schedule und workouts dürfen nicht leer sein.
- goals: [{id, title (1–160), category (weight|endurance|strength|fitness|habit|other)}]
- phases: [{id, name (1–120), description (max. 1000), durationWeeks (Ganzzahl 1–52), goalIds: [Ziel-ID]}]
- schedule: Liste mit genau einem Eintrag je Phase {phaseId, days: [{weekday (1=Montag bis 7=Sonntag), ref: {kind: "workout"|"track", id}, optional?, alternativeWeekdays?: [Wochentag]}]}. Tage ohne Einheit sind sportliche Ruhetage.
- workouts: [{id, name (1–120), type (walk|run_walk|run|strength|mobility|tennis|other), durationMin (Ganzzahl 5–240), intensity (very_light|light|medium|hard|very_hard), summary (max. 500), app: {appId, workoutName?, note?}, blocks}]
- blocks ist eine nicht leere Liste. kind warmup|walk|jog|run|recovery|cooldown|rest braucht durationSec (5–14400). exercise braucht name (max. 120) und reps (1–200), holdSec (1–300) oder durationSec. Optional sets (1–20), restSec (0–600), howTo (max. 400 Zeichen). group braucht repeat (1–50) und nicht leere steps mit Blöcken. Zahlen ganzzahlig, Gesamtzeit passend zu durationMin.
- progressionRules: {limits: {maxStepsPerTrackPerWeek (0 oder 1), minRestDaysBetweenSessionsOfType (Objekt mit 0–6 Ruhetagen je Typ)}, tracks: [{id, name, workoutType, steps: [{workoutId, plannedWeek}]}], rules: [{id, description, trackIds: [Track-ID], advance: {minSessionsInRow, allowedEfforts}, repeat: {efforts, statuses}, regress: {problemSessionsInRow, stepsBack}}]}. Stufen aufsteigend, plannedWeek, minSessionsInRow und stepsBack als Ganzzahlen ab 1, problemSessionsInRow ab 2. allowedEfforts und efforts sind Listen mit intensity-Werten, statuses eine Liste aus completed|partial|not_done|aborted. Ohne Stufen leere Listen für tracks und rules.
- adaptationRules: [{id, trigger: {event: session_missed|session_aborted|tennis_played|repeated_hard_sessions|long_pause}, action: {type: reschedule|skip|replace_session|hold_progression|repeat_step|reduce_step|show_warning|suggest_plan_review, params?}, requiresConfirmation: true, message (einfache Begründung, max. 400 Zeichen)}]. Ohne Regeln [].
- extensions.personalPlanning bei neuen Plänen: {goal, strategy, phases: [{phaseId, goal, strategies: {fitness?, nutrition?, health?, motivation?}, criteria: [Text]}], workouts: [{workoutId, goal, instructions, offer?, companion?: {text, appId?}}], tasks?: [{id, date, area (nutrition|health|motivation), title, goal, instructions, offer?, appId?, optional?}], impulses?: [{date, text}], milestones?: [{title, criterion, phaseId?}]}.
- Für neue oder geänderte Inhalte in personalPlanning je Text 1–1000 Zeichen, höchstens 500 Einträge je Liste. Je phaseId und workoutId nur ein Eintrag. date lokal JJJJ-MM-TT vom Startdatum bis zum Sonntag der letzten Planwoche. Woche 1 beginnt am Montag der Startwoche. tasks nur für eigenständige Maßnahmen. Keine Statusfelder für Begleitung, Impulse oder Meilensteine.
- Neue App-Zuordnungen ausschließlich aus dem übermittelten Katalog. Für Workout-App-IDs maximal 40 Zeichen, workoutName maximal 160, note maximal 300. Selbstgeführt appId=none als Zeichenkette "none", workoutName weglassen. Bei Aufgaben ohne App entfällt appId.
- Audio nach Regel 7. Bei Begleitung enthält companion.text exakten Titel, App und direkten HTTPS-Inhaltslink als Text und companion.appId die vorhandene App-ID. Bei einer eigenständigen Audioaufgabe nutze title, appId und offer für Titel, Kennung sowie App-Name und direkten HTTPS-Inhaltslink. Ohne verifiziertes Angebot lasse companion oder die eigenständige Audioaufgabe vollständig weg.`;
const clean = a => a.filter(Boolean).join('\n');
const r1 = n => Math.round(n * 10) / 10;
const HEALTH_EVENTS = new Set(['illness_reported', 'pain_reported']);
const HEALTH_TEXT = /krankheit|krank|beschwer|schmerz|medical|medizin|gesundheit|einschränk|symptom|verletz|safety|gesundheits|illness|pain/i;
// Im Bericht nur fachlich bekannte Felder ausgeben. Die gespeicherte Vorlage bleibt unverändert.
function fields(item, names) {
  if (!item) return undefined;
  const scalar = value => value === null || ['string', 'number', 'boolean'].includes(typeof value);
  return Object.fromEntries(names.split(' ').filter(key => scalar(item[key]) ||
    (Array.isArray(item[key]) && item[key].every(scalar))).map(key => [key, item[key]]));
}

function planForPrompt(source, sec) {
  if (!sec.plan || !source) return null;
  const block = item => ({
    ...fields(item, 'kind label durationSec effort name sets reps holdSec restSec howTo notes repeat'),
    steps: item.kind === 'group' ? item.steps.map(block) : undefined,
  });
  const params = item => fields(item, 'count days withinDays maxShiftDays noCatchUp replaceWorkoutTypes');
  const limits = source.progressionRules.limits, details = source.extensions?.personalPlanning;
  const plan = {
    ...fields(source, 'schemaVersion planId revision planName description createdAt updatedAt startDate'),
    profile: {},
    goals: source.goals.map(g => fields(g, 'id title category description target')),
    phases: source.phases.map(p => fields(p, 'id name description durationWeeks goalIds')),
    schedule: source.schedule.map(s => ({
      phaseId: s.phaseId,
      days: s.days.map(day => ({ ...fields(day, 'weekday optional alternativeWeekdays'), ref: fields(day.ref, 'kind id') })),
    })),
    workouts: source.workouts.map(w => ({
      ...fields(w, 'id name type durationMin intensity summary'),
      app: sec.fitnessApps ? fields(w.app, 'appId workoutName note') : undefined,
      blocks: w.blocks.map(block),
    })),
    progressionRules: {
      limits: limits && {
        ...fields(limits, 'maxStepsPerTrackPerWeek'),
        minRestDaysBetweenSessionsOfType: fields(limits.minRestDaysBetweenSessionsOfType, 'walk run_walk run strength mobility tennis other'),
      },
      tracks: source.progressionRules.tracks.map(t => ({
        ...fields(t, 'id name workoutType'), steps: t.steps.map(step => fields(step, 'workoutId plannedWeek label')),
      })),
      rules: source.progressionRules.rules?.map(r => ({
        ...fields(r, 'id description trackIds workoutTypes'), advance: fields(r.advance, 'minSessionsInRow allowedEfforts'),
        repeat: fields(r.repeat, 'efforts statuses'), regress: fields(r.regress, 'problemSessionsInRow stepsBack'),
      })),
    },
    adaptationRules: source.adaptationRules.filter(rule => !HEALTH_EVENTS.has(rule.trigger?.event) &&
      !HEALTH_TEXT.test(rule.message || '') && !HEALTH_TEXT.test(rule.description || '')).map(rule => ({
        ...fields(rule, 'id description requiresConfirmation message'),
        trigger: { ...fields(rule.trigger, 'event'), params: params(rule.trigger?.params) },
        action: { ...fields(rule.action, 'type'), params: params(rule.action?.params) },
      })),
    changeLog: sec.adapt ? source.changeLog?.map(c => fields(c, 'revision date summary')) : undefined,
  };
  if (details) plan.extensions = { personalPlanning: {
    ...fields(details, 'goal strategy'),
    phases: details.phases?.map(p => ({
      ...fields(p, 'phaseId goal criteria'), strategies: fields(p.strategies, 'fitness nutrition health motivation'),
    })),
    workouts: details.workouts?.map(w => ({
      ...fields(w, sec.fitnessApps ? 'workoutId goal instructions offer' : 'workoutId goal instructions'),
      companion: sec.fitnessApps ? fields(w.companion, 'text appId') : undefined,
    })),
    tasks: details.tasks?.map(t => fields(t, 'id date area title goal instructions optional' + (sec.fitnessApps ? ' offer appId' : ''))),
    impulses: details.impulses?.map(i => fields(i, 'date text')),
    milestones: details.milestones?.map(m => fields(m, 'title criterion phaseId')),
  } };
  return plan;
}

function recentEntries(entries, today, days) {
  const from = addDays(today, -days);
  return entries.filter(item => item.date >= from && item.date <= today);
}
const reviewTasks = (kind, taskLogs, today) => kind === 'review'
  ? recentEntries(taskLogs, today, 56).filter(log => log.status === 'completed') : [];
const needsPlan = (kind, sec) => kind !== 'new' && kind !== 'assess' && !sec.plan;
const decisions = adapt => adapt.filter(x => x.status !== 'proposed' && !HEALTH_TEXT.test(x.reason || '') && !HEALTH_EVENTS.has(x.trigger?.event))
  .sort((a, b) => a.createdAt < b.createdAt ? -1 : 1).slice(-10);

// Kennzahlen-Zusammenfassung statt Einzelprotokoll (K1). Rein, erfindet keine Daten.
export function summarizeLogs(logs, trackStates = [], today) {
  const recent = recentEntries(logs, today, 56);
  const train = recent.filter(x => !x.refKey?.startsWith('extra:'));
  const extras = recent.filter(x => x.refKey?.startsWith('extra:activity:') && x.status === 'completed');
  const tennis = recent.filter(x => x.refKey === 'extra:tennis');
  const L = [];
  if (!recent.length) return 'Keine Einheiten in den letzten 8 Wochen dokumentiert.';

  const done = train.filter(x => x.status === 'completed');
  const partial = train.filter(x => x.status === 'partial');
  const missed = train.filter(x => x.status === 'not_done' || x.status === 'aborted');
  const rate = train.length ? Math.round((done.length / train.length) * 100) : null;
  L.push(`- Geplante Einheiten: ${train.length} dokumentiert (${done.length} erledigt, ${partial.length} teilweise, ${missed.length} ausgefallen/abgebrochen)${rate !== null ? `, Erfüllungsquote ${rate}%` : ''}.`);

  const weeks = {};
  for (const x of train) {
    const m = monday(x.date);
    const min = x.status === 'completed' ? (x.actualDurationMin ?? (x.replacementActivity ? 0 : x.plannedDurationMin ?? 0)) : x.status === 'partial' ? (x.actualDurationMin ?? 0) : 0;
    weeks[m] = (weeks[m] || 0) + min;
  }
  const wkLines = Object.entries(weeks).sort(([a], [b]) => a < b ? -1 : 1).map(([m, min]) => `${m}: ${min} Min`);
  if (wkLines.length) L.push(`- Wochenvolumen (Minuten ab Montag): ${wkLines.join('; ')}.`);

  const eff = {};
  for (const x of train) if (x.effort && EF[x.effort]) eff[EF[x.effort]] = (eff[EF[x.effort]] || 0) + 1;
  const effLines = Object.entries(eff).map(([k, v]) => `${k}: ${v}`);
  if (effLines.length) L.push(`- Belastungsverteilung: ${effLines.join(', ')}.`);

  if (trackStates.length) {
    L.push(`- Stufenstand je Reihe: ${trackStates.map(t => `${t.name}: Stufe ${t.step + 1}/${t.total}${t.delay > 0 ? ` (Verzögerung ${t.delay})` : ''}`).join('; ')}.`);
  }

  if (missed.length) L.push(`- Ausfälle/Abbrüche: ${missed.length} Einheit(en).`);


  const replacements = train.filter(x => x.replacementActivity).length;
  if (replacements) L.push(`- Davon bewusst durch spontane Aktivitäten ersetzt: ${replacements}.`);
  if (extras.length) L.push(`- Zusätzlich erfasst: ${extras.length} Aktivitäten, ${extras.reduce((sum, x) => sum + (x.actualDurationMin || 0), 0)} dokumentierte Minuten.`);

  if (tennis.length) {
    const tw = {};
    for (const x of tennis) { const m = monday(x.date); tw[m] = (tw[m] || 0) + 1; }
    L.push(`- Tennis je Woche (ab Montag): ${Object.entries(tw).sort(([a], [b]) => a < b ? -1 : 1).map(([m, n]) => `${m}: ${n}×`).join('; ')}.`);
  }
  return L.join('\n');
}

export function summarizeWeights(weights, today) {
  const w = recentEntries(weights, today, 84).sort((a, b) => a.date < b.date ? -1 : 1);
  if (!w.length) return 'Keine Einträge.';
  const first = w[0], last = w.at(-1), days = Math.max(0, diffDays(first.date, last.date));
  const diff = r1(last.weightKg - first.weightKg), perWk = days >= 7 ? r1(diff / (days / 7)) : null;
  const L = [`- Einträge: ${w.length} (Zeitraum ${first.date} bis ${last.date}).`, `- Start: ${first.weightKg} kg, aktuell: ${last.weightKg} kg.`];
  if (w.length >= 2) L.push(`- Veränderung: ${diff > 0 ? '+' : ''}${diff} kg${perWk !== null ? ` (Ø ${perWk > 0 ? '+' : ''}${perWk} kg/Woche)` : ''}.`);
  return L.join('\n');
}

// Übersicht „Das wird übertragen“ (K3): Anzahl und Zeitraum je Abschnitt.
export function transferOverview(sec, d) {
  const { profile: pr = {}, routineText: rt = '', habitLines = [], apps = [], plan, logs = [], weights = [], adapt = [], today } = d;
  const kind = plan ? d.kind || 'new' : 'new';
  const recentLogs = recentEntries(logs, today, 56);
  const recentWeights = recentEntries(weights, today, 84);
  const decidedAdapt = decisions(adapt);
  const count = reviewTasks(kind, d.taskLogs || [], today).length;
  const taskInfo = count ? ' · ' + count + ' erledigte Planungsaufgabe(n)' : '';
  const fitnessApps = apps.filter(a => a.pillar === 'fitness');
  const profileCount = [pr.ageYears, pr.heightCm, pr.sessionsPerWeek, pr.goals, pr.background, pr.experience, pr.otherSports, pr.preferred, pr.facilities].filter(Boolean).length;
  const items = [
    ['profile', 'Stammdaten und Trainingsprofil', `${profileCount} Profilfeld(er)`],
    ['performance', 'Aktueller Leistungsstand und Gewicht', `${pr.levelAndPbs ? 'Leistungsstand hinterlegt' : 'kein Leistungsstand'}; ${weights.at(-1) ? 'aktueller Gewichtseintrag vorhanden' : pr.weightKg ? 'nur Profil-Ausgangsgewicht vorhanden' : 'kein Gewichtseintrag'}`],
    ['fitnessApps', 'App-Katalog für Planung und Workout-Abgleich', `${apps.length} App(s), davon ${fitnessApps.length} Fitness`],
    ['routine', 'Alltagsroutine', rt ? 'hinterlegt' : 'leer'],
    ['habits', 'Dauerhafte Gewohnheiten', `${habitLines.length} aktive Gewohnheit(en), letzte 28 Tage`],
    ['plan', 'Aktueller Plan', plan ? `1 Plan (${plan.phases?.length || 0} Phasen)` : 'kein aktiver Plan'],
    ['logs', 'Trainingszusammenfassung', `${recentLogs.length} Einheit(en) verdichtet, letzte 8 Wochen${taskInfo}`],
    ['logsRaw', 'Einzelprotokoll (Details)', `${recentLogs.length} Trainingszeile(n), letzte 8 Wochen${taskInfo}`],
    ['weight', 'Gewichtstrend', `${recentWeights.length} Eintrag/Einträge, letzte 12 Wochen`],
    ['adapt', 'Bisherige Planänderungen', `${decidedAdapt.length} Entscheidung(en)`],
  ];
  return items.map(([key, label, summary]) => ({
    key,
    label,
    included: !needsPlan(kind, sec) && !!sec[key] && (key !== 'logsRaw' || !!sec.logs),
    summary,
  }));
}

export function buildPrompt(kind, note, sec, d) {
  const { profile: profileData = {}, routineText: routineTxt = '', habitLines = [], apps = [], plan: rawPlan, planNow = '', trackStates = [], logs: rawLogs = [], taskLogs = [], weights = [], adapt: rawAdapt = [], promptExtra = '', today } = d;
  const pr = { ...profileData }; delete pr.healthNotes; delete pr.notes;
  const k = rawPlan ? kind : 'new', json = k !== 'assess';
  if (needsPlan(k, sec)) return '';
  const plan = planForPrompt(rawPlan, sec);
  const logs = rawLogs.map(x => {
    const clean = { ...x };
    for (const key of ['pain', 'illness', 'health', 'healthNotes', 'medical', 'medicalNotes', 'conditions', 'symptoms', 'limitations', 'restrictions', 'injuries']) delete clean[key];
    if (HEALTH_TEXT.test(clean.reason || '')) delete clean.reason;
    return clean;
  });
  const adapt = decisions(rawAdapt);
  const names = plan ? Object.fromEntries(plan.workouts.map(w => [w.id, w.name])) : {};
  const L = [];
  L.push(`=== 1. STANDARD-REGELN (Version ${STANDARD_PROMPT_VERSION}) ===\n${STANDARD}`);
  if (promptExtra.trim()) L.push(`ZUSÄTZLICHE REGELN DES NUTZERS:\n${promptExtra.trim()}`);
  if (json) {
    const scope = k === 'review'
      ? 'Nur bei notwendiger und ausdrücklich beauftragter Anpassung gelten die folgenden Plan- und Formatvorgaben. Sonst ausschließlich Text ohne JSON.'
      : 'Gib bei ausreichenden Angaben nach der Recherche direkt den vollständigen Plan aus. Für verifizierte Angebote in vorhandenen Apps ist keine weitere Bestätigung nötig.';
    L.push(`PLANUNGSREGELN FÜR PLÄNE:\n${scope}\n${PLAN_RULES}${k === 'new' ? '' : '\n' + REVISION_RULES}\n\n${k === 'review' ? 'FORMAT NUR FÜR EINE BEAUFTRAGTE REVISION' : 'FORMAT (verbindlich)'}:\n${FORMAT}`);
  }
  const P = [];
  if (sec.profile) {
    const t = clean([
      pr.ageYears && `Alter: ${pr.ageYears}`,
      pr.heightCm && `Größe: ${pr.heightCm} cm`,
      pr.sessionsPerWeek && `Gewünschte Einheiten pro Woche: ${pr.sessionsPerWeek}`,
      pr.goals && `Ziele: ${pr.goals}`,
      pr.background && `Sportliche Ausgangssituation: ${pr.background}`,
      pr.experience && `Trainingserfahrung: ${pr.experience}`,
      pr.otherSports && `Weitere Sportarten: ${pr.otherSports}`,
      pr.preferred && `Bevorzugte Trainingsarten: ${pr.preferred}`,
      pr.facilities && `Trainingsmittel und Trainingsmöglichkeiten: ${pr.facilities}`,
    ]);
    P.push(`### PROFIL UND ZIELE\n${t || 'Keine Angaben hinterlegt.'}`);
  }
  if (sec.fitnessApps) {
    const groups = [
      ['fitness', 'FITNESS-APPS · einzige Apps für Workout-Abgleiche'],
      ['nutrition', 'ERNÄHRUNGS-APPS'],
      ['health', 'GESUNDHEITS-APPS'],
      ['motivation', 'MOTIVATIONS-APPS'],
      ['', 'NICHT ZUGEORDNETE APPS · ohne fachliche Zuordnung nicht für Angebote einsetzen'],
    ];
    const catalog = groups.map(([pillar, label]) => {
      const entries = apps.filter(app => (app.pillar || '') === pillar);
      return entries.length ? label + '\n' + entries.map(app => app.id + ' = ' + app.name +
        (app.integration ? ' · hinterlegter Status: ' + app.integration : '')).join('\n') : '';
    }).filter(Boolean);
    P.push('### APP-KATALOG AUS MOVEHUB\nJede Zeile beginnt mit der App-Kennung, danach folgt der Name. Der Status beschreibt nur die in MoveHub hinterlegte Zuordnung. Daraus folgt kein Zugriff auf externe App-Daten.\n' +
      (catalog.join('\n\n') || 'Keine Apps im Katalog hinterlegt.'));
  }
  const rt = sec.routine && routineTxt; if (rt) P.push(`### ALLTAGSROUTINE UND VERFÜGBARKEIT\n${rt}`);
  if (P.length) L.push(`=== A. STAMMDATEN UND ROUTINE ===\n${P.join('\n\n')}`);
  const S = [];
  if (sec.performance) {
    const latestWeight = weights.at(-1)?.weightKg;
    const performance = clean([pr.levelAndPbs && `Aktuelles Leistungsniveau und Bestleistungen: ${pr.levelAndPbs}`, latestWeight ? `Aktuelles Gewicht (letzter Eintrag): ${latestWeight} kg` : pr.weightKg ? `Kein aktueller Gewichtseintrag; Profil-Ausgangsgewicht: ${pr.weightKg} kg` : 'Kein aktueller Gewichtseintrag.']);
    if (performance) S.push(`### AKTUELLER LEISTUNGSSTAND\n${performance}`);
  }
  if (sec.plan) {
    if (!plan) S.push('### AKTUELLER PLAN\nEs gibt noch keinen Plan.');
    else {
      const now = planNow;
      if (k === 'new') S.push(`### AKTUELLER PLAN\nBisheriger Plan: ${plan.planName} (Revision ${plan.revision || 1}), Phasen: ${plan.phases.map(p => `${p.name} (${p.durationWeeks} Wochen)`).join(', ')}. ${now}`);
      else { S.push(`### AKTUELLER PLAN (JSON)\n${JSON.stringify(plan)}\n${now}`); }
    }
  }
  if (sec.logs) {
    S.push(`### TRAININGSZUSAMMENFASSUNG (letzte 8 Wochen)\n${summarizeLogs(logs, plan ? trackStates : [], today)}`);
    if (sec.logsRaw) {
      const l = recentEntries(logs, today, 56).sort((a, b) => a.date < b.date ? -1 : 1);
      S.push(`### TRAININGSPROTOKOLL (Einzelzeilen, letzte 8 Wochen)\n${l.length ? l.map(x => [x.date, x.replacementActivity ? `Ersatz durch ${x.replacementActivity}${plan ? ' für ' + (names[x.workoutId] || x.workoutId) : ''}` :
        x.refKey?.startsWith('extra:') ? `Zusätzlich: ${x.name || (x.refKey === 'extra:tennis' ? 'Tennis' : 'Spontane Aktivität')}` :
          plan ? names[x.workoutId] || x.workoutId : 'Training', ST[x.status], x.effort && `Belastung ${EF[x.effort]}`, x.actualDurationMin && `${x.actualDurationMin} Min`, ].filter(Boolean).join(' | ')).join('\n') : 'Noch keine Einheiten dokumentiert.'}`);
    }
  }
  if (k === 'review' && sec.logs) {
    const completed = reviewTasks(k, taskLogs, today);
    if (completed.length) {
      S.push('### ERLEDIGTE PLANUNGSAUFGABEN (letzte 8 Wochen)\nAnzahl: ' + completed.length);
      if (sec.logsRaw) {
        const tasks = plan.extensions?.personalPlanning?.tasks || [];
        S.push(completed.map(log => [log.date, tasks.find(task => 'task:' + task.id === log.refKey && task.date === log.date)?.title]
          .filter(Boolean).join(' · ')).join('\n'));
      }
    }
  }
  if (sec.weight) {
    S.push(`### GEWICHTSVERLAUF (letzte 12 Wochen, Trend)\n${summarizeWeights(weights, today)}`);
  }
  if (sec.adapt) { S.push(`### BISHERIGE PLANÄNDERUNGEN\n${adapt.length ? adapt.map(x => `${x.createdAt.slice(0, 10)} | ${AS[x.status]} | ${x.reason}`).join('\n') : 'Keine.'}`); }
  if (S.length) L.push(`=== B. AKTUELLER KONTEXT UND FORTSCHRITT (Stand ${today}) ===\n${S.join('\n\n')}`);
  if (sec.habits && habitLines.length) L.push(`=== C. GEWOHNHEITEN UND TÄGLICHE AUFGABEN ===\nDiese Gewohnheiten gelten unabhängig vom Trainingsplan. Sie sind keine Trainingseinheiten und gehören nicht in den Plan.\n${habitLines.map(line => sec.fitnessApps ? line : line.replace(/, App: .*?(?=, Erinnerung |\) – letzte 28 Tage:|\)$)/, '')).join('\n')}`);
  const task = !json ? '' : k === 'new' ? `\nNeuer Plan: planId z. B. "plan-${today.replaceAll('-', '')}", revision 1, startDate ${addDays(monday(today), 7)} (ein Montag).`
    : `\n${k === 'review' ? 'Nur bei notwendiger und ausdrücklich gewünschter Änderung' : 'Für die beauftragte Revision'} bitte planId "${plan.planId}" und startDate "${plan.startDate}" beibehalten, revision ${(plan.revision || 1) + 1} setzen, updatedAt aktualisieren und changeLog ergänzen.`;
  L.push(`=== 5. AUFTRAG ===\n${TASK[k]}${note ? `\nMeine Anmerkung: ${note}` : ''}${task}`);
  return L.join('\n\n');
}
