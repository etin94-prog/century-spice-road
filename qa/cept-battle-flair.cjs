// The flourishes over the battle stage: a ring and a cut of light mark the blow, a band cuts in for the blow that ends
// the fight, and rays stand behind the victor. The land itself keeps still: nothing that fills the screen moves or
// flashes, for on a television each such frame costs a whole new picture and reads as flicker.
// They add to the stage and change nothing about the fight; with reduced motion none of them appears.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [edition,calm,width,height] of [['ps2',false,390,844],['saga',false,844,390],['ps2',true,390,844]]){
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:calm?'reduce':'no-preference'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+(edition==='ps2'?'':'?edition='+edition));
      await page.locator('#config .match-start .primary').tap();
      await page.waitForFunction(()=>typeof s==='object'&&s&&document.querySelector('#map .tile'));
      // A strong invader meets a weak defender, so the first blow ends the fight.
      await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const deck=s.players[0].template||C.presets.fire;
        s=C.configureMatch(C.start(2,2,7000,s.mapId,deck,deck,1,'duel',0),{recordReplay:true});
        const plain=C.cards.flatMap((c,i)=>c&&!c.unlisted&&!c.catalogOnly&&c.kind==='creature'&&!c.first&&!c.last&&!c.stationary&&!c.ban?.length?[i]:[]);
        const a=plain.slice().sort((x,y)=>C.cards[y].st-C.cards[x].st)[0],d=plain.slice().sort((x,y)=>C.cards[x].hp-C.cards[y].hp||C.cards[x].st-C.cards[y].st)[0];
        const at=s.tiles.findIndex(t=>typeof t.type==='number');
        Object.assign(s.tiles[at],{owner:1,level:1,unit:{id:d,hp:C.cards[d].hp}});
        const p=s.players[0];p.pos=at;p.cash=9000;p.hand=[a];s.players[1].hand=[];
        s.battle={at,inv:a,atkItem:null,defItem:null};s.phase='attack';pending=false;battlePace=.25;
        // Every class that appears on the stage during the fight is noted.
        window.flairSeen=new Set();
        new MutationObserver(list=>{for(const change of list)for(const n of change.addedNodes)if(n.nodeType===1)for(const name of [n,...n.querySelectorAll('*')].flatMap(e=>[...e.classList]))if(name.startsWith('flair-')||name==='duel-flash')flairSeen.add(name);})
          .observe(document.getElementById('center'),{childList:true,subtree:true});
        render();
      });
      const standing=await page.evaluate(()=>{const stage=document.querySelector('.battle-stage');return {flair:stage.classList.contains('flair'),
        picture:getComputedStyle(stage.querySelector('.duel-backdrop')).backgroundImage!=='none',
        // Anything as large as the stage that is on the move or changing its light.
        moving:stage.getAnimations({subtree:true}).filter(a=>{const n=a.effect?.target;return n&&!a.effect.pseudoElement&&n.offsetWidth>=stage.clientWidth*.9&&n.offsetHeight>=stage.clientHeight*.9;}).map(a=>a.effect.target.className)};});
      assert.deepEqual(standing,{flair:!calm,picture:true,moving:[]});
      await page.evaluate(()=>act(C.choices(s).find(a=>a[0]==='bare')));
      await page.waitForFunction(()=>s.phase==='defend'||s.phase==='result');
      await page.evaluate(()=>{pending=false;render();if(s.phase==='defend')act(C.choices(s).find(a=>a[0]==='bare'));});
      await page.waitForFunction(()=>s.phase==='result');
      await page.evaluate(()=>{pending=false;render();});
      await page.waitForFunction(()=>document.querySelector('.battle-stage')?.dataset.phase==='complete',null,{timeout:20000});
      const fight=await page.evaluate(()=>({seen:[...flairSeen].sort(),won:s.battle.won,final:s.battle.finalHP,strikes:s.battle.strikes.map(k=>k.effect),
        victor:document.querySelectorAll('.duel-side.victor .flair-victory').length,rays:document.querySelectorAll('.flair-victory').length,
        left:document.querySelectorAll('.flair-cutin,.flair-speed,.flair-ring,.flair-cut').length,outcome:document.querySelector('.battle-outcome')?.textContent}));
      assert.equal(fight.won,true);assert.equal(fight.final[1],0);assert.deepEqual(fight.strikes,['hit']);assert.match(fight.outcome,/침략 승리/);
      if(calm){assert.deepEqual(fight.seen,[]);assert.equal(fight.rays,0);}
      else{
        // The blow that ended the fight was announced, struck with a ring and a cut of light, and the victor stands in rays.
        for(const name of ['flair-cutin','flair-cutin-text','flair-ring','flair-cut','flair-victory'])assert.ok(fight.seen.includes(name),edition+' '+name+' · '+fight.seen);
        for(const name of ['flair-land','flair-light','flair-speed','duel-flash'])assert.ok(!fight.seen.includes(name),edition+' '+name);
        assert.equal(fight.victor,1);assert.equal(fight.rays,1);
        // What was shown in passing has gone again.
        await page.waitForFunction(()=>!document.querySelector('.flair-cutin,.flair-speed,.flair-ring,.flair-cut'),null,{timeout:8000});
      }
      // The flourishes take no touch: the result button under them answers.
      assert.equal(await page.evaluate(()=>[...document.querySelectorAll('.flair-victory')].every(n=>getComputedStyle(n).pointerEvents==='none')),true);
      assert.deepEqual(errors,[]);
      console.log(edition+' '+width+'x'+height+(calm?' reduced motion: no flourish, same result':': still land, cut-in, ring, cut of light and victor rays; seen '+fight.seen.length+' kinds'));
      await page.close();
    }
    console.log('Battle flourishes OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
