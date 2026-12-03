// Keeps the Culdcept table on the device. It looks after cept.html pages only (its scope).
// Pictures and sounds (art/) come from the device at once (a sound's pieces too, once it is kept), are fetched only
// once when not kept yet, and are refreshed from the network behind them; the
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
  // A sound is asked for in pieces. A kept sound answers each piece from the device. A sound not kept yet is fetched
  // whole once: the player's first ask (from the start) is answered with that one download as it arrives while the
  // device keeps it, so nothing is fetched twice; any other piece goes to the network while the whole file comes in.
  if(request.headers.has('range')){
    if(!path.startsWith('art/'))return;
    event.respondWith(answerPiece(request).catch(()=>fetch(request)));
    return;
  }
  if(path.startsWith('art/')){
    event.respondWith((async()=>{
      let cache;try{cache=await caches.open(ART);}catch{return fetch(request);}
      const kept=await cache.match(request);
      // A kept file is rechecked once while this worker runs, not on every ask (nor right after it was fetched).
      if(kept){if(!checked.has(request.url)){checked.add(request.url);fetch(request).then(response=>{if(response.ok&&response.status===200)return cache.put(request,response.clone());}).catch(()=>checked.delete(request.url));}return kept;}
      // A file already coming in (a sound the player started) is waited for, not fetched again.
      if(keeping.has(request.url)){await keeping.get(request.url);const now=await cache.match(request);if(now)return now;}
      return fetchWhole(request.url);
    })());
    return;
  }
  if(/\.(js|css|html|json)$/.test(path)||path===''||request.mode==='navigate'){
    // One copy of a file is kept, the last one fetched, whatever its address carried after "?". A script or a style is
    // checked against the server each time, so a page is never put together from two versions.
    const name=url.origin+url.pathname;
    event.respondWith((async()=>{
      let cache=null;try{cache=await caches.open(CODE);}catch{/* Played from the network alone. */}
      try{
        const response=await (request.mode==='navigate'?fetch(request):fetch(request,{cache:'no-cache'}));
        if(cache&&response.ok&&response.status===200)event.waitUntil(cache.put(name,response.clone()).catch(()=>{}));
        return response;
      }catch{return await cache?.match(name)||Response.error();}
    })());
  }
});
// Files being fetched whole and kept, by address.
const keeping=new Map();
// Files fetched or rechecked while this worker runs.
const checked=new Set();
// Fetches a whole file once: the device keeps one copy as it arrives, and the other is handed back.
function fetchWhole(url){
  let kept=Promise.resolve();
  const response=fetch(url).then(whole=>{
    if(!whole.ok||whole.status!==200||!whole.body)return whole;
    checked.add(url);
    const [keep,give]=whole.body.tee();
    kept=caches.open(ART).then(cache=>cache.put(url,new Response(keep,{status:200,headers:whole.headers}))).catch(()=>{});
    return new Response(give,{status:200,statusText:whole.statusText,headers:whole.headers});
  });
  const done=response.then(()=>kept,()=>{}).finally(()=>keeping.delete(url));
  keeping.set(url,done);
  return response;
}
async function answerPiece(request){
  const url=request.url,range=(request.headers.get('range')||'').trim(),cache=await caches.open(ART);
  let kept=await cache.match(url,{ignoreVary:true});
  if(!kept&&keeping.has(url)){await keeping.get(url);kept=await cache.match(url,{ignoreVary:true});}
  if(kept)return piece(kept,range);
  if(range==='bytes=0-'){
    const whole=await fetchWhole(url),size=Number(whole.headers.get('content-length'));
    if(whole.status!==200||!size||whole.headers.has('content-encoding'))return whole;
    return new Response(whole.body,{status:206,headers:{'content-type':whole.headers.get('content-type')||'audio/mpeg','accept-ranges':'bytes','content-range':'bytes 0-'+(size-1)+'/'+size,'content-length':String(size)}});
  }
  if(!keeping.has(url))fetchWhole(url).then(whole=>whole.body?.cancel()).catch(()=>{});
  return fetch(request);
}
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
