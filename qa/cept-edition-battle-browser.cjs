const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {mkdtempSync,rmSync}=require('node:fs'),{tmpdir}=require('node:os'),{join}=require('node:path');
const {createServer}=require('../cept-server.cjs');
(async()=>{
 const dir=mkdtempSync(join(tmpdir(),'cept-8-editions-')),server=createServer(dir);
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  const editions=['ps2','dc','ps1','3ds','saga','revolt','begins','saturn'];
  for(const [n,edition] of editions.entries()){
   if(process.argv.includes('--saturn-only')&&edition!=='saturn')continue;
   const viewport=n%2?{width:844,height:390}:{width:390,height:844};
   const p=await browser.newPage({viewport,isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
   const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(edition,e.stack)});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
   await p.route('https://**',r=>r.abort('blockedbyclient'));
   await p.route('**/favicon.ico',r=>r.fulfill({status:204}));
   const route=edition==='saturn'?'mode=new&edition=saturn&stage=0&level=1&preload=0&book='+encodeURIComponent(require('../dist/cept-new-books.json').find(b=>b.versions.saturn).id):'edition='+edition;
   await p.goto(base+'/cept.html?'+route,{waitUntil:'domcontentloaded'});
   assert.equal(await p.evaluate(()=>C.edition),edition);
   if(edition!=='saturn')await p.locator('#config .match-start .primary').tap();
   await p.locator('#map .tile').first().waitFor({state:'attached'});
   await p.evaluate(()=>document.fonts.ready);
   const setup=await p.evaluate(()=>{
    clearTimeout(timer);cancelMapEffect();stopWalk();
    const id=name=>C.cards.findIndex(c=>!c.unlisted&&!c.catalogOnly&&C.combo.key(c)===name);
    s={...C.start(2,2,5000,s.newVoyage?s.mapId:Object.keys(C.maps)[0]),newVoyage:s.newVoyage};pending=false;
    const at=s.tiles.findIndex(t=>C.territoryType(t.type)),inv=id('fighter'),guard=id('wallofstone');
    Object.assign(s.tiles[at],{type:1,owner:1,level:1,unit:{id:guard,hp:12}});
    const longsword=id('longsword');
    const other=C.cards.findIndex((c,i)=>i!==longsword&&!c.catalogOnly&&!c.unlisted&&c.category==='weapon'&&c.st>0);
    s.players[0].hand=[longsword,other];s.players[0].cash=2000;s.players[0].pos=at;
    s.players[1].hand=[];s.players[1].cash=2000;
    s.phase='attack';s.battle={at,inv,atkItem:null,defItem:null};
    battlePaceControl.value='normal';seenMapEffect=0;render();
    return {available:C.choices(s).filter(a=>a[0]==='equip').length};
   });
   assert.ok(setup.available>=2);
   await p.locator('.battle-stage .duel-forecast[data-gear=bare]').waitFor();
   await p.evaluate(()=>openTurnPicker(C.choices(s).filter(a=>a[0]==='equip').map(action=>({action,id:s.players[0].hand[action[1]],label:C.cards[s.players[0].hand[action[1]]].name})),'장비 선택'));
   const dialog=p.locator('#turnPicker');
   await dialog.locator('.turn-picker-card').first().tap();
   await dialog.locator('.duel-forecast[data-gear=longsword]').waitFor();
   const confirm=await dialog.locator('.primary').boundingBox();
   assert.ok(confirm&&confirm.y>=0&&confirm.y+confirm.height<=viewport.height+1,edition+' confirm not visible');

   await dialog.locator('.primary').tap();
   // The sheet goes first and the decision follows a moment later.
   await p.waitForFunction(()=>!settling&&s.phase!=='attack');
   await p.evaluate(()=>{
     clearTimeout(timer);pending=false;
     if(s.phase!=='defend')throw Error('selection failed '+s.phase);
     if(!C.play(s,['bare']))throw Error('bare failed');
     window.finisherSeen=false;
     new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.matches?.('.finisher-speedlines'))))window.finisherSeen=true;}).observe(document.querySelector('#center'),{childList:true,subtree:true});
     render();
     if(s.battle.finalHP[1]!==0)throw Error('Fixture did not defeat defender');
   });
   assert.ok(await p.locator('.battle-stage[data-edition="'+(edition==='3ds'?'2012':edition)+'"][data-theme][data-hud]').count());
   await p.locator('.battle-stage[data-motion]').waitFor({timeout:8000});
   await p.waitForFunction(()=>window.finisherSeen,null,{timeout:7000});

   await p.locator('.battle-stage[data-phase=complete]').waitFor();
   assert.equal(await p.locator('.finisher-speedlines').count(),0);
   assert.deepEqual(await p.locator('.battle-stage .actual-hp').allTextContents(),
     await p.evaluate(()=>(s.battle.settled?.hp??s.battle.finalHP).map(h=>'HP '+h)));
   assert.equal(await p.locator('.voyage-battle-recap li').count(),await p.evaluate(()=>s.battle.strikes.length));
   if(edition==='begins')assert.equal(await p.locator('.duel-clash-row').count(),2),assert.equal(await p.locator('.duel-win-emblem').innerText(),'WIN');
   if(edition==='ps2'){
     const tested=await p.evaluate(async()=>{
       const stage=document.querySelector('.battle-stage'),face=stage.querySelector('.duel-card'),art=face.querySelector('img');
       const all=[];
       for(const [name,motion] of Object.entries(CepterAllBattleScripts.MOTION_PRESETS)){
         const anim=CepterBattleMotion.runCardMotion(stage,{face,art},{motion,fx:'magic',signature:4},{x:80,y:180},{x:225,y:250},.035);
         all.push([name,anim.effect.getKeyframes().every(key=>!key.transform.includes('NaN')&&CSS.supports('transform',key.transform))]);
         await anim.finished;
       }
       return all;
     });
     assert.equal(tested.length,24);assert.ok(tested.every(x=>x[1]));
   }
   await p.evaluate(()=>{
     clearTimeout(timer);cancelMapEffect();stopWalk();pending=false;
     s={...C.start(2,2,5000,s.newVoyage?s.mapId:Object.keys(C.maps)[0]),newVoyage:s.newVoyage};
     const spell=C.cards.findIndex(c=>!c.unlisted&&!c.catalogOnly&&C.combo.key(c)==='holyword6');
     Object.assign(s.players[0],{cash:2000,hand:[spell]});
     if(!C.play(s,['cast',0]))throw Error('spell action failed');
     seenMapEffect=0;render();
   });
   await p.locator('.map-effect[data-spell=holyword6] .map-spell-seal[data-pattern=wind_rings]').waitFor({state:'attached'});
   if(['saga','begins','revolt'].includes(edition)){
    const special=await p.evaluate(edition=>{
      clearTimeout(timer);cancelMapEffect();stopWalk();pending=false;
      s={...C.start(2,2,5000,s.newVoyage?s.mapId:Object.keys(C.maps)[0]),newVoyage:s.newVoyage};battlePaceControl.value='normal';
      const id=name=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===name);
      const at=s.tiles.findIndex(t=>C.territoryType(t.type)),guard=id('wallofstone');
      const inv=edition==='saga'?C.cards.findIndex(c=>!c.unlisted&&c.elements?.length===2):id(edition==='begins'?'flameacolyte':'nightmare');
      Object.assign(s.tiles[at],{type:3,owner:1,level:1,unit:{id:guard,hp:10}});
      s.players[0].pos=at;s.phase='attack';s.battle={at,inv,atkItem:null,defItem:null};
      if(!C.play(s,['bare'])||!C.play(s,['bare']))throw Error('Bare combat failed');
      window.specialOverlay=false;
      new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.matches?.('.duel-forbidden-art,.duel-prop.spectral_hand'))))window.specialOverlay=true;}).observe(document.querySelector('#center'),{childList:true,subtree:true});
      render();
      return {innateScroll:s.battle.strikes.some(r=>r.innateScroll),card:C.combo.key(C.cards[inv])};
    },edition);
    if(edition==='saga')assert.equal(await p.locator('.duel-resonance').count(),1);
    else await p.waitForFunction(()=>window.specialOverlay,null,{timeout:5000});
    if(edition==='begins')assert.ok(special.innateScroll,special.card);
    // In landscape the action panel overlaps the middle of the stage, so the skip tap goes to the stage's top edge.
    await p.locator('.battle-stage').tap({position:{x:150,y:20}});
    await p.locator('.battle-stage[data-phase=complete][data-skipped="1"]').waitFor();
   }
   if(edition==='revolt'){
    await p.evaluate(()=>{
      clearTimeout(timer);cancelMapEffect();stopWalk();pending=false;
      const id=name=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===name);
      s=C.start(2,2,5000,'revolt-original-watchpost');
      s.players[0].cash=1500;
      Object.assign(s.tiles[1],{owner:0,unit:{id:id('healer'),hp:12}});
      Object.assign(s.tiles[2],{owner:0,unit:{id:id('elvenarcher'),hp:29}});
      if(!C.play(s,['secretArt',1])||!C.play(s,['secretLand',2])||s.mapEffect?.abilityId!==id('healer'))throw Error('Secret Art cue missing');
      seenMapEffect=0;render();
    });
    await p.locator('.map-effect[data-edition-cue~="secret-art"] [data-cue="secret-art"]').waitFor({state:'attached'});
    await p.evaluate(()=>{
      clearTimeout(timer);cancelMapEffect();stopWalk();pending=false;
      const id=name=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===name);
      s=C.start(2,2,5000,'revolt-original-watchpost');
      const at=s.tiles.findIndex(t=>t.type===0);
      Object.assign(s.players[0],{pos:at,cash:1500,hand:[id('manna'),id('pyroculus')]});
      s.phase='land';
      if(!C.play(s,['summon',1])||!C.play(s,['sacrifice',0])||s.tiles[at].unit?.id!==id('hellpyron')||!s.mapEffect?.synthesis)throw Error('Synthesis cue missing');
      seenMapEffect=0;render();
    });
    await p.locator('.map-effect[data-edition-cue~="synthesis"] [data-cue="synthesis"]').waitFor({state:'attached'});
   }
   assert.deepEqual(errors,[]);
   console.log(edition,viewport.width+'x'+viewport.height,'equipment HUD, cinematic defeat and map spell OK');
   await p.close();
  }
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
