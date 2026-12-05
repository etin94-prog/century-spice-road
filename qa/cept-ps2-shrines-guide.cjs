// PS2 shrine oracles from the Culdcept II Expansion guide (p.17-19): six gods, 73 oracles, heard without repeats.
// node qa/cept-ps2-shrines-guide.cjs
const assert=require('node:assert/strict');
const C=require('../dist/cept-engine').createEdition('ps2');
const shrines=require('../dist/cept-ps2-shrines');
const id=key=>C.cards.findIndex(c=>C.combo.key(c)===key);
const fire=id('kobold'),water=id('lizardman'),spell=id('manna'),item=id('mace');
const pool=shrines.names.length+3;
function random(values,run){
  const original=Math.random;
  try{Math.random=()=>values.length?values.shift():0;return run();}finally{Math.random=original;}
}
function step(s,at){
  const p=s.players[s.turn];
  Object.assign(p,{pos:C.board(s).links[at][0],previous:null});
  Object.assign(s,{remaining:1,phase:'fork',visited:[]});
  assert.ok(C.play(s,['route',at]));
}
// Stop on the shrine of ps2-4 and draw the named oracle; extra samples feed the oracle's own choices.
function oracle(name,setup=()=>{},samples=[]){
  const s=C.start(2,2,0,'ps2-4'),p=s.players[0],q=s.players[1];
  const at=s.tiles.findIndex(t=>t.type==='성소');
  const tiles=s.tiles.filter(t=>Number.isInteger(t.type)).slice(0,3);
  for(const [i,t] of tiles.entries())Object.assign(t,{owner:i===0?0:1,area:0,level:1,unit:{id:i<2?fire:water,st:20,hp:1}});
  p.hand=[spell,item];q.hand=[item,fire];s.prices.fill(20);setup(s,p,q,tiles);
  const index=shrines.names.indexOf(name);assert.ok(index>=0,name);
  random([(index+.5)/pool,...samples],()=>step(s,at));
  assert.ok(s.shrineNotice?.includes(name),name+': '+s.shrineNotice);
  return {s,p,q,tiles,at};
}
const endTurn=s=>{s.phase='land';assert.ok(C.play(s,['pass']));};

// The guide lists 73 oracles: Soltis 11, Ambas 20, Medoros 18 and six for each element god.
assert.deepEqual(shrines.gods.map(g=>g.oracles.length),[11,20,18,6,6,6,6]);
assert.equal(new Set(shrines.gods.flatMap(g=>g.oracles)).size,73);
// The 24 Korean video events keep their slots; the shared engine's three area events stay in the pool.
assert.deepEqual(shrines.names.slice(0,24),['불행','생명의 조류','금색의 힘','풍작','카드도난','적색의 힘','희망','보수','축하연','호부획득','투옥','주문해제','장벽','추수감사제','침묵',
  '숲의 결속','마력 분담','재기의 지원','대지의 조정','호부 반납','통행 감면','이질의 파동','물의 안식','길잡이의 통로']);
assert.equal(shrines.names.length,82);assert.equal(pool,85);
for(const name of shrines.legacy)oracle(name);
{
  // Engine area events still resolve after the named ones.
  for(let k=0;k<3;k++){
    const s=C.start(2,2,0,'ps2-4'),at=s.tiles.findIndex(t=>t.type==='성소');
    random([(shrines.names.length+k+.5)/pool,0,0],()=>step(s,at));
    assert.ok(s.log.some(line=>String(line).includes('성소 · ')),'engine event '+k);
  }
}

// 주신 솔티스
{
  const {s,p}=oracle('가속');assert.equal(p.status,'haste');
  endTurn(s);assert.equal(p.status,'haste');
  s.turn=0;s.phase='roll';random([0,0,0,0],()=>assert.ok(C.play(s,['roll'])));assert.equal(s.die,6);
}
{
  const {s,p}=oracle('지연');assert.equal(p.status,'slow');
  s.phase='roll';random([.99,0,0,0],()=>assert.ok(C.play(s,['roll'])));assert.equal(s.die,3);
}
{
  const {p,q}=oracle('균형',(s,p,q)=>{p.cash=0;q.cash=2000;p.lap=1;});
  assert.equal(p.cash,30*2*2);assert.equal(q.cash,2000+30);
}
{
  const {s,p}=oracle('계시');assert.equal(p.status,'enlightenment');endTurn(s);assert.equal(p.status,undefined);
}
{
  const {q}=oracle('주문 파기',(s,p,q)=>{q.status='ps2Prison';});assert.equal(q.status,undefined);
}
{
  const {s,p,at}=oracle('탈출');
  assert.notEqual(p.pos,at);assert.ok(C.territoryType(s.tiles[p.pos].type));assert.equal(s.tiles[p.pos].owner,-1);
}
{
  const {s,p,at}=oracle('방축');assert.notEqual(p.pos,at);assert.notEqual(s.tiles[p.pos].type,'성소');
}
{
  const wish=key=>{
    const r=oracle('소원',(s,p,q)=>{p.cash=q.cash=0;});
    assert.equal(r.s.phase,'shrineChoice');assert.equal(C.choices(r.s).length,7);
    assert.ok(C.play(r.s,['shrineChoice',key]));assert.match(r.s.shrineNotice,new RegExp('소원 · '+shrines.wishNames[key]));
    return r;
  };
  assert.deepEqual(Object.keys(shrines.wishNames),['luck','balance','dispel','purge','panic','foresight','poison']);
  {const {s,p}=wish('luck');assert.equal(p.status,'goodluck');assert.equal(p.statusUntil,s.round+2);}
  {const {p,q}=wish('balance');assert.equal(p.cash+q.cash,30+60);}
  {const {s}=wish('panic');assert.equal(s.prices[0],18);}
  {const {tiles}=wish('poison');assert.deepEqual(tiles.map(t=>t.unit??null),[null,null,null]);}
  {
    const {s,p}=wish('foresight');assert.equal(s.phase,'foresightCard');
    const options=C.choices(s);assert.equal(options.length,3);
    assert.ok(C.play(s,options[1]));assert.equal(p.hand.length,3);assert.equal(s.phase,'land');
  }
  {const {s,tiles}=oracle('소원',(s,p,q,tiles)=>{tiles[0].enchant='mine';tiles[1].unit.enchant='paralysis';});
    assert.ok(C.play(s,['shrineChoice','dispel']));assert.equal(tiles[0].enchant,undefined);assert.equal(tiles[1].unit.enchant,undefined);}
  {const {s,q}=oracle('소원',(s,p,q)=>{q.status='silence';});assert.ok(C.play(s,['shrineChoice','purge']));assert.equal(q.status,undefined);}
  // The computer picks one of the seven.
  {const {s}=oracle('소원');s.players[0].ai=true;const a=C.ai(s);assert.equal(a[0],'shrineChoice');assert.ok(C.play(s,a));}
}

// 창조의 신 암바스
assert.equal(oracle('신들의 은혜').p.symbols.slice(0,4).join(),'5,5,5,5');
assert.deepEqual(oracle('금색의 씨앗').tiles.map(t=>t.unit.hp),[21,21,21]);
{
  const {s,p,q,tiles}=oracle('환영의 땅');assert.equal(p.status,'ps2Phantom');
  endTurn(s);s.turn=0;
  step(s,s.tiles.indexOf(tiles[1]));const owed=C.owedToll(s,tiles[1]),before=p.cash,earned=q.cash;
  assert.ok(owed>0);assert.ok(C.play(s,['pay']));
  assert.equal(q.cash,earned+owed);assert.equal(p.cash,before-owed+Math.floor(owed/5));
}
{
  const {s,p,tiles}=oracle('행운');assert.equal(C.owedToll(s,tiles[1]),0);
  endTurn(s);assert.equal(p.status,'goodluck');
}
assert.equal(oracle('소소한 행운',(s,p)=>p.cash=0).p.cash,200);
assert.equal(oracle('자비',(s,p,q)=>{p.cash=0;q.cash=5000;}).p.cash,200);
assert.equal(oracle('축제',(s,p)=>{p.cash=0;p.symbols[0]=10;}).p.cash,20);
{const {p,q}=oracle('축복',(s,p,q)=>{p.cash=0;q.cash=505;});assert.equal(p.cash,50);assert.equal(q.cash,455);}
assert.equal(oracle('존경').p.sagaFeast,true);
assert.equal(oracle('주운 물건',(s,p)=>p.cash=0).p.cash,50);
{const {s,p}=oracle('마봉벽');assert.equal(p.status,'barrier');assert.equal(p.statusUntil,s.round+2);}
{
  const {s,p}=oracle('마력의 샘');assert.equal(p.status,'sagaDeduction');
  assert.equal(C.price(p,C.cards[fire],s),Math.floor(C.cards[fire].cost*.3));
  assert.equal(C.price(p,C.cards[spell],s),C.cards[spell].cost);
}
{const {s,p}=oracle('예지');assert.equal(s.phase,'foresightCard');assert.ok(C.play(s,C.choices(s)[0]));assert.equal(p.hand.length,3);}
{const {s,p}=oracle('네 개의 서명');const m=C.board(s);assert.deepEqual(p.flags,(m.checkpoints||m.forts).slice());}

// 파괴의 신 메도로스
{
  const {tiles}=oracle('산사태',(s,p,q,tiles)=>{tiles[0].level=4;tiles[1].level=3;tiles.forEach(t=>t.unit.hp=30);});
  assert.deepEqual(tiles.map(t=>t.unit.hp),[20,30,30]);
}
assert.deepEqual(oracle('신의 은닉',(s,p)=>p.hand=[fire,item]).p.hand,[item]);
{const {s,tiles}=oracle('휴가');assert.equal(tiles[0].unit.enchant,'paralysis');assert.equal(tiles[0].unit.expires,s.round+1);assert.equal(tiles[1].unit.enchant,undefined);}
assert.deepEqual(oracle('공황').s.prices.slice(0,4),[18,18,18,18]);
{const {s,p}=oracle('공포');assert.equal(p.status,'silence');assert.equal(p.statusUntil,s.round+2);}
{
  const {s,p,tiles}=oracle('감세',(s,p,q,tiles)=>tiles[0].level=2);assert.equal(p.status,'sagaTollDown');
  assert.equal(C.toll(s,tiles[0]),Math.floor(C.value(s,tiles[0])*.3*.7));
  endTurn(s);assert.equal(p.status,'sagaTollDown');
  // The rival's turn passes; the curse lifts when this cepter's next turn begins.
  endTurn(s);assert.equal(s.turn,0);assert.equal(p.status,undefined);
}
assert.deepEqual(oracle('흑색의 독',(s,p,q,tiles)=>tiles.forEach(t=>t.unit.hp=20)).tiles.map(t=>t.unit.hp),[15,15,15]);
assert.deepEqual(oracle('흑색의 재앙').tiles.map(t=>t.unit.st),[15,15,15]);
{const {p}=oracle('호부 도난',(s,p)=>{p.symbols[3]=10;});assert.equal(p.symbols[3],8);}
{const {s,p}=oracle('사악한 힘');assert.equal(p.status,'sagaBreak');assert.equal(p.statusUntil,s.round+2);}
{
  const {tiles}=oracle('앙화',(s,p,q,tiles)=>{tiles.forEach(t=>{t.type=1;t.unit.hp=30;});});
  assert.deepEqual(tiles.map(t=>t.unit.hp),[15,15,30]);
}
{const {s,p}=oracle('탈력');assert.equal(C.price(p,C.cards[fire],s),Math.floor(C.cards[fire].cost*1.2));}
{const {s,p,tiles}=oracle('잠');assert.equal(p.status,'blackout');assert.equal(C.toll(s,tiles[0]),0);}
{const {p}=oracle('마력 도난',(s,p)=>p.cash=100);assert.equal(p.cash,90);}

// Four element gods share one table, keyed by element.
const colors=['적색','청색','녹색','황색'],rises=['분화','홍수','풍작','태풍'],falls=['열파','우기','무풍','건기'],opposite=[1,0,3,2];
const creatureOf=[fire,water,id('dryad'),id('harpy')];
for(let e=0;e<4;e++){
  const god=shrines.gods[3+e];assert.equal(god.element,e);
  assert.deepEqual(god.oracles,[colors[e]+'의 힘',colors[e]+'의 씨앗',colors[opposite[e]]+'의 독',colors[opposite[e]]+'의 재앙',rises[e],falls[e]]);
  const o=opposite[e],mixed=(s,p,q,tiles)=>{tiles[0].unit.id=creatureOf[e];tiles[1].unit.id=creatureOf[o];tiles[2].unit.id=creatureOf[(e+2)%4];tiles.forEach(t=>t.unit.hp=10);};
  if(god.oracles[0]!=='적색의 힘')assert.deepEqual(oracle(god.oracles[0],mixed).tiles.map(t=>t.unit.st),[25,20,20]);
  {const {tiles}=oracle(god.oracles[1],mixed);assert.equal(tiles[0].unit.hp,Math.min(30,C.cards[creatureOf[e]].hp));assert.deepEqual(tiles.slice(1).map(t=>t.unit.hp),[10,10]);}
  assert.deepEqual(oracle(god.oracles[2],mixed).tiles.map(t=>t.unit.hp),[10,5,10]);
  assert.deepEqual(oracle(god.oracles[3],mixed).tiles.map(t=>t.unit.st),[20,15,20]);
  if(god.oracles[4]!=='풍작'){const {s}=oracle(god.oracles[4]);assert.equal(s.prices[e],22);assert.equal(s.prices.filter(v=>v===22).length,1);}
  {const {s}=oracle(god.oracles[5]);assert.ok(s.prices.every((v,k)=>v===(k%4===o?18:20)));}
}
console.log('PS2 shrine guide: 73 oracles over 7 gods ('+(shrines.names.length-24)+' added), 24 Korean events and 3 engine events kept');

// No repeats until the whole pool has been heard.
{
  const s=C.start(2,2,0,'ps2-4'),at=s.tiles.findIndex(t=>t.type==='성소'),heard=new Set();
  let state=91;
  const original=Math.random;
  try{
    Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);
    for(let i=0;i<pool;i++){
      const before=s.ps2Oracles?.length??pool;
      s.turn=0;Object.assign(s.players[0],{status:undefined,hand:[spell]});
      step(s,at);
      assert.equal(s.ps2Oracles.length,before-1);
      heard.add(s.shrineNotice+'#'+i);
      s.phase='land';delete s.shrineChoices;delete s.shrineForesight;
    }
    assert.equal(s.ps2Oracles.length,0);
  }finally{Math.random=original;}
  console.log('PS2 shrine bag: all '+pool+' events drawn once before refilling');
}

// Full AI matches on shrine maps still finish.
for(const [seed,map] of [[3,'ps2-4'],[11,'ps2-12'],[29,'ps2-2']]){
  let state=seed;
  const original=Math.random;
  try{
    Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);
    const s=C.start(4,0,6000,map);let stops=0;
    for(let j=0;j<60000&&s.winner<0&&s.phase!=='over';j++){
      const notice=s.shrineNotice;
      assert.ok(C.play(s,C.ai(s)),map+' '+s.phase);
      if(s.shrineNotice!==notice&&s.shrineNotice?.startsWith('사당'))stops++;
    }
    assert.ok(s.winner>=0||s.phase==='over',map+' unfinished');
    console.log('PS2 AI match on '+map+' finished · round '+s.round+' · shrine oracles '+stops);
  }finally{Math.random=original;}
}
