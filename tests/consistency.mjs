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
ok(`Version ${v} in App und Service Worker gleich`, sw.includes(`const V='movehub-${v}';`));
import { matchesBranch, validStep } from '../tools/release.mjs';
const branch = process.env.GITHUB_HEAD_REF || (process.env.GITHUB_REF_TYPE === 'branch' && process.env.GITHUB_REF_NAME) ||
  (existsSync(join(ROOT, '.git')) && execFileSync('git', ['branch', '--show-current'], { cwd: ROOT, encoding: 'utf8' }).trim());
ok('Versionsformat und Branch', matchesBranch(branch || 'movehub/v' + v, v));
ok('Changelog beginnt mit aktueller Version', readFileSync(join(ROOT, 'docs/CHANGELOG.md'), 'utf8').split(/\s+/)[1] === v);
ok('Gültige Versionsfolge', validStep('1.2.7', '1.3-dev01') && validStep('1.3-dev01', '1.3-dev02') &&
  validStep('1.3-dev99', '1.3-dev100') && validStep('1.3-dev02', '1.3') && validStep('1.3', '1.4-dev01') &&
  validStep('1.3', '2.0-dev01', true) && matchesBranch('main', '1.3'));
ok('Ungültige Versionsfolgen abgewiesen', !validStep('1.3', '2.0-dev01') && !matchesBranch('main', '1.3-dev01') &&
  !matchesBranch('movehub/v1.3-dev01', '1.3-dev02') && !validStep('1.3-dev01', '1.3-dev03') &&
  ['1.3.0', '1.3-rc01', '1.3-dev00', '1.3-dev1', '1.3-dev001', '1.4-dev01', '1.3-dev02'].every(x => !validStep('1.2.7', x)));
for (const f of ['manifest.webmanifest', 'schema/movehub-plan.schema.json', 'schema/movehub-backup.schema.json', 'examples/beispielplan-einstieg.json']) { try { JSON.parse(readFileSync(join(ROOT, f), 'utf8')); ok(`${f} ist gültiges JSON`, true); } catch (e) { ok(`${f} ist gültiges JSON`, false, e.message); } }
import { execFileSync } from 'node:child_process';
for (const [n, a] of [['Dateiliste in sw.js ist aktuell (tools/sync-sw.mjs)', 'tools/sync-sw.mjs'], ['docs/CODEMAP.md ist aktuell (tools/codemap.mjs)', 'tools/codemap.mjs']]) { let good = true; try { execFileSync('node', [join(ROOT, a), '--check'], { stdio: 'pipe' }); } catch { good = false; } ok(n, good, 'Siehe Hinweis des Werkzeugs'); }
process.exit(bad ? 1 : 0);
