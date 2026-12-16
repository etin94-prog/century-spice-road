// Content-addressed, same-origin static resources only. Keep navigations live.
const base=new URL('./',self.location.href).href;
const bin='table-static-v1:'+base;
let version;
function manifest(){
 return fetch(base+'table-assets.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
}
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function save(cache,key,response,hash){
 if(!response.ok||response.redirected||response.status!==200)return;
 const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
 const actual=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
 if(actual!==hash)return;
 const headers=new Headers(response.headers);
 headers.set('X-Table-Digest',hash);
 headers.set('Cache-Control','no-store');
 headers.delete('Content-Encoding');headers.delete('Content-Length');
 await cache.put(key,new Response(response.body,{headers}));
}
async function resolve(request,map,warming=false){
 const url=new URL(request.url);
 const path=url.pathname.slice(new URL(base).pathname.length);
 const hash=map?.[path];
 if(url.origin!==location.origin||!url.href.startsWith(base)||!/^([a-f0-9]{64})$/.test(hash))return;
 const cache=await caches.open(bin),key=base+path;
 const stored=await cache.match(key);
 const requested=url.searchParams.get('tv');
 if(requested&&!hash.startsWith(requested))return;
 if(stored?.headers.get('X-Table-Digest')===hash)return stored;
 // Warm only from the HTTP cache. Never transfer every game's art on first visit.
 const response=warming?await fetch(request.url,{cache:'only-if-cached',mode:'same-origin'}):
   await fetch(request,{cache:stored?'reload':'no-cache'});
 if(response.ok){
   await save(cache,key,response.clone(),hash).catch(()=>{});
   const saved=await cache.match(key);
   if(saved?.headers.get('X-Table-Digest')===hash)return saved;
 }
 return response;
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.mode==='navigate'){
   version=manifest();e.waitUntil(version);
   return;
 }
 if(r.method!=='GET'||!r.url.startsWith(base)||!['image','script','style','font'].includes(r.destination)||r.headers.has('range'))return;
 const map=version??=manifest();
 e.respondWith(map.then(m=>resolve(r,m)).catch(()=>null).then(v=>v||fetch(r)));
});
self.addEventListener('message',e=>{
 if(e.data?.type!=='warm-table'||!Array.isArray(e.data.urls))return;
 e.waitUntil((async()=>{
   const map=await (version??=manifest());
   if(!map)return;
   for(const url of new Set(e.data.urls.slice(0,180))){
     if(typeof url==='string'&&url.startsWith(base))await resolve(new Request(url),map,true).catch(()=>{});
   }
 })());
});
