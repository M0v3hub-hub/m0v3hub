// Startseite „Übersicht“ (Personal Health Command Center).
import { today, addDays } from '../core/dates.js';
import { statusCard } from './domain/home.js';
import { todaySummary, dayScreen } from '../modules/plans/index.js';
import { weightForm, developmentFor } from '../modules/progress/index.js';
import { habitsDue, habitsToday, backupStatus, getRoutine } from '../modules/settings/index.js';
import { esc, kg } from '../core/format.js';
import { listen } from '../core/events.js';
const I = { plans: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 10h18M8 2v4M16 2v4', apps: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', prog: 'M4 20V10M10 20V4M16 20v-8M22 20H2', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' };
const TILES = [['#/plaene', 'Pläne', 'Deine Woche planen', I.plans], ['#/apps', 'Apps', 'Deine Anwendungen', I.apps], ['#/fortschritt', 'Fortschritt', 'Deine Entwicklung', I.prog], ['#/einstellungen', 'Einstellungen', 'Profil und Routinen', I.set]];
const COLOR = { Ernährung: 'nut', Gewicht: 'hea', Gesundheit: 'hea', Schlaf: 'hea', Bewegung: 'fit' };
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const task = (c, title, sub, state, act, done) => `<div class="task ${done ? 'done' : ''}"><span class="dot" style="--c:var(--${c})"></span><div class="tt"><b>${done ? '✓ ' : ''}${esc(title)}</b><span>${sub}</span></div>${state ? `<span class="state">${state}</span>` : ''}${act || ''}</div>`;

export async function homeScreen() {
  const d = today(), pc = await todaySummary(d);
  const st = statusCard({ state: pc?.state || 'none', startDate: pc?.plan.startDate, sessions: pc?.sessions || [], pending: pc?.pending || 0, gate: pc?.gate, recent: pc?.recent, next: pc?.next });
  const rows = [];
  for (const x of await habitsDue(d)) {
    const h = x.habit, c = COLOR[h.category] || 'mot';
    if (h.kind === 'weight') rows.push(x.done ? task(c, 'Gewicht eingetragen', `${kg(x.kg)} kg`, 'Erledigt', '', true) : task(c, 'Heute ist dein Wiegetag', 'Gewicht eintragen.', 'Offen', '<button class="a" data-o="open" data-d="wDlg">Eintragen</button>'));
    else rows.push(task(c, h.name, `${esc(h.description)}${x.url ? ` <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.appName)} öffnen</a>` : ''}`, x.done ? 'Erledigt' : 'Offen', `<button class="a" data-action="${x.done ? 'settings.habitUndo' : 'settings.habitDone'}" data-id="${esc(h.id)}" aria-label="${x.done ? 'Zurücknehmen' : 'Als erledigt markieren'}">${x.done ? '↺' : '✓'}</button>`, x.done));
  }
  if (pc?.state === 'active') {
    for (const s of pc.sessions) rows.push(task('fit', s.name, `${s.min} Min${s.optional ? ' · optional' : ''}`, ({ completed: 'Erledigt', partial: 'Teilweise erledigt', aborted: 'Abgebrochen', not_done: 'Nicht erledigt' })[s.log?.status] || 'Geplant', '<a class="a" href="#/tag">Ansehen</a>', s.log?.status === 'completed'));
    if (!pc.sessions.length) rows.push(task('hea', 'Ruhetag', 'Heute ist bewusst frei. Erholung gehört zum Training.', '', '', false));
    const tl = pc.logs.find(l => l.refKey === 'extra:tennis' && l.date === d);
    if (tl || !pc.sessions.some(s => s.type === 'tennis')) rows.push(tl ? task('fit', 'Tennis eingetragen', 'Zählt als Aktivität.', 'Erledigt', '', true) : task('fit', 'Tennis gespielt?', 'Optional eintragen.', '', '<button class="a" data-o="open" data-d="tDlg">Eintragen</button>'));
  }
  const b = await backupStatus();
  if (b.due) rows.push(task('mot', 'Datensicherung', `Die letzte ist ${b.days} Tage her.`, '', '<a class="a" href="#/einstellungen">Sichern</a>'));
  const facts = await developmentFor(d);
  return `<header class="brand"><span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="13" width="4" height="7" rx="1" fill="#F6F8FA"/><rect x="10" y="9" width="4" height="11" rx="1" fill="#F6F8FA"/><rect x="16" y="4" width="4" height="16" rx="1" fill="#E9762B"/></svg></span><div><b>MoveHub</b><small>Fitness &amp; Health Hub</small></div><a class="prof" href="#/einstellungen" aria-label="Profil und Einstellungen">${svg(I.user)}</a></header>
  <p class="motto">Everything connected. One intelligent hub.</p>
  <nav class="tiles" aria-label="Bereiche">${TILES.map(([h, t, s, p]) => `<a class="tile2" href="${h}"><i>${svg(p)}</i><div><b>${t}</b><span>${s}</span></div></a>`).join('')}</nav>
  <section class="status" aria-label="Status"><div class="lbl"><span class="dot d-${st.dot}"></span>${esc(st.label)}</div><h2>${esc(st.title)}</h2><p>${esc(st.text)}</p><a class="act" href="${st.action.href}">${esc(st.action.label)}</a></section>
  <section class="card day" aria-label="Dein Tag"><h2>Dein Tag</h2>${rows.length ? rows.join('') : '<p class="mut">Heute ist nichts offen.</p>'}
  <div><button class="linkbtn" data-o="open" data-d="wDlg">Gewicht freiwillig eintragen</button><a class="linkbtn" href="#/tag">Heute im Detail</a></div></section>
  <section class="card facts" aria-label="Deine Entwicklung"><h2>Deine Entwicklung</h2>${facts.length ? facts.map(f => `<p><span>${esc(f.label)}</span><b>${esc(f.value)}</b></p>`).join('') : '<p class="mut">Sobald du Gewicht oder Einheiten einträgst, erscheint hier deine Entwicklung.</p>'}<a class="linkbtn" href="#/fortschritt">Zum Fortschritt</a></section>
  <dialog id="wDlg"><h2>Gewicht eintragen</h2>${weightForm()}<button class="btn" data-o="close">Abbrechen</button></dialog>
  <dialog id="tDlg"><h2>Tennis gespielt</h2><p class="mut">Wie anstrengend war es?</p><div class="bar">${[['light', 'Leicht'], ['medium', 'Mittel'], ['hard', 'Anstrengend']].map(([e, l]) => `<button class="btn" data-action="plans.tennis" data-e="${e}">${l}</button>`).join('')}</div><button class="btn" data-o="close">Abbrechen</button></dialog>`;
}
listen('click', 'home', e => {
  const el = e.target.closest('[data-o]'); if (!el) return;
  if (el.dataset.o === 'open') document.getElementById(el.dataset.d)?.showModal(); else el.closest('dialog')?.close();
});

// Detailansicht „Heute im Detail“: setzt Bausteine der Module zusammen.
export async function detailScreen() {
  const params = new URLSearchParams(location.hash.split('?')[1]);
  const date = params.get('date') ?? today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || addDays(date, 0) !== date) {
    return '<h1>Ungültiges Datum</h1><a href="#/plaene">Zur Wochenplanung</a>';
  }
  return dayScreen(nutrition => habitsToday(date, nutrition), await getRoutine(), date, params.get('from') === 'plaene');
}
