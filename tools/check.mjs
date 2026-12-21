// Führt alle automatischen Prüfungen aus. Aufruf: node tools/check.mjs  (--e2e zusätzlich Browser-Tests, braucht Python und Playwright)
import { execFileSync } from 'node:child_process';
const steps = [['Logik-Tests', 'node', ['tests/run.mjs']], ['Modulgrenzen', 'node', ['tests/boundaries.mjs']], ['Konsistenz', 'node', ['tests/consistency.mjs']], ['Escaping', 'node', ['tests/escaping.mjs']]];
if (process.argv.includes('--e2e')) steps.push(['Browser-Tests', 'python3', ['tests/e2e.py']]);
let bad = 0;
for (const [name, cmd, args] of steps) {
  try { execFileSync(cmd, args, { cwd: new URL('..', import.meta.url).pathname, stdio: 'pipe' }); console.log(`OK     ${name}`); }
  catch (e) {
    bad++;
    const stdout = String(e.stdout || '').trim(), stderr = String(e.stderr || '').trim();
    console.log(`FEHLER ${name}${stdout ? '\n--- Ausgabe ---\n' + stdout : ''}${stderr ? '\n--- Fehlerausgabe ---\n' + stderr : ''}`);
  }
}
console.log(bad ? `\n${bad} Prüfung(en) fehlgeschlagen` : '\nAlle Prüfungen bestanden'); process.exit(bad ? 1 : 0);
