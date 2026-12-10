/* Catalyst service worker v172: six-hour sync cadence + reduced background activity. */
const C='psc-quiz-arena-v172';
const F=['/','/index.html','/classic.html','/questions.json','/english_advanced_packs.json','/error_correction_pack.json','/guide.json','/prepositions_pack.json','/history_science_pack.json','/indian_history_practice_pack.json','/indian_history_batch_01.json','/more_pack.json','/special_pack.json','/wbpsc_sets_pack.json','/ultra_pack.json','/math_pack.json','/general_science_ssc_mts.json','/ca_pack.json','/ca_nov25_pack.json','/daily_super_set_500.json','/daily_english_grammar_50.json','/wbpsc_gs_capsule_pack.json','/static_gk_pack.json','/config.js','/study-planner.js','/bulk-tools.js','/app-version.js','/app-enhancements.js','/intelligence-center.js','/catalyst-backend.js','/catalyst-suite.js','/catalyst-2.js','/speed-practice.js','/india-static-gk.js','/desktop.html','/icon.svg','/manifest.json','/icon-192.png','/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(C);
 // Cache each asset independently: one missing optional asset must not abort the update.
 await Promise.all(F.map(async url=>{
  try{const response=await fetch(url,{cache:'no-store'});if(response.ok)await cache.put(url,response);}
  catch(error){console.warn('Precache skipped:',url,error);}
 }));
})().then(()=>self.skipWaiting())));
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key.startsWith('psc-quiz-arena-')&&key!==C).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(C);
  try{
   // Bypass stale browser HTTP cache so published scripts and data arrive promptly.
   const freshRequest=new Request(request,{cache:'no-store'});
   const response=await fetch(freshRequest);
   if(response&&response.ok)cache.put(request,response.clone()).catch(()=>{});
   return response;
  }catch(error){
   return await cache.match(request)||await cache.match(new URL(request.url).pathname)||(
    request.mode==='navigate'?await cache.match('/index.html'):undefined
   )||Response.error();
  }
 })());
});
