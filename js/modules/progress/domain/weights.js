// Gewicht: alle Einträge bleiben erhalten; für Auswertungen zählt je Tag der letzte Eintrag.
export const dailyWeights = ws => { const m = new Map(); [...ws].sort((a, b) => (a.date + (a.time || '')) < (b.date + (b.time || '')) ? -1 : 1).forEach(w => m.set(w.date, w)); return [...m.values()]; };
