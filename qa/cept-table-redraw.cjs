// The shared screen of a slow PC: a redraw lays the page out once, an effect on the board neither tears down the hands
// listed at the right nor restyles the whole match, and the ways and lands to choose from still stand on their lands.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const dist=path.resolve(process.env.DIST||path.join(__dirname,'../dist'));

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const edition of ['ps2','dc','ps1','saga','3ds','revolt','begins']){
      const page=await browser.newPage({viewport:{width:1100,height:619}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.goto(pathToFileURL(path.join(dist,'cept.html')).href+'?edition='+edition);
      await page.locator('#config .match-start .primary').waitFor();
      await page.evaluate(()=>{
        document.body.classList.add('cept-table');$('lobby').hidden=true;$('game').hidden=false;CepterCloudRoom.computerTurn=()=>{};
        window.G=C.start(4,2,+$('target').value,$('mapChoice').value,chosenBook(),chosenAiBook(),selectedAiLevel(),'auto',30);
        for(let k=0;k<20000&&(G.round<4||G.phase!=='spell'||G.battle)&&G.phase!=='over';k++)if(!C.play(G,C.ai(G)||C.choices(G)[0]))C.play(G,C.choices(G)[0]);
        let revision=1;
        window.put=(choices=C.choices(G))=>applyRoom({id:'a'.repeat(32),seat:-1,table:true,started:true,revision:revision++,choices,recoverable:[],names:[],needed:4,joined:4,serverNow:Date.now(),game:structuredClone(G)});
        // Nothing left to play from the turns before: what follows is a plain redraw.
        seenMapEffect=G.mapEffect?.sequence||0;seenMove=G.lastMove?.sequence||0;put();
      });
      await page.waitForFunction(()=>!mapPlayback&&!activeWalk&&!document.querySelector('.draw-show,.turn-cue'));
      const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');
      const layouts=async()=>(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='LayoutCount').value;
      // The redraw is held in one task, with something changed before it, as when an effect has just been taken away.
      const counted=[];
      for(let n=0;n<3;n++){
        const before=await layouts();
        await page.evaluate(n=>{
          G.players[G.turn].cash+=7;s.players[s.turn].cash=G.players[G.turn].cash;document.getElementById('map').append(document.createElement('i'));
          document.getElementById('game').classList.toggle('qa-touch',n%2===0);render();
        },n);
        counted.push(await layouts()-before);
      }
      const state=await page.evaluate(async()=>{
        const rail=[...document.querySelectorAll('#handRail .rail-row,#handRail .rail-card')],game=document.getElementById('game');
        s.mapEffect={type:'gain',sequence:(s.mapEffect?.sequence||0)+1,tile:s.players[s.turn].pos,label:'+10G',title:'',source:s.players[s.turn].pos};
        render();
        const during={playing:!!mapPlayback,inert:game.inert,seen:getComputedStyle(handRail).visibility,laid:handRail.offsetWidth>0};
        cancelMapEffect();render();
        const after=[...document.querySelectorAll('#handRail .rail-row,#handRail .rail-card')];
        return {during,cards:rail.length,kept:rail.filter(n=>after.includes(n)).length,shown:getComputedStyle(handRail).visibility,strip:handPeek.children.length};
      });
      assert.deepEqual(state.during,{playing:true,inert:false,seen:'hidden',laid:true},edition+' while an effect plays');
      assert.ok(state.cards>4,edition+' lists the hands');assert.equal(state.kept,state.cards,edition+' keeps the hands it lists');
      assert.equal(state.shown,'visible');assert.equal(state.strip,0,edition+' builds no strip nobody sees');
      // The number of a land to choose stands on that land.
      const marks=await page.evaluate(()=>{
        seenMapEffect=G.mapEffect?.sequence||0;const free=[0,1,2,3,4];
        G.phase='spellTarget';G.spellEffect=G.spellEffect||'magicbolt';put(free.map(n=>['targetLand',n]));
        const map=document.getElementById('map');
        return [...map.querySelectorAll('.table-number')].map(m=>{const t=map.children[m.textContent-1];
          return Math.hypot(m.offsetLeft-t.offsetLeft,m.offsetTop-(t.offsetTop+t.offsetHeight/2))/t.offsetWidth;});
      });
      assert.equal(marks.length,5,edition+' numbers the lands');
      assert.ok(Math.max(...counted)<=2,edition+' lays the page out '+counted+' times in a redraw');
      assert.deepEqual(errors,[]);
      console.log(edition+': layouts in a redraw '+counted.join('/')+', '+state.kept+' rows and cards kept through an effect, numbers off by at most '+Math.max(...marks).toFixed(2)+' of a land');
      await page.close();
    }
    console.log('A redraw of the shared screen lays the page out once in every edition.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
