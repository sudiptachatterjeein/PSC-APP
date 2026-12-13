/* PSC Quiz Arena service worker v240: cache static assets locally; fetch optional packs only when requested. */
const C='psc-quiz-arena-v240';
const F=['/','/pen-pdf.js','/pen-font.woff2','/index.html','/classic.html','/guide.json','/config.js','/study-planner.js','/bulk-tools.js','/app-version.js','/app-enhancements.js','/intelligence-center.js','/catalyst-backend.js','/catalyst-suite.js','/catalyst-2.js','/catalyst-redesign.js','/catalyst-redesign.css','/omr-theme.css','/arena-theme.css','/ui-revamp.css','/ui-home.js','/app-lock.js','/ui-home.js','/app-lock.js','/habit-engine.js','/focus-arena.js','/nav-flow.js','/arena-ui.js','/habit-engine.css','/speed-practice.js','/india-static-gk.js','/desktop.html','/blackbook-read.html','/english-hub.js','/wbpsc-exam-revision.js','/psc-pro-features.js','/math_focus_pack.json','/icon.svg','/manifest.json','/icon-192.png','/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(C);
 // Never let one slow asset hold the entire service-worker installation open.
 await Promise.all(F.map(async url=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7000);
  try{
   const response=await fetch(url,{cache:'reload',signal:controller.signal});
   if(response.ok)await cache.put(url,response);
  }catch(error){console.warn('Precache skipped:',url,error)}
  finally{clearTimeout(timer)}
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
 const url=new URL(request.url);
 event.respondWith((async()=>{
  const cache=await caches.open(C);
  const cached=await cache.match(request)||await cache.match(url.pathname);
  if(request.mode==='navigate'){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
   try{
    const response=await fetch(request,{cache:'no-store',signal:controller.signal});
    if(response&&response.ok)cache.put('/index.html',response.clone()).catch(()=>{});
    return response;
   }catch(error){return cached||await cache.match('/index.html')||Response.error()}
   finally{clearTimeout(timer)}
  }
  // Question banks use stale-while-revalidate: show the cached copy instantly,
  // then refresh it quietly so the next launch has the latest questions.
  if(url.pathname.endsWith('.json')){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
   const refresh=fetch(request,{cache:'no-store',signal:controller.signal}).then(response=>{
    if(response&&response.ok){
     const clone=response.clone();
     if((clone.headers.get('content-type')||'').includes('json'))cache.put(url.pathname,clone).catch(()=>{});
    }
    return response;
   }).finally(()=>clearTimeout(timer));
   if(cached){refresh.catch(error=>console.warn('Question bank refresh skipped:',error));return cached}
   try{
    const response=await refresh;
    if(response&&response.ok)return response;
    throw new Error('Question asset request failed: '+response.status);
   }catch(error){return Response.error()}
  }
  if(cached)return cached;
  try{
   const response=await fetch(request);
   if(response&&response.ok)cache.put(request,response.clone()).catch(()=>{});
   return response;
  }catch(error){return Response.error()}
 })());
});
