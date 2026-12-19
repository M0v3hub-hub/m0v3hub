const V='movehub-1.2.5';
const ASSETS=['./','index.html','manifest.webmanifest','css/style.css','js/app.js','js/core/data/backup.js','js/core/data/db.js','js/core/dates.js','js/core/events.js','js/core/format.js','js/core/registry.js','js/core/router.js','js/core/ui.js','js/core/version.js','js/home/domain/home.js','js/home/home.js','js/modules/ai/chatgpt.js','js/modules/ai/domain/report.js','js/modules/ai/index.js','js/modules/apps/apps.js','js/modules/apps/index.js','js/modules/plans/domain/calendar.js','js/modules/plans/domain/progression.js','js/modules/plans/domain/validate.js','js/modules/plans/index.js','js/modules/plans/training.js','js/modules/progress/domain/facts.js','js/modules/progress/domain/weights.js','js/modules/progress/history.js','js/modules/progress/index.js','js/modules/settings/domain/habits.js','js/modules/settings/index.js','js/modules/settings/personal.js','js/modules/settings/settings.js','fonts/Montserrat-VF.woff','fonts/DMSans-VF.woff','icons/icon.svg','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())));
});
