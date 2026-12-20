// Erzeugt die Dateiliste (ASSETS) in sw.js aus den vorhandenen Dateien. Aufruf: node tools/sync-sw.mjs  (--check prüft nur)
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = new URL('..', import.meta.url).pathname;
const walk = (d, ok) => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p, ok) : ok(n) ? [relative(ROOT, p).replaceAll('\\', '/')] : []; }).sort();
export function assetList() {
  return ['./', 'index.html', 'manifest.webmanifest', ...walk(join(ROOT, 'css'), n => n.endsWith('.css')), ...walk(join(ROOT, 'js'), n => n.endsWith('.js')), ...walk(join(ROOT, 'icons'), () => true), ...walk(join(ROOT, 'fonts'), n => /\.woff2?$/.test(n))];
}
export function syncSw(check = false) {
  const p = join(ROOT, 'sw.js'), s = readFileSync(p, 'utf8'), line = `const ASSETS=[${assetList().map(a => `'${a}'`).join(',')}];`, n = s.replace(/const ASSETS=\[.*?\];/s, () => line);
  if (check) return n === s;
  if (n !== s) writeFileSync(p, n); return true;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const check = process.argv.includes('--check'), ok = syncSw(check); console.log(check ? (ok ? 'OK Dateiliste in sw.js ist aktuell' : 'FEHLER Dateiliste in sw.js veraltet: node tools/sync-sw.mjs') : 'Dateiliste in sw.js aktualisiert'); process.exit(ok ? 0 : 1); }
