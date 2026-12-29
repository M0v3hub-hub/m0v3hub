// Start der Anwendung (Kompositionswurzel): setzt Module zusammen, bereitet die Datenbank vor, registriert den Service Worker.
import * as db from './core/data/db.js';
import { download, configureBackup } from './core/data/backup.js';
import { registerScreens, render, start } from './core/router.js';
import { registerAiContext } from './core/registry.js';
import { toast } from './core/ui.js';
import { esc } from './core/format.js';
import { today } from './core/dates.js';
import { seedApps, appsScreen, initApps, aiContext as appsAi } from './modules/apps/index.js';
import { plansScreen, initPlans, validatePlan, purgeHealthData as purgePlanHealthData, aiContext as plansAi } from './modules/plans/index.js';
import { progressScreen, initProgress, aiContext as progressAi } from './modules/progress/index.js';
import { settingsScreen, initSettings, seedHabits, habitsDue, initPersonal, getHabitHistory, defaultHabits, otherSports, aiContext as settingsAi } from './modules/settings/index.js';
import { initAi } from './modules/ai/index.js';
import { homeScreen, detailScreen } from './home/home.js';
const $ = s => document.querySelector(s);
const systemColorScheme = window.matchMedia('(prefers-color-scheme: dark)');
let selectedAppearance = 'system';
function applyAppearance(mode = 'system') {
  selectedAppearance = ['light', 'dark', 'system'].includes(mode) ? mode : 'system';
  document.documentElement.dataset.theme = selectedAppearance;
  const dark = selectedAppearance === 'dark' || (selectedAppearance === 'system' && systemColorScheme.matches);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = dark ? '#0E151D' : '#F6F8FA'; });
}
systemColorScheme.addEventListener('change', () => { if (selectedAppearance === 'system') applyAppearance('system'); });

async function seed() {
  if (!(await db.get('meta', 'createdAt'))) await db.put('meta', { key: 'createdAt', value: new Date().toISOString() });
  if (!(await db.get('profile', 'main'))) await db.put('profile', { id: 'main' });
  if (!(await db.get('settings', 'main'))) await db.put('settings', { id: 'main', backupIntervalDays: 14, appearance: 'system' });
  const pe = (await db.get('settings', 'main'))?.promptExtra; // Zusatzregeln gehören dem KI-Modul (meta). Einmalig aus dem alten Ort übernehmen, nichts löschen.
  if (pe && !(await db.get('meta', 'promptExtra'))) await db.put('meta', { key: 'promptExtra', value: pe });
  await seedApps();
  await seedHabits();
  if (navigator.storage?.persist && !(await navigator.storage.persisted())) navigator.storage.persist().catch(() => {});
}
configureBackup({ validatePlan, defaultHabits });
registerAiContext(appsAi); registerAiContext(plansAi); registerAiContext(progressAi); registerAiContext(settingsAi);
registerScreens({ heute: homeScreen, tag: detailScreen, plaene: plansScreen, apps: appsScreen, fortschritt: progressScreen, einstellungen: settingsScreen });
start();
const ctx = { render, toast, applyAppearance };
initApps(ctx); const planCleanup = initPlans({ ...ctx, habitsDue, otherSports }); initProgress({ ...ctx, getHabitHistory }); initAi(ctx); initPersonal(ctx); const settingsCleanup = initSettings({ ...ctx, seed, purgePlanHealthData });

function watchUpdates(reg) {
  const show = w => { const b = $('#banner'); b.hidden = false; b.innerHTML = 'Neue Version verfügbar <button>Jetzt aktualisieren</button>'; b.querySelector('button').onclick = () => w.postMessage('SKIP_WAITING'); };
  if (reg.waiting && navigator.serviceWorker.controller) show(reg.waiting);
  reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) show(w); }); });
}
(async () => {
  try {
    if (await db.needsMigration() && confirm('MoveHub erweitert die Datenstruktur. Deine Daten bleiben erhalten. Soll vorher eine Sicherungsdatei mit den bisherigen Daten gespeichert werden? (Empfohlen)')) download({ kind: 'movehub-rohdaten-vor-update', exportedAt: new Date().toISOString(), data: await db.legacyExport() }, `movehub-rohdaten-vor-update-${today()}.json`);
    await seed();
    await Promise.all([planCleanup, settingsCleanup]);
    applyAppearance((await db.get('settings', 'main'))?.appearance || 'system');
  } catch (e) { $('#view').innerHTML = `<h1>Speicher nicht verfügbar</h1><div class="card"><p>MoveHub kann hier keine Daten speichern (${esc(e.message)}). Im privaten Modus ist das oft blockiert.</p></div>`; return; }
  await render();
  if ('serviceWorker' in navigator) {
    let reloaded = false; const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } }); // nur bei Updates neu laden, nicht beim ersten Besuch
    navigator.serviceWorker.register('sw.js').then(watchUpdates).catch(() => {});
  }
})();
