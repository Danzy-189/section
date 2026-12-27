const base=self.registration.scope
const prefix='section:'+base+':'
const cacheName=prefix+'ca67be64313243c0'
const assets=["index.html","manifest.webmanifest","icon.png"].map(path=>new URL(path,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cacheName)
 await store.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await clients.claim()
})()))
async function openAttachment(request){
 const origin=request.headers.get('origin')
 if(request.headers.get('sec-fetch-site')==='cross-site'||(origin&&origin!=='null'&&origin!==self.location.origin))return new Response(null,{status:403})
 const store=await caches.open(cacheName)
 const page=await store.match(assets[0])
 if(!page)return new Response('Откройте section и повторите попытку.',{status:503})
 let encoded=''
 try{
  const form=await request.formData()
  const value=form.get('project')
  // Some engines expose multipart JSON as a text field instead of a File.
  const file=typeof value==='string'?new File([value],'section.json'):value
  if(file instanceof File&&file.size<=100000&&file.name.toLowerCase().endsWith('.json')){
   const bytes=new Uint8Array(await file.arrayBuffer())
   let binary=''
   for(const byte of bytes)binary+=String.fromCharCode(byte)
   encoded=btoa(binary)
  }
 }catch{}
 // Only base64 enters the inline script. Never cache or upload the attachment.
 const script="<script>history.replaceState(null,'','./');window.sectionOpen('"+encoded+"')</script>"
 const html=(await page.text()).replace('</body>',script+'</body>')
 return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})
}
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 url.search=''
 url.hash=''
 if(event.request.method==='POST'&&url.href===new URL('./receive',base).href){
  event.respondWith(openAttachment(event.request))
  return
 }
 const key=url.href===base?assets[0]:url.href
 if(event.request.method==='GET'&&assets.includes(key))event.respondWith((async()=>{
  const store=await caches.open(cacheName)
  return await store.match(key)||fetch(event.request)
 })())
})
