// A battle and the board as seen from a sofa: the word that ends a fight reads clearly, the cards of Culdcept II are not
// blown up past what their pictures hold, plates stay in sight, nothing written covers a creature or a cepter, a summoned
// creature keeps the size it first shows, and a walk goes at a brisk pace by default.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [edition,width,height] of [['ps2',1100,619],['begins',1100,619],['ps2',390,844]]){
      const page=await browser.newPage({viewport:{width,height}});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+'?edition='+edition);
      await page.locator('#config .match-start .primary').waitFor();
      await page.evaluate(()=>{
        let a=7;Math.random=()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296;};
        document.body.classList.add('cept-table');$('lobby').hidden=true;$('game').hidden=false;CepterCloudRoom.computerTurn=()=>{};
        let rev=1,G=C.start(4,2,+$('target').value,$('mapChoice').value,chosenBook(),chosenAiBook(),selectedAiLevel(),'auto',30);
        window.put=g=>applyRoom({id:'a'.repeat(32),seat:-1,table:true,started:true,revision:rev++,choices:C.choices(g),recoverable:[],names:[],needed:4,joined:4,serverNow:Date.now(),game:structuredClone(g)});
        window.quiet=async()=>{for(let i=0;i<150&&(mapPlayback||activeWalk||document.querySelector('.draw-show,.turn-cue,.lap-bonus,.chain-info'));i++)await new Promise(r=>setTimeout(r,60));};
        window.summon=null;window.fight=null;
        for(let k=0;k<6000&&!(summon&&fight);k++){
          const pick=C.choices(G).find(x=>x[0]==='summon');
          if(!summon&&pick&&G.round>=3){const before=structuredClone(G);C.play(G,pick);if(G.mapEffect?.type==='summon')window.summon=[before,structuredClone(G)];continue;}
          const go=C.ai(G)||C.choices(G)[0];if(!C.play(G,go))C.play(G,C.choices(G)[0]);
          if(G.phase==='result'&&G.battle?.strikes?.length)window.fight=structuredClone(G);
        }
        if(!summon||!fight)throw Error('no summon or battle found');
      });

      // The creature steps out of its card at the size and on the spot it then stands at.
      const rise=await page.evaluate(async()=>{
        const [before,after]=summon;seenMapEffect=before.mapEffect?.sequence||0;seenMove=before.lastMove?.sequence||0;put(before);await quiet();
        const at=after.mapEffect.tile,seen=[];put(after);
        for(const end=performance.now()+2400;performance.now()<end;){
          await new Promise(requestAnimationFrame);
          const model=document.querySelector('.map-fx-figure');if(!model||+getComputedStyle(model).opacity<.1)continue;
          const r=model.getBoundingClientRect(),z=new DOMMatrixReadOnly(getComputedStyle($('map')).transform).a;seen.push(r.height/z);
        }
        const unit=document.querySelectorAll('#map .tile')[at].querySelector('.summoned');
        return {seen:[Math.min(...seen),Math.max(...seen)],count:seen.length,stands:unit.offsetHeight};
      });
      assert.ok(rise.count>3&&rise.seen[1]-rise.seen[0]<1.5&&Math.abs(rise.seen[0]-rise.stands)<1.5,'one size from first to last: '+JSON.stringify(rise));

      // Damage and healing are written beside the figures.
      for(const type of ['bolt','heal']){
        const cover=await page.evaluate(async type=>{
          await quiet();const g=structuredClone(summon[1]);g.lastMove=null;const own=g.tiles.flatMap((t,i)=>t.unit?[i]:[]);own.forEach((i,k)=>{g.tiles[i].level=1+k%5;});
          g.mapEffect={type,sequence:9000+(type==='heal'),tile:own[0],source:own[0],label:type==='heal'?'+20 HP':'−20 HP',title:'시험',...type==='bolt'&&{hits:own.slice(0,2).map((at,k)=>({at,damage:20,defeated:k===1}))}};
          put(g);await new Promise(r=>setTimeout(r,700));
          const figures=[...document.querySelectorAll('#map .summoned,#map .pawn .standing-model')].map(n=>n.getBoundingClientRect()),view=$('mapViewport').getBoundingClientRect(),out=[];
          for(const n of document.querySelectorAll('.map-fx-badge,.map-damage')){
            const r=n.getBoundingClientRect(),area=r.width*r.height;
            const most=Math.max(...figures.map(f=>Math.max(0,Math.min(r.right,f.right)-Math.max(r.left,f.left))*Math.max(0,Math.min(r.bottom,f.bottom)-Math.max(r.top,f.top))))/area;
            out.push([n.textContent,+most.toFixed(2),r.left>=view.left-1&&r.right<=view.right+1&&r.top>=$('matchHud').getBoundingClientRect().bottom-1&&r.bottom<=view.bottom+1]);
          }
          return out;
        },type);
        assert.equal(cover.length,type==='bolt'?3:1);
        // A picture's box has empty corners, so a corner may be touched; the middle may not.
        for(const [text,share,inside] of cover)assert.ok(share<.3&&inside,edition+' '+width+' '+type+' '+text+' covers '+share+' inside '+inside);
      }

      // Six steps at the pace a new player gets.
      const walk=await page.evaluate(async()=>{
        await quiet();const g=structuredClone(summon[1]);g.mapEffect=null;g.players[0].pos=6;g.lastMove={sequence:99999,seat:0,path:[0,1,2,3,4,5,6]};put(g);
        for(let i=0;i<300&&!activeWalk;i++)await new Promise(r=>setTimeout(r,5));const from=performance.now();while(activeWalk)await new Promise(r=>setTimeout(r,5));
        return {ms:performance.now()-from,pace:gamePace};
      });
      assert.equal(walk.pace,'normal');assert.ok(walk.ms>900&&walk.ms<2300,'six steps in '+Math.round(walk.ms)+' ms');

      // The fight and the word that ends it.
      const end=await page.evaluate(async()=>{
        await quiet();battlePace=.3;let halted=0;const pause=Animation.prototype.pause;Animation.prototype.pause=function(){halted++;return pause.call(this);};
        put(fight);for(let i=0;i<600&&!document.querySelector('.duel-result');i++)await new Promise(r=>setTimeout(r,20));
        const word=document.querySelector('.duel-result b'),style=getComputedStyle(word),stage=document.querySelector('.battle-stage').getBoundingClientRect();
        const box=n=>n.getBoundingClientRect(),cards=[...document.querySelectorAll('.duel-side .duel-card')].map(n=>n.offsetWidth);
        const hp=document.querySelector('.duel-verdict.won .actual-hp');
        return {halted,font:style.fontFamily,order:style.paintOrder,card:Math.max(...cards)/stage.width,plates:[...document.querySelectorAll('.duel-plate')].every(n=>box(n).bottom<=stage.bottom+1&&box(n).top>=stage.top-1),
          hp:hp?getComputedStyle(hp).color:null,verdict:hp?getComputedStyle(hp.parentElement).color:null,notice:getComputedStyle($('notice')).visibility,wide:stage.width>620};
      });
      assert.equal(end.halted,0,'nothing on the stage is held still');
      assert.ok(!/georgia|times|(^|[^-])serif/i.test(end.font.replace(/sans-serif/g,'')),end.font);
      assert.match(end.order,/^stroke/);assert.equal(end.hp,end.verdict);assert.equal(end.plates,true);assert.equal(end.notice,'hidden');
      if(edition==='ps2'&&end.wide)assert.ok(end.card<=.23,'card takes '+end.card.toFixed(2)+' of the stage');
      // Once the end has been shown the stage rests: nothing on it moves for ever, both canvases are put away, and the
      // board waits underneath, laid out but out of sight.
      const rest=await page.evaluate(async()=>{
        await new Promise(r=>setTimeout(r,3600));const stage=document.querySelector('.battle-stage');
        return {steady:stage.classList.contains('steady'),canvases:[...stage.querySelectorAll('.battle-fx')].map(c=>c.style.visibility),
          moving:stage.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>a.animationName||a.effect.target.className),
          board:[getComputedStyle($('map')).contentVisibility,+getComputedStyle($('map')).opacity<.01]};
      });
      assert.deepEqual(rest,{steady:true,canvases:['hidden','hidden'],moving:[],board:['visible',true]});
      assert.deepEqual(errors,[]);
      console.log(edition+' '+width+'x'+height+': figure '+Math.round(rise.stands)+' px kept, labels clear, 6 steps '+Math.round(walk.ms)+' ms, card '+Math.round(end.card*100)+'% of the stage, end word clear');
      await page.close();
    }
    console.log('Battle and board comfort OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
