// Beiträge der Module zum KI-Bericht. Das KI-Modul kennt die Module nicht, es sammelt nur.
const providers = [];
export const registerAiContext = fn => { providers.push(fn); };
export const collectAiContext = async () => Object.assign({}, ...(await Promise.all(providers.map(f => f()))));
