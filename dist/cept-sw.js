// Keeps the Culdcept table on the device. It looks after cept.html pages only (its scope).
// Pictures and sounds (art/) come from the device at once (a sound's pieces too, once it is kept) and are refreshed from the network behind them; the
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
  const base=new URL('./',self.registration.scope).pathname,path=url.pathname.startsWith(base)?url.pathname.slice(base.length):url.pathname;
  // A sound is asked for in pieces. A kept sound answers each piece from the device; one not kept yet goes to the
  // network as it is (a piece is never stored; the match's preparing fetches whole files).
  if(request.headers.has('range')){
    if(!path.startsWith('art/'))return;
    event.respondWith(caches.open(ART).then(cache=>cache.match(request.url,{ignoreVary:true})).then(kept=>kept?piece(kept,request.headers.get('range')):fetch(request)).catch(()=>fetch(request)));
    return;
  }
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
// The asked-for bytes of a kept file ("bytes=a-b", "bytes=a-" or "bytes=-n").
async function piece(response,range){
  const body=await response.arrayBuffer(),size=body.byteLength,type=response.headers.get('content-type')||'application/octet-stream';
  const match=/^bytes=(\d*)-(\d*)$/.exec((range||'').trim());
  if(!match||match[1]===''&&match[2]==='')return new Response(body,{status:200,headers:{'content-type':type,'accept-ranges':'bytes'}});
  let start,end;
  if(match[1]===''){start=Math.max(0,size-Number(match[2]));end=size-1;}
  else{start=Number(match[1]);end=match[2]===''?size-1:Math.min(size-1,Number(match[2]));}
  if(start>=size||end<start)return new Response(null,{status:416,headers:{'content-range':'bytes */'+size}});
  return new Response(body.slice(start,end+1),{status:206,headers:{'content-type':type,'accept-ranges':'bytes','content-range':'bytes '+start+'-'+end+'/'+size,'content-length':String(end-start+1)}});
}
