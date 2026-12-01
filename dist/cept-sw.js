// Keeps the Culdcept table on the device. It looks after cept.html pages only (its scope).
// Pictures and sounds (art/) come from the device at once and are refreshed from the network behind them; the
// game's own code, pages and data are asked of the network first, so a new version is never held back, and come
// from the device only when the network is not there.
const ART='cept-art-v1',CODE='cept-code-v1';
self.addEventListener('install',event=>{self.skipWaiting();});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cept-')&&![ART,CODE].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin)return;
  // A sound asked for in pieces goes straight to the network.
  if(request.headers.has('range'))return;
  const base=new URL('./',self.registration.scope).pathname,path=url.pathname.startsWith(base)?url.pathname.slice(base.length):url.pathname;
  if(path.startsWith('art/')){
    event.respondWith(caches.open(ART).then(async cache=>{
      const kept=await cache.match(request);
      const fresh=fetch(request).then(response=>{if(response.ok&&response.status===200)cache.put(request,response.clone());return response;});
      if(kept){fresh.catch(()=>{});return kept;}
      return fresh;
    }));
    return;
  }
  if(/\.(js|css|html|json)$/.test(path)||path===''||request.mode==='navigate'){
    event.respondWith(caches.open(CODE).then(cache=>fetch(request).then(response=>{if(response.ok&&response.status===200)cache.put(request,response.clone());return response;})
      .catch(()=>cache.match(request,{ignoreSearch:request.mode==='navigate'}).then(kept=>kept||Response.error()))));
  }
});
