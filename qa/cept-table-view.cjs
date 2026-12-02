// The table as it is looked at: two fingers zoom the board in every layout, every hand has its row on the right,
// the open hand can be put away, and a card that is played flies to its land and becomes the creature there.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const open=async(width,height,motion='no-preference')=>{
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:motion});
      page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.clock.install();
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
      await page.locator('#config .match-start .primary').tap();
      await page.clock.runFor(9000);
      await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));
      await page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);storyBarks.length=0;document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark').forEach(n=>n.remove());});
      return page;
    };
    // Two fingers on the board, moved apart by a factor, around a point. Returns the zoom before and after and how
    // far the point of the board under the fingers has slipped on the screen.
    const pinch=(page,factor)=>page.evaluate(factor=>{
      const view=document.getElementById('mapViewport'),map=document.getElementById('map'),box=view.getBoundingClientRect();
      const zoomNow=()=>new DOMMatrixReadOnly(getComputedStyle(map).transform).a;
      const cx=box.left+box.width*.5,cy=box.top+box.height*.45,gap=40,tile=map.querySelector('.tile');
      const fire=(type,id,x,y)=>tile.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,isPrimary:id===11}));
      map.style.transition='none';
      const before=zoomNow(),mark=tile.getBoundingClientRect(),from=[mark.left-cx,mark.top-cy];
      fire('pointerdown',11,cx-gap,cy);fire('pointerdown',12,cx+gap,cy);
      fire('pointermove',11,cx-gap*factor,cy);fire('pointermove',12,cx+gap*factor,cy);
      const after=zoomNow(),moved=tile.getBoundingClientRect(),scale=after/before;
      // A point of the board keeps its place relative to the fingers, grown by the zoom.
      const slip=Math.hypot(moved.left-cx-from[0]*scale,moved.top-cy-from[1]*scale);
      fire('pointerup',11,cx-gap*factor,cy);fire('pointerup',12,cx+gap*factor,cy);
      return {before,after,slip,pinned:pinchZoom,turned:tableTurned()};
    },factor);
    for(const [width,height,wide,label] of [[390,844,false,'upright'],[844,390,true,'wide mode on a wide screen'],[390,844,true,'wide mode turned on an upright screen']]){
      const page=await open(width,height,'reduce');
      if(wide)await page.evaluate(()=>{document.documentElement.classList.add('cept-wide');window.dispatchEvent(new Event('resize'));render();});
      await page.evaluate(()=>{document.querySelector('#mapViews [data-zoom="1"]').click();});
      const out=await pinch(page,1.6);
      assert.equal(out.turned,wide&&height>width,label);
      assert.ok(out.after>out.before*1.3,label+' zooms in '+JSON.stringify(out));assert.ok(Math.abs(out.pinned-out.after)<.01,label);
      // A board that is clamped at an edge may slide a little; otherwise the point stays under the fingers.
      assert.ok(out.slip<Math.max(width,height)*.2,label+' keeps its place '+out.slip);
      const back=await pinch(page,.5);
      assert.ok(back.after<back.before*.8,label+' zooms out '+JSON.stringify(back));
      assert.deepEqual(page.errors,[]);
      console.log(label+': two fingers zoom in ×'+(out.after/out.before).toFixed(2)+' and out ×'+(back.after/back.before).toFixed(2));
      await page.close();
    }
    {
      const page=await open(390,844);
      // Every hand has a row on the right, the reader's own first. On a narrow screen the rows are folded.
      const rail=await page.evaluate(()=>{s.turn=0;s.phase='spell';pending=false;railFolded={};render();
        return {rows:[...document.querySelectorAll('#handRail .rail-row')].map(r=>[+r.dataset.seat,r.classList.contains('folded'),r.classList.contains('turn'),r.querySelector('.rail-head span').textContent]),
          strip:[...document.querySelectorAll('#handPeek .peek-card')].length,hand:s.players.map(p=>p.hand.length)};});
      assert.deepEqual(rail.rows.map(r=>r[0]),[0,1,2,3]);assert.ok(rail.rows.every(r=>r[1]));assert.deepEqual(rail.rows.map(r=>r[2]),[true,false,false,false]);
      assert.deepEqual(rail.rows.map(r=>r[3]),rail.hand.map(n=>n+'장'));assert.equal(rail.strip,rail.hand[0]);
      // A row unfolds on a tap of its name, and a card in it opens that cepter's panel, which has its own way out.
      await page.locator('#handRail .rail-row[data-seat="2"] .rail-head').tap();
      assert.equal(await page.locator('#handRail .rail-row[data-seat="2"] .rail-card').count(),rail.hand[2]);
      await page.locator('#handRail .rail-row[data-seat="2"] .rail-card').first().tap();
      assert.equal(await page.evaluate(()=>[document.getElementById('seatDialog').open,document.getElementById('seatDialog').dataset.seat].join()),'true,2');
      await page.locator('#seatDialog form button').tap();
      assert.equal(await page.evaluate(()=>document.getElementById('seatDialog').open),false);
      // On another cepter's turn that cepter's hand rises at the foot, in its colour and under its name, as on the original;
      // its row leads the rail on the right, folded, since the hand is open below, and the reader's own row follows.
      const other=await page.evaluate(()=>{railFolded={};s.turn=1;s.phase='spell';render();
        return {strip:[...document.querySelectorAll('#handPeek .peek-card')].length,watching:handPeek.classList.contains('watching'),owner:document.querySelector('.peek-owner')?.textContent||'',
          row:[...document.querySelectorAll('#handRail .rail-row')].map(r=>[+r.dataset.seat,r.classList.contains('folded'),r.classList.contains('turn')]),mineLabel:document.querySelector('#handRail .rail-row.mine b')?.textContent+'@'+document.querySelector('#handRail .rail-row.mine')?.dataset.seat};});
      assert.equal(other.mineLabel,'내 손패@0');assert.equal(other.strip,rail.hand[1]);assert.equal(other.watching,true);assert.match(other.owner,/의 손패$/);
      assert.deepEqual(other.row,[[1,true,true],[0,true,false],[2,true,false],[3,true,false]]);
      // That cepter's draw spins in from the lower left and then drops into the end of the hand at the foot, whose place waits empty.
      const drawn=await page.evaluate(()=>{
        // The plate naming the turn has faded by now; until then the draw waits, its place in the hand empty.
        turnCueUntil=0;const p=s.players[1];p.hand.push(p.book.pop());s.drawEvent={seat:1,count:1,hand:p.hand.length,sequence:(s.drawEvent?.sequence||0)+1};render();
        const show=document.querySelector('.draw-show');
        return {show:show?.className,fromY:parseFloat(show.style.getPropertyValue('--from-y')),fromX:parseFloat(show.style.getPropertyValue('--from-x')),
          held:[...document.querySelectorAll('#handPeek .peek-card')].map(n=>n.classList.contains('arriving')),rail:document.querySelectorAll('#handRail .arriving').length};});
      assert.equal(drawn.show,'draw-show other');assert.ok(drawn.fromX<0&&drawn.fromY>0,JSON.stringify(drawn));
      assert.deepEqual(drawn.held,[...Array(rail.hand[1]).fill(false),true]);assert.equal(drawn.rail,0);
      const place=await page.evaluate(()=>{for(const x of [...handPeek.getAnimations({subtree:true}),...document.querySelector('.draw-show').getAnimations({subtree:true})])x.finish();const b=document.querySelector('#handPeek .arriving img').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.width];});
      await page.touchscreen.tap(120,600);
      for(let i=0;i<60&&!await page.evaluate(()=>!!document.querySelector('.draw-show.leaving'));i++)await new Promise(r=>setTimeout(r,50));
      // The flight falls into the hand rather than rising: past its middle the card is lower than where it started.
      const path=await page.evaluate(()=>{const card=document.querySelector('.draw-card'),a=card.getAnimations()[0],start=card.getBoundingClientRect().top;a.pause();a.currentTime=420;const mid=card.getBoundingClientRect().top;a.play();return [start,mid];});
      assert.ok(path[1]>path[0],'the card falls into the hand '+JSON.stringify(path));
      const end=await page.evaluate(()=>{const card=document.querySelector('.draw-card');card.getAnimations().forEach(a=>a.finish());const b=card.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.width];});
      assert.ok(Math.abs(end[0]-place[0])<3&&Math.abs(end[1]-place[1])<3&&Math.abs(end[2]-place[2])<3,JSON.stringify([end,place]));
      await page.clock.runFor(900);
      assert.deepEqual(await page.evaluate(()=>[!!document.querySelector('.draw-show'),document.querySelectorAll('.arriving').length,document.querySelectorAll('#handPeek .landed').length]),[false,0,1]);
      // The open hand closes by its own button, and by a tap on the board outside it.
      await page.evaluate(()=>{s.turn=0;s.phase='spell';render();handPanel.open=true;render();});
      assert.ok(await page.locator('#handClose').isVisible());
      await page.locator('#handClose').tap();
      assert.equal(await page.evaluate(()=>handPanel.open),false);
      await page.evaluate(()=>{handPanel.open=true;render();});
      await page.locator('#hand .card').first().tap();
      assert.equal(await page.evaluate(()=>handPanel.open),true);
      // A point of the board that is no land: the bar above may be a few pixels taller or shorter.
      const bare=await page.evaluate(()=>{for(let y=150;y<420;y+=10)for(let x=20;x<380;x+=10){const n=document.elementFromPoint(x,y);if(n&&n.id==='map')return [x,y];}return null;});
      assert.ok(bare,'a point of the board outside every land');
      await page.touchscreen.tap(...bare);
      assert.equal(await page.evaluate(()=>handPanel.open),false);
      assert.deepEqual(page.errors,[]);
      console.log('hands: a row for every cepter, the foot of the screen shows the hand whose turn it is, and a drawn card spins in from the lower left and falls into the end of that hand; the open hand closes by its button and by a tap outside');
      await page.close();
    }
    for(const calm of [false,true]){
      const page=await open(390,844,calm?'reduce':'no-preference');
      // A creature card is played on an empty land.
      const play=await page.evaluate(()=>{
        const p=s.players[0],land=s.tiles.findIndex(t=>typeof t.type==='number'&&!t.unit);
        s.turn=0;p.pos=land;p.cash=5000;s.phase='land';s.die=3;pending=false;inspect=-1;render();
        const action=C.choices(s).find(a=>a[0]==='summon'),id=p.hand[action[1]];
        const slot=[...document.querySelectorAll('#handPeek .peek-card')].find(n=>n.dataset.place.startsWith(id+':')).getBoundingClientRect();
        act(action);
        const flight=document.querySelector('.card-flight'),box=flight?.getBoundingClientRect();
        return {land,id,flight:!!flight,from:box&&[Math.round(box.left-slot.left),Math.round(box.top-slot.top)],flown:!!document.querySelector('.map-fx-card.flown'),
          kept:handFlown.size,rising:document.querySelector('.map-fx-figure')?.style.animationDelay||'',standing:!!document.getElementById('map').children[land].querySelector('.summoned'),effect:!!mapPlayback};
      });
      assert.ok(play.effect);assert.equal(play.standing,false);
      if(calm)assert.deepEqual([play.flight,play.flown],[false,false]);
      else{
        // The card leaves from its own place in the hand, and the card of the effect waits for it at the land.
        assert.ok(play.flight);assert.ok(Math.abs(play.from[0])<3&&Math.abs(play.from[1])<3,String(play.from));assert.ok(play.flown);assert.equal(play.kept,1);
        // The creature rises out of the card only after the card has landed.
        assert.match(play.rising,/^\d+ms$/);assert.ok(parseInt(play.rising)>=360);
        const arrive=await page.evaluate(land=>{
          const flight=document.querySelector('.card-flight'),landing=document.querySelector('.map-fx-card');
          document.getElementById('map').style.transition='none';
          flight.getAnimations().forEach(a=>{a.currentTime=a.effect.getComputedTiming().duration-1;});
          landing.style.animation='none';
          const a=flight.getBoundingClientRect(),b=landing.getBoundingClientRect();
          return [a.left+a.width/2-(b.left+b.width/2),a.bottom-b.bottom,a.width/b.width];
        },play.land);
        assert.ok(Math.abs(arrive[0])<4&&Math.abs(arrive[1])<4,'the flight ends on the card at the land '+arrive);assert.ok(Math.abs(arrive[2]-1)<.08,String(arrive));
      }
      // When the effect is over the creature stands on the land in a ring of light, once, and the hand does not show the card leaving again.
      // The ring is counted as it is put down, since a redraw may carry it on in a new element.
      await page.evaluate(()=>{window.ringsSeen=0;new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)if(n.nodeType===1&&(n.matches('.summon-glow')||n.querySelector?.('.summon-glow')))ringsSeen++;}).observe(document.getElementById('map'),{subtree:true,childList:true});});
      await page.clock.runFor(3000);
      const after=await page.evaluate(land=>{const tile=document.getElementById('map').children[land];
        return {standing:!!tile.querySelector('.summoned'),glow:ringsSeen>0||!!tile.querySelector('.summon-glow'),
          flights:document.querySelectorAll('.card-flight').length,ghosts:document.querySelectorAll('.hand-ghost').length,owner:s.tiles[land].owner,unit:s.tiles[land].unit?.id};},play.land);
      assert.equal(after.unit,play.id);assert.equal(after.owner,0);assert.ok(after.standing&&after.glow,JSON.stringify([after,page.errors]));assert.equal(after.ghosts,0);
      assert.equal(await page.evaluate(land=>{render();return document.getElementById('map').children[land].querySelectorAll('.summon-glow').length;},play.land),0);
      assert.deepEqual(page.errors,[]);
      console.log((calm?'reduced motion':'full motion')+': a played card '+(calm?'becomes':'flies to its land and becomes')+' the creature there, which stands in a ring of light');
      await page.close();
    }
    console.log('Table view OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
