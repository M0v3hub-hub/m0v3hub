// Öffentliche Schnittstelle des Moduls Trainingspläne.
export { plansScreen, dayScreen, initTraining as initPlans, todaySummary, getLogs, getAdaptations, activePlanData, workoutNames, aiContext, progressSnapshot, completedPlanHistory, purgeHealthData } from './training.js';
export { validatePlan } from './domain/validate.js';
