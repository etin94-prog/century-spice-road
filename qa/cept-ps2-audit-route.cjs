const assert=require('node:assert/strict');
const C=require('../dist/cept-engine');
const shrines=require('../dist/cept-ps2-shrines');
const story=require('../dist/cept-ps2-progress');
const scenes=require('../dist/cept-ps2-scenes');
const id=key=>C.cards.findIndex(c=>C.combo.key(c)===key);
const fire=id('kobold'),water=id('lizardman'),spell=id('manna'),item=id('mace');
function random(values,run){
  const original=Math.random;
  try{Math.random=()=>values.length?values.shift():0;return run();}finally{Math.random=original;}
}
function game(map=4){return C.start(2,2,0,'ps2-'+map);}
function step(s,at){
  const p=s.players[s.turn];
  Object.assign(p,{pos:C.board(s).links[at][0],previous:null});
  Object.assign(s,{remaining:1,phase:'fork',visited:[]});
  assert.ok(C.play(s,['route',at]));
}
function runEvent(index,setup=()=>{},map=4){
  const s=game(map),p=s.players[0],q=s.players[1];
  const at=s.tiles.findIndex(t=>t.type==='성소');
  assert.ok(at>=0);
  const occupied=s.tiles.filter(t=>Number.isInteger(t.type)).slice(0,3);
  for(const [i,t] of occupied.entries())Object.assign(t,{owner:i===0?0:1,area:0,unit:{id:i<2?fire:water,st:20,hp:1}});
  p.hand=[spell,item];q.hand=[item];setup(s,p,q,occupied);
  // The first sample resolves the shrine, subsequent samples choose its targets.
  random([(index+.5)/(shrines.names.length+3),0,0],()=>step(s,at));
  assert.ok(s.shrineNotice?.includes(shrines.names[index]),index+': '+s.shrineNotice);
  return {s,p,q,tiles:occupied};
}
{
  const {s,p,tiles}=runEvent(0);const t=tiles[1];
  assert.equal(C.owedToll(s,t),Math.floor(C.toll(s,t)*1.3));
  assert.ok(C.play(s,['pass']));assert.equal(p.status,'ps2Misfortune');
  assert.ok(C.play(Object.assign(s,{phase:'land'}),['pass']));
  step(s,s.tiles.indexOf(t));
  const owed=C.owedToll(s,t),before=p.cash;assert.ok(C.play(s,['pay']));
  assert.equal(p.cash,before-owed);assert.equal(p.status,undefined);
}
{
  const {tiles}=runEvent(1);
  assert.equal(tiles[0].unit.hp,C.cards[fire].hp);assert.equal(tiles[1].unit.hp,1);
}
{
  const {tiles}=runEvent(2);assert.deepEqual(tiles.map(t=>t.unit.st),[25,25,25]);
}
{
  const {s}=runEvent(3,s=>s.prices.fill(20));assert.equal(s.prices[2],22);assert.equal(s.prices[1],20);
}
{
  const {p}=runEvent(4);assert.deepEqual(p.hand,[item]);
}
{
  const {tiles}=runEvent(5);assert.deepEqual(tiles.map(t=>t.unit.st),[25,25,20]);
}
{
  const {s,p}=runEvent(6,(s,p)=>p.hand=Array(6).fill(item));assert.equal(p.hand.length,8);
  assert.equal(s.phase,'discard');assert.ok(C.play(s,['discard',0]));assert.ok(C.play(s,['discard',0]));assert.equal(s.phase,'land');
}
assert.equal(runEvent(7,(s,p)=>{p.lap=2;p.cash=10;}).p.cash,160);
{
  const {p,q}=runEvent(8,(s,p,q)=>{p.cash=q.cash=10;});assert.equal(p.cash,110);assert.equal(q.cash,110);
}
assert.equal(runEvent(9).p.symbols.reduce((a,b)=>a+b),10);
{
  const {s,p,q}=runEvent(10);
  assert.ok(C.play(s,['pass']));q.word=3;s.phase='roll';assert.ok(C.play(s,['roll']));assert.equal(p.status,'ps2Prison');
  s.phase='land';assert.ok(C.play(s,['pass']));assert.deepEqual(C.choices(s),[['endDetentionTurn']]);
  assert.ok(C.play(s,['endDetentionTurn']));q.word=2;s.phase='roll';assert.ok(C.play(s,['roll']));assert.equal(p.status,undefined);
}
{
  const {tiles}=runEvent(11,(s,p,q,tiles)=>{tiles[0].enchant='mine';tiles[1].unit.enchant='paralysis';});
  assert.equal(tiles[0].enchant,undefined);assert.equal(tiles[1].unit.enchant,undefined);
}
{
  const {s,p,tiles}=runEvent(12);const boosted=C.toll(s,tiles[0]);C.play(s,['pass']);assert.equal(p.status,'ps2Wall');
  s.phase='land';C.play(s,['pass']);assert.equal(p.status,undefined);
  assert.equal(boosted,Math.floor(C.value(s,tiles[0])*.2*1.3));
}
{
  const {p,q}=runEvent(13,(s,p,q)=>p.cash=q.cash=0);assert.equal(p.cash,20);assert.equal(q.cash,40);
}
{
  const {s,p}=runEvent(14);const tile=s.tiles.findIndex(t=>Number.isInteger(t.type)&&t.owner<0);
  p.hand=[fire];p.pos=tile;assert.ok(!C.choices(s).some(([k])=>k==='summon'));
  for(let i=0;i<4;i++){s.phase='land';assert.ok(C.play(s,['pass']));}assert.equal(p.status,'silence');
  s.phase='land';assert.ok(C.play(s,['pass']));assert.equal(p.status,undefined);
}
{
  const {tiles}=runEvent(15,(s,p,q,tiles)=>{tiles[0].unit.id=id('dryad');tiles[1].unit.id=id('dryad');});
  assert.deepEqual(tiles.map(t=>t.unit.st),[30,20,20]);
}
{
  const {p,q}=runEvent(16,(s,p,q)=>{p.cash=10;q.cash=600;});assert.deepEqual([p.cash,q.cash],[110,500]);
}
assert.equal(runEvent(17,(s,p,q)=>{p.cash=10;q.cash=1000;}).p.cash,85);
assert.equal(runEvent(18,s=>s.prices.fill(20)).s.prices[2],18);
assert.deepEqual(runEvent(19,(s,p)=>p.symbols.splice(0,2,2,7)).p.symbols.slice(0,2),[2,2]);
{
  const {s,p,tiles}=runEvent(20);
  assert.equal(C.owedToll(s,tiles[1]),Math.floor(C.toll(s,tiles[1])*.75));
  for(let i=0;i<3;i++){s.phase='land';assert.ok(C.play(s,['pass']));}
  assert.equal(p.status,undefined);
}
{
  const {tiles}=runEvent(21,(s,p,q,tiles)=>{tiles[0].type=0;tiles[1].type=1;tiles[2].type=1;tiles[1].unit.hp=20;});
  assert.deepEqual(tiles.map(t=>t.unit.hp),[1,10,1]);
}
{
  const {tiles}=runEvent(22);assert.deepEqual(tiles.map(t=>t.unit.hp),[1,1,16]);
}
{
  const {s,p}=runEvent(23,(s,p)=>{p.hand=[fire];});
  const shrine=s.tiles.findIndex(t=>t.type==='성소');
  assert.notEqual(p.pos,shrine);
  assert.ok(s.lastMove.path.includes(shrine));
  assert.equal(s.lastMove.path.at(-1),p.pos);
  assert.equal(s.tiles[p.pos].owner,-1);
  assert.equal(s.phase,'land');
}
{
  const {s,p}=runEvent(23,s=>{
    for(const tile of s.tiles)if(C.territoryType(tile.type)&&tile.owner<0)Object.assign(tile,{owner:1,unit:{id:fire,hp:20}});
  });
  assert.equal(s.tiles[p.pos].type,'성소');assert.match(s.shrineNotice,/빈 영지가 없습니다/);
}
for(const stage of [3,11,14]){
  const s=game(stage),p=s.players[0],at=s.tiles.findIndex(t=>t.type==='점술관');
  p.book=[fire,item,spell];p.hand=Array(6).fill(fire);step(s,at);
  assert.deepEqual(C.choices(s),[['fortuneDraw','creature'],['fortuneDraw','item'],['fortuneDraw','spell'],['leaveFortune']]);
  assert.ok(C.play(s,['fortuneDraw','spell']));assert.deepEqual(p.book,[fire,item]);assert.equal(s.phase,'discard');
  C.play(s,['discard',0]);assert.equal(s.phase,'land');
  p.book=[];step(s,at);assert.deepEqual(C.choices(s),[['leaveFortune']]);C.play(s,['leaveFortune']);assert.equal(s.phase,'land');
}
for(const castle of C.maps['ps2-9'].castles){
  const s=game(9),p=s.players[0];assert.equal(C.board(s).castles.length,2);
  p.cash=1;step(s,castle);assert.equal(p.lap,0);
  p.flags=C.board(s).checkpoints.slice();step(s,castle);assert.equal(p.lap,1);assert.deepEqual(p.flags,[]);
  step(s,castle);assert.equal(p.lap,1);
  p.cash=s.target;step(s,castle);assert.equal(s.winner,0);assert.equal(s.phase,'over');
}
for(const route of [[2,3,6,7,12,13,'leo','selena'],[3,2,7,6,13,12,'selena','leo']]){
  let profile=story.initial();
  const [a,b,c,d,e,f,first,second]=route;
  for(const stage of [1,a,b,4,5,c,d,8,9,10,11,e,f,14,15,16]){
    const s=story.start(C,profile,stage,undefined,{},stage===14?second:undefined);
    for(const phase of ['opening','win','loss']){const seq=scenes.scene(s,phase,C.board(s));assert.ok(seq.lines.length&&seq.info.title);}
    if(stage===12||stage===13)assert.equal(s.ps2Story.ally,first);
    if(stage===15)assert.ok(s.players[2].name.startsWith(second==='leo'?'Leo':'Selena'));
    if(stage===16)assert.equal(s.players[1].name,'사악한 마음');
    Object.assign(s,{phase:'over',winner:0});
    profile=story.finish(C,profile,s);assert.ok(profile);
    if(stage===11){assert.deepEqual(story.next(profile),[]);profile=story.chooseCompanion(JSON.parse(JSON.stringify(profile)),first);}
    if(stage===e)assert.ok(!story.canStart(profile,14));
  }
  assert.equal(profile.cleared.length,16);assert.equal(profile.companion,second);
}
for(const seats of [2,3,4]){
  const s=C.start(seats,0,0,'medal-terraces',undefined,undefined,1,'duel',20);
  assert.equal(s.target,6000);
  let decisions=0;
  while(s.phase!=='over'&&decisions++<5000)assert.ok(C.play(s,C.ai(s)));
  assert.equal(s.phase,'over','the medal arena finishes with '+seats+' seats');
}
console.log('PS2: all 24 named shrine effects, fortune choices and overflow, both castles, 16 scenes and both companion routes passed');
