// Gemeinsame reine Hilfsfunktionen (kein Browserbezug).
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const safe = u => /^https?:\/\/\S+$/i.test(u || '');            // nur http(s)-Links
export const safeIcon = s => /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s || ''); // kein SVG als Nutzer-Icon
export const kg = n => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
export const num = v => (v === '' || v == null ? null : Number(v));
