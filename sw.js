
const prefix='ssma:'+self.registration.scope+':',cache=prefix+'1797070810002'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(["./192.png","./512.png","./app.webmanifest","./index.html","./logo.svg","./paisagem.svg","./assets/index-BrWmQDXU.css","./assets/index-Dz8cC0vi.js","./"].map(path=>new Request(path,{cache:"reload"}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cache)await caches.delete(k);await clients.claim()})()))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))})
