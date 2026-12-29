// Planprüfung (rein): Pflichtfelder, Verweise, Plausibilitätshinweise. Meldungen sind für Nutzer gedacht.
import { addDays, monday } from '../../../core/dates.js';
import { safe } from '../../../core/format.js';

// Nur die Anzeige ergänzen. Auch ältere Pläne und uneindeutige Angaben bleiben als Text erhalten.
export function motivationLink(value, launchUrl) {
  if (!safe(launchUrl) || typeof value !== 'string' || value.match(/https?:\/\//gi)?.length !== 1) return '';
  const url = /(?:^|\s)(https:\/\/\S+)/i.exec(value)?.[1];
  if (!safe(url)) return '';
  // Enges Format für HTTPS-Inhalte auf dem exakten Start-Host der App.
  const https = /^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(?:\?([^#]+))?$/i;
  const app = https.exec(launchUrl), link = https.exec(url);
  if (!app || !link?.[2] || link[1].toLowerCase() !== app[1].toLowerCase()) return '';
  const path = link[2].replace(/\/$/, '');
  if (path === app[2]?.replace(/\/$/, '')) return '';
  const parts = path.slice(1).split('/');
  if (parts.length < 2 || parts.some(p => !/^[a-z0-9_~-][a-z0-9._~-]*$/i.test(p) ||
    /^(search|suche|redirect|login|out)$/i.test(p))) return '';
  if (link[3] && link[3].split('&').some(pair => !/^[a-z0-9_~-]+=[a-z0-9._~-]+$/i.test(pair))) return '';
  return url;
}

const ID = /^[a-z0-9][a-z0-9_-]{1,63}$/, DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TYPES = ['walk', 'run_walk', 'run', 'strength', 'mobility', 'tennis', 'other'];
const TIMED = ['warmup', 'walk', 'jog', 'run', 'recovery', 'cooldown', 'rest'];
const REQ = ['schemaVersion', 'planId', 'planName', 'createdAt', 'updatedAt', 'startDate', 'profile', 'goals', 'phases', 'schedule', 'workouts', 'progressionRules', 'adaptationRules'];
const TOP = [...REQ, 'revision', 'description', 'source', 'safety', 'history', 'extensions', 'changeLog'];
const secs = b => b.kind === 'group' ? (b.repeat || 0) * (b.steps || []).reduce((s, x) => s + secs(x), 0) : b.durationSec || 0;
const timedOnly = b => b.kind === 'group' ? b.steps.every(timedOnly) : TIMED.includes(b.kind);

const object = value => value && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 1000;
const identifier = value => typeof value === 'string' && ID.test(value);
const dateValue = value => typeof value === 'string' && DATE.test(value) &&
  new Date(value + 'T12:00:00Z').toISOString().slice(0, 10) === value;
const record = (value, fields, required = []) => object(value) &&
  required.every(key => Object.hasOwn(value, key)) &&
  Object.entries(value).every(([key, item]) => Object.hasOwn(fields, key) && fields[key](item));
const list = (value, check) => Array.isArray(value) && value.length <= 500 && value.every(check);
function validatePersonalPlanning(value, phases, workouts, bad) {
  const phaseId = item => identifier(item) && phases.has(item);
  const workoutId = item => identifier(item) && workouts.has(item);
  const shapes = {
    goal: text, strategy: text,
    phases: items => list(items, item => record(item, {
      phaseId, goal: text, criteria: criteria => list(criteria, text),
      strategies: strategies => record(strategies, { fitness: text, nutrition: text, health: text, motivation: text }),
    }, ['phaseId'])),
    workouts: items => list(items, item => record(item, {
      workoutId, goal: text, instructions: text, offer: text,
      companion: companion => record(companion, { text, appId: identifier }, ['text']),
    }, ['workoutId'])),
    tasks: items => list(items, item => record(item, {
      id: identifier, date: dateValue, area: area => ['nutrition', 'health', 'motivation'].includes(area),
      title: text, goal: text, instructions: text, offer: text, appId: identifier, optional: flag => typeof flag === 'boolean',
    }, ['id', 'date', 'area', 'title'])),
    impulses: items => list(items, item => record(item, { date: dateValue, text }, ['date', 'text'])),
    milestones: items => list(items, item => record(item, { title: text, criterion: text, phaseId }, ['title', 'criterion'])),
  };
  if (!object(value)) return bad('extensions.personalPlanning', 'muss ein Objekt sein');
  for (const [key, item] of Object.entries(value)) {
    if (!Object.hasOwn(shapes, key) || !shapes[key](item)) bad('extensions.personalPlanning.' + key, 'ungültige Angaben oder Referenzen');
  }
  for (const [key, ref] of [['tasks', 'id'], ['phases', 'phaseId'], ['workouts', 'workoutId']]) {
    const items = value[key];
    if (Array.isArray(items) && new Set(items.map(item => item?.[ref])).size !== items.length) bad('extensions.personalPlanning.' + key, 'doppelte Kennung');
  }
}

// Prüft einen Plan und alle Verweise. Schreibt nichts. Meldungen sind für Nutzer gedacht.
export function validatePlan(p) {
  const E = [], W = [], bad = (w, m) => E.push(`${w}: ${m}`);
  if (!p || typeof p !== 'object' || Array.isArray(p)) return { errors: ['Das JSON muss ein Objekt sein.'], warnings: [] };
  if (!/^\d+\.\d+$/.test(p.schemaVersion || '')) bad('schemaVersion', 'fehlt oder ungültig (erwartet z. B. "1.0")');
  else if (p.schemaVersion.split('.')[0] !== '1') bad('schemaVersion', `Version ${p.schemaVersion} wird von dieser App nicht unterstützt`);
  for (const k of REQ) if (p[k] == null) bad(k, 'Pflichtfeld fehlt');
  if (E.length) return { errors: E, warnings: W };
  if (!ID.test(p.planId)) bad('planId', 'ungültig (nur a–z, 0–9, - und _)');
  if (typeof p.planName !== 'string' || !p.planName.trim()) bad('planName', 'darf nicht leer sein');
  if (!DATE.test(p.startDate)) bad('startDate', 'erwartet JJJJ-MM-TT');
  if (p.changeLog != null && !(Array.isArray(p.changeLog) && p.changeLog.every(c => c && typeof c.summary === 'string'))) bad('changeLog', 'muss eine Liste mit Einträgen {revision, date, summary} sein');
  if (p.revision != null && !(Number.isInteger(p.revision) && p.revision >= 1)) bad('revision', 'muss eine ganze Zahl ab 1 sein');
  for (const k of ['goals', 'phases', 'schedule', 'workouts']) if (!Array.isArray(p[k]) || !p[k].length) bad(k, 'muss eine nicht leere Liste sein');
  if (!Array.isArray(p.progressionRules?.tracks)) bad('progressionRules.tracks', 'Liste fehlt');
  if (!Array.isArray(p.adaptationRules)) bad('adaptationRules', 'muss eine Liste sein');
  if (E.length) return { errors: E, warnings: W };
  const ids = (k, list) => { const s = new Set(); list.forEach((x, i) => { if (!x || !ID.test(x.id || '')) bad(`${k}[${i + 1}]`, 'id fehlt oder ist ungültig'); else if (s.has(x.id)) bad(`${k} "${x.id}"`, 'id kommt doppelt vor'); else s.add(x.id); }); return s; };
  const goals = ids('goals', p.goals), phases = ids('phases', p.phases), works = ids('workouts', p.workouts), tracks = ids('tracks', p.progressionRules.tracks);
  p.phases.forEach(ph => {
    if (!(Number.isInteger(ph.durationWeeks) && ph.durationWeeks >= 1 && ph.durationWeeks <= 52)) bad(`Phase "${ph.id}"`, 'durationWeeks muss 1 bis 52 sein');
    (ph.goalIds || []).forEach(g => goals.has(g) || bad(`Phase "${ph.id}"`, `Ziel "${g}" existiert nicht`));
    if (!p.schedule.some(s => s.phaseId === ph.id)) bad(`Phase "${ph.id}"`, 'hat kein Wochenmuster in schedule');
  });
  const blk = (b, n) => {
    if (!b || ![...TIMED, 'exercise', 'group'].includes(b.kind)) return bad(n, `Block mit unbekanntem kind "${b?.kind}"`);
    if (b.kind === 'group') { if (!(b.repeat >= 1) || !Array.isArray(b.steps) || !b.steps.length) return bad(n, 'group braucht repeat und steps'); b.steps.forEach(s => blk(s, n)); }
    else if (b.kind === 'exercise') { if (!b.name) bad(n, 'Übung ohne name'); if (!(b.reps || b.holdSec || b.durationSec)) bad(n, `Übung "${b.name}" braucht reps, holdSec oder durationSec`); }
    else if (!(b.durationSec > 0)) bad(n, `Block "${b.kind}" braucht durationSec`);
  };
  p.workouts.forEach(w => {
    const n = `Workout "${w.id}"`;
    if (!TYPES.includes(w.type)) bad(n, `type "${w.type}" ist unbekannt`);
    if (!(typeof w.durationMin === 'number' && w.durationMin > 0)) bad(n, 'durationMin fehlt oder ist keine Zahl');
    if (!Array.isArray(w.blocks) || !w.blocks.length) return bad(n, 'blocks fehlt');
    w.blocks.forEach(b => blk(b, n));
    if (w.blocks.every(timedOnly) && Math.abs(w.blocks.reduce((s, b) => s + secs(b), 0) / 60 - w.durationMin) > 2) W.push(`${n}: Blockzeiten passen nicht zu durationMin`);
  });
  p.schedule.forEach(s => {
    if (!phases.has(s.phaseId)) bad('schedule', `Phase "${s.phaseId}" existiert nicht`);
    if (!Array.isArray(s.days)) return bad(`schedule "${s.phaseId}"`, 'days fehlt');
    s.days.forEach(d => {
      if (!(Number.isInteger(d.weekday) && d.weekday >= 1 && d.weekday <= 7)) bad(`schedule "${s.phaseId}"`, 'weekday muss 1 bis 7 sein');
      const ok = d.ref?.kind === 'workout' ? works : d.ref?.kind === 'track' ? tracks : null;
      if (!ok || !ok.has(d.ref.id)) bad(`schedule "${s.phaseId}"`, `Verweis ${d.ref?.kind} "${d.ref?.id}" existiert nicht`);
    });
  });
  p.progressionRules.tracks.forEach(t => {
    if (!Array.isArray(t.steps) || !t.steps.length) return bad(`Reihe "${t.id}"`, 'steps fehlt');
    t.steps.forEach(s => { if (!works.has(s.workoutId)) bad(`Reihe "${t.id}"`, `Workout "${s.workoutId}" existiert nicht`); if (!(Number.isInteger(s.plannedWeek) && s.plannedWeek >= 1)) bad(`Reihe "${t.id}"`, 'plannedWeek muss ab 1 sein'); });
  });
  (p.progressionRules.rules || []).forEach(r => (r.trackIds || []).forEach(t => tracks.has(t) || bad(`Regel "${r.id}"`, `Reihe "${t}" existiert nicht`)));
  if (!E.length) { // Plausibilität: nur Hinweise, keine Sperre
    const wt = Object.fromEntries(p.workouts.map(w => [w.id, w.type])), tt = Object.fromEntries(p.progressionRules.tracks.map(t => [t.id, t.workoutType])), typ = d => d.ref.kind === 'track' ? tt[d.ref.id] : wt[d.ref.id];
    p.workouts.forEach(w => { if (w.durationMin > 90) W.push(`Workout "${w.id}": dauert ${w.durationMin} Minuten (über 90), bitte prüfen`); });
    p.schedule.forEach(s => {
      const days = s.days.filter(d => !d.optional);
      if (days.length > 5) W.push(`Phase "${s.phaseId}": ${days.length} Einheiten pro Woche (mehr als 5), bitte prüfen`);
      const run = days.filter(d => ['run', 'run_walk'].includes(typ(d))).map(d => d.weekday).sort((a, b) => a - b);
      if (run.some((x, i) => (run[i + 1] ?? run[0] + 7) - x === 1)) W.push(`Phase "${s.phaseId}": Laufeinheiten an aufeinanderfolgenden Tagen, bitte prüfen`);
    });
    p.progressionRules.tracks.forEach(t => {
      if (t.steps.some((x, i) => i && x.plannedWeek < t.steps[i - 1].plannedWeek)) W.push(`Reihe "${t.id}": Stufen nicht in aufsteigender Planwoche`);
      if (t.steps.some((x, i) => i && x.plannedWeek === t.steps[i - 1].plannedWeek)) W.push(`Reihe "${t.id}": mehrere Stufen in derselben Woche (Steigerung über eine Stufe pro Woche)`);
    });
  }
  if (object(p.extensions) && Object.hasOwn(p.extensions, 'personalPlanning')) {
    const details = p.extensions.personalPlanning;
    validatePersonalPlanning(details, phases, works, bad);
    if (!E.length) {
      const first = monday(p.startDate);
      const end = addDays(first, p.phases.reduce((days, phase) => days + phase.durationWeeks * 7, 0));
      for (const key of ['tasks', 'impulses']) {
        for (const item of details[key] || []) {
          if (item.date < p.startDate || item.date >= end) {
            bad('extensions.personalPlanning.' + key, 'Datum liegt außerhalb des Plans: ' + item.date);
          }
        }
      }
    }
  }
  Object.keys(p).filter(k => !TOP.includes(k)).forEach(k => W.push(`Unbekanntes Feld "${k}" wird ignoriert`));
  return { errors: E, warnings: W };
}

// Nur identische Bezeichnungen oder fest definierte Namen der beiden Standardroutinen.
const routineTitle = value => String(value || '').normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
export function matchingRoutine(task, dueHabits) {
  const title = routineTitle(task.title);
  if (!title) return undefined;
  return dueHabits.find(({ habit }) => {
    if (task.area === 'nutrition' && habit.id === 'nutrition') {
      return [habit.name, 'Ernährung dokumentieren', 'Ernährung erfassen'].some(name => routineTitle(name) === title);
    }
    if (task.area === 'health' && habit.kind === 'weight') {
      return [habit.name, 'Gewicht erfassen', 'Gewicht eintragen', 'Wiegen'].some(name => routineTitle(name) === title);
    }
    return false;
  })?.habit;
}
