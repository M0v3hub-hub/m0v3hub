// Gemeinsame Oberfläche: Hinweis-Toast.
let timer;
export const toast = m => { const t = document.querySelector('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 3500); };
