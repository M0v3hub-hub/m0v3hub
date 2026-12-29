// Modul Einstellungen: Profil, Datensicherung, Speicher, Zurücksetzen (Routine und Gewohnheiten: personal.js).
import * as db from '../../core/data/db.js';
import { exportAll, checkBackup, restore, download } from '../../core/data/backup.js';
import { personalSections } from './personal.js';
import { esc, num } from '../../core/format.js';
import { VERSION } from '../../core/version.js';
import { today, addDays, fmt } from '../../core/dates.js';
import { listen } from '../../core/events.js';
const $ = s => document.querySelector(s);
let ctx; export const initSettings = c => { ctx = c; return removeHealthNotes(); };
export async function otherSports() {
  const value = (await db.get('profile', 'main'))?.otherSports;
  return typeof value === 'string' ? value : '';
}
async function removeHealthNotes() {
  const profile = await db.get('profile', 'main');
  if (profile && (Object.hasOwn(profile, 'healthNotes') || Object.hasOwn(profile, 'notes'))) {
    const clean = { ...profile }; delete clean.healthNotes; delete clean.notes;
    await db.put('profile', clean);
  }
}
const toast = m => ctx.toast(m), render = () => ctx.render();
const meta = async k => (await db.get('meta', k))?.value;
export async function backupStatus() {
  const s = await db.get('settings', 'main'), last = (await meta('lastBackupAt')) || (await meta('createdAt')), days = Math.floor((Date.now() - new Date(last)) / 864e5);
  return { days, due: days >= (s?.backupIntervalDays ?? 14) };
}

export async function settingsScreen() {
  const p = await db.get('profile', 'main') || {}, s = await db.get('settings', 'main') || {}, last = await meta('lastBackupAt');
  const raw = await db.exportRaw();
  const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;
  const f = (id, label, v, extra = '') => `<div class="settings-field"><label for="${id}">${label}</label><input id="${id}" name="${id}" value="${esc(v)}" ${extra}></div>`;
  const kv = (k, n) => `<div class="kv-row"><span>${k}</span><b>${n}</b></div>`;
  const legacyCount = (raw.weightEntries?.length || 0) + (raw.dailyChecks?.length || 0);
  const appearance = ['light', 'dark', 'system'].includes(s.appearance) ? s.appearance : 'system';
  const appearanceBlock = `<section class="card settings-card settings-appearance"><div class="settings-card-head"><h2>Darstellung</h2><p class="mut">Erscheinungsbild von MoveHub</p></div><div class="settings-field"><label for="appearance">Modus</label><select id="appearance" name="appearance"><option value="light" ${appearance === 'light' ? 'selected' : ''}>Hell</option><option value="dark" ${appearance === 'dark' ? 'selected' : ''}>Dunkel</option><option value="system" ${appearance === 'system' ? 'selected' : ''}>Systemeinstellung</option></select></div></section>`;
  const feedback = (await db.get('meta', 'feedbackEntries'))?.value || [];
  return `<div class="settings-page"><header class="settings-heading"><h1>Einstellungen</h1><p class="mut">Profil, Alltag, Gewohnheiten und Datensicherheit an einem Ort.</p></header>
  <form class="card settings-card settings-profile" data-form="profile"><div class="settings-card-head"><h2>Persönliches Profil</h2><p class="mut">Bleibt auf diesem Gerät und fließt nur auf Wunsch in den Bericht für ChatGPT ein.</p></div>
  <div class="settings-profile-group"><h3>Stammdaten</h3><div class="row">${f('ageYears', 'Alter', p.ageYears ?? '', 'type=number inputmode=numeric min=10 max=110')}${f('heightCm', 'Größe (cm)', p.heightCm ?? '', 'type=number inputmode=decimal min=100 max=250')}</div>
  <div class="row">${f('weightKg', 'Ausgangsgewicht (kg)', p.weightKg ?? '', 'type=number inputmode=decimal step=0.1 min=30 max=400')}${f('sessionsPerWeek', 'Gewünschte Einheiten pro Woche', p.sessionsPerWeek ?? '', 'placeholder="z. B. 3–4"')}</div></div>
  <div class="settings-profile-group"><h3>Ziele und Trainingsprofil</h3><label for="goals">Ziele</label><textarea id="goals" name="goals">${esc(p.goals)}</textarea>
  <label for="background">Sportliche Ausgangssituation</label><textarea id="background" name="background">${esc(p.background)}</textarea>
  <label for="levelAndPbs">Aktuelles Leistungsniveau und Bestleistungen (optional)</label><textarea id="levelAndPbs" name="levelAndPbs" placeholder="z. B. 5 km in 32 Min, 10 Liegestütze">${esc(p.levelAndPbs)}</textarea>
  <label for="experience">Trainingserfahrung (optional)</label><input id="experience" name="experience" value="${esc(p.experience)}" placeholder="z. B. Wiedereinstieg nach Pause">
  <label for="otherSports">Weitere Sportarten (optional)</label><input id="otherSports" name="otherSports" value="${esc(p.otherSports)}" placeholder="z. B. Radfahren, Tennis">
  <label for="preferred">Bevorzugte Trainingsarten</label><input id="preferred" name="preferred" value="${esc(p.preferred)}">
  <label for="facilities">Vorhandene Trainingsmöglichkeiten</label><input id="facilities" name="facilities" value="${esc(p.facilities)}">
  <label for="usedApps">Verwendete Fitness-Apps</label><input id="usedApps" name="usedApps" value="${esc(p.usedApps)}">
  <button class="btn p">Profil speichern</button></div></form>
  <div class="settings-personal">${await personalSections()}</div>
  <form class="card settings-card settings-backup" data-form="settings"><div class="settings-card-head"><h2>Datensicherung</h2></div>
  <p class="mut">Letzte Sicherung: ${last ? new Date(last).toLocaleString('de-DE') : 'noch nie'}</p>
  ${f('backupIntervalDays', 'Erinnerung nach (Tagen)', s.backupIntervalDays ?? 14, 'type=number inputmode=numeric min=1 max=365')}
  <button class="btn" data-act="export" type="button">Alle Daten sichern (Datei)</button>
  <button class="btn" data-act="pick" type="button">Sicherung wiederherstellen</button>
  <input id="file" type="file" accept="application/json,.json" hidden>
  ${appearanceBlock}  <button class="btn" type="submit">Erinnerung speichern</button></form>
  <div class="card settings-card settings-data-overview"><h2>Datenübersicht</h2><p class="mut">Alle Daten liegen ausschließlich lokal auf diesem Gerät.</p>
  ${kv('Trainingspläne', raw.plans.length)}${kv('Trainingsprotokolle', raw.sessionLogs.filter(log => !log.refKey?.startsWith('task:')).length)}${kv('Planänderungen / Verschiebungen', raw.adaptationLog.length)}${kv('Gewichtseinträge', raw.weights.length)}${kv('Apps', raw.apps.length)}${kv('Gewohnheiten', raw.habits.length)}${kv('Gewohnheits-Abhakungen', raw.habitCompletions.length)}
  ${legacyCount ? `<p class="mut">Altbestand aus Version 1 (unverändert aufbewahrt): ${legacyCount} Einträge.</p>` : ''}
  <p class="mut">Einzelne Trainingsprotokolle löschst du unter „Fortschritt“ → Trainingsverlauf, einzelne Gewichtseinträge unter „Fortschritt“ → Gewicht.</p></div>
  <details class="card settings-card settings-maintenance"><summary><b>Alte Gewohnheits-Abhakungen bereinigen</b></summary><p class="mut">Entfernt nur Abhakungen älter als der gewählte Zeitraum. Empfehlung: vorher sichern. Bereinigung für Protokolle findest du unter „Pläne“, für Gewicht unter „Fortschritt“.</p>
  <label for="stPrune">Behalten</label><select id="stPrune"><option value="180">Letzte 6 Monate</option><option value="365" selected>Letzte 12 Monate</option><option value="730">Letzte 24 Monate</option></select>
  <button class="btn d" data-act="prune-habits" type="button">Ältere Abhakungen löschen</button></details>
  <div class="card settings-card settings-storage"><h2>Speicher</h2><p class="mut">${persisted ? 'Der Browser schützt deine Daten vor automatischem Löschen.' : 'Der Browser kann Daten bei Speichermangel löschen. Sichere deshalb regelmäßig.'}</p>
  ${persisted ? '' : '<button class="btn" data-act="persist" type="button">Speicher schützen</button>'}</div>
  <div class="card settings-card settings-info"><h2>Information</h2><p class="mut">MoveHub ${VERSION}. Dein persönlicher Hub für Trainingsplanung und Fortschritt.</p></div>
  <details class="card settings-card settings-reset"><summary><b>Lokale Daten zurücksetzen</b></summary><p class="mut">Löscht alles in MoveHub auf diesem Gerät. Heruntergeladene Sicherungsdateien und die Zwischenablage bleiben bestehen. Vorher sichern.</p><button class="btn d" data-act="reset" type="button">Alles löschen</button></details>
  <details class="card settings-card settings-feedback"><summary><b>Feedback & Weiterentwicklung</b></summary>
  <p class="mut">Halte Fehler, Verbesserungen und fehlende Funktionen fest. Die Einträge bleiben ausschließlich lokal auf diesem Gerät und werden nicht an einen Server übertragen.</p>
  <form data-form="feedback" class="feedback-form">
    <input type="hidden" name="id" value="">
    <label for="feedbackCategory">Art des Feedbacks</label><select id="feedbackCategory" name="category"><option value="bug">Fehler / Bug</option><option value="improvement">Verbesserung</option><option value="feature">Feature-Wunsch</option><option value="observation">Beobachtung</option></select>
    <label for="feedbackTitle">Kurzer Titel</label><input id="feedbackTitle" name="title" maxlength="120" required placeholder="Worum geht es?">
    <label for="feedbackDescription">Beschreibung</label><textarea id="feedbackDescription" name="description" rows="4" maxlength="5000" required placeholder="Was ist passiert oder was sollte MoveHub künftig tun?"></textarea>
    <label for="feedbackStatus">Status</label><select id="feedbackStatus" name="status"><option value="open">Offen</option><option value="in-progress">In Bearbeitung</option><option value="done">Erledigt</option></select>
    <div class="feedback-actions"><button class="btn p" type="submit">Eintrag speichern</button><button class="btn" type="button" data-act="feedback-cancel">Abbrechen</button></div>
  </form>
  <div class="feedback-list">${feedback.length ? feedback.map(x => {
    const categories = { bug: 'Fehler / Bug', improvement: 'Verbesserung', feature: 'Feature-Wunsch', observation: 'Beobachtung' };
    const statuses = { open: 'Offen', 'in-progress': 'In Bearbeitung', done: 'Erledigt' };
    const date = x.createdAt && !Number.isNaN(Date.parse(x.createdAt)) ? new Date(x.createdAt).toLocaleDateString('de-DE') : 'Datum unbekannt';
    return `<article class="feedback-item"><div class="feedback-item-head"><div><h3>${esc(x.title)}</h3><p class="mut">${categories[x.category] || 'Feedback'} · ${date}</p></div><span class="feedback-status">${statuses[x.status] || 'Offen'}</span></div><p class="feedback-description">${esc(x.description)}</p><div class="feedback-actions"><button class="btn" type="button" data-act="feedback-edit" data-id="${esc(x.id)}">Bearbeiten</button><button class="btn d" type="button" data-act="feedback-delete" data-id="${esc(x.id)}">Löschen</button></div></article>`;
  }).join('') : '<p class="mut">Noch keine Einträge vorhanden.</p>'}</div>
  <button class="btn" type="button" data-act="feedback-export" ${feedback.length ? '' : 'disabled'}>Feedback als JSON exportieren</button>
  <p class="mut">Der Export enthält ausschließlich diese Feedback-Einträge. Du kannst die JSON-Datei anschließend einer KI zur Auswertung und Weiterentwicklung geben. Der Export löscht nichts.</p></details></div>`;
}


const exportNow = async () => {
  download(await exportAll(VERSION), `movehub-sicherung-${today()}.json`);
  await db.put('meta', { key: 'lastBackupAt', value: new Date().toISOString() });
};
listen('submit', 'settings', async e => {
  const form = e.target.closest('form'); if (!form?.dataset.form) return; e.preventDefault();
  const v = Object.fromEntries(new FormData(form));
  if (form.dataset.form === 'feedback') {
    const entries = (await db.get('meta', 'feedbackEntries'))?.value || [];
    const existing = entries.find(x => x.id === v.id);
    const entry = { id: existing?.id || crypto.randomUUID(), category: v.category, title: v.title.trim(), description: v.description.trim(), status: v.status, createdAt: existing?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
    if (!entry.title || !entry.description) return toast('Bitte Titel und Beschreibung ausfüllen.');
    await db.put('meta', { key: 'feedbackEntries', value: existing ? entries.map(x => x.id === entry.id ? entry : x) : [entry, ...entries] });
    toast(existing ? 'Feedback aktualisiert' : 'Feedback gespeichert'); await render(); return;
  }
  if (form.dataset.form === 'profile') {
    await db.put('profile', { ...(await db.get('profile', 'main')), id: 'main', background: v.background.trim(), levelAndPbs: v.levelAndPbs.trim(), experience: v.experience.trim(), otherSports: v.otherSports.trim(), preferred: v.preferred.trim(), facilities: v.facilities.trim(), usedApps: v.usedApps.trim(), ageYears: num(v.ageYears), heightCm: num(v.heightCm), weightKg: num(v.weightKg), sessionsPerWeek: v.sessionsPerWeek.trim(), goals: v.goals.trim() });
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
    if (act === 'feedback-export') {
      const entries = (await db.get('meta', 'feedbackEntries'))?.value || [];
      download({ kind: 'movehub-feedback', schemaVersion: '1.0', exportedAt: new Date().toISOString(), appVersion: VERSION, entries }, `movehub-feedback-${today()}.json`);
      toast('Feedback wurde exportiert');
    }
    if (act === 'feedback-cancel') { const form = $('form[data-form="feedback"]'); form?.reset(); if (form) form.elements.id.value = ''; }
    if (act === 'feedback-edit') {
      const entries = (await db.get('meta', 'feedbackEntries'))?.value || [], item = entries.find(x => x.id === e.target.closest('[data-id]')?.dataset.id);
      if (!item) return toast('Feedback-Eintrag nicht gefunden.');
      const form = $('form[data-form="feedback"]'), details = $('.settings-feedback');
      form.elements.id.value = item.id; form.elements.category.value = item.category; form.elements.title.value = item.title; form.elements.description.value = item.description; form.elements.status.value = item.status || 'open';
      details.open = true; form.scrollIntoView({ behavior: 'smooth', block: 'center' }); form.elements.title.focus();
    }
    if (act === 'feedback-delete') {
      const id = e.target.closest('[data-id]')?.dataset.id;
      if (!confirm('Diesen Feedback-Eintrag endgültig löschen?')) return;
      const entries = (await db.get('meta', 'feedbackEntries'))?.value || [];
      await db.put('meta', { key: 'feedbackEntries', value: entries.filter(x => x.id !== id) });
      toast('Feedback gelöscht'); await render();
    }
    if (act === 'persist') { toast((await navigator.storage.persist()) ? 'Speicher ist geschützt' : 'Der Browser hat den Schutz abgelehnt'); await render(); }
    if (act === 'prune-habits') {
      const days = Number($('#stPrune')?.value || 365), cutoff = addDays(today(), -days);
      const old = (await db.all('habitCompletions')).filter(c => c.date < cutoff);
      if (!old.length) return toast('Keine älteren Abhakungen vorhanden.');
      if (!confirm(`${old.length} Abhakungen vor dem ${fmt(cutoff)} endgültig löschen?\nEmpfehlung: vorher eine Sicherung erstellen.`)) return;
      for (const c of old) await db.del('habitCompletions', c.id);
      toast(`${old.length} Abhakungen gelöscht`); await render();
    }
    if (act === 'reset') {
      if (prompt('Alle lokalen Daten in MoveHub werden unwiderruflich gelöscht. Heruntergeladene Sicherungsdateien und die Zwischenablage bleiben bestehen und musst du selbst löschen. Zum Bestätigen LÖSCHEN eingeben:') !== 'LÖSCHEN') return toast('Nichts gelöscht');
      await db.replaceAll({}); await ctx.seed(); ctx.applyAppearance('system'); toast('Alle lokalen Daten wurden gelöscht'); await render();
    }
  } catch (err) { toast(`Fehlgeschlagen: ${err.message}`); }
});
listen('change', 'settings', async e => {
  if (e.target.id === 'appearance') {
    const appearance = ['light', 'dark', 'system'].includes(e.target.value) ? e.target.value : 'system';
    const settings = await db.get('settings', 'main') || { id: 'main' };
    await db.put('settings', { ...settings, appearance });
    ctx.applyAppearance(appearance);
    toast('Darstellung gespeichert');
    return;
  }
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  try {
    const b = JSON.parse(await e.target.files[0].text()), c = checkBackup(b);
    const when = c.exportedAt ? new Date(c.exportedAt).toLocaleString('de-DE') : 'unbekannt';
    if (!confirm(`Sicherung vom ${when}: ${c.plans} Pläne, ${c.logs} Protokolleinträge, ${c.weights} Gewichtswerte.\n\nAlle aktuellen Daten werden ersetzt. Fortfahren?`)) return;
    if (confirm('Den aktuellen Stand vorher als Datei sichern? (OK = ja, Abbrechen = nein)')) await exportNow();
    const feedbackEntries = (await db.get('meta', 'feedbackEntries'))?.value || [];
    await restore(b);
    if (feedbackEntries.length) await db.put('meta', { key: 'feedbackEntries', value: feedbackEntries });
    await removeHealthNotes(); await ctx.purgePlanHealthData?.(); ctx.applyAppearance((await db.get('settings', 'main'))?.appearance || 'system'); toast('Sicherung wiederhergestellt'); await render();
  } catch (err) { toast(err instanceof SyntaxError ? 'Die Datei ist kein gültiges JSON.' : err.message); }
  e.target.value = '';
});

