// What stays apart on a phone screen: a story line and the roll button or land menu, one plate per land chain on
// a crowded stretch, and the HP forecast and the item choice in a battle on a short landscape screen.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

const apart=(a,b)=>!a||!b||a.right<=b.left+2||b.right<=a.left+2||a.bottom<=b.top+2||b.bottom<=a.top+2;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [width,height] of [[390,844],[844,390],[740,360]]){
      const label=width+'x'+height;
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
      await page.locator('#config .match-start .primary').tap();await page.waitForTimeout(600);
      const settle=()=>page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;clearReading();
        document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.chain-info').forEach(n=>n.remove());storyBarks.length=0;nextStoryBark();});
      const boxes=()=>page.evaluate(()=>{
        const box=node=>{if(!node)return null;const cs=getComputedStyle(node);if(node.hidden||node.closest('[hidden]')||cs.visibility==='hidden'||cs.display==='none')return null;
          const r=node.getBoundingClientRect();return r.width>2&&r.height>2?{left:r.left,top:r.top,right:r.right,bottom:r.bottom}:null;};
        return {bark:box(document.querySelector('.story-bark')),roll:box(document.getElementById('mapRoll')),toggle:box(document.getElementById('matchActionsToggle')),
          menu:document.querySelector('aside.action-menu #matchActionsToggle[aria-expanded=true]')?box(document.querySelector('aside.match-actions')):null,
          rail:box(document.getElementById('handRail')),peek:box(document.getElementById('handPeek'))};});
      const line='순례의 첫 땅. 성과 남쪽 요새 하나를 잇는 짧은 길이다.';
      // A story line while the route is picked, and on arrival with the land menu open.
      for(const phase of ['direction','land']){
        await settle();
        await page.evaluate(([phase,line])=>{const p=s.players[0],hound=C.cards.findIndex(c=>c&&!c.unlisted&&c.kind==='creature'&&c.cost<=50);
          p.pos=phase==='land'?s.tiles.findIndex((t,i)=>i>3&&typeof t.type==='number'&&t.owner<0&&!t.unit):0;p.hand=[hound,hound];p.cash=500;
          s.turn=0;s.phase=phase;s.die=2;talkGame=s;handPanel.open=false;focusCard=-1;render();clearTimeout(timer);queueStoryBark(null,line);},[phase,line]);
        await page.waitForTimeout(500);
        const b=await boxes();
        if(b.bark){
          for(const k of ['roll','toggle','menu','rail'])assert.ok(apart(b.bark,b[k]),label+' '+phase+': the story line keeps clear of '+k+' '+JSON.stringify([b.bark,b[k]]));
          assert.ok(!b.peek||b.bark.bottom<=b.peek.top+2,label+' '+phase+': the story line stays above the hand');
        }else assert.ok(phase==='land','the story line shows while the route is picked');
      }
      // A crowded stretch: two chains of two lands each, each named once.
      await settle();
      const plates=await page.evaluate(()=>{const lands=s.tiles.map((t,i)=>typeof t.type==='number'?i:-1).filter(i=>i>=0);
        const same=lands.filter(i=>s.tiles[i].type===s.tiles[lands[2]].type&&s.tiles[i].area===s.tiles[lands[2]].area).slice(0,4);
        const units=C.cards.map((c,i)=>c&&!c.unlisted&&c.kind==='creature'?i:-1).filter(i=>i>=0);
        same.forEach((at,k)=>Object.assign(s.tiles[at],{owner:k<2?0:1,level:1,unit:{id:units[k],hp:C.cards[units[k]].hp}}));
        s.players[0].pos=same[0];s.phase='spell';render();clearTimeout(timer);
        return {lands:same.length,plates:document.querySelectorAll('#map .tile .chain-mark').length,onCepter:!!document.querySelectorAll('#map .tile')[same[0]].querySelector('.chain-mark')};});
      if(plates.lands===4)assert.deepEqual([plates.plates,plates.onCepter],[2,false],label+' one plate per chain, not on the cepter '+JSON.stringify(plates));
      // A battle: the HP forecast stays in view above the item choice.
      await settle();
      await page.evaluate(()=>{const find=pred=>C.cards.findIndex(c=>c&&!c.unlisted&&pred(c));
        const unit=find(c=>c.kind==='creature'&&c.cost<=60),def=find(c=>c.kind==='creature'&&c.hp>=40),items=C.cards.map((c,i)=>c&&!c.unlisted&&c.kind==='item'?i:-1).filter(i=>i>=0);
        const at=s.tiles.findIndex((t,i)=>i>2&&typeof t.type==='number'&&!t.unit);Object.assign(s.tiles[at],{owner:1,level:1,unit:{id:def,hp:C.cards[def].hp}});
        const p=s.players[0];p.pos=at;p.hand=[unit,items[0],items[3],items[6]];p.cash=900;s.turn=0;s.phase='land';s.die=2;render();clearTimeout(timer);act(['invade',0]);});
      for(let i=0;i<40&&!await page.evaluate(()=>s.phase==='attack'&&!!document.querySelector('.duel-forecast')&&!!document.querySelector('#buttons [data-action=bare]'));i++)await page.waitForTimeout(150);
      await page.waitForTimeout(800);
      const duel=await page.evaluate(()=>{const rows=[...document.querySelectorAll('.duel-forecast .forecast-row')].filter(n=>getComputedStyle(n).display!=='none');
        const hp=rows.find(n=>/HP/.test(n.querySelector('span')?.textContent||''))?.getBoundingClientRect(),menu=document.querySelector('aside.match-actions').getBoundingClientRect();
        const labels=[...document.querySelectorAll('#buttons .command>button>span')].map(n=>n.scrollWidth<=n.clientWidth+1);
        return {hp:hp&&{top:hp.top,bottom:hp.bottom},menuTop:menu.top,labels};});
      assert.ok(duel.hp&&duel.hp.bottom<=duel.menuTop+2,label+' the HP forecast is above the item choice '+JSON.stringify(duel));
      assert.ok(duel.labels.every(Boolean),label+' the battle choices show their whole words');
      assert.deepEqual(errors,[]);
      console.log(label+': story lines, chain plates and the battle forecast keep apart');
      await page.close();
    }
  }finally{await browser.close();}
  console.log('Overlaps OK');
})().catch(e=>{console.error(e);process.exit(1);});
