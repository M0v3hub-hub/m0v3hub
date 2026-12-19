// Sucht in den HTML-Vorlagen der Oberfläche Stellen, an denen Nutzer-, Import- oder KI-Daten ohne esc() eingesetzt werden.
// domain/-Dateien bauen reinen Text (Prompt, Statusmeldungen), den die Oberfläche beim Anzeigen escaped. Aufruf: node tests/escaping.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const JS = new URL('../js', import.meta.url).pathname, files = [];
(function w(d) { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? w(p) : n.endsWith('.js') && files.push(p); } })(JS);
// Eigenschaften, die Nutzer, Importdateien oder ChatGPT befüllen können
const RISKY = /\.(name|comment|note|reason|message|summary|title|description|text|goals|notes|background|healthNotes|preferred|facilities|usedApps|work|commitments|appName|label|location|planName|workoutName|howTo|safetyNote|disclaimer|medicalNote|createdAt)\b/;
const SAFE = /esc\(|\bfmt\(|\bkg\(|toLocale|\.length\b|\.join\(/;
let bad = 0, checked = 0;
for (const f of files) {
  if (relative(JS, f).includes('/domain/')) continue;
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (!line.includes('<') || line.trim().startsWith('//')) return;
    for (const m of line.matchAll(/\$\{((?:[^{}]|\{[^{}]*\})*)\}/g)) {
      checked++;
      if (RISKY.test(m[1]) && !SAFE.test(m[1])) { console.log(`FEHLER ${relative(JS, f)}:${i + 1}: unescapter Ausdruck ${m[0].slice(0, 90)}`); bad++; }
    }
  });
}
console.log(bad ? `${bad} Fundstelle(n) prüfen` : `OK Keine unescapten Nutzerdaten in HTML-Vorlagen (${checked} Einsetzstellen geprüft)`);
process.exit(bad ? 1 : 0);
