import { addDays, diffDays, fmt, monday } from '../../../core/dates.js';
import { kg } from '../../../core/format.js';
export function activityMinutes(log) {
  if (log.status === 'partial') return log.actualDurationMin ?? 0;
  if (log.status !== 'completed') return 0;
  return log.actualDurationMin ?? (log.replacementActivity ? 0 : log.plannedDurationMin ?? 0);
}
// Nur echte Daten. Keine Platzhalter, keine Nullwerte.
export function developmentFacts({ weights = [], logs = [], today, milestones = [], from7 }) {
  const out = [];
  if (weights.length) { const w = weights.at(-1); out.push({ label: 'Letztes Gewicht', value: `${kg(w.weightKg)} kg · ${fmt(w.date)}` }); }
  if (weights.length >= 2) { const d = Math.round((weights.at(-1).weightKg - weights[0].weightKg) * 10) / 10; out.push({ label: `Seit ${fmt(weights[0].date)}`, value: `${d > 0 ? '+' : d < 0 ? '−' : ''}${kg(Math.abs(d))} kg` }); }
  const done = logs.filter(l => l.status === 'completed' && l.refKey !== 'extra:tennis'), wk = done.filter(l => l.date >= from7);
  if (wk.length) out.push({ label: 'Letzte 7 Tage', value: `${wk.length} Einheit${wk.length > 1 ? 'en' : ''} · ${wk.reduce((s, l) => s + activityMinutes(l), 0)} Min` });
  else if (done.length) out.push({ label: 'Einheiten insgesamt', value: String(done.length) });
  if (milestones.length) out.push({ label: 'Meilenstein', value: milestones.at(-1) });
  return out;
}

// Zielentwicklung des aktiven Plans (F4). Rein, nutzt nur vorhandene Plan- und Protokolldaten.
export function goalProgress(plan, logs = [], today) {
  if (!plan?.goals?.length) return [];
  const week = Math.floor(diffDays(monday(plan.startDate), today) / 7) + 1;
  let start = 1;
  const phaseRanges = plan.phases.map(p => { const r = { id: p.id, name: p.name, from: start, to: start + p.durationWeeks - 1, goalIds: p.goalIds || [] }; start += p.durationWeeks; return r; });
  const doneCount = logs.filter(l => l.planId === plan.planId && l.status === 'completed' && !l.refKey?.startsWith('extra:')).length;
  return plan.goals.map(g => {
    const phases = phaseRanges.filter(p => p.goalIds.includes(g.id));
    const state = !phases.length ? 'aktiv'
      : phases.every(p => week > p.to) ? 'abgeschlossen'
      : phases.some(p => week >= p.from && week <= p.to) ? 'läuft'
      : 'anstehend';
    return { id: g.id, title: g.title, category: g.category || 'other', state, phases: phases.map(p => p.name), doneCount };
  });
}

// Datenbasierte Erkenntnisse und Zusammenhänge der Säulen (F4). Keine Diagnosen, keine erfundenen Werte.
export function insights({ logs = [], weights = [], today }) {
  const out = [];
  const from28 = addDays(today, -27), prev28 = addDays(today, -55), prevEnd = addDays(today, -28);
  const train = logs.filter(l => !l.refKey?.startsWith('extra:'));
  const recent = train.filter(l => l.date >= from28 && l.date <= today);
  const prev = train.filter(l => l.date >= prev28 && l.date <= prevEnd);
  const mins = list => list.reduce((s, l) => s + activityMinutes(l), 0);

  if (recent.length) {
    const done = recent.filter(l => l.status === 'completed').length;
    const rate = Math.round((done / recent.length) * 100);
    const mNow = mins(recent), mPrev = mins(prev);
    out.push({ pillar: 'Fitness', text: `Letzte 4 Wochen: ${done} von ${recent.length} dokumentierten Einheiten erledigt (${rate}%), ${mNow} Min Trainingszeit${prev.length ? ` (vorherige 4 Wochen: ${mPrev} Min)` : ''}.` });
  }

  const extras = logs.filter(l => l.refKey?.startsWith('extra:activity:') && l.date >= from28 && l.date <= today);
  if (extras.length) out.push({ pillar: 'Fitness', text: `Zusätzliche Aktivitäten in den letzten 4 Wochen: ${extras.length}×, ${mins(extras)} dokumentierte Minuten.` });

  const tennis28 = logs.filter(l => l.refKey === 'extra:tennis' && l.date >= from28 && l.date <= today).length;
  if (tennis28) out.push({ pillar: 'Fitness', text: `Tennis in den letzten 4 Wochen: ${tennis28}× eingetragen.` });

  const w28 = weights.filter(w => w.date >= from28 && w.date <= today).sort((a, b) => a.date < b.date ? -1 : 1);
  if (w28.length >= 2) {
    const d = Math.round((w28.at(-1).weightKg - w28[0].weightKg) * 10) / 10;
    const dir = d < 0 ? 'gesunken' : d > 0 ? 'gestiegen' : 'stabil geblieben';
    out.push({ pillar: 'Ernährung / Gewicht', text: `Gewicht in den letzten 4 Wochen ${dir}: ${d > 0 ? '+' : ''}${kg(d)} kg (${w28.length} Tageswerte).` });
    if (recent.length) {
      out.push({ pillar: 'Zusammenhang', text: `In denselben 4 Wochen wurden ${recent.filter(l => l.status === 'completed').length} Einheiten erledigt und ${kg(w28.at(-1).weightKg)} kg als letzter Wert erfasst.` });
    }
  }

  const wk = {};
  train.filter(l => l.status === 'completed').forEach(l => { const m = monday(l.date); wk[m] = (wk[m] || 0) + 1; });
  let best = 0, cur = 0, prevM = null;
  for (const m of Object.keys(wk).sort()) {
    if (wk[m] < 2) { cur = 0; prevM = null; continue; }
    cur = prevM && diffDays(prevM, m) === 7 ? cur + 1 : 1; prevM = m; best = Math.max(best, cur);
  }
  if (best >= 2) out.push({ pillar: 'Motivation', text: `Längste Serie: ${best} Wochen in Folge mit mindestens 2 Einheiten.` });
  return out;
}
