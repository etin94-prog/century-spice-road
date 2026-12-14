// A story map is told in plates that go by during play: how the land lies, a rival's greeting, lines about
// what happens on the board, and a closing line. They never stop the play or take a touch.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const open=async(query='')=>{
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.clock.install();
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+query);
      return page;
    };
    const start=async(page,settings={})=>{
      await page.evaluate(values=>{for(const [id,value] of Object.entries(values)){const field=document.getElementById(id);field.value=value;field.dispatchEvent(new Event('change',{bubbles:true}));}},settings);
      await page.locator('#config .match-start .primary').tap();
      await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));
      return page.evaluate(()=>({goal:s.mapGoal,names:s.players.map(p=>p.name),said:Object.keys(s.storyTalk||{}),lines:storyBarks.map(([seat,line])=>[seat,line]),
        plate:document.querySelector('.story-bark')?.textContent||null,scene:!!document.querySelector('.story-scene'),teams:s.teams}));
    };
    {
      // The first map: its unnamed seats take the travellers' names, and the opening lines wait their turn
      // behind the notice that opens the match.
      const page=await open(),first=await start(page);
      assert.equal(first.goal,true);assert.equal(first.scene,false);assert.deepEqual(first.said,['open']);
      assert.equal(first.names[0],'셉터 1');assert.ok(first.names.slice(1).every(name=>!/^AI/.test(name)&&name.length>=2),String(first.names));
      assert.equal(new Set(first.names).size,first.names.length);
      assert.deepEqual(first.lines.map(line=>line[0]),[null,null,1,0]);assert.equal(first.plate,null);
      assert.match(first.lines[0][1],/첫 땅/);
      assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#seats .seat b')].map(b=>b.textContent).slice(1)),first.names.slice(1));
      // Once the notice and the drawn card are gone the plates go by one at a time, and a touch passes through them.
      await page.evaluate(()=>document.querySelectorAll('.match-intro,.draw-show').forEach(n=>n.remove()));
      // The waiting plate looks again every half second and shows on the third look (1.5s of the page's clock, the
      // same at 14ff6dc); the clock steps until it shows.
      for(let step=0;step<20&&!await page.evaluate(()=>!!document.querySelector('.story-bark'));step++)await page.clock.runFor(100);
      const plate=await page.evaluate(()=>{const b=document.querySelector('.story-bark');return b&&[b.classList.contains('narration'),getComputedStyle(b).pointerEvents,b.textContent,storyBarks.length];});
      assert.deepEqual(plate,[true,'none',first.lines[0][1],3]);
      await page.clock.runFor(60000);
      assert.deepEqual(await page.evaluate(()=>[document.querySelectorAll('.story-bark').length,storyBarks.length]),[0,0]);
      // A rival speaks once of its first land; the same thing again brings no second line.
      const spoken=await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const land=s.tiles.findIndex(t=>typeof t.type==='number'),id=C.cards.findIndex(c=>c&&c.kind==='creature');
        Object.assign(s.tiles[land],{owner:2,level:1,unit:{id,hp:C.cards[id].hp}});render();
        const plate=document.querySelector('.story-bark'),text=plate&&[plate.querySelector('b').textContent,plate.querySelector('span span').textContent.length>3];
        render();
        return {text,queued:storyBarks.length,said:Object.keys(s.storyTalk),name:s.players[2].name};
      });
      assert.deepEqual(spoken.text,[spoken.name,true]);assert.equal(spoken.queued,0);assert.ok(spoken.said.includes('land:2'));
      // The match ends in a win: the lead rival concedes and the next land is named. No scene covers the result.
      await page.evaluate(()=>{const p=s.players[0];s.turn=0;s.phase='fork';s.remaining=1;p.pos=C.board(s).links[0][0];p.previous=null;p.cash=s.target;act(['route',0]);});
      await page.clock.runFor(8000);
      const end=await page.evaluate(()=>({phase:s.phase,scene:!!document.querySelector('.story-scene'),said:!!s.storyTalk.end,
        lines:[document.querySelector('.story-bark')?.textContent||'',...storyBarks.map(b=>b[1])].join(' ')}));
      assert.equal(end.phase,'over');assert.equal(end.scene,false);assert.ok(end.said);assert.match(end.lines,/다음 땅은 Dombwood/);
      assert.deepEqual(page.errors,[]);await page.close();
    }
    {
      // An allied map seats its own cast: their names stay, the ally greets the player, and the land's line tells of the sides.
      const page=await open(),allied=await start(page,{mapChoice:'ps2-8',count:'4'});
      assert.ok(allied.teams);assert.ok(allied.names.slice(1).every(name=>name.includes(' · ')),String(allied.names));
      assert.deepEqual(allied.lines.map(line=>line[0]),[null,null,1,2,0]);assert.match(allied.lines[1][1],/편을 갈라/);
      assert.deepEqual(page.errors,[]);await page.close();
    }
    {
      // Two players at one screen, a goal of the player's own, or another edition: no story is told and no seat is renamed.
      const page=await open(),shared=await start(page,{humans:'2'});
      assert.deepEqual([shared.said,shared.lines,shared.names.slice(2).every(name=>/^AI \d$/.test(name))],[[],[],true]);
      await page.close();
      const free=await open(),own=await start(free,{target:'4000'});
      assert.equal(own.goal,false);assert.deepEqual([own.said,own.lines],[[],[]]);await free.close();
      const other=await open('?edition=saga'),saga=await start(other);
      assert.deepEqual([saga.said,saga.lines],[[],[]]);assert.deepEqual(other.errors,[]);await other.close();
    }
    console.log('Story maps: travellers take the unnamed seats, the land and the lead rival open the match in passing plates, a rival speaks once of what happens, the ending names the next land; allied cast, shared screens and other editions checked');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
