const assert=require('node:assert/strict');
const C=require('../dist/cept-engine');
let seed=3831;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
for(let stage=1;stage<=40;stage++){
  for(const players of [2,3,4]){
    const s=C.start(players,0,5000,'ps2-'+stage,C.presets.fire);
    let actions=0;
    while(s.winner<0&&actions++<9000)assert.ok(C.play(s,C.ai(s)),s.phase);
    assert.ok(s.winner>=0,'Unfinished stage '+stage+' with '+players+' players');
    const m=C.board(s);
    assert.equal(m.types[s.players[s.winner].pos],'성');
    assert.deepEqual(['N','S','R'].map(r=>s.reward.filter(id=>C.cards[id].catalog.rarity===r).length),m.reward.counts);
    assert.ok(s.reward.every(id=>m.reward.categories.includes(C.cards[id].catalog.category)));
  }
}
console.log('40 PS2 stages, 120 completed matches and stage reward pools OK');
for(let stage=1;stage<=40;stage++){
  const id='ps2-'+stage,m=C.maps[id];
  for(const [entry,destination] of Object.entries(m.transit)){
    const at=Number(entry),from=m.links[at][0];
    const s=C.start(2,2,5000,id);
    Object.assign(s.players[0],{pos:from,previous:null,dir:1});
    s.phase='fork';s.remaining=1;
    assert.ok(C.play(s,['route',at]));
    assert.equal(s.players[0].pos,destination);
    assert.deepEqual(s.lastMove.path,[from,at,destination]);
    if(m.types[at]==='전송진'&&m.links[at].length>1){
      s.players[0].pos=from;s.players[0].previous=null;s.phase='fork';s.remaining=2;
      assert.ok(C.play(s,['route',at]));
      assert.notEqual(s.lastMove.path[2],destination,'passing warp on stage '+stage);
    }
  }
  const legacy=C.start(2,2,5000,id);delete legacy.layoutRevision;
  assert.equal(C.board(legacy),C.maps['legacy-'+id]);
}
{
  const s=C.start(2,2,5000,'market'),plague=C.cards.findIndex(c=>c.effect==='plague');
  const targets=[s.tiles.find(t=>t.area===0),s.tiles.find(t=>t.area===1)];
  for(const t of targets)Object.assign(t,{owner:1,unit:{id:0,hp:30}});
  s.players[0].hand=[plague];assert.ok(C.play(s,['cast',0]));assert.ok(C.play(s,['plagueArea',0]));
  assert.equal(targets[0].unit.poisoned,true);assert.equal(targets[1].unit.poisoned,undefined);
}
{
  // Every playable stage tile is fitted to the 2:1 tile painted in its picture, and says how the picture shows it.
  const layouts=require('../dist/cept-layouts.js');
  assert.equal(layouts.length,40);
  for(const layout of layouts){
    const m=C.board(C.start(2,0,5000,'ps2-'+layout.stage,C.presets.fire));
    assert.equal(m.fit,layout.fit);assert.equal(m.fit.length,m.position.length,'Fit marks for stage '+layout.stage);
    assert.match(m.fit,/^[012]+$/);
    assert.ok(m.half>2.5&&m.half<5,'Tile size of stage '+layout.stage);
    m.position.forEach(([x,y],i)=>{
      assert.ok(x>m.half&&x<100-m.half&&y>0&&y<100,'Stage '+layout.stage+' tile '+i+' lies inside the picture');
      for(let j=0;j<i;j++)assert.ok(Math.hypot(x-m.position[j][0],(y-m.position[j][1])*4/3)>m.half*.6,'Stage '+layout.stage+' tiles '+j+' and '+i+' overlap');
    });
  }
  // Neighbours on a road stand one even step apart, as painted: a frame drawn on them shows a pixel's difference.
  let near=0,even=0;
  for(const {position,edges,half} of layouts)for(const [a,b] of edges){
    const step=Math.abs(position[a][0]-position[b][0])/half;if(step<.6||step>1.4)continue;near++;if(Math.abs(step-1)<.03)even++;
  }
  assert.ok(near>1400&&even>near*.93,'Evenly spaced lands '+even+' of '+near);
  const marks=layouts.map(layout=>layout.fit).join('');
  assert.ok(marks.split('2').length-1>marks.length*.9,'Most tiles stand on their painted tile');
}
{
  // Built-in PS2 maps carry their own land value, starting magic, fort bonus and lap growth.
  const economy=id=>{const s=C.start(4,1,0,id),m=C.board(s);return [s.players[0].cash,m.bonus,m.lapIncrement,m.fortBonus,[...new Set(s.tiles.filter(t=>typeof t.type==='number').map(t=>t.base))].sort((a,b)=>a-b)];};
  assert.deepEqual(economy('ps2-1'),[200,200,20,100,[80]]);
  assert.deepEqual(economy('ps2-3'),[250,250,25,100,[100]]);
  assert.deepEqual(economy('ps2-4'),[250,250,25,200,[100]]);
  assert.deepEqual(economy('ps2-6'),[200,200,20,150,[80,100]]);
  assert.deepEqual(economy('ps2-16'),[250,250,25,120,[100,120]]);
  // Cratos 2 opens its symbols at 16 and Cratos 3 at 10, as the original does.
  assert.deepEqual(C.start(4,1,0,'ps2-10').prices,[16,16,16,16]);
  assert.ok(C.start(4,1,0,'ps2-11').prices.every(price=>price===10));
  // Changing a land's element costs 100G more for each level; a card of E rarity goes into a book once.
  const land=C.start(2,2,0,'ps2-1'),tile=land.tiles.find(t=>typeof t.type==='number');
  assert.deepEqual([1,2,3,4,5].map(level=>C.elementCost({...tile,level})),[300,400,500,600,700]);
  assert.equal(C.copyLimit(C.cards.find(c=>c?.catalog?.rarity==='E')),1);
  assert.equal(C.copyLimit(C.cards.find(c=>c?.catalog?.rarity==='N')),4);
}
console.log('All published bridge/warp destinations, legacy layouts, fitted stage tiles and Plague area targeting OK');
