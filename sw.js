/* Works offline after the first visit. Large files come from the cache; pages and code prefer the network. */
const V="chess-13",BIG=/\/(engine\/|book\.json|library\.json|explorer\.json|traps\.json|pieces\.css|chess\.js|icons\/)/;
const CORE=["./","index.html","style.css","pieces.css","config.js","chess.js","maia.js","engine.js","rate.js","strategy.js","openings.js","board.js","dossier.js","sync.js","coach.js","app.js","book.json","library.json","explorer.json","traps.json","engine/maia-1100.bin","engine/stockfish-18-lite-single.js","engine/stockfish-18-lite-single.wasm"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("chess-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=async(q,r)=>{if(r.ok){const c=await caches.open(V);await c.put(q,r.clone())}return r};
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
  if(font||BIG.test(u.pathname))e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>keep(e.request,r))));
  else e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>keep(e.request,r)).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match("index.html"))));
});
