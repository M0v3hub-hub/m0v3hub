// Modul Trainingspläne: Seite „Pläne“, Import, Verwaltung, Tagesansicht, Rückmeldung, Vorschläge.
import * as db from '../../core/data/db.js';
import { download } from '../../core/data/backup.js';
import { today, addDays, monday, fmt, diffDays, iso } from '../../core/dates.js';
import { sessionsOn, weekNo, phaseAt, totalWeeks, delays, effStep, suggestDays, logId, phaseDates, planNowText, MOVED, preservesPlanHistory, copyForStart } from './domain/calendar.js';
import { validatePlan, matchingRoutine, motivationLink } from './domain/validate.js';
import { evaluate } from './domain/progression.js';
import { listApps, appUrl } from '../apps/index.js';
import { gptOpen, gptScreen } from '../ai/index.js';
import { esc, safe } from '../../core/format.js';
import { listen, action } from '../../core/events.js';
const ST = { completed: 'Erledigt', partial: 'Teilweise erledigt', not_done: 'Nicht erledigt', aborted: 'Abgebrochen' };
const EF = { very_light: 'sehr leicht', light: 'leicht', medium: 'mittel', hard: 'anstrengend', very_hard: 'sehr anstrengend' };
const KIND = { warmup: 'Aufwärmen', walk: 'Gehen', jog: 'Joggen', run: 'Laufen', recovery: 'Erholung', cooldown: 'Auslaufen', rest: 'Pause' };
let ctx, st = { imp: null, edit: null, selectedDate: null, weekStart: null };
export const initTraining = c => { ctx = c; return purgeHealthData(); };
const dur = s => s % 60 === 0 ? `${s / 60} Min` : `${s} Sek.`;
const blockTxt = b => b.kind === 'group' ? `${b.repeat} × (${b.steps.map(blockTxt).join(' + ')})`
  : b.kind === 'exercise' ? `${b.name}: ${b.sets ? b.sets + ' × ' : ''}${b.reps ? b.reps + ' Wdh.' : b.holdSec ? b.holdSec + ' Sek. halten' : dur(b.durationSec)}${b.howTo ? ' – ' + b.howTo : ''}`
  : `${dur(b.durationSec)} ${b.label || KIND[b.kind]}`;
const HEALTH_EVENTS = new Set(['illness_reported', 'pain_reported']);
const healthText = /krankheit|krank|beschwer|schmerz|medical|medizin|gesundheit|einschränk|symptom|verletz|safety|gesundheits|illness|pain/i;
const stripLogHealth = log => {
  const clean = { ...log };
  for (const key of ['pain', 'illness', 'health', 'healthNotes', 'medical', 'medicalNotes', 'conditions', 'symptoms', 'limitations', 'restrictions', 'injuries']) delete clean[key];
  if (clean.reason === 'pain' || clean.reason === 'illness' || healthText.test(clean.reason || '')) delete clean.reason;
  return clean;
};
function cleanPlan(source) {
  if (!source) return source;
  const plan = JSON.parse(JSON.stringify(source));
  delete plan.safety;
  plan.profile = {};
  for (const phase of plan.phases || []) delete phase.gate;
  for (const workout of plan.workouts || []) delete workout.safetyNote;
  for (const rule of plan.progressionRules?.rules || []) {
    if (rule.hold) {
      delete rule.hold.onPain; delete rule.hold.onIllness;
      if (!Object.keys(rule.hold).length) delete rule.hold;
    }
  }
  plan.adaptationRules = (plan.adaptationRules || []).filter(rule => !HEALTH_EVENTS.has(rule.trigger?.event) && !healthText.test(rule.message || '') && !healthText.test(rule.description || ''));
  return plan;
}
export async function purgeHealthData() {
  const records = await db.all('plans'), healthRuleIds = new Set();
  for (const rec of records) {
    for (const rule of rec.plan?.adaptationRules || []) if (HEALTH_EVENTS.has(rule.trigger?.event)) healthRuleIds.add(rule.id);
    const clean = cleanPlan(rec.plan);
    if (JSON.stringify(clean) !== JSON.stringify(rec.plan)) await db.put('plans', { ...rec, plan: clean });
  }
  for (const log of await db.all('sessionLogs')) {
    const clean = stripLogHealth(log);
    if (JSON.stringify(clean) !== JSON.stringify(log)) await db.put('sessionLogs', clean);
  }
  for (const item of await db.all('adaptationLog')) {
    if (healthRuleIds.has(item.ruleId) || healthText.test(item.reason || '')) await db.del('adaptationLog', item.id);
  }
  for (const item of await db.all('meta')) {
    if (typeof item.key === 'string' && item.key.startsWith('gate:')) {
      const [, planId, phaseId] = item.key.split(':');
      const rec = records.find(x => x.planId === planId);
      if (rec?.plan?.phases?.some(p => p.id === phaseId && p.gate)) await db.del('meta', item.key);
    }
  }
}
// Altprotokolle aus der Zukunft bleiben gespeichert, zählen aber noch nicht als Rückmeldung.
async function logsThroughToday() {
  const end = today();
  return (await db.all('sessionLogs')).filter(log => log.date <= end).map(stripLogHealth);
}
const load = async planId => ({ logs: (await logsThroughToday()).filter(l => l.planId === planId), dl: delays(await db.all('adaptationLog'), planId) });
const status = (plan, s, logs) => logs.find(l => l.id === logId(plan, s));

function preview(plan, from, days, logs, dl) {
  const rows = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i), ss = sessionsOn(plan, d, dl);
    rows.push(`<div class="h"><span><b>${fmt(d)}</b></span><span class="mut">${ss.length ? ss.map(s => { const l = status(plan, s, logs); return `${esc(s.workout.name)} (${s.workout.durationMin} Min)${s.optional ? ' optional' : ''}${l ? ' · ' + ST[l.status] : ''}`; }).join('; ') : 'Ruhetag'}</span></div>`);
  }
  return rows.join('');
}

const PLAN_STATUS = {
  draft: 'Entwurf', planned: 'Geplant', inactive: 'Geplant', active: 'Aktiv',
  paused: 'Pausiert', completed: 'Abgeschlossen', cancelled: 'Abgebrochen', archived: 'Archiviert',
};
const planStatus = r => r.status === 'inactive' ? 'planned' : (r.status || 'draft');
const isClosedPlan = rec => Boolean(rec && (rec.status === 'completed' || rec.completedAt));
const isExtraActivity = log => log.refKey?.startsWith('extra:');
const removeActivityButton = (log, closed = false) => `<button class="btn" type="button" data-t="activity-remove" data-id="${esc(log.id)}" data-correct="${closed}">Eintrag zurücknehmen</button>`;
const activityName = log => log.name || (log.refKey === 'extra:tennis' ? 'Tennis' : 'Spontane Aktivität');
const logState = log => log?.replacementActivity ? 'Ersetzt durch ' + log.replacementActivity : ST[log?.status] || 'Geplant';
const planEnd = plan => addDays(monday(plan.startDate), totalWeeks(plan) * 7 - 1);
function historyEnd(rec) {
  const completed = Date.parse(rec.completedAt);
  return [today(), planEnd(rec.plan), Number.isFinite(completed) ? iso(new Date(completed)) : today()].sort()[0];
}
const historyHref = (id, date) => '#/tag?from=plaene&plan=' + encodeURIComponent(id) + '&date=' + encodeURIComponent(date);
const isoWeek = date => {
  const d = new Date(`${date}T12:00:00`), day = d.getDay() || 7;
  d.setDate(d.getDate() + 4 - day);
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};
const planProgress = (plan, date) => Math.max(0, Math.min(100, Math.round(weekNo(plan, date) / Math.max(1, totalWeeks(plan)) * 100)));

const areasByName = { fitness: 'Fitness', nutrition: 'Ernährung', health: 'Gesundheit', motivation: 'Motivation' };
const area = category => ({ Fitness: 'fitness', Bewegung: 'fitness', Ernährung: 'nutrition', Gewicht: 'health', Gesundheit: 'health', Schlaf: 'health', Motivation: 'motivation' })[category] || 'other';

const personal = plan => plan?.extensions?.personalPlanning;
const planTaskRef = id => 'task:' + id;
const isPlanTaskLog = log => log.refKey?.startsWith('task:');
const planTaskId = (plan, task) => logId(plan, { date: task.date, refKey: planTaskRef(task.id) });
const tasksFor = (plan, date) => (personal(plan)?.tasks || []).filter(task => task.date === date);
const textField = (label, value) => value ? '<p><b>' + label + '</b> · ' + esc(value) + '</p>' : '';
function appLink(apps, id) {
  const app = apps.find(item => item.id === id), url = appUrl(app);
  return url ? '<a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(app.name) + ' öffnen</a>' : '';
}
function motivationOffer(label, value, apps, id) {
  const app = apps.find(item => item.id === id);
  const url = app?.launchUrl && appUrl(app) === app.launchUrl && motivationLink(value, app.launchUrl);
  if (!url) return textField(label, value);
  const description = value.replace(url, '').trim().replace(/\s+[·|–-]$/, '');
  if (!description) return textField(label, value);
  return textField(label, description) + '<a class="btn plan-content-link" href="' + esc(url) +
    '" target="_blank" rel="noopener noreferrer">Inhalt in ' + esc(app.name) + ' öffnen</a>';
}
function workoutNotes(plan, workout, apps) {
  const notes = personal(plan)?.workouts?.find(item => item.workoutId === workout.id);
  if (!notes) return '';
  const c = notes.companion;
  return textField('Ziel', notes.goal) + textField('Durchführung', notes.instructions) + textField('Angebot', notes.offer) +
    (c ? '<div class="plan-companion">' + motivationOffer('Optionale Begleitung', c.text, apps, c.appId) + appLink(apps, c.appId) + '</div>' : '');
}
function strategyMarkup(plan) {
  const details = personal(plan);
  if (!details) return '';
  const phaseInfo = plan.phases.map(phase => {
    const item = details.phases?.find(entry => entry.phaseId === phase.id);
    const milestones = details.milestones?.filter(entry => entry.phaseId === phase.id) || [];
    const content = textField('Phasenziel', item?.goal) +
      Object.entries(item?.strategies || {}).map(([key, value]) => textField(areasByName[key], value)).join('') +
      (item?.criteria || []).map(value => textField('Phasenkriterium', value)).join('') + milestones.map(milestoneMarkup).join('');
    return content ? '<details class="plan-phase-strategy"><summary>' + esc(phase.name) + '</summary>' + content + '</details>' : '';
  }).join('');
  return textField('Planziel', details.goal) + textField('Gesamtstrategie', details.strategy) + phaseInfo +
    (details.milestones || []).filter(item => !item.phaseId).map(milestoneMarkup).join('');
}
function milestoneMarkup(item) {
  return '<p><b>Geplant · ' + esc(item.title) + '</b><br>' + esc(item.criterion) + '</p>';
}
function taskDetails(plan, tasks, date, apps) {
  const rows = tasks.filter(task => task.planTask).map(({ planTask: task, done, state }) => {
    const actions = date <= today() ? '<button class="btn" data-t="personal-' + (done ? 'undo' : 'done') +
      '" data-id="' + esc(task.id) + '" data-date="' + esc(date) + '" data-plan="' + esc(plan.planId) + '">' +
      (done ? 'Zurücknehmen' : 'Erledigt') + '</button>' : '';
    return '<article class="card day-task area-' + esc(task.area) + '"><div class="h"><h2>' + esc(task.title) +
      '</h2><span>' + esc(state) + '</span></div>' + textField('Ziel', task.goal) + textField('Durchführung', task.instructions) +
      (task.area === 'motivation' ? motivationOffer('Angebot', task.offer, apps, task.appId) : textField('Angebot', task.offer)) +
      appLink(apps, task.appId) + actions + '</article>';
  });
  const impulses = (personal(plan)?.impulses || []).filter(item => item.date === date)
    .map(item => '<p class="plan-companion">' + esc(item.text) + '</p>');
  return rows.join('') + impulses.join('');
}

async function dayOverview(plan, date, logs, dl) {
  const habits = await ctx.habitsDue(date);
  const sessions = plan ? sessionsOn(plan, date, dl) : [];
  const apps = await listApps();
  const tasks = sessions.map(session => {
    const activity = status(plan, session, logs), done = activity?.status;
    const workout = session.workout;
    return { title: workout.name, appId: workout.app?.appId, area: 'fitness', done: done === 'completed', counted: !session.optional || done === 'completed',
      state: logState(activity), summary: workout.summary, info: [workout.durationMin + ' Min', session.optional && 'Optional', session.movedFrom && 'Verschoben vom ' + fmt(session.movedFrom), apps.find(app => app.id === workout.app?.appId)?.name].filter(Boolean).join(' · ') };
  });
  for (const log of logs.filter(item => item.date === date && isExtraActivity(item))) {
    tasks.push({ title: activityName(log), area: 'fitness', done: log.status === 'completed', counted: false,
      state: ST[log.status] || 'Erfasst', info: 'Zusätzlich erfasst' });
  }
  for (const { habit, done, appName } of habits) {
    tasks.push({ title: habit.name, appId: habit.linkedAppId, area: area(habit.category), done, counted: true, state: done ? 'Erledigt' : 'Offen', info: [habit.description, appName].filter(Boolean).join(' · ') });
  }
  for (const task of tasksFor(plan, date)) {
    const done = logs.some(log => log.id === planTaskId(plan, task) && log.status === 'completed');
    tasks.push({ planTask: task, appId: task.appId, title: task.title, area: task.area, done, counted: !task.optional || done,
      state: done ? 'Erledigt' : task.optional ? 'Optional' : 'Offen', info: apps.find(app => app.id === task.appId)?.name || '' });
  }
  return { tasks, apps, resting: !sessions.length };
}
function progressMarkup(tasks) {
  const total = tasks.filter(task => task.counted).length;
  const done = tasks.filter(task => task.counted && task.done).length;
  return total ? '<div class="day-progress"><p>' + done + ' von ' + total + ' erledigt</p><progress value="' + done + '" max="' + total + '" aria-label="Erledigte Tagesaufgaben"></progress></div>' : '';
}
async function selectedSummary(plan, date, logs, dl) {
  const { tasks, apps, resting } = await dayOverview(plan, date, logs, dl);
  const week = plan ? weekNo(plan, date) : 0;
  const phase = plan && phaseAt(plan, week);
  const meta = esc(fmt(date)) + ' · KW ' + isoWeek(date) + (phase ? ' · Planwoche ' + week + ' · ' + esc(phase.phase.name) : '');
  const rows = tasks.map(task => `<details class="day-task area-${esc(task.area)}">
    <summary class="day-task-toggle"><span class="day-task-title">${esc(task.title)}</span><span class="day-task-state">${esc(task.state)}</span></summary>
    <div class="day-task-summary">
      ${task.summary ? `<p>${esc(task.summary)}</p>` : ''}
      ${task.info || !task.summary ? `<p class="mut">${esc(task.info || 'Keine Kurzbeschreibung vorhanden.')}</p>` : ''}
      ${task.appId && task.appId !== 'none' ? appLink(apps, task.appId) : ''}
    </div>
  </details>`).join('');
  return '<section class="card selected-day" aria-label="Ausgewählter Tag"><p class="mut">' + meta + '</p><h2>' + (date === today() ? 'Heute' : esc(fmt(date))) + '</h2>' + progressMarkup(tasks)
    + (resting ? '<p class="mut"><b>Ruhetag</b> · Keine Trainingseinheit geplant.</p>' : '') + rows
    + '<a class="btn day-details-link" href="#/tag?date=' + date + '&amp;from=plaene">Tagesdetails öffnen <span aria-hidden="true">→</span></a></section>';
}
const dateStatus = (sessions, plan, logs, date, dl) => {
  if (!sessions.length) return dl[MOVED]?.some(m => m.fromDate === date) ? 'moved' : logs.some(l => l.date === date && l.refKey?.startsWith('extra:')) ? 'completed' : 'rest';
  const states = sessions.map(s => status(plan, s, logs)?.status || 'open');
  if (states.every(x => x === 'completed')) return 'completed';
  if (states.every(x => x === 'not_done' || x === 'aborted')) return 'missed';
  if (sessions.some(s => s.movedFrom)) return 'moved';
  if (states.some(x => x !== 'open')) return 'partial';
  return 'planned';
};
const dayStatusText = { rest: 'Ruhetag', planned: 'Geplant', completed: 'Erledigt', missed: 'Ausgefallen', partial: 'Teilweise erledigt', moved: 'Verschoben' };
const statusMark = { rest: '–', planned: '○', completed: '✓', missed: '!', partial: '◐', moved: '↗' };
const actionButton = (action, id, label, cls = '') => `<button class="btn ${cls}" data-t="${action}" data-id="${esc(id)}">${label}</button>`;

async function renderWeek(plan, date, weekStart, logs, dl) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const habits = await Promise.all(days.map(d => ctx.habitsDue(d)));
  return `<section class="plan-week" aria-label="Wochenübersicht">
    <div class="plan-week-head"><div><h2>Wochenübersicht</h2><p class="mut">Kalenderwoche ${String(isoWeek(weekStart)).padStart(2, '0')}${plan ? ` · Planwoche ${weekNo(plan, date) < 1 ? 'vor Start' : Math.min(weekNo(plan, date), totalWeeks(plan))} von ${totalWeeks(plan)}` : ''}</p></div>
      <div class="plan-week-nav"><button class="mini" data-t="week-prev" aria-label="Vorherige Woche">‹</button><button class="mini wide" data-t="week-today">Heute</button><button class="mini" data-t="week-next" aria-label="Nächste Woche">›</button></div></div>
    <div class="plan-week-grid">${days.map((d, index) => {
      const ss = plan ? sessionsOn(plan, d, dl) : [], state = dateStatus(ss, plan, logs, d, dl), selected = d === date, isToday = d === today();
      const label = parseInt(d.slice(-2), 10), short = new Date(`${d}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'short' });
      const areas = new Set([...habits[index].map(task => area(task.habit.category)), ...tasksFor(plan, d).map(task => task.area)]);
      if (ss.length || logs.some(log => log.date === d && log.refKey?.startsWith('extra:'))) areas.add('fitness');
      const dots = Object.entries(areasByName).filter(([key]) => areas.has(key)).map(([key, name]) => '<i class="area-dot area-' + key + '" role="img" aria-label="' + name + '"></i>').join('');
      return `<button type="button" class="plan-day ${selected ? 'selected' : ''} ${isToday ? 'today' : ''} state-${state}" data-t="select-day" data-date="${d}" aria-pressed="${selected}"><span class="plan-day-name">${short}</span><b>${label}</b><span class="plan-day-mark" aria-label="${dayStatusText[state]}">${statusMark[state]}</span><span class="area-dots">${dots}</span></button>`;
    }).join('')}</div>
    <div class="plan-legend"><span>○ Geplant</span><span>✓ Erledigt</span><span>! Ausgefallen</span><span>↗ Verschoben</span><span>– Ruhetag</span></div>
    <div class="plan-legend">${Object.entries(areasByName).map(([key, name]) => '<span><i class="area-dot area-' + key + '" aria-hidden="true"></i> ' + name + '</span>').join('')}</div>
  </section>`;
}

async function renderSelectedDay(plan, date, logs, dl, readOnly = false) {
  const sessions = sessionsOn(plan, date, dl), apps = await listApps();
  const wk = weekNo(plan, date), ph = wk >= 1 ? phaseAt(plan, wk) : null;
  const header = `<div class="plan-day-detail-head"><div><p class="mut">${fmt(date)} · Kalenderwoche ${isoWeek(date)}</p><h2>${date === today() ? 'Heute' : 'Tagesdetails'}</h2></div><span class="plan-day-phase">${wk < 1 ? 'Vor Planstart' : !ph ? 'Plan beendet' : `Planwoche ${wk} · ${esc(ph.phase.name)}`}</span></div>`;
  if (!sessions.length) return `<section class="card plan-day-detail">${header}<div class="plan-rest"><b>Ruhetag</b><p class="mut">Für diesen Tag ist keine Einheit geplant. Erholung gehört zum Trainingsrhythmus.</p></div></section>`;
  const items = sessions.map(s => {
    const w = s.workout, log = status(plan, s, logs), app = apps.find(a => a.id === w.app?.appId), url = appUrl(app);
    const state = logState(log);
    return `<article class="plan-session workout-group"><div class="plan-session-top"><div><h3>${esc(w.name)}</h3><p class="mut">${w.durationMin} Min · ${esc(w.summary || '')}${s.optional ? ' · optional' : ''}${s.movedFrom ? ` · verschoben vom ${fmt(s.movedFrom)}` : ''}</p></div><span class="plan-session-status ${log?.status === 'completed' ? 'is-done' : ''}">${esc(state)}</span></div>
      ${w.app?.appId && w.app.appId !== 'none' ? `<div class="plan-session-app"><span>Durchführung: <b>${esc(app?.name || w.app.appId)}</b>${w.app.workoutName ? ` · ${esc(w.app.workoutName)}` : ''}</span>${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">App öffnen</a>` : ''}</div>` : ''}
      ${workoutNotes(plan, w, apps)}<details><summary>Ablauf</summary><ol class="workout-steps">${w.blocks.map(b => `<li>${esc(blockTxt(b))}</li>`).join('')}</ol></details>
      <div class="plan-session-actions">${log?.replacementActivity ? removeActivityButton(log, readOnly) : readOnly || date > today() ? '' : log ? `<span class="mut">${esc(ST[log.status] || 'Rückmeldung')} gespeichert</span><button class="mini" data-t="day-undo" data-date="${date}" data-key="${esc(s.refKey)}">Rückmeldung ändern</button>` : `<button class="mini" data-t="day-done" data-date="${date}" data-key="${esc(s.refKey)}">✓ Erledigt</button><button class="mini" data-t="day-miss" data-date="${date}" data-key="${esc(s.refKey)}">Ausgefallen</button>`}
      ${!readOnly && !log ? `<details class="plan-move"><summary>Einheit verschieben</summary><form data-t-form="move" data-date="${date}" data-key="${esc(s.refKey)}" data-w="${esc(w.id)}" data-opt="${s.optional ? '1' : '0'}"><label>Neuer Tag<input type="date" name="toDate" min="${addDays(date, 1)}" value="${addDays(date, 1)}" required></label><button class="btn" type="submit">Verschieben</button></form></details>` : ''}</div>
      </article>`;
  }).join('');
  return `<section class="card plan-day-detail">${header}${items}</section>`;
}

function renderPlanCard(r, history = []) {
  const state = isClosedPlan(r) && r.status !== 'archived' ? 'completed' : planStatus(r), id = r.planId, p = r.plan;
  const controls = [];
  if (['planned', 'draft', 'paused'].includes(state)) controls.push(actionButton('act', id, state === 'paused' ? 'Fortsetzen' : 'Aktivieren', 'p'));
  if (state === 'active') controls.push(actionButton('pause', id, 'Pausieren'));
  if (['active', 'paused', 'planned'].includes(state)) {
    controls.push(actionButton('complete', id, 'Abschließen'));
    controls.push(actionButton('cancel', id, 'Abbrechen'));
  }
  if (!['archived', 'completed', 'cancelled'].includes(state)) controls.push(actionButton('editp', id, 'Bearbeiten'));
  if (state !== 'archived') controls.push(actionButton('arch', id, 'Archivieren'));
  else controls.push(actionButton('unarch', id, 'Wiederherstellen'));
  if (['completed', 'cancelled', 'archived'].includes(state)) controls.push(actionButton('reuse', id, 'Als neuen Plan wiederverwenden', 'p'));
  if (isClosedPlan(r) && historyEnd(r) >= p.startDate) {
    controls.push(`<a class="btn" href="${esc(historyHref(id, historyEnd(r)))}">Korrektur am abgeschlossenen Plan</a>`);
  }
  controls.push(actionButton('exp', id, 'Exportieren'));
  const historyView = history.length ? `<details class="plan-history"><summary>Revisionen und Verlauf (${history.length})</summary>${history.sort((a, b) => (b.revisionNumber || 0) - (a.revisionNumber || 0)).map(h => `<div class="plan-history-row"><span><b>Revision ${h.revisionNumber || h.plan?.revision || 1}</b><small>${(h.plan?.updatedAt || h.updatedAt) ? fmt((h.plan?.updatedAt || h.updatedAt).slice(0, 10)) : 'Zeitpunkt unbekannt'} · Archivierte Fassung</small></span><button class="mini" data-t="exp" data-id="${esc(h.planId)}">Export</button></div>`).join('')}</details>` : '';
  return `<article class="card plan-library-card"><div class="plan-library-title"><div><h3>${esc(p.planName)}</h3><p class="mut">Revision ${p.revision || 1} · ${totalWeeks(p)} Wochen · Start ${fmt(p.startDate)}</p></div><span class="plan-status status-${state}">${PLAN_STATUS[state] || state}</span></div>
    ${p.description ? `<p class="mut">${esc(p.description)}</p>` : ''}<div class="plan-actions">${controls.join('')}</div>${historyView}<details class="plan-delete"><summary>Plan endgültig löschen</summary><p class="mut">Die Planvorlage wird gelöscht. Zugehörige Trainingsprotokolle bleiben erhalten.</p>${actionButton('delp', id, 'Plan löschen', 'd')}</details></article>`;
}

export async function plansScreen() {
  if (gptOpen()) return gptScreen();
  if (st.imp) return importView();
  if (st.edit) return editPlanView();
  const rows = (await db.all('plans')).map(r => ({ ...r, plan: cleanPlan(r.plan) })).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  const act = rows.find(r => planStatus(r) === 'active' && !isClosedPlan(r));
  const revisionRecords = rows.filter(r => r.revisionOf || (r.status === 'archived' && /-r\d+$/.test(r.planId) && rows.some(x => x.planId === r.planId.replace(/-r\d+$/, ''))));
  const belongsToRevision = (record, planId) => (record.revisionOf || record.planId.replace(/-r\d+$/, '')) === planId;
  const visibleRows = rows.filter(r => !revisionRecords.includes(r));
  let main = `<section class="plans-intro"><h1>Pläne</h1><p class="mut">Dein Plan. Dein Rhythmus.</p></section>`;
  if (act) {
    const { logs, dl } = await load(act.planId), p = act.plan;
    const selected = st.selectedDate || today();
    if (!st.weekStart) st.weekStart = monday(selected);
    if (selected < st.weekStart || selected > addDays(st.weekStart, 6)) st.weekStart = monday(selected);
    const wk = weekNo(p, today()), ph = wk >= 1 ? phaseAt(p, wk) : null, progress = planProgress(p, today());
    const progressText = wk < 1 ? 'Startet demnächst' : !ph ? 'Planzeitraum abgeschlossen' : `Planwoche ${wk} von ${totalWeeks(p)}`;
    main += `<details class="card plan-active-card"><summary>${esc(p.planName)}</summary><div class="plan-active-top"><span class="plan-eyebrow">DEIN AKTIVER TRAININGSPLAN</span><span class="plan-status status-active">Aktiv</span></div><p class="mut">${esc(p.description || 'Dein aktueller Trainingsrhythmus.')}</p>${strategyMarkup(p)}<div class="plan-active-meta"><div><b>${progressText}</b><span>${totalWeeks(p)} Wochen Gesamtdauer</span></div><strong>${progress}%</strong></div><div class="plan-progress-track"><span style="width:${progress}%"></span></div>
      <div class="plan-actions"><button class="btn" data-g="open">Mit ChatGPT planen</button></div>
      <details class="plan-manage"><summary>Plan verwalten</summary><div class="plan-actions">${actionButton('editp', act.planId, 'Plan bearbeiten')}${actionButton('pause', act.planId, 'Pausieren')}${actionButton('complete', act.planId, 'Abschließen')}${actionButton('cancel', act.planId, 'Abbrechen')}${actionButton('exp', act.planId, 'Exportieren')}</div>${revisionRecords.filter(h => belongsToRevision(h, act.planId)).length ? `<div class="plan-history"><b>Frühere Revisionen</b>${revisionRecords.filter(h => belongsToRevision(h, act.planId)).sort((a, b) => (b.revisionNumber || 0) - (a.revisionNumber || 0)).map(h => `<div class="plan-history-row"><span><b>Revision ${h.revisionNumber || h.plan?.revision || 1}</b><small>${h.updatedAt ? fmt(h.updatedAt.slice(0, 10)) : 'Zeitpunkt unbekannt'} · Archivierte Fassung</small></span><button class="mini" data-t="exp" data-id="${esc(h.planId)}">Export</button></div>`).join('')}</div>` : ''}</details>`;

    main += '</details>';
    main += await renderWeek(p, selected, st.weekStart, logs, dl);
    main += await selectedSummary(p, selected, logs, dl);
    const phases = p.phases.map((phx, i, a) => { const start = 1 + a.slice(0, i).reduce((sum, x) => sum + x.durationWeeks, 0), [f, t] = phaseDates(p, start, phx.durationWeeks); return `<div class="plan-phase-row"><b>${esc(phx.name)}</b><span>${phx.durationWeeks} Wochen · ${fmt(f)} bis ${fmt(t)}</span><small>${esc(phx.description || '')}</small></div>`; }).join('');
    main += `<details class="card plan-phases"><summary>Gesamten Trainingsplan ansehen</summary>${phases}</details>`;
  } else {
    main += await renderWeek(null, st.selectedDate || today(), st.weekStart || monday(today()), [], {});
    main += await selectedSummary(null, st.selectedDate || today(), [], {});
    main += `<section class="card plan-empty"><span class="plan-eyebrow">DEIN TRAININGSBEREICH</span><h2>Noch kein aktiver Trainingsplan</h2><p class="mut">Importiere einen vorhandenen Plan oder erstelle mit ChatGPT einen passenden Trainingsplan. Gespeicherte Pläne bleiben darunter verfügbar.</p><div class="plan-actions">${actionButton('imp-new', '', 'Plan importieren', 'p')}<button class="btn" data-g="open">Mit ChatGPT erstellen</button></div></section>`;
  }
  const others = visibleRows.filter(r => r.planId !== act?.planId);
  main += `<section class="plan-library"><div class="plan-section-head"><div><h2>Deine Trainingspläne</h2><p class="mut">Weitere Pläne, frühere Phasen und Revisionen</p></div><button class="mini" data-t="imp-new" aria-label="Trainingsplan importieren">＋</button></div>
    ${others.length ? others.map(r => renderPlanCard(r, revisionRecords.filter(h => belongsToRevision(h, r.planId)))).join('') : `<div class="card plan-library-empty"><p class="mut">Noch keine weiteren Trainingspläne gespeichert.</p></div>`}</section>`;
  const prune = `<details class="card plan-prune"><summary>Alte Trainingsprotokolle bereinigen</summary><p class="mut">Entfernt nur Protokolleinträge älter als der gewählte Zeitraum. Empfehlung: vorher in den Einstellungen sichern.</p><label for="plPrune">Behalten</label><select id="plPrune"><option value="180">Letzte 6 Monate</option><option value="365" selected>Letzte 12 Monate</option><option value="730">Letzte 24 Monate</option></select><button class="btn d" data-t="prune-logs">Ältere Protokolleinträge löschen</button></details>`;
  return `${main}${prune}`;
}

// Bearbeitungsansicht für bestehende Pläne (F1). Validiert über validatePlan, archiviert die alte Fassung.
async function editPlanView() {
  const e = st.edit, p = e.plan, apps = await listApps();
  const intOpts = [['very_light', 'Sehr leicht'], ['light', 'Leicht'], ['medium', 'Mittel'], ['hard', 'Anstrengend'], ['very_hard', 'Sehr anstrengend']];
  const appOpts = [['none', 'Selbstgeführt (keine App)'], ...apps.map(a => [a.id, a.name])];
  return `<h1>Plan bearbeiten</h1>
  ${e.errors?.length ? `<div class="card"><h2>Änderungen können noch nicht gespeichert werden</h2><ul>${e.errors.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  <form data-t-form="editplan">
    <div class="card"><h2>Grunddaten</h2>
      <label for="epName">Planname</label><input id="epName" name="planName" value="${esc(p.planName)}" maxlength="80">
      <label for="epDesc">Beschreibung</label><textarea id="epDesc" name="description">${esc(p.description || '')}</textarea>
      <label for="epStart">Startdatum (JJJJ-MM-TT)</label><input id="epStart" name="startDate" type="date" value="${esc(p.startDate)}">
      <label for="epSum">Änderungsnotiz für die Historie</label><input id="epSum" name="changeSummary" value="${esc(e.summary || '')}" placeholder="z. B. Dauer angepasst">
    </div>
    <div class="card"><h2>Phasen</h2>
      ${p.phases.map((ph, i) => `<div class="plan-edit-item"><label for="epPhN${i}">Phase ${i + 1}: Name</label><input id="epPhN${i}" name="ph_${i}_name" value="${esc(ph.name)}"><label for="epPhW${i}">Dauer in Wochen (1–52)</label><input id="epPhW${i}" name="ph_${i}_weeks" type="number" min="1" max="52" value="${ph.durationWeeks}"></div>`).join('')}
    </div>
    <div class="card"><h2>Einheiten</h2>
      ${p.workouts.map((w, i) => `<div class="plan-edit-item"><label for="epWN${i}">Einheit ${i + 1}: Name</label><input id="epWN${i}" name="w_${i}_name" value="${esc(w.name)}">
        <div class="row"><div><label for="epWD${i}">Dauer (Min)</label><input id="epWD${i}" name="w_${i}_min" type="number" min="1" max="300" value="${w.durationMin}"></div>
        <div><label for="epWI${i}">Intensität</label><select id="epWI${i}" name="w_${i}_int">${w.intensity ? '' : '<option value="">Ohne Angabe</option>'}${intOpts.map(([k, l]) => `<option value="${k}" ${w.intensity === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
        <label for="epWS${i}">Kurzbeschreibung</label><input id="epWS${i}" name="w_${i}_sum" value="${esc(w.summary || '')}">
        <label for="epWA${i}">App</label><select id="epWA${i}" name="w_${i}_app">${w.app?.appId && !appOpts.some(([id]) => id === w.app.appId) ? `<option value="${esc(w.app.appId)}" selected>${esc(w.app.appId)}</option>` : ''}${appOpts.map(([k, l]) => `<option value="${esc(k)}" ${(w.app?.appId || 'none') === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
        <label for="epWAn${i}">Workout-Name in der App (optional)</label><input id="epWAn${i}" name="w_${i}_appName" value="${esc(w.app?.workoutName || '')}"></div>`).join('')}
    </div>
    <button class="btn p" type="submit">Änderungen prüfen und speichern</button>
    <button class="btn" type="button" data-t="editp-cancel">Abbrechen</button>
  </form>`;
}

const diffHtml = (a, b) => {
  const an = new Map(a.workouts.map(w => [w.id, w.name])), bn = new Map(b.workouts.map(w => [w.id, w.name]));
  const add = [...bn].filter(([k]) => !an.has(k)).map(x => x[1]), del = [...an].filter(([k]) => !bn.has(k)).map(x => x[1]);
  return `<h2>Änderungen gegenüber Revision ${a.revision || 1}</h2><p class="mut">Wochen: ${totalWeeks(a)} → ${totalWeeks(b)} · Phasen: ${a.phases.length} → ${b.phases.length}${add.length ? `<br>Neue Einheiten: ${add.map(esc).join(', ')}` : ''}${del.length ? `<br>Entfallende Einheiten: ${del.map(esc).join(', ')}` : ''}</p><p class="mut">Unverändert bleiben: Profil, Alltagsroutine, Gewohnheiten, Wiegetage und dein Trainingsprotokoll.</p>`;
};
async function importView() {
  const i = st.imp, ex = i.plan && (await db.all('plans')).find(r => r.planId === i.plan.planId);
  const closed = isClosedPlan(ex);
  const historyBlocked = ex && !closed && !i.errors?.length && !await canReplace(ex.plan, i.plan);
  let body = '';
  if (i.errors) body = i.errors.length ? `<div class="card"><h2>Der Plan kann nicht importiert werden</h2><ul>${i.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul><p class="mut">Gib die Meldungen an ChatGPT zurück und bitte um eine korrigierte Fassung.</p></div>`
    : (() => { const p = i.plan, rev = p.revision || 1, newer = ex && rev > (ex.plan.revision || 1);
      return `<div class="card"><h2>${esc(p.planName)}</h2><p class="mut">${esc(p.description || '')}<br>Revision ${rev} · Start ${fmt(p.startDate)} · ${totalWeeks(p)} Wochen · ${p.phases.length} Phasen · ${p.workouts.length} Einheiten${p.profile && Object.keys(p.profile).length ? '<br>Körperdaten im Plan werden nicht gespeichert.' : ''}</p>
      ${i.warnings.length ? `<p class="mut">Hinweise:</p><ul>${i.warnings.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}${ex ? diffHtml(ex.plan, p) : ''}${p.changeLog?.length ? `<h2>Beschreibung der Änderung</h2>${p.changeLog.slice(-2).map(c => `<p>${esc(c.summary)}</p>`).join('')}` : ''}<h2>Vorschau (erste 7 Tage)</h2>${preview(p, monday(p.startDate), 7, [], {})}</div>
      ${ex ? `<div class="card"><p>Ein Plan mit dieser ID ist schon gespeichert (Revision ${ex.plan.revision || 1}).</p>${closed ? '<p>Dieser Plan ist abgeschlossen. Die Fassung kann als neuer Plan hinzugefügt werden.</p>' : historyBlocked ? '<p>Diese Revision würde die bisherige Planung oder protokollierte Einheiten verändern. Überarbeite nur die verbleibenden Maßnahmen.</p>' : newer ? `<button class="btn p" data-t="imp-go" data-m="replace">Ersetzen (Revision ${ex.plan.revision || 1} → ${rev})</button>` : '<p class="mut">Zum Ersetzen muss die Revision höher sein.</p>'}<button class="btn" data-t="imp-go" data-m="add">Als neuen Plan hinzufügen</button></div>`
        : '<button class="btn p" data-t="imp-go" data-m="new">Plan speichern</button>'}`; })();
  return `<h1>Plan importieren</h1><div class="card"><label for="plFile">JSON-Datei wählen</label><input id="plFile" type="file" accept="application/json,.json">
  <label for="plText">oder JSON hier einfügen</label><textarea id="plText" rows="6">${esc(i.text)}</textarea><button class="btn p" data-t="imp-check">Prüfen</button><button class="btn" data-t="imp-cancel">Abbrechen</button></div>${body}`;
}
async function canReplace(previous, next, manual = false) {
  const logs = (await db.all('sessionLogs')).filter(log => log.planId === previous.planId);
  const adjustments = (await db.all('adaptationLog')).filter(item => item.planId === previous.planId);
  const date = today();
  if (manual && previous.startDate >= date && next.startDate >= date && !logs.length && !adjustments.length) return true;
  return preservesPlanHistory(previous, next, logs, adjustments, date);
}
async function routineConflicts(plan) {
  const byDate = new Map(), errors = [];
  for (const task of personal(plan)?.tasks || []) {
    if (!['nutrition', 'health'].includes(task.area)) continue;
    if (!byDate.has(task.date)) byDate.set(task.date, await ctx.habitsDue(task.date));
    const routine = matchingRoutine(task, byDate.get(task.date));
    if (routine) errors.push(`„${task.title}“ am ${fmt(task.date)} ist bereits als Routine „${routine.name}“ vorgesehen. Entferne die doppelte Aufgabe aus dem Plan-JSON.`);
  }
  return errors;
}
async function reusePlan(rec) {
  const source = rec.plan, date = today();
  const invalid = validatePlan(source).errors;
  if (invalid.length) return ctx.toast('Vorlage kann nicht übernommen werden. ' + invalid[0]);
  let copy = copyForStart(source, date);
  // Ein Start mitten in der Woche verkürzt den verfügbaren Planzeitraum.
  if (validatePlan(copy).errors.length) {
    const nextMonday = addDays(monday(date), 7);
    if (!confirm('Bei einem Start heute lägen Termine nach dem Planende. Den neuen Plan am ' + fmt(nextMonday) + ' beginnen und alle Termine erhalten?')) return;
    copy = copyForStart(source, nextMonday);
  }
  copy.planId = rec.planId.slice(0, 42) + '-reuse-' + Date.now().toString(36);
  copy.planName += ' (neue Phase)';
  copy.revision = 1;
  copy.updatedAt = new Date().toISOString();
  copy.changeLog = [...(copy.changeLog || []), { revision: 1, date, summary: 'Als neue Planphase aus „' + source.planName + '“ übernommen.' }];
  const errors = validatePlan(copy).errors;
  if (!errors.length) errors.push(...await routineConflicts(copy));
  if (errors.length) return ctx.toast('Kopie nicht gespeichert. ' + errors[0]);
  await db.put('plans', { planId: copy.planId, status: 'planned', sourcePlanId: rec.planId, updatedAt: copy.updatedAt, plan: copy });
  ctx.toast('Als neuer geplanter Trainingsplan angelegt. Die bisherige Historie bleibt erhalten.');
}
async function check(text) {
  let plan, errors;
  text = text.replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  try { plan = cleanPlan(JSON.parse(text)); ({ errors, warnings: st.warn } = validatePlan(plan)); } catch (e) { errors = [`Das ist kein gültiges JSON (${e.message}).`]; st.warn = []; }
  if (!errors.length) errors = await routineConflicts(plan);
  st.imp = { text, plan, errors, warnings: st.warn };
}

const meta = k => db.get('meta', k).then(m => m?.value);
async function saveLog(plan, s, v) {
  if (!s || s.date > today()) throw new Error('Rückmeldungen sind erst ab dem Trainingstag möglich.');
  const rec = { id: logId(plan, s), planId: plan.planId, date: s.date, refKey: s.refKey, workoutId: s.workout.id, status: v.status, plannedDurationMin: s.workout.durationMin, loggedAt: new Date().toISOString() };
  if (s.track) rec.trackId = s.track.id; if (v.effort) rec.effort = v.effort; if (v.minutes) rec.actualDurationMin = v.minutes; if (v.comment) rec.comment = v.comment;
  if (v.status === 'not_done' || v.status === 'aborted') rec.reason = 'other';
  await db.put('sessionLogs', rec);
}

export async function dayScreen(hab = '', routine = null, date = today(), fromPlans = false, options = {}) {
  if (options.historyPlan) return closedDayScreen(options.historyPlan, date);
  const back = fromPlans ? '<a href="#/plaene">← Zur Wochenplanung</a>' : '<a href="#/heute">← Zur Übersicht</a>';
  const reminder = '';
  const rec = (await db.all('plans')).find(r => r.status === 'active' && !isClosedPlan(r));
  const heading = date === today() ? 'Heute im Detail' : 'Tagesdetails';
  const dayData = rec ? await load(rec.planId) : { logs: [], dl: {} };
  const { tasks } = await dayOverview(rec?.plan, date, dayData.logs, dayData.dl);
  const phase = rec && phaseAt(rec.plan, weekNo(rec.plan, date));
  const nutrition = personal(rec?.plan)?.phases?.find(item => item.phaseId === phase?.phase.id)?.strategies?.nutrition;
  const habits = typeof hab === 'function' ? await hab(nutrition) : hab;
  const planned = rec && (tasks.some(task => task.planTask) || personal(rec.plan)?.impulses?.some(item => item.date === date))
    ? taskDetails(rec.plan, tasks, date, await listApps()) : '';
  let head = `<p>${back}</p><h1>${heading}</h1><p class="mut">${fmt(date)}</p>${progressMarkup(tasks)}<h2 class="sec">Training</h2>`;
  const followingTasks = habits + planned;
  if (!rec) return head + '<div class="card">Noch kein aktiver Plan. <a href="#/plaene">Zu den Plänen</a></div>' + followingTasks;
  const plan = rec.plan, d = date, wk = weekNo(plan, d), { logs, dl } = dayData, apps = await listApps(), ph = wk >= 1 && phaseAt(plan, wk);
  const activity = await activitySection(rec, date, logs, dl, options.openActivity);
  if (date !== today()) return head + await renderSelectedDay(plan, date, logs, dl) + activity + followingTasks;
  head += `<p class="mut">${esc(plan.planName)}</p>`;
  if (wk < 1) head += `<div class="card"><h2>Dein Plan startet am ${fmt(plan.startDate)}</h2></div>`;
  else if (!ph) return `${head}<div class="card"><h2>Plan abgeschlossen</h2><p class="mut">Du hast alle Wochen dieses Plans hinter dir. Importiere einen neuen oder überarbeiteten Plan.</p><a class="btn p" href="#/plaene">Zu den Plänen</a></div>${followingTasks}${reminder}`;
  else if (ph.phase.gate && !(await meta(`gate:${plan.planId}:${ph.phase.id}`))) return `${head}<div class="card"><h2>Vor Phase „${esc(ph.phase.name)}“</h2><p>${esc(ph.phase.gate.message)}</p><p class="mut">MoveHub prüft das nicht. Bestätige erst, wenn es für dich passt.</p><button class="btn p" data-t="gate" data-id="${esc(ph.phase.id)}">Gelesen, weiter</button></div>${followingTasks}${reminder}`;
  for (const p of evaluate(plan, logs.filter(log => !isPlanTaskLog(log)), await db.all('adaptationLog'), d, new Date().toISOString())) await db.put('adaptationLog', p);
  const fxTxt = (e) => e.type === 'delay_steps' ? (e.delta > 0 ? 'Die nächste Steigerung rückt nach hinten.' : 'Du holst eine Stufe auf.') : e.type === 'skip_session' ? `Die Einheit am ${fmt(e.fromDate)} entfällt.` : e.type === 'move_session' ? `Einheit verschoben: ${fmt(e.fromDate)} → ${fmt(e.toDate)}.` : '';
  const props = (await db.all('adaptationLog')).filter(a => a.planId === plan.planId && a.status === 'proposed').map(a => `<div class="card"><h2>Vorschlag zur Planänderung</h2><p>${esc(a.reason)}</p><p class="mut">${a.effects.map(fxTxt).join(' ')}</p><div class="bar"><button class="btn p" data-t="prop-yes" data-id="${esc(a.id)}">Annehmen</button><button class="btn" data-t="prop-no" data-id="${esc(a.id)}">Ablehnen</button></div></div>`).join('');
  const ss = wk >= 1 ? sessionsOn(plan, d, dl) : [];
  const blockedDates = new Set(); for (let i = 1; i <= 7; i++) if (sessionsOn(plan, addDays(d, i), dl).length) blockedDates.add(addDays(d, i));
  const suggestions = suggestDays(routine, addDays(d, 1), 7, blockedDates);
  const bestDay = suggestions[0]?.date || addDays(d, 1);
  let missed = ''; for (let i = 1; i <= 3 && wk >= 1; i++) for (const m of sessionsOn(plan, addDays(d, -i), dl)) if (!m.optional && !status(plan, m, logs)) missed += `<div class="card"><h2>Nicht eingetragen</h2><p>${esc(m.workout.name)} am ${fmt(m.date)}</p><button class="btn" data-t="miss" data-key="${esc(m.refKey)}" data-d="${m.date}">Als nicht erledigt eintragen</button></div>`;
  const card = s => {
    const w = s.workout, l = status(plan, s, logs), app = w.app?.appId !== 'none' && apps.find(a => a.id === w.app?.appId), url = app && (safe(app.launchUrl) ? app.launchUrl : safe(app.fallbackUrl) ? app.fallbackUrl : '');
    const f = `<form data-t-form="log" data-key="${esc(s.refKey)}"><select name="status">${Object.entries(ST).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
      <select name="effort"><option value="">Belastung wählen</option>${Object.entries(EF).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
      <input name="minutes" type="number" inputmode="numeric" min="1" placeholder="Tatsächliche Minuten (optional)">
      <textarea name="comment" placeholder="Trainingsnotiz (optional)"></textarea><button class="btn p">Speichern</button></form>`;
    const moveBox = l ? '' : `<details><summary>Auf anderen Tag verschieben</summary>
      ${routine ? `<div class="info-box"><b>Vorschläge aus deiner Alltagsroutine</b>${suggestions.slice(0, 3).map(x => `<br><button class="linkbtn" type="button" data-t="move-quick" data-key="${esc(s.refKey)}" data-w="${esc(w.id)}" data-opt="${s.optional ? '1' : ''}" data-to="${x.date}">${fmt(x.date)} (${esc(x.reason)})</button>`).join('')}</div>` : '<p class="mut">Tipp: Hinterlege in den Einstellungen deine Alltagsroutine für passende Terminvorschläge.</p>'}
      <form data-t-form="move" data-key="${esc(s.refKey)}" data-w="${esc(w.id)}" data-opt="${s.optional ? '1' : ''}"><label>Neues Datum<input name="toDate" type="date" min="${addDays(d, 1)}" value="${bestDay}"></label><button class="btn" type="submit">Einheit verschieben</button></form></details>`;
    return `<div class="card workout-group"><div class="h"><h2>${esc(w.name)}</h2><span class="mut">${w.durationMin} Min</span></div><p class="mut">${esc(w.summary || '')}${s.optional ? ' (optional)' : ''}${s.movedFrom ? ` · verschoben vom ${fmt(s.movedFrom)}` : ''}</p>
      ${w.app?.appId && w.app.appId !== 'none' ? `<p>App: <b>${esc(app?.name || w.app.appId)}</b>${w.app.workoutName ? `<br>Suche dort nach: <b>${esc(w.app.workoutName)}</b></p><button class="btn" data-t="copy" data-v="${esc(w.app.workoutName)}">Workout-Namen kopieren</button>` : `${w.app.note ? `<br><span class="mut">${esc(w.app.note)}</span>` : ''}</p>`}${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${esc(app.name)} öffnen</a>` : ''}` : ''}
      ${workoutNotes(plan, w, apps)}<details><summary><b>Ablauf</b></summary><ol class="workout-steps">${w.blocks.map(b => `<li>${esc(blockTxt(b))}</li>`).join('')}</ol></details>
      ${l ? `<p><b>${esc(logState(l))}</b>${l.effort ? ' · ' + EF[l.effort] : ''}${l.comment ? '<br>' + esc(l.comment) : ''}</p>${l.replacementActivity ? removeActivityButton(l) : `<button class="btn" data-t="undo" data-key="${esc(s.refKey)}">Rückmeldung ändern</button>`}`
        : `<div class="bar">${['light', 'medium', 'hard'].map(e => `<button class="btn" data-t="quick" data-key="${esc(s.refKey)}" data-e="${e}">Erledigt, ${EF[e]}</button>`).join('')}</div><details><summary>Ausführliche Rückmeldung</summary>${f}</details>${moveBox}`}</div>`;
  };
  let next = '';
  for (let i = 1; i <= 28 && !ss.length; i++) { const n = sessionsOn(plan, addDays(d, i), dl); if (n.length) { next = `<div class="card"><h2>Als Nächstes</h2><p>${fmt(addDays(d, i))}: ${n.map(x => esc(x.workout.name)).join(', ')}</p></div>`; break; } }
  const mo = monday(d); let plannedN = 0, doneN = 0;
  for (let i = 0; i < 7; i++) sessionsOn(plan, addDays(mo, i), dl).filter(x => !x.optional).forEach(x => { plannedN++; if (status(plan, x, logs)?.status === 'completed') doneN++; });
  return `${head}${props}${missed}${ss.length ? ss.map(card).join('') : wk >= 1 ? '<div class="card"><h2>Heute ist Ruhetag</h2><p class="mut">Erholung gehört zum Training.</p></div>' : ''}${next}${activity}${followingTasks}
  <div class="card"><h2>Diese Woche</h2><p>${doneN} von ${plannedN} Einheiten erledigt</p><p class="mut">Ziele: ${plan.goals.map(g => esc(g.title)).join(' · ')}</p></div>${reminder}`;
}

function canRecordActivity(rec, date) {
  if (!rec || !/^\d{4}-\d{2}-\d{2}$/.test(date) || addDays(date, 0) !== date || date < rec.plan.startDate) return false;
  return date <= historyEnd(rec);
}

async function activitySection(rec, date, logs, dl, open = false) {
  const closed = isClosedPlan(rec);
  const entries = logs.filter(l => l.date === date && isExtraActivity(l));
  const rows = entries.map(l => `<article class="card plan-extra-session"><h3>${esc(activityName(l))}</h3>
    <p class="mut">Zusätzlich erfasst${l.actualDurationMin ? ' · ' + esc(l.actualDurationMin) + ' Min' : ''}${EF[l.effort] ? ' · ' + esc(EF[l.effort]) : ''}</p>
    ${(closed || rec.status === 'active') && date <= today() ? removeActivityButton(l, closed) : ''}</article>`).join('');
  if (!canRecordActivity(rec, date) || (!closed && rec.status !== 'active')) return rows;
  const sports = new Map();
  for (const sport of ['Tennis', 'Radfahren', ...(await ctx.otherSports?.() || '').split(/[,;\n]/)]) {
    const label = sport.trim();
    if (label && label.length <= 100 && !sports.has(label.toLowerCase())) sports.set(label.toLowerCase(), label);
  }
  const targets = sessionsOn(rec.plan, date, dl).filter(s => !status(rec.plan, s, logs));
  const title = closed ? 'Aktivität im abgeschlossenen Plan korrigieren' : 'Spontane Aktivität eintragen';
  return rows + `<details class="card plan-activity"${open ? ' open' : ''}><summary>${title}</summary>
    <form data-t-form="activity" data-plan="${esc(rec.planId)}" data-date="${esc(date)}" data-correct="${closed}">
      <label>Sportart<select name="sport">${Array.from(sports.values(), sport => `<option value="${esc(sport)}">${esc(sport)}</option>`).join('')}<option value="">Sonstiges</option></select></label>
      <label>Name bei Sonstiges<input name="customSport" maxlength="100"></label>
      <label>Dauer in Minuten (optional)<input name="minutes" type="number" min="1" max="1440" step="1"></label>
      <label>Belastung (optional)<select name="effort"><option value="">Keine Angabe</option>${Object.entries(EF).map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`).join('')}</select></label>
      <label>Zuordnung<select name="replaces"><option value="">Zusätzlich gemacht</option>${targets.map(s => `<option value="${esc(s.refKey)}">Ersetzt ${esc(s.workout.name)}</option>`).join('')}</select></label>
      <button class="btn p" type="submit">${closed ? 'Korrektur bestätigen' : 'Aktivität speichern'}</button>
    </form></details>`;
}

async function closedDayScreen(id, date) {
  const rec = await db.get('plans', id);
  if (!isClosedPlan(rec)) return '<h1>Kein abgeschlossener Plan geöffnet</h1><a href="#/plaene">Zu den Plänen</a>';
  const end = historyEnd(rec), start = rec.plan.startDate;
  const head = `<p><a href="#/plaene">← Zu den Plänen</a></p><h1>${esc(rec.plan.planName)}</h1>
    <p>Abgeschlossener Plan · ${fmt(date)}</p>`;
  if (end < start) return head + '<p>Für diesen Plan gibt es keinen vergangenen Plantag.</p>';
  const form = `<form class="card" data-t-form="history-date" data-plan="${esc(id)}">
    <label>Plantag wählen<input type="date" name="date" min="${esc(start)}" max="${esc(end)}" value="${esc(date)}" required></label>
    <button class="btn">Plantag anzeigen</button></form>`;
  if (!canRecordActivity(rec, date)) return head + form;
  const { logs, dl } = await load(id);
  return head + form + await renderSelectedDay(rec.plan, date, logs, dl, true) + await activitySection(rec, date, logs, dl);
}

async function saveActivity({ plan, date, correct }, fields) {
  const name = String(fields.get('sport') || fields.get('customSport') || '').trim();
  const minutesValue = fields.get('minutes'), minutes = Number(minutesValue);
  const effort = fields.get('effort'), target = fields.get('replaces');
  if (!name || name.length > 100) throw new Error('Bitte eine Sportart wählen oder eingeben.');
  if (minutesValue && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440)) throw new Error('Bitte eine gültige Dauer eingeben.');
  if (effort && !Object.hasOwn(EF, effort)) throw new Error('Bitte eine gültige Belastung wählen.');
  const correction = correct === 'true';
  if (correction && !confirm('Diese Aktivität im abgeschlossenen Plan speichern?')) return false;

  // Status, Verschiebungen und Eintrag in derselben Transaktion prüfen und schreiben.
  const database = await db.open();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(['plans', 'sessionLogs', 'adaptationLog'], 'readwrite');
    let problem;
    tx.oncomplete = () => resolve(true);
    tx.onabort = () => reject(problem || tx.error);
    const owner = tx.objectStore('plans').get(plan);
    const adaptations = tx.objectStore('adaptationLog').getAll();
    const logs = tx.objectStore('sessionLogs');
    adaptations.onsuccess = () => {
      try {
        const rec = owner.result;
        if (!canRecordActivity(rec, date) || (correction ? !isClosedPlan(rec) : rec.status !== 'active' || isClosedPlan(rec))) {
          throw new Error('Für diesen Plan und Tag ist der Eintrag nicht freigegeben.');
        }
        const common = { planId: plan, date, status: 'completed', loggedAt: new Date().toISOString(),
          ...(effort ? { effort } : {}), ...(minutesValue ? { actualDurationMin: minutes } : {}) };
        if (!target) {
          const refKey = 'extra:activity:' + crypto.randomUUID();
          logs.add({ ...common, refKey, id: logId(rec.plan, { date, refKey }), workoutId: 'activity', name });
          return;
        }
        const session = sessionsOn(rec.plan, date, delays(adaptations.result, plan)).find(s => s.refKey === target);
        if (!session) throw new Error('Die gewählte Einheit ist an diesem Tag nicht verfügbar.');
        problem = new Error('Für diese Einheit ist bereits eine Rückmeldung vorhanden oder der Ersatz konnte nicht gespeichert werden.');
        logs.add({ ...common, id: logId(rec.plan, session), refKey: session.refKey, workoutId: session.workout.id,
          plannedDurationMin: session.workout.durationMin, replacementActivity: name });
      } catch (error) {
        problem = error;
        tx.abort();
      }
    };
  });
}

async function activePlan() { const plan = (await db.all('plans')).find(r => r.status === 'active' && !isClosedPlan(r))?.plan; return cleanPlan(plan) || null; }
listen('click', 'plans', async e => {
  const el = e.target.closest('[data-t]'); if (!el || !ctx) return;
  const a = el.dataset.t, id = el.dataset.id;
  try {
    const plans = await db.all('plans'), rec = plans.find(r => r.planId === id);
    if (a === 'imp-new') st.imp = { text: '' };
    else if (a === 'imp-cancel') st.imp = null;
    else if (a === 'select-day') { st.selectedDate = el.dataset.date; st.weekStart = monday(st.selectedDate); }
    else if (a === 'week-prev' || a === 'week-next') { const base = st.weekStart || monday(today()); st.weekStart = addDays(base, a === 'week-prev' ? -7 : 7); st.selectedDate = st.weekStart; }
    else if (a === 'week-today') { st.selectedDate = today(); st.weekStart = monday(today()); }
    else if (a === 'editp' && rec && !isClosedPlan(rec)) {
      st.edit = { planId: id, plan: JSON.parse(JSON.stringify(rec.plan)), errors: [], summary: '' };
    }
    else if (a === 'editp-cancel') st.edit = null;
    else if (a === 'prune-logs') {
      const days = Number(document.getElementById('plPrune')?.value || 365), cutoff = addDays(today(), -days);
      const old = (await db.all('sessionLogs')).filter(l => !isPlanTaskLog(l) && l.date < cutoff);
      if (!old.length) return ctx.toast('Keine älteren Protokolleinträge vorhanden.');
      const closedIds = new Set(plans.filter(isClosedPlan).map(p => p.planId));
      const closedCount = old.filter(l => closedIds.has(l.planId)).length;
      if (!confirm(`${old.length} Protokolleinträge vor dem ${fmt(cutoff)} endgültig löschen?${closedCount ? '\nDavon ' + closedCount + ' aus abgeschlossenen Plänen.' : ''}\nEmpfehlung: vorher eine Sicherung erstellen.`)) return;
      for (const l of old) await db.del('sessionLogs', l.id);
      ctx.toast(`${old.length} Protokolleinträge gelöscht`);
    }
    else if (a === 'move-quick') {
      const p = await activePlan(), from = el.dataset.from || today();
      await moveSession(p, from, el.dataset.to, el.dataset.key, el.dataset.w, el.dataset.opt === '1');
      ctx.toast(`Einheit auf ${fmt(el.dataset.to)} verschoben`);
    }
    else if (a === 'imp-check') await check(document.getElementById('plText').value.trim());
    else if (a === 'imp-go') {
      const p = JSON.parse(JSON.stringify(st.imp.plan)), m = el.dataset.m, old = plans.find(r => r.planId === p.planId);
      if (!['new', 'add', 'replace'].includes(m) || (old && m === 'new') || (m === 'replace' && isClosedPlan(old))) {
        return ctx.toast('Der vorhandene Plan kann auf diesem Weg nicht überschrieben werden.');
      }
      if (m === 'replace' && (!old || (p.revision || 1) <= (old.plan.revision || 1) || !await canReplace(old.plan, p))) {
        ctx.toast('Revision kann die bisherige Planung oder das Protokoll nicht unverändert erhalten.');
        return;
      }
      if (m === 'replace' && !confirm(`Plan „${old.plan.planName}“ (Revision ${old.plan.revision || 1}) durch Revision ${p.revision || 1} ersetzen?\n\nDein Profil, deine Alltagsroutine, Gewohnheiten, Wiegetage und dein Trainingsprotokoll bleiben unverändert.`)) return;
      const conflicts = await routineConflicts(p);
      if (conflicts.length) {
        st.imp.errors = conflicts;
        await ctx.render();
        return;
      }
      if (m === 'add') { p.planId = `${p.planId.slice(0, 50)}-${Date.now().toString(36)}`; p.revision = 1; }
      p.profile = {}; // Körperdaten verwaltet das Profil in den Einstellungen, nicht der Plan
      if (m === 'replace') { const o = old.plan, aid = `${o.planId.slice(0, 48)}-r${o.revision || 1}`; if (!plans.some(r => r.planId === aid)) await db.put('plans', { planId: aid, revisionOf: old.planId, revisionNumber: o.revision || 1, status: 'archived', updatedAt: o.updatedAt, plan: { ...o, planId: aid, profile: {}, planName: `${o.planName} (Revision ${o.revision || 1})` } }); }
      await db.put('plans', { planId: p.planId, status: m === 'replace' ? old.status : 'planned', updatedAt: p.updatedAt, plan: p });
      st.imp = null; ctx.toast(m === 'replace' ? 'Plan ersetzt. Die alte Fassung ist als Revision archiviert.' : 'Plan gespeichert. Du kannst ihn bei Bedarf aktivieren.');
    } else if (a === 'act' && rec && !isClosedPlan(rec) && ['planned', 'draft', 'paused'].includes(planStatus(rec))) { for (const r of plans) if (planStatus(r) === 'active') await db.put('plans', { ...r, status: 'paused', pausedAt: new Date().toISOString() }); await db.put('plans', { ...rec, status: 'active', activatedAt: new Date().toISOString() }); }
    else if (a === 'pause' && rec && !isClosedPlan(rec)) await db.put('plans', { ...rec, status: 'paused', pausedAt: new Date().toISOString() });
    else if (a === 'complete' && rec && !isClosedPlan(rec)) { if (!confirm(`Trainingsplan „${rec.plan.planName}“ abschließen?`)) return; await db.put('plans', { ...rec, status: 'completed', completedAt: new Date().toISOString() }); }
    else if (a === 'cancel' && rec && !isClosedPlan(rec)) { if (!confirm(`Trainingsplan „${rec.plan.planName}“ abbrechen?`)) return; await db.put('plans', { ...rec, status: 'cancelled', cancelledAt: new Date().toISOString() }); }
    else if (a === 'arch') await db.put('plans', { ...rec, status: 'archived', archivedAt: new Date().toISOString() });
    else if (a === 'unarch' && rec?.status === 'archived') await db.put('plans', { ...rec, status: isClosedPlan(rec) ? 'completed' : 'planned' });
    else if (a === 'reuse') await reusePlan(rec);
    else if (a === 'exp') download(rec.plan, `${rec.planId}-r${rec.plan.revision || 1}.json`);
    else if (a === 'delp') { if (!confirm(`„${rec.plan.planName}“ löschen? Das Trainingsprotokoll bleibt erhalten.`)) return; await db.del('plans', id); }
    else if (a === 'gate') { const p = await activePlan(); await db.put('meta', { key: `gate:${p.planId}:${id}`, value: true }); }
    else if (a === 'copy') { await navigator.clipboard.writeText(el.dataset.v); return ctx.toast('Kopiert'); }
    else if (a === 'prop-yes' || a === 'prop-no') { const r = (await db.all('adaptationLog')).find(x => x.id === id); if (!r || isClosedPlan(await db.get('plans', r.planId))) return; await db.put('adaptationLog', { ...r, status: a === 'prop-yes' ? 'accepted' : 'rejected', decidedAt: new Date().toISOString() }); }
    else if (a === 'personal-done' || a === 'personal-undo') {
      const current = plans.find(record => record.status === 'active' && !isClosedPlan(record) && record.planId === el.dataset.plan);
      const date = el.dataset.date;
      const task = date <= today() && tasksFor(current?.plan, date).find(item => item.id === id);
      if (!current || !task) return;
      const key = planTaskId(current.plan, task);
      if (a === 'personal-undo') await db.del('sessionLogs', key);
      else await db.put('sessionLogs', { id: key, planId: current.planId, date, refKey: planTaskRef(task.id),
        status: 'completed', loggedAt: new Date().toISOString() });
    }
    else if (a === 'day-done' || a === 'day-miss' || a === 'day-undo') {
      const d = el.dataset.date;
      if (!d || d > today()) return;
      const p = await activePlan(), s = sessionsOn(p, d, delays(await db.all('adaptationLog'), p.planId)).find(x => x.refKey === el.dataset.key);
      if (s && a === 'day-undo') await db.del('sessionLogs', logId(p, s));
      else if (s) await saveLog(p, s, { status: a === 'day-done' ? 'completed' : 'not_done' });
    }
    else if (a === 'activity-remove') {
      const row = await db.get('sessionLogs', id);
      if (!row || (!isExtraActivity(row) && !row.replacementActivity)) return;
      const owner = plans.find(r => r.planId === row.planId);
      if (!owner || (owner.status !== 'active' && !isClosedPlan(owner))) return;
      const closed = isClosedPlan(owner);
      if (closed && el.dataset.correct !== 'true') return;
      if (!confirm(closed ? 'Diese Aktivität im abgeschlossenen Plan bewusst zurücknehmen?' : 'Diese Aktivität zurücknehmen?')) return;
      await db.del('sessionLogs', row.id);
    }
    else if (a === 'miss') { const p = await activePlan(), s = sessionsOn(p, el.dataset.d, delays(await db.all('adaptationLog'), p.planId)).find(x => x.refKey === el.dataset.key); await saveLog(p, s, { status: 'not_done' }); }
    else if (a === 'quick' || a === 'undo') {
      const p = await activePlan(), s = sessionsOn(p, today(), delays(await db.all('adaptationLog'), p.planId)).find(x => x.refKey === el.dataset.key);
      if (a === 'undo') await db.del('sessionLogs', logId(p, s)); else await saveLog(p, s, { status: 'completed', effort: el.dataset.e });
    }
    await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
const activitySubmissions = new WeakSet();
listen('submit', 'plans', async e => {
  const kind = e.target.dataset.tForm; if (!kind || !ctx) return; e.preventDefault();
  try {
    const f = new FormData(e.target);
    if (kind === 'activity') {
      if (activitySubmissions.has(e.target)) return;
      activitySubmissions.add(e.target);
      try {
        if (!await saveActivity(e.target.dataset, f)) return;
        ctx.toast('Aktivität gespeichert');
        await ctx.render();
      } finally {
        activitySubmissions.delete(e.target);
      }
      return;
    } else if (kind === 'history-date') {
      const date = f.get('date');
      const rec = await db.get('plans', e.target.dataset.plan);
      if (!isClosedPlan(rec) || !canRecordActivity(rec, date)) return ctx.toast('Wähle einen vergangenen oder heutigen Plantag.');
      location.hash = historyHref(rec.planId, date);
      return;
    } else if (kind === 'log') {
      const p = await activePlan(), s = sessionsOn(p, today(), delays(await db.all('adaptationLog'), p.planId)).find(x => x.refKey === e.target.dataset.key);
      await saveLog(p, s, { status: f.get('status'), effort: f.get('effort'), minutes: Number(f.get('minutes')) || null, comment: f.get('comment').trim() });
    } else if (kind === 'move') {
      const p = await activePlan(), toDate = f.get('toDate');
      const fromDate = e.target.dataset.date || today();
      if (!toDate || toDate <= fromDate) return ctx.toast('Bitte einen späteren Tag wählen.');
      await moveSession(p, fromDate, toDate, e.target.dataset.key, e.target.dataset.w, e.target.dataset.opt === '1');
      st.selectedDate = toDate; st.weekStart = monday(toDate);
      ctx.toast(`Einheit auf ${fmt(toDate)} verschoben`);
    } else if (kind === 'editplan' && st.edit) {
      const plans = await db.all('plans'), rec = plans.find(r => r.planId === st.edit.planId);
      if (!rec || isClosedPlan(rec)) return ctx.toast('Dieser Plan ist abgeschlossen.');
      const next = JSON.parse(JSON.stringify(rec.plan));
      next.planName = String(f.get('planName') || '').trim();
      next.description = String(f.get('description') || '').trim();
      next.startDate = String(f.get('startDate') || '').trim();
      next.phases.forEach((ph, i) => { ph.name = String(f.get(`ph_${i}_name`) || '').trim() || ph.name; ph.durationWeeks = Number(f.get(`ph_${i}_weeks`)) || ph.durationWeeks; });
      next.workouts.forEach((w, i) => {
        // Unveränderte optionale Felder bleiben auch bei Altplänen exakt wie gespeichert.
        const old = rec.plan.workouts[i], name = f.get(`w_${i}_name`);
        if (name && name !== old.name) w.name = name.trim() || old.name;
        w.durationMin = Number(f.get(`w_${i}_min`)) || w.durationMin;
        const intensity = f.get(`w_${i}_int`);
        if (intensity) w.intensity = intensity;
        const summary = String(f.get(`w_${i}_sum`) || '');
        if (summary !== (old.summary || '')) w.summary = summary.trim();
        const appId = String(f.get(`w_${i}_app`) || 'none'), appName = String(f.get(`w_${i}_appName`) || '');
        if (appId !== (old.app?.appId || 'none') || appName !== (old.app?.workoutName || '')) {
          w.app = { ...(w.app || {}), appId, workoutName: appId === 'none' ? null : (appName.trim() || null) };
        }
      });
      next.revision = (rec.plan.revision || 1) + 1;
      next.updatedAt = new Date().toISOString();
      next.profile = {};
      const summary = String(f.get('changeSummary') || '').trim() || 'In MoveHub bearbeitet';
      next.changeLog = [...(Array.isArray(next.changeLog) ? next.changeLog : []), { revision: next.revision, date: today(), summary }];
      const v = validatePlan(next);
      if (!v.errors.length && !await canReplace(rec.plan, next, true)) {
        v.errors.push('Die Änderung würde die bisherige Planung, eine Verschiebung oder ein Protokoll verändern. Ändere nur noch ausstehende Einheiten oder lege einen neuen Plan an.');
      }
      if (v.errors.length) { st.edit = { ...st.edit, plan: next, errors: v.errors, summary }; await ctx.render(); return; }
      const o = rec.plan, aid = `${o.planId.slice(0, 48)}-r${o.revision || 1}`;
      if (!plans.some(r => r.planId === aid)) await db.put('plans', { planId: aid, revisionOf: rec.planId, revisionNumber: o.revision || 1, status: 'archived', updatedAt: o.updatedAt, plan: { ...o, planId: aid, profile: {}, planName: `${o.planName} (Revision ${o.revision || 1})` } });
      await db.put('plans', { planId: next.planId, status: rec.status, updatedAt: next.updatedAt, plan: next });
      st.edit = null; ctx.toast('Plan aktualisiert. Die vorherige Fassung wurde archiviert.');
    }
    await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
listen('change', 'plans', async e => {
  if (e.target.id !== 'plFile' || !e.target.files[0] || !ctx) return;
  await check(await e.target.files[0].text()); await ctx.render();
});

// Gemeinsamer Plankontext für die Startseite (ohne Oberfläche). Erzeugt bei Bedarf auch neue Vorschläge.
export async function todaySummary(d) {
  const rec = (await db.all('plans')).find(r => r.status === 'active' && !isClosedPlan(r)); if (!rec) return null;
  const plan = cleanPlan(rec.plan), { logs, dl } = await load(plan.planId), wk = weekNo(plan, d), ph = wk >= 1 && phaseAt(plan, wk);
  for (const p of evaluate(plan, logs.filter(log => !isPlanTaskLog(log)), await db.all('adaptationLog'), d, new Date().toISOString())) await db.put('adaptationLog', p);
  const pending = (await db.all('adaptationLog')).filter(a => a.planId === plan.planId && a.status === 'proposed').length;
  const ss = ph ? sessionsOn(plan, d, dl) : [];
  const gate = ph && ph.phase.gate && !(await meta(`gate:${plan.planId}:${ph.phase.id}`)) ? ph.phase.gate.message : null;
  let next = null; for (let i = 1; i <= 28 && !next && wk >= 1 && ph; i++) { const n = sessionsOn(plan, addDays(d, i), dl); if (n.length) next = { date: addDays(d, i), name: n[0].workout.name }; }
  return { plan: cleanPlan(plan), logs: logs.map(stripLogHealth), wk, pending, gate: null, next, state: wk < 1 ? 'upcoming' : ph ? 'active' : 'ended', sessions: ss.map(s => ({ type: s.workout.type, name: s.workout.name, min: s.workout.durationMin, optional: s.optional, log: status(plan, s, logs) })) };
}

// Öffentliche Lesefunktionen für andere Module (nur Lesen, Eigentümer bleibt dieses Modul)
export const getLogs = async () => (await logsThroughToday()).filter(log => !isPlanTaskLog(log));
export const getAdaptations = async () => (await db.all('adaptationLog')).filter(a => !healthText.test(a.reason || ''));
export const activePlanData = async () => { const plan = (await db.all('plans')).find(r => r.status === 'active' && !isClosedPlan(r))?.plan; return cleanPlan(plan) || null; };
export async function progressSnapshot(date = today()) {
  const rec = (await db.all('plans')).find(r => r.status === 'active' && !isClosedPlan(r));
  if (!rec) return { plan: null, planned: 0, completed: 0, phase: '', week: 0 };
  const plan = cleanPlan(rec.plan), logs = (await getLogs()).filter(l => l.planId === plan.planId);
  const adapt = (await getAdaptations()).filter(a => a.planId === plan.planId), dl = delays(adapt, plan.planId);
  let planned = 0, completed = 0;
  if (date < plan.startDate) return { plan, planned: 0, completed: 0, phase: '', week: 0 };
  const end = date;
  for (let d = plan.startDate; d <= end; d = addDays(d, 1)) {
    const wk = weekNo(plan, d); if (wk < 1 || wk > totalWeeks(plan)) continue;
    for (const s of sessionsOn(plan, d, dl).filter(x => !x.optional)) {
      planned++;
      if (status(plan, s, logs)?.status === 'completed') completed++;
    }
  }
  const week = weekNo(plan, date), phase = week >= 1 ? phaseAt(plan, week)?.phase?.name || '' : '';
  return { plan, planned, completed, phase, week };
}
export async function completedPlanHistory() {
  return (await db.all('plans')).filter(r => r.status === 'completed')
    .map(r => ({ planId: r.planId, name: r.plan?.planName || r.planId, completedAt: r.completedAt || null, startDate: r.plan?.startDate || null }));
}
export const workoutNames = async () => Object.fromEntries((await db.all('plans')).flatMap(r => r.plan.workouts.map(w => [w.id, w.name])));
export async function aiContext() {
  const plan = await activePlan(); if (!plan) return { plan: null, logs: [], adapt: [], trackStates: [], planNow: '' };
  const d = today(), adapt = (await getAdaptations()).filter(a => a.planId === plan.planId);
  const dl = delays(adapt, plan.planId), wk = Math.max(1, weekNo(plan, d));
  const trackStates = (plan.progressionRules?.tracks || []).map(t => ({ id: t.id, name: t.name, step: effStep(t, wk, dl), total: t.steps.length, delay: dl[t.id] || 0 }));
  return { plan: cleanPlan(plan), logs: (await getLogs()).filter(l => l.planId === plan.planId), taskLogs: (await load(plan.planId)).logs.filter(isPlanTaskLog), adapt: adapt.filter(a => !healthText.test(a.reason || '')), trackStates, planNow: planNowText(plan, d) };
}

async function moveSession(plan, fromDate, toDate, refKey, workoutId, optional) {
  const id = `move|${fromDate}|${refKey}|${toDate}`;
  await db.put('adaptationLog', {
    id, planId: plan.planId, createdAt: new Date().toISOString(), decidedAt: new Date().toISOString(), status: 'accepted',
    ruleId: 'manual_reschedule', reason: `Einheit vom ${fmt(fromDate)} auf ${fmt(toDate)} verschoben.`,
    effects: [{ type: 'move_session', fromDate, toDate, refKey, workoutId, optional }],
  });
}

action('plans.delLog', async el => {
  try {
    const log = await db.get('sessionLogs', el.dataset.id);
    if (!log) return;
    const owner = await db.get('plans', log.planId);
    if (!confirm(isClosedPlan(owner) ? 'Diesen Eintrag aus einem abgeschlossenen Plan endgültig löschen?' : 'Diesen Protokolleintrag wirklich löschen?')) return;
    await db.del('sessionLogs', el.dataset.id); ctx.toast('Protokolleintrag gelöscht'); await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
