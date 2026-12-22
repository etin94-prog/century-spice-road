// The document already has the curtain up before the first blocking stylesheet.
(()=>{
 const root=document.documentElement, pending=new Set();
 let finished=false,rev=0;
 const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 const wait=promise=>{
   if(finished)return;
   rev++;pending.add(promise);
   Promise.resolve(promise).catch(()=>{}).finally(()=>pending.delete(promise));
 };
 window.tableDecode=img=>{if(!finished&&img.decode)wait(img.decode())};
 function reveal(reason){
   if(finished)return;
   finished=true;
   clearTimeout(limit);
   root.dataset.entry=reason;
   root.removeAttribute('aria-busy');
   delete root.dataset.preparing;
   window.dispatchEvent(new Event('table-ready'));
 }
 const limit=setTimeout(()=>reveal('fallback'),12000);
 // Pause only the first reveal. Never reset a saved hand or restart a round.
 addEventListener('load',async()=>{
   try{
     if(document.fonts)wait(document.fonts.ready);
     for(const img of document.images)if(img.currentSrc&&img.loading!=='lazy')window.tableDecode(img);
     const game=new URLSearchParams(location.search).get('game');
     const table=root.dataset.shelf;
     const started=performance.now();
     while(table==='world-table'&&game&&!document.querySelector('#surface')?.children.length&&performance.now()-started<2500)await frame();
     let stable=0;
     while(!finished&&stable<2){
       const before=rev;
       await Promise.allSettled([...pending]);
       await frame();
       stable=before===rev&&!pending.size?stable+1:0;
     }
     reveal('ready');
   }catch{reveal('fallback')}
 },{once:true});
 // Each entry file has its own narrow service-worker scope. No lobby, room or account API.
 if('serviceWorker' in navigator&&window.isSecureContext&&/^https?:$/.test(location.protocol)){
   addEventListener('load',async()=>{
     try{
       const sw=navigator.serviceWorker;
       const reg=await sw.register('table-cache.js',{scope:location.pathname,updateViaCache:'none'});
       if(sw.controller)return;
       const active=reg.active||reg.installing||reg.waiting;
       if(!active)return;
       const warm=()=>active.postMessage({type:'warm-table',urls:performance.getEntriesByType('resource')
         .filter(e=>e.name.startsWith(location.origin+'/')&&['script','link','css','img'].includes(e.initiatorType))
         .map(e=>e.name)});
       if(active.state==='activated')warm();
       else active.addEventListener('statechange',()=>{if(active.state==='activated')warm()});
     }catch{} // Private browsing, blocked storage and local previews use native HTTP caching.
   },{once:true})
 }
})();
