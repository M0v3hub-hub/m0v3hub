// Zentrale Ereignisverteilung: je Ereignisart genau ein Browser-Listener.
// Module melden ihre Handler mit listen(art, besitzer, fn) an. Aktionen, die ein Modul für ein anderes anbietet,
// heißen action('modul.name', fn) und werden im Markup mit data-action="modul.name" ausgelöst.
const handlers = { click: [], submit: [], change: [], input: [] }, actions = new Map(), wired = new Set();
function wire(type) {
  if (wired.has(type)) return; wired.add(type);
  document.addEventListener(type, e => {
    if (type === 'click') { const el = e.target.closest?.('[data-action]'); const fn = el && actions.get(el.dataset.action); if (fn) Promise.resolve(fn(el, e)).catch(() => {}); }
    for (const h of handlers[type]) Promise.resolve(h.fn(e)).catch(() => {});
  });
}
export function listen(type, owner, fn) { handlers[type].push({ owner, fn }); wire(type); }
export function action(name, fn) { if (actions.has(name)) throw new Error(`Aktion doppelt vergeben: ${name}`); actions.set(name, fn); wire('click'); }
