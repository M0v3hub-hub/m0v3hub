// Konsistenz: Syntax-unabhängige Prüfungen, die bei Umbauten typischerweise brechen. Aufruf: node tests/consistency.mjs
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, normalize, relative } from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname; let bad = 0;
const ok = (n, c, i = '') => { console.log(`${c ? 'OK  ' : 'FEHLER'} ${n} ${c ? '' : i}`); if (!c) bad++; };
const files = []; (function w(d) { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? w(p) : n.endsWith('.js') && files.push(p); } })(join(ROOT, 'js'));
const miss = files.flatMap(f => [...readFileSync(f, 'utf8').matchAll(/from '(\.[^']+)'/g)].map(m => [relative(ROOT, f), m[1], existsSync(normalize(join(dirname(f), m[1])))]).filter(x => !x[2]));
ok('Alle Importe zeigen auf vorhandene Dateien', !miss.length, JSON.stringify(miss));
const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8'), assets = [...sw.match(/ASSETS=\[(.*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
ok('Service-Worker-Liste: alle Dateien vorhanden', assets.every(a => a === './' || existsSync(join(ROOT, a))), assets.filter(a => a !== './' && !existsSync(join(ROOT, a))).join(', '));
ok('Service-Worker-Liste: alle Skripte enthalten', files.every(f => assets.includes(relative(ROOT, f))), files.map(f => relative(ROOT, f)).filter(f => !assets.includes(f)).join(', '));
const v = readFileSync(join(ROOT, 'js/core/version.js'), 'utf8').match(/VERSION = '([^']+)'/)[1];
ok(`Version ${v} in App und Service Worker gleich`, sw.includes(`movehub-${v}`));
for (const f of ['manifest.webmanifest', 'schema/movehub-plan.schema.json', 'schema/movehub-backup.schema.json', 'examples/beispielplan-einstieg.json']) { try { JSON.parse(readFileSync(join(ROOT, f), 'utf8')); ok(`${f} ist gültiges JSON`, true); } catch (e) { ok(`${f} ist gültiges JSON`, false, e.message); } }
import { execFileSync } from 'node:child_process';
for (const [n, a] of [['Dateiliste in sw.js ist aktuell (tools/sync-sw.mjs)', 'tools/sync-sw.mjs'], ['docs/CODEMAP.md ist aktuell (tools/codemap.mjs)', 'tools/codemap.mjs']]) { let good = true; try { execFileSync('node', [join(ROOT, a), '--check'], { stdio: 'pipe' }); } catch { good = false; } ok(n, good, 'Siehe Hinweis des Werkzeugs'); }
process.exit(bad ? 1 : 0);
