const cacheName='folio-shell-6'
const local=['./','index.html','style.css','icon.svg','manifest.webmanifest','vendor.js','tags.js','synth.js','art.js','player.js','../glass/gsap.min.js','../glass/simple.js','../transitions.css','LICENSES.txt','FLOW-NOTICES.txt','../glass/licenses.txt','flow.css','flow.js','nano.css','nano.js'].map(p=>new URL(p,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(local)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('folio-shell-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!local.includes(e.request.url))return
 e.respondWith(fetch(e.request).then(r=>{
  if(r.ok){const copy=r.clone();caches.open(cacheName).then(c=>c.put(e.request,copy))}
  return r
 }).catch(()=>caches.match(e.request)))
})
