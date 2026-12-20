// Modul Trainingspläne: Seite „Pläne“, Import, Verwaltung, Tagesansicht, Rückmeldung, Vorschläge.
import * as db from '../../core/data/db.js';
import { download } from '../../core/data/backup.js';
import { today, addDays, monday, fmt } from '../../core/dates.js';
import { sessionsOn, weekNo, phaseAt, totalWeeks, delays, effStep, suggestDays, logId, phaseDates, planNowText } from './domain/calendar.js';
import { validatePlan } from './domain/validate.js';
import { evaluate } from './domain/progression.js';
import { listApps } from '../apps/index.js';
import { gptOpen, gptScreen } from '../ai/index.js';
import { esc, safe } from '../../core/format.js';
import { listen, action } from '../../core/events.js';
const ST = { completed: 'Erledigt', partial: 'Teilweise erledigt', not_done: 'Nicht erledigt', aborted: 'Abgebrochen' };
const EF = { very_light: 'sehr leicht', light: 'leicht', medium: 'mittel', hard: 'anstrengend', very_hard: 'sehr anstrengend' };
const KIND = { warmup: 'Aufwärmen', walk: 'Gehen', jog: 'Joggen', run: 'Laufen', recovery: 'Erholung', cooldown: 'Auslaufen', rest: 'Pause' };
let ctx, st = { imp: null, edit: null };
export const initTraining = c => { ctx = c; };
const dur = s => s % 60 === 0 ? `${s / 60} Min` : `${s} Sek.`;
const blockTxt = b => b.kind === 'group' ? `${b.repeat} × (${b.steps.map(blockTxt).join(' + ')})`
  : b.kind === 'exercise' ? `${b.name}: ${b.sets ? b.sets + ' × ' : ''}${b.reps ? b.reps + ' Wdh.' : b.holdSec ? b.holdSec + ' Sek. halten' : dur(b.durationSec)}${b.howTo ? ' – ' + b.howTo : ''}`
  : `${dur(b.durationSec)} ${b.label || KIND[b.kind]}`;
const load = async planId => ({ logs: (await db.all('sessionLogs')).filter(l => l.planId === planId), dl: delays(await db.all('adaptationLog'), planId) });
const status = (plan, s, logs) => logs.find(l => l.id === logId(plan, s));

function preview(plan, from, days, logs, dl) {
  const rows = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i), ss = sessionsOn(plan, d, dl);
    rows.push(`<div class="h"><span><b>${fmt(d)}</b></span><span class="mut">${ss.length ? ss.map(s => { const l = status(plan, s, logs); return `${esc(s.workout.name)} (${s.workout.durationMin} Min)${s.optional ? ' optional' : ''}${l ? ' · ' + ST[l.status] : ''}`; }).join('; ') : 'Ruhetag'}</span></div>`);
  }
  return rows.join('');
}

export async function plansScreen() {
  if (gptOpen()) return gptScreen();
  if (st.imp) return importView();
  if (st.edit) return editPlanView();
  const rows = (await db.all('plans')).sort((a, b) => (a.plan.planName).localeCompare(b.plan.planName));
  const btn = (a, id, t, c = '') => `<button class="btn ${c}" data-t="${a}" data-id="${esc(id)}">${t}</button>`;
  const card = r => `<div class="card"><div class="h"><h2>${esc(r.plan.planName)}</h2><span class="mut">${{ active: 'Aktiv', inactive: '', archived: 'Archiviert' }[r.status]}</span></div>
    <p class="mut">Revision ${r.plan.revision || 1} · Start ${fmt(r.plan.startDate)} · ${totalWeeks(r.plan)} Wochen</p>
    ${r.status === 'inactive' ? btn('act', r.planId, 'Als aktiven Plan festlegen', 'p') : ''}${r.status !== 'archived' ? btn('editp', r.planId, 'Plan bearbeiten') : ''}${r.status === 'archived' ? btn('unarch', r.planId, 'Wiederherstellen') : btn('arch', r.planId, 'Archivieren')}
    ${btn('exp', r.planId, 'Exportieren')}${btn('delp', r.planId, 'Löschen', 'd')}</div>`;
  const act = rows.find(r => r.status === 'active');
  let extra = '';
  if (act) {
    const { logs, dl } = await load(act.planId), p = act.plan;
    extra = `<div class="card"><h2>Die nächsten 14 Tage</h2>${preview(p, today(), 14, logs, dl)}</div>
    <details class="card"><summary><b>Ganzer Plan</b></summary>${p.phases.map((ph, i, a) => { const start = 1 + a.slice(0, i).reduce((s, x) => s + x.durationWeeks, 0), [f, t] = phaseDates(p, start, ph.durationWeeks); return `<p><b>${esc(ph.name)}</b> · ${ph.durationWeeks} Wochen<br><span class="mut">${fmt(f)} bis ${fmt(t)}. ${esc(ph.description)}</span></p>`; }).join('')}</details>`;
  }
  const prune = `<details class="card"><summary><b>Alte Trainingsprotokolle bereinigen</b></summary><p class="mut">Entfernt nur Protokolleinträge älter als der gewählte Zeitraum. Empfehlung: vorher in den Einstellungen sichern.</p><label for="plPrune">Behalten</label><select id="plPrune"><option value="180">Letzte 6 Monate</option><option value="365" selected>Letzte 12 Monate</option><option value="730">Letzte 24 Monate</option></select><button class="btn d" data-t="prune-logs">Ältere Protokolleinträge löschen</button></details>`;
  return `<h1>Trainingspläne</h1><button class="btn p" data-t="imp-new">Plan importieren</button><button class="btn" data-g="open">Mit ChatGPT erstellen oder anpassen</button>
  ${rows.length ? '' : '<div class="card"><p class="mut">Noch kein Plan. Importiere einen Plan als JSON-Datei oder per Einfügen.</p></div>'}${rows.map(card).join('')}${extra}${prune}`;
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
        <div><label for="epWI${i}">Intensität</label><select id="epWI${i}" name="w_${i}_int">${intOpts.map(([k, l]) => `<option value="${k}" ${w.intensity === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
        <label for="epWS${i}">Kurzbeschreibung</label><input id="epWS${i}" name="w_${i}_sum" value="${esc(w.summary || '')}">
        <label for="epWA${i}">App</label><select id="epWA${i}" name="w_${i}_app">${appOpts.map(([k, l]) => `<option value="${esc(k)}" ${(w.app?.appId || 'none') === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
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
  let body = '';
  if (i.errors) body = i.errors.length ? `<div class="card"><h2>Der Plan kann nicht importiert werden</h2><ul>${i.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul><p class="mut">Gib die Meldungen an ChatGPT zurück und bitte um eine korrigierte Fassung.</p></div>`
    : (() => { const p = i.plan, rev = p.revision || 1, newer = ex && rev > (ex.plan.revision || 1);
      return `<div class="card"><h2>${esc(p.planName)}</h2><p class="mut">${esc(p.description || '')}<br>Revision ${rev} · Start ${fmt(p.startDate)} · ${totalWeeks(p)} Wochen · ${p.phases.length} Phasen · ${p.workouts.length} Einheiten${p.profile && Object.keys(p.profile).length ? '<br>Körperdaten im Plan werden nicht gespeichert.' : ''}</p>
      ${i.warnings.length ? `<p class="mut">Hinweise:</p><ul>${i.warnings.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}${ex ? diffHtml(ex.plan, p) : ''}${p.changeLog?.length ? `<h2>Beschreibung der Änderung</h2>${p.changeLog.slice(-2).map(c => `<p>${esc(c.summary)}</p>`).join('')}` : ''}<h2>Vorschau (erste 7 Tage)</h2>${preview(p, monday(p.startDate), 7, [], {})}</div>
      ${ex ? `<div class="card"><p>Ein Plan mit dieser ID ist schon gespeichert (Revision ${ex.plan.revision || 1}).</p>${newer ? `<button class="btn p" data-t="imp-go" data-m="replace">Ersetzen (Revision ${ex.plan.revision || 1} → ${rev})</button>` : '<p class="mut">Zum Ersetzen muss die Revision höher sein.</p>'}<button class="btn" data-t="imp-go" data-m="add">Als neuen Plan hinzufügen</button></div>`
        : '<button class="btn p" data-t="imp-go" data-m="new">Plan speichern</button>'}`; })();
  return `<h1>Plan importieren</h1><div class="card"><label for="plFile">JSON-Datei wählen</label><input id="plFile" type="file" accept="application/json,.json">
  <label for="plText">oder JSON hier einfügen</label><textarea id="plText" rows="6">${esc(i.text)}</textarea><button class="btn p" data-t="imp-check">Prüfen</button><button class="btn" data-t="imp-cancel">Abbrechen</button></div>${body}`;
}
async function check(text) {
  let plan, errors;
  text = text.replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  try { plan = JSON.parse(text); ({ errors, warnings: st.warn } = validatePlan(plan)); } catch (e) { errors = [`Das ist kein gültiges JSON (${e.message}).`]; st.warn = []; }
  st.imp = { text, plan, errors, warnings: st.warn };
}

const meta = k => db.get('meta', k).then(m => m?.value);
async function saveLog(plan, s, v) {
  const rec = { id: logId(plan, s), planId: plan.planId, date: s.date, refKey: s.refKey, workoutId: s.workout.id, status: v.status, plannedDurationMin: s.workout.durationMin, pain: { present: !!v.pain, location: v.location || '' }, illness: !!v.illness, loggedAt: new Date().toISOString() };
  if (s.track) rec.trackId = s.track.id; if (v.effort) rec.effort = v.effort; if (v.minutes) rec.actualDurationMin = v.minutes; if (v.comment) rec.comment = v.comment;
  if (v.status === 'not_done' || v.status === 'aborted') rec.reason = v.illness ? 'illness' : v.pain ? 'pain' : 'other';
  await db.put('sessionLogs', rec);
  if (v.pain) ctx.toast('Beschwerden vermerkt. Nicht einfach weitermachen; bei anhaltenden Beschwerden ärztlich abklären lassen.');
}

export async function dayScreen(hab = '', routine = null) {
  const reminder = '';
  const rec = (await db.all('plans')).find(r => r.status === 'active');
  if (!rec) return `<p><a href="#/heute" class="state">← Zur Übersicht</a></p><h1>Heute im Detail</h1>${hab}<h2 class="sec">Training</h2><div class="card"><h2>Noch kein aktiver Plan</h2><p class="mut">Importiere einen Trainingsplan, dann steht hier deine Aufgabe für heute.</p><a class="btn p" href="#/plaene">Zu den Plänen</a></div>${reminder}`;
  const plan = rec.plan, d = today(), wk = weekNo(plan, d), { logs, dl } = await load(plan.planId), apps = await listApps(), ph = wk >= 1 && phaseAt(plan, wk);
  let head = `<p><a href="#/heute" class="state">← Zur Übersicht</a></p><h1>Heute im Detail</h1><p class="mut">${fmt(d)}</p>${hab}<h2 class="sec">Training</h2><p class="mut">${esc(plan.planName)}</p>`;
  if (wk < 1) head += `<div class="card"><h2>Dein Plan startet am ${fmt(plan.startDate)}</h2></div>`;
  else if (!ph) return `${head}<div class="card"><h2>Plan abgeschlossen</h2><p class="mut">Du hast alle Wochen dieses Plans hinter dir. Importiere einen neuen oder überarbeiteten Plan.</p><a class="btn p" href="#/plaene">Zu den Plänen</a></div>${reminder}`;
  else if (ph.phase.gate && !(await meta(`gate:${plan.planId}:${ph.phase.id}`))) return `${head}<div class="card"><h2>Vor Phase „${esc(ph.phase.name)}“</h2><p>${esc(ph.phase.gate.message)}</p><p class="mut">MoveHub prüft das nicht. Bestätige erst, wenn es für dich passt.</p><button class="btn p" data-t="gate" data-id="${esc(ph.phase.id)}">Gelesen, weiter</button></div>${reminder}`;
  for (const p of evaluate(plan, logs, await db.all('adaptationLog'), d, new Date().toISOString())) await db.put('adaptationLog', p);
  const fxTxt = (e) => e.type === 'delay_steps' ? (e.delta > 0 ? 'Die nächste Steigerung rückt nach hinten.' : 'Du holst eine Stufe auf.') : e.type === 'skip_session' ? `Die Einheit am ${fmt(e.fromDate)} entfällt.` : e.type === 'move_session' ? `Einheit verschoben: ${fmt(e.fromDate)} → ${fmt(e.toDate)}.` : '';
  const props = (await db.all('adaptationLog')).filter(a => a.planId === plan.planId && a.status === 'proposed').map(a => `<div class="card"><h2>Vorschlag zur Planänderung</h2><p>${esc(a.reason)}</p><p class="mut">${a.effects.map(fxTxt).join(' ')}</p><div class="bar"><button class="btn p" data-t="prop-yes" data-id="${esc(a.id)}">Annehmen</button><button class="btn" data-t="prop-no" data-id="${esc(a.id)}">Ablehnen</button></div></div>`).join('');
  const ss = wk >= 1 ? sessionsOn(plan, d, dl) : [];
  const blockedDates = new Set(); for (let i = 1; i <= 7; i++) if (sessionsOn(plan, addDays(d, i), dl).length) blockedDates.add(addDays(d, i));
  const suggestions = suggestDays(routine, addDays(d, 1), 7, blockedDates);
  const bestDay = suggestions[0]?.date || addDays(d, 1);
  let missed = ''; for (let i = 1; i <= 3 && wk >= 1; i++) for (const m of sessionsOn(plan, addDays(d, -i), dl)) if (!m.optional && !status(plan, m, logs)) missed += `<div class="card"><h2>Nicht eingetragen</h2><p>${esc(m.workout.name)} am ${fmt(m.date)}</p><button class="btn" data-t="miss" data-key="${esc(m.refKey)}" data-d="${m.date}">Als nicht erledigt eintragen</button></div>`;
  const tl = logs.find(l => l.refKey === 'extra:tennis' && l.date === d);
  const tennis = `<div class="card"><h2>Tennis</h2>${tl ? `<p>Heute eingetragen (${EF[tl.effort]}).</p><button class="btn" data-t="tennis-undo">Eintrag entfernen</button>` : `<p class="mut">Tennis gespielt? Das kann eine Laufeinheit ersetzen.</p><div class="bar">${['light', 'medium', 'hard'].map(e => `<button class="btn" data-t="tennis" data-e="${e}">${EF[e]}</button>`).join('')}</div>`}</div>`;
  const card = s => {
    const w = s.workout, l = status(plan, s, logs), app = w.app?.appId !== 'none' && apps.find(a => a.id === w.app?.appId), url = app && (safe(app.launchUrl) ? app.launchUrl : safe(app.fallbackUrl) ? app.fallbackUrl : '');
    const f = `<form data-t-form="log" data-key="${esc(s.refKey)}"><select name="status">${Object.entries(ST).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
      <select name="effort"><option value="">Belastung wählen</option>${Object.entries(EF).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
      <input name="minutes" type="number" inputmode="numeric" min="1" placeholder="Tatsächliche Minuten (optional)">
      <label><input type="checkbox" name="pain" style="width:auto;min-height:0"> Beschwerden oder Schmerzen</label><input name="location" placeholder="Wo? (optional)">
      <label><input type="checkbox" name="illness" style="width:auto;min-height:0"> Krank</label><textarea name="comment" placeholder="Anmerkung (optional)"></textarea><button class="btn p">Speichern</button></form>`;
    const moveBox = l ? '' : `<details><summary>Auf anderen Tag verschieben</summary>
      ${routine ? `<div class="info-box"><b>Vorschläge aus deiner Alltagsroutine</b>${suggestions.slice(0, 3).map(x => `<br><button class="linkbtn" type="button" data-t="move-quick" data-key="${esc(s.refKey)}" data-w="${esc(w.id)}" data-opt="${s.optional ? '1' : ''}" data-to="${x.date}">${fmt(x.date)} (${esc(x.reason)})</button>`).join('')}</div>` : '<p class="mut">Tipp: Hinterlege in den Einstellungen deine Alltagsroutine für passende Terminvorschläge.</p>'}
      <form data-t-form="move" data-key="${esc(s.refKey)}" data-w="${esc(w.id)}" data-opt="${s.optional ? '1' : ''}"><label>Neues Datum<input name="toDate" type="date" min="${addDays(d, 1)}" value="${bestDay}"></label><button class="btn" type="submit">Einheit verschieben</button></form></details>`;
    return `<div class="card"><div class="h"><h2>${esc(w.name)}</h2><span class="mut">${w.durationMin} Min</span></div><p class="mut">${esc(w.summary || '')}${s.optional ? ' (optional)' : ''}${s.movedFrom ? ` · verschoben vom ${fmt(s.movedFrom)}` : ''}</p>
      ${w.app?.appId !== 'none' ? `<p>App: <b>${esc(app?.name || w.app.appId)}</b>${w.app.workoutName ? `<br>Suche dort nach: <b>${esc(w.app.workoutName)}</b></p><button class="btn" data-t="copy" data-v="${esc(w.app.workoutName)}">Workout-Namen kopieren</button>` : `${w.app.note ? `<br><span class="mut">${esc(w.app.note)}</span>` : ''}</p>`}${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${esc(app.name)} öffnen</a>` : ''}` : ''}
      <details><summary><b>Ablauf</b></summary><ul>${w.blocks.map(b => `<li>${esc(blockTxt(b))}</li>`).join('')}</ul></details>${w.safetyNote ? `<p class="mut">${esc(w.safetyNote)}</p>` : ''}
      ${l ? `<p><b>${ST[l.status]}</b>${l.effort ? ' · ' + EF[l.effort] : ''}${l.comment ? '<br>' + esc(l.comment) : ''}</p><button class="btn" data-t="undo" data-key="${esc(s.refKey)}">Rückmeldung ändern</button>`
        : `<div class="bar">${['light', 'medium', 'hard'].map(e => `<button class="btn" data-t="quick" data-key="${esc(s.refKey)}" data-e="${e}">Erledigt, ${EF[e]}</button>`).join('')}</div><details><summary>Ausführliche Rückmeldung</summary>${f}</details>${moveBox}`}</div>`;
  };
  let next = '';
  for (let i = 1; i <= 28 && !ss.length; i++) { const n = sessionsOn(plan, addDays(d, i), dl); if (n.length) { next = `<div class="card"><h2>Als Nächstes</h2><p>${fmt(addDays(d, i))}: ${n.map(x => esc(x.workout.name)).join(', ')}</p></div>`; break; } }
  const mo = monday(d); let plannedN = 0, doneN = 0;
  for (let i = 0; i < 7; i++) sessionsOn(plan, addDays(mo, i), dl).filter(x => !x.optional).forEach(x => { plannedN++; if (status(plan, x, logs)?.status === 'completed') doneN++; });
  const recent = logs.filter(l => l.date >= addDays(d, -7) && (l.pain?.present || l.illness)), sf = plan.safety || {};
  return `${head}${recent.length ? `<div class="card"><h2>Beschwerden oder Krankheit gemeldet</h2><p>Steigere nicht und hör auf deinen Körper. ${esc(sf.medicalNote || 'Bei anhaltenden Beschwerden ärztlich abklären lassen.')}</p></div>` : ''}
  ${props}${missed}${ss.length ? ss.map(card).join('') : wk >= 1 ? '<div class="card"><h2>Heute ist Ruhetag</h2><p class="mut">Erholung gehört zum Training.</p></div>' : ''}${next}${tennis}
  <div class="card"><h2>Diese Woche</h2><p>${doneN} von ${plannedN} Einheiten erledigt</p><p class="mut">Ziele: ${plan.goals.map(g => esc(g.title)).join(' · ')}</p></div>
  ${sf.stopSigns?.length ? `<details class="card"><summary><b>Bei diesen Warnzeichen abbrechen</b></summary><ul>${sf.stopSigns.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="mut">${esc(sf.disclaimer || '')}</p></details>` : ''}${reminder}`;
}

async function activePlan() { return (await db.all('plans')).find(r => r.status === 'active')?.plan; }
listen('click', 'plans', async e => {
  const el = e.target.closest('[data-t]'); if (!el || !ctx) return;
  const a = el.dataset.t, id = el.dataset.id;
  try {
    const plans = await db.all('plans'), rec = plans.find(r => r.planId === id);
    if (a === 'imp-new') st.imp = { text: '' };
    else if (a === 'imp-cancel') st.imp = null;
    else if (a === 'editp') st.edit = { planId: id, plan: JSON.parse(JSON.stringify(rec.plan)), errors: [], summary: '' };
    else if (a === 'editp-cancel') st.edit = null;
    else if (a === 'prune-logs') {
      const days = Number(document.getElementById('plPrune')?.value || 365), cutoff = addDays(today(), -days);
      const old = (await db.all('sessionLogs')).filter(l => l.date < cutoff);
      if (!old.length) return ctx.toast('Keine älteren Protokolleinträge vorhanden.');
      if (!confirm(`${old.length} Protokolleinträge vor dem ${fmt(cutoff)} endgültig löschen?\nEmpfehlung: vorher eine Sicherung erstellen.`)) return;
      for (const l of old) await db.del('sessionLogs', l.id);
      ctx.toast(`${old.length} Protokolleinträge gelöscht`);
    }
    else if (a === 'move-quick') {
      const p = await activePlan();
      await moveSession(p, today(), el.dataset.to, el.dataset.key, el.dataset.w, el.dataset.opt === '1');
      ctx.toast(`Einheit auf ${fmt(el.dataset.to)} verschoben`);
    }
    else if (a === 'imp-check') await check(document.getElementById('plText').value.trim());
    else if (a === 'imp-go') {
      const p = JSON.parse(JSON.stringify(st.imp.plan)), m = el.dataset.m, old = plans.find(r => r.planId === p.planId);
      if (m === 'replace' && !confirm(`Plan „${old.plan.planName}“ (Revision ${old.plan.revision || 1}) durch Revision ${p.revision || 1} ersetzen?\n\nDein Profil, deine Alltagsroutine, Gewohnheiten, Wiegetage und dein Trainingsprotokoll bleiben unverändert.`)) return;
      if (m === 'add') { p.planId = `${p.planId.slice(0, 50)}-${Date.now().toString(36)}`; p.revision = 1; }
      p.profile = {}; // Körperdaten verwaltet das Profil in den Einstellungen, nicht der Plan
      if (m === 'replace') { const o = old.plan, aid = `${o.planId.slice(0, 48)}-r${o.revision || 1}`; if (!plans.some(r => r.planId === aid)) await db.put('plans', { planId: aid, status: 'archived', updatedAt: o.updatedAt, plan: { ...o, planId: aid, profile: {}, planName: `${o.planName} (Revision ${o.revision || 1})` } }); }
      await db.put('plans', { planId: p.planId, status: m === 'replace' ? old.status : 'inactive', updatedAt: p.updatedAt, plan: p });
      st.imp = null; ctx.toast(m === 'replace' ? 'Plan ersetzt. Die alte Fassung ist archiviert.' : 'Plan gespeichert. Lege ihn bei Bedarf als aktiv fest.');
    } else if (a === 'act') { for (const r of plans) if (r.status === 'active') await db.put('plans', { ...r, status: 'inactive' }); await db.put('plans', { ...rec, status: 'active' }); }
    else if (a === 'arch') await db.put('plans', { ...rec, status: 'archived' });
    else if (a === 'unarch') await db.put('plans', { ...rec, status: 'inactive' });
    else if (a === 'exp') download(rec.plan, `${rec.planId}-r${rec.plan.revision || 1}.json`);
    else if (a === 'delp') { if (!confirm(`„${rec.plan.planName}“ löschen? Das Trainingsprotokoll bleibt erhalten.`)) return; await db.del('plans', id); }
    else if (a === 'gate') { const p = await activePlan(); await db.put('meta', { key: `gate:${p.planId}:${id}`, value: true }); }
    else if (a === 'copy') { await navigator.clipboard.writeText(el.dataset.v); return ctx.toast('Kopiert'); }
    else if (a === 'prop-yes' || a === 'prop-no') { const r = (await db.all('adaptationLog')).find(x => x.id === id); await db.put('adaptationLog', { ...r, status: a === 'prop-yes' ? 'accepted' : 'rejected', decidedAt: new Date().toISOString() }); }
    else if (a === 'tennis' || a === 'tennis-undo') await logTennis(a === 'tennis-undo' ? null : el.dataset.e); else if (a === 'miss') { const p = await activePlan(), s = sessionsOn(p, el.dataset.d, delays(await db.all('adaptationLog'), p.planId)).find(x => x.refKey === el.dataset.key); await saveLog(p, s, { status: 'not_done' }); }
    else if (a === 'quick' || a === 'undo') {
      const p = await activePlan(), s = sessionsOn(p, today(), delays(await db.all('adaptationLog'), p.planId)).find(x => x.refKey === el.dataset.key);
      if (a === 'undo') await db.del('sessionLogs', logId(p, s)); else await saveLog(p, s, { status: 'completed', effort: el.dataset.e });
    }
    await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
listen('submit', 'plans', async e => {
  const kind = e.target.dataset.tForm; if (!kind || !ctx) return; e.preventDefault();
  try {
    const f = new FormData(e.target);
    if (kind === 'log') {
      const p = await activePlan(), s = sessionsOn(p, today(), delays(await db.all('adaptationLog'), p.planId)).find(x => x.refKey === e.target.dataset.key);
      await saveLog(p, s, { status: f.get('status'), effort: f.get('effort'), minutes: Number(f.get('minutes')) || null, pain: f.get('pain'), location: f.get('location'), illness: f.get('illness'), comment: f.get('comment').trim() });
    } else if (kind === 'move') {
      const p = await activePlan(), toDate = f.get('toDate');
      if (!toDate || toDate <= today()) return ctx.toast('Bitte ein Datum ab morgen wählen.');
      await moveSession(p, today(), toDate, e.target.dataset.key, e.target.dataset.w, e.target.dataset.opt === '1');
      ctx.toast(`Einheit auf ${fmt(toDate)} verschoben`);
    } else if (kind === 'editplan' && st.edit) {
      const plans = await db.all('plans'), rec = plans.find(r => r.planId === st.edit.planId);
      const next = JSON.parse(JSON.stringify(rec.plan));
      next.planName = String(f.get('planName') || '').trim();
      next.description = String(f.get('description') || '').trim();
      next.startDate = String(f.get('startDate') || '').trim();
      next.phases.forEach((ph, i) => { ph.name = String(f.get(`ph_${i}_name`) || '').trim() || ph.name; ph.durationWeeks = Number(f.get(`ph_${i}_weeks`)) || ph.durationWeeks; });
      next.workouts.forEach((w, i) => {
        w.name = String(f.get(`w_${i}_name`) || '').trim() || w.name;
        w.durationMin = Number(f.get(`w_${i}_min`)) || w.durationMin;
        w.intensity = String(f.get(`w_${i}_int`) || w.intensity);
        w.summary = String(f.get(`w_${i}_sum`) || '').trim();
        const appId = String(f.get(`w_${i}_app`) || 'none'), appName = String(f.get(`w_${i}_appName`) || '').trim();
        w.app = { ...(w.app || {}), appId, workoutName: appId === 'none' ? null : (appName || null) };
      });
      next.revision = (rec.plan.revision || 1) + 1;
      next.updatedAt = new Date().toISOString();
      next.profile = {};
      const summary = String(f.get('changeSummary') || '').trim() || 'In MoveHub bearbeitet';
      next.changeLog = [...(Array.isArray(next.changeLog) ? next.changeLog : []), { revision: next.revision, date: today(), summary }];
      const v = validatePlan(next);
      if (v.errors.length) { st.edit = { ...st.edit, plan: next, errors: v.errors, summary }; await ctx.render(); return; }
      const o = rec.plan, aid = `${o.planId.slice(0, 48)}-r${o.revision || 1}`;
      if (!plans.some(r => r.planId === aid)) await db.put('plans', { planId: aid, status: 'archived', updatedAt: o.updatedAt, plan: { ...o, planId: aid, profile: {}, planName: `${o.planName} (Revision ${o.revision || 1})` } });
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
  const rec = (await db.all('plans')).find(r => r.status === 'active'); if (!rec) return null;
  const plan = rec.plan, { logs, dl } = await load(plan.planId), wk = weekNo(plan, d), ph = wk >= 1 && phaseAt(plan, wk);
  for (const p of evaluate(plan, logs, await db.all('adaptationLog'), d, new Date().toISOString())) await db.put('adaptationLog', p);
  const pending = (await db.all('adaptationLog')).filter(a => a.planId === plan.planId && a.status === 'proposed').length;
  const ss = ph ? sessionsOn(plan, d, dl) : [];
  const gate = ph && ph.phase.gate && !(await meta(`gate:${plan.planId}:${ph.phase.id}`)) ? ph.phase.gate.message : null;
  let next = null; for (let i = 1; i <= 28 && !next && wk >= 1 && ph; i++) { const n = sessionsOn(plan, addDays(d, i), dl); if (n.length) next = { date: addDays(d, i), name: n[0].workout.name }; }
  return { plan, logs, wk, pending, gate, next, state: wk < 1 ? 'upcoming' : ph ? 'active' : 'ended', recent: logs.some(l => l.date >= addDays(d, -7) && (l.pain?.present || l.illness)), sessions: ss.map(s => ({ name: s.workout.name, min: s.workout.durationMin, optional: s.optional, log: status(plan, s, logs) })) };
}

// Öffentliche Lesefunktionen für andere Module (nur Lesen, Eigentümer bleibt dieses Modul)
export const getLogs = () => db.all('sessionLogs');
export const getAdaptations = () => db.all('adaptationLog');
export const activePlanData = async () => (await db.all('plans')).find(r => r.status === 'active')?.plan || null;
export const workoutNames = async () => Object.fromEntries((await db.all('plans')).flatMap(r => r.plan.workouts.map(w => [w.id, w.name])));
export async function aiContext() {
  const plan = await activePlan(); if (!plan) return { plan: null, logs: [], adapt: [], trackStates: [], planNow: '' };
  const d = today(), adapt = (await getAdaptations()).filter(a => a.planId === plan.planId);
  const dl = delays(adapt, plan.planId), wk = Math.max(1, weekNo(plan, d));
  const trackStates = (plan.progressionRules?.tracks || []).map(t => ({ id: t.id, name: t.name, step: effStep(t, wk, dl), total: t.steps.length, delay: dl[t.id] || 0 }));
  return { plan, logs: (await getLogs()).filter(l => l.planId === plan.planId), adapt, trackStates, planNow: planNowText(plan, d) };
}

async function moveSession(plan, fromDate, toDate, refKey, workoutId, optional) {
  const id = `move|${fromDate}|${refKey}|${toDate}`;
  await db.put('adaptationLog', {
    id, planId: plan.planId, createdAt: new Date().toISOString(), decidedAt: new Date().toISOString(), status: 'accepted',
    ruleId: 'manual_reschedule', reason: `Einheit vom ${fmt(fromDate)} auf ${fmt(toDate)} verschoben.`,
    effects: [{ type: 'move_session', fromDate, toDate, refKey, workoutId, optional }],
  });
}

async function logTennis(effort) {
  const p = await activePlan(), lid = `${p.planId}|${today()}|extra:tennis`;
  if (!effort) await db.del('sessionLogs', lid); else await db.put('sessionLogs', { id: lid, planId: p.planId, date: today(), refKey: 'extra:tennis', workoutId: 'tennis', status: 'completed', effort, plannedDurationMin: 0, loggedAt: new Date().toISOString() });
}
action('plans.tennis', async el => { try { await logTennis(el.dataset.e); await ctx.render(); } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); } });
action('plans.delLog', async el => {
  try {
    if (!confirm('Diesen Protokolleintrag wirklich löschen?')) return;
    await db.del('sessionLogs', el.dataset.id); ctx.toast('Protokolleintrag gelöscht'); await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
