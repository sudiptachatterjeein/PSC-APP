const C='psc-quiz-arena-v101',F=['/','/index.html','/questions.json','/english_advanced_packs.json','/error_correction_pack.json','/guide.json','/prepositions_pack.json','/history_science_pack.json','/indian_history_practice_pack.json','/indian_history_batch_01.json','/more_pack.json','/special_pack.json','/wbpsc_sets_pack.json','/ultra_pack.json','/math_pack.json','/general_science_ssc_mts.json','/ca_pack.json','/ca_nov25_pack.json','/daily_super_set_500.json','/daily_english_grammar_50.json','/config.js','/study-planner.js','/bulk-tools.js','/app-version.js','/app-enhancements.js','/intelligence-center.js','/power-centre.js','/catalyst-backend.js','/catalyst-suite.js','/catalyst-2.js','/speed-practice.js','/india-static-gk.js','/desktop.html','/icon.svg','/manifest.json','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('psc-quiz-arena-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/index.html'))));
  return;
 }
 e.respondWith(caches.open(C).then(async cache=>{
  const cached=await cache.match(e.request);
  const network=fetch(e.request).then(r=>{if(r.ok)cache.put(e.request,r.clone()).catch(()=>{});return r;});
  if(cached){e.waitUntil(network.catch(()=>{}));return cached;}
  return network.catch(()=>cache.match('/index.html'));
 }));
});
