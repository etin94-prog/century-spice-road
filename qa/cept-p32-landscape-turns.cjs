// P32 follow-up from an outside play test, on phones held sideways from the start (568x320, 667x375, 844x390):
// - with 5 or 7 cards every card of the player's own hand is fully on top of the other cepters' hand rail;
// - in the land phase on an empty land both commands, "summon" and "end turn", are whole and tappable without scrolling;
// - at the start, with all four cepters on the castle, the "same tile" chip leaves the roll button clear;
// - a tapped card's bubble keeps its name below the match bar and its button whole (PS2, Begins, Revolt);
// - Saga: when the player must discard over the limit during an AI's turn, the player's own hand rises,
//   and the card tapped there is the one discarded (not the AI's card at the same place).
// node qa/cept-p32-landscape-turns.cjs [shots-folder]
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const shots=process.argv[2];if(shots)fs.mkdirSync(shots,{recursive:true});
const page_url=edition=>pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+'?edition='+edition;
const problems=[];
const fail=(label,text)=>{problems.push(label+': '+text);console.log(label,'FAIL',text);};

async function open(browser,w,h,edition,motion='reduce'){
  const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<1000,hasTouch:true,reducedMotion:motion});
  page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));await page.route('https://**',r=>r.abort());
  await page.goto(page_url(edition));
  await page.selectOption('#count','4');await page.selectOption('#humans','1').catch(()=>{});
  return page;
}
// How many of 25 points spread over the node are on top (the node itself or inside it).
const grid=(page,selector)=>page.evaluate(selector=>[...document.querySelectorAll(selector)].filter(n=>n.getBoundingClientRect().width>0).map(n=>{
  const r=n.getBoundingClientRect();let k=0;
  for(const fx of [.1,.3,.5,.7,.9])for(const fy of [.1,.3,.5,.7,.9]){const t=document.elementFromPoint(r.left+r.width*fx,Math.min(r.top+r.height*fy,innerHeight-1));if(t&&(t===n||n.contains(t)))k++;}
  return {k,text:n.textContent.trim().replace(/\s+/g,' ').slice(0,14),bottom:r.bottom};
}),selector);
const prep=(page,n,phase)=>page.evaluate(([n,phase])=>{
  cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;clearReading();
  document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark').forEach(x=>x.remove());
  const pick=k=>C.cards.flatMap((c,i)=>c&&!c.unlisted&&!c.catalogOnly&&c.kind===k?[i]:[]);
  const pool=[...pick('creature').slice(0,3),...pick('item').slice(0,2),...pick('spell').slice(0,2)];
  const p=s.players[0];p.hand=pool.slice(0,n);p.cash=900;s.turn=0;s.phase=phase;handPanel.open=false;focusCard=-1;turnSeen={game:matchKey(),key:s.round+':0'};
  if(phase==='land'){s.die=3;p.pos=s.tiles.findIndex((t,i)=>i>0&&t.owner<0&&!t.unit&&t.type>=1&&t.type<=4);}
  render();clearTimeout(timer);
},[n,phase]);

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [w,h] of [[568,320],[667,375],[844,390]]){
      const label=w+'x'+h;
      // Start: all four on the castle, the chip naming them must not cover the roll button.
      {
        const page=await open(browser,w,h,'ps2','no-preference');
        await page.locator('#config .match-start .primary').tap();
        for(let i=0;i<20;i++){await page.waitForTimeout(500);if(await page.evaluate(()=>s.phase==='spell'&&!document.querySelector('.match-intro')))break;}
        await page.waitForTimeout(800);
        const chip=await page.evaluate(()=>{const c=document.querySelector('#mapViewport>.shared-picker'),r=document.getElementById('mapRoll');
          if(!c||c.hidden||!r.offsetWidth)return {shown:!!c&&!c.hidden};const a=c.getBoundingClientRect(),b=r.getBoundingClientRect();
          return {shown:true,overlap:Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1};});
        const roll=(await grid(page,'#mapRoll'))[0];
        if(!chip.shown)fail(label,'same-tile chip not shown at the start');
        if(chip.overlap)fail(label,'same-tile chip overlaps the roll button');
        if(!roll||roll.k<21)fail(label,'roll button covered '+(roll?roll.k:0)+'/25');
        if(shots)await page.screenshot({path:path.join(shots,label+'-start.png')});
        if(page.errors.length)fail(label,'page errors '+page.errors.join(' | '));
        console.log(label,'start · chip clear of roll',!chip.overlap,'· roll',roll?.k+'/25');
        await page.close();
      }
      for(const edition of ['ps2','begins','revolt']){
      const label=edition+' '+w+'x'+h;
      const page=await open(browser,w,h,edition);
      await page.locator('#config .match-start .primary').tap();await page.waitForTimeout(800);
      for(const n of [5,7]){
        await prep(page,n,'roll');await page.waitForTimeout(300);
        const cards=await grid(page,'#handPeek .peek-card');
        if(cards.length!==n)fail(label,'hand '+n+' shows '+cards.length);
        cards.forEach((c,i)=>{if(c.k<25)fail(label,'hand '+n+' card '+i+' covered '+c.k+'/25');});
        if(shots)await page.screenshot({path:path.join(shots,label+'-hand'+n+'.png')});
        console.log(label,'hand',n,cards.map(c=>c.k).join(','));
      }
      await prep(page,5,'land');await page.waitForTimeout(400);
      const toggle=page.locator('#matchActionsToggle[aria-expanded=false]');if(await toggle.isVisible().catch(()=>false)){await toggle.tap();await page.waitForTimeout(300);}
      const menu=await grid(page,'aside.match-actions #buttons button');
      const scroll=await page.evaluate(()=>{const m=document.querySelector('aside.match-actions');return m.scrollHeight-m.clientHeight;});
      if(menu.length<2)fail(label,'land menu shows '+menu.length+' commands');
      menu.forEach(b=>{if(b.k<25)fail(label,'land command "'+b.text+'" covered '+b.k+'/25');});
      if(scroll>2)fail(label,'land menu needs scrolling '+scroll+'px');
      if(!menu.some(b=>/행동 마치기/.test(b.text)))fail(label,'no end-turn command in the land menu');
      if(shots)await page.screenshot({path:path.join(shots,label+'-land.png')});
      console.log(label,'land',menu.map(b=>b.text+' '+b.k).join(' · '),'· scroll',scroll);
      // A tapped card in the open hand panel: its bubble starts under the match bar and its button is whole.
      await prep(page,7,'spell');
      await page.evaluate(()=>{handPanel.open=true;render();});await page.waitForTimeout(300);
      await page.locator('#hand .card').first().click({force:true});await page.waitForTimeout(1200);
      const bubble=await page.evaluate(()=>{const d=document.getElementById('detail'),n=d.querySelector('strong');
        if(!n||!d.offsetHeight)return null;return {top:Math.round(n.getBoundingClientRect().top),bar:Math.round(matchHud.getBoundingClientRect().bottom),name:n.textContent};});
      const name=(await grid(page,'#detail.card-popup>strong'))[0],button=(await grid(page,'#detail .hand-actions button'))[0];
      if(!bubble)fail(label,'no card bubble after tapping a hand card');
      else{
        if(bubble.top<bubble.bar-1)fail(label,'card name starts '+(bubble.bar-bubble.top)+'px under the match bar');
        if(!name||name.k<20)fail(label,'card name covered '+(name?name.k:0)+'/25');
        if(!button||button.k<25)fail(label,'card button covered '+(button?button.k:0)+'/25');
      }
      if(shots)await page.screenshot({path:path.join(shots,label+'-card.png')});
      console.log(label,'card bubble · name',name?.k+'/25','· button',button?.k+'/25');
      if(page.errors.length)fail(label,'page errors '+page.errors.join(' | '));
      await page.close();
      }
    }
    // Saga: a discard over the limit during an AI's turn.
    for(const [w,h] of [[1280,800],[568,320]]){
      const label='saga discard '+w+'x'+h;
      const page=await open(browser,w,h,'saga');
      await page.locator('#config .match-start .primary').tap();await page.waitForTimeout(800);
      const before=await page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;clearReading();
        document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark').forEach(x=>x.remove());
        const p=s.players[0];p.hand=C.cards.flatMap((c,i)=>c&&!c.unlisted&&!c.catalogOnly?[i]:[]).slice(0,7);
        s.turn=1;s.phase='discard';s.discardSeat=0;s.discardReturn='spell';delete s.drawEvent;turnSeen={game:matchKey(),key:s.round+':1'};render();clearTimeout(timer);
        return {hand:p.hand.slice(),ai:s.players[1].hand.slice()};});
      await page.waitForTimeout(400);
      const view=await page.evaluate(()=>({owner:document.querySelector('#handPeek .peek-owner')?.textContent||null,cards:document.querySelectorAll('#handPeek .peek-card').length,discarding:document.getElementById('handPeek').classList.contains('discarding')}));
      await page.locator('#handPeek .peek-card').last().tap({force:true});await page.waitForTimeout(250);
      const confirm=page.locator('[data-discard=confirm]'),shown=await confirm.isVisible().catch(()=>false);
      if(shown)await confirm.tap({force:true});await page.waitForTimeout(400);
      const after=await page.evaluate(()=>({hand:s.players[0].hand.slice(),ai:s.players[1].hand.slice(),phase:s.phase}));
      if(view.owner)fail(label,'the foot of the screen shows '+view.owner);
      if(view.cards!==7||!view.discarding)fail(label,'own hand not up for the discard ('+view.cards+' cards)');
      if(!shown)fail(label,'no discard confirm after tapping the last card');
      if(JSON.stringify(after.hand)!==JSON.stringify(before.hand.slice(0,6)))fail(label,'wrong card discarded');
      if(JSON.stringify(after.ai)!==JSON.stringify(before.ai))fail(label,'the AI hand changed');
      if(after.phase!=='spell')fail(label,'phase after the discard '+after.phase);
      if(shots)await page.screenshot({path:path.join(shots,'saga-discard-'+w+'.png')});
      if(page.errors.length)fail(label,'page errors '+page.errors.join(' | '));
      console.log(label,'own hand',view.cards,'· discarded last card',after.hand.length===6,'· back to',after.phase);
      await page.close();
    }
  }finally{await browser.close();}
  console.log(problems.length?'Landscape turns: '+problems.length+' problems':'Landscape turns OK');
  if(problems.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1);});
