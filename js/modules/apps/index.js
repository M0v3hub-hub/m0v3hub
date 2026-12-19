// Öffentliche Schnittstelle des Moduls Apps & Integrationen.
import * as db from '../../core/data/db.js';
import { safe } from '../../core/format.js';
export { appsScreen, seedApps, initApps } from './apps.js';
export const listApps = async () => (await db.all('apps')).sort((a, b) => a.order - b.order);
export const appUrl = a => (a && (safe(a.launchUrl) ? a.launchUrl : safe(a.fallbackUrl) ? a.fallbackUrl : '')) || '';
export const aiContext = async () => ({ apps: (await listApps()).map(a => ({ id: a.id, name: a.name })) });
