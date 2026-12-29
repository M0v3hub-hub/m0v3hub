// Planlogik (rein): Planwochen, Stufen, Verzögerung, Verschiebungen, Tagesaufgaben, Kalender.
import { monday, addDays, diffDays, weekday } from '../../../core/dates.js';
export const SKIP = Symbol('skip');   // delays() liefert unter diesem Schlüssel die entfallenen/verschobenen Einheiten mit
export const MOVED = Symbol('moved'); // delays() liefert unter diesem Schlüssel auf andere Tage verschobene Einheiten mit
export const weekNo = (plan, date) => Math.floor(diffDays(monday(plan.startDate), date) / 7) + 1;
export const totalWeeks = plan => plan.phases.reduce((s, p) => s + p.durationWeeks, 0);
export function phaseAt(plan, wk) {
  let start = 1;
  for (const phase of plan.phases) { if (wk >= start && wk < start + phase.durationWeeks) return { phase, start }; start += phase.durationWeeks; }
  return null;
}
// Verzögerung je Reihe, entfallene und verschobene Einheiten aus bestätigten Anpassungen.
export function delays(adapt, planId) {
  const d = {}, skip = new Set(), moved = [];
  for (const a of adapt) if (a.planId === planId && a.status === 'accepted') for (const e of a.effects || []) {
    if (e.type === 'delay_steps') d[e.trackId] = Math.max(0, (d[e.trackId] || 0) + e.delta);
    if (e.type === 'skip_session') skip.add(`${e.fromDate}|${e.refKey}`);
    if (e.type === 'move_session' && e.fromDate && e.toDate && e.refKey) {
      skip.add(`${e.fromDate}|${e.refKey}`);
      const prevIdx = moved.findIndex(m => m.toDate === e.fromDate && m.refKey === e.refKey);
      if (prevIdx >= 0) moved.splice(prevIdx, 1);
      moved.push({ fromDate: e.fromDate, toDate: e.toDate, refKey: e.refKey, optional: !!e.optional });
    }
  }
  d[SKIP] = skip; d[MOVED] = moved; return d;
}
// Tatsächliche Stufe: geplante Stufe der Woche minus Verzögerung, nie unter der ersten.
export function effStep(t, wk, dl = {}) {
  let i = 0; t.steps.forEach((s, k) => { if (s.plannedWeek <= wk) i = k; });
  return Math.max(0, i - (dl[t.id] || 0));
}
export function resolve(plan, ref, wk, dl = {}) {
  if (ref.kind === 'workout') return { workout: plan.workouts.find(w => w.id === ref.id) };
  const t = plan.progressionRules.tracks.find(x => x.id === ref.id), i = effStep(t, wk, dl);
  return { workout: plan.workouts.find(w => w.id === t.steps[i].workoutId), track: t, step: i };
}
export function sessionsOn(plan, date, dl = {}) {
  const wk = weekNo(plan, date), ph = wk >= 1 && phaseAt(plan, wk), sch = ph && plan.schedule.find(s => s.phaseId === ph.phase.id);
  const out = [];
  if (sch) {
    for (const d of sch.days) {
      if (d.weekday !== weekday(date) || dl[SKIP]?.has(`${date}|${d.ref.kind}:${d.ref.id}`)) continue;
      out.push({ date, week: wk, phase: ph.phase, optional: !!d.optional, refKey: `${d.ref.kind}:${d.ref.id}`, ...resolve(plan, d.ref, wk, dl) });
    }
  }
  for (const m of dl[MOVED] || []) {
    if (m.toDate !== date) continue;
    const [kind, id] = m.refKey.split(':');
    const effWk = Math.max(1, wk >= 1 ? wk : weekNo(plan, m.fromDate));
    const effPh = phaseAt(plan, effWk)?.phase || plan.phases[0];
    const resolved = resolve(plan, { kind, id }, effWk, dl);
    if (resolved.workout) out.push({ date, week: effWk, phase: effPh, optional: !!m.optional, movedFrom: m.fromDate, refKey: m.refKey, ...resolved });
  }
  return out;
}
// Terminvorschläge anhand der optionalen Alltagsroutine (F2). Rein, liefert die nächsten Tage sortiert nach Eignung.
export function suggestDays(routine, fromDate, days = 7, blockedDates = new Set()) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(fromDate, i), wd = weekday(d), rd = routine?.days?.[wd] || {};
    const status = rd.status || 'normal';
    const windows = (rd.windows || []).filter(w => w.from && w.to).map(w => `${w.from}–${w.to}`);
    const busy = blockedDates.has(d);
    const score = status === 'no_training' ? 0 : status === 'rest' ? 1 : (busy ? 2 : windows.length ? 4 : 3);
    const reason = status === 'no_training' ? 'Kein Training laut Routine' : status === 'rest' ? 'Bevorzugter Ruhetag' : windows.length ? `Frei: ${windows.join(', ')}` : busy ? 'Schon belegt' : 'Frei';
    out.push({ date: d, weekday: wd, score, windows, reason });
  }
  return out.sort((a, b) => b.score - a.score || (a.date < b.date ? -1 : 1));
}
export function planNowText(plan, today) {
  const wk = weekNo(plan, today), ph = wk >= 1 && phaseAt(plan, wk);
  return `Heute: Planwoche ${wk}${ph ? `, Phase „${ph.phase.name}“` : wk < 1 ? ' (Plan hat noch nicht begonnen)' : ' (Plan beendet)'}.`;
}
export const logId = (plan, s) => `${plan.planId}|${s.date}|${s.refKey}`;
export const phaseDates = (plan, start, weeks) => { const from = addDays(monday(plan.startDate), (start - 1) * 7); return [from, addDays(from, weeks * 7 - 1)]; };

// Nur die Kopie verschieben. Abstände zum Start bleiben auch bei Zeitumstellung gleich.
export function copyForStart(plan, startDate) {
  const copy = JSON.parse(JSON.stringify(plan));
  const offset = diffDays(plan.startDate, startDate);
  copy.startDate = startDate;
  for (const key of ['tasks', 'impulses']) {
    for (const item of copy.extensions?.personalPlanning?.[key] || []) item.date = addDays(item.date, offset);
  }
  return copy;
}

// Vergleicht die fachlich aufgelöste Planung, ohne Protokolle oder Revisionen zu schreiben.
export function preservesPlanHistory(previous, next, logs, adjustments, today) {
  if (previous.startDate !== next.startDate) return false;
  const dl = delays(adjustments, previous.planId);
  const dates = new Set(logs.map(log => log.date));
  // Auch eine zukünftige Verschiebung muss mit der neuen Revision auflösbar bleiben.
  for (const move of dl[MOVED]) {
    const [kind, id] = move.refKey.split(':');
    const refs = kind === 'track' ? next.progressionRules.tracks : next.workouts;
    if (!refs.some(item => item.id === id)) return false;
    if (move.toDate < today) dates.add(move.toDate);
  }
  const canonical = value => Array.isArray(value) ? value.map(canonical) :
    value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
  const details = (plan, id) => plan.extensions?.personalPlanning?.workouts?.find(item => item.workoutId === id);
  const signature = (plan, day) => JSON.stringify(canonical({
    sessions: sessionsOn(plan, day, dl).map(({ refKey, workout, optional, movedFrom, phase }) =>
      ({ refKey, workout, optional, movedFrom, phaseId: phase?.id, notes: details(plan, workout.id) })),
    tasks: (plan.extensions?.personalPlanning?.tasks || []).filter(task => task.date === day),
    impulses: (plan.extensions?.personalPlanning?.impulses || []).filter(item => item.date === day),
  }));
  const end = addDays(monday(previous.startDate), Math.max(totalWeeks(previous), totalWeeks(next)) * 7 - 1);
  // Nach einer Stufenanpassung kann das Protokoll ein anderes Workout als der Kalender nennen.
  const logged = (plan, id) => JSON.stringify(canonical([plan.workouts.find(w => w.id === id), details(plan, id)]));
  for (const id of new Set(logs.map(log => log.workoutId).filter(Boolean))) {
    if (logged(previous, id) !== logged(next, id)) return false;
  }
  for (let day = monday(previous.startDate); day <= end && day < today; day = addDays(day, 1)) dates.add(day);
  return [...dates].every(day => signature(previous, day) === signature(next, day));
}
