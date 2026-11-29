// A drawn card flies into its own place in the hand, and the hand slides rather than jumps when a card leaves it.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const calm of [false,true]){
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:calm?'reduce':'no-preference'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      // Timers run on a clock the test advances, so a slow machine cannot land the card before it is looked at.
      await page.clock.install();
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
      await page.locator('#config .match-start .primary').tap();
      await page.clock.fastForward(3000);
      // An installed clock still runs; it is stopped here, and from now on moves only when the test moves it.
      await page.clock.pauseAt(await page.evaluate(()=>Date.now()+60000));
      const gone=async selector=>{
        for(let i=0;i<80&&await page.evaluate(q=>!!document.querySelector(q),selector);i++)await new Promise(r=>setTimeout(r,100));
        return page.evaluate(q=>!document.querySelector(q),selector);
      };
      // The second seat starts its turn with four cards and draws a fifth.
      await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const deck=C.presets.fire;s=C.configureMatch(C.start(2,2,7000,s.mapId,deck,deck,1,'duel',0),{recordReplay:true});
        const p=s.players[1];while(p.hand.length>4)p.hand.pop();while(p.hand.length<4)p.hand.push(p.book.pop());
        s.turn=0;s.phase='land';s.die=3;pending=false;render();
        act(C.choices(s).find(c=>c[0]==='pass'));pending=false;render();
      });
      const shown=await page.evaluate(()=>{
        const strip=[...document.querySelectorAll('#handPeek .peek-card')];
        return {show:!!document.querySelector('.draw-show'),cards:strip.length,hand:s.players[s.turn].hand.length,
          held:strip.map(n=>n.classList.contains('arriving')),from:getComputedStyle(document.querySelector('.draw-show')).getPropertyValue('--from-y')};
      });
      assert.ok(shown.show,'the draw is shown');assert.equal(shown.cards,5);assert.equal(shown.hand,5);
      // Only the drawn card's place is kept empty, and it stays empty through a redraw of the hand.
      assert.deepEqual(shown.held,[false,false,false,false,true]);
      assert.match(shown.from,/px$/);
      assert.deepEqual(await page.evaluate(()=>{render();return [...document.querySelectorAll('#handPeek .peek-card')].map(n=>n.classList.contains('arriving'));}),[false,false,false,false,true]);
      const place=await page.evaluate(()=>{const b=document.querySelector('#handPeek .peek-card.arriving img').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.width];});
      await page.touchscreen.tap(195,560);
      // The touch is answered by the page a moment after it is sent.
      assert.ok(await gone(calm?'.draw-show':'.draw-show:not(.leaving)'),'the touch sends the card off');
      if(calm){
        assert.deepEqual(await page.evaluate(()=>[!!document.querySelector('.draw-show'),document.querySelectorAll('.arriving').length]),[false,0]);
      }else{
        // The card is on its way: still on screen, moving, and its place still empty, also through a redraw.
        await page.evaluate(()=>render());
        const flying=await page.evaluate(()=>({show:!!document.querySelector('.draw-show.leaving'),moving:document.querySelector('.draw-card')?.getAnimations().length,held:document.querySelectorAll('#handPeek .arriving').length}));
        assert.ok(flying.show,'the card is still on screen in flight');assert.ok(flying.moving>=1,'the card is moving');assert.equal(flying.held,1);
        // The flight ends on the card's own place, at that place's size.
        const end=await page.evaluate(()=>{const card=document.querySelector('.draw-card');card.getAnimations().forEach(a=>a.finish());const b=card.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.width];});
        assert.ok(Math.abs(end[0]-place[0])<3&&Math.abs(end[1]-place[1])<3,JSON.stringify([end,place]));
        assert.ok(Math.abs(end[2]-place[2])<3,JSON.stringify([end,place]));
        await page.clock.fastForward(700);
        const landed=await page.evaluate(()=>({show:!!document.querySelector('.draw-show'),held:document.querySelectorAll('.arriving').length,landed:document.querySelectorAll('#handPeek .landed').length,
          opacity:getComputedStyle(document.querySelector('#handPeek .peek-card:last-child')).opacity}));
        assert.deepEqual(landed,{show:false,held:0,landed:1,opacity:'1'});
      }
      // A card leaves the hand: it is shown once more lifting away, and the rest slide together.
      await page.clock.fastForward(8000);
      const left=await page.evaluate(()=>{
        document.querySelectorAll('.turn-cue,.match-intro').forEach(n=>n.remove());
        s.players[s.turn].hand.splice(1,1);render();
        return {ghosts:document.querySelectorAll('.hand-ghost').length,sliding:[...document.querySelectorAll('#handPeek .peek-card')].filter(n=>n.getAnimations().length).length,cards:document.querySelectorAll('#handPeek .peek-card').length};
      });
      assert.equal(left.cards,4);
      assert.equal(left.ghosts,calm?0:1);assert.equal(left.sliding>0,!calm);
      assert.ok(await gone('.hand-ghost'),'the card that left is cleared away');
      // The open tray moves the same way, and a hand that changes owner or empties does not throw cards about.
      const tray=await page.evaluate(()=>{
        handPanel.open=true;render();s.players[s.turn].hand.splice(0,1);render();
        const first={ghosts:document.querySelectorAll('.hand-ghost').length,sliding:[...document.querySelectorAll('#hand .card')].filter(n=>n.getAnimations().length).length};
        document.querySelectorAll('.hand-ghost').forEach(n=>n.remove());
        s.players[s.turn].hand.length=0;render();
        return {first,emptied:document.querySelectorAll('.hand-ghost').length};
      });
      assert.equal(tray.first.ghosts,calm?0:1);assert.equal(tray.first.sliding>0,!calm);assert.equal(tray.emptied,0);
      assert.deepEqual(errors,[]);
      console.log((calm?'reduced motion':'full motion')+': drawn card held, flown to its place and landed; a leaving card lifts away and the hand slides');
      await page.close();
    }
    console.log('Hand motion OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
