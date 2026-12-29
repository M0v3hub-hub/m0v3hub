// Tests der domain-Schicht: node tests/run.mjs
import { readFileSync } from 'node:fs';
import { validatePlan, matchingRoutine, motivationLink } from '../js/modules/plans/domain/validate.js';
import { sessionsOn, weekNo, delays, planNowText, preservesPlanHistory, copyForStart } from '../js/modules/plans/domain/calendar.js';
import { addDays, weekday, monday } from '../js/core/dates.js';
const plan = JSON.parse(readFileSync(new URL('../examples/beispielplan-einstieg.json', import.meta.url)));
let fails = 0;
const t = (name, ok, info = '') => { console.log(`${ok ? 'OK  ' : 'FEHLER'} ${name} ${ok ? '' : info}`); if (!ok) fails++; };
const first = (d, dl) => sessionsOn(plan, d, dl).map(s => s.workout.id).join(',');
const r = validatePlan(plan); t('Beispielplan ist gültig', r.errors.length === 0, r.errors.join('; '));
t('Wochentag Montag=1, Sonntag=7', weekday('2026-01-05') === 1 && weekday('2026-01-11') === 7);
t('Woche 1 beginnt am Montag', weekNo(plan, '2026-01-05') === 1 && weekNo(plan, '2026-01-11') === 1 && weekNo(plan, '2026-01-12') === 2);
t('Montag Woche 1: Kraft 1', first('2026-01-05') === 'w-str-1', first('2026-01-05'));
t('Mittwoch Woche 1: Gehen 30', first('2026-01-07') === 'w-walk-30');
t('Mittwoch Woche 3: Joggen 1', first('2026-01-21') === 'w-rw-1', first('2026-01-21'));
t('Mittwoch Woche 6: Joggen 4', first('2026-02-11') === 'w-rw-4');
t('Mit 1 Stufe Verzögerung: Joggen 3', first('2026-02-11', { 't-runwalk': 1 }) === 'w-rw-3');
t('Verzögerung kann nicht unter die erste Stufe', first('2026-01-21', { 't-runwalk': 5 }) === 'w-rw-1');
t('Ruhetag (Dienstag) ohne Einheit', first('2026-01-06') === '');
t('Nach Planende keine Einheiten', first('2026-02-16') === '');
t('Vor Planstart keine Einheiten', first('2025-12-29') === '');
t('Monatsgrenze/Jahreswechsel rechnet richtig', addDays('2026-12-31', 1) === '2027-01-01' && monday('2027-01-01') === '2026-12-28');
const ad = [{ planId: plan.planId, status: 'accepted', effects: [{ type: 'delay_steps', trackId: 't-runwalk', delta: 2 }] }, { planId: plan.planId, status: 'rejected', effects: [{ type: 'delay_steps', trackId: 't-runwalk', delta: 9 }] }];
t('Nur bestätigte Anpassungen zählen', delays(ad, plan.planId)['t-runwalk'] === 2);
const bad = JSON.parse(JSON.stringify(plan)); delete bad.goals; bad.workouts[0].type = 'swim'; bad.schedule[0].days[0].ref.id = 'gibt-es-nicht'; bad.neu = 1;
const rb = validatePlan(bad); t('Fehlerhafter Plan wird abgelehnt', rb.errors.length > 0);
const b2 = JSON.parse(JSON.stringify(plan)); b2.workouts[0].type = 'swim'; b2.schedule[0].days[0].ref.id = 'gibt-es-nicht'; b2.neu = 1;
const r2 = validatePlan(b2); t('Fehler nennen Ursache und Ort', r2.errors.some(e => e.includes('swim')) && r2.errors.some(e => e.includes('gibt-es-nicht')) && r2.warnings.some(w => w.includes('neu')), r2.errors.join('; '));
t('Kein Objekt wird abgefangen', validatePlan([]).errors.length === 1 && validatePlan(null).errors.length === 1);
t('Höhere Hauptversion wird abgelehnt', validatePlan({ ...plan, schemaVersion: '2.0' }).errors.length > 0);

// --- Trainingssteuerung (progression.js) ---
import { evaluate } from '../js/modules/plans/domain/progression.js';
const L = (date, trackId, o = {}) => ({ id: `${plan.planId}|${date}|track:${trackId}`, planId: plan.planId, date, refKey: `track:${trackId}`, trackId, workoutId: 'x', status: 'completed', loggedAt: date + 'T08:00:00Z', ...o });
const ev = (logs, today, adapt = []) => evaluate(plan, logs, adapt, today, '2026-02-01T00:00:00Z');
const acc = (effects, extra = {}) => ({ id: 'a' + Math.random(), planId: plan.planId, status: 'accepted', decidedAt: '2026-02-03T00:00:00Z', effects, ...extra });
let p = ev([L('2026-01-21', 't-runwalk', { effort: 'hard' })], '2026-01-28');
t('Anstrengend nach Stufenwechsel: Stufe wiederholen (+1)', p.length === 1 && p[0].effects[0].delta === 1 && p[0].status === 'proposed' && p[0].reason.length > 10, JSON.stringify(p));
t('Auf der ersten Stufe gibt es nichts zu wiederholen', ev([L('2026-01-21', 't-runwalk', { effort: 'hard' })], '2026-01-22').length === 0);
p = ev([L('2026-01-28', 't-runwalk', { effort: 'very_hard' }), L('2026-02-04', 't-runwalk', { status: 'aborted' })], '2026-02-05');
t('Zwei Probleme in Folge: Reduzieren', p.length === 1 && p[0].id.startsWith('regress') && p[0].effects[0].delta === 1, JSON.stringify(p));
const missedPlain = L('2026-01-28', 't-runwalk', { status: 'not_done' });
const missedLegacyHealth = L('2026-01-28', 't-runwalk', { status: 'not_done', illness: true, reason: 'illness' });
p = ev([missedLegacyHealth], '2026-02-04');
t('Alte Krankheitsfelder beeinflussen die Trainingssteuerung nicht', JSON.stringify(p) === JSON.stringify(ev([missedPlain], '2026-02-04')));
const delayed = [acc([{ type: 'delay_steps', trackId: 't-runwalk', delta: 1 }])];
const good = ['2026-02-04', '2026-02-11'].map(d => L(d, 't-runwalk', { effort: 'light' }));
p = ev(good, '2026-02-12', delayed);
t('Zwei gute Einheiten bei Verzögerung: Aufholen (-1)', p.length === 1 && p[0].effects[0].delta === -1, JSON.stringify(p));
t('Alte Beschwerdefelder beeinflussen die Trainingssteuerung nicht', JSON.stringify(ev([good[0], { ...good[1], pain: { present: true } }], '2026-02-12', delayed)) === JSON.stringify(ev(good, '2026-02-12', delayed)));
t('Ohne Verzögerung kein Aufholen', ev(good, '2026-02-12').length === 0);
t('Gleicher Vorschlag wird nicht doppelt erzeugt', ev(good, '2026-02-12', [...delayed, { id: p[0].id, planId: plan.planId, status: 'rejected', effects: [] }]).length === 0);
t('Offener Vorschlag je Reihe blockiert weitere', ev(good, '2026-02-12', [...delayed, { id: 'p', planId: plan.planId, status: 'proposed', effects: [{ type: 'delay_steps', trackId: 't-runwalk', delta: 1 }] }]).length === 0);
const tennis = { id: `${plan.planId}|2026-02-10|extra:tennis`, planId: plan.planId, date: '2026-02-10', refKey: 'extra:tennis', workoutId: 'tennis', status: 'completed', effort: 'medium', loggedAt: '2026-02-10T18:00:00Z' };
p = ev([tennis], '2026-02-10');
t('Tennis: Laufeinheit am Folgetag kann entfallen', p.length === 1 && p[0].effects[0].type === 'skip_session' && p[0].effects[0].fromDate === '2026-02-11', JSON.stringify(p));
const sk = delays([acc(p[0].effects)], plan.planId);
t('Bestätigtes Entfallen entfernt die Einheit aus dem Kalender', sessionsOn(plan, '2026-02-11', sk).length === 0 && sessionsOn(plan, '2026-02-11', delays([], plan.planId)).length === 1);
t('Abgelehnte Vorschläge ändern den Kalender nicht', sessionsOn(plan, '2026-02-11', delays([{ ...acc(p[0].effects), status: 'rejected' }], plan.planId)).length === 1);


// --- Kontextbericht (report.js) ---
import { buildPrompt, SECTIONS, transferOverview, STANDARD_PROMPT_VERSION } from '../js/modules/ai/domain/report.js';
const all = Object.fromEntries(SECTIONS.map(s => [s[0], true]));
const dat = { profile: { ageYears: 30, goals: 'Ausdauer' }, plan, logs: [L('2026-02-04', 't-runwalk', { effort: 'light', workoutId: 'w-rw-2', comment: 'gut' })], weights: [{ date: '2026-02-01', weightKg: 91 }], adapt: [], today: '2026-02-12' };
const rp = buildPrompt('review', 'Bitte kompakt antworten', all, { ...dat, habitLines: ['- Ernährung dokumentieren'] });
t('KI 2.6: Bericht trennt Stammdaten, aktuellen Kontext und Gewohnheiten', rp.includes('=== A. STAMMDATEN UND ROUTINE ===') && rp.includes('=== B. AKTUELLER KONTEXT UND FORTSCHRITT') && rp.includes('=== C. GEWOHNHEITEN UND TÄGLICHE AUFGABEN'));
const newRequest = buildPrompt('new', '', all, dat);
t('Direkter Import nach Recherche bei Neuerstellung', newRequest.includes('nach der Recherche direkt den vollständigen Plan') &&
  newRequest.includes('genau ein gültiges JSON-Objekt') && newRequest.includes('FORMAT (verbindlich)') &&
  !newRequest.includes('FORMAT NUR FÜR EINE BEAUFTRAGTE REVISION'));
const linkedApps = [
  { id: 'a-fit', name: 'Training', pillar: 'fitness', integration: 'manual' },
  { id: 'a-nut', name: 'Küche', pillar: 'nutrition', integration: 'link' },
  { id: 'a-health', name: 'Erholung', pillar: 'health', integration: 'connected' },
  { id: 'a-mot', name: 'Musik', pillar: 'motivation', integration: 'manual' },
];
const catalogPrompt = buildPrompt('new', '', all, { ...dat, profile: { usedApps: 'Veraltete Profil-App', facilities: 'Kurzhanteln und Park' }, apps: linkedApps });
t('App-Katalog enthält Kennungen und Zuordnungen aller vier Bereiche',
  ['FITNESS-APPS', 'ERNÄHRUNGS-APPS', 'GESUNDHEITS-APPS', 'MOTIVATIONS-APPS'].every(label => catalogPrompt.includes(label)) &&
  linkedApps.every(app => catalogPrompt.includes(app.id + ' = ' + app.name + ' · hinterlegter Status: ' + app.integration)));
t('Trainingsmittel bleiben verfügbar. Profilfreitext ist keine Quelle für App-IDs.',
  catalogPrompt.includes('Kurzhanteln und Park') && !catalogPrompt.includes('Veraltete Profil-App'));
t('Ein leerer Fitness-App-Profileintrag hindert keinen App-Bericht',
  buildPrompt('new', '', all, { ...dat, profile: {}, apps: linkedApps }).includes('a-mot = Musik'));

t('KI 2.6: Fitness-Apps bleiben verfügbar, wenn Stammdaten abgewählt sind', (() => { const p=buildPrompt('new','',{...all,profile:false},{...dat,apps:[{id:'ntc',name:'Nike Training Club',pillar:'fitness'}]}); return p.includes('ntc = Nike Training Club'); })());
t('KI 2.6: Fitness-App-Abschnitt kann bewusst abgewählt werden', (() => { const p=buildPrompt('new','',{...all,fitnessApps:false},{...dat,apps:[{id:'ntc',name:'Nike Training Club',pillar:'fitness'}]}); return !p.includes('ntc = Nike Training Club'); })());
t('KI 2.6: Drei Planungsebenen und spontane Ersatzaktivitäten', rp.includes('operativen Plan') && rp.includes('vergleichbare Radtour') && rp.includes('Belastung, Dauer und Intensität'));
t('KI 2.6: Phasenwechsel unterscheidet Daten und eigene Beurteilung', rp.includes('Enddatum allein rechtfertigt keine Belastungssteigerung') && rp.includes('Nutzer selbst beurteilt') && rp.includes('Wiederholen, Verlängern oder Reduzieren'));
t('KI 2.6: App-Wahl enthält selbstgeführte Alternative und begrenzt neue Apps', rp.includes('Durchführung ohne App') && rp.includes('ohne verpflichtende externe Suche') && rp.includes('appId=none'));
t('Audioangebote erfordern verifizierten Inhalt, Titel, App und direkten Link',
  rp.includes('exakten Titel, App und verifizierten direkten Link') && rp.includes('Lasse die Empfehlung vollständig weg'));
t('Audioangebote vermeiden Selbstsuche, Platzhalter und doppelte App-Empfehlungen',
  ['Erstellen eigener Playlists', 'zur eigenen Suche', 'Platzhalter', 'bereits geeignete Musik- oder Audioempfehlungen', 'Wiederhole Inhalte nur bei erkennbarem Mehrwert'].every(rule => rp.includes(rule)));
t('Audioangebote verwenden den vorhandenen Planvertrag', rp.includes('companion.text') && rp.includes('lasse companion oder die eigenständige Audioaufgabe vollständig weg'));
t('KI 2.6: Promptversion aktualisiert', STANDARD_PROMPT_VERSION === '2.6');
t('Prüfung ohne Änderungswunsch bleibt auch bei Anpassungsbedarf eine Textempfehlung',
  rp.includes('nur mit einer Textempfehlung ohne JSON') && rp.includes('Die Prüfung allein ist kein Änderungsauftrag') &&
  rp.includes('FORMAT NUR FÜR EINE BEAUFTRAGTE REVISION') && !rp.includes('FORMAT (verbindlich)') &&
  !rp.includes('nach der Recherche direkt') && !rp.includes('Liefere nach der Recherche direkt EIN'));
t('Prüfung priorisiert Fortsetzung vor Wiedereinstieg und erst zuletzt Neuplanung',
  rp.includes('Bevorzuge die Fortsetzung') && rp.includes('gezielt einen Wiedereinstieg') &&
  rp.includes('nur bei erheblichem Änderungsbedarf') && rp.includes('Nur bei notwendiger und ausdrücklich gewünschter Änderung'));
t('Ausdrückliche Anpassung liefert vollständige Revision mit korrekter Nummer und Historie',
  ['easier', 'run', 'strength', 'goal', 'extend', 'custom'].every(kind => {
    const prompt = buildPrompt(kind, 'Test', DEFAULT_ON, { ...dat, plan: { ...plan, revision: 6 } });
    return prompt.includes('FORMAT (verbindlich)') && prompt.includes('revision 7 setzen') &&
      prompt.includes('planId "' + plan.planId + '"') && prompt.includes('startDate "' + plan.startDate + '"') &&
      prompt.includes('changeLog ergänzen') && !prompt.includes('Die Prüfung allein');
  }));
t('Bewertung ist ein reiner Textauftrag ohne Ausgabeformat, Revisions- oder Änderungsauftrag', (() => {
  const prompt = buildPrompt('assess', '', DEFAULT_ON, dat);
  return prompt.includes('nicht als JSON') && !prompt.includes('PLANUNGSREGELN FÜR PLÄNE') &&
    !prompt.includes('FORMAT NUR') && !prompt.includes('revision 2 setzen');
})());
t('Alle 14 fachlichen Abschnitte stehen vor den technischen Vorgaben', (() => {
  const rules = newRequest.split('PLANUNGSREGELN FÜR PLÄNE')[0];
  const numbers = [...rules.matchAll(/^(\d+)\. /gm)].map(match => Number(match[1]));
  return numbers.length === 14 && numbers.every((number, i) => number === i + 1);
})());
t('Gesamtstrategie, Phasen- und Workoutdetails sind bei neuen Plänen fachlich verbindlich',
  ['extensions.personalPlanning fachlich verbindlich', 'goal und strategy', 'je Phase über phaseId',
    'je Workout summary', 'workoutId goal und instructions', 'unabhängig vom App-Angebot'].every(x => newRequest.includes(x)) &&
    !newRequest.includes('Optional extensions.personalPlanning'));
t('Ersatzregeln berücksichtigen abweichende Belastung ohne Nachholpflicht',
  newRequest.includes('kürzerer, längerer oder intensiverer Aktivität') && newRequest.includes('kein zusätzliches Nachholen'));
t('Rechenweg und Unsicherheit für Ernährungsziele, überprüfbare Vorteile, keine erfundenen Erstattungen',
  ['Datenbasis, Rechenweg, Annahmen und Unsicherheit', 'Ohne belastbare Grundlage keine konkreten Werte',
    'Bonusbedingungen anhand aktueller Quellen', 'bestätigte und nur mögliche Vorteile', 'garantierten Erstattungen'].every(x => newRequest.includes(x)));
t('Historie schützt auch die laufende Woche, Verschiebungen und mehrfach verwendete Vorlagen',
  ['einschließlich der laufenden Woche', 'alle protokollierten Tage', 'Impulse, Verschiebungen',
    'keine gemeinsam genutzte Vorlage rückwirkend', 'Fehlende Daten sind kein Beleg für einen Ausfall'].every(x => rp.includes(x)));
t('Abschlussprüfung umfasst fachliche Passung und Importgrenzen',
  ['Konsistenz der drei Ebenen', 'Trainingsintention und Ersatzregeln', 'doppelte Aufgaben',
    'Schema, Werte, Referenzen, Termine und Historie', '1–1000 Zeichen', '500 Einträge je Liste',
    'durationWeeks (Ganzzahl 1–52)', 'Sonntag der letzten Planwoche'].every(x => newRequest.includes(x)));
t('KI 2.6: Leistungsstand und aktuelles Gewicht liegen im Kontext B, nicht bei Stammdaten A', (() => { const p = buildPrompt('new', '', { ...all }, { ...dat, profile: { ageYears: 30, levelAndPbs: '5 km 30 Min', weightKg: 99 }, weights: [{date:'2026-02-10',weightKg:90}] }); const a=p.indexOf('=== A.'), b=p.indexOf('=== B.'); return p.indexOf('5 km 30 Min') > b && p.indexOf('Aktuelles Gewicht (letzter Eintrag): 90 kg') > b && p.indexOf('Alter: 30') > a; })());
t('Prompt: Überarbeitung behält planId und erhöht Revision', rp.includes('planId "beispiel-einstieg"') && rp.includes('revision 2') && rp.includes('startDate "2026-01-05"'));
t('Prompt: Protokoll, Gewicht, Profil und Anmerkung enthalten', rp.includes('Gehen und Joggen 2') && rp.includes('91 kg') && rp.includes('Ausdauer') && rp.includes('Bitte kompakt antworten'));
t('Prompt: abgewählte Abschnitte fehlen', !buildPrompt('review', '', { ...all, logs: false, weight: false }, dat).includes('TRAININGSPROTOKOLL') && !buildPrompt('review', '', { ...all, weight: false }, dat).includes('GEWICHTSVERLAUF'));
t('Prompt: Formatvorgabe und Regeln immer enthalten', buildPrompt('new', '', Object.fromEntries(SECTIONS.map(s => [s[0], false])), dat).includes('schemaVersion') && buildPrompt('new', '', {}, dat).includes('PLANUNGSREGELN'));
t('Prompt: neuer Plan startet am nächsten Montag', buildPrompt('new', '', all, dat).includes('startDate 2026-02-16 (ein Montag)'));
t('Prompt ohne Plan fällt auf „neuer Plan“ zurück', buildPrompt('review', '', all, { ...dat, plan: null }).includes('Erstelle einen neuen, vollständigen'));
t('Aktueller Plan als JSON im Bericht lässt sich wieder einlesen', (() => { const m = rp.match(/### AKTUELLER PLAN \(JSON\)\n(.*)\n/); return m && validatePlan(JSON.parse(m[1])).errors.length === 0; })());


// --- Gewohnheiten (habits.js) und Kontext-Ebenen (Version 1.1) ---
import { defaultHabits, isDue, isDone, scheduleText, adherence, routineText, habitPromptLines } from '../js/modules/settings/domain/habits.js';
import { dailyWeights } from '../js/modules/progress/domain/weights.js';
import { activityMinutes, developmentFacts } from '../js/modules/progress/domain/facts.js';
const [nutri, wgt] = defaultHabits();
const mo = '2026-02-09', di = '2026-02-10', do_ = '2026-02-12';  // Montag, Dienstag, Donnerstag
t('Ernährung ist täglich fällig, auch ohne Plan', isDue(nutri, mo) && isDue(nutri, di));
t('Wiegetage: ohne Auswahl nie fällig', !isDue(wgt, mo) && !isDue(wgt, do_));
const w2 = { ...wgt, schedule: { ...wgt.schedule, weekdays: [1, 4] } };
t('Wiegetage Mo und Do: nur dort fällig', isDue(w2, mo) && isDue(w2, do_) && !isDue(w2, di));
t('Deaktivierte Gewohnheit ist nie fällig', !isDue({ ...nutri, active: false }, mo));
t('Gewicht am Wiegetag erledigt, sobald ein Eintrag existiert (auch früher am Tag)', !isDone(w2, mo, [], []) && isDone(w2, mo, [], [{ date: mo, time: '06:30', weightKg: 90 }]));
t('Freiwillige Aufgabe wird nie fällig', !isDue({ ...nutri, schedule: { type: 'optional' } }, mo));
t('Intervall alle 3 Tage ab Startdatum', isDue({ ...nutri, schedule: { type: 'interval', everyDays: 3, startDate: mo } }, '2026-02-12') && !isDue({ ...nutri, schedule: { type: 'interval', everyDays: 3, startDate: mo } }, di));
t('Ernährung wird per Abhaken erledigt', isDone(nutri, mo, [{ habitId: 'nutrition', date: mo }], []) && !isDone(nutri, di, [{ habitId: 'nutrition', date: mo }], []));
t('Wiegetage lesbar', scheduleText(w2) === 'Mo, Do' && scheduleText(wgt) === 'keine Tage gewählt');
t('Mehrere Einträge am Tag bleiben, Auswertung nimmt den letzten', (() => { const r = [{ date: mo, time: '07:00', weightKg: 91 }, { date: mo, time: '21:00', weightKg: 92 }, { date: di, time: '07:00', weightKg: 90 }]; const d = dailyWeights(r); return r.length === 3 && d.length === 2 && d[0].weightKg === 92; })());
t('Einhaltung der letzten Tage wird gezählt', adherence(nutri, [{ habitId: 'nutrition', date: mo }, { habitId: 'nutrition', date: di }], [], '2026-02-09', '2026-02-12').done === 2);
const hab = [nutri, w2], comp = [{ habitId: 'nutrition', date: mo }];
const appsL = [{ id: 'fddb', name: 'FDDB', pillar: 'nutrition' }, { id: 'nrc', name: 'Nike Run Club', pillar: 'fitness' }], routineObj = { days: { 1: { status: 'no_training', work: '8–16', windows: [] }, 3: { windows: [{ from: '18:00', to: '19:00' }] } }, preferredTimes: 'abends' };
const full = buildPrompt('new', '', all, { ...dat, habitLines: habitPromptLines(hab, comp, [], appsL, '2026-02-12'), apps: appsL, routineText: routineText({ ...routineObj, maxTrainingDurationMin: 30 }), promptExtra: 'Bitte kurze Sätze.' });
t('Prompt: fünf Ebenen in fester Reihenfolge', ['=== 1. STANDARD-REGELN', '=== A. STAMMDATEN UND ROUTINE', '=== B. AKTUELLER KONTEXT', '=== C. GEWOHNHEITEN UND TÄGLICHE AUFGABEN', '=== 5. AUFTRAG'].map(x => full.indexOf(x)).every((v, i, a) => v >= 0 && (i === 0 || v > a[i - 1])));
t('Prompt: Standard-Version, Gewohnheiten getrennt vom Plan, Zusatzregeln', full.includes('Version 2.6') && full.includes('unabhängig vom Trainingsplan') && full.includes('Ernährung dokumentieren') && full.includes('Gewicht erfassen (Gewicht, Mo, Do') && full.includes('Bitte kurze Sätze.'));
t('Prompt: Alltagsroutine und App-Liste enthalten', full.includes('Mo: Training nicht möglich; Arbeit: 8–16') && full.includes('Mi: Trainingsfenster: 18:00–19:00') && full.includes('Bevorzugte Trainingszeiten: abends') && full.includes('Maximal gewünschte Trainingsdauer: 30 Minuten') && full.includes('nrc = Nike Run Club'));
t('Prompt: ohne Routine und ohne Gewohnheiten fehlen diese Ebenen, nichts erfunden', (() => { const p = buildPrompt('new', '', all, dat); return !p.includes('ALLTAGSROUTINE') && !p.includes('=== C.') && !p.includes('Arbeit:'); })());
t('Prompt: Gewohnheiten abwählbar', !buildPrompt('new', '', { ...all, habits: false }, { ...dat, habitLines: habitPromptLines(hab, comp, [], appsL, '2026-02-12') }).includes('=== C.') && !buildPrompt('new', '', { ...all, routine: false }, { ...dat, routineText: 'Bevorzugte Trainingszeiten: x' }).includes('ALLTAGSROUTINE'));
t('Prompt: Fortschrittsbewertung verlangt Text statt JSON', (() => { const p = buildPrompt('assess', '', all, dat); return p.includes('nicht als JSON') && !p.includes('FORMAT (verbindlich)'); })());
t('Prompt: Anpassung nennt changeLog und aktuelle Planwoche', rp.includes('changeLog') && buildPrompt('review', '', all, { ...dat, today: '2026-01-21', planNow: planNowText(plan, '2026-01-21') }).includes('Planwoche 3') && planNowText(plan, '2026-02-23').includes('beendet') && planNowText(plan, '2025-12-29').includes('noch nicht begonnen'));
t('Plan mit changeLog ist gültig, ungültiges changeLog nicht', validatePlan({ ...plan, changeLog: [{ revision: 2, summary: 'x' }] }).errors.length === 0 && validatePlan({ ...plan, changeLog: 'x' }).errors.length === 1);


// --- Startseite (domain/home.js) ---
import { statusCard } from '../js/home/domain/home.js';
const sess = (o = {}) => ({ name: 'Kraft Basis 1', min: 25, optional: false, log: null, ...o });
const S = (o) => statusCard({ state: 'active', startDate: '2026-02-09', sessions: [], pending: 0, gate: null, recent: false, next: null, ...o });
t('Status: ohne Plan', S({ state: 'none' }).kind === 'noplan' && S({ state: 'none' }).action.href === '#/plaene');
t('Status: Plan startet später', S({ state: 'upcoming' }).kind === 'upcoming');
t('Status: Plan abgeschlossen empfiehlt ChatGPT (Iris)', S({ state: 'ended' }).kind === 'ended' && S({ state: 'ended' }).dot === 'iris');
t('Status: heutige Einheit', (() => { const x = S({ sessions: [sess()] }); return x.kind === 'today' && x.title === 'Kraft Basis 1' && x.text.startsWith('25 Min'); })());
t('Status: Pflichteinheit vor optionaler', S({ sessions: [sess({ name: 'Spaziergang', optional: true }), sess()] }).title === 'Kraft Basis 1');
t('Status: Training abgeschlossen', (() => { const x = S({ sessions: [sess({ log: { effort: 'medium' } })] }); return x.kind === 'done' && x.text.includes('mittel'); })());
t('Status: Ruhetag zeigt nächste Einheit', (() => { const x = S({ next: { date: '2026-02-11', name: 'Gehen' } }); return x.kind === 'rest' && x.text.includes('Gehen') && S({}).kind === 'rest'; })());
t('Status: Beschwerden haben Vorrang vor allem', S({ recent: true, pending: 2, sessions: [sess()], gate: 'x' }).kind === 'care');
t('Status: Vorschlag vor Phasenhinweis und Training', S({ pending: 1, gate: 'x', sessions: [sess()] }).kind === 'proposal' && S({ gate: 'x', sessions: [sess()] }).kind === 'gate');
t('Entwicklung: ohne Daten keine Fakten', developmentFacts({ today: '2026-02-12', from7: '2026-02-06' }).length === 0);
t('Entwicklung: nur echte Daten, Gewichtsveränderung mit Vorzeichen', (() => { const f = developmentFacts({ weights: [{ date: '2026-01-05', weightKg: 92 }, { date: '2026-02-09', weightKg: 90.5 }], today: '2026-02-12', from7: '2026-02-06' }); return f.length === 2 && f[0].value.startsWith('90,5 kg') && f[1].value === '−1,5 kg'; })());
t('Entwicklung: Einheiten der letzten 7 Tage, Tennis zählt nicht', (() => { const f = developmentFacts({ logs: [{ status: 'completed', date: '2026-02-10', refKey: 'track:x', plannedDurationMin: 30 }, { status: 'completed', date: '2026-02-10', refKey: 'extra:tennis' }], today: '2026-02-12', from7: '2026-02-06' }); return f.length === 1 && f[0].value === '1 Einheit · 30 Min'; })());


// --- Sicherungsprüfung (backup.js, rein) ---
import { checkBackup, configureBackup } from '../js/core/data/backup.js';
configureBackup({ validatePlan, defaultHabits });
const bk = (o = {}) => ({ kind: 'movehub-backup', schemaVersion: '1.1', exportedAt: '2026-02-01T00:00:00Z', data: { profile: {}, settings: {}, plans: [{ status: 'active', plan }], categories: [], apps: [], sessionLogs: [], weightEntries: [], adaptationLog: [], ...o } });
const thr = f => { try { f(); return null; } catch (e) { return e.message; } };
t('Sicherung: gültige Datei wird akzeptiert (1.0 und 1.1)', thr(() => checkBackup(bk())) === null && thr(() => checkBackup({ ...bk(), schemaVersion: '1.0' })) === null);
t('Sicherung: Plan mit Fehlern lehnt die ganze Wiederherstellung ab', (thr(() => checkBackup(bk({ plans: [{ status: 'active', plan: { ...plan, goals: undefined } }] }))) || '').includes('fehlerhaft'));
t('Sicherung: fremde Datei, höhere Hauptversion, fehlende Listen', thr(() => checkBackup({ kind: 'x' })) !== null && thr(() => checkBackup({ ...bk(), schemaVersion: '2.0' })) !== null && thr(() => checkBackup(bk({ apps: undefined }))) !== null);


// --- Sicherheitsmaßnahmen (S1/S2) ---
t('Aktivitätsminuten: Zusatz mit Ist-Dauer und Ersatz ohne Schätzung',
  activityMinutes({ status: 'completed', actualDurationMin: 25, refKey: 'extra:activity:one' }) === 25 &&
  activityMinutes({ status: 'completed', replacementActivity: 'Radfahren', plannedDurationMin: 40 }) === 0 &&
  activityMinutes({ status: 'completed', plannedDurationMin: 40 }) === 40);
t('Sicherung: Ergänzter Ersatz bleibt optional und wird als geplanter Eintrag geprüft', (() => {
  const log = { status: 'completed', refKey: 'track:example', replacementActivity: 'Radfahren' };
  return !thr(() => checkBackup(bk({ sessionLogs: [log] }))) &&
    !!thr(() => checkBackup(bk({ sessionLogs: [{ ...log, refKey: 'extra:activity:one' }] }))) &&
    !!thr(() => checkBackup(bk({ sessionLogs: [{ ...log, replacementActivity: ' ' }] })));
})());
import { safeIcon } from '../js/core/format.js';
const wv = o => validatePlan(o).warnings.join(' | ');
const big = JSON.parse(JSON.stringify(plan)); big.workouts[0].durationMin = 120; big.workouts[0].blocks = [{ kind: 'walk', durationSec: 7200 }];
t('Plausibilität: sehr lange Einheit wird gewarnt, Plan bleibt gültig', validatePlan(big).errors.length === 0 && wv(big).includes('über 90'));
const run2 = JSON.parse(JSON.stringify(plan)); run2.schedule[1].days.push({ weekday: 4, ref: { kind: 'track', id: 't-runwalk' } });
t('Plausibilität: Lauf an aufeinanderfolgenden Tagen wird gewarnt', wv(run2).includes('aufeinanderfolgenden'));
const many = JSON.parse(JSON.stringify(plan)); [2, 4, 5].forEach(w => many.schedule[0].days.push({ weekday: w, ref: { kind: 'workout', id: 'w-walk-30' } }));
t('Plausibilität: mehr als 5 Einheiten pro Woche wird gewarnt', wv(many).includes('mehr als 5'));
const jump = JSON.parse(JSON.stringify(plan)); jump.progressionRules.tracks[2].steps[1].plannedWeek = jump.progressionRules.tracks[2].steps[0].plannedWeek;
t('Plausibilität: mehrere Stufen in einer Woche wird gewarnt', wv(jump).includes('derselben Woche'));
t('Plausibilität: der Beispielplan hat keine Warnungen', wv(plan) === '', wv(plan));
t('Bericht: Körperdaten des Plans werden nicht an ChatGPT übergeben', !rp.includes('"ageYears"') && !rp.includes('"heightCm"') && rp.includes('"profile":{}'));
t('Bericht: Hinweis auf leeres Profil im Format', rp.includes('profile: immer ein leeres Objekt'));
t('KI-Bericht bietet keine Krankheits- oder Beschwerdeabschnitte an', !SECTIONS.some(([k]) => ['profileHealth', 'logsPain'].includes(k)));
t('Icons: nur Bildformate ohne SVG', safeIcon('data:image/png;base64,iVBORw0KGgo=') && !safeIcon('data:image/svg+xml;base64,PHN2Zz4=') && !safeIcon('javascript:alert(1)') && !safeIcon('data:image/png;base64,AA" onerror="x'));
t('Plan: durationMin muss eine Zahl sein (kein Text in der Anzeige)', validatePlan({ ...plan, workouts: [{ ...plan.workouts[0], durationMin: '30<b>' }, ...plan.workouts.slice(1)] }).errors.some(e => e.includes('durationMin')));

// --- Apps-Säulenmodell (A1) ---
import { PILLARS, normalizeApp, needsAppMigration, groupAppsByPillar, integrationLabel } from '../js/modules/apps/domain/pillars.js';
const migApps = [
  { id: 'nrc', categoryId: 'training', name: 'Nike Run Club', order: 0, launchUrl: null, fallbackUrl: 'https://play.google.com/store/apps/details?id=com.nike.plusgps' },
  { id: 'fddb', categoryId: 'ernaehrung', name: 'FDDB', order: 1, launchUrl: null, fallbackUrl: null },
  { id: 'health-connect', categoryId: 'gesundheit', name: 'Health Connect', order: 2, launchUrl: null, fallbackUrl: null },
  { id: 'chatgpt', categoryId: 'ki', name: 'ChatGPT', order: 3, launchUrl: 'https://chatgpt.com', fallbackUrl: null },
  { id: 'spotify', categoryId: 'audio', name: 'Spotify', order: 4, launchUrl: 'https://open.spotify.com', fallbackUrl: null },
];
t('Apps A1: Migration ordnet Säulen korrekt und lässt Health Connect/ChatGPT unzugeordnet', (() => {
  const g = groupAppsByPillar(migApps);
  return g.pillars.find(x => x.id === 'fitness').apps.length === 1 && g.pillars.find(x => x.id === 'nutrition').apps.length === 1 && g.pillars.find(x => x.id === 'motivation').apps.length === 1 && g.unassigned.length === 2;
})());
t('Apps A1: Migration ist idempotent und behält Integration „link“', (() => {
  const m1 = normalizeApp(migApps[0]), m2 = normalizeApp(m1);
  return needsAppMigration(migApps[0]) && !needsAppMigration(m1) && m1.pillar === m2.pillar && m1.integration === 'link' && PILLARS.length === 4;
})());
t('Apps A2: Integrationsstatus ist wahrheitsgemäß', integrationLabel(normalizeApp(migApps[0]), true) === 'Nur verlinkt' && integrationLabel(normalizeApp(migApps[1]), false) === 'Kein Link');

// --- KI-Kontext (K1–K4, D2) ---
import { DEFAULT_ON, FUTURE_SOURCES, summarizeLogs, summarizeWeights } from '../js/modules/ai/domain/report.js';
t('K1: Einzelprotokoll ist standardmäßig aus', DEFAULT_ON.logs === true && DEFAULT_ON.logsRaw === false);
t('K1: Trainingszusammenfassung ignoriert alte Krankheits- und Beschwerdefelder', (() => {
  const s = summarizeLogs([L('2026-02-04', 't-runwalk', { effort: 'light', actualDurationMin: 30, pain: { present: true, location: 'Knie' } }), L('2026-02-06', 't-runwalk', { status: 'not_done', reason: 'illness', illness: true }), tennis], [{ name: 'Joggen', step: 1, total: 4, delay: 1 }], '2026-02-12');
  return s.includes('Erfüllungsquote') && s.includes('30 Min') && s.includes('leicht: 1') && s.includes('Stufe 2/4') && s.includes('Tennis') && !s.includes('Knie') && !s.includes('Krankheit');
})());
t('K1: Ohne logsRaw erscheint kein Einzelprotokoll im Bericht', (() => {
  const p = buildPrompt('review', '', { ...DEFAULT_ON }, { ...dat, logs: [L('2026-02-04', 't-runwalk', { effort: 'light', workoutId: 'w-rw-2', comment: 'Geheimnotiz' })] });
  return p.includes('TRAININGSZUSAMMENFASSUNG') && !p.includes('Geheimnotiz') && !p.includes('TRAININGSPROTOKOLL');
})());
t('K2/D2: Trainingsniveau bleibt übertragbar, Gesundheitsnotizen werden immer ignoriert', (() => {
  const pWith = buildPrompt('new', '', { ...DEFAULT_ON }, { ...dat, profile: { levelAndPbs: '5 km 30 Min', experience: '2 Jahre', otherSports: 'Radfahren', healthNotes: 'Knie links', notes: 'Asthma' } });
  return pWith.includes('5 km 30 Min') && pWith.includes('Radfahren') && !pWith.includes('Knie links') && !pWith.includes('Asthma');
})());
t('KI-Bericht bereinigt auch alte Gesundheitsfelder aus Plan, Protokoll und Anpassungen', (() => {
  const legacy = {
    ...plan,
    profile: { healthNotes: 'PROFILE_HEALTH_MARKER' },
    safety: { medicalNote: 'PLAN_MEDICAL_MARKER', stopSigns: ['STOP_SIGN_MARKER'] },
    phases: plan.phases.map(p => ({ ...p, gate: { type: 'medical_clearance', message: 'GATE_HEALTH_MARKER' } })),
    workouts: plan.workouts.map(w => ({ ...w, safetyNote: 'WORKOUT_HEALTH_MARKER' })),
    progressionRules: { ...plan.progressionRules, rules: plan.progressionRules.rules.map(r => ({ ...r, hold: { onPain: true, onIllness: true } })) },
    adaptationRules: [{ id: 'legacy-health', trigger: { event: 'illness_reported' }, action: { type: 'hold_progression' }, requiresConfirmation: true, message: 'ADAPT_RULE_MARKER' }],
  };
  const p = buildPrompt('review', '', { ...DEFAULT_ON }, {
    ...dat, plan: legacy, profile: { healthNotes: 'PROFILE_NOTE_MARKER', notes: 'PROFILE_FREE_NOTE_MARKER' },
    logs: [L('2026-02-04', 't-runwalk', { pain: { present: true, location: 'LOG_HEALTH_MARKER' }, illness: true })],
    adapt: [{ status: 'accepted', reason: 'ADAPT_LOG_MARKER wegen Krankheit' }],
  });
  return !['PROFILE_HEALTH_MARKER','PLAN_MEDICAL_MARKER','STOP_SIGN_MARKER','GATE_HEALTH_MARKER','WORKOUT_HEALTH_MARKER','ADAPT_RULE_MARKER','PROFILE_NOTE_MARKER','PROFILE_FREE_NOTE_MARKER','LOG_HEALTH_MARKER','ADAPT_LOG_MARKER','medical_clearance'].some(x => p.includes(x));
})());
t('K3/K4: Übersicht „Das wird übertragen“ und Konvention künftiger Datenquellen', (() => {
  const ov = transferOverview(DEFAULT_ON, dat);
  return ov.some(x => x.key === 'logsRaw' && !x.included) && ov.some(x => x.key === 'logs' && x.included) && FUTURE_SOURCES.every(s => s.defaultOn === false && s.requiresConsent === true) && summarizeWeights([{ date: '2026-01-10', weightKg: 92 }, { date: '2026-02-10', weightKg: 90 }], '2026-02-12').includes('−'.replace('−', '-') + '2 kg');
})());

// --- Verschiebungen & Terminvorschläge (F2) ---
import { suggestDays } from '../js/modules/plans/domain/calendar.js';
t('F2: Verschobene Einheit erscheint am Zieltag statt am Ursprungstag', (() => {
  const mv = delays([{ planId: plan.planId, status: 'accepted', effects: [{ type: 'move_session', fromDate: '2026-01-05', toDate: '2026-01-06', refKey: 'track:t-strength', optional: false }] }], plan.planId);
  return sessionsOn(plan, '2026-01-05', mv).length === 0 && sessionsOn(plan, '2026-01-06', mv).some(s => s.refKey === 'track:t-strength' && s.workout.id === 'w-str-1' && s.movedFrom === '2026-01-05');
})());
t('F2: Mehrfaches Verschieben zeigt eine Einheit nur am letzten Zieltag', (() => {
  const mv = delays([
    { planId: plan.planId, status: 'accepted', effects: [{ type: 'move_session', fromDate: '2026-01-05', toDate: '2026-01-06', refKey: 'track:t-strength', optional: false }] },
    { planId: plan.planId, status: 'accepted', effects: [{ type: 'move_session', fromDate: '2026-01-06', toDate: '2026-01-08', refKey: 'track:t-strength', optional: false }] },
  ], plan.planId);
  return sessionsOn(plan, '2026-01-05', mv).length === 0 && sessionsOn(plan, '2026-01-06', mv).length === 0 && sessionsOn(plan, '2026-01-08', mv).filter(s => s.refKey === 'track:t-strength').length === 1;
})());
t('F2: Terminvorschläge bevorzugen freie Zeitfenster vor Ruhetagen', (() => {
  const s = suggestDays({ days: { 2: { status: 'no_training' }, 3: { status: 'normal', windows: [{ from: '18:00', to: '19:00' }] }, 4: { status: 'rest' } } }, '2026-01-06', 3);
  return s[0].date === '2026-01-07' && s.at(-1).date === '2026-01-06';
})());

// --- Fortschritt: Zielentwicklung & Erkenntnisse (F4) ---
t('KI-Bericht unterscheidet Zusatzaktivität und Ersatz ohne Sportnamen in der Zusammenfassung', (() => {
  const report = summarizeLogs([
    { date: '2026-02-11', status: 'completed', refKey: 'track:example', replacementActivity: 'Radfahren', plannedDurationMin: 40 },
    { date: '2026-02-11', status: 'completed', refKey: 'extra:activity:one', name: 'Schwimmen', actualDurationMin: 25 }
  ], [], '2026-02-12');
  return report.includes('Geplante Einheiten: 1') && report.includes('ersetzt: 1') &&
    report.includes('1 Aktivitäten, 25 dokumentierte Minuten') && !report.includes('Radfahren') && !report.includes('Schwimmen') && !report.includes('40 Min');
})());
import { goalProgress, insights } from '../js/modules/progress/domain/facts.js';
t('F4: Zielentwicklung und Erkenntnisse nutzen nur echte Daten', (() => {
  const gp = goalProgress(plan, [], '2026-01-07');
  const ins = insights({ logs: [L('2026-02-04', 't-runwalk', { actualDurationMin: 25 }), L('2026-02-06', 't-runwalk', { actualDurationMin: 30 })], weights: [{ date: '2026-02-01', weightKg: 92 }, { date: '2026-02-10', weightKg: 91 }], today: '2026-02-12' });
  return gp.length === plan.goals.length && ins.some(x => x.pillar === 'Fitness') && ins.some(x => x.pillar === 'Ernährung / Gewicht') && insights({ logs: [], weights: [], today: '2026-02-12' }).length === 0;
})());

const audioHost = 'https://audio.example.org';
const episode = audioHost + '/episode/folge-1?part=2&lang=de';
t('Konkreter Inhaltslink zum App-Start-Host', motivationLink('Folge 1 · Testaudio ' + episode, audioHost + '/') === episode);
t('Andere App, kein Startlink oder Fremdhost bleiben Text', !motivationLink(episode) &&
  !motivationLink(episode, 'https://andere.example.org') && !motivationLink(episode, 'http://audio.example.org') &&
  !motivationLink('https://audio.example.org.invalid/episode/1', audioHost));
t('Startseite, Suche und mehrdeutige Angebote bleiben Text', [audioHost, audioHost + '/search/laufen',
  audioHost + '/playlist', episode + ' ' + episode, 'Siehe Podcast'].every(value => !motivationLink(value, audioHost)) &&
  !motivationLink(episode, audioHost + '/episode/folge-1/'));
t('Keine unsicheren Inhaltslinks', ['javascript:alert(1)', 'http://audio.example.org/episode/1',
  audioHost + '@fremd.example.org/episode/1', audioHost + ':8888/episode/1', audioHost + '/episode/../1',
  audioHost + '/episode/%2e%2e', audioHost + '/redirect/1', audioHost + '/episode/1?next=https%3A%2F%2Fexample.org',
  audioHost + '/episode/1"><img', audioHost + '\\@example.org/episode/1'].every(value => !motivationLink(value, audioHost)));

const personal = structuredClone(plan);
personal.extensions = { personalPlanning: {
  strategy: 'Belastung langsam steigern', phases: [{ phaseId: plan.phases[0].id, goal: 'Routine aufbauen' }],
  workouts: [{ workoutId: plan.workouts[0].id, companion: { text: 'Ruhige Musik' } }],
  tasks: [{ id: 'podcast', date: plan.startDate, area: 'motivation', title: 'Podcast anhören' }],
} };
t('Erweiterter Plan mit optionalen Angaben ist gültig', !validatePlan(personal).errors.length);
const invalidPersonal = structuredClone(personal);
invalidPersonal.extensions.personalPlanning.phases[0].phaseId = 'unbekannt';
invalidPersonal.extensions.personalPlanning.tasks[0].date = '2026-02-31';
t('Ungültige Referenz und ungültiges Kalenderdatum werden abgewiesen', validatePlan(invalidPersonal).errors.length >= 2);
const revision = { ...structuredClone(plan), revision: 2, description: 'Neue Zusammenfassung' };
t('Revision mit derselben Tageshistorie bleibt zulässig', preservesPlanHistory(plan, revision, [], [], addDays(plan.startDate, 7)));
t('Rückwirkend ergänzte Aufgabe wird erkannt', !preservesPlanHistory(plan, personal, [], [], addDays(plan.startDate, 7)));
revision.startDate = addDays(plan.startDate, 1);
t('Revision mit verschobenem Start wird abgewiesen', !preservesPlanHistory(plan, revision, [], [], addDays(plan.startDate, 7)));

const outsidePlan = structuredClone(personal);
outsidePlan.extensions.personalPlanning.tasks[0].date = addDays(plan.startDate, -1);
outsidePlan.extensions.personalPlanning.impulses = [{ date: addDays(plan.startDate, 500), text: 'Zu spät' }];
t('Persönliche Aufgaben und Impulse müssen im Planzeitraum liegen',
  validatePlan(outsidePlan).errors.filter(error => error.includes('außerhalb des Plans')).length === 2);

// Wiederverwendung und Historie, einschließlich der laufenden Woche.
const dated = structuredClone(personal);
const pp = dated.extensions.personalPlanning;
pp.impulses = [{ date: '2026-01-08', text: 'Ein kurzer Impuls' }];
pp.workouts = [{ workoutId: 'w-str-1', goal: 'Stabilität', instructions: 'Ruhig', offer: 'Kurs', companion: { text: 'Begleitung' } }];
const shifted = copyForStart(dated, '2026-03-27');
t('Kopie verschiebt Termine über Zeitumstellung hinweg, Quelle bleibt unverändert',
  shifted.extensions.personalPlanning.tasks[0].date === '2026-03-27' &&
  shifted.extensions.personalPlanning.impulses[0].date === '2026-03-30' &&
  dated.startDate === '2026-01-05' && pp.tasks[0].date === dated.startDate && pp.impulses[0].date === '2026-01-08');
t('Verschobene Vorlage und Altplan bleiben sicherungsfähig', ['1.0', '1.1'].every(schemaVersion =>
  !thr(() => checkBackup({ ...bk({ plans: [{ plan: shifted }, { plan: copyForStart(plan, '2026-05-04') }] }), schemaVersion }))));
const lastSunday = structuredClone(dated);
lastSunday.extensions.personalPlanning.impulses[0].date = '2026-02-15';
t('Letzter Sonntag passt nach verkürzter Startwoche erst mit dem nächsten Montag',
  validatePlan(copyForStart(lastSunday, '2026-03-27')).errors.length === 1 &&
  !validatePlan(copyForStart(lastSunday, '2026-03-30')).errors.length);
const revisedNotes = changes => {
  const updated = structuredClone(dated);
  Object.assign(updated.extensions.personalPlanning.workouts[0], changes);
  return updated;
};
t('Vergangene Einheit der aktuellen Woche schützt alle persönlichen Hinweise',
  ['goal', 'instructions', 'offer', 'companion'].every(key => {
    const updated = revisedNotes({ [key]: key === 'companion' ? { text: 'Anders' } : 'Anders' });
    return !validatePlan(updated).errors.length && !preservesPlanHistory(dated, updated, [], [], '2026-01-06');
  }));
const otherGoal = revisedNotes({ goal: 'Anderes Ziel' });
t('Protokollierte Stufe bleibt auch bei abweichender Kalenderstufe geschützt',
  !preservesPlanHistory(dated, otherGoal, [L('2026-01-07', 't-strength', { workoutId: 'w-str-1' })], [], '2026-01-05'));
t('Ausstehende Einheit änderbar, nach Rückmeldung am selben Tag geschützt',
  preservesPlanHistory(dated, otherGoal, [], [], dated.startDate) &&
  !preservesPlanHistory(dated, otherGoal, [L(dated.startDate, 't-strength')], [], dated.startDate));
const moved = [acc([{ type: 'move_session', fromDate: '2026-01-05', toDate: '2026-01-08', refKey: 'track:t-strength' }])];
t('Verschiebung bleibt bei unveränderter Revision erhalten, Entfernen der Reihe gesperrt',
  preservesPlanHistory(dated, structuredClone(dated), [], moved, '2026-01-07') &&
  !preservesPlanHistory(dated, { ...dated, progressionRules: { tracks: [] } }, [], moved, '2026-01-07'));

// Bericht und Übertragungsübersicht müssen dieselbe bewusste Auswahl abbilden.
const testPlan = structuredClone(dated);
testPlan.internal = 'MARKER_ROOT';
testPlan.workouts[0].blocks[0].private = 'MARKER_BLOCK';
testPlan.workouts[0].app = { appId: 'demo-app', note: 'MARKER_APP' };
testPlan.changeLog = [{ revision: 1, summary: 'MARKER_CHANGE' }];
testPlan.extensions.extra = { text: 'MARKER_EXTENSION' };
const reviewData = { ...dat, kind: 'review', plan: testPlan, logs: [L('2026-02-13', 't-runwalk', { workoutId: 'MARKER_FUTURE' })],
  taskLogs: [{ date: dated.startDate, refKey: 'task:podcast', status: 'completed' }, { date: '2026-02-13', status: 'completed' }],
  habitLines: ['- Bewegung (täglich, App: MARKER_APP) – letzte 28 Tage: 1 von 28 erledigt'] };
const noPlan = { ...all, plan: false };
t('Ohne Planfreigabe keine Überprüfung, keine Anpassung und keine angebliche Übertragung',
  !buildPrompt('review', '', noPlan, reviewData) && !buildPrompt('extend', '', noPlan, reviewData) &&
  transferOverview(noPlan, reviewData).every(item => !item.included));
const redacted = buildPrompt('review', '', { ...DEFAULT_ON, fitnessApps: false, adapt: false }, reviewData);
t('Keine unbekannten Felder, abgewählten App-Verweise oder Änderungsnotizen im KI-Kontext',
  !redacted.includes('MARKER_') && redacted.includes('Stabilität') && redacted.includes('1 von 28') &&
  testPlan.internal === 'MARKER_ROOT' && testPlan.workouts[0].app.appId === 'demo-app');
const withDetails = buildPrompt('review', '', all, reviewData);
const counts = transferOverview(DEFAULT_ON, reviewData);
t('Rückblick und Übersicht ignorieren zukünftige Protokolle und zählen persönliche Aufgaben getrennt',
  !withDetails.includes('MARKER_FUTURE') && withDetails.includes('Keine Einheiten in den letzten 8 Wochen') &&
  counts.find(row => row.key === 'logs').summary.includes('0 Einheit(en)') &&
  counts.find(row => row.key === 'logs').summary.includes('1 erledigte Planungsaufgabe') &&
  !counts.find(row => row.key === 'logsRaw').included);
t('Aufgabenabschluss nur als Anzahl, Datum und Titel der Erledigung nur mit Detailfreigabe',
  redacted.includes('ERLEDIGTE PLANUNGSAUFGABEN (letzte 8 Wochen)\nAnzahl: 1') &&
  !redacted.includes('2026-01-05 · Podcast anhören') && withDetails.includes('2026-01-05 · Podcast anhören') &&
  !buildPrompt('review', '', { ...all, logs: false }, reviewData).includes('ERLEDIGTE PLANUNGSAUFGABEN'));
t('Neuer Plan ohne vorherigen Plankontext verrät keine Trainings- oder Reihennamen',
  !buildPrompt('new', '', noPlan, { ...dat, trackStates: [{ name: 'MARKER_TRACK', step: 0, total: 1 }] })
    .match(/Gehen und Joggen 2|MARKER_TRACK|beispiel-einstieg|w-rw-2/));

t('KI 2.6: Bereichsübergreifender Plan bleibt nach Bericht und Verlängerung importierbar', (() => {
  const fullPlan = structuredClone(dated), planning = fullPlan.extensions.personalPlanning;
  planning.goal = 'Regelmäßig aktiv bleiben';
  planning.phases = fullPlan.phases.map(phase => ({
    phaseId: phase.id, goal: phase.name, strategies: { nutrition: 'Ernährung weiter dokumentieren' },
    criteria: ['Eigene Belastung vor dem Wechsel prüfen'],
  }));
  planning.workouts = fullPlan.workouts.map(w => ({
    workoutId: w.id, goal: 'Ausdauer und Kraft aufbauen', instructions: w.summary || w.name,
  }));
  planning.milestones = [{ title: 'Einstieg', criterion: 'Erste Einheit dokumentiert' }];
  const review = buildPrompt('review', '', DEFAULT_ON, { ...dat, plan: fullPlan });
  const raw = review.match(/### AKTUELLER PLAN \(JSON\)\n(.*)\n/);
  if (!raw) return false;
  const previous = JSON.parse(raw[1]), next = structuredClone(previous);
  next.revision++;
  next.phases.at(-1).durationWeeks++;
  next.changeLog = [{ revision: next.revision, date: dat.today, summary: 'Weitere Woche zur Festigung' }];
  return !validatePlan(previous).errors.length && !validatePlan(next).errors.length &&
    next.extensions.personalPlanning.phases[0].strategies.nutrition === 'Ernährung weiter dokumentieren' &&
    next.extensions.personalPlanning.workouts.length === next.workouts.length &&
    next.extensions.personalPlanning.milestones[0].title === 'Einstieg' &&
    preservesPlanHistory(previous, next, dat.logs, [], dat.today);
})());
t('KI 2.6: Keine erfundenen Katalogeinträge bei leerem App-Bestand', (() => {
  const prompt = buildPrompt('new', '', DEFAULT_ON, { ...dat, plan: null, apps: [] });
  return prompt.includes('Keine Apps im Katalog hinterlegt') && prompt.includes('appId=none') &&
    prompt.includes('Ohne verifiziertes Angebot lasse companion') && !prompt.includes('z. B. nrc, ntc');
})());

const dueRoutines = [{ habit: { id: 'nutrition', name: 'Essensprotokoll' }, done: true },
  { habit: { id: 'weight', kind: 'weight', name: 'Gewicht erfassen' }, done: false }];
t('Erledigte Ernährungsroutine und fälliger Wiegetag werden erkannt',
  matchingRoutine({ title: '  ERNÄHRUNG dokumentieren ', area: 'nutrition' }, dueRoutines)?.id === 'nutrition' &&
  matchingRoutine({ title: 'Wiegen', area: 'health' }, dueRoutines)?.id === 'weight');
t('Ähnliche Aufgaben und Tage ohne passende Routine bleiben erlaubt',
  !matchingRoutine({ title: 'Gewichtstrend besprechen', area: 'health' }, dueRoutines) &&
  !matchingRoutine({ title: 'Ernährung dokumentieren', area: 'nutrition' }, []));
console.log(fails ? `\n${fails} Test(s) fehlgeschlagen` : '\nAlle Tests bestanden'); process.exit(fails ? 1 : 0);
