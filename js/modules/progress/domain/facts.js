import { fmt } from '../../../core/dates.js';
import { kg } from '../../../core/format.js';
// Nur echte Daten. Keine Platzhalter, keine Nullwerte.
export function developmentFacts({ weights = [], logs = [], today, milestones = [], from7 }) {
  const out = [];
  if (weights.length) { const w = weights.at(-1); out.push({ label: 'Letztes Gewicht', value: `${kg(w.weightKg)} kg · ${fmt(w.date)}` }); }
  if (weights.length >= 2) { const d = Math.round((weights.at(-1).weightKg - weights[0].weightKg) * 10) / 10; out.push({ label: `Seit ${fmt(weights[0].date)}`, value: `${d > 0 ? '+' : d < 0 ? '−' : ''}${kg(Math.abs(d))} kg` }); }
  const done = logs.filter(l => l.status === 'completed' && l.refKey !== 'extra:tennis'), wk = done.filter(l => l.date >= from7);
  if (wk.length) out.push({ label: 'Letzte 7 Tage', value: `${wk.length} Einheit${wk.length > 1 ? 'en' : ''} · ${wk.reduce((s, l) => s + (l.actualDurationMin ?? l.plannedDurationMin ?? 0), 0)} Min` });
  else if (done.length) out.push({ label: 'Einheiten insgesamt', value: String(done.length) });
  if (milestones.length) out.push({ label: 'Meilenstein', value: milestones.at(-1) });
  return out;
}
