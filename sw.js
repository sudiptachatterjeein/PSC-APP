/* Catalyst service worker v242
   - App shell: open instantly from cache, refresh quietly in the background, tell the page when a new version is ready.
   - Question banks (.json): cache-first. Re-checked at most once every 7 days. Bump PACK_VERSION when you change any question file
     and every phone will download the new banks once.
   - Banks are kept in their own cache, so a new app version does not make phones re-download ~20 MB. */
const SHELL='psc-shell-v242',PACK_VERSION='1',PACKS='psc-packs-'+PACK_VERSION,WEEK=7*24*3600*1000;
const F=['/','/index.html','/classic.html','/desktop.html','/blackbook-read.html','/manifest.json','/config.js','/app-version.js','/icon.svg','/icon-192.png','/icon-512.png','/pen-font.woff2',
'/catalyst-redesign.css','/omr-theme.css','/arena-theme.css','/habit-engine.css','/ui-revamp.css','/catalyst-v2.css',
'/app-lock.js','/pen-pdf.js','/study-planner.js','/bulk-tools.js','/app-enhancements.js','/intelligence-center.js','/catalyst-backend.js','/catalyst-suite.js','/catalyst-2.js','/catalyst-redesign.js','/habit-engine.js','/focus-arena.js','/nav-flow.js','/arena-ui.js','/ui-home.js','/speed-practice.js','/india-static-gk.js','/english-hub.js','/wbpsc-exam-revision.js','/psc-pro-features.js','/catalyst-v2.js'];
const timed=(ms)=>{const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);return{signal:c.signal,done:()=>clearTimeout(t)}};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(SHELL);
 await Promise.all(F.map(async u=>{const t=timed(7000);try{const r=await fetch(u,{cache:'reload',signal:t.signal});if(r.ok)await cache.put(u,r)}catch(err){}finally{t.done()}}));
 self.skipWaiting();
})()));
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys(),packs=await caches.open(PACKS);
 // keep already-downloaded question banks from older versions instead of downloading them again
 for(const k of keys){if(k.startsWith('psc-quiz-arena-')){const old=await caches.open(k);for(const req of await old.keys()){if(new URL(req.url).pathname.endsWith('.json')&&!(await packs.match(req))){const r=await old.match(req);if(r){const body=await r.blob();await packs.put(new URL(req.url).pathname,new Response(body,{headers:{'Content-Type':'application/json','x-fetched':String(Date.now())}}))}}}}}
 await Promise.all(keys.filter(k=>(k.startsWith('psc-quiz-arena-')||k.startsWith('psc-shell-')&&k!==SHELL||k.startsWith('psc-packs-')&&k!==PACKS)).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
async function tell(msg){const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.postMessage(msg))}
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const shell=await caches.open(SHELL);
  if(req.mode==='navigate'){
   const cached=await shell.match('/index.html');
   const refresh=(async()=>{const t=timed(8000);try{const r=await fetch(req,{cache:'no-cache',signal:t.signal});if(r&&r.ok){const old=cached&&(cached.headers.get('etag')||cached.headers.get('last-modified')),now=r.headers.get('etag')||r.headers.get('last-modified');await shell.put('/index.html',r.clone());if(cached&&old&&now&&old!==now)tell({type:'SHELL_UPDATED'})}return r}finally{t.done()}})();
   if(cached){refresh.catch(()=>{});return cached}
   try{return await refresh}catch(err){return Response.error()}
  }
  if(url.pathname.endsWith('.json')){
   const packs=await caches.open(PACKS),key=url.pathname,cached=await packs.match(key);
   const get=async()=>{const t=timed(20000);try{const r=await fetch(req,{signal:t.signal});if(r&&r.ok&&(r.headers.get('content-type')||'').includes('json')){const body=await r.clone().blob();await packs.put(key,new Response(body,{headers:{'Content-Type':'application/json','x-fetched':String(Date.now())}}))}return r}finally{t.done()}};
   if(cached){const age=Date.now()-(+cached.headers.get('x-fetched')||0);if(age>WEEK)get().catch(()=>{});return cached}
   try{return await get()}catch(err){return Response.error()}
  }
  const cached=await shell.match(req)||await shell.match(url.pathname);
  const refresh=fetch(req).then(r=>{if(r&&r.ok)shell.put(req,r.clone()).catch(()=>{});return r});
  if(cached){refresh.catch(()=>{});return cached}
  try{return await refresh}catch(err){return Response.error()}
 })());
});
