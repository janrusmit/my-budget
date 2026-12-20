const CACHE='my-budget-v4';
const FILES=['./','./index.html','./manifest.webmanifest'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  // Net eie lêers hanteer; GET-versoeke na ander werwe (bv. OCR-program) gaan reguit deur
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  e.respondWith(
    fetch(req)
      .then(res=>{
        if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}
        return res;
      })
      .catch(()=>caches.match(req).then(r=>r||caches.match('./index.html')))
  );
});
