// Säulen- und Integrationsmodell der Apps-Seite (rein, ohne Browser und Datenbank).
export const PILLARS = [
  { id: 'fitness', title: 'Fitness', subtitle: 'Training & Bewegung' },
  { id: 'nutrition', title: 'Ernährung', subtitle: 'Essen & Gewicht' },
  { id: 'health', title: 'Gesundheit', subtitle: 'Gesundheit & Vorsorge' },
  { id: 'motivation', title: 'Motivation', subtitle: 'Musik & Inspiration' },
];
export const PILLAR_IDS = PILLARS.map(p => p.id);

// Stufen laut Leitlinie Abschnitt 7 (X5): im Datenmodell vorbereitet, angezeigt wird nur der tatsächliche Status.
export const INTEGRATIONS = {
  link: 'Nur verlinkt',
  manual: 'Manuell zugeordnet',
  connected: 'Verbunden',
  import: 'Datenimport verfügbar',
};

const CAT_TO_PILLAR = {
  training: 'fitness',
  ernaehrung: 'nutrition',
  gesundheit: 'health',
  audio: 'motivation',
};
const CAT_NAME_TO_PILLAR = {
  training: 'fitness',
  fitness: 'fitness',
  ernährung: 'nutrition',
  ernaehrung: 'nutrition',
  gesundheit: 'health',
  audio: 'motivation',
  motivation: 'motivation',
};
// Health Connect und ChatGPT bleiben gespeichert, gehören aber nicht auf die vier Säulenkarten (Entscheidung X2).
const UNASSIGNED_IDS = new Set(['health-connect', 'chatgpt']);

export function resolvePillar(app, catMap = {}) {
  if (app.pillar !== undefined) return PILLAR_IDS.includes(app.pillar) ? app.pillar : '';
  if (UNASSIGNED_IDS.has(app.id)) return '';
  const byId = CAT_TO_PILLAR[app.categoryId];
  if (byId) return byId;
  const catName = String(catMap[app.categoryId] || '').trim().toLowerCase();
  return CAT_NAME_TO_PILLAR[catName] || '';
}

export function normalizeApp(app, catMap = {}) {
  const pillar = resolvePillar(app, catMap);
  const integration = Object.prototype.hasOwnProperty.call(INTEGRATIONS, app.integration) ? app.integration : 'link';
  return { ...app, pillar, integration };
}

export const needsAppMigration = app => app.pillar === undefined || !Object.prototype.hasOwnProperty.call(INTEGRATIONS, app.integration);

export function integrationLabel(app, hasUrl) {
  if (!hasUrl) return 'Kein Link';
  return INTEGRATIONS[app.integration] || INTEGRATIONS.link;
}

export function groupAppsByPillar(apps, catMap = {}) {
  const norm = [...apps].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(a => normalizeApp(a, catMap));
  const pillars = PILLARS.map(p => ({ ...p, apps: norm.filter(a => a.pillar === p.id) }));
  const unassigned = norm.filter(a => !a.pillar);
  return { pillars, unassigned };
}
