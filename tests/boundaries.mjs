// Modulgrenzen prüfen. Aufruf: node tests/boundaries.mjs  (bei Bedarf: --update-baseline)
// Das Modul ergibt sich aus dem Ordner: core/ (Basis), modules/<name>/, home/ (Dashboard), app.js (Start, darf alles zusammensetzen).
// R1  Ein Modul importiert andere Module nur über deren index.js. Nichts importiert home/.
// R2  Die Basis (core/) importiert kein Modul.
// R3  domain/-Dateien bleiben rein (kein Browser, keine Datenbank).
// R4  Nur der Eigentümer greift auf seine Speicher zu (home/ gar nicht).
// R5  Keine Abhängigkeitszyklen zwischen Modulen.
// R6  Die Startseite löst fremde Aktionen nur über data-action="modul.name" aus, nie über interne Familien (data-t, data-p, ...).
// Bekannte Verstöße stünden in tests/boundaries-baseline.json (Ziel und aktueller Stand: leer).
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, normalize, relative } from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname, JS = join(ROOT, 'js');
const OWNER = { plans: 'plans', sessionLogs: 'plans', adaptationLog: 'plans', apps: 'apps', categories: 'apps', weights: 'progress', profile: 'settings', settings: 'settings', routine: 'settings', habits: 'settings', habitCompletions: 'settings', meta: 'core' };
const modOf = r => r.startsWith('core/') ? 'core' : r.startsWith('modules/') ? r.split('/')[1] : r.startsWith('home/') ? 'home' : r === 'app.js' ? 'boot' : null;
const isIndex = r => /^modules\/\w+\/index\.js$/.test(r);
const files = []; (function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : n.endsWith('.js') && files.push(p); } })(JS);
const rel = f => relative(JS, f).replaceAll('\\', '/'), found = new Set(), unknown = [], deps = new Map();
for (const f of files) {
  const r = rel(f), mod = modOf(r), src = readFileSync(f, 'utf8');
  if (!mod) { unknown.push(r); continue; }
  for (const m of src.matchAll(/from '(\.[^']+)'/g)) {
    const t = rel(normalize(join(dirname(f), m[1]))), tm = modOf(t);
    if (!tm || tm === mod || tm === 'core' || mod === 'boot') continue;
    if (mod === 'core') { found.add(`R2 Basis importiert Modul: ${r} -> ${t}`); continue; }
    if (tm === 'home' || !isIndex(t)) found.add(`R1 ${mod} importiert ${tm} nicht über die Schnittstelle: ${r} -> ${t}`);
    else if (mod !== 'home') (deps.get(mod) || deps.set(mod, new Set()).get(mod)).add(tm);
  }
  if (mod !== 'core' && mod !== 'boot') for (const m of src.matchAll(/db\.(?:get|all|put|del)\('(\w+)'/g)) {
    const o = OWNER[m[1]]; if (o && o !== mod && o !== 'core') found.add(`R4 ${mod} greift auf ${m[1]} zu (Eigentümer: ${o}): ${r}`);
  }
  if (mod === 'home' && /data-(t|p|h|ap|g|act)=/.test(src)) found.add(`R6 home nutzt interne Aktionsfamilie des Moduls: ${r}`);
  if (r.includes('/domain/') && /\b(document|window|indexedDB|localStorage|navigator)\b/.test(src.replace(/\/\/.*$/gm, ''))) found.add(`R3 domain-Datei nutzt Browser-Funktionen: ${r}`);
}
const seen = new Set(), stack = [];
function dfs(n) { if (stack.includes(n)) { found.add(`R5 Zyklus: ${[...stack.slice(stack.indexOf(n)), n].join(' -> ')}`); return; } if (seen.has(n)) return; seen.add(n); stack.push(n); for (const x of deps.get(n) || []) dfs(x); stack.pop(); }
for (const n of deps.keys()) { stack.length = 0; dfs(n); }
const list = [...found].sort(), basePath = join(ROOT, 'tests/boundaries-baseline.json');
if (process.argv.includes('--update-baseline')) { writeFileSync(basePath, JSON.stringify(list, null, 2) + '\n'); console.log(`Basislinie geschrieben: ${list.length} bekannte Verstöße`); process.exit(0); }
const base = new Set(existsSync(basePath) ? JSON.parse(readFileSync(basePath, 'utf8')) : []);
const neu = list.filter(x => !base.has(x)), weg = [...base].filter(x => !found.has(x));
console.log(`Modulabhängigkeiten: ${[...deps].map(([k, v]) => `${k} -> ${[...v].join(', ')}`).join(' | ')}`);
if (unknown.length) { console.log('FEHLER Dateien außerhalb von core/, modules/, home/:', unknown.join(', ')); process.exit(1); }
if (weg.length) console.log(`Behoben (aus der Basislinie entfernen mit --update-baseline): ${weg.length}`);
if (neu.length) { console.log('FEHLER Verstöße gegen die Modulgrenzen:'); neu.forEach(x => console.log(' - ' + x)); process.exit(1); }
console.log(`OK Keine Verstöße gegen die Modulgrenzen (bekannte: ${base.size})`);
