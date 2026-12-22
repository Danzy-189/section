const base=self.registration.scope
const prefix='section:'+base+':'
const cacheName=prefix+'eaddda80e591bcd5'
const assets=["index.html","manifest.webmanifest","icon.png"].map(path=>new URL(path,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cacheName)
 await store.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 url.search=''
 url.hash=''
 const key=url.href===base?assets[0]:url.href
 if(event.request.method==='GET'&&assets.includes(key))event.respondWith((async()=>{
  const store=await caches.open(cacheName)
  return await store.match(key)||fetch(event.request)
 })())
})
