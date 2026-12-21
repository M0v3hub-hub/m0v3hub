// Alltagsroutine und Verfügbarkeit (aus personal.js ausgelagert, T3).
import * as db from '../../core/data/db.js';
import { esc } from '../../core/format.js';
import { listen } from '../../core/events.js';
const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
let ctx;
export const initRoutine = c => { ctx = c; };
export const getRoutine = () => db.get('routine', 'main');

export async function routineSection() {
  const r = (await getRoutine()) || {};
  const x = i => r.days?.[i] || {}, w = (i, n) => (x(i).windows || [])[n] || {};
  return `<details class="card settings-card settings-routine"><summary><b>Alltagsroutine und Verfügbarkeit</b></summary><p class="mut">Alles optional. Leere Felder werden nicht an ChatGPT übergeben, die Trainingsplanung funktioniert auch ohne.</p>
  <form data-p-form="routine"><div class="settings-routine-days">${DAYS.map((n, i0) => { const i = i0 + 1; return `<details class="settings-day"><summary>${n}${x(i).status && x(i).status !== 'normal' ? ' · ' + (x(i).status === 'rest' ? 'Ruhetag' : 'kein Training') : ''}</summary>
    <label for="d${i}s">Tag</label><select id="d${i}s" name="d${i}_status"><option value="normal">Normal</option><option value="no_training" ${x(i).status === 'no_training' ? 'selected' : ''}>Training nicht möglich</option><option value="rest" ${x(i).status === 'rest' ? 'selected' : ''}>Bevorzugter Ruhetag</option></select>
    <label for="d${i}w">Arbeitszeiten</label><input id="d${i}w" name="d${i}_work" value="${esc(x(i).work)}" placeholder="z. B. 8–16 Uhr">
    <label for="d${i}c">Regelmäßige Termine, Familienzeiten</label><input id="d${i}c" name="d${i}_com" value="${esc(x(i).commitments)}">
    <p class="mut">Verfügbare Trainingsfenster</p><div class="row"><input type="time" name="d${i}_f1" value="${esc(w(i, 0).from)}" aria-label="Fenster 1 von"><input type="time" name="d${i}_t1" value="${esc(w(i, 0).to)}" aria-label="Fenster 1 bis"></div>
    <div class="row"><input type="time" name="d${i}_f2" value="${esc(w(i, 1).from)}" aria-label="Fenster 2 von"><input type="time" name="d${i}_t2" value="${esc(w(i, 1).to)}" aria-label="Fenster 2 bis"></div></details>`; }).join('')}
  </div><div class="settings-grid"><div class="settings-field"><label for="rMax">Maximal gewünschte Trainingsdauer (Minuten)</label><input id="rMax" name="maxTrainingDurationMin" type="number" inputmode="numeric" min="5" max="240" step="5" value="${esc(r.maxTrainingDurationMin ?? '')}" placeholder="z. B. 30"><small class="mut">Unabhängig von der verfügbaren Zeit: Wie lange möchtest du höchstens trainieren?</small></div>
  <div class="settings-field"><label for="rPref">Bevorzugte Trainingszeiten</label><input id="rPref" name="preferredTimes" value="${esc(r.preferredTimes)}" placeholder="z. B. abends, nach der Arbeit"></div>
  <div class="settings-field"><label for="rFlex">Flexible Zeitfenster</label><input id="rFlex" name="flexible" value="${esc(r.flexible)}"></div></div><button class="btn p">Alltagsroutine speichern</button></form></details>`;
}

listen('submit', 'settings', async e => {
  const f = e.target.closest('form'); if (f?.dataset.pForm !== 'routine' || !ctx) return; e.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  try {
    const maxRaw = (v.maxTrainingDurationMin || '').trim(), maxDuration = maxRaw ? Number(maxRaw) : null;
    if (maxRaw && (!Number.isInteger(maxDuration) || maxDuration < 5 || maxDuration > 240)) return ctx.toast('Bitte eine maximale Trainingsdauer zwischen 5 und 240 Minuten eingeben.');
    const days = {};
    for (let i = 1; i <= 7; i++) {
      const w = [[v[`d${i}_f1`], v[`d${i}_t1`]], [v[`d${i}_f2`], v[`d${i}_t2`]]].filter(x => x[0] && x[1]).map(([from, to]) => ({ from, to }));
      days[i] = { status: v[`d${i}_status`], work: v[`d${i}_work`].trim(), commitments: v[`d${i}_com`].trim(), windows: w };
    }
    const next = { ...(await getRoutine() || {}), id: 'main', days, preferredTimes: v.preferredTimes.trim(), flexible: v.flexible.trim(), updatedAt: new Date().toISOString() };
    if (maxDuration === null) delete next.maxTrainingDurationMin; else next.maxTrainingDurationMin = maxDuration;
    await db.put('routine', next);
    ctx.toast('Alltagsroutine gespeichert');
    await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
