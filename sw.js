// Mobile Crossing – Offline-Speicher
const V='mobile-crossing-v13';
const CORE=['./','index.html','game.js','three.min.js','manifest.webmanifest?v=10','icons/logo.webp','icons/icon-192.png?v=10','icons/icon-512.png?v=10','icons/apple-touch-icon.png?v=10','icons/favicon-32.png?v=10','icons/favicon-96.png?v=10'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))});
