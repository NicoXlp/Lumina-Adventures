// Lumina Adventures – Offline-Speicher
// Alle Spieldateien einer Version liegen zusammen in einem Speicher und werden nie einzeln ausgetauscht,
// damit nie alte und neue Dateien gemischt geladen werden. Neue Version = Nummer in V erhöhen.
const V='lumina-adventures-v288';
// Die Musik ist groß: Sie wird erst geladen, wenn sie gebraucht wird, und bleibt über neue Versionen hinweg gespeichert. Ein anderes Stück braucht darum einen neuen Dateinamen.
const MUSIK='lumina-musik',istMusik=u=>/\/sounds\/(musik-[a-z0-9-]+|(?:fahrt|spuk|bad|schwimmen)-\d+)\.mp3$/.test(u.pathname);
const CORE=['./','index.html','game.js','three.min.js','manifest.webmanifest?v=11','icons/logo.webp','icons/fernturm.webp','icons/inselblick.webp','icons/icon-192.png?v=11','icons/icon-512.png?v=11','icons/apple-touch-icon.png?v=11','icons/favicon-32.png?v=11','icons/favicon-96.png?v=11',
  'fonts/baloo2.woff2','fonts/mplus-rounded-500.woff2','fonts/mplus-rounded-700.woff2','fonts/mplus-rounded-800.woff2','sounds/stein.wav','sounds/gras.wav','sounds/holz.wav','sounds/kanu.mp3','sounds/laufsteg.mp3','sounds/abschied.mp3','sounds/wasser.mp3','sounds/hupe.mp3'];
const URLS=new Set(CORE.map(u=>new URL(u,self.location).href));
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==MUSIK).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const sorry=()=>new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="margin:0;height:100vh;display:grid;place-content:center;text-align:center;background:#f9b294;color:#5a3018;font:700 18px system-ui"><p>Keine Verbindung.<br>Dein Spielstand ist sicher.</p><button onclick="location.reload()" style="font:inherit;padding:14px 22px;border:0;border-radius:18px;background:#b8683a;color:#fff3d8">Noch einmal versuchen</button>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
async function core(r){const nav=r.mode==='navigate';let hit=null;
  // Antwortet der Speicher nicht, nach 3 Sekunden direkt aus dem Netz laden
  try{hit=await Promise.race([caches.open(V).then(c=>c.match(nav?'./':r)),new Promise(ok=>setTimeout(ok,3000))])}catch(e){}
  if(hit)return hit;
  try{return await fetch(nav?r:new Request(r.url,{cache:'no-cache'}))}catch(e){return nav?sorry():Response.error()}}
async function musik(r){let c=null;try{c=await caches.open(MUSIK);const h=await c.match(r.url);if(h)return h}catch(e){}
  const a=await fetch(r.url);if(a.status===200&&c)try{await c.put(r.url,a.clone())}catch(e){}return a}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===self.location.origin&&istMusik(u)){e.respondWith(musik(r));return}
  if(u.origin===self.location.origin&&(r.mode==='navigate'||URLS.has(u.href)))e.respondWith(core(r))});
