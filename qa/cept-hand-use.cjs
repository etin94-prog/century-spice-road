// A card is used from the hand at the foot by touch, as on the original: a tap on the card opens it with what can be
// done with it, and a tap on that does it. A spell is cast and a creature summoned this way in two taps, in both
// orientations, and the card that opens is the card that was touched.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [width,height,motion] of [[390,844,'reduce'],[844,390,'reduce'],[390,844,'no-preference'],[844,390,'no-preference']]){
      const label=width+'x'+height+(motion==='reduce'?' reduced motion':' full motion');
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:motion});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
      await page.locator('#config .match-start .primary').tap();await page.waitForTimeout(600);
      const labels=await page.evaluate(()=>({cast:window.labels?.cast??labels.cast,summon:labels.summon}));
      // The hand slides in for a moment after a render. On a slow machine a tap aimed at a card still on the move lands
      // on the land behind it, so the tap waits until the element has stayed in place for three frames.
      const still=selector=>page.evaluate(async sel=>{let last='',same=0;
        for(let i=0;i<240&&same<3;i++){await new Promise(requestAnimationFrame);const r=document.querySelector(sel)?.getBoundingClientRect(),now=r?[r.left,r.top,r.width].map(Math.round).join():'';
          same=now&&now===last?same+1:0;last=now;}},selector);
      const tapEl=async selector=>{await still(selector);const box=await page.evaluate(sel=>{const n=document.querySelector(sel);if(!n)return null;const r=n.getBoundingClientRect();
          const x=r.left+r.width/2,y=Math.min(r.top+r.height/2,innerHeight-6),top=document.elementFromPoint(x,y);return {x,y,hit:!!top&&(n.contains(top)||top===n)};},selector);
        assert.ok(box,label+' '+selector+' is on screen');assert.ok(box.hit,label+' '+selector+' is not covered');await page.touchscreen.tap(box.x,box.y);await page.waitForTimeout(250);};
      const settle=()=>page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;clearReading();
        document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark').forEach(n=>n.remove());});
      // A spell: Magic Bolt with an enemy creature on the board to aim at.
      await settle();
      const spell=await page.evaluate(()=>{
        const p=s.players[0],bolt=C.cards.findIndex(c=>c&&!c.unlisted&&c.effect==='bolt'),hound=C.cards.findIndex(c=>c&&!c.unlisted&&c.kind==='creature'&&c.cost<=50);
        const land=s.tiles.findIndex((t,i)=>typeof t.type==='number'&&i!==p.pos);Object.assign(s.tiles[land],{owner:1,level:1,unit:{id:hound,hp:C.cards[hound].hp}});
        p.hand=[bolt,hound];p.cash=500;s.turn=0;s.phase='spell';handPanel.open=false;focusCard=-1;turnSeen={game:s,key:s.round+':0'};render();clearTimeout(timer);
        return {bolt:C.cards[bolt].name,cast:C.choices(s).some(a=>a[0]==='cast'&&a[1]===0)};});
      assert.ok(spell.cast,'the spell can be cast');
      await tapEl('#handPeek .peek-card:nth-of-type(1)');
      const opened=await page.evaluate(()=>({name:document.querySelector('#detail strong')?.textContent,use:[...document.querySelectorAll('#detail .hand-actions .primary')].map(b=>b.textContent)}));
      assert.deepEqual(opened,{name:spell.bolt,use:[labels.cast]},label+' '+JSON.stringify(opened));
      await tapEl('#detail .hand-actions .primary');
      assert.notEqual(await page.evaluate(()=>s.phase),'spell',label+' the spell was cast');
      // The land to aim at is on the screen while it is picked, not only the cepter who cast.
      for(let i=0;i<12&&!await page.evaluate(()=>!!document.querySelector('#map .tile.targetable'));i++)await page.waitForTimeout(150);
      await still('#map .tile.targetable');
      const aim=await page.evaluate(()=>{const t=document.querySelector('#map .tile.targetable')?.getBoundingClientRect();return t&&{x:t.left+t.width/2,y:t.top+t.height/2,w:innerWidth,h:innerHeight};});
      assert.ok(aim&&aim.x>0&&aim.x<aim.w&&aim.y>0&&aim.y<aim.h,label+' the target is on screen '+JSON.stringify(aim));
      // A creature: on an empty land in the land phase.
      await settle();
      const land=await page.evaluate(()=>{
        const p=s.players[0],hound=C.cards.findIndex(c=>c&&!c.unlisted&&c.kind==='creature'&&c.cost<=50);
        const at=s.tiles.findIndex((t,i)=>typeof t.type==='number'&&t.owner<0&&!t.unit);p.pos=at;p.hand=[hound];p.cash=500;s.spellEffect=null;
        s.turn=0;s.phase='land';s.die=2;handPanel.open=false;focusCard=-1;render();clearTimeout(timer);
        return {at,name:C.cards[hound].name,summon:C.choices(s).some(a=>a[0]==='summon')};});
      assert.ok(land.summon,'the creature can be summoned');
      await tapEl('#handPeek .peek-card:nth-of-type(1)');
      assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#detail .hand-actions .primary')].map(b=>b.textContent)),[labels.summon]);
      await tapEl('#detail .hand-actions .primary');
      for(let i=0;i<20&&!await page.evaluate(at=>s.tiles[at].unit!=null,land.at);i++)await page.waitForTimeout(150);
      assert.deepEqual(await page.evaluate(at=>[s.tiles[at].owner,!!s.tiles[at].unit],land.at),[0,true],label+' the creature stands on the land');
      // With nothing left but to end the turn, the button is there and takes the first tap, where it was shown.
      await settle();
      await page.evaluate(()=>{const p=s.players[0];p.hand=[];s.turn=0;s.phase='land';s.die=3;p.pos=s.tiles.findIndex(t=>t.type==='성');handPanel.open=false;render();clearTimeout(timer);});
      await tapEl('#buttons button[data-action="pass"]');
      assert.notEqual(await page.evaluate(()=>s.phase==='land'&&s.turn===0),true,label+' the turn ended at the first tap');
      assert.deepEqual(errors,[]);
      console.log(label+': a spell is cast and a creature summoned from the hand in two taps; the touched card is the one that opens');
      await page.close();
    }
  }finally{await browser.close();}
  console.log('Hand use OK');
})().catch(e=>{console.error(e);process.exit(1);});
