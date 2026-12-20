// Erzeugt den automatischen Teil von docs/CODEMAP.md (Dateien, Schnittstellen, Routen, Datenverantwortung).
// Aufruf: node tools/codemap.mjs  (schreibt)  |  node tools/codemap.mjs --check  (prüft, ob die Datei aktuell ist)
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname, normalize, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = new URL('..', import.meta.url).pathname, JS = join(ROOT, 'js'), DOC = join(ROOT, 'docs/CODEMAP.md');
const START = '<!-- GENERIERT:START (node tools/codemap.mjs) -->', END = '<!-- GENERIERT:ENDE -->';
const owner = JSON.parse(readFileSync(join(ROOT, 'tests/modules.json'), 'utf8')).owner;
const files = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? files(p) : [p]; });
const modOf = r => r.startsWith('core/') ? 'core' : r.startsWith('modules/') ? r.split('/')[1] : r.startsWith('home/') ? 'home' : 'start';
const purpose = src => (src.split('\n').slice(0, 3).find(l => l.startsWith('//')) || '').replace(/^\/\/\s?/, '').replace(/\"\"\"$/, '') || '–';
const exportsOf = src => [...src.matchAll(/export\s+(?:async\s+)?(?:function|const|class)\s+(\w+)/g)].map(m => m[1]).concat([...src.matchAll(/export\s*\{([^}]+)\}/g)].flatMap(m => m[1].split(',').map(x => x.trim().split(/\s+as\s+/).pop()).filter(Boolean)));
export function block() {
  const js = files(JS).filter(f => f.endsWith('.js')).map(f => relative(JS, f).replaceAll('\\', '/')).sort(), info = js.map(r => { const s = readFileSync(join(JS, r), 'utf8'); return { r, mod: modOf(r), purpose: purpose(s), ex: exportsOf(s), imps: [...s.matchAll(/from '(\.[^']+)'/g)].map(m => relative(JS, normalize(join(dirname(join(JS, r)), m[1]))).replaceAll('\\', '/')) }; });
  const out = [], by = {};
  info.forEach(i => (by[i.mod] ||= []).push(i));
  out.push('### Dateien (js/)\n');
  for (const mod of ['start', 'core', 'home', 'plans', 'apps', 'progress', 'settings', 'ai']) {
    if (!by[mod]) continue;
    out.push(`**${mod}**\n\n| Datei | Zweck | Exporte |\n|---|---|---|`);
    by[mod].forEach(i => out.push(`| \`${i.r}\` | ${i.purpose.replaceAll('|', '/')} | ${i.ex.length ? i.ex.map(e => `\`${e}\``).join(', ') : '–'} |`));
    out.push('');
  }
  const deps = {}; info.filter(i => !['core', 'start'].includes(i.mod)).forEach(i => i.imps.forEach(t => { const tm = modOf(t); if (tm !== i.mod && tm !== 'core') (deps[i.mod] ||= new Set()).add(tm); }));
  out.push('### Abhängigkeiten zwischen Modulen\n', Object.entries(deps).map(([k, v]) => `- \`${k}\` → ${[...v].map(x => `\`${x}\``).join(', ')}`).join('\n'), '');
  const app = readFileSync(join(JS, 'app.js'), 'utf8'), routes = [...(app.match(/registerScreens\(\{([^}]*)\}\)/)?.[1] || '').matchAll(/(\w+):\s*(\w+)/g)];
  out.push('### Routen (Hash-Adressen)\n', '| Adresse | Funktion | Datei |\n|---|---|---|', ...routes.map(m => `| \`#/${m[1]}\` | \`${m[2]}\` | \`${info.find(i => i.ex.includes(m[2]))?.r || '?'}\` |`), '');
  out.push('### Datenverantwortung (ein Eigentümer je Speicher, aus tests/modules.json)\n', '| Speicher | Eigentümer |\n|---|---|', ...Object.entries(owner).map(([k, v]) => `| \`${k}\` | ${v === 'core' ? 'Basis' : v} |`), '');
  const extra = ['tests', 'tools'].flatMap(d => files(join(ROOT, d)).filter(f => /\.(mjs|py)$/.test(f)).sort().map(f => `| \`${relative(ROOT, f)}\` | ${purpose(readFileSync(f, 'utf8').replace(/^\"\"\"/, '// '))} |`));
  out.push('### Tests und Werkzeuge\n', '| Datei | Zweck |\n|---|---|', ...extra, '');
  return out.join('\n');
}
export const render = doc => { const i = doc.indexOf(START), j = doc.indexOf(END); return doc.slice(0, i + START.length) + '\n\n' + block() + '\n' + doc.slice(j); };
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const doc = readFileSync(DOC, 'utf8'), n = render(doc);
  if (process.argv.includes('--check')) { console.log(n === doc ? 'OK docs/CODEMAP.md ist aktuell' : 'FEHLER docs/CODEMAP.md veraltet: node tools/codemap.mjs'); process.exit(n === doc ? 0 : 1); }
  writeFileSync(DOC, n); console.log('docs/CODEMAP.md aktualisiert');
}
