import { readdirSync, writeFileSync } from "node:fs";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== "sw.js")
  .map(
    (f) =>
      "./" +
      f.parentPath.slice(5).replaceAll("\\", "/").replace(/(.+)/, "$1/") +
      f.name,
  );
writeFileSync(
  "dist/sw.js",
  `
const prefix='ssma:'+self.registration.scope+':',cache=prefix+'${Date.now()}'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(${JSON.stringify([...files, "./"])}.map(path=>new Request(path,{cache:"reload"}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cache)await caches.delete(k);await clients.claim()})()))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))})
`,
);
