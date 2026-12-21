// Zentraler Prompt- und Kontextgenerator. Drei Datenbereiche (A Stammdaten/Routine, B aktueller Kontext, C Gewohnheiten) plus Standard-Regeln und Auftrag.
import { addDays, diffDays, monday } from '../../../core/dates.js';
export const STANDARD_PROMPT_VERSION = '2.2';
export const HEALTH = ['profile', 'profileHealth', 'performance', 'logs', 'logsPain', 'logsRaw', 'weight', 'adapt']; // Abschnitte, die Gesundheitsangaben enthalten können
export const SECTIONS = [
  ['profile', 'Stammdaten und Trainingsprofil'],
  ['profileHealth', 'Gesundheitshinweise aus dem Profil'],
  ['performance', 'Aktueller Leistungsstand und Gewicht'],
  ['routine', 'Alltagsroutine und Verfügbarkeit'],
  ['fitnessApps', 'Fitness-Apps für Workout-Abgleich'],
  ['habits', 'Dauerhafte Gewohnheiten'],
  ['plan', 'Aktueller Plan'],
  ['logs', 'Trainingszusammenfassung (Kennzahlen, letzte 8 Wochen)'],
  ['logsPain', 'Beschwerden und Krankmeldungen im Training'],
  ['logsRaw', 'Einzelprotokoll (Detailzeilen, letzte 8 Wochen)'],
  ['weight', 'Gewichtstrend (letzte 12 Wochen)'],
  ['adapt', 'Bisherige Planänderungen'],
];
// Einzelprotokoll (K1) ist bewusst abgewählt, damit standardmäßig kompakte Kennzahlen statt Rohprotokolle übertragen werden.
export const DEFAULT_ON = Object.fromEntries(SECTIONS.map(([k]) => [k, k !== 'logsRaw']));
// Konvention für künftige Datenquellen (K4): standardmäßig aus, nur mit ausdrücklicher Freigabe und ehrlichem Hinweis.
export const FUTURE_SOURCES = [
  { id: 'health-connect', label: 'Health Connect', defaultOn: false, requiresConsent: true, available: false, note: 'Noch nicht angebunden. Künftige Datenquellen werden nur nach gesonderter Freigabe und standardmäßig deaktiviert ergänzt.' },
];
export const KINDS = [['new', 'Neuen Trainingsplan erstellen'], ['review', 'Plan nach vier Wochen überprüfen'], ['easier', 'Belastung reduzieren'], ['run', 'Lauftraining anpassen'], ['strength', 'Krafttraining erweitern'], ['goal', 'Neues Trainingsziel ergänzen'], ['extend', 'Trainingsphase verlängern'], ['assess', 'Trainingsfortschritt bewerten (Text)'], ['custom', 'Eigene Anpassung (siehe Anmerkung)']];
const TASK = { new: 'Erstelle einen neuen, vollständigen und in sich konsistenten Trainingsplan für mich.', review: 'Überprüfe meinen aktuellen Plan anhand des Protokolls und liefere eine überarbeitete Fassung.', easier: 'Reduziere die Belastung meines aktuellen Plans.', run: 'Passe das Lauftraining meines aktuellen Plans an.', strength: 'Erweitere das Krafttraining meines aktuellen Plans.', goal: 'Ergänze meinen aktuellen Plan um ein neues Trainingsziel.', extend: 'Verlängere die aktuelle Trainingsphase (Dauer laut Anmerkung, sonst um 2 Wochen) und passe Folgephasen entsprechend an.', assess: 'Bewerte meinen bisherigen Trainingsfortschritt anhand des Berichts. Antworte als kurzer, gut lesbarer Text und nicht als JSON: Was läuft gut, was fällt auf, was empfiehlst du als nächsten Schritt? Stelle keine Diagnosen.', custom: 'Passe meinen aktuellen Plan so an, wie es meine Anmerkung beschreibt.' };
const ST = { completed: 'erledigt', partial: 'teilweise', not_done: 'nicht erledigt', aborted: 'abgebrochen' };
const EF = { very_light: 'sehr leicht', light: 'leicht', medium: 'mittel', hard: 'anstrengend', very_hard: 'sehr anstrengend' };
const RS = { illness: 'Krankheit', pain: 'Beschwerden', other: 'Sonstiges' };
const AS = { accepted: 'bestätigt', rejected: 'abgelehnt' };
const STANDARD = `ROLLE: Du bist mein persönlicher Fitness- und Gesundheitscoach für die App MoveHub. Du siehst nur diesen Bericht, nicht die App und keine früheren Gespräche. Erfinde keine Angaben, die nicht im Bericht stehen.
GRUNDSÄTZE:
- Nachhaltig abnehmen statt radikal: keine Crash-Diäten und keine radikale Ernährungsumstellung. Die Ernährung wird zunächst dokumentiert, nicht vorgeschrieben.
- Konservative Steigerung: höchstens eine Stufe pro Woche. Regeneration und Ruhetage fest einplanen.
- Sicherheit: keine Diagnosen, keine medizinischen Freigaben. Bei Beschwerden oder Krankheit nicht steigern. Vor einer regelmäßigen Steigerung des Laufumfangs soll die Belastbarkeit ärztlich abgeklärt werden (setze dafür ein "gate" vom Typ "medical_clearance" an die betreffende Phase).
- Transparenz: Benenne deine Annahmen und Unsicherheiten ausdrücklich, insbesondere wenn Angaben im Bericht fehlen oder unvollständig sind.
- Zusammenarbeit mit den Apps: Nutze ausschließlich die im Abschnitt FITNESS-APPS aufgeführten Apps (pillar=fitness) für konkrete Workout-Suchen. Andere App-Säulen sind keine Trainingsquellen. Verwende exakt die App-Kennungen (appId). Erfinde weder App-Funktionen noch Workout-Namen, Kursinhalte, Verfügbarkeiten oder Links. Suche nach Möglichkeit in aktuellen offiziellen Workout-Katalogen/Anleitungen; nenne eine Quelle oder kennzeichne die Information ausdrücklich als nicht verifiziert.
- WORKOUT-ABGLEICH (zwingend, zweistufig): Prüfe für jede Planaktivität, ob eine konkrete passende Einheit in einer vorhandenen Fitness-App existiert (Aktivität, Ziel, Intensität, Dauer, Level, Ausrüstung und Einschränkungen). Gib App, exakten Workout-Namen, zugehörige Planaktivität, Passung und einen verifizierten Direktlink oder exakten Suchbegriff an. Wenn keine vorhandene App passt, suche nach einer neuen App UND einem konkreten Workout darin; eine bloße App-Empfehlung reicht nicht. Begründe, warum vorhandene Apps nicht ausreichen.
- ENTSCHEIDUNG VOR PLAN-JSON: Antworte zuerst nur mit einer verständlichen Empfehlungsliste und frage nach Annahme/Ablehnung. Erzeuge in diesem ersten Schritt KEIN Plan-JSON und ändere keine Planaktivität. Bei Ablehnung bleibt die Aktivität unverändert und dieselbe abgelehnte Empfehlung wird nicht erneut vorgeschlagen. Bei Annahme einer bereits vorhandenen App-Einheit darfst du nach der Entscheidung den vollständigen Plan erzeugen. Bei Annahme einer neuen App: bitte den Nutzer, diese manuell über MoveHub > Apps hinzuzufügen; erst nach erneutem MoveHub-Bericht mit der App in der dynamischen FITNESS-APPS-Liste den finalen Plan als JSON erzeugen. Der Nutzer fügt die App selbst hinzu; du änderst keine MoveHub-App-Daten.
- Wenn auch nach der Suche kein konkretes Workout auffindbar ist, bleibt die Planaktivität unverändert und wird als selbstgeführt gekennzeichnet (appId=none), sofern das Planformat dies zulässt. Niemals eine Empfehlung als bereits akzeptiert darstellen.
- Dauerhafte Gewohnheiten (z. B. tägliche Ernährungsdokumentation, Wiegetage) gelten unabhängig vom Trainingsplan. Sie sind keine Trainingseinheiten und gehören nicht in den Plan.
- Lauf- und Krafttraining bekommen getrennte Progressionsregeln. Tennis kann eine Laufeinheit ersetzen.
- Halte dich an Trainingsumfang, Vorlieben, Alltagsroutine und Einschränkungen aus dem Bericht. Fehlt eine Angabe, nimm nichts an und plane flexibel.`;
const PLAN_RULES = `- Neuer Plan: vollständig und in sich konsistent, berücksichtigt Profil, Alltagsroutine (falls vorhanden), Gewohnheiten und Trainingsverlauf.
- Anpassung: ändere nur, was nötig ist. Bereits vergangene Wochen und absolvierte Einheiten bleiben unverändert. Lass den Block "profile" ein leeres Objekt. Kopiere keine Gewohnheiten in den Plan. Ergänze "changeLog" um einen Eintrag, der verständlich beschreibt, was sich ändert und warum.`;
const FORMAT = `NACH AUSDRÜCKLICHER ANNAHME DER WORKOUT-EMPFEHLUNGEN: Antworte ausschließlich mit EINEM JSON-Objekt, ohne Text davor oder danach und ohne Markdown-Zaun (Format "MoveHub-Plan", schemaVersion "1.0").
Pflichtfelder: schemaVersion, planId, revision, planName, description, createdAt, updatedAt (ISO-Zeit in UTC), startDate (JJJJ-MM-TT), profile, goals, phases, schedule, workouts, progressionRules, adaptationRules, safety. Optional: changeLog [{revision, date, summary}] (bei Überarbeitungen ausfüllen).
- goals: [{id, title, category (weight|endurance|strength|fitness|habit|other)}]
- phases: [{id, name, description, durationWeeks, goalIds, gate? {type, message}}]
- schedule: [{phaseId, days: [{weekday (1=Montag bis 7=Sonntag), ref: {kind: "workout"|"track", id}, optional?, alternativeWeekdays?}]}]. Jede Phase braucht genau einen Eintrag. Tage ohne Eintrag sind Ruhetage.
- workouts: [{id, name, type (walk|run_walk|run|strength|mobility|tennis|other), durationMin, intensity (very_light|light|medium|hard|very_hard), summary, app: {appId, workoutName, note}, blocks, safetyNote?}]
- blocks: kind warmup|walk|jog|run|recovery|cooldown|rest brauchen durationSec (Sekunden). kind exercise braucht name und reps oder holdSec oder durationSec (optional sets, restSec, howTo). kind group braucht repeat und steps. Beispiel: {"kind":"group","repeat":7,"steps":[{"kind":"jog","durationSec":60},{"kind":"walk","durationSec":120}]}
- progressionRules: {limits: {maxStepsPerTrackPerWeek, minRestDaysBetweenSessionsOfType}, tracks: [{id, name, workoutType, steps: [{workoutId, plannedWeek}]}], rules: [{id, description, trackIds, advance: {minSessionsInRow, allowedEfforts}, repeat: {efforts, statuses}, regress: {problemSessionsInRow, stepsBack}, hold: {onPain, onIllness}}]}. Stufen aufsteigend nach Schwierigkeit, plannedWeek = Planwoche (ab 1), in der die Stufe erreicht sein soll.
- adaptationRules: [{id, trigger: {event: session_missed|session_aborted|illness_reported|pain_reported|tennis_played|repeated_hard_sessions|long_pause}, action: {type: reschedule|skip|replace_session|hold_progression|repeat_step|reduce_step|show_warning|suggest_plan_review, params?}, requiresConfirmation, message (Begründung in einfacher Sprache)}]
- safety: {disclaimer, medicalNote, stopSigns: [Text]}
- IDs: Kleinbuchstaben, Ziffern, - und _ (2 bis 64 Zeichen). Jede in schedule, tracks und goalIds genannte ID muss existieren.
- app.appId: Kennung aus der App-Liste im Bericht (z. B. nrc, ntc) oder none (selbstgeführt). Erfinde keine Nike-Workouts.
- Die Summe der Blockzeiten soll zu durationMin passen.
- profile: immer ein leeres Objekt {}. MoveHub verwaltet das Profil selbst, spiegle keine Körperdaten in den Plan.`;
const clean = a => a.filter(Boolean).join('\n');
const r1 = n => Math.round(n * 10) / 10;

// Kennzahlen-Zusammenfassung statt Einzelprotokoll (K1). Rein, erfindet keine Daten.
export function summarizeLogs(logs, trackStates = [], today, includePain = true) {
  const from56 = addDays(today, -56);
  const recent = logs.filter(x => x.date >= from56);
  const train = recent.filter(x => x.refKey !== 'extra:tennis');
  const tennis = recent.filter(x => x.refKey === 'extra:tennis');
  const L = [];
  if (!recent.length) return 'Keine Einheiten in den letzten 8 Wochen dokumentiert.';

  const done = train.filter(x => x.status === 'completed');
  const partial = train.filter(x => x.status === 'partial');
  const missed = train.filter(x => x.status === 'not_done' || x.status === 'aborted');
  const rate = train.length ? Math.round((done.length / train.length) * 100) : null;
  L.push(`- Einheiten (ohne Tennis): ${train.length} dokumentiert (${done.length} erledigt, ${partial.length} teilweise, ${missed.length} ausgefallen/abgebrochen)${rate !== null ? `, Erfüllungsquote ${rate}%` : ''}.`);

  const weeks = {};
  for (const x of train) {
    const m = monday(x.date);
    const min = x.status === 'completed' ? (x.actualDurationMin ?? x.plannedDurationMin ?? 0) : x.status === 'partial' ? (x.actualDurationMin ?? 0) : 0;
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

  if (missed.length) {
    const reasons = {};
    for (const x of missed) {
      const k = !includePain && (x.reason === 'pain' || x.reason === 'illness') ? 'gesundheitsbedingte Angaben ausgeblendet' : (RS[x.reason] || 'ohne Grund');
      reasons[k] = (reasons[k] || 0) + 1;
    }
    L.push(`- Ausfälle/Abbrüche nach Grund: ${Object.entries(reasons).map(([k, v]) => `${k}: ${v}`).join(', ')}.`);
  }

  if (includePain) {
    const pains = recent.filter(x => x.pain?.present);
    const sick = recent.filter(x => x.illness);
    if (pains.length) {
      const locs = [...new Set(pains.map(x => x.pain?.location?.trim()).filter(Boolean))];
      L.push(`- Beschwerden gemeldet: ${pains.length}×${locs.length ? ` (${locs.join(', ')})` : ''}.`);
    }
    if (sick.length) L.push(`- Krankheit gemeldet: ${sick.length}×.`);
  }

  if (tennis.length) {
    const tw = {};
    for (const x of tennis) { const m = monday(x.date); tw[m] = (tw[m] || 0) + 1; }
    L.push(`- Tennis je Woche (ab Montag): ${Object.entries(tw).sort(([a], [b]) => a < b ? -1 : 1).map(([m, n]) => `${m}: ${n}×`).join('; ')}.`);
  }
  return L.join('\n');
}

export function summarizeWeights(weights, today) {
  const from84 = addDays(today, -84);
  const w = [...weights].filter(x => x.date >= from84).sort((a, b) => a.date < b.date ? -1 : 1);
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
  const recentLogs = logs.filter(x => x.date >= addDays(today, -56));
  const recentWeights = weights.filter(x => x.date >= addDays(today, -84));
  const decidedAdapt = adapt.filter(x => x.status !== 'proposed').slice(-10);
  const fitnessApps = apps.filter(a => a.pillar === 'fitness');
  const profileCount = [pr.ageYears, pr.heightCm, pr.sessionsPerWeek, pr.goals, pr.background, pr.experience, pr.otherSports, pr.healthNotes, pr.preferred, pr.facilities, pr.usedApps, pr.notes].filter(Boolean).length;
  const items = [
    ['profile', 'Stammdaten und Trainingsprofil', `${profileCount} Profilfeld(er)`],
    ['performance', 'Aktueller Leistungsstand und Gewicht', `${pr.levelAndPbs ? 'Leistungsstand hinterlegt' : 'kein Leistungsstand'}; ${weights.at(-1) ? 'aktueller Gewichtseintrag vorhanden' : pr.weightKg ? 'nur Profil-Ausgangsgewicht vorhanden' : 'kein Gewichtseintrag'}`],
    ['fitnessApps', 'Fitness-Apps für Workout-Abgleich', `${fitnessApps.length} Fitness-App(s)`],
    ['profileHealth', 'Gesundheitshinweise (Profil)', pr.healthNotes ? '1 Feld (belegt)' : 'leer'],
    ['routine', 'Alltagsroutine', rt ? 'hinterlegt' : 'leer'],
    ['habits', 'Dauerhafte Gewohnheiten', `${habitLines.length} aktive Gewohnheit(en), letzte 28 Tage`],
    ['plan', 'Aktueller Plan', plan ? `1 Plan (${plan.phases?.length || 0} Phasen)` : 'kein aktiver Plan'],
    ['logs', 'Trainingszusammenfassung', `${recentLogs.length} Einheit(en) verdichtet, letzte 8 Wochen`],
    ['logsPain', 'Beschwerden & Krankheit', recentLogs.some(x => x.pain?.present || x.illness) ? `${recentLogs.filter(x => x.pain?.present || x.illness).length} Eintrag/Einträge, letzte 8 Wochen` : 'keine Einträge'],
    ['logsRaw', 'Einzelprotokoll (Details)', `${recentLogs.length} Einzelzeile(n), letzte 8 Wochen`],
    ['weight', 'Gewichtstrend', `${recentWeights.length} Eintrag/Einträge, letzte 12 Wochen`],
    ['adapt', 'Bisherige Planänderungen', `${decidedAdapt.length} Entscheidung(en)`],
  ];
  return items.map(([key, label, summary]) => ({
    key,
    label,
    included: key === 'logsRaw' ? !!(sec.logs && sec.logsRaw) : key === 'logsPain' ? !!(sec.logs && sec.logsPain) : !!sec[key],
    summary,
    health: HEALTH.includes(key),
  }));
}

export function buildPrompt(kind, note, sec, d) {
  const { profile: pr = {}, routineText: routineTxt = '', habitLines = [], apps = [], plan, planNow = '', trackStates = [], logs = [], weights = [], adapt = [], promptExtra = '', today } = d, k = plan || kind === 'new' ? kind : 'new', json = k !== 'assess';
  const names = plan ? Object.fromEntries(plan.workouts.map(w => [w.id, w.name])) : {};
  const includeHealthNote = sec.profileHealth !== false;
  const includePain = sec.logsPain !== false;
  const L = [];
  L.push(`=== 1. STANDARD-REGELN (Version ${STANDARD_PROMPT_VERSION}) ===\n${STANDARD}\n\nPLANUNGSREGELN FÜR PLÄNE:\n${PLAN_RULES}${promptExtra.trim() ? `\n\nZUSÄTZLICHE REGELN DES NUTZERS:\n${promptExtra.trim()}` : ''}${json ? `\n\nFORMAT (verbindlich):\n${FORMAT}` : ''}`);
  const P = [];
  if (sec.profile) {
    const w = weights.at(-1)?.weightKg ?? pr.weightKg;
    const t = clean([
      pr.ageYears && `Alter: ${pr.ageYears}`,
      pr.heightCm && `Größe: ${pr.heightCm} cm`,
      pr.sessionsPerWeek && `Gewünschte Einheiten pro Woche: ${pr.sessionsPerWeek}`,
      pr.goals && `Ziele: ${pr.goals}`,
      pr.background && `Sportliche Ausgangssituation: ${pr.background}`,
      pr.experience && `Trainingserfahrung: ${pr.experience}`,
      pr.otherSports && `Weitere Sportarten: ${pr.otherSports}`,
      includeHealthNote && pr.healthNotes && `Gesundheitlich relevante Trainingshinweise: ${pr.healthNotes}`,
      pr.preferred && `Bevorzugte Trainingsarten: ${pr.preferred}`,
      pr.facilities && `Trainingsmöglichkeiten: ${pr.facilities}`,
      pr.usedApps && `Verwendete Apps: ${pr.usedApps}`,
      pr.notes && `Weitere Notizen: ${pr.notes}`,
    ]);
    P.push(`### PROFIL UND ZIELE\n${t || 'Keine Angaben hinterlegt.'}`);
  } else if (sec.profileHealth && pr.healthNotes) {
    P.push(`### GESUNDHEITSHINWEISE\n${pr.healthNotes}`);
  }
  if (sec.fitnessApps) {
    const fitnessApps = apps.filter(a => a.pillar === 'fitness');
    if (fitnessApps.length) P.push(`### FITNESS-APPS (ausschließlich diese Apps für Workout-Abgleiche verwenden; appId = Name)\n${fitnessApps.map(a => `${a.id} = ${a.name}`).join('\n')}`);
    else P.push('### FITNESS-APPS\nKeine Fitness-Apps im App-Hub hinterlegt. Vorhandene andere App-Säulen sind keine Trainingsquellen.');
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
      else { const { history, profile, ...rest } = plan; S.push(`### AKTUELLER PLAN (JSON)\n${JSON.stringify({ ...rest, profile: {} })}\n${now}`); }
    }
  }
  if (sec.logs) {
    S.push(`### TRAININGSZUSAMMENFASSUNG (letzte 8 Wochen)\n${summarizeLogs(logs, trackStates, today, includePain)}`);
    if (sec.logsRaw) {
      const l = logs.filter(x => x.date >= addDays(today, -56)).sort((a, b) => a.date < b.date ? -1 : 1);
      S.push(`### TRAININGSPROTOKOLL (Einzelzeilen, letzte 8 Wochen)\n${l.length ? l.map(x => [x.date, x.refKey === 'extra:tennis' ? 'Tennis' : names[x.workoutId] || x.workoutId, ST[x.status], x.effort && `Belastung ${EF[x.effort]}`, x.actualDurationMin && `${x.actualDurationMin} Min`, includePain && x.pain?.present && `Beschwerden${x.pain.location ? ' (' + x.pain.location + ')' : ''}`, includePain && x.illness && 'krank', x.comment].filter(Boolean).join(' | ')).join('\n') : 'Noch keine Einheiten dokumentiert.'}`);
    }
  }
  if (sec.weight) {
    S.push(`### GEWICHTSVERLAUF (letzte 12 Wochen, Trend)\n${summarizeWeights(weights, today)}`);
  }
  if (sec.adapt) { const a = adapt.filter(x => x.status !== 'proposed').sort((p, q) => p.createdAt < q.createdAt ? -1 : 1).slice(-10); S.push(`### BISHERIGE PLANÄNDERUNGEN\n${a.length ? a.map(x => `${x.createdAt.slice(0, 10)} | ${AS[x.status]} | ${x.reason}`).join('\n') : 'Keine.'}`); }
  if (S.length) L.push(`=== B. AKTUELLER KONTEXT UND FORTSCHRITT (Stand ${today}) ===\n${S.join('\n\n')}`);
  if (sec.habits && habitLines.length) L.push(`=== C. GEWOHNHEITEN UND TÄGLICHE AUFGABEN ===\nDiese Gewohnheiten gelten unabhängig vom Trainingsplan. Sie sind keine Trainingseinheiten und gehören nicht in den Plan.\n${habitLines.join('\n')}`);
  const task = !json ? '' : k === 'new' ? `\nNeuer Plan: planId z. B. "plan-${today.replaceAll('-', '')}", revision 1, startDate ${addDays(monday(today), 7)} (ein Montag).`
    : `\nGib den vollständigen überarbeiteten Plan zurück: planId "${plan.planId}" beibehalten, revision ${(plan.revision || 1) + 1}, updatedAt aktuell, startDate "${plan.startDate}" beibehalten, changeLog ergänzen. Bereits vergangene Wochen nicht ändern.`;
  L.push(`=== 5. AUFTRAG ===\n${TASK[k]}${note ? `\nMeine Anmerkung: ${note}` : ''}${task}\n\nZUERST WORKOUT-ABGLEICH UND ENTSCHEIDUNG: Falls bereits ein Plan existiert, gleiche jede seiner Planaktivitäten ab. Falls noch kein Plan existiert, skizziere zuerst einen vorläufigen Aktivitätsentwurf in normalem Text (Tage, Aktivität, Dauer, Intensität), ohne JSON, und gleiche danach jede Aktivität ab. Gib konkrete bestehende Workouts bzw. neue App+Workout-Vorschläge mit Passungsbegründung, verifizierter Fundstelle/Link oder klarer Unsicherheitsmarkierung aus. Frage ausdrücklich, welche Empfehlungen angenommen oder abgelehnt werden. Kein JSON in dieser Antwort. Warte auf die Entscheidung. Bei angenommener neuer App erst manuelle Aufnahme in MoveHub verlangen und auf den aktualisierten Bericht warten. Erst danach den finalen Plan in dem oben definierten JSON-Format liefern. Bei Ablehnung Planaktivität unverändert lassen. Der Plan bleibt fachlich maßgeblich; App-Funde ersetzen oder verändern ihn niemals ohne ausdrückliche Nutzerentscheidung.`);
  return L.join('\n\n');
}
