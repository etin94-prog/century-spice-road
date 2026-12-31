const VERSION="relay-5e6e824e3e420f9b", FILES=["/act.webmanifest","/act/192.png","/act/512.png","/act/cards.webp","/act/cult.webp","/act/hall.webp","/act/iron.webp","/act/jaw.webp","/act/nob.webp","/act/red.webp","/assets/feedback-Dsek49Xl.js","/assets/index-BHVzujWk.js","/assets/iron-CufnyoOq.css","/assets/iron-DmkxNqWJ.js","/assets/modulepreload-polyfill-B5Qt9EMX.js","/assets/phone-check-CLf7R2aS.js","/assets/phone-check-CbbWSzno.css","/assets/sea-BIg5MatZ.css","/assets/sea-CCagj60u.js","/assets/tower-52Mgnic1.css","/assets/tower-Cwf4LI4x.js","/boss.webp","/cards.webp","/climb/acidA.webp","/climb/assassin.webp","/climb/beast.webp","/climb/beetle.webp","/climb/brute.webp","/climb/camp.webp","/climb/cardsA.webp","/climb/chest.webp","/climb/dawnGate.svg","/climb/defender.webp","/climb/dungeon.webp","/climb/effigy.webp","/climb/event.webp","/climb/extra.webp","/climb/fat.webp","/climb/fly.webp","/climb/fog.webp","/climb/forest.webp","/climb/fungi.webp","/climb/guardian.webp","/climb/hero.webp","/climb/hex.webp","/climb/impact-18.wav","/climb/keeper.svg","/climb/laga.webp","/climb/looter.webp","/climb/mad.webp","/climb/mastery.webp","/climb/neow.webp","/climb/nib.webp","/climb/riftTree.svg","/climb/sentry.webp","/climb/shell.webp","/climb/shield.webp","/climb/shop.webp","/climb/slaver.webp","/climb/slime.webp","/climb/slimeBoss.webp","/climb/sneak.webp","/climb/spikeA.webp","/climb/wizard.webp","/climb/worm.webp","/coast.webp","/crab.webp","/frames/A.webp","/frames/B.webp","/frames/C.webp","/frames/acidL.webp","/frames/acidM.webp","/frames/acidS.webp","/frames/assassin.webp","/frames/beast.webp","/frames/beetle.webp","/frames/blueSlaver.webp","/frames/brute.webp","/frames/cult.webp","/frames/dawnGate.webp","/frames/defender.webp","/frames/effigy.webp","/frames/fat.webp","/frames/fly.webp","/frames/fungi.webp","/frames/green.webp","/frames/guardian.webp","/frames/hex.webp","/frames/jaw.webp","/frames/laga.webp","/frames/looter.webp","/frames/mad.webp","/frames/nib.webp","/frames/nob.webp","/frames/red.webp","/frames/redSlaver.webp","/frames/riftTree.webp","/frames/sentry.webp","/frames/shell.webp","/frames/shield.webp","/frames/slimeBoss.webp","/frames/sneak.webp","/frames/spikeL.webp","/frames/spikeM.webp","/frames/spikeS.webp","/frames/wizard.webp","/frames/worm.webp","/gate.webp","/hero.webp","/icon-192.png","/icon-512.png","/index.html","/jelly.webp","/manifest.webmanifest","/sea.html"];
const scope=new URL(self.registration.scope)
const prefix=scope.pathname==='/'?'relay-':'spire:'+scope.pathname+':relay-'
const cacheName=prefix+VERSION.slice('relay-'.length)
const address=key=>new URL(key.slice(1),scope).href
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    // Some static hosts redirect /index.html to /. A redirected response
    // cannot satisfy a browser navigation with redirect mode "manual".
    await Promise.all(FILES.map(async key=>{
      const response=await fetch(address(key==='/index.html'?'/':key),{cache:'reload'})
      if(!response.ok)throw Error('Missing offline asset '+key)
      if(key==='/index.html'&&!(await response.clone().text()).includes('content="'+VERSION+'"')){
        throw Error('The page and offline release do not match')
      }
      const clean=response.redirected
        ?new Response(response.body,{status:response.status,headers:response.headers})
        :response
      await cache.put(address(key),clean)
    }))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await self.clients.claim()
    for(const key of await caches.keys()){
      if(key.startsWith(prefix) && key!==cacheName)await caches.delete(key)
    }
  })())
})
self.addEventListener('message',event=>{
  if(event.data==='spire-version?'){
    event.source?.postMessage({spireVersion:VERSION})
    return
  }
  if(event.data!=='ready?')return
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    const responses=await Promise.all(FILES.map(url=>cache.match(address(url))))
    event.source?.postMessage(responses.every(Boolean)?'cached':'missing')
  })())
})
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(url.origin!==location.origin || event.request.method!=='GET')return
  if(!url.pathname.startsWith(scope.pathname))return
  const path='/'+url.pathname.slice(scope.pathname.length)
  const key=path==='/'?'/index.html':path==='/sea'?'/sea.html':path
  if(!FILES.includes(key))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    return await cache.match(address(key)) || fetch(event.request)
  })())
})
