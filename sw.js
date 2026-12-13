const C='psc-lite-v248';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/index.html','/packs.json','/config.js'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('psc-shell-')||n.startsWith('psc-lite-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith((async()=>{const hit=await caches.match(r,{ignoreSearch:true});const net=fetch(r).then(async x=>{if(x.ok&&x.status===200)await(await caches.open(C)).put(r,x.clone());return x});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net})())});
