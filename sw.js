const C='psc-quiz-arena-v25',F=['/','/index.html','/questions.json','/english_advanced_packs.json','/error_correction_pack.json','/guide.json','/prepositions_pack.json','/history_science_pack.json','/more_pack.json','/special_pack.json','/wbpsc_sets_pack.json','/config.js','/icon.svg','/manifest.json','/icons/icon-192.png','/icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('psc-quiz-arena-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;}).catch(()=>caches.match('/index.html'))));});
