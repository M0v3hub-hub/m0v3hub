// Modul Einstellungen: Profil, Datensicherung, Speicher, Zurücksetzen (Routine und Gewohnheiten: personal.js).
import * as db from '../../core/data/db.js';
import { exportAll, checkBackup, restore, download } from '../../core/data/backup.js';
import { personalSections } from './personal.js';
import { esc, num } from '../../core/format.js';
import { VERSION } from '../../core/version.js';
import { today } from '../../core/dates.js';
import { listen } from '../../core/events.js';
const $ = s => document.querySelector(s);
let ctx; export const initSettings = c => { ctx = c; };
const toast = m => ctx.toast(m), render = () => ctx.render();
const meta = async k => (await db.get('meta', k))?.value;
export async function backupStatus() {
  const s = await db.get('settings', 'main'), last = (await meta('lastBackupAt')) || (await meta('createdAt')), days = Math.floor((Date.now() - new Date(last)) / 864e5);
  return { days, due: days >= (s?.backupIntervalDays ?? 14) };
}

export async function settingsScreen() {
  const p = await db.get('profile', 'main') || {}, s = await db.get('settings', 'main') || {}, last = await meta('lastBackupAt');
  const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;
  const f = (id, label, v, extra = '') => `<div><label for="${id}">${label}</label><input id="${id}" name="${id}" value="${esc(v)}" ${extra}></div>`;
  return `<h1>Einstellungen</h1>
  <form class="card" data-form="profile"><h2>Persönliches Profil</h2><p class="mut">Bleibt auf diesem Gerät und fließt später in den Bericht für ChatGPT ein.</p>
  <div class="row">${f('ageYears', 'Alter', p.ageYears ?? '', 'type=number inputmode=numeric min=10 max=110')}${f('heightCm', 'Größe (cm)', p.heightCm ?? '', 'type=number inputmode=decimal min=100 max=250')}</div>
  <div class="row">${f('weightKg', 'Gewicht (kg)', p.weightKg ?? '', 'type=number inputmode=decimal step=0.1 min=30 max=400')}${f('sessionsPerWeek', 'Einheiten pro Woche', p.sessionsPerWeek ?? '', 'placeholder="z. B. 3–4"')}</div>
  <label for="goals">Ziele</label><textarea id="goals" name="goals">${esc(p.goals)}</textarea>
  <label for="background">Sportliche Ausgangssituation</label><textarea id="background" name="background">${esc(p.background)}</textarea>
  <label for="healthNotes">Gesundheitlich relevante Trainingshinweise</label><textarea id="healthNotes" name="healthNotes">${esc(p.healthNotes)}</textarea>
  <label for="preferred">Bevorzugte Trainingsarten</label><input id="preferred" name="preferred" value="${esc(p.preferred)}">
  <label for="facilities">Vorhandene Trainingsmöglichkeiten</label><input id="facilities" name="facilities" value="${esc(p.facilities)}">
  <label for="usedApps">Verwendete Fitness- und Gesundheits-Apps</label><input id="usedApps" name="usedApps" value="${esc(p.usedApps)}">
  <label for="notes">Weitere Notizen</label><textarea id="notes" name="notes">${esc(p.notes)}</textarea>
  <button class="btn p">Profil speichern</button></form>
  ${await personalSections()}
  <form class="card" data-form="settings"><h2>Datensicherung</h2>
  <p class="mut">Letzte Sicherung: ${last ? new Date(last).toLocaleString('de-DE') : 'noch nie'}</p>
  ${f('backupIntervalDays', 'Erinnerung nach (Tagen)', s.backupIntervalDays ?? 14, 'type=number inputmode=numeric min=1 max=365')}
  <button class="btn" data-act="export" type="button">Alle Daten sichern (Datei)</button>
  <button class="btn" data-act="pick" type="button">Sicherung wiederherstellen</button>
  <input id="file" type="file" accept="application/json,.json" hidden>
  <button class="btn" type="submit">Erinnerung speichern</button></form>
  <div class="card"><h2>Speicher</h2><p class="mut">${persisted ? 'Der Browser schützt deine Daten vor automatischem Löschen.' : 'Der Browser kann Daten bei Speichermangel löschen. Sichere deshalb regelmäßig.'}</p>
  ${persisted ? '' : '<button class="btn" data-act="persist" type="button">Speicher schützen</button>'}</div>
  <div class="card"><h2>Information</h2><p class="mut">MoveHub ${VERSION}. Kein Ersatz für ärztliche Beratung. Bei Beschwerden Training abbrechen und ärztlich abklären lassen.</p></div>
  <div class="card"><h2>Lokale Daten zurücksetzen</h2><p class="mut">Löscht alles in MoveHub auf diesem Gerät. Heruntergeladene Sicherungsdateien und die Zwischenablage bleiben bestehen. Vorher sichern.</p><button class="btn d" data-act="reset" type="button">Alles löschen</button></div>`;
}


const exportNow = async () => {
  download(await exportAll(VERSION), `movehub-sicherung-${today()}.json`);
  await db.put('meta', { key: 'lastBackupAt', value: new Date().toISOString() });
};
listen('submit', 'settings', async e => {
  const form = e.target.closest('form'); if (!form?.dataset.form) return; e.preventDefault();
  const v = Object.fromEntries(new FormData(form));
  if (form.dataset.form === 'profile') {
    await db.put('profile', { ...(await db.get('profile', 'main')), id: 'main', background: v.background.trim(), healthNotes: v.healthNotes.trim(), preferred: v.preferred.trim(), facilities: v.facilities.trim(), usedApps: v.usedApps.trim(), ageYears: num(v.ageYears), heightCm: num(v.heightCm), weightKg: num(v.weightKg), sessionsPerWeek: v.sessionsPerWeek.trim(), goals: v.goals.trim(), notes: v.notes.trim() });
    toast('Profil gespeichert');
  } else {
    const s = await db.get('settings', 'main') || { id: 'main' }, n = num(v.backupIntervalDays);
    if (!n || n < 1) return toast('Bitte eine Zahl ab 1 eingeben.');
    await db.put('settings', { ...s, backupIntervalDays: n }); toast('Erinnerung gespeichert');
  }
});
listen('click', 'settings', async e => {
  const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
  try {
    if (act === 'export') { await exportNow(); toast('Sicherung wurde heruntergeladen'); await render(); }
    if (act === 'pick') $('#file').click();
    if (act === 'persist') { toast((await navigator.storage.persist()) ? 'Speicher ist geschützt' : 'Der Browser hat den Schutz abgelehnt'); await render(); }
    if (act === 'reset') {
      if (prompt('Alle lokalen Daten in MoveHub werden unwiderruflich gelöscht. Heruntergeladene Sicherungsdateien und die Zwischenablage bleiben bestehen und musst du selbst löschen. Zum Bestätigen LÖSCHEN eingeben:') !== 'LÖSCHEN') return toast('Nichts gelöscht');
      await db.replaceAll({}); await ctx.seed(); toast('Alle lokalen Daten wurden gelöscht'); await render();
    }
  } catch (err) { toast(`Fehlgeschlagen: ${err.message}`); }
});
listen('change', 'settings', async e => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  try {
    const b = JSON.parse(await e.target.files[0].text()), c = checkBackup(b);
    const when = c.exportedAt ? new Date(c.exportedAt).toLocaleString('de-DE') : 'unbekannt';
    if (!confirm(`Sicherung vom ${when}: ${c.plans} Pläne, ${c.logs} Protokolleinträge, ${c.weights} Gewichtswerte.\n\nAlle aktuellen Daten werden ersetzt. Fortfahren?`)) return;
    if (confirm('Den aktuellen Stand vorher als Datei sichern? (OK = ja, Abbrechen = nein)')) await exportNow();
    await restore(b); toast('Sicherung wiederhergestellt'); await render();
  } catch (err) { toast(err instanceof SyntaxError ? 'Die Datei ist kein gültiges JSON.' : err.message); }
  e.target.value = '';
});

