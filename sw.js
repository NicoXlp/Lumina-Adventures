// Mobile Crossing – Offline-Speicher
// Alle Spieldateien einer Version liegen zusammen in einem Speicher und werden nie einzeln ausgetauscht,
// damit nie alte und neue Dateien gemischt geladen werden. Neue Version = Nummer in V erhöhen.
const V='mobile-crossing-v14',X='mobile-crossing-extra';
const CORE=['./','index.html','game.js','three.min.js','manifest.webmanifest?v=10','icons/logo.webp','icons/icon-192.png?v=10','icons/icon-512.png?v=10','icons/apple-touch-icon.png?v=10','icons/favicon-32.png?v=10','icons/favicon-96.png?v=10'];
const URLS=new Set(CORE.map(u=>new URL(u,self.location).href));
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==X).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const sorry=()=>new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="margin:0;height:100vh;display:grid;place-content:center;text-align:center;background:#f9b294;color:#5a3018;font:700 18px system-ui"><p>Keine Verbindung.<br>Dein Spielstand ist sicher.</p><button onclick="location.reload()" style="font:inherit;padding:14px 22px;border:0;border-radius:18px;background:#b8683a;color:#fff3d8">Noch einmal versuchen</button>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
async function core(r){const nav=r.mode==='navigate';let hit=null;
  try{hit=await (await caches.open(V)).match(nav?'./':r)}catch(e){}
  if(hit)return hit;
  try{return await fetch(nav?r:new Request(r.url,{cache:'no-cache'}))}catch(e){return nav?sorry():Response.error()}}
async function extra(r){let c=null,hit=null;try{c=await caches.open(X);hit=await c.match(r)}catch(e){}
  if(hit)return hit;
  const res=await fetch(r);if(c&&(res.ok||res.type==='opaque'))c.put(r,res.clone()).catch(()=>{});return res}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===self.location.origin){if(r.mode==='navigate'||URLS.has(u.href))e.respondWith(core(r));return}
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(extra(r))});
