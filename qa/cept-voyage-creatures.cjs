const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');

async function fight(page,guardKey,index){
  const setup=await page.evaluate(async ({guardKey,index})=>{
    clearTimeout(timer);cancelMapEffect();stopWalk();s=structuredClone(window.initialVoyage);pending=false;
    const byKey=k=>C.cards.findIndex(c=>C.combo.key(c)===k);
    const guard=byKey(guardKey),fighter=byKey('fighter'),lands=[];
    s.visited=[];s.players.forEach(p=>{p.cash=5000;p.hand=[]});
    const featured=[...voyageMinis].map(byKey);
    s.tiles.forEach((tile,n)=>{
      if(!C.territoryType(tile.type))return;
      const id=featured[lands.length%featured.length];lands.push(n);
      tile.owner=lands.length%4;tile.unit={id,hp:C.cards[id].hp};tile.level=2;
    });
    const seat=1,p=s.players[seat];s.turn=seat;s.phase='land';p.hand=[guard,fighter];
    let at;
    for(const n of lands){
      const t=s.tiles[n],prior={...t};Object.assign(t,{owner:-1,unit:null});p.pos=n;
      if(C.choices(s).some(a=>a[0]==='summon'&&a[1]===0)){at=n;break}
      Object.assign(t,prior);
    }
    if(at==null||!C.play(s,['summon',0]))throw Error('summon unavailable '+guardKey);
    if(s.phase==='sacrifice')C.play(s,['sacrifice',1]);
    if(s.tiles[at].unit?.id!==guard)throw Error('summon mismatch '+guardKey);
    map();const img=document.querySelectorAll('#map .tile')[at].querySelector('.summoned');await img.decode();
    const expected=voyageMotion(s)&&voyageIdleFile(guardKey)||creatureMiniature(C.cards[guard]).src;
    if(img.dataset.model!=='voyage-sd'||img.src!==new URL(expected,location.href).href)throw Error('model mismatch '+guardKey);
    s.turn=0;s.phase='land';s.players[0].pos=at;s.visited=[at];
    const keys=[...voyageMinis];s.players[0].hand=keys.map((_,n)=>byKey(keys[(index+1+n)%keys.length])).concat(fighter);
    const choice=C.choices(s).find(a=>a[0]==='invade');if(!choice)throw Error('no invasion');
    const attacker=s.players[0].hand[choice[1]];
    seenMapEffect=s.mapEffect?.sequence||0;pending=false;render();clearTimeout(timer);
    openTurnPicker([{action:choice,id:attacker,label:C.cards[attacker].name}],'침략');
    window.fightFrames=[];window.fightModels=new Set();
    const row=window.fightFrames;
    let last=performance.now();
    function sample(now){
      if(window.fightFrames!==row)return;
      if(now>last)row.push(now-last);last=now;
      for(const figure of document.querySelectorAll('.duel-embodied[data-model="voyage-sd"]'))window.fightModels.add(figure.dataset.creature);
      if(document.querySelector('.battle-stage')?.dataset.phase!=='complete')requestAnimationFrame(sample);
    }
    document.querySelector('#turnPicker .primary').addEventListener('click',()=>{last=performance.now();requestAnimationFrame(sample)},{once:true,capture:true});
    return {attackerKey:C.combo.key(C.cards[attacker]),guard,lands:lands.length};
  },{guardKey,index});
  const picker=page.locator('#turnPicker');
  await picker.locator('.primary').tap();
  // The sheet goes first and the decision follows a moment later.
  await page.waitForFunction(()=>!settling&&s.phase!=='land');
  await page.evaluate(()=>{if(s.phase==='sacrifice')act(C.choices(s)[0])});
  await page.waitForFunction(()=>s.phase==='attack'&&window.ceptBattleTiming.entries.at(-1)?.cardsReady!=null);
  await page.evaluate(()=>{clearTimeout(timer);act(['bare']);clearTimeout(timer);if(s.phase==='defend')act(['bare']);clearTimeout(timer)});
  await page.waitForFunction(()=>window.ceptBattleTiming.entries.at(-1)?.impactCue!=null);
  await page.waitForFunction(()=>document.querySelector('.battle-stage')?.dataset.phase==='complete');
  const data=await page.evaluate(()=>{
    const gaps=window.fightFrames.slice().sort((a,b)=>a-b);
    return {row:{...window.ceptBattleTiming.entries.at(-1),frameP95:gaps[Math.floor(gaps.length*.95)],worst:gaps.at(-1),over100:gaps.filter(ms=>ms>=100).length,embodied:[...window.fightModels]},hp:s.battle.finalHP,phase:s.phase};
  });
  assert.equal(data.phase,'result');assert.equal(data.hp.length,2);assert(data.row.cardsReady>=0&&data.row.feedbackFrame>=0);
  assert(data.row.stageMounted!=null&&data.row.frameP95>0);
  return {guardKey,...setup,...data.row};
}

(async()=>{
  const server=createServer(process.env.TEMP||process.env.TMPDIR||'/tmp');
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    for(const [width,height] of [[844,390],[390,844]]){
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
      const errors=[];page.on('pageerror',err=>errors.push(err.message));
      await page.goto('http://127.0.0.1:'+server.address().port+'/cept-new.html?level=1');
      await page.evaluate(()=>localStorage.setItem('cept-new-clear-1','13'));await page.reload();
      await page.waitForFunction(()=>window.NewHub?.state.ready);await page.evaluate(()=>NewHub.openChapter(13));await page.locator('#editionChips .edition-chip[data-edition="ps2"]').tap();await page.locator('#launch:enabled').tap();await page.locator('#mapRoll').waitFor();
      const keys=await page.evaluate(()=>{if(s.players.length!==4)throw Error('four seats required');window.initialVoyage=structuredClone(s);return [...voyageMinis]});
      const manifest=require('../dist/art/cept-voyage/catalog.json');
      assert(keys.every(key=>Object.hasOwn(manifest.creatures,key)));
      for(const pass of ['first','repeat'])for(const [index,key] of keys.entries()){
        const result=await fight(page,key,index);console.log(JSON.stringify({width,height,pass,...result}));
      }
      assert.deepEqual(errors,[]);await page.close();
    }
  }finally{await browser.close();server.closeAllConnections();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
