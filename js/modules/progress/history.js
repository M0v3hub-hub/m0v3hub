// Modul Fortschritt: Seite „Fortschritt“, Gewichtseinträge (Eigentümer), Diagramme, Meilensteine.
import * as db from '../../core/data/db.js';
import { today, addDays, diffDays, monday, fmt } from '../../core/dates.js';
import { dailyWeights } from './domain/weights.js';
import { activityMinutes, developmentFacts, goalProgress, insights } from './domain/facts.js';
import { getLogs, getAdaptations, workoutNames, progressSnapshot, completedPlanHistory } from '../plans/index.js';
import { esc, kg } from '../../core/format.js';
import { listen } from '../../core/events.js';
const ST = { completed: 'Erledigt', partial: 'Teilweise', not_done: 'Nicht erledigt', aborted: 'Abgebrochen' };
const EF = { very_light: 'sehr leicht', light: 'leicht', medium: 'mittel', hard: 'anstrengend', very_hard: 'sehr anstrengend' };
const AS = { proposed: 'Vorgeschlagen', accepted: 'Bestätigt', rejected: 'Abgelehnt' };
const svg = (t, b) => `<svg class="chart" viewBox="0 0 320 150" role="img" aria-label="${t}"><title>${t}</title>${b}</svg>`;
function weightChart(all) {
  const ws = all.slice(-30); if (ws.length < 2) return '';
  const t0 = ws[0].date, span = Math.max(1, diffDays(t0, ws.at(-1).date)), v = ws.map(w => w.weightKg), lo = Math.min(...v), hi = Math.max(...v), rg = hi - lo || 1;
  const X = w => 34 + diffDays(t0, w.date) / span * 270, Y = w => 108 - (w.weightKg - lo) / rg * 80;
  return svg('Gewichtsverlauf', `<polyline points="${ws.map(w => `${X(w).toFixed(1)},${Y(w).toFixed(1)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>${ws.map(w => `<circle cx="${X(w).toFixed(1)}" cy="${Y(w).toFixed(1)}" r="3" fill="currentColor"/>`).join('')}<text x="2" y="32" class="ct">${kg(hi)}</text><text x="2" y="112" class="ct">${kg(lo)}</text><text x="34" y="142" class="ct">${fmt(t0)}</text><text x="304" y="142" text-anchor="end" class="ct">${fmt(ws.at(-1).date)}</text>`);
}
function minutesChart(logs, d) {
  const rows = []; for (let i = 7; i >= 0; i--) { const m = addDays(monday(d), -7 * i), e = addDays(m, 6); rows.push({ m, min: logs.filter(l => l.refKey !== 'extra:tennis' && l.date >= m && l.date <= e).reduce((s, l) => s + activityMinutes(l), 0) }); }
  const mx = Math.max(...rows.map(r => r.min), 1);
  return svg('Trainingsminuten pro Woche', rows.map((r, i) => `<rect x="${14 + i * 38}" y="${120 - r.min / mx * 90}" width="28" height="${r.min / mx * 90}" rx="4" fill="currentColor"/><text x="${28 + i * 38}" y="${114 - r.min / mx * 90}" text-anchor="middle" class="ct">${r.min}</text><text x="${28 + i * 38}" y="140" text-anchor="middle" class="ct">${r.m.slice(8)}.${r.m.slice(5, 7)}.</text>`).join(''));
}
export function milestones(logs) {
  const ok = logs.filter(l => l.status === 'completed' && !l.refKey?.startsWith('extra:')).sort((a, b) => a.date < b.date ? -1 : 1), out = [];
  for (const n of [1, 10, 25, 50, 100]) if (ok.length >= n) out.push(`${n === 1 ? 'Erste Einheit' : n + ' Einheiten'} geschafft (${fmt(ok[n - 1].date)})`);
  const wk = {}; ok.forEach(l => { const m = monday(l.date); wk[m] = (wk[m] || 0) + 1; });
  let best = 0, cur = 0, prev = null; for (const m of Object.keys(wk).sort()) { if (wk[m] < 2) { cur = 0; prev = null; continue; } cur = prev && diffDays(prev, m) === 7 ? cur + 1 : 1; prev = m; best = Math.max(best, cur); }
  if (best >= 2) out.push(`${best} Wochen in Folge mit mindestens 2 Einheiten`);
  return out;
}
let ctx; export const initHistory = c => { ctx = c; }; 
const stamp = value => { const n = Date.parse(value || ''); return Number.isFinite(n) ? new Date(n).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : ''; };
const weights = async () => (await db.all('weights')).sort((a, b) => (a.date + (a.time || '')) < (b.date + (b.time || '')) ? -1 : 1);
export const weightsDaily = async () => dailyWeights(await weights());
export const weightsOn = async d => (await weights()).filter(w => w.date === d);
export async function developmentFor(d) { const logs = await getLogs(); return developmentFacts({ weights: await weightsDaily(), logs, today: d, from7: addDays(d, -6), milestones: milestones(logs) }); }
export const aiContext = async () => ({ weights: await weightsDaily() });
export const weightForm = date => `<form data-h-form="weight"${date ? ' data-date="' + esc(date) + '"' : ''}><div class="row"><input name="kg" type="number" inputmode="decimal" step="0.1" min="30" max="400" placeholder="Gewicht in kg" aria-label="Gewicht in kg"><input name="comment" placeholder="Kommentar (optional)" aria-label="Kommentar"></div><button class="btn p">Gewicht speichern</button></form>`;

function milestoneRows(plan, logs) {
  const planned = (plan?.extensions?.personalPlanning?.milestones || []).map(item => {
    const phase = item.phaseId && plan.phases.find(p => p.id === item.phaseId);
    return `<div class="progress-history-row"><span><b>○ Geplant · ${esc(item.title)}</b>${phase ? '<small>' + esc(phase.name) + '</small>' : ''}<small>${esc(item.criterion)}</small></span></div>`;
  }).join('');
  const reached = milestones(logs).map(m => `<div class="progress-history-row"><span><b>✓ Erreicht</b> · ${esc(m)}</span></div>`).join('');
  return planned + reached || '<p class="progress-muted">Der erste Meilenstein ist die erste erledigte Einheit.</p>';
}

export async function progressScreen() {
  const raw = await weights(), ws = dailyWeights(raw), d = today();
  const logs = (await getLogs()).sort((a, b) => (b.loggedAt || '').localeCompare(a.loggedAt || ''));
  const adapt = (await getAdaptations()).sort((a, b) => a.createdAt < b.createdAt ? 1 : -1);
  const names = await workoutNames(), snapshot = await progressSnapshot(d), completedPlans = await completedPlanHistory();
  const habitData = ctx?.getHabitHistory ? await ctx.getHabitHistory() : { habits: [], completions: [] };
  const goals = goalProgress(snapshot.plan, logs, d), ins = insights({ logs, weights: ws, today: d });
  const last7 = logs.filter(l => l.date > addDays(d, -7) && l.refKey !== 'extra:tennis');
  const ok7 = last7.filter(l => l.status === 'completed');
  const min7 = last7.reduce((n, l) => n + activityMinutes(l), 0);
  const done = logs.filter(l => l.status === 'completed');
  const pct = snapshot.planned ? Math.round(snapshot.completed / snapshot.planned * 100) : 0;
  const completedRows = done.filter(l => stamp(l.loggedAt)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  const habitMap = new Map((habitData.habits || []).filter(h => h.kind !== 'weight').map(h => [h.id, h]));
  const habitRows = (habitData.completions || []).filter(c => habitMap.has(c.habitId))
    .reduce((acc, c) => { const list = acc.get(c.habitId) || []; list.push(c); acc.set(c.habitId, list); return acc; }, new Map());
  const historyHabits = [...habitRows.entries()].map(([id, entries]) => ({ habit: habitMap.get(id), entries: entries.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8), count: entries.length }))
    .sort((a, b) => (a.habit.category || '').localeCompare(b.habit.category || '') || a.habit.name.localeCompare(b.habit.name));
  const wl = ws.length >= 2 ? `<p>Seit ${fmt(ws[0].date)}: ${ws.at(-1).weightKg - ws[0].weightKg > 0 ? '+' : ''}${kg(ws.at(-1).weightKg - ws[0].weightKg)} kg (${ws.length} Tageswerte)</p>` : '';
  const planProgress = snapshot.plan ? `<div class="progress-plan"><div class="h"><b>${esc(snapshot.plan.planName)}</b><b>${snapshot.completed}/${snapshot.planned}</b></div><div class="progress-track" role="progressbar" aria-label="Planfortschritt" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div><p class="progress-muted">${pct}% der bisher fälligen Pflichteinheiten erledigt${snapshot.phase ? ' · Phase: ' + esc(snapshot.phase) : ''}</p></div>` : '<p class="progress-muted">Kein aktiver Trainingsplan.</p>';
  const trainingTimeline = completedRows.length ? completedRows.map(l => {
    const extra = l.refKey?.startsWith('extra:'), planned = names[l.workoutId] || l.workoutId;
    const label = l.replacementActivity || (extra ? l.name || (l.refKey === 'extra:tennis' ? 'Tennis' : 'Spontane Aktivität') : planned);
    const kind = l.replacementActivity ? 'Ersatz für ' + planned : extra ? 'Zusätzliche Aktivität' : '';
    const moment = l.refKey?.startsWith('extra:activity:') || l.replacementActivity ? '' : ' · ' + stamp(l.loggedAt);
    return `<div class="progress-history-row"><span><b>${esc(label)}</b><small>${fmt(l.date)}${moment}${kind ? ' · ' + esc(kind) : ''}</small></span><span>${l.effort ? esc(EF[l.effort]) : ''}</span></div>`;
  }).join('') : '<p class="progress-muted">Noch keine abgeschlossenen Einheiten mit dokumentiertem Abschlusszeitpunkt.</p>';
  const nutritionHistory = historyHabits.length ? historyHabits.map(({ habit, entries, count }) => `<div class="progress-habit"><div class="h"><b>${esc(habit.name)}</b><span>${count} dokumentiert</span></div><p class="progress-muted">${esc(habit.category || 'Gewohnheit')}</p><div class="progress-dates">${entries.map(c => `<span>${fmt(c.date)}${stamp(c.doneAt) ? ' · ' + stamp(c.doneAt) : ''}</span>`).join('')}</div></div>`).join('') : '<p class="progress-muted">Noch keine historischen Gewohnheits-Abhakungen vorhanden. Es wird kein Verlauf aus dem aktuellen Zustand abgeleitet.</p>';
  return `<div class="progress-page">
  <header class="progress-heading"><h1>Fortschritt</h1><p>Deine Entwicklung in vier Bereichen.</p></header>
  <section class="progress-panel progress-fitness">
    <div class="progress-panel-heading"><span>01</span><h2>Fitness</h2><p>Trainingsentwicklung und aktive Planung</p></div>
    <div class="progress-stats"><div><strong>${ok7.length}</strong><span>Einheiten · 7 Tage</span></div><div><strong>${done.length}</strong><span>Einheiten gesamt</span></div><div><strong>${min7}</strong><span>Minuten · 7 Tage</span></div></div>
    <div class="progress-inner"><h3>Aktiver Trainingsplan</h3>${planProgress}</div>
    <div class="progress-inner"><h3>Aktivitätsverlauf</h3>${trainingTimeline}</div>
    <div class="progress-inner"><h3>Trainingsminuten pro Woche</h3>${logs.length ? minutesChart(logs, d) : '<p class="progress-muted">Noch keine Trainingsdaten.</p>'}</div>
    <div class="progress-inner"><h3>Planänderungen</h3>${adapt.length ? adapt.slice(0, 8).map(a => `<p><b>${AS[a.status]}</b> · ${fmt(a.createdAt.slice(0, 10))}<br><span class="progress-muted">${esc(a.reason)}</span></p>`).join('') : '<p class="progress-muted">Bisher gab es keine Vorschläge oder Änderungen.</p>'}</div>
  </section>
  <div class="progress-grid">
    <section class="progress-panel progress-health">
      <div class="progress-panel-heading"><span>02</span><h2>Health</h2><p>Körperentwicklung anhand vorhandener Gewichtseinträge</p></div>
      <div class="progress-stats"><div><strong>${ws.length ? kg(ws.at(-1).weightKg) + ' kg' : '–'}</strong><span>Letzter Wert</span></div><div><strong>${ws.length}</strong><span>Tageswerte</span></div></div>
      ${wl}
      ${ws.length >= 2 ? weightChart(ws) : '<p class="progress-muted">Für einen Gewichtsverlauf sind mindestens zwei Tageswerte nötig.</p>'}
      <div class="progress-inner"><h3>Gewicht dokumentieren</h3>${weightForm()}
      <p class="progress-muted">Im Diagramm zählt je Tag der letzte Eintrag. Alle Einträge bleiben gespeichert.</p>
      ${raw.length ? raw.slice(-8).reverse().map(w => `<div class="progress-history-row"><span>${fmt(w.date)}${w.time ? ' ' + w.time : ''}${w.comment ? '<small>' + esc(w.comment) + '</small>' : ''}</span><span><b>${kg(w.weightKg)} kg</b> <button class="mini" data-h="wdel" data-id="${esc(w.id)}" aria-label="Eintrag löschen">✕</button></span></div>`).join('') : '<p class="progress-muted">Noch kein Gewicht eingetragen.</p>'}</div>
      <details class="progress-inner"><summary><b>Alte Gewichtseinträge bereinigen</b></summary><p class="progress-muted">Entfernt nur Gewichtseinträge älter als der gewählte Zeitraum.</p><label for="hPrune">Behalten</label><select id="hPrune"><option value="180">Letzte 6 Monate</option><option value="365" selected>Letzte 12 Monate</option><option value="730">Letzte 24 Monate</option></select><button class="btn d" data-h="prune-weights">Ältere Gewichtseinträge löschen</button></details>
    </section>
    <section class="progress-panel progress-nutrition">
      <div class="progress-panel-heading"><span>03</span><h2>Nutrition</h2><p>Historisch dokumentierte Gewohnheiten – keine Ernährungsauswertung</p></div>
      <p>Hier erscheinen ausschließlich tatsächlich gespeicherte Abhakungen. Es werden keine Kalorien, Makros oder Ernährungsbewertungen berechnet.</p>
      ${nutritionHistory}
    </section>
  </div>
  <section class="progress-panel progress-motivation">
    <div class="progress-panel-heading"><span>04</span><h2>Motivation</h2><p>Ziele, Meilensteine und erreichte Etappen</p></div>
    <div class="progress-stats"><div><strong>${completedPlans.length}</strong><span>Abgeschlossene Pläne</span></div></div>
    <div class="progress-grid progress-motivation-grid">
      <div class="progress-inner"><h3>Zielentwicklung</h3>${goals.length ? goals.map(g => `<div class="progress-history-row"><span><b>${esc(g.title)}</b>${g.phases.length ? '<small>' + esc(g.phases.join(', ')) + '</small>' : ''}</span><span>${esc(g.state)}</span></div>`).join('') : '<p class="progress-muted">Keine Ziele im aktiven Plan hinterlegt.</p>'}</div>
      <div class="progress-inner"><h3>Abgeschlossene Trainingspläne</h3>${completedPlans.length ? completedPlans.sort((a,b)=>(b.completedAt||'').localeCompare(a.completedAt||'')).map(p => `<div class="progress-history-row"><span><b>${esc(p.name)}</b><small>${p.completedAt ? stamp(p.completedAt) : 'Abschlussdatum nicht gespeichert'}</small></span></div>`).join('') : '<p class="progress-muted">Noch kein Trainingsplan ausdrücklich abgeschlossen.</p>'}</div>
      <div class="progress-inner"><h3>Meilensteine</h3>${milestoneRows(snapshot.plan, logs)}</div>
      <div class="progress-inner"><h3>Erkenntnisse &amp; Zusammenhänge</h3>${ins.length ? ins.map(x => `<div class="progress-history-row"><span><b>${esc(x.pillar)}</b><small>${esc(x.text)}</small></span></div>`).join('') : '<p class="progress-muted">Sobald genügend Trainings- und Gewichtsdaten vorliegen, erscheinen hier sachliche Zusammenfassungen.</p>'}</div>
    </div>
  </section>
  </div>`;
}

listen('click', 'progress', async e => {
  const el = e.target.closest('[data-h]'); if (!el || !ctx) return;
  try {
    if (el.dataset.h === 'wdel') { if (!confirm('Diesen Gewichtseintrag löschen?')) return; await db.del('weights', el.dataset.id); }
    if (el.dataset.h === 'prune-weights') {
      const days = Number(document.getElementById('hPrune')?.value || 365), cutoff = addDays(today(), -days);
      const old = (await db.all('weights')).filter(w => w.date < cutoff);
      if (!old.length) return ctx.toast('Keine älteren Gewichtseinträge vorhanden.');
      if (!confirm(`${old.length} Gewichtseinträge vor dem ${fmt(cutoff)} endgültig löschen?\nEmpfehlung: vorher sichern.`)) return;
      for (const w of old) await db.del('weights', w.id);
      ctx.toast(`${old.length} Gewichtseinträge gelöscht`);
    }
    await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
listen('submit', 'progress', async e => {
  const form = e.target;
  if (form.dataset.hForm !== 'weight' || !ctx) return;
  e.preventDefault();
  const currentDate = today(), date = form.dataset.date ?? currentDate;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || addDays(date, 0) !== date || date > currentDate) {
    return ctx.toast('Bitte einen gültigen Wiegetag bis heute wählen.');
  }
  const input = new FormData(form);
  const v = Number(String(input.get('kg')).replace(',', '.'));
  if (!(v >= 30 && v <= 400)) return ctx.toast('Bitte ein Gewicht zwischen 30 und 400 kg eingeben.');
  const n = new Date(), p2 = x => String(x).padStart(2, '0');
  await db.put('weights', {
    id: 'w-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    date, time: date === currentDate ? `${p2(n.getHours())}:${p2(n.getMinutes())}` : null,
    weightKg: Math.round(v * 10) / 10, comment: String(input.get('comment') || '').trim(),
  });
  ctx.toast('Gewicht gespeichert');
  await ctx.render();
});
