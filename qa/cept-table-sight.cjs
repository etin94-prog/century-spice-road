// What the shared screen shows of a move: a cepter walks to the end even when the next state is already in, a creature
// sent elsewhere walks there, a destroyed card breaks in the middle, the land stood on is shown whole, a chain deepens
// its ring, and thrown weapons fly as themselves. The phone reads every open hand, and none that is hidden.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+'?edition=ps2';
async function open(browser,options){
  const page=await browser.newPage(options),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
  await page.goto(url);await page.locator('#config .match-start .primary').waitFor();
  await page.evaluate(()=>{
    let a=777;Math.random=()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296;};
    window.deal=()=>C.start(4,2,+$('target').value,$('mapChoice').value,chosenBook(),chosenAiBook(),selectedAiLevel(),'auto',20);
    window.find=(want,force)=>{let g=deal();for(let k=0;k<30000;k++){if(g.phase==='over')g=deal();if(want(g))return g;const plan=force?.(g)||C.ai(g)||C.choices(g)[0];if(!C.play(g,plan))C.play(g,C.choices(g)[0]);}throw Error('not reached');};
    window.shatter=g=>{if(g.phase!=='spell')return null;const q=g.players[g.turn],i=C.cards.findIndex(c=>c?.effect==='shatter');if(!q.hand.includes(i)){q.hand[0]=i;q.cash=900;}return C.choices(g).find(a=>a[0]==='cast'&&q.hand[a[1]]===i);};
    $('lobby').hidden=true;$('game').hidden=false;
  });
  return {page,errors};
}
async function board(browser){
  const {page,errors}=await open(browser,{viewport:{width:1100,height:619}});
  await page.evaluate(()=>{document.body.classList.add('cept-table');window.rev=1;CepterCloudRoom.computerTurn=()=>{};
    window.put=g=>applyRoom({id:'a'.repeat(32),seat:-1,table:true,started:true,revision:rev++,choices:C.choices(g),recoverable:[],names:[],needed:4,joined:4,serverNow:Date.now(),game:structuredClone(g)});});
  const settled=()=>page.waitForFunction(()=>!activeWalk&&!mapPlayback,null,{timeout:20000});
  // The land stood on, whole.
  const card=await page.evaluate(()=>{const g=find(g=>{const t=g.tiles[g.players[g.turn].pos];return g.phase==='land'&&C.actor(g)<2&&g.round>4&&t.unit&&t.owner!==g.turn;});put(g);window.at=g.tiles[g.players[g.turn].pos];return C.cards[at.unit.id].name;});
  await settled();await page.locator('#center .land-card').waitFor();
  const text=await page.locator('#center .land-card').textContent();
  for(const word of [card,'ST','HP','통행료',await page.evaluate(()=>C.elements[at.type]||String(at.type))])assert.ok(text.includes(word),'the land panel names '+word);
  assert.equal(await page.locator('#center .land-card img').count(),1);
  // Chains.
  const rings=await page.evaluate(()=>{const g=find(g=>g.phase==='roll'&&g.tiles.some(t=>t.unit&&C.chain(g,t)>=2)&&g.tiles.some(t=>t.unit&&C.chain(g,t)<2));put(g);window.G=g;return g.tiles.map(t=>t.unit&&C.chain(g,t)>1?String(Math.min(5,C.chain(g,t))):null);});
  await settled();await page.waitForFunction(()=>document.querySelector('#map .tile[data-chain]'));
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#map .tile')].map(t=>t.dataset.chain??null)),rings);
  // A walk is seen to its end though the next state came during it.
  const steps=await page.evaluate(()=>{let before;do{G=find(g=>g.phase==='roll');before=G.lastMove?.sequence;const c=structuredClone(G);C.play(G,['roll']);if((G.lastMove?.path.length||0)<4||G.lastMove.sequence===before||G.phase==='fork')G=null;}while(!G);put(G);return G.lastMove.path.length-1;});
  await page.waitForFunction(()=>activeWalk,null,{timeout:8000});
  await page.evaluate(()=>{window.walkBegan=performance.now();window.kept=activeWalk;C.play(G,C.ai(G)||C.choices(G)[0]);put(G);window.still=activeWalk===kept;});
  assert.equal(await page.evaluate(()=>still),true,'the walk goes on');
  await page.waitForFunction(()=>activeWalk!==kept,null,{timeout:12000});
  assert.ok(await page.evaluate(()=>performance.now()-walkBegan)>steps*200,'every step was walked');
  // A creature sent to an empty land.
  await page.evaluate(()=>{const take=g=>C.choices(g).find(a=>a[0]==='transfer'&&g.tiles[a[2]].owner<0);G=find(take);window.M=take(G);put(G);});await settled();
  // Read inside the page, frame by frame: a busy machine would miss a second-long walk from outside.
  const way=await page.evaluate(async()=>{
    C.play(G,M);put(G);const at=[],until=performance.now()+15000;
    while(performance.now()<until){const n=document.querySelector('.marching-creature');if(n){const r=n.getBoundingClientRect();at.push([r.x,r.y]);}else if(at.length)break;await new Promise(requestAnimationFrame);}
    return at;
  });
  assert.ok(way.length>1,'the creature is seen walking');
  assert.ok(Math.max(...way.map(([x,y])=>Math.hypot(x-way[0][0],y-way[0][1])))>8,'it is on its way');await settled();
  assert.equal(await page.locator('.marching-creature,.tile.marching').count(),0);
  assert.equal(await page.evaluate(()=>!!document.querySelectorAll('#map .tile')[M[2]].querySelector('.summoned')),true);
  // A destroyed card.
  const broken=await page.evaluate(()=>{G=find(g=>C.choices(g).some(a=>a[0]==='breakCard'),shatter);put(G);window.M=C.choices(G).find(a=>a[0]==='breakCard');return C.cards[G.players[G.spellTarget].hand[M[1]]].name;});await settled();
  const shown=await page.evaluate(async()=>{
    C.play(G,M);put(G);let n;for(const until=performance.now()+15000;performance.now()<until&&!(n=document.querySelector('.card-break'));)await new Promise(requestAnimationFrame);
    const face=n.querySelector('.card-break-face');return {text:n.querySelector('strong').textContent,shards:n.querySelectorAll('.card-shard').length,middle:n.getBoundingClientRect().left+face.offsetLeft+face.offsetWidth/2};
  });
  assert.ok(shown.text.includes(broken+' 파괴'));assert.equal(shown.shards,8);assert.ok(Math.abs(shown.middle-550)<60,'in the middle of the screen');
  await settled();assert.equal(await page.locator('.card-break').count(),0);
  // Weapons in the hands of a wolf.
  const flown=await page.evaluate(async()=>{
    const wolf=C.cards.findIndex(c=>c?.name==='울프'),out={};
    for(const key of ['boomerang','sling','catapult','dynamite']){
      const item=C.cards.findIndex(c=>c?.kind==='item'&&C.combo.key(c)===key),g=find(g=>g.phase==='result'&&g.battle?.strikes?.length>0&&g.battle.strikes[0].side===0);
      g.battle.inv=wolf;g.battle.atkItem=item;for(const k of g.battle.strikes){delete k.form;delete k.item;}
      const seen=new Set(),box=document.createElement('div');Object.assign(box.style,{position:'fixed',inset:0});document.body.append(box);
      const watch=new MutationObserver(l=>l.forEach(r=>r.addedNodes.forEach(n=>{for(const c of ['duel-arrow','duel-throw'])if(n.classList?.contains(c))seen.add(c);if(n.classList?.contains('duel-prop'))seen.add(n.className);})));watch.observe(box,{subtree:true,childList:true});
      renderBattle(box,g);const strike=battlePlan(g.battle).strikes[0];await new Promise(r=>setTimeout(r,strike.impact+100));watch.disconnect();box.remove();out[key]=[...seen];
    }return out;
  });
  for(const [key,seen] of Object.entries(flown)){assert.ok(seen.includes('duel-throw'),key+' flies');assert.ok(!seen.some(c=>/arrow|bow/.test(c)),key+' without a bow');}
  assert.deepEqual(errors,[]);await page.close();
}
async function phone(browser){
  const {page,errors}=await open(browser,{viewport:{width:360,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await page.evaluate(()=>{document.body.classList.add('cept-pad');window.sit=(g,seat=C.actor(g))=>{const v=CepterRoomState.view(C,g,seat);s=v.game;room={id:'x'.repeat(32),seat,pad:true,started:true,busy:false,revision:(room?.revision||0)+1,choices:v.choices,recoverable:[]};padWaitUntil=0;render();};});
  // Every open hand, also out of turn.
  const hands=await page.evaluate(()=>{const g=find(g=>g.phase==='spell'&&g.turn!==0&&g.players.every(q=>q.hand.length));sit(g,0);return g.players.map(q=>q.hand.map(id=>C.cards[id].name));});
  await page.locator('.pad-rivals-open').tap();
  for(const seat of [1,2,3]){await page.locator('.pad-rival-tabs button').nth(seat-1).tap();assert.deepEqual(await page.locator('.pad-rivals .pad-seen-card b').allTextContents(),hands[seat]);}
  await page.locator('.pad-rivals .pad-seen-card').first().tap();assert.equal(await page.locator('.pad-rivals .pad-card-sheet strong').textContent(),hands[3][0]);
  await page.locator('.pad-rivals .pad-close').tap();assert.equal(await page.locator('.pad-rivals').count(),0);
  // Not the invader's while the defender chooses.
  const invader=await page.evaluate(()=>{const g=find(g=>g.phase==='defend'&&C.actor(g)<2);sit(g);return [g.battle.attackerSeat??g.turn,room.seat];});
  await page.locator('.pad-rivals-open').tap();await page.locator('.pad-rival-tabs button').nth(invader[0]>invader[1]?invader[0]-1:invader[0]).tap();
  assert.equal(await page.locator('.pad-rivals .pad-seen-card').count(),0);assert.match(await page.locator('.pad-rivals').textContent(),/볼 수 없습니다/);
  await page.locator('.pad-rivals .pad-close').tap();
  // Whom to rob of a card, and which: the hands are in sight before either choice.
  assert.ok(await page.evaluate(()=>{sit(find(g=>C.choices(g).some(a=>a[0]==='targetPlayer'),shatter));return document.querySelectorAll('.pad-held img').length;})>2);
  assert.deepEqual(await page.evaluate(()=>{const g=find(g=>C.choices(g).some(a=>a[0]==='breakCard'),shatter);sit(g);const can=new Set(C.choices(g).filter(a=>a[0]==='breakCard').map(a=>a[1]));return [...document.querySelectorAll('.pad-victim .pad-seen-card')].map((n,j)=>n.classList.contains('safe')!==can.has(j)).every(Boolean)&&document.querySelectorAll('.pad-victim .pad-seen-card').length===g.players[g.spellTarget].hand.length;}),true);
  // The button that plays the card stands out.
  await page.evaluate(()=>sit(find(g=>g.phase==='land'&&C.actor(g)<2&&C.choices(g).some(a=>a[0]==='summon'))));await page.locator('.pad-card.ready').first().tap();
  assert.ok(await page.locator('.pad-uses .use').count()>=1);assert.match(await page.locator('.pad-card-sheet').textContent(),/금색 버튼/);
  assert.deepEqual(errors,[]);await page.close();
}
if(require.main===module)(async()=>{const browser=await require('playwright').chromium.launch({executablePath:process.env.CHROME_BIN});try{await Promise.all([board(browser),phone(browser)]);console.log('The shared screen and the phone show moves, breaks, lands and hands.');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
module.exports={board,phone};
