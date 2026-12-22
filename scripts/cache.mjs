import { readdirSync, writeFileSync } from "node:fs"
function staticFiles(dir) {
  return readdirSync("dist/" + dir, { withFileTypes: true }).flatMap(
    (entry) => {
      const name = dir + "/" + entry.name
      return entry.isDirectory() ? staticFiles(name) : ["./" + name]
    },
  )
}
const files = [
  "./",
  "./mark.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./app.webmanifest",
  ...["art", "assets"].flatMap(staticFiles),
]
writeFileSync(
  "dist/sw.js",
  `const cacheName="guiding-reader-${Date.now()}"
const files=${JSON.stringify(files)}.map(path=>new URL(path,self.registration.scope).href)
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 for(let i=0;i<files.length;i+=16)await cache.addAll(files.slice(i,i+16))
 await self.skipWaiting()
})()))
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith("guiding-reader-")&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener("fetch",event=>{
 const req=event.request
 if(req.method!=="GET"||!files.includes(req.url))return
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName)
 if(req.mode==="navigate"){
 try{const res=await fetch(req);if(res.ok)return res}catch{}
 }
 return await cache.match(req)||fetch(req)
 })())
})`,
)
