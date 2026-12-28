// Oberfläche des KI-Moduls: Dialog „Mit ChatGPT planen“ (Auswahl, Übersicht, Vorschau, Kopieren). Kennt keine Fachmodule.
import * as db from '../../core/data/db.js';
import { today } from '../../core/dates.js';
import { collectAiContext } from '../../core/registry.js';
import { buildPrompt, transferOverview, SECTIONS, DEFAULT_ON, FUTURE_SOURCES, KINDS, STANDARD_PROMPT_VERSION } from './domain/report.js';
import { esc } from '../../core/format.js';
import { listen } from '../../core/events.js';
let ctx, st = { open: false, kind: 'new', note: '', sec: { ...DEFAULT_ON } };
export const gptOpen = () => st.open;
export const initChatgpt = c => { ctx = c; };
async function build() {
  const ctxData = await collectAiContext(), promptExtra = (await db.get('meta', 'promptExtra'))?.value || '';
  if (!ctxData.plan) st.kind = 'new';
  const fullData = { ...ctxData, promptExtra, today: today() };
  return {
    plan: ctxData.plan,
    promptExtra,
    overview: transferOverview(st.sec, fullData),
    prompt: buildPrompt(st.kind, st.note.trim(), st.sec, fullData),
  };
}
const overviewHtml = items => items.map(it => `<div class="kv-row"><span>${esc(it.label)}</span><b>${it.included ? esc(it.summary) : 'nicht übertragen'}</b></div>`).join('');

export async function gptScreen() {
  const { plan, promptExtra, overview, prompt } = await build();
  return `<h1>Mit ChatGPT planen</h1><div class="card"><p class="mut">MoveHub kann deinen ChatGPT-Verlauf nicht sehen. Es stellt stattdessen diesen Bericht aus drei Datenbereichen zusammen: A) Stammdaten und Routine, B) aktueller Kontext und Fortschritt, C) Gewohnheiten. Standard-Regeln (Version ${STANDARD_PROMPT_VERSION}) und Auftrag kommen ergänzend dazu. Es werden nur vorhandene Angaben übermittelt. Prüfe die Vorschau, bevor du kopierst.</p>
  <div class="bar" aria-label="Planungsauftrag"><button class="btn" data-g="new" aria-pressed="${st.kind === 'new'}">Neuen Plan erstellen</button>${plan ? `<button class="btn" data-g="review" aria-pressed="${st.kind === 'review'}">Aktuellen Plan überprüfen</button>` : ''}</div>
  <form id="gptForm"><label for="gKind">Was soll ChatGPT tun?</label><select id="gKind" name="kind">${KINDS.map(([k, l]) => `<option value="${k}" ${k === st.kind ? 'selected' : ''} ${k !== 'new' && !plan ? 'disabled' : ''}>${l}</option>`).join('')}</select>
  <label for="gNote">Anmerkung (optional)</label><textarea id="gNote" name="note">${esc(st.note)}</textarea>
  <p class="mut">Welche Angaben sollen in den Bericht? (Standard-Regeln und Auftrag sind immer dabei. Einzelprotokolle sind standardmäßig aus.)</p>${SECTIONS.map(([k, l]) => `<label><input type="checkbox" name="${k}" style="width:auto;min-height:0" ${st.sec[k] ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</form></div>
  <div class="card"><h2>Das wird übertragen</h2><p class="mut">Übersicht nach Abschnitt (Anzahl und Zeitraum):</p><div id="gOverview">${overviewHtml(overview)}</div></div>
  ${FUTURE_SOURCES.length ? `<div class="card"><h2>Künftige Datenquellen</h2>${FUTURE_SOURCES.map(s => `<p class="mut"><b>${esc(s.label)}</b> (Standard: aus, nicht verfügbar) – ${esc(s.note)}</p>`).join('')}</div>` : ''}
  <div class="card"><h2>Datenschutz</h2><p>Krankheiten, Beschwerden und körperliche Einschränkungen werden in MoveHub nicht erfasst und nicht an ChatGPT übergeben.</p><p class="mut">Du gibst diesen Text selbst in ChatGPT ein, MoveHub überträgt nichts. Prüfe die Datenschutzeinstellungen deines ChatGPT-Kontos (z. B. Chatverlauf, Verwendung für das Training, temporärer Chat). Der Bericht bleibt in der Zwischenablage, bis du etwas anderes kopierst.</p></div>
  <div class="card"><h2>Vorschau</h2><textarea id="gPrompt" rows="12" readonly>${esc(prompt)}</textarea>
  <button class="btn p" data-g="go">Kopieren und ChatGPT öffnen</button><button class="btn" data-g="copy">Nur kopieren</button>
  <p class="mut">Danach: Antwort von ChatGPT kopieren, in MoveHub unter Pläne auf „Plan importieren“ tippen und einfügen. Bei der Empfehlung, den Plan fortzusetzen, ist kein Import nötig. Ein Planimport ändert nur Pläne, nie dein Profil, deine Routine oder deine Gewohnheiten.</p></div>
  <details class="card"><summary><b>Eigene Zusatzregeln für ChatGPT</b></summary><p class="mut">Gelten dauerhaft für jeden Bericht.</p><textarea id="gExtra">${esc(promptExtra)}</textarea><button class="btn" data-g="saveextra">Zusatzregeln speichern</button></details>
  <button class="btn" data-g="close">Zurück</button>`;
}
listen('click', 'ai', async e => {
  const a = e.target.closest('[data-g]')?.dataset.g; if (!a || !ctx) return;
  if (a === 'open') st.open = true; else if (a === 'close') st.open = false;
  else if (a === 'review' || a === 'new') st.kind = a;
  else if (a === 'saveextra') { await db.put('meta', { key: 'promptExtra', value: document.getElementById('gExtra').value.trim() }); ctx.toast('Zusatzregeln gespeichert'); }
  else {
    try { await navigator.clipboard.writeText(document.getElementById('gPrompt').value); ctx.toast('Bericht kopiert. In ChatGPT einfügen.'); if (a === 'go') window.open('https://chatgpt.com', '_blank', 'noopener'); }
    catch { ctx.toast('Kopieren nicht erlaubt. Markiere den Text in der Vorschau und kopiere ihn von Hand.'); }
    return;
  }
  await ctx.render();
});
listen('input', 'ai', async e => {
  const f = e.target.closest('#gptForm'); if (!f || !ctx) return;
  const d = new FormData(f); st.kind = d.get('kind'); st.note = d.get('note') || ''; for (const [k] of SECTIONS) st.sec[k] = d.has(k);
  const res = await build();
  const ov = document.getElementById('gOverview'); if (ov) ov.innerHTML = overviewHtml(res.overview);
  document.getElementById('gPrompt').value = res.prompt;
});
