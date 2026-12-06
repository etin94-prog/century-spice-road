import test from 'node:test'
import assert from 'node:assert/strict'
import {card,catalog,plain,pack,tarots,bonus,bust,score,total,values} from '../dist/dng-cards.mjs'
import {battleAction,startBattle} from '../dist/dng-battle.mjs'
import {profile,begin,act,unlocked,decks,events} from '../dist/dng-world.mjs'
function fixture(){
 const m=profile();begin(m,'H',0,1)
 const g=m.run;g.chip='blue'
 startBattle(g,{name:'상대',hp:100,money:50,stop:17,deck:pack('S')})
 g.b.turn=0
 return [g,...g.b.sides,m]
}
const actB=battleAction
test('multiple soft aces, negative ace, custom limit and negative scores',()=>{
 const [,p]=fixture();p.table=[plain('A'),plain('A'),plain(9)]
 assert.deepEqual(values(p),[11,1,9]);p.limit=20;assert.equal(total(p),11)
 p.table=[plain(25),plain('-A')];assert.equal(total(p),14)
 p.table=[plain(-4)];assert.equal(score(p),-4)
})
test('winning blackjack pays suit values including all suits and shield absorbs first',()=>{
 const [g,p,q]=fixture();p.hp=60;p.table=[plain('A','H'),card('all')];q.table=[plain(18)];q.shield=4;q.stood=true
 assert.deepEqual(bonus(p),{H:21,D:10,C:10,S:10})
 actB(g,'stand');assert.equal(p.hp,81);assert.equal(p.shield,10);assert.equal(p.money,260);assert.equal(q.hp,91);assert.equal(p.ap,2)
})
test('equal blackjack and double bust do not pay',()=>{
 for(const n of [21,25]){
  const [g,p,q]=fixture();p.hp=50;p.table=[plain(n,'H')];q.table=[plain(n,'C')];q.stood=true
  actB(g,'stand');assert.equal(p.hp,50);assert.equal(q.hp,100);assert.match(g.b.result,/무승부/)
 }
})
test('21 still requires stand, bust scores zero and round recycles cards',()=>{
 const [g,p,q]=fixture();p.draw=[plain(21,'D')];q.table=[plain(25)]
 actB(g,'hit');assert.equal(g.b.result,null);assert.equal(g.b.turn,0)
 actB(g,'stand');assert.equal(q.hp,79);assert.equal(p.money,271)
 actB(g,'next');assert.equal(p.bin.length,1);g.b.turn=0;actB(g,'hit');assert.equal(total(p),21)
})
test('bust can be rescued with a foil while opponent is active',()=>{
 const [g,p,q]=fixture();p.draw=[plain(25)];p.hand=[{...plain(-4),foil:true}];p.ap=0;q.draw=[plain(10)]
 actB(g,'hit');assert.ok(bust(p));actB(g,'cpu');actB(g,'hand',0)
 assert.equal(total(p),21);assert.equal(p.ap,0);assert.equal(g.b.turn,1)
})
test('held cards cost AP, invalid exploit is free and spent abilities survive a reload',()=>{
 const [g,p]=fixture();p.hand=[card('jail')];p.ap=0;actB(g,'hand',0);assert.equal(p.hand.length,1)
 p.ap=1;p.table=[card('insurance')];p.money=0;actB(g,'use',0);assert.equal(p.ap,1)
 actB(g,'hand',0);assert.equal(p.ap,0);assert.ok(g.b.result)
 actB(g,'next');assert.equal(p.ashes[0].id,'jail')
})
test('target selection is serializable, immutable boss limit is excluded',()=>{
 const [g,p,q]=fixture();q.fixed=true;p.draw=[{...card('rules'),uid:501}]
 actB(g,'hit');assert.deepEqual(g.b.pending.options.map(o=>o.key),[20,22])
 const saved=JSON.parse(JSON.stringify(g));actB(saved,'target',22)
 assert.equal(saved.b.sides[0].limit,22);assert.equal(saved.b.pending,null);assert.equal(saved.b.turn,1)
})
test('locked cards persist and burnt cards leave circulation',()=>{
 const [g,p,q]=fixture();p.table=[{...plain(7),locked:true},card('sweep')];q.stood=true
 actB(g,'stand');actB(g,'next');assert.equal(total(p),7);assert.equal(p.ashes.length,1)
})
test('deck unlocks, replacement run and higher difficulty gate',()=>{
 const m=profile();begin(m,'C',0,9);assert.equal(m.run,null)
 begin(m,'H',0,9);assert.ok(unlocked(m,'C'));assert.equal(m.run.money,250)
 begin(m,'C',1,9);assert.equal(m.run.key,'H')
 m.wins.H=1;m.wins.D=1;assert.ok(unlocked(m,'red'));assert.ok(unlocked(m,'sigH'))
 begin(m,'sigH',0,11);assert.ok(m.run.deck.some(c=>c.id==='blood'))
})
test('all special cards resolve a representative hit without invalid scores',()=>{
 assert.equal(tarots.length,44)
 for(const id of Object.keys(catalog)){
  const [g,p,q]=fixture();p.table=[{...plain(4),uid:91}];q.table=[{...plain(7),uid:92}]
  p.bin=[{...plain(2),uid:93}];p.draw.push({...card(id),uid:94,handy:false})
  actB(g,'hit')
  for(let i=0;g.b.pending&&i<6;i++)actB(g,'target',g.b.pending.options[0].key)
  assert.equal(g.b.pending,null,id)
  for(const a of [p,q])assert.ok(Number.isFinite(total(a))&&Number.isFinite(a.hp),id)
 }
})
test('reward reveal charged once, declining advances, inventory cannot be bought twice',()=>{
 const [g,p,q,m]=fixture();g.region='tavern';g.path=['bar','shop','manager'];g.step=0;q.hp=0
 act(m,'stand');assert.equal(g.phase,'reward');const cash=g.money
 act(m,'pick',3);assert.equal(g.phase,'reward');act(m,'reveal');act(m,'reveal');assert.equal(g.money,cash-21)
 act(m,'skip');act(m,'pick',0);assert.equal(g.phase,'eight')
 act(m,'buy',0);act(m,'buy',0);assert.equal(g.deck.length,14);assert.equal(g.money,cash-66)
})
test('all starting decks contain valid cards and five difficulty levels use actual turn order',()=>{
 const m=profile();m.starts=1;m.routes=['hope','despair']
 for(const k in decks)m.wins[k]=5
 for(const k in decks)for(let l=0;l<5;l++){
  begin(m,k,l,50);assert.equal(m.run.key,k);assert.ok(m.run.deck.every(c=>c.name&&Number.isFinite(c.v)))
  act(m,'pick',0);if(m.run.phase==='mark')act(m,'select',0);assert.equal(m.run.b.turn,l===4?0:1)
 }
})
test('four routes and All In reach endings, with saved choices through every transition',()=>{
 for(const lower of [0,1])for(const alt of [0,1])for(const level of [0,4]){
  let m=profile();m.wins.H=4;begin(m,'H',level,9876)
  for(let i=0;i<240&&m.run.phase!=='won';i++){
   m=JSON.parse(JSON.stringify(m));const g=m.run
   if(g.phase==='battle'){g.b.sides[1].hp=0;act(m,'stand')}
   else if(g.phase==='reward')act(m,'skip')
   else if(g.phase==='tarot'){act(m,'turn',0);act(m,'pick',0)}
   else if(g.phase==='mark')act(m,'select',0)
   else if(events[g.phase])act(m,'leave')
   else act(m,'pick',g.phase==='route'&&g.options.length>1?(g.depth===1?lower:alt):0)
  }
  assert.equal(m.run.phase,'won');assert.equal(m.run.depth,level===4?6:5)
  assert.ok(m.routes.includes(lower?(alt?'anxiety':'despair'):(alt?'apathy':'hope')))
 }
})
test('defeat and one-use revival are distinct',()=>{
 const [g,p,q,m]=fixture();p.hp=1;p.charms=['ankh'];q.stood=true;q.table=[plain(20)]
 act(m,'stand');assert.equal(p.hp,21);assert.deepEqual(p.charms,['brokenAnkh'])
 act(m,'next');p.hp=1;q.stood=true;q.table=[plain(20)];g.b.turn=0;act(m,'stand');assert.equal(g.phase,'lost')
})
