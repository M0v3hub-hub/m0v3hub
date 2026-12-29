// Dauerhafte Gewohnheiten: Oberfläche Einstellungen und Tagesansicht (aus personal.js ausgelagert, T3).
import * as db from '../../core/data/db.js';
import { today } from '../../core/dates.js';
import { WD, CATEGORIES, TEMPLATES, defaultHabits, isDue, isDone, scheduleText, habitPromptLines } from './domain/habits.js';
import { weightForm, weightsOn, weightsDaily } from '../progress/index.js';
import { listApps, appUrl } from '../apps/index.js';
import { esc, kg, safe } from '../../core/format.js';
import { listen, action } from '../../core/events.js';
let ctx;
export const initHabits = c => { ctx = c; };
export async function seedHabits() {
  if ((await db.get('meta', 'habitsSeeded')) || (await db.all('habits')).length) return;
  for (const h of defaultHabits()) await db.put('habits', h);
  await db.put('meta', { key: 'habitsSeeded', value: true });
}

// ---------- Heute ----------
export async function habitsToday(d, nutrition) {
  const strategy = habit => habit.id === 'nutrition' && nutrition
    ? '<p class="mut"><b>Ernährungsstrategie</b> · ' + esc(nutrition) + '</p>' : '';
  if (d !== today()) {
    const tasks = await habitsDue(d);
    return '<h2 class="sec">Gewohnheiten</h2>' + (tasks.map(({ habit, done, url, appName }) => {
      if (habit.kind === 'weight' && d < today() && !done) {
        return `<article class="card habit"><h2>Gewicht nachtragen</h2>${weightForm(d)}</article>`;
      }
      return `<article class="card habit"><h2>${esc(habit.name)}</h2><p>${esc(habit.category)} · ${done ? 'Erledigt' : 'Geplant'}</p>${strategy(habit)}${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(appName)} öffnen</a>` : ''}</article>`;
    }).join('') || '<p>Keine Gewohnheiten vorgesehen.</p>');
  }
  const hs = (await db.all('habits')).sort((a, b) => a.order - b.order), comps = (await db.all('habitCompletions')).filter(c => c.date === d);
  const ws = await weightsOn(d), apps = await listApps();
  const link = h => { const a = apps.find(x => x.id === h.linkedAppId), u = a && (safe(a.launchUrl) ? a.launchUrl : safe(a.fallbackUrl) ? a.fallbackUrl : ''); return u ? `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(a.name)} öffnen</a>` : ''; };
  const row = h => {
    const done = isDone(h, d, comps, ws);
    if (h.kind === 'weight') return done ? `<div class="card habit done"><h2>✓ Gewicht eingetragen</h2><p class="mut">Heute zuletzt: ${kg(ws.at(-1).weightKg)} kg</p></div>` : `<div class="card habit"><h2>Heute ist dein Wiegetag – Gewicht eintragen.</h2>${weightForm()}</div>`;
    const label = h.id === 'nutrition' ? (done ? 'Ernährung dokumentiert' : 'Ernährung noch nicht dokumentiert') : h.name;
    return `<div class="card habit ${done ? 'done' : ''}"><div class="h"><h2>${done ? '✓ ' : ''}${esc(label)}</h2><span class="mut">${done ? 'Erledigt' : 'Offen'}</span></div><p class="mut">${esc(h.description)}</p>${strategy(h)}${h.reminder?.enabled ? `<p class="mut">Erinnerung gedacht für ${esc(h.reminder.time)}</p>` : ''}
      ${done ? `<button class="btn" data-p="undo" data-id="${esc(h.id)}">Zurücknehmen</button>` : `<button class="btn p" data-p="done" data-id="${esc(h.id)}">${h.id === 'nutrition' ? 'Als dokumentiert markieren' : 'Erledigt'}</button>`}${link(h)}</div>`;
  };
  const due = hs.filter(h => isDue(h, d)), opt = hs.filter(h => h.active && h.schedule?.type === 'optional');
  return `<h2 class="sec">Gewohnheiten</h2>${due.length ? due.map(row).join('') : '<div class="card"><p class="mut">Heute stehen keine festen Gewohnheiten an.</p></div>'}
  ${opt.length ? `<details class="card"><summary><b>Freiwillige Gewohnheiten</b></summary>${opt.map(row).join('')}</details>` : ''}
  <details class="card"><summary><b>Gewicht manuell eintragen</b></summary>${weightForm()}</details>`;
}

// ---------- Einstellungen ----------
const habitCard = (h, apps) => {
  const s = h.schedule || {}, app = apps.find(a => a.id === h.linkedAppId), sel = d => (s.weekdays || []).includes(d);
  return `<div class="card settings-habit-card"><div class="h"><h2>${esc(h.name)}</h2><button class="mini wide" data-p="toggle" data-id="${esc(h.id)}" aria-pressed="${!!h.active}">${h.active ? 'Aktiv' : 'Aus'}</button></div>
  <p class="mut">${esc(h.category)} · ${esc(scheduleText(h))}${app ? ' · App: ' + esc(app.name) : ''}</p>
  ${s.type === 'weekdays' ? `<p class="mut">${h.kind === 'weight' ? 'Wiegetage' : 'Tage'} wählen:</p><div class="bar" role="group" aria-label="Wochentage">${WD.map((n, i) => `<button class="mini chip ${sel(i + 1) ? 'on' : ''}" data-p="day" data-id="${esc(h.id)}" data-d="${i + 1}" aria-pressed="${sel(i + 1)}">${n}</button>`).join('')}</div><button class="btn" data-p="cleardays" data-id="${esc(h.id)}">Alle Tage abwählen</button>` : ''}
  <details><summary>Bearbeiten</summary><form data-p-form="habit" data-id="${esc(h.id)}">
  <label>Name<input name="name" value="${esc(h.name)}" maxlength="60"></label><label>Beschreibung<input name="description" value="${esc(h.description)}"></label>
  <label>Kategorie<select name="category">${CATEGORIES.map(c => `<option ${c === h.category ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
  <label>Rhythmus<select name="type">${[['daily', 'Täglich'], ['weekdays', 'An bestimmten Wochentagen'], ['interval', 'Alle n Tage'], ['optional', 'Freiwillig, jederzeit']].map(([v, l]) => `<option value="${v}" ${s.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label>Bei „Alle n Tage“: n<input name="everyDays" type="number" min="1" max="365" value="${s.everyDays || 1}"></label>
  <label><input type="checkbox" name="remind" style="width:auto;min-height:0" ${h.reminder?.enabled ? 'checked' : ''}> Uhrzeit als Erinnerung anzeigen (Hinweis: PWAs senden keine zuverlässigen Push-Benachrichtigungen)</label><input type="time" name="remindTime" value="${esc(h.reminder?.time || '20:00')}" aria-label="Uhrzeit der Erinnerung">
  <label>Verknüpfte App<select name="app"><option value="">Keine</option>${apps.map(a => `<option value="${esc(a.id)}" ${a.id === h.linkedAppId ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
  <button class="btn p">Speichern</button>${h.builtIn ? '' : `<button class="btn d" type="button" data-p="del" data-id="${esc(h.id)}">Gewohnheit löschen</button>`}</form></details></div>`;
};
export async function habitsSection() {
  const hs = (await db.all('habits')).sort((a, b) => a.order - b.order), apps = await listApps();
  return `<section class="settings-habits"><header class="settings-section-heading"><h2 class="sec">Gewohnheiten und tägliche Aufgaben</h2><p class="mut">Gelten unabhängig vom Trainingsplan.</p></header>${hs.map(h => habitCard(h, apps)).join('')}
  <div class="card settings-habit-add"><label>Neue Gewohnheit aus Vorlage<select id="tpl">${TEMPLATES.map((t, i) => `<option value="${i}">${t[0]}</option>`).join('')}</select></label><button class="btn" data-p="addtpl">Vorlage hinzufügen (zunächst aus)</button><button class="btn" data-p="addown">Eigene Gewohnheit anlegen</button></div></section>`;
}

const newHabit = async (o) => { const hs = await db.all('habits'); await db.put('habits', { id: 'h-' + Date.now().toString(36), kind: 'check', active: false, reminder: null, linkedAppId: null, builtIn: false, order: hs.reduce((m, x) => Math.max(m, x.order), -1) + 1, ...o, schedule: { type: o.type || 'daily', weekdays: [], everyDays: 1, startDate: today() } }); };
listen('click', 'settings', async e => {
  const el = e.target.closest('[data-p]'); if (!el || !ctx) return;
  const a = el.dataset.p, id = el.dataset.id;
  try {
    const h = id && await db.get('habits', id);
    if (a === 'done') await markHabit(id, true);
    else if (a === 'undo') await markHabit(id, false);
    else if (a === 'toggle') await db.put('habits', { ...h, active: !h.active });
    else if (a === 'day') { const set = new Set(h.schedule.weekdays), n = Number(el.dataset.d); set.has(n) ? set.delete(n) : set.add(n); await db.put('habits', { ...h, schedule: { ...h.schedule, weekdays: [...set].sort() } }); }
    else if (a === 'cleardays') await db.put('habits', { ...h, schedule: { ...h.schedule, weekdays: [] } });
    else if (a === 'addtpl') { const [name, category, description, type] = TEMPLATES[Number(document.getElementById('tpl').value)]; await newHabit({ name, category, description, type }); ctx.toast('Hinzugefügt. Aktiviere sie bei Bedarf.'); }
    else if (a === 'addown') await newHabit({ name: 'Neue Gewohnheit', category: 'Sonstiges', description: '' });
    else if (a === 'del') { if (!confirm(`„${h.name}“ löschen? Bisherige Abhakungen werden ebenfalls entfernt.`)) return; await db.del('habits', id); for (const c of (await db.all('habitCompletions')).filter(c => c.habitId === id)) await db.del('habitCompletions', c.id); }
    await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
listen('submit', 'settings', async e => {
  const f = e.target.closest('form'); if (f?.dataset.pForm !== 'habit' || !ctx) return; e.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  try {
    const h = await db.get('habits', f.dataset.id), n = Math.max(1, Number(v.everyDays) || 1);
    await db.put('habits', { ...h, name: v.name.trim() || h.name, description: v.description.trim(), category: v.category, linkedAppId: v.app || null, reminder: v.remind ? { enabled: true, time: v.remindTime || '20:00' } : null, schedule: { ...h.schedule, type: v.type, everyDays: n, startDate: h.schedule.startDate || today() } });
    ctx.toast('Gespeichert');
    await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});

// Öffentliche Funktionen für andere Module
export async function habitsDue(d) {
  const hs = (await db.all('habits')).sort((a, b) => a.order - b.order), comps = (await db.all('habitCompletions')).filter(c => c.date === d), ws = await weightsOn(d), apps = await listApps();
  const past = d < today();
  return hs.filter(h => (past && isDone(h, d, comps, ws)) ||
    ((!past || h.kind === 'weight') && isDue(h, d))).map(h => {
    const app = apps.find(a => a.id === h.linkedAppId);
    return { habit: h, done: isDone(h, d, comps, ws), url: appUrl(app), appName: app?.name || '', kg: h.kind === 'weight' ? ws.at(-1)?.weightKg ?? null : null };
  });
}
export async function habitsPromptLines() {
  const hs = (await db.all('habits')).sort((a, b) => a.order - b.order);
  return habitPromptLines(hs, await db.all('habitCompletions'), await weightsDaily(), await listApps(), today());
}

async function markHabit(id, done) {
  if (done) await db.put('habitCompletions', { id: `${id}|${today()}`, habitId: id, date: today(), doneAt: new Date().toISOString() });
  else await db.del('habitCompletions', `${id}|${today()}`);
}
action('settings.habitDone', async el => { try { await markHabit(el.dataset.id, true); await ctx.render(); } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); } });
action('settings.habitUndo', async el => { try { await markHabit(el.dataset.id, false); await ctx.render(); } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); } });

// Lesender Zugriff für den Fortschrittsbereich: nur vorhandene Gewohnheiten und Abhakungen.
export async function getHabitHistory() {
  // Read-only, minimierter Snapshot: keine Beschreibungen, Erinnerungen oder Bearbeitungsdaten.
  const [habits, completions] = await Promise.all([db.all('habits'), db.all('habitCompletions')]);
  return {
    habits: habits.map(({ id, name, category, kind }) => ({ id, name, category, kind })),
    completions: completions.map(({ habitId, date, doneAt }) => ({ habitId, date, doneAt: doneAt || null })),
  };
}
