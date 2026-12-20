// Navigation und Routing (Basis). Bildschirme werden beim Start registriert, das Routing kennt keine Module.
import { esc } from './format.js';
const $ = s => document.querySelector(s);
export const NAV = [
  ['heute', 'Übersicht', 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  ['plaene', 'Pläne', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 10h18M8 2v4M16 2v4'],
  ['apps', 'Apps', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
  ['fortschritt', 'Fortschritt', 'M4 20V10M10 20V4M16 20v-8M22 20H2'],
  ['einstellungen', 'Einstellungen', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6'],
];
let screens = {};
export const registerScreens = map => { screens = map; };
export async function render() {
  const key = (location.hash.match(/^#\/(\w+)/) || [])[1] || 'heute', known = screens[key] ? key : 'heute', cur = NAV.some(n => n[0] === known) ? known : 'heute';
  document.body.dataset.route = known;
  $('#nav').innerHTML = NAV.map(([k, l, d]) => `<a href="#/${k}" ${k === cur ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${l}</a>`).join('');
  try { $('#view').innerHTML = await screens[known](); }
  catch (e) { $('#view').innerHTML = `<h1>Fehler</h1><div class="card"><p>Die Daten konnten nicht gelesen werden: ${esc(e.message)}</p></div>`; }
  scrollTo(0, 0);
}
export const start = () => addEventListener('hashchange', render);
