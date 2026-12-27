// How a decision is played, the same in every edition: a card pulled out of the hand and let go over the board is
// played at once; a land aimed at has its sheet with the deciding button at its left; whatever lay open is gone before
// the effect starts; and the hand goes down for the dice and does not stay open into the next turn.
// node qa/cept-play-flow.cjs [edition ...]   SHOTS=<folder> keeps pictures.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const sizes=[[1280,720],[844,390],[390,844]];
const editions=process.argv.length>2?process.argv.slice(2):['ps2','ps1','dc','3ds','saga','revolt','begins','new','pad'];
let server=null;

// The phone that serves as controller beside a shared screen: its hand is pulled from in the same way.
async function pad(browser){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.abort());await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
  await page.locator('#config .match-start .primary').click();await page.locator('#map .tile').first().waitFor({state:'attached'});
  await page.evaluate(()=>{clearTimeout(timer);cancelMapEffect();stopWalk();const p=s.players[0];p.hand=[C.cards.findIndex(c=>c&&!c.unlisted&&c.effect==='bolt'),C.cards.findIndex(c=>c&&!c.unlisted&&c.kind==='creature')];p.cash=900;s.turn=0;s.phase='spell';
    const n=s.tiles.findIndex(t=>typeof t.type==='number');Object.assign(s.tiles[n],{owner:1,level:1,unit:{id:p.hand[1],hp:30}});pending=false;
    window.sent=[];roomAction=a=>{window.sent.push(a);};room={pad:true,seat:0,busy:false,started:true,revision:1,choices:C.choices(s)};render();});
  const cdp=await page.context().newCDPSession(page);
  for(const [card,lift] of [[1,40],[1,200],[0,200]]){
    const box=await page.locator('.pad-card').nth(card).boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let k=1;k<=6;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+k*3,y:y-lift*k/6}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1400);
    if(card)assert.deepEqual(await page.evaluate(()=>window.sent),[],'pad: a card without a use is not played');
  }
  assert.deepEqual(await page.evaluate(()=>window.sent),[['cast',0]]);assert.equal(await page.evaluate(()=>document.querySelectorAll('.card-drag').length),0);
  assert.deepEqual(errors,[]);console.log('pad OK');await page.close();
}
async function play(browser,edition,[width,height]){
  const touch=width<1000,label=edition+' '+width+'x'+height,page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch});
  page.setDefaultTimeout(8000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
  const cdp=await page.context().newCDPSession(page);
  const shot=name=>process.env.SHOTS?page.screenshot({path:path.join(process.env.SHOTS,edition+'-'+width+'-'+name+'.png')}):null;
  // A finger or a mouse, moved in steps as a hand does.
  const pull=async(from,to,{release=true}={})=>{
    const send=(type,x,y)=>touch?cdp.send('Input.dispatchTouchEvent',{type:{down:'touchStart',move:'touchMove',up:'touchEnd'}[type],touchPoints:type==='up'?[]:[{x,y}]}):
      type==='move'?page.mouse.move(x,y):page.mouse[type]();
    if(!touch)await page.mouse.move(from.x,from.y);
    await send('down',from.x,from.y);
    for(let k=1;k<=6;k++)await send('move',from.x+(to.x-from.x)*k/6,from.y+(to.y-from.y)*k/6);
    if(release)await send('up',to.x,to.y);
    return ()=>send('up',to.x,to.y);
  };
  const centre=async selector=>{
    let last='';
    for(let i=0;i<40;i++){const b=await page.locator(selector).boundingBox();const now=JSON.stringify(b);if(b&&now===last){
      // It lies still and is what a finger there would touch.
      const x=b.x+b.width/2,y=Math.min(b.y+b.height/2,height-5);
      if(i>=30||await page.evaluate(([x,y])=>{return !!document.elementFromPoint(x,y)?.closest('.card,.peek-card,.pad-card,button');},[x,y]))return {x,y};
    }last=now;await page.waitForTimeout(60);}
    assert.fail(label+' '+selector+' does not come to rest');
  };
  const until=async(what,test,arg)=>{for(let i=0;i<60;i++){if(await page.evaluate(test,arg))return;await page.waitForTimeout(60);}assert.fail(label+' '+what);};
  // What still lies open over the board.
  const open=()=>page.evaluate(()=>['#center.land-sheet','#mapViewport #handPanel[open]','#detail.card-popup:not(:empty)','.pick-banner','#game .match-actions.action-menu','#mapRoll'].filter(q=>{
    const n=document.querySelector(q);if(!n||n.hidden)return false;const cs=getComputedStyle(n);return cs.visibility!=='hidden'&&cs.display!=='none'&&n.offsetHeight>0;}));
  const table=change=>page.evaluate(change=>{
    clearTimeout(timer);cancelMapEffect();stopWalk();clearReading();pending=false;
    document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark,.goal-card').forEach(n=>n.remove());
    const p=s.players[0],usable=c=>c&&!c.unlisted&&!c.catalogOnly;
    s.turn=0;s.die=null;s.battle=null;s.spellEffect=null;s.drawEvent=null;s.lastMove=null;s.towerAt=null;p.cash=2000;focusCard=inspect=-1;
    turnSeen={game:matchKey(),key:s.round+':0'};cueSeen=[s.round,0,0,false].join(':');
    const lands=s.tiles.flatMap((t,n)=>typeof t.type==='number'?[n]:[]);
    const plain=C.cards.flatMap((c,i)=>usable(c)&&c.kind==='creature'&&c.hp>=30&&c.cost<=90?[i]:[]);
    if(change==='spell'){
      for(const [k,n] of [lands[1],lands[Math.floor(lands.length/2)],lands.at(-2)].entries())Object.assign(s.tiles[n],{owner:1,level:1,unit:{id:plain[k],hp:C.cards[plain[k]].hp}});
      const bolts=C.cards.flatMap((c,i)=>usable(c)&&c.kind==='spell'?[i]:[]);
      s.phase='spell';
      // A spell aimed at one land, found by trying it.
      for(const i of bolts){
        p.hand=[i,plain[0],plain[1]];const trial=structuredClone(s);
        if(C.play(trial,['cast',0])&&trial.phase==='spellTarget'&&C.choices(trial).filter(a=>a[0]==='targetLand').length>1)break;
      }
    }
    if(change==='land'){p.pos=lands.find(n=>s.tiles[n].owner<0&&!s.tiles[n].unit);s.phase='land';s.die=2;p.hand=plain.filter(i=>{p.hand=[i];return C.choices(s).some(a=>a[0]==='summon');}).slice(0,3);}
    if(change==='roll'){s.phase='spell';p.hand=plain.slice(0,3);}
    render();clearTimeout(timer);return {hand:p.hand.length,choices:C.choices(s).map(a=>a[0])};
  },change);
  try{
    if(edition==='new'){
      await page.goto('http://127.0.0.1:'+server.address().port+'/cept-new.html?level=1');
      await page.evaluate(()=>localStorage.setItem('cept-new-clear-1','13'));await page.reload();
      await page.waitForFunction(()=>window.NewHub?.state.ready);await page.evaluate(()=>NewHub.openChapter(13));
      await page.locator('#editionChips .edition-chip[data-edition="ps2"]').click();await page.locator('#launch:enabled').click();
    }else{
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+'?edition='+edition);
      await page.locator('#config .match-start .primary').click();
    }
    await page.locator('#map .tile').first().waitFor({state:'attached'});await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>C.edition),edition==='new'?'ps2':edition);

    // Lines of advice are taken away by table() below; on a slow machine they may come after it.
    await page.addStyleTag({content:'.story-bark,.voyage-tip{display:none!important}'});
    // A short pull puts the card back; so does a card that has no use now, which says why.
    let state=await table('spell');assert.ok(state.choices.includes('cast'),label+' a spell to aim');
    const first='#handPeek .peek-card >> nth=0',creature='#handPeek .peek-card >> nth=1';
    let at=await centre(first);await pull(at,{x:at.x,y:at.y-30});await until('a short pull puts the card back',()=>!document.querySelector('.card-drag'));
    assert.equal(await page.evaluate(()=>s.phase),'spell',label+' a short pull');
    at=await centre(creature);const map=await page.evaluate(()=>$('map').style.transform);
    // On a slow machine the opening of the match may still take the first press away; the card is then pulled again.
    let letGo;for(let k=0;k<4;k++){
      letGo=await pull(at,{x:at.x+20,y:at.y-150},{release:false});
      if(await page.locator('.card-drag.unusable').waitFor({timeout:1500}).then(()=>true,()=>false))break;
      await letGo();await page.waitForTimeout(400);if(k<3)at=await centre(creature);
    }
    assert.ok((await page.locator('.card-drag.unusable span').innerText()).length>4,label+' the reason');
    assert.equal(await page.evaluate(()=>$('map').style.transform),map,label+' the board stays while a card is pulled');
    await letGo();await until('the card goes back',()=>!document.querySelector('.card-drag'));
    assert.equal(await page.evaluate(()=>s.phase),'spell');

    // Pulled out, the spell is cast, and the board asks for its land with the hand out of the way.
    at=await centre(first);await pull(at,{x:at.x+30,y:at.y-170});
    await until('the pulled spell is cast',()=>s.phase==='spellTarget');
    await until('lands to aim at',()=>!mapPlayback&&!!document.querySelector('#map .tile.targetable')&&!$('game').inert);
    assert.equal(await page.evaluate(()=>getComputedStyle(handPeek).visibility),'hidden',label+' the hand is away while aiming');
    const target=await page.evaluate(()=>[...document.querySelectorAll('#map .tile')].findIndex(n=>n.classList.contains('targetable')));
    await page.waitForTimeout(500);await page.evaluate(n=>document.querySelectorAll('#map .tile')[n].click(),target);await page.waitForTimeout(650);
    // The camera has come to rest once the land keeps its place.
    for(let k=0,last='';k<25;k++){const now=await page.evaluate(n=>{const r=document.querySelectorAll('#map .tile')[n].getBoundingClientRect(),c=$('center').getBoundingClientRect();return [r.left,r.top,c.left,c.top].map(Math.round).join();},target);if(now===last)break;last=now;await page.waitForTimeout(200);}
    await shot('aimed');
    const sheet=await page.evaluate(n=>{
      const box=q=>{const r=(typeof q==='string'?document.querySelector(q):q).getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};};
      const go=document.querySelector('#center.land-sheet>.primary'),r=go.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return {sheet:box('#center'),tile:box(document.querySelectorAll('#map .tile')[n]),go:box(go),hit:go.contains(hit),text:go.textContent};},target);
    assert.ok(sheet.hit&&sheet.go.bottom<=height&&sheet.go.right<=width&&/확정$/.test(sheet.text),label+' the deciding button is in sight '+JSON.stringify(sheet));
    assert.ok(sheet.sheet.right<=(sheet.tile.left+sheet.tile.right)/2&&sheet.tile.right<=width+2&&sheet.tile.bottom<=height,label+' the sheet stands left of its land '+JSON.stringify(sheet));

    // Decided: at the first sight of the effect nothing lies open any more.
    await page.evaluate(()=>{window.atEffect=null;new MutationObserver(()=>{if(!window.atEffect&&document.querySelector('.map-effect'))window.atEffect={sheet:getComputedStyle($('center')).visibility,phase:s.phase,aimed:cameraTile};}).observe($('map'),{childList:true});});
    await page.locator('#center.land-sheet>.primary').click();
    await until('the effect',()=>!!window.atEffect);assert.deepEqual(await open(),[],label+' open at the effect');await shot('effect');
    assert.ok(await page.evaluate(()=>window.atEffect.sheet==='hidden'||!$('center').classList.contains('land-sheet')),label+' the sheet had gone');
    await until('the effect ends',()=>!mapPlayback);

    // A creature is summoned the same way, and by the bubble over its card.
    for(const way of ['pull','tap']){
      state=await table('land');assert.ok(state.choices.includes('summon'),label+' a creature to summon');
      const land=await page.evaluate(()=>s.players[0].pos);at=await centre(first);
      if(way==='pull')await pull(at,{x:at.x+30,y:at.y-170});
      else{
        await page.locator(first).click();const use=page.locator('#detail.card-popup .hand-actions .primary');await use.waitFor();
        assert.equal(await page.evaluate(()=>handPanel.open),false,label+' a touched card does not open the large hand');await shot('card');await use.click();
      }
      await until('the summoning',n=>!!mapPlayback&&!!s.tiles[n].unit,land);assert.deepEqual(await open(),[],label+' open at the summoning');
      await until('the creature stands there',n=>!mapPlayback&&!!document.querySelectorAll('#map .tile')[n].querySelector('.summoned'),land);
      await page.evaluate(n=>{Object.assign(s.tiles[n],{owner:2,level:1});},land);
    }

    // The dice send the hand away, open or not, and it does not come back open.
    await table('roll');await page.evaluate(()=>{handPanel.open=true;});await page.locator('#mapRoll').click();
    await until('the dice',()=>!!document.querySelector('.dice-spin')||!!mapPlayback);assert.deepEqual(await open(),[],label+' open at the dice');
    await page.waitForTimeout(300);const below=await page.evaluate(()=>handPeek.offsetHeight?handPeek.getBoundingClientRect().top-$('mapViewport').getBoundingClientRect().bottom:0);
    assert.ok(below>-12,label+' the hand is down '+below);
    assert.equal(await page.evaluate(()=>handPanel.open),false);
    await page.evaluate(()=>{cancelSpin?.();clearTimeout(timer);cancelMapEffect();stopWalk();s.lastMove=null;s.phase='land';s.die=2;handPanel.open=true;render();clearTimeout(timer);s.turn=1;s.phase='spell';render();clearTimeout(timer);});
    assert.equal(await page.evaluate(()=>handPanel.open),false,label+' the open hand does not follow the turn');

    // In battle an item is pulled out of the dock.
    const armed=await page.evaluate(()=>{
      clearTimeout(timer);cancelMapEffect();s=C.start(2,2,5000,s.mapId);pending=false;const usable=c=>c&&!c.unlisted&&!c.catalogOnly;
      const unit=C.cards.findIndex(c=>usable(c)&&c.kind==='creature'&&c.hp>=30&&!c.ban?.length),at=s.tiles.findIndex(t=>typeof t.type==='number');
      Object.assign(s.tiles[at],{owner:1,level:1,unit:{id:unit,hp:C.cards[unit].hp}});const p=s.players[0];p.pos=at;p.cash=2000;s.turn=0;s.phase='attack';s.battle={at,inv:unit,atkItem:null,defItem:null};
      for(const [i,c] of C.cards.entries())if(usable(c)&&c.kind==='item'){p.hand=[i];if(C.choices(s).some(a=>a[0]==='equip'))break;}
      seenMapEffect=s.mapEffect?.sequence||0;render();clearTimeout(timer);return C.choices(s).some(a=>a[0]==='equip');});
    assert.ok(armed,label+' an item to use');
    at=await centre('#hand .card >> nth=0');await pull(at,{x:at.x,y:at.y-130});
    await until('the pulled item is used',()=>s.phase!=='attack'&&s.battle?.atkItem!=null);
    assert.deepEqual(errors,[],label);
    console.log(label+' OK');
  }catch(e){console.error(label);await page.screenshot({path:path.join(require('node:os').tmpdir(),'cept-play-flow-'+edition+'.png')}).catch(()=>{});throw e;}
  finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  server=require('../cept-server.cjs').createServer(require('node:fs').mkdtempSync(path.join(require('node:os').tmpdir(),'cept-flow-')));
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try{
    // Every edition on one size, the first on all of them; two at a time.
    const jobs=[];editions.forEach((edition,n)=>(n||edition==='pad'?[sizes[n%3]]:sizes).forEach(size=>jobs.push([edition,size])));
    await Promise.all([0,1].map(async()=>{for(let job;job=jobs.shift();)await (job[0]==='pad'?pad(browser):play(browser,...job));}));
    // How the phone of a TV table is laid out, whichever way it is held.
    if(editions.includes('pad'))await require('./cept-pad-layout.cjs')(browser);
    // What the shared screen shows of a move, and what the phone can read of the others.
    if(editions.includes('pad')){const sight=require('./cept-table-sight.cjs');await Promise.all([sight.board(browser),sight.phone(browser)]);}
  }finally{await browser.close();server.close();}
  console.log('Play flow OK');process.exit(0);
})().catch(e=>{console.error(e);if(process.env.GITHUB_ACTIONS)console.log('::error title=cept-play-flow::'+String(e.stack||e).slice(0,1200).replace(/\n/g,' '));process.exit(1);});
