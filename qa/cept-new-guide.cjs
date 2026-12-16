// The expedition's guidance and voices: where a roll can lead, tips shown once, the small map, the race to the goal,
// and what the rivals say. `reach` is checked against the engine itself: every roll it makes stops where reach says.
const assert=require('node:assert/strict');
const base=require('../dist/cept-engine'),W=require('../dist/cept-new-world'),G=require('../dist/cept-new-guide'),T=require('../dist/cept-new-talk');
const books=require('../dist/cept-new-books.json');
{
  let checked=0;
  for(const edition of ['ps2','dc','saturn','ps1','saga','revolt']){
    const C=base.createEdition(edition);W.install(C);
    const row=books.find(b=>b.versions[edition]);if(!row)continue;
    const pool=books.filter(b=>b.versions[edition]||b.compatible?.[edition]).map(b=>({id:b.id,...(b.versions[edition]||b.compatible[edition])}));
    for(let stage=0;stage<14;stage+=edition==='ps2'?1:5){
      const rivals=W.rivals(pool,row,C.maps['new-'+(stage+1)],stage,1,1+Number(stage>=4)+Number(stage>=9));
      const s=C.start(rivals.length+1,1,0,'new-'+(stage+1),row.versions[edition].deck,rivals[0].deck,1,'duel',W.rounds(stage));
      rivals.forEach((r,i)=>C.setOpeningBook(s,i+1,r.deck,true));
      s.newVoyage={stage,level:1,roles:[null,...rivals.map(W.intent)]};W.provision(C,s,1);s.players[0].ai=true;
      for(let n=0;n<900&&s.phase!=='over';n++){
        const a=C.ai(s);
        if(a[0]!=='roll'){C.play(s,a);continue;}
        const before=JSON.parse(JSON.stringify(s)),found=G.reach(before,C),all=G.totals(before,C),status=before.players[before.turn].status;
        C.play(s,a);
        if(s.die>0&&!status)assert(all.includes(s.die),edition+' '+s.die+' of '+all);
        // A move that ran its whole length without a choice or a creature in the way ends on a land foretold.
        const p=s.players[before.turn],path=s.lastMove?.path;
        if(s.turn===before.turn&&s.phase==='land'&&!status&&path&&s.die>0&&path.length-1>=s.die&&all.includes(s.die)&&!s.remaining){
          checked++;assert(found.get(p.pos)?.includes(s.die),[edition,stage+1,'from',path[0],'die',s.die,'at',p.pos,JSON.stringify([...found])].join(' '));
        }
      }
    }
  }
  assert(checked>400,'enough rolls: '+checked);console.log('reach: '+checked+' rolls of the engine stopped where it was foretold');
}
{
  const tip=x=>G.tip({state:{round:1,target:3000},me:{cash:300,flags:[]},total:300,phase:'spell',wait:5,chain:0,worst:null,has:k=>(x.kinds||[]).includes(k),...x},x.seen||{})?.[0]??null;
  assert.equal(tip({kinds:['roll']}),'roll');assert.equal(tip({kinds:['roll'],seen:{roll:1}}),null);
  for(const [phase,key] of [['fork','fork'],['attack','attack'],['defend','defend'],['land','toll']]){
    const x={phase,kinds:phase==='land'?['pay']:[]};
    assert.equal(tip(x),key);assert.equal(tip({...x,seen:{[key]:1}}),null);
  }
  assert.equal(tip({phase:'fork'}),'fork');assert.equal(tip({phase:'land',kinds:['pay','invade']}),'toll');
  assert.equal(tip({phase:'land',kinds:['summon']}),'summon');assert.equal(tip({kinds:['roll'],total:3000}),'goal');
  for(let stage=0;stage<14;stage++)for(let level=0;level<4;level++){
    const players=Array.from({length:2+Number(stage>=4)+Number(stage>=9)},()=>({})),g={newVoyage:{stage,level},players},x=T.script(g);
    assert(x.open.length>=1&&x.open.every(([seat,line])=>seat>0&&seat<players.length&&line.length<=60));
    assert.equal(x.say.length,players.length-1);for(const lines of x.say)for(const line of Object.values(lines))assert(line&&line.length<=40);
    for(let winner=0;winner<players.length;winner++)assert(T.closing(g,winner).line);
    assert.equal(T.script({...g,newVoyage:{stage,level,practice:{}}}),null,'a practice is silent');
  }
  assert.equal(new Set(T.chapters.flat()).size,42,'every chapter line is its own');
  console.log('tips and 14 chapters of lines');
}
(async()=>{
  const {chromium}=require('playwright'),{createServer}=require('../cept-server.cjs');
  const server=createServer(process.env.TEMP||process.env.TMPDIR||'/tmp');await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const root='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  const sample=books.find(b=>b.versions.ps2).id,hex=()=>require('node:crypto').randomBytes(16).toString('hex');
  try{
    for(const [width,height] of [[390,844],[844,390]]){
      const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{localStorage.removeItem('cept-new-match-ps2');for(let i=0;i<4;i++)localStorage.setItem('cept-new-clear-'+i,'13');});
      const open=async stage=>{await page.goto(root+'/cept.html?'+new URLSearchParams({mode:'new',edition:'ps2',stage,level:'1',book:sample,loan:'1',run:hex()}));await page.waitForFunction(()=>s&&!document.getElementById('game').hidden);
        // The rivals ahead in the order play at once, so the reader's roll is up.
        await page.evaluate(()=>{clearTimeout(timer);cancelMapEffect();stopWalk();for(let n=0;n<300&&!(s.turn===0&&s.phase==='spell'&&!s.battle);n++)C.play(s,C.ai(s));pending=false;enter();});
        await page.waitForFunction(()=>!document.getElementById('mapRoll').hidden);};
      await open('0');
      // The first chapter: numbers on the lands ahead, one tip, and the whole board when upright.
      assert(await page.locator('#map .step-mark').count()>=6);
      const tip=page.locator('.voyage-tip');
      await page.waitForFunction(()=>{const t=document.querySelector('.voyage-tip');return !t.hidden&&getComputedStyle(t).visibility==='visible';},null,{timeout:30000});
      assert.match(await tip.innerText(),/주사위/);
      const tap=await tip.locator('button').boundingBox();assert(tap.height>=44&&tap.width>=44);
      assert(await page.evaluate(()=>{const t=document.querySelector('.voyage-tip').getBoundingClientRect(),r=document.getElementById('mapRoll').getBoundingClientRect();return t.right<=r.left||t.left>=r.right||t.bottom<=r.top||t.top>=r.bottom;}),'the tip leaves the roll free');
      await tip.locator('button').tap();
      assert(await page.evaluate(()=>JSON.parse(localStorage.getItem('cept-new-tips')).roll===1));
      await page.evaluate(()=>{clearTimeout(timer);render();});assert(!/칸의 숫자/.test(await tip.isVisible()?await tip.innerText():''),'a tip is read once');
      assert.equal(await page.evaluate(()=>viewport.classList.contains('pannable')),width>height);
      // A far board keeps the close camera and shows the small map; a touch on it opens the whole board.
      await open('9');
      await page.waitForFunction(()=>document.querySelector('#miniMap').offsetWidth>0);
      assert.equal(await page.locator('#miniMap path').count(),await page.evaluate(()=>s.tiles.length));
      await page.evaluate(()=>document.getElementById('miniMap').click());
      assert.equal(await page.evaluate(()=>document.getElementById('miniMap').offsetWidth),0);
      // The race line and the last stretch.
      assert.match(await page.locator('.race-track').getAttribute('aria-label'),/1위 .*목표까지/);
      await page.evaluate(()=>{clearTimeout(timer);s.players[1].cash+=Math.ceil(s.target*.8);render();clearTimeout(timer);});
      assert(await page.evaluate(()=>document.getElementById('game').classList.contains('last-stretch')));
      // The match ends with a rival's word and, after a loss, a clue and no way into the ordinary lobby.
      await page.evaluate(()=>{clearTimeout(timer);s.players[1].cash=s.target*2;s.round=s.roundLimit;s.players[0].ai=true;for(let n=0;s.phase!=='over'&&n<6000;n++)C.play(s,C.ai(s));s.players[0].ai=false;pending=false;cancelMapEffect();stopWalk();seenMapEffect=s.mapEffect?.sequence||0;seenMove=s.lastMove?.sequence||0;render();});
      await page.locator('#buttons .voyage-quote').waitFor({state:'attached'});
      assert.equal(await page.locator('#buttons .voyage-quote').count(),1);
      assert.equal(await page.locator('#buttons .voyage-clue').count(),await page.evaluate(()=>C.outcome(s).winners[0]===0?0:1));
      const texts=await page.locator('#buttons button').allInnerTexts();
      assert(!texts.some(t=>/대국 설정으로|^다시 도전/.test(t)),texts.join('|'));
      assert.deepEqual(errors,[]);await context.close();
    }
    console.log('guide on the page: upright and sideways');
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
