// What watching whole computer matches turned up (browser and engine simulation, 2026-11-30), held in place:
// a cepter that has reached the goal sets off the short way home; a turn is named before its draw is shown,
// and the hand keeps the drawn card's place empty meanwhile; windows of the last turn give way to the new one;
// another cepter's draw stays on a short landscape screen.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const C=require('../dist/cept-engine');

{
  // Engine: with the goal in hand, the direction chosen is the one with the fewer steps to a castle.
  for(const level of [0,2]){
    const s=C.start(2,level,0,'ps2-1',C.presets.fire,C.presets.fire),m=C.board(s),p=s.players[s.turn];
    const homes=m.castles||[0],lands=s.tiles.flatMap((t,i)=>typeof t.type==='number'&&!homes.includes(i)?[i]:[]);
    const steps=(from,first)=>{const seen=new Set([from]),queue=[[first,0]];for(const [at,d] of queue){if(seen.has(at))continue;seen.add(at);if(homes.includes(at))return d;for(const n of m.links[at]||[])queue.push([n,d+1]);}return Infinity;};
    // A land well off the middle of the loop, so the two ways home differ.
    const at=lands.find(n=>{const l=m.links[n];return l.length===2&&Math.abs(steps(n,l[0])-steps(n,l.at(-1)))>=4;});
    assert.ok(at!=null,'a land with a short and a long way home');
    p.pos=at;p.previous=null;p.cash=s.target+1000;s.phase='direction';s.die=3;
    const links=m.links[at],want=steps(at,links[0])<steps(at,links.at(-1))?1:-1;
    assert.deepEqual(C.ai(s),['direction',want],'level '+level);
  }
  console.log('engine: with the goal in hand a computer turns the short way to a castle');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [width,height] of [[390,844],[844,390]]){
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.clock.install();
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
      await page.locator('#config .match-start .primary').tap();
      await page.clock.runFor(9000);await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));
      await page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);storyBarks.length=0;clearReading();
        document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark,.chain-info,.lap-bonus,.goal-reached,.price-notice').forEach(n=>n.remove());pending=false;drawFlight=null;});
      // A lap window from the turn before is still up when the next cepter's turn begins with a draw.
      const begun=await page.evaluate(()=>{
        s.lapEvent={sequence:(s.lapEvent?.sequence||0)+1,seat:0,lap:1,base:120,landCount:0,lands:0,symbols:0,total:120,heal:'MHP 20%'};s.turn=0;s.phase='land';render();clearTimeout(timer);
        const lap=!!document.querySelector('.lap-bonus');
        const p=s.players[1];while(p.hand.length>4)p.hand.pop();p.hand.push(p.book.pop());
        s.turn=1;s.phase='spell';s.drawEvent={seat:1,count:1,hand:p.hand.length,sequence:(s.drawEvent?.sequence||0)+1};render();clearTimeout(timer);
        return {lap,lapAfter:!!document.querySelector('.lap-bonus'),cue:!!document.querySelector('.turn-cue'),draw:!!document.querySelector('.draw-show'),
          held:document.querySelectorAll('#handPeek .arriving').length,strip:handPeek.classList.contains('watching')};
      });
      const label=width+'x'+height;
      assert.deepEqual(begun,{lap:true,lapAfter:false,cue:true,draw:false,held:1,strip:true},label+' '+JSON.stringify(begun));
      // The draw enters as the plate begins to fade, and the computer has not moved on meanwhile.
      let shown=false;
      for(let t=0;t<40&&!shown;t++){await page.clock.runFor(100);shown=await page.evaluate(()=>{clearTimeout(timer);return !!document.querySelector('.draw-show');});}
      const after=await page.evaluate(()=>{const show=document.querySelector('.draw-show');for(const a of show.getAnimations({subtree:true}))a.finish();
        const r=show.getBoundingClientRect();return {phase:s.phase,other:show.classList.contains('other'),top:r.top,bottom:r.bottom,height:innerHeight};});
      assert.ok(shown,label+' the draw is shown after the plate');assert.equal(after.phase,'spell');assert.ok(after.other);
      assert.ok(after.top>=0&&after.bottom<=after.height,label+' the draw stays on the screen '+JSON.stringify(after));
      // The drawn card's window keeps clear of the hand rows on the right and of the hand at the foot with its name,
      // with its Info on the left of the card; the roll and action buttons wait until it has gone into the hand.
      const clear=await page.evaluate(()=>{const show=document.querySelector('.draw-show'),R=n=>n&&n.offsetHeight?n.getBoundingClientRect():null;
        const d=R(show),hit=(a,b)=>!!(a&&b&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2);
        const info=show.querySelector('.card-info').getBoundingClientRect(),card=show.querySelector('.draw-card').getBoundingClientRect();
        const lb=R(handPeek.querySelector('.peek-owner')),hb=R(handPeek);window.fitGeometry={draw:d&&[d.left,d.top,d.right,d.bottom].map(Math.round),label:lb&&[lb.left,lb.top,lb.right,lb.bottom].map(Math.round),hand:hb&&[hb.top,hb.bottom].map(Math.round),scale:show.style.scale,hud:getComputedStyle(document.getElementById('game')).getPropertyValue('--hud-height')};return {rail:hit(d,R(handRail)),hand:hit(d,R(handPeek)),label:hit(d,R(handPeek.querySelector('.peek-owner'))),infoLeft:info.right<=card.left+2,
          buttons:[mapRoll,document.getElementById('matchActionsToggle')].every(b=>getComputedStyle(b).visibility==='hidden'||b.hidden)};});
      assert.deepEqual(clear,{rail:false,hand:false,label:false,infoLeft:true,buttons:true},label+' '+JSON.stringify(clear)+' '+JSON.stringify(await page.evaluate(()=>window.fitGeometry)));
      if(width===390){
        // Windows from one move are read one at a time: the lap bonus, then the goal banner the lap may have reached, then the price notice.
        // A tap closes the one showing and brings the next; a waiting draw enters only when the last has closed.
        await page.evaluate(()=>{document.querySelector('.draw-show')?.remove();clearReading();drawFlight=null;clearTimeout(timer);
          s.turn=0;s.phase='land';turnSeen={game:s,key:s.round+':0'};render();clearTimeout(timer);});
        const shown=()=>page.evaluate(()=>[...document.querySelectorAll('.lap-bonus,.price-notice,.goal-reached,.draw-show')].map(n=>n.className.split(' ')[0]));
        const first=await page.evaluate(()=>{
          s.lapEvent={sequence:(s.lapEvent?.sequence||0)+1,seat:0,lap:2,base:220,landCount:0,lands:0,symbols:0,total:220,heal:'MHP 20%'};
          s.prices[0]+=5;s.players[0].cash=s.target+10;
          const p=s.players[0];while(p.hand.length>4)p.hand.pop();p.hand.push(p.book.pop());s.phase='spell';
          s.drawEvent={seat:0,count:1,hand:p.hand.length,sequence:(s.drawEvent?.sequence||0)+1};turnCueUntil=0;render();clearTimeout(timer);
          return [...document.querySelectorAll('.lap-bonus,.price-notice,.goal-reached,.draw-show')].map(n=>n.className.split(' ')[0]);});
        assert.deepEqual(first,['lap-bonus']);
        const order=[first[0]];
        for(let i=0;i<4;i++){
          const tapped=await page.evaluate(()=>{const n=document.querySelector('.reading');if(!n)return false;n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));clearTimeout(timer);return true;});
          if(!tapped)break;const now=await shown();order.push(now.join('+'));
        }
        assert.deepEqual(order,['lap-bonus','goal-reached','price-notice','draw-show'],JSON.stringify(order));
        console.log(label+': lap bonus, goal banner and price notice are read one at a time, a tap brings the next, then the draw');
      }
      if(height<520){
        // With taller text than this machine's fonts give (as on the Linux and Android browsers), the reader's draw with
        // its discard line still fits: the window shrinks from its top to stay above the foot of the screen.
        const fit=await page.evaluate(()=>{document.querySelector('.draw-show')?.remove();clearReading();drawFlight=null;clearTimeout(timer);
          const tall=document.createElement('style');tall.textContent='.draw-show>p{padding:26px 16px!important;font-size:18px!important}';document.head.append(tall);
          const p=s.players[0];while(p.hand.length>6)p.hand.pop();p.hand.push(p.book.pop());s.turn=0;s.phase='spell';turnSeen={game:s,key:s.round+':0'};turnCueUntil=0;
          s.drawEvent={seat:0,count:1,hand:p.hand.length,sequence:(s.drawEvent?.sequence||0)+1};render();clearTimeout(timer);
          const show=document.querySelector('.draw-show');for(const a of show.getAnimations({subtree:true}))a.finish();
          const r=show.getBoundingClientRect(),frame=viewport.getBoundingClientRect();tall.remove();
          return {bottom:r.bottom,foot:frame.bottom,scaled:show.style.scale};});
        assert.ok(fit.bottom<=fit.foot,label+' the draw fits '+JSON.stringify(fit));assert.ok(+fit.scaled<1,'it was shrunk to fit');
        console.log(label+': with taller text the draw window shrinks to stay on the screen (×'+(+fit.scaled).toFixed(2)+')');
      }
      if(width===390){
        // The reader's turn begins with its plate and then its draw; until the card has been seen, the roll and the
        // commands are held back, so the turn cannot move on and leave the draw to appear later over another step.
        const state=()=>page.evaluate(()=>({roll:!mapRoll.hidden&&getComputedStyle(mapRoll).visibility==='visible',
          menu:getComputedStyle(document.getElementById('matchActionsToggle')).visibility==='visible',draw:!!document.querySelector('.draw-show:not(.leaving)'),
          pendingClass:document.getElementById('game').classList.contains('draw-pending'),phase:s.phase}));
        await page.evaluate(()=>{document.querySelectorAll('.draw-show,.turn-cue,.chain-info').forEach(n=>n.remove());clearReading();drawFlight=null;clearTimeout(timer);
          cueSeen=null;const p=s.players[0];while(p.hand.length>4)p.hand.pop();p.hand.push(p.book.pop());s.turn=0;s.phase='spell';
          s.drawEvent={seat:0,count:1,hand:p.hand.length,sequence:(s.drawEvent?.sequence||0)+1};render();clearTimeout(timer);});
        const waiting=await state();
        assert.deepEqual(waiting,{roll:false,menu:false,draw:false,pendingClass:true,phase:'spell'},'while the plate is up '+JSON.stringify(waiting));
        // A tap where the roll button stands does nothing while the draw waits.
        const box=await page.evaluate(()=>{const r=mapRoll.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});
        await page.touchscreen.tap(box[0],box[1]);
        assert.equal(await page.evaluate(()=>s.phase),'spell');
        await page.clock.runFor(2000);await page.evaluate(()=>clearTimeout(timer));
        const shown=await state();assert.equal(shown.draw,true);assert.equal(shown.pendingClass,false);assert.equal(shown.roll,false);
        await page.evaluate(()=>{for(const a of document.querySelector('.draw-show').getAnimations({subtree:true}))a.finish();document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));});
        await page.clock.runFor(1500);await page.evaluate(()=>{clearTimeout(timer);render();clearTimeout(timer);});
        const after=await state();assert.deepEqual({roll:after.roll,pendingClass:after.pendingClass,draw:after.draw},{roll:true,pendingClass:false,draw:false},JSON.stringify(after));
        console.log(label+': the roll and the commands wait until the turn\'s card has been seen');
      }
      if(width===390){
        // A walk is drawn by the compositor: the walker moves by transform from where it starts, never by left and top,
        // and the camera glides linearly at the walker's pace, so neither stops and starts.
        await page.clock.resume();
        await page.evaluate(()=>{document.querySelectorAll('.draw-show,.turn-cue,.chain-info').forEach(n=>n.remove());clearReading();drawFlight=null;clearTimeout(timer);
          s.turn=0;s.phase='roll';s.fixed=4;turnSeen={game:s,key:s.round+':0'};render();clearTimeout(timer);act(['roll']);
          window.walkSeen={props:new Set(),lefts:new Set(),camera:false,transition:''};
          const look=()=>{if(!pending&&!mapPlayback&&!activeWalk&&['direction','fork'].includes(s.phase))act(C.ai(s));
            const sprite=document.querySelector('#map .walking-cepter');
            if(sprite){for(const a of sprite.getAnimations())for(const k of a.effect.getKeyframes())for(const p of Object.keys(k))if(!['offset','easing','composite','computedOffset'].includes(p))walkSeen.props.add(p);
              walkSeen.lefts.add(sprite.style.left);const map=document.getElementById('map');
              if(map.classList.contains('walk-camera')){walkSeen.camera=true;walkSeen.transition=getComputedStyle(map).transitionTimingFunction;}}
            if(!walkSeen.done)requestAnimationFrame(look);};look();});
        await page.waitForFunction(()=>activeWalk,null,{timeout:10000});
        await page.waitForFunction(()=>!activeWalk,null,{timeout:15000});
        const walked=await page.evaluate(()=>{walkSeen.done=true;return {props:[...walkSeen.props].sort(),lefts:walkSeen.lefts.size,camera:walkSeen.camera,linear:walkSeen.transition.includes('linear'),after:document.getElementById('map').classList.contains('walk-camera')};});
        assert.deepEqual(walked,{props:['transform'],lefts:1,camera:true,linear:true,after:false},JSON.stringify(walked));
        console.log(label+': the walker moves by transform from where it starts, and the camera glides linearly with it');
      }
      assert.deepEqual(errors,[]);
      console.log(label+': the turn is named, then the draw enters; the last turn\'s window gives way; the draw stays on the screen');
      await page.close();
    }
  }finally{await browser.close();}
  console.log('PS2 simulation fixes OK');
})().catch(e=>{console.error(e);process.exit(1);});
