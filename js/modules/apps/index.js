// Öffentliche Schnittstelle des Moduls Apps & Integrationen.
import * as db from '../../core/data/db.js';
import { safe } from '../../core/format.js';
import { normalizeApp } from './domain/pillars.js';
export { appsScreen, seedApps, initApps, migrateApps } from './apps.js';
export const listApps = async () => {
  const catMap = Object.fromEntries((await db.all('categories')).map(c => [c.id, c.name]));
  return (await db.all('apps')).map(a => normalizeApp(a, catMap)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};
export const appUrl = a => (a && (safe(a.launchUrl) ? a.launchUrl : safe(a.fallbackUrl) ? a.fallbackUrl : '')) || '';
export const aiContext = async () => ({ apps: (await listApps()).map(a => ({ id: a.id, name: a.name, pillar: a.pillar, integration: a.integration })) });
