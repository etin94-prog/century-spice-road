// Before a match opens, everything it will show is fetched and drawn once behind a short "preparing" screen: every
// card in every cepter's book (its face, and the figure a creature stands as), the battle stage, its strikes and
// props, the walking cepters, the board picture and each creature's spoken name; the background music follows behind
// the open table. Then no card, battle or spell stops the table the first time it
// appears. Fetched files are kept on the device by the service worker (cept-sw.js), so a later visit, even
// offline, opens at once. Faces drawn on a canvas are kept on the device as well (see frames below).
//
// On by default on a served page. ?preload=0 turns it off; automated browsers skip the wait unless ?preload=1.
(function(){
  const params=new URLSearchParams(location.search);
  const served=/^https?:$/.test(location.protocol);
  const wanted=served&&params.get('preload')!=='0'&&(!navigator.webdriver||params.get('preload')==='1');

  // The device keeps what was fetched (see cept-sw.js).
  if(served&&params.get('sw')!=='0'&&'serviceWorker' in navigator){
    addEventListener('load',()=>{navigator.serviceWorker.register('cept-sw.js',{scope:'./cept.html'}).catch(()=>{});});
  }

  // Card faces drawn on a canvas (cards without a picture file, as in the modern editions) are kept on the device too,
  // so a later match shows them at once instead of drawing them again. A stored face is known by the drawing code,
  // the edition and the card's printed values, so a changed card or a changed frame is drawn afresh.
  const frames=(()=>{
    const off=!served||params.get('frames')==='0'||typeof indexedDB==='undefined';
    let db=null,stamp='';const waiting=new Map(),LIMIT=1500;
    const open=()=>db||(db=new Promise((ok,no)=>{const q=indexedDB.open('cept-frames',1);
      q.onupgradeneeded=()=>{const store=q.result.createObjectStore('faces');store.createIndex('at','at');};
      q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);}).catch(()=>null));
    const hash=text=>{let h=5381;for(let i=0;i<text.length;i++)h=(h*33^text.charCodeAt(i))>>>0;return h.toString(36);};
    const version=()=>stamp||(stamp=hash(String(window.cardFrame)+String(window.CepterCardPaint?.paint)+'1'));
    const keyOf=cacheKey=>{
      const id=parseInt(cacheKey,10),card=Cepter.cards[id];if(!card)return null;
      const printed=[card.name,card.kind,card.element,card.st,card.hp,card.cost,card.catalog?.rarity,card.catalog?.category,Cepter.combo.key(card)].join('|');
      const revision=(typeof saturnExclusiveFigures!=='undefined'&&saturnExclusiveFigures.has(Cepter.combo.key(card))?'saturn1':'')
        // A Begins face is drawn again once its picture or the parchment arrives.
        +(Cepter.edition==='begins'&&typeof CepterBeginsArt!=='undefined'?'b'+Number(CepterBeginsArt.cards.has(Cepter.combo.key(card)))+Number(CepterBeginsArt.frame):'');
      return version()+revision+'|'+Cepter.edition+'|'+cacheKey+'|'+printed;
    };
    let flushTimer=0;
    const flush=async()=>{
      flushTimer=0;const base=await open();if(!base||!waiting.size)return;
      const list=[...waiting];waiting.clear();
      const tx=base.transaction('faces','readwrite'),store=tx.objectStore('faces'),at=Date.now();
      for(const [key,src] of list)store.put({src,at},key);
      // The oldest faces make room once the store grows past its limit.
      const count=store.count();count.onsuccess=()=>{let extra=count.result-LIMIT;if(extra<=0)return;
        store.index('at').openCursor().onsuccess=e=>{const cursor=e.target.result;if(!cursor||extra--<=0)return;cursor.delete();cursor.continue();};};
    };
    return {
      keep(cacheKey){
        if(off)return;const key=keyOf(cacheKey),src=cardFrameCache.get(cacheKey);if(!key||!src)return;
        waiting.set(key,src);if(!flushTimer)flushTimer=setTimeout(flush,1500);
      },
      // Puts the stored faces of these cards back before the match asks for them.
      async restore(ids){
        if(off||typeof cardFrameCache==='undefined')return 0;const base=await open();if(!base)return 0;
        const wanted=[];for(const id of ids)for(const style of (typeof NewWorld==='undefined'?['',':painted',':miniature',':illustration']:[':illustration'])){const cacheKey=id+style;if(!cardFrameCache.has(cacheKey)){const key=keyOf(cacheKey);if(key)wanted.push([cacheKey,key]);}}
        return new Promise(ok=>{let found=0;const tx=base.transaction('faces','readonly'),store=tx.objectStore('faces');
          for(const [cacheKey,key] of wanted){const q=store.get(key);q.onsuccess=()=>{if(q.result?.src&&!cardFrameCache.has(cacheKey)){cardFrameCache.set(cacheKey,q.result.src);found++;}};}
          tx.oncomplete=()=>ok(found);tx.onerror=tx.onabort=()=>ok(found);});
      },
      stored:async()=>{const base=await open();if(!base)return 0;return new Promise(ok=>{const q=base.transaction('faces').objectStore('faces').count();q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(0);});}
    };
  })();
  window.keepCardFrame=cacheKey=>frames.keep(cacheKey);

  const prepared=new WeakSet();
  const pictures=new Set();
  // A plain picture: fetched and decoded, or given up on after a while.
  const warmPicture=src=>{
    if(!src||pictures.has(src))return Promise.resolve();pictures.add(src);
    const img=new Image();img.decoding='async';img.src=src;
    return Promise.race([img.decode().catch(()=>{}),new Promise(ok=>setTimeout(ok,8000))]);
  };
  // A card face, made the way the hand and the battle make it (a file, or a frame drawn around a portrait).
  // A card face, made the way the hand and the battle make it (a file, or a frame drawn around a portrait).
  const warmCard=img=>new Promise(done=>{
    if(!img){done();return;}
    const began=performance.now();
    const check=()=>{
      const queued=typeof cardFaceQueue!=='undefined'&&cardFaceQueue.some(item=>item[0]===img);
      if(!queued&&img.complete&&img.naturalWidth){img.decode().catch(()=>{}).then(done);return;}
      if(performance.now()-began>8000){done();return;}
      setTimeout(check,40);
    };
    check();
  });
  const battlePictures=()=>{
    const found=new Set();
    const walk=value=>{if(typeof value==='string'){if(/\.webp$/.test(value))found.add(value);}else if(value&&typeof value==='object')for(const v of Object.values(value))walk(v);};
    if(typeof CepterBattleArt!=='undefined')walk(CepterBattleArt);
    return [...found];
  };
  // A sound is fetched whole, so the service worker keeps it (it answers the player's pieces from it later).
  const files=new Set();
  const fetchFile=src=>{if(!src||files.has(src))return Promise.resolve();files.add(src);return fetch(src).then(r=>r.ok?r.arrayBuffer():null).catch(()=>{});};
  const fileOf=src=>src&&!/^data:/.test(src)?[src]:[];
  // Everything the match will show, the reader's own hand and the board first. Each job knows the files it needs.
  const jobs=game=>{
    const cards=new Set(),creatures=new Set(),hand=new Set();
    const seats=game.players.map((p,i)=>[i,p]).sort((a,b)=>(a[1].ai?1:0)-(b[1].ai?1:0));
    for(const [,p] of seats){
      if(!p.ai)for(const id of p.hand||[])if(Cepter.cards[id])hand.add(id);
      for(const id of [...(p.hand||[]),...(p.template||p.book||[])])if(Cepter.cards[id])cards.add(id);
    }
    for(const id of cards)if(Cepter.cards[id].kind==='creature')creatures.add(id);
    const picture=(src,first=false)=>({first,files:()=>[src],run:()=>warmPicture(src)});
    const list=[];
    try{const m=Cepter.board(game);if(m?.stage&&m.image)list.push(picture('art/cept-maps/'+m.image+'.webp',true));}catch{}
    for(const id of cards){
      let img;const face=()=>{if(img===undefined){try{img=cardSeal(id);}catch{img=null;}}return img;};
      list.push({first:hand.has(id),files:()=>fileOf(face()?.src),run:()=>warmCard(face())});
    }
    for(const id of creatures){
      let src;const figure=()=>{if(src===undefined){try{src=creatureFigure(id).src||'';}catch{src='';}}return src;};
      list.push({first:false,files:()=>fileOf(figure()),run:()=>warmPicture(figure())});
    }
    for(const src of battlePictures())list.push(picture(src));
    // Each creature's spoken name.
    const voices=new Set();
    if(typeof creatureVoice==='function')for(const id of creatures){try{const clip=creatureVoice(id);if(clip!=null)voices.add('art/cept-name-'+clip+'.mp3');}catch{}}
    for(const src of voices)list.push({first:false,files:()=>[src],run:()=>fetchFile(src)});
    game.players.forEach((_,i)=>list.push(picture(cepterWalkImage(game,i),true)));
    list.sort((a,b)=>b.first-a.first);list.cards=[...cards];return list;
  };
  // The match's background music: the chosen track, or the board's tracks and then the battle's. About 1MB each, so
  // they are fetched one by one behind the open table, and not at all with music off or on a data saver.
  const music=()=>{
    const on=id=>document.getElementById(id)?.checked;
    if(!on('musicOn')||navigator.connection?.saveData)return [];
    const dir=Cepter.edition==='ps2'?'art/cept-ps2-':'art/cept-';
    let chosen='';try{chosen=localStorage.getItem('cept-match-music')||'';}catch{}
    const keys=['field-1','field-2','field-3','battle-1','battle-2','battle-3'];
    if(keys.includes(chosen))return [dir+chosen+'.mp3'];
    return on('stageMusic')?keys.map(key=>dir+key+'.mp3'):[];
  };
  // Whether every file is already kept on the device (the service worker's picture store, see cept-sw.js).
  const onDevice=async files=>{
    if(!navigator.serviceWorker?.controller||typeof caches==='undefined')return false;
    const store=await caches.open('cept-art-v1');
    const kept=await Promise.all([...new Set(files)].map(f=>store.match(new URL(f,location.href).href,{ignoreVary:true})));
    return kept.every(Boolean);
  };
  const run=(list,workers,each)=>{let next=0;const worker=async()=>{while(next<list.length){const job=list[next++];await job.run();each?.();}};return Promise.all(Array.from({length:workers},worker));};
  const screen=()=>{
    const box=document.createElement('div');box.className='match-preload';box.setAttribute('role','status');
    box.innerHTML='<div><b>대국 준비</b><span>카드와 전투 무대를 미리 불러오는 중</span><i><em></em></i><small></small><button type="button" hidden>건너뛰기</button></div>';
    document.body.append(box);return box;
  };
  // Takes the match's opening over when there is anything to fetch; calls go() when it is ready. When every file is
  // already on the device, only the reader's hand and the board are made ready first, and the rest is decoded behind
  // the open table.
  let last=null;
  window.prepareMatch=(game,go)=>{
    if(!wanted||!game||prepared.has(game)||game.phase==='over')return false;
    prepared.add(game);
    const began=performance.now(),all=jobs(game);let total=all.length,done=0,box=null,finished=false,background=Promise.resolve();
    last={quick:null,ms:null,jobs:all.length,restored:0,idle:null,music:null};
    const steered=!!navigator.serviceWorker?.controller;last.steered=steered;
    const paint=()=>{if(!box)return;box.querySelector('em').style.width=Math.round(done/total*100)+'%';box.querySelector('small').textContent=done+' / '+total;};
    const finish=()=>{if(finished)return;finished=true;clearTimeout(showTimer);clearTimeout(skipTimer);clearTimeout(limit);box?.remove();last.ms=Math.round(performance.now()-began);go();};
    // A quick load never shows the screen at all.
    const showTimer=setTimeout(()=>{box=screen();paint();box.querySelector('button').onclick=finish;},250);
    const skipTimer=setTimeout(()=>{box?.querySelector('button')?.removeAttribute('hidden');},2500);
    const limit=setTimeout(finish,25000);
    const portraits=()=>typeof cardPortraits==='undefined'?null:Promise.race([Promise.all([...cardPortraits.values()]),new Promise(ok=>setTimeout(ok,4000))]);
    const restored=Promise.race([frames.restore(all.cards).catch(()=>0),new Promise(ok=>setTimeout(()=>ok(0),1500))]);
    restored.then(found=>{last.restored=found;return onDevice(all.flatMap(job=>job.files()));}).catch(()=>false).then(quick=>{
      last.quick=quick;
      const now=quick?all.filter(job=>job.first):all,later=quick?all.filter(job=>!job.first):[];
      total=now.length;paint();
      return run(now,6,()=>{done++;paint();}).then(()=>quick?null:portraits()).then(()=>{
        finish();
        if(later.length)background=run(later,2);
        last.idle=background.then(()=>portraits());
        // A track the player began before the service worker looked after this page came straight from the network;
        // it is not fetched again now (the next visit keeps it from its one download).
        last.music=last.idle.then(()=>{const playing=document.getElementById('soundtrack')?.currentSrc||'';
          const tracks=music().filter(src=>steered||new URL(src,location.href).href!==playing);
          return run(tracks.map(src=>({run:()=>fetchFile(src)})),1).then(()=>tracks.length);});
      });
    }).catch(finish);
    return true;
  };
  window.ceptPreload={wanted,jobs:game=>jobs(game).length,storedFrames:()=>frames.stored(),get last(){return last;}};
})();
