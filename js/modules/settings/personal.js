// Bündelt Alltagsroutine (routine.js) und Gewohnheiten (habits.js) – aufgeteilt in T3.
import * as db from '../../core/data/db.js';
import { routineText } from './domain/habits.js';
import { initRoutine, getRoutine, routineSection } from './routine.js';
import { initHabits, seedHabits, habitsToday, habitsSection, habitsDue, habitsPromptLines, getHabitHistory } from './habits.js';
export { seedHabits, habitsToday, habitsDue, getRoutine, getHabitHistory };
export const initPersonal = c => { initRoutine(c); initHabits(c); };
export const personalSections = async () => `${await routineSection()}${await habitsSection()}`;
export async function aiContext() {
  return {
    profile: (await db.get('profile', 'main')) || {},
    routineText: routineText(await getRoutine()),
    habitLines: await habitsPromptLines(),
  };
}
