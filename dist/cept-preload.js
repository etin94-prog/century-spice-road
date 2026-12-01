// Before a match opens, everything it will show is fetched and drawn once behind a short "preparing" screen: every
// card in every cepter's book (its face, and the figure a creature stands as), the battle stage, its strikes and
// props, the walking cepters and the board picture. Then no card, battle or spell stops the table the first time it
// appears. Fetched files are kept on the device by the service worker (cept-sw.js), so a later visit, even
// offline, opens at once.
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
    game.players.forEach((_,i)=>list.push(picture('art/cept-walk-'+i+'.webp')));
    return list.sort((a,b)=>b.first-a.first);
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
    last={quick:null,ms:null,jobs:all.length,idle:null};
    const paint=()=>{if(!box)return;box.querySelector('em').style.width=Math.round(done/total*100)+'%';box.querySelector('small').textContent=done+' / '+total;};
    const finish=()=>{if(finished)return;finished=true;clearTimeout(showTimer);clearTimeout(skipTimer);clearTimeout(limit);box?.remove();last.ms=Math.round(performance.now()-began);go();};
    // A quick load never shows the screen at all.
    const showTimer=setTimeout(()=>{box=screen();paint();box.querySelector('button').onclick=finish;},250);
    const skipTimer=setTimeout(()=>{box?.querySelector('button')?.removeAttribute('hidden');},2500);
    const limit=setTimeout(finish,25000);
    const portraits=()=>typeof cardPortraits==='undefined'?null:Promise.race([Promise.all([...cardPortraits.values()]),new Promise(ok=>setTimeout(ok,4000))]);
    onDevice(all.flatMap(job=>job.files())).catch(()=>false).then(quick=>{
      last.quick=quick;
      const now=quick?all.filter(job=>job.first):all,later=quick?all.filter(job=>!job.first):[];
      total=now.length;paint();
      return run(now,6,()=>{done++;paint();}).then(()=>quick?null:portraits()).then(()=>{
        finish();
        if(later.length)background=run(later,2);
        last.idle=background.then(()=>portraits());
      });
    }).catch(finish);
    return true;
  };
  window.ceptPreload={wanted,jobs:game=>jobs(game).length,get last(){return last;}};
})();
