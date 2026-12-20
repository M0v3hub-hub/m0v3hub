// Öffentliche Schnittstelle des KI-Moduls. Es sammelt Beiträge der Module (core/registry), baut den Bericht und kennt keine Fachdaten.
export { gptOpen, gptScreen, initChatgpt as initAi } from './chatgpt.js';
export { buildPrompt as prepareRequest, summarizeLogs, summarizeWeights, transferOverview, SECTIONS, DEFAULT_ON, FUTURE_SOURCES, KINDS, STANDARD_PROMPT_VERSION } from './domain/report.js';
