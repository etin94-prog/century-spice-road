// The table as the original lays it out: a score panel with ranks and forts, a large hand at the foot of the
// screen, a drawn card dealt in from the left, the discard chosen in the hand itself, the dice clearing the
// screen and the steps counting down in the corner, and an Info panel when a chain of lands grows.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [width,height] of [[390,844],[844,390]]){
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.clock.install();
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
      await page.locator('#config .match-start .primary').tap();
      await page.clock.runFor(9000);
      await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));
      const settle=()=>page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);storyBarks.length=0;document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark,.chain-info').forEach(n=>n.remove());pending=false;});
      await settle();
      // Score: a rank for every cepter, in order of total magic, and one letter for every fort of the board.
      const score=await page.evaluate(()=>{
        s.players[1].cash+=900;const m=C.board(s);s.players[0].flags=[m.checkpoints[0]];render();
        return [...document.querySelectorAll('#seats .seat')].map(n=>({seat:+n.dataset.hudSeat,rank:n.querySelector('.seat-rank')?.textContent,
          forts:n.querySelectorAll('.seat-forts i').length,on:n.querySelectorAll('.seat-forts i.on').length,total:C.total(s,+n.dataset.hudSeat)}));
      });
      const forts=await page.evaluate(()=>C.board(s).checkpoints.length);
      for(const seat of score){
        assert.equal(seat.rank,String(1+score.filter(o=>o.total>seat.total).length));
        assert.equal(seat.forts,forts);assert.equal(seat.on,seat.seat===0?1:0);
      }
      assert.equal(score.find(o=>o.seat===1).rank,'1');
      // The hand at the foot shows whole cards at a size that can be read.
      const hand=await page.evaluate(()=>{s.turn=0;s.phase='spell';render();const cards=[...document.querySelectorAll('#handPeek .peek-card')];
        return {count:cards.length,mine:s.players[0].hand.length,width:Math.max(...cards.map(c=>c.getBoundingClientRect().width)),ratio:cards[0].getBoundingClientRect().height/cards[0].getBoundingClientRect().width};});
      assert.equal(hand.count,hand.mine);assert.ok(hand.width>=54,'card width '+hand.width);assert.ok(Math.abs(hand.ratio-1.25)<.05);
      // A drawn card spins in from the lower left corner.
      const dealt=await page.evaluate(()=>{const p=s.players[0];while(p.hand.length>4)p.hand.pop();p.hand.push(p.book.pop());
        s.drawEvent={seat:0,count:1,hand:p.hand.length,sequence:(s.drawEvent?.sequence||0)+1};render();
        const card=document.querySelector('.draw-card'),anim=card.getAnimations()[0];anim.pause();anim.currentTime=0;
        const box=card.getBoundingClientRect(),frame=document.getElementById('mapViewport').getBoundingClientRect();
        anim.currentTime=anim.effect.getComputedTiming().duration;const rest=card.getBoundingClientRect();
        return {startRight:box.right-frame.left,restLeft:rest.left-frame.left,from:getComputedStyle(document.querySelector('.draw-show')).getPropertyValue('--from-y').trim()};});
      assert.ok(dealt.startRight<=4,'starts off the left edge '+JSON.stringify(dealt));assert.ok(dealt.restLeft>0);assert.ok(parseFloat(dealt.from)>0,'comes up from below the screen '+dealt.from);
      await settle();await page.evaluate(()=>{drawFlight=null;document.querySelectorAll('.arriving').forEach(n=>n.classList.remove('arriving'));});
      // The discard is chosen in the hand: no menu opens, a tap lifts a card, a second tap on the bar discards it.
      const discard=await page.evaluate(()=>{const p=s.players[0];while(p.hand.length<8)p.hand.push(p.book.pop());s.turn=0;s.phase='discard';render();
        return {menu:actionToggle.getAttribute('aria-expanded'),raised:handPeek.classList.contains('discarding'),bar:document.querySelector('.discard-bar').textContent,hidden:document.querySelector('.discard-bar').hidden};});
      assert.equal(discard.menu,'false');assert.ok(discard.raised);assert.equal(discard.hidden,false);assert.match(discard.bar,/손패 8장 · 버릴 카드를 고르세요 \(2장\)/);
      const chosen=await page.evaluate(()=>s.players[0].hand[2]);
      await page.locator('#handPeek .peek-card').nth(2).tap();
      assert.equal(await page.locator('#handPeek .peek-card.picked').count(),1);
      assert.match(await page.locator('.discard-bar').innerText(),new RegExp(await page.evaluate(id=>C.cards[id].name,chosen)));
      await page.locator('.discard-bar [data-discard=confirm]').tap();
      const after=await page.evaluate(()=>({hand:s.players[0].hand.length,phase:s.phase,picked:document.querySelectorAll('#handPeek .picked').length}));
      assert.deepEqual(after,{hand:7,phase:'discard',picked:0});
      // The dice clear the screen; the walk counts the remaining steps down in the corner. The walk is an animation,
      // which a paused test clock does not carry to its end, so this part runs in real time.
      await page.clock.resume();
      await page.evaluate(()=>{const p=s.players[0];while(p.hand.length>6)p.hand.pop();s.phase='spell';s.turn=0;
        p.pos=C.board(s).links[0][0];p.previous=0;s.fixed=3;render();act(C.choices(s).find(a=>a[0]==='roll'));});
      const rolling=await page.evaluate(()=>({rolling:document.getElementById('game').classList.contains('rolling'),center:getComputedStyle(document.getElementById('center')).visibility,rail:getComputedStyle(document.getElementById('handRail')).visibility}));
      assert.deepEqual(rolling,{rolling:true,center:'hidden',rail:'hidden'});
      const counts=[];
      for(let i=0;i<160;i++){
        await page.evaluate(()=>{const d=C.choices(s).find(a=>a[0]==='direction'||a[0]==='route');if(d&&!mapPlayback&&!activeWalk)act(d);});
        // A move that stops at a fork walks again after the choice; the counter starts again from what is left.
        const [walking,now,moving]=await page.evaluate(()=>[!!activeWalk,document.querySelector('.step-counter b')?.textContent,!!mapPlayback||C.choices(s).some(a=>a[0]==='direction'||a[0]==='route')]);
        if(walking&&now&&now!==counts.at(-1))counts.push(now);
        if(!walking&&!moving&&counts.length)break;
        await page.waitForTimeout(60);
      }
      const steps=counts.map(Number);
      assert.ok(steps.length>=2,'counter seen '+counts);assert.ok(steps.every((n,k)=>k===0||n<steps[k-1]),'counts down '+steps);assert.equal(steps.at(-1),1);
      assert.ok(await page.evaluate(()=>!document.getElementById('game').classList.contains('walking')));
      // A creature set next to two lands of its element grows a chain to three: the Info panel says so before the next draw.
      await settle();
      const chain=await page.evaluate(()=>{
        const p=s.players[0],lands=s.tiles.flatMap((t,i)=>t.type===0&&!t.unit&&s.tiles[i].area===s.tiles.find(x=>x.type===0).area?[i]:[]);
        const id=C.cards.findIndex(c=>c&&!c.unlisted&&!c.catalogOnly&&c.kind==='creature'&&!c.ban?.length&&c.element===0&&!c.stationary);
        for(const n of lands.slice(0,2))Object.assign(s.tiles[n],{owner:0,level:1,unit:{id,hp:C.cards[id].hp}});
        p.pos=lands[2];p.cash=5000;p.hand=[id,id];s.turn=0;s.phase='land';s.die=3;
        act(C.choices(s).find(a=>a[0]==='summon'));return lands[2];
      });
      for(let i=0;i<60&&!await page.evaluate(()=>!!document.querySelector('.chain-info'));i++)await page.clock.runFor(100);
      const info=await page.evaluate(()=>({text:document.querySelector('.chain-info')?.textContent,draw:!!document.querySelector('.draw-show'),turn:s.turn}));
      assert.match(info.text||'',/Info\..*셉터 1.*3연쇄입니다/);assert.equal(info.draw,false);
      await page.clock.runFor(4000);
      assert.equal(await page.evaluate(()=>!!document.querySelector('.chain-info')),false);
      assert.deepEqual(errors,[]);
      console.log(width+'x'+height+': ranks and forts, '+hand.count+' cards of '+Math.round(hand.width)+'px, draw from the left, discard in the hand, roll counts '+steps.join('→')+', chain Info');
      await page.close();
    }
    console.log('PS2 table OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
