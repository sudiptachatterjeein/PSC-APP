const C='psc-lite-v260';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/index.html','/packs.json','/config.js','/syn_ant_pack.json','/ssc_mock_pack.json'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('psc-shell-')||n.startsWith('psc-lite-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
const fresh=r.mode==='navigate'||u.pathname==='/'||/\.(html|js|css)$/.test(u.pathname);
e.respondWith((async()=>{const put=async x=>{if(x.ok&&x.status===200)await(await caches.open(C)).put(r,x.clone());return x};
if(fresh){try{return await put(await fetch(r,{cache:'no-cache'}))}catch{const h=await caches.match(r,{ignoreSearch:true});if(h)return h;throw 0}}
const hit=await caches.match(r,{ignoreSearch:true}),net=fetch(r).then(put);if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net})())});
