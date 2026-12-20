// Modul Apps & Integrationen: Seite „Apps“, Säulenmodell, App-Katalog, Icons, Einstiegslinks.
import * as db from '../../core/data/db.js';
import { esc, safe, safeIcon } from '../../core/format.js';
import { listen } from '../../core/events.js';
import { PILLARS, INTEGRATIONS, normalizeApp, needsAppMigration, integrationLabel, groupAppsByPillar } from './domain/pillars.js';
const pl = id => `https://play.google.com/store/apps/details?id=${id}`;
// Nur Play-Store-Seiten und offizielle Webadressen. Keine erfundenen Deep Links; fehlt ein Startlink, gilt der Store-Link.
const CATS = [['training', 'Training'], ['ernaehrung', 'Ernährung'], ['gesundheit', 'Gesundheit'], ['audio', 'Audio'], ['ki', 'KI und Unterstützung']];
const PILLAR_CAT = { fitness: 'training', nutrition: 'ernaehrung', health: 'gesundheit', motivation: 'audio', '': 'ki' };
const APPS = [
  ['nrc', 'training', 'fitness', 'Nike Run Club', null, pl('com.nike.plusgps')],
  ['ntc', 'training', 'fitness', 'Nike Training Club', null, pl('com.nike.ntc')],
  ['fddb', 'ernaehrung', 'nutrition', 'FDDB', null, pl('com.fddb')],
  ['tk-app', 'gesundheit', 'health', 'TK-App', null, pl('de.tk.tkapp')],
  ['tk-coach', 'gesundheit', 'health', 'TK-Coach', null, pl('de.tk.tkcoach')],
  ['health-connect', 'gesundheit', '', 'Health Connect', null, pl('com.google.android.apps.healthdata')],
  ['spotify', 'audio', 'motivation', 'Spotify', 'https://open.spotify.com', pl('com.spotify.music')],
  ['chatgpt', 'ki', '', 'ChatGPT', 'https://chatgpt.com', pl('com.openai.chatgpt')],
];
let ctx, st = { edit: false, form: null };
export const initApps = c => { ctx = c; };

const catMapOf = cats => Object.fromEntries(cats.map(c => [c.id, c.name]));

// Wiederholbare, verlustfreie Migration bestehender Apps auf das Säulenmodell (A1). Nichts wird gelöscht.
export async function migrateApps() {
  const cats = await db.all('categories'), apps = await db.all('apps'), catMap = catMapOf(cats);
  let changed = 0;
  for (const a of apps) {
    if (!needsAppMigration(a)) continue;
    await db.put('apps', normalizeApp(a, catMap));
    changed++;
  }
  return changed;
}

export async function seedApps() {
  const hasSeeded = (await db.get('meta', 'appsSeeded')) || (await db.all('categories')).length || (await db.all('apps')).length;
  if (!hasSeeded) {
    for (const [i, [id, name]] of CATS.entries()) await db.put('categories', { id, name, order: i });
    for (const [i, [id, categoryId, pillar, name, launchUrl, fallbackUrl]] of APPS.entries()) {
      await db.put('apps', { id, categoryId, pillar, integration: 'link', name, order: i, launchUrl, fallbackUrl, icon: null, builtIn: true });
    }
    await db.put('meta', { key: 'appsSeeded', value: true });
  }
  await migrateApps();
}

const byOrder = l => l.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const maxOrder = l => l.reduce((m, x) => Math.max(m, x.order ?? 0), -1) + 1;
const mainUrl = a => safe(a.launchUrl) ? a.launchUrl : safe(a.fallbackUrl) ? a.fallbackUrl : '';
const initials = name => String(name || '?').trim().slice(0, 2).toUpperCase();

export async function appsScreen() {
  const cats = byOrder(await db.all('categories')), catMap = catMapOf(cats);
  const apps = byOrder((await db.all('apps')).map(a => normalizeApp(a, catMap)));
  if (st.form) return formView(st.form);
  const { pillars, unassigned } = groupAppsByPillar(apps, catMap);

  // Echte Logos ohne Kacheln/Ränder/Effekte; ohne hinterlegtes Logo dezenter Platzhalter (kein Endzustand, siehe A3/X1).
  const logo = a => safeIcon(a.icon)
    ? `<img class="app-logo" src="${esc(a.icon)}" alt="">`
    : `<span class="app-logo app-ph" title="Vorläufiger Platzhalter – Logo kann unter Bearbeiten hinterlegt werden" aria-hidden="true">${esc(initials(a.name))}</span>`;

  const tile = (a, showStatus = false) => {
    const url = mainUrl(a), statusTxt = integrationLabel(a, !!url);
    const inner = `${logo(a)}<b class="app-name">${esc(a.name)}</b>${showStatus ? `<small class="app-state">${esc(statusTxt)}</small>` : ''}`;
    if (st.edit) return `<button class="app-item" data-ap="edit" data-id="${esc(a.id)}">${inner}</button>`;
    const store = safe(a.launchUrl) && safe(a.fallbackUrl) ? `<a class="app-store" href="${esc(a.fallbackUrl)}" target="_blank" rel="noopener">Store</a>` : '';
    return `<div class="app-wrap">${url ? `<a class="app-item" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(a.name)} (${esc(statusTxt)})">${inner}</a>` : `<button class="app-item" data-ap="nolink">${inner}</button>`}${store}</div>`;
  };

  const countClass = n => n <= 1 ? 'n1' : n === 2 ? 'n2' : 'nm';
  const pillarCard = p => `<section class="pillar pillar-${esc(p.id)}" aria-label="${esc(p.title)}">
    <div class="pillar-head"><h2>${esc(p.title)}</h2><p>${esc(p.subtitle)}</p></div>
    <div class="pillar-body ${countClass(p.apps.length)}">${p.apps.length ? p.apps.map(a => tile(a, st.edit)).join('') : '<p class="pillar-empty">Noch keine App zugeordnet.</p>'}</div>
  </section>`;

  const hasPlaceholders = apps.some(a => !safeIcon(a.icon) && a.pillar);
  const unassignedSec = unassigned.length || st.edit
    ? `<section class="apps-extra" aria-label="Nicht zugeordnete Apps">
        <div class="h"><h2>Nicht zugeordnete Apps</h2><span class="apps-badge">Nur verlinkt</span></div>
        <p class="apps-note">Diese Apps bleiben gespeichert, erscheinen aber nicht in den vier Säulenkarten. Verlinkungen sind keine automatischen Integrationen.</p>
        ${unassigned.length ? `<div class="apps-extra-grid">${unassigned.map(a => tile(a, true)).join('')}</div>` : '<p class="apps-note">Keine weiteren Apps.</p>'}
      </section>`
    : '';

  return `<div class="apps-page">
    <div class="apps-head">
      <div><h1>Deine Apps</h1><p class="apps-sub">Deine Anwendungen, sinnvoll verbunden.</p></div>
      <button class="mini wide apps-edit-btn" data-ap="toggle">${st.edit ? 'Fertig' : 'Bearbeiten'}</button>
    </div>
    <div class="pillars">${pillars.map(pillarCard).join('')}</div>
    ${st.edit ? '<button class="btn p" data-ap="addapp">App hinzufügen</button>' : ''}
    <p class="apps-statusline">Status aller Einträge: <b>Nur verlinkt</b> – es erfolgt keine automatische Synchronisation.${hasPlaceholders ? ' Vorläufige Platzhalter können unter „Bearbeiten“ durch transparente PNG-Logos ersetzt werden.' : ''}</p>
    ${unassignedSec}
  </div>`;
}

function formView(f) {
  const prev = safeIcon(f.icon)
    ? `<img class="app-logo" src="${esc(f.icon)}" alt="">`
    : `<span class="app-logo app-ph">${esc(initials(f.name))}</span>`;
  const pillarOpts = [...PILLARS.map(p => [p.id, p.title]), ['', 'Nicht zugeordnete Apps']];
  const intOpts = Object.entries(INTEGRATIONS);
  return `<div class="apps-page"><h1>${f.id ? 'App bearbeiten' : 'App hinzufügen'}</h1><div class="apps-form">
    <label for="apName">Name</label><input id="apName" maxlength="40" value="${esc(f.name)}">
    <label for="apPillar">Bereich (Säule)</label><select id="apPillar">${pillarOpts.map(([id, label]) => `<option value="${esc(id)}" ${id === (f.pillar ?? '') ? 'selected' : ''}>${esc(label)}</option>`).join('')}</select>
    <label for="apInt">Integrationsstatus</label><select id="apInt">${intOpts.map(([k, l]) => `<option value="${esc(k)}" ${k === (f.integration || 'link') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    <p class="apps-note">Hinweis: Wähle nur einen Status, der tatsächlich zutrifft. Standard ist „Nur verlinkt“.</p>
    <label for="apLaunch">Startlink (optional, beginnt mit https://)</label><input id="apLaunch" type="url" inputmode="url" value="${esc(f.launchUrl)}">
    <label for="apStore">Fallback-Link, z. B. Play Store (optional)</label><input id="apStore" type="url" inputmode="url" value="${esc(f.fallbackUrl)}">
    <label for="apIcon">Logo (optional, PNG mit Transparenz empfohlen)</label><div class="app-prev" id="apPrev">${prev}</div><input id="apIcon" type="file" accept="image/png,image/webp,image/jpeg,image/gif">
    ${f.icon ? '<button class="btn" data-ap="rmicon">Logo entfernen</button>' : ''}
    <button class="btn p" data-ap="save">Speichern</button>
    ${f.id ? '<button class="btn" data-ap="up">Eine Position nach vorn</button><button class="btn" data-ap="down">Eine Position nach hinten</button><button class="btn d" data-ap="del">App löschen</button>' : ''}
    <button class="btn" data-ap="cancel">Abbrechen</button></div></div>`;
}
const val = id => document.getElementById(id)?.value;
function sync() {
  const f = st.form; if (!f || val('apName') === undefined) return;
  Object.assign(f, {
    name: val('apName').trim(),
    pillar: val('apPillar') ?? '',
    integration: val('apInt') || 'link',
    launchUrl: val('apLaunch').trim(),
    fallbackUrl: val('apStore').trim(),
  });
}
async function swap(list, i, j) {
  if (j < 0 || j >= list.length) return false;
  [list[i].order, list[j].order] = [list[j].order, list[i].order];
  await db.put('apps', list[i]); await db.put('apps', list[j]); return true;
}

listen('click', 'apps', async e => {
  const el = e.target.closest('[data-ap]'); if (!el || !ctx) return;
  const act = el.dataset.ap, id = el.dataset.id, f = st.form;
  try {
    const cats = byOrder(await db.all('categories')), catMap = catMapOf(cats);
    const apps = byOrder((await db.all('apps')).map(a => normalizeApp(a, catMap)));
    if (act === 'toggle') st.edit = !st.edit;
    else if (act === 'nolink') return ctx.toast('Für diese App ist kein Link hinterlegt.');
    else if (act === 'edit') st.form = { ...apps.find(a => a.id === id) };
    else if (act === 'addapp') st.form = { id: null, name: '', pillar: 'fitness', integration: 'link', launchUrl: '', fallbackUrl: '', icon: null };
    else if (f) {
      sync();
      if (act === 'cancel') st.form = null;
      else if (act === 'rmicon') f.icon = null;
      else if (act === 'save') {
        if (!f.name) return ctx.toast('Bitte einen Namen eingeben.');
        if ((f.launchUrl && !safe(f.launchUrl)) || (f.fallbackUrl && !safe(f.fallbackUrl))) return ctx.toast('Links müssen mit https:// beginnen.');
        const old = apps.find(a => a.id === f.id), moved = !old || old.pillar !== f.pillar;
        const categoryId = old && old.pillar === f.pillar && old.categoryId ? old.categoryId : (PILLAR_CAT[f.pillar] || 'ki');
        await db.put('apps', {
          ...old,
          id: f.id || 'a-' + Date.now().toString(36),
          name: f.name,
          categoryId,
          pillar: f.pillar,
          integration: Object.prototype.hasOwnProperty.call(INTEGRATIONS, f.integration) ? f.integration : 'link',
          launchUrl: f.launchUrl || null,
          fallbackUrl: f.fallbackUrl || null,
          icon: f.icon || null,
          builtIn: old?.builtIn || false,
          order: moved ? maxOrder(apps) : old.order,
        });
        st.form = null; ctx.toast('App gespeichert');
      } else if (act === 'up' || act === 'down') {
        const mine = apps.filter(a => a.pillar === f.pillar), i = mine.findIndex(a => a.id === f.id);
        ctx.toast((await swap(mine, i, i + (act === 'up' ? -1 : 1))) ? 'Verschoben' : 'Schon am Rand dieses Bereichs');
      } else if (act === 'del') { if (!confirm(`„${f.name}“ wirklich löschen?`)) return; await db.del('apps', f.id); st.form = null; }
    }
    await ctx.render();
  } catch (err) { ctx.toast(`Fehlgeschlagen: ${err.message}`); }
});
listen('change', 'apps', async e => {
  if (e.target.id !== 'apIcon' || !e.target.files[0] || !st.form) return;
  try {
    const bmp = await createImageBitmap(e.target.files[0]), c = document.createElement('canvas'), s = Math.min(128 / bmp.width, 128 / bmp.height, 1);
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    st.form.icon = c.toDataURL('image/png');
    document.getElementById('apPrev').innerHTML = `<img class="app-logo" src="${esc(st.form.icon)}" alt="">`;
  } catch { ctx.toast('Das Bild konnte nicht gelesen werden.'); }
});
