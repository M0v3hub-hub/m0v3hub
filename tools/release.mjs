// Setzt die Version (nur dieser Befehl ändert sie). Aufruf: node tools/release.mjs 1.3.0
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { syncSw } from './sync-sw.mjs';
const ROOT = new URL('..', import.meta.url).pathname, v = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.log('Aufruf: node tools/release.mjs 1.3.0'); process.exit(1); }
writeFileSync(join(ROOT, 'js/core/version.js'), `// Versionsnummer der App. Wird nur beim Release geändert (tools/release.mjs), gehört zum Cache-Namen in sw.js.\nexport const VERSION = '${v}';\n`);
const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8'); writeFileSync(join(ROOT, 'sw.js'), sw.replace(/const V='movehub-[^']*'/, `const V='movehub-${v}'`));
syncSw(); console.log(`Version ${v} gesetzt, Dateiliste aktualisiert. Danach: node tools/check.mjs`);
