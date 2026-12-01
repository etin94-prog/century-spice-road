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
  const warmCard=id=>new Promise(done=>{
    let img;try{img=cardSeal(id);}catch{done();return;}
    const began=performance.now();
    const check=()=>{
      const queued=typeof cardFaceQueue!=='undefined'&&cardFaceQueue.some(item=>item[0]===img);
      if(!queued&&img.complete&&img.naturalWidth){img.decode().catch(()=>{}).then(done);return;}
      if(performance.now()-began>8000){done();return;}
      setTimeout(check,40);
    };
    check();
  });
  const warmFigure=id=>{try{const img=creatureFigure(id);return img.src?warmPicture(img.src):Promise.resolve();}catch{return Promise.resolve();}};
  const battlePictures=()=>{
    const found=new Set();
    const walk=value=>{if(typeof value==='string'){if(/\.webp$/.test(value))found.add(value);}else if(value&&typeof value==='object')for(const v of Object.values(value))walk(v);};
    if(typeof CepterBattleArt!=='undefined')walk(CepterBattleArt);
    return [...found];
  };
  // Everything the match will show, the reader's own cards first.
  const jobs=game=>{
    const cards=new Set(),creatures=new Set();
    const seats=game.players.map((p,i)=>[i,p]).sort((a,b)=>(a[1].ai?1:0)-(b[1].ai?1:0));
    for(const [,p] of seats)for(const id of [...(p.hand||[]),...(p.template||p.book||[])])if(Cepter.cards[id])cards.add(id);
    for(const id of cards)if(Cepter.cards[id].kind==='creature')creatures.add(id);
    const list=[];
    for(const id of cards)list.push(()=>warmCard(id));
    for(const id of creatures)list.push(()=>warmFigure(id));
    try{const m=Cepter.board(game);if(m?.stage&&m.image)list.unshift(()=>warmPicture('art/cept-maps/'+m.image+'.webp'));}catch{}
    for(const src of battlePictures())list.push(()=>warmPicture(src));
    game.players.forEach((_,i)=>list.push(()=>warmPicture('art/cept-walk-'+i+'.webp')));
    return list;
  };
  const screen=()=>{
    const box=document.createElement('div');box.className='match-preload';box.setAttribute('role','status');
    box.innerHTML='<div><b>대국 준비</b><span>카드와 전투 무대를 미리 불러오는 중</span><i><em></em></i><small></small><button type="button" hidden>건너뛰기</button></div>';
    document.body.append(box);return box;
  };
  // Takes the match's opening over when there is anything to fetch; calls go() when it is ready.
  window.prepareMatch=(game,go)=>{
    if(!wanted||!game||prepared.has(game)||game.phase==='over')return false;
    prepared.add(game);
    const list=jobs(game),total=list.length;let done=0,box=null,finished=false;
    const paint=()=>{if(!box)return;box.querySelector('em').style.width=Math.round(done/total*100)+'%';box.querySelector('small').textContent=done+' / '+total;};
    const finish=()=>{if(finished)return;finished=true;clearTimeout(showTimer);clearTimeout(skipTimer);clearTimeout(limit);box?.remove();go();};
    // A quick load (everything already on the device) never shows the screen at all.
    const showTimer=setTimeout(()=>{box=screen();paint();box.querySelector('button').onclick=finish;},250);
    const skipTimer=setTimeout(()=>{box?.querySelector('button')?.removeAttribute('hidden');},2500);
    const limit=setTimeout(finish,25000);
    let next=0;
    const worker=async()=>{while(next<list.length&&!finished){const job=list[next++];await job();done++;paint();}};
    Promise.all(Array.from({length:6},worker)).then(()=>{if(typeof cardPortraits!=='undefined')return Promise.race([Promise.all([...cardPortraits.values()]),new Promise(ok=>setTimeout(ok,4000))]);}).then(finish,finish);
    return true;
  };
  window.ceptPreload={wanted,jobs:game=>jobs(game).length};
})();
