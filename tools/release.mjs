// Setzt App- und Cache-Version für einen Entwicklungsstand oder ein freigegebenes Release.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { syncSw } from './sync-sw.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const format = /^([1-9]\d*)\.(0|[1-9]\d*)(?:-dev(0[1-9]|[1-9]\d+))?$/;
export function validStep(from, to, majorApproved = false) {
  // Einmalige Überleitung der letzten veröffentlichten Altversion.
  if (from === '1.2.7') return to === '1.3-dev01';
  const a = format.exec(from), b = format.exec(to);
  if (!a || !b) return false;
  if (a[3]) {
    const target = a[1] + '.' + a[2];
    return to === target || to === target + '-dev' + String(BigInt(a[3]) + 1n).padStart(2, '0');
  }
  return to === a[1] + '.' + (BigInt(a[2]) + 1n) + '-dev01' ||
    (majorApproved && to === (BigInt(a[1]) + 1n) + '.0-dev01');
}

export function matchesBranch(branch, version) {
  if (!format.test(version)) return false;
  return branch === 'main' ? !version.includes('-dev') : branch === 'movehub/v' + version;
}

function setVersion() {
  const [, , v, flag] = process.argv;
  const branch = execFileSync('git', ['branch', '--show-current'], { cwd: root, encoding: 'utf8' }).trim();
  const app = join(root, 'js/core/version.js'), worker = join(root, 'sw.js');
  const current = readFileSync(app, 'utf8').match(/VERSION = '([^']+)'/)?.[1];
  const sw = readFileSync(worker, 'utf8');
  if (process.argv.length > 4 || (flag !== undefined && flag !== '--major-approved') ||
      branch === 'main' || !matchesBranch(branch, v) || !validStep(current, v, flag === '--major-approved')) {
    throw new Error('Unzulässiger Branch oder Versionswechsel: ' + branch + ' / ' + current + ' → ' + v);
  }
  const oldCache = "const V='movehub-" + current + "';";
  if (!sw.includes(oldCache)) throw new Error('App und Cache stimmen vor dem Wechsel nicht überein.');
  writeFileSync(app, "// App-Version und Cache-Kennung gemeinsam über tools/release.mjs setzen.\nexport const VERSION = '" + v + "';\n");
  writeFileSync(worker, sw.replace(oldCache, "const V='movehub-" + v + "';"));
  syncSw();
  console.log('Version ' + v + ' gesetzt. Changelog und Codeübersicht aktualisieren, dann node tools/check.mjs ausführen.');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) setVersion();
