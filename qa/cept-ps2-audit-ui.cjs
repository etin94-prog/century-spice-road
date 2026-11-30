// Screens the Korean PS2 playthrough shows and the web build lacked (full video audit, 2026-11-30):
// the lap bonus window, the goal banner, the symbol price notice, the named Boost of a creature elsewhere,
// the defence line of the land panel, and the analysis graph when a match ends.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const C=require('../dist/cept-engine');

{
  // Engine: the graph starts with the opening totals and gains a row each round.
  const s=C.start(2,2,5000,'ps2-1',C.presets.fire,C.presets.fire);
  assert.deepEqual(s.graph,[[200,200]]);
  const before=s.round;
  for(let i=0;i<40&&s.round===before;i++){const a=C.ai(s);C.play(s,a);}
  assert.equal(s.round,before+1);assert.equal(s.graph.length,2);
  // Engine: a creature with Boost elsewhere on the board is named on the battle it reaches.
  const find=k=>C.cards.findIndex(c=>c&&C.combo.key(c)===k);
  const g=C.start(4,1,0,'ps2-1',C.presets.fire,C.presets.fire,0,'duel',0),lands=g.tiles.flatMap((t,i)=>typeof t.type==='number'?[i]:[]);
  const lord=find('flamelord'),fire=find('salamander'),goblin=find('goblin');
  Object.assign(g.tiles[lands[0]],{owner:1,level:1,unit:{id:goblin,hp:C.cards[goblin].hp}});
  Object.assign(g.tiles[lands[5]],{owner:0,level:1,unit:{id:lord,hp:C.cards[lord].hp}});
  const p=g.players[0];p.pos=lands[0];p.cash=9000;p.hand=[fire];g.battle={at:lands[0],inv:fire,atkItem:null,defItem:null};g.phase='attack';
  C.play(g,C.choices(g).find(a=>a[0]==='bare'));while(g.phase==='defend')C.play(g,C.choices(g).find(a=>a[0]!=='equip'));
  assert.deepEqual(g.battle.cheers,[{side:0,name:C.cards[lord].name}]);
  // Engine: the castle lap records its parts, and they add up to what was paid.
  const l=C.start(2,2,9000,'ps2-1',C.presets.fire,C.presets.fire),m=C.board(l),q=l.players[0];
  const castle=l.tiles.findIndex(t=>t.type==='성');
  q.flags=m.checkpoints.slice();q.symbols[0]=12;q.pos=m.links[castle].find(n=>n!==castle);q.previous=null;l.fixed=1;
  const own=l.tiles.findIndex(t=>typeof t.type==='number');Object.assign(l.tiles[own],{owner:0,level:1,unit:{id:goblin,hp:30}});
  const cash=q.cash;C.play(l,['roll']);
  for(let i=0;i<4&&['fork','direction'].includes(l.phase);i++)C.play(l,C.choices(l)[0]);
  const e=l.lapEvent;
  assert.ok(e,'lap event');assert.equal(e.seat,0);assert.equal(e.landCount,1);assert.equal(e.lands,20);
  assert.equal(e.base+e.lands+e.symbols+(e.extra||0),e.total);assert.ok(q.cash-cash>=e.total);
  console.log('engine: round graph, named Boost, lap parts add up');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
    await page.clock.install();
    await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
    await page.locator('#config .match-start .primary').tap();
    await page.clock.runFor(9000);await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));
    const settle=()=>page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);storyBarks.length=0;
      document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark,.chain-info,.lap-bonus,.goal-reached,.price-notice').forEach(n=>n.remove());pending=false;});
    await settle();
    // The land panel names what defending there is worth.
    const land=await page.evaluate(()=>{
      const n=s.tiles.findIndex(t=>typeof t.type==='number'),id=C.cards.findIndex(c=>c&&!c.unlisted&&c.kind==='creature'&&c.element===s.tiles[n].type&&!c.catalogOnly);
      Object.assign(s.tiles[n],{owner:1,level:3,unit:{id,hp:C.cards[id].hp}});inspect=n;render();
      const row=[...document.querySelectorAll('#center .land-info .info-row')].find(r=>r.textContent.startsWith('수비'));
      const ground=C.battleGround(s,{at:n,from:null,inv:id,attackerSeat:-1});
      return {text:row?.textContent,hp:ground.hp,defense:ground.defense};
    });
    assert.equal(land.hp,30);assert.equal(land.text,'수비지형 HP+30인접 지원 ST+'+land.defense);
    await page.evaluate(()=>{inspect=-1;render();});
    // The lap window lists base, lands, symbols and the total.
    const lap=await page.evaluate(()=>{s.lapEvent={sequence:(s.lapEvent?.sequence||0)+1,seat:0,lap:2,base:220,landCount:3,lands:60,symbols:12,total:292,heal:'MHP 20%'};render();
      const box=document.querySelector('.lap-bonus');return box&&[...box.querySelectorAll('dt')].map((dt,i)=>dt.textContent+'='+box.querySelectorAll('dd')[i].textContent);});
    assert.deepEqual(lap,['기본=+220G','영지 3곳=+60G','호부=+12G','합계=+292G']);
    await settle();
    // Once, when a total reaches the goal.
    const goal=await page.evaluate(()=>{s.players[1].cash=s.target;render();const first=document.querySelector('.goal-reached')?.textContent;
      document.querySelector('.goal-reached')?.remove();render();return [first,document.querySelectorAll('.goal-reached').length];});
    assert.match(goal[0],/^목표달성.*성으로 돌아가면 승리$/);assert.equal(goal[1],0);
    await settle();
    // A symbol price change is listed per element, with its direction; a temple trade is not.
    const price=await page.evaluate(()=>{s.prices[1]+=6;render();const text=document.querySelector('.price-notice')?.textContent;
      document.querySelector('.price-notice')?.remove();s.phase='temple';s.prices[1]+=3;render();const temple=document.querySelectorAll('.price-notice').length;s.phase='spell';render();return [text,temple];});
    assert.match(price[0],/^호부 가치 변동수 \d+ → \d+G$/);assert.equal(price[1],0);
    // The result screen draws one line per cepter and the goal.
    await settle();
    const graph=await page.evaluate(()=>{for(let r=0;r<5;r++)s.graph.push(s.players.map(()=>300+r*400));s.round=6;
      const p=s.players[0];p.cash=s.target;s.turn=0;s.phase='fork';s.remaining=1;p.pos=C.board(s).links[0][0];p.previous=null;act(['route',0]);
      return 0;});
    for(let i=0;i<40&&!await page.evaluate(()=>!!document.querySelector('.match-analysis'));i++)await page.clock.runFor(200);
    const chart=await page.evaluate(()=>({lines:document.querySelectorAll('.match-analysis polyline').length,goal:document.querySelectorAll('.match-analysis line.goal').length,
      points:document.querySelector('.match-analysis polyline')?.getAttribute('points').split(' ').length,rows:s.graph.length,legend:document.querySelectorAll('.analysis-legend span').length,players:s.players.length}));
    assert.equal(chart.lines,chart.players);assert.equal(chart.goal,1);assert.equal(chart.points,chart.rows+1);assert.equal(chart.legend,chart.players);
    assert.deepEqual(errors,[]);
    console.log('screens: land defence line, lap window, goal banner once, price notice outside the temple, analysis graph');
    console.log('PS2 audit UI OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
