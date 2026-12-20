// Öffentliche Schnittstelle des Moduls Einstellungen (Profil, Routine, Gewohnheiten, Datenverwaltung).
export { settingsScreen, initSettings, backupStatus } from './settings.js';
export { habitsToday, habitsDue, seedHabits, initPersonal, getRoutine, aiContext } from './personal.js';
export { defaultHabits } from './domain/habits.js';
