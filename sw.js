const ROOT=new URL('./',self.location.href);
const CACHE='oyo-public-'+ROOT.pathname+'-v1';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./site-config.js','./firebase-config.js','./firebase-backend.js'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('oyo-public-'+ROOT.pathname+'-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==ROOT.origin)return;const base=u.origin+u.pathname;if(!ASSETS.includes(base))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(base,copy));}return r}).catch(()=>caches.match(base)))});
