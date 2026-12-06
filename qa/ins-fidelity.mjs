import test from 'node:test'
import assert from 'node:assert/strict'
import * as B from '../dist/ins-battle.mjs'
import * as G from '../dist/ins-game.mjs'
import * as X from '../dist/ins-explore.mjs'
import * as E from '../dist/ins-encounters.mjs'
import {cards} from '../dist/ins-cards.mjs'
let serial=500
test('the Trapper sells the skinning item only once per run, even at later shops',()=>{
 const g=G.challenge(1,0,[]);g.money=21;g.items=[];g.event={kind:'shop'}
 assert.ok(G.buySkin(g));g.items=[];g.zone++;g.event={kind:'shop'}
 assert.equal(G.buySkin(g),false);assert.equal(g.money,14)
})
const u=(id,o={})=>({...B.card(id),hp:cards[id].h,uid:++serial,...o})
function game(act,z){
 const g=G.fresh(42)
 if(act===2){g.meta.film=true;G.photograph(g);G.starter(g,2)}
 if(act===3)G.factory(g)
 g.zone=z;B.fight(g,true)
 const b=g.b
 b.me.fill(null);b.foe.fill(null);b.q.fill(null);b.remaining=[]
 return g
}
function turn(g){
 if(g.b.stage==='draw')B.draw(g,g.b.side?'side':'deck')
 assert.ok(B.bell(g))
 for(let i=0;i<32&&g.b.stage==='attack'&&!B.pending(g.b);i++)B.tick(g)
}
test('all scripted cards exist at every rating, including quiet turns and upgrades',()=>{
 assert.equal(Object.keys(E.scripts).length,24)
 for(const [id,s] of Object.entries(E.scripts)){
  for(let d=1;d<=20;d++)for(const x of E.waves(id,d).flat())assert.ok(cards[x],id+' '+x)
  for(const x of s.alts)assert.ok(cards[x],x)
 }
 assert.deepEqual(E.waves('royal',20).flat(),['sailor','sailor','parrot','sailor','parrot'])
 assert.deepEqual(E.waves('angler',14).slice(0,5),[['fish'],['shark'],['fish'],[],[]])
 assert.deepEqual(E.waves('miner',16)[4],['bear'])
 assert.deepEqual(E.waves('turtles',6)[0],['flyingAnt'])
 assert.deepEqual(E.waves('turtles',10)[0],['flyingAnt','mud'])
})
test('all percentage gates use original slot indices and exact integer boundaries',()=>{
 for(const [id,s] of Object.entries(E.scripts)){
  for(const [t,row] of s.turns.entries())for(const [i,c] of row.entries()){
   if(!c.chance)continue
   const d=Math.max(1,c.min),slot=row.slice(0,i).filter(x=>x.min<=d&&d<=x.max).length
   let n=0
   for(let r=0;r<100;r++)if(E.waves(id,d,k=>k===100?r:0,['replacement'])[t][slot]==='replacement')n++
   assert.equal(n,c.chance,id+' '+t+' '+i)
  }
 }
})
test('regional draws follow the shuffled area, without repeating a script',()=>{
 const g=G.challenge(14,0,['hard','hard2']);g.order=[1,2,0,3]
 assert.deepEqual(E.candidates(g),['skinks','ants','bees','dive','reptiles','turtles'])
 const seen=new Set()
 for(const step of [2,5,8]){g.step=step;B.fight(g);seen.add(g.b.script);assert.ok(!E.candidates(g).includes(g.b.script))}
 assert.equal(seen.size,3);assert.equal(g.b.rating,4)
})
test('tier, map row and independent skulls determine difficulty even with shuffled bosses',()=>{
 for(const zone of [0,1,2])for(const n of [0,1,2]){
  const g=G.challenge(33,0,['hard','hard2'].slice(0,n))
  g.zone=zone;g.order=[2,0,1,3]
  assert.deepEqual([2,5,8,10].map(step=>{g.step=step;return E.rating(g,step===10)}),[0,1,2,3].map(d=>d+zone*6+n))
  g.zone=3;assert.equal(E.rating(g,true),18+n)
 }
})
test('node rolls survive saves and unrelated RNG, skip visited scripts and support old saves',()=>{
 const a=G.challenge(123,0);a.step=5;a.path=[0,0,0,0,0,1]
 const order=a.nodes[5][1]
 assert.deepEqual([...order].sort(),E.regionalPool(a).sort())
 a.seenBattles={0:[order[0]]}
 const b=JSON.parse(JSON.stringify(a));B.rand(b,999)
 B.fight(a);B.fight(b)
 assert.equal(a.b.script,order[1]);assert.equal(a.b.script,b.b.script)
 delete b.nodes;b.seenBattles[0]=order.slice();B.fight(b)
 assert.deepEqual(b.seenBattles[0],[b.b.script])
})
test('an hourglass delays the hook, including its preview and saved target',()=>{
 let g=game(1,1);g.b.turn=2;g.b.me[1]=u('rock')
 g.items=['skip'];B.item(g,0);assert.equal(B.bossAction(g),'')
 turn(g);assert.equal(B.bossAction(g),'hook')
 B.draw(g,'side');B.bell(g)
 while(g.b.sideTurn==='me')B.tick(g)
 g=JSON.parse(JSON.stringify(g))
 assert.equal(g.b.hookTarget,g.b.me[1].uid)
 while(g.b.stage==='attack')B.tick(g)
 assert.equal(g.b.foe[1].id,'rock')
})
test('Leshy cycles masks on opponent opportunities and cannot attack with a newly stolen card',()=>{
 const g=game(1,3),b=g.b
 assert.deepEqual(Array.from({length:8},(_,i)=>{b.opponentTurns=i;return B.bossAction(g)}),['','gold','','hook','','trade','','gold'])
 b.opponentTurns=3;b.phase=2;b.me[2]=u('wolf');turn(g)
 assert.equal(b.scale,3);assert.equal(b.foe[2].id,'wolf')
 b.phase=3;b.opponentTurns=5;assert.equal(B.bossAction(g),'')
})
test('quills alternate through the fatal hit, cancel later strikes and never hit the replacement',()=>{
 const g=game(1,0),b=g.b
 b.me[1]=u('stoat',{hp:2,s:['prick','twice']})
 b.foe[1]=u('stoat',{hp:2,s:['prick']})
 b.hand=[u('maggot',{s:['corpseEat']})]
 B.bell(g);B.tick(g);B.tick(g)
 assert.equal(b.foe[1],null);assert.equal(b.me[1].id,'maggot');assert.equal(b.scale,0)
})
test('armor blocks the first quill and bees trigger, then venom kills the attacker',()=>{
 const g=game(1,0),b=g.b
 b.me[0]=u('bear',{s:['twice']});b.foe[0]=u('rock',{s:['armor','prick','lethal'],shield:true})
 B.bell(g);B.tick(g)
 assert.equal(b.foe[0].hp,1);assert.equal(b.me[0],null)
 const h=game(1,0),a=h.b
 a.me[0]=u('rock',{s:['armor','bees','prick'],shield:true});a.foe[0]=u('stoat')
 const n=a.hand.length;turn(h)
 assert.equal(a.hand.length,n);assert.equal(a.foe[0].hp,a.foe[0].h)
 turn(h);assert.equal(a.hand.at(-1).id,'bee')
})
test('a dying sentry cannot fire its second shot after lethal retaliation',()=>{
 const g=game(1,0),b=g.b
 b.me[0]=u('rock',{s:['move','prick','lethal']})
 b.foe[1]=u('rock',{s:['sentry','sentry']})
 turn(g);assert.equal(b.me[1].hp,4);assert.equal(b.foe[1],null)
})
test('the Angler steals after combat, so the stolen attacker cannot hit twice',()=>{
 const g=game(1,1),b=g.b;b.turn=2;b.me[1]=u('wolf');b.last=b.me[1].uid
 turn(g);assert.equal(b.scale,3);assert.equal(b.foe[1].id,'wolf')
})
test('two natural draws precede the conditional final card, including small decks',()=>{
 const g=G.challenge(21,3,['aqua'])
 g.deck=['wolf','bear','stoat','elk','worm'].map(B.card)
 const natural=B.shuffle({...g},g.deck)
 B.fight(g)
 assert.deepEqual(g.b.hand.slice(0,3).map(x=>x.id),['aqua',...natural.slice(0,2).map(x=>x.id)])
 assert.ok(g.b.hand.some(x=>x.cost==='b1'))
 assert.deepEqual([...g.b.hand.slice(1),...g.b.deck].map(x=>x.id).sort(),g.deck.map(x=>x.id).sort())
 g.deck=[B.card('wolf')];B.fight(g);assert.equal(g.b.hand.length,2)
})
test('free fodder changes the blood limit, pelts do not, disguised Ijiraq counts as free',()=>{
 const deck=['bear','wolf','stoat'].map(B.card),sq=B.card('sq')
 assert.equal(B.fairIndex(deck,[sq,B.card('hide')]),2)
 assert.equal(B.fairIndex(deck,[sq,B.card('geck')]),1)
 assert.equal(B.fairIndex(deck,[sq,{...B.card('bear'),disguise:true}]),1)
 assert.equal(B.fairIndex(deck,[sq,B.card('geck'),B.card('wolf')]),0)
 assert.equal(B.fairIndex([B.card('hide'),B.card('geck')],[sq]),0)
})
test('opening checks use brittle fodder, energy and provided gem colors',()=>{
 const deck=[B.card('bear'),{cost:'n1'}, {cost:'e2'}, {cost:'blue+green'}]
 assert.equal(B.fairIndex(deck,[{cost:'-',s:['brittle']}]),1)
 assert.equal(B.fairIndex(deck,[]),2)
 assert.equal(B.fairIndex([deck[0],deck[3]],[{cost:'-',s:['blue','green']}]),1)
 assert.equal(B.fairIndex([deck[0],deck[3]],[{cost:'-',s:['blue']}]),0)
})
test('boss Smoke is excluded from fair hand and first-map utility restrictions persist',()=>{
 for(let seed=1;seed<=80;seed++){
  const g=G.challenge(seed,0)
  assert.ok(!g.rows.flat().some(x=>['paint','merge','bone'].includes(x)))
  g.deck=['bear','wolf','wolf','wolf','stoat'].map(B.card)
  B.fight(g,true)
  assert.equal(g.b.hand[0].id,'smoke')
  assert.ok(g.b.hand.some(x=>x.id==='stoat'))
 }
})
test('Trapper starts with two frogs, bear challenge replaces trade with eight untribed bears',()=>{
 const g=G.challenge(3,0,['bears','bossTotems']);g.order=[2,0,1,3];B.fight(g,true)
 assert.deepEqual(g.b.foe.map(c=>c?.id),['frog',undefined,'frog','trap'])
 g.items=['tooth'];g.b.scale=4;B.item(g,0)
 assert.ok(!g.b.trade)
 for(const c of [...g.b.foe,...g.b.q]){assert.equal(c.id,'bear');assert.deepEqual(c.s,['leap'])}
})
test('third-map Angler queues sharks instead of further buckets',()=>{
 const g=G.challenge(3,0);g.order=[0,2,1,3];g.zone=2;B.fight(g,true)
 assert.equal(g.b.foe.filter(c=>c?.id==='bait').length,2)
 g.items=['tooth'];g.b.scale=4;B.item(g,0)
 assert.ok(!g.b.remaining.flat().includes('bait'))
 assert.ok(g.b.remaining.flat().includes('shark'))
})
test('a freshly released shark can be hit by the next strike',()=>{
 const g=game(1,1),b=g.b;b.foe[1]=u('bait');b.me[1]=u('dire')
 turn(g);assert.equal(b.foe[1],null);assert.equal(b.scale,0)
})
test('a latch interrupts double strike, then resumes from a JSON save',()=>{
 let g=game(3,2);B.setRule(g,'turn','battery')
 g.b.me[2]=u('dire');g.b.foe[2]=u('latchShield',{hp:1})
 turn(g);assert.equal(B.pending(g.b),'armor');assert.equal(g.b.scale,0)
 g=JSON.parse(JSON.stringify(g));B.resolve(g,'me',2)
 while(g.b.stage==='attack')B.tick(g)
 assert.equal(g.b.scale,2);assert.ok(g.b.me[2].shield)
})
test('an undying creature regains its consumed tail and armor',()=>{
 const g=game(2,1),b=g.b
 b.me[0]=u('lizard',{s:['tail','armor','undying'],shield:true})
 b.foe[0]=u('wolf');b.foe[1]=u('wolf')
 turn(g);B.draw(g,'deck');B.hammer(g,1)
 const c=b.hand.at(-1);assert.ok(c.shield&&B.has(c,'tail'))
})
test('Grimora returns a dead enemy to the queue after two turns',()=>{
 const g=game(2,1),b=g.b;b.foe[0]=u('sk');b.me[0]=u('stoat')
 turn(g);assert.equal(b.graves.length,1);turn(g);assert.equal(b.q[0].id,'sk')
})
test('P03 scans the player only and preserves occupied opposing lanes',()=>{
 const g=game(2,2),b=g.b;b.foe[0]=u('bear');b.me[2]=u('wolf')
 b.scale=4;g.items=['tooth'];B.item(g,0)
 assert.deepEqual(b.foe.map(x=>x.id),['bear','wolf','wolf','wolf'])
})
test('actual gem chain opens the right drawer only after repositioning',()=>{
 const g=G.fresh(4);G.factory(g);X.walk(g,'lab');X.walk(g,'boxes')
 assert.equal(X.task(g,'wizard','check'),false)
 assert.equal(X.slide(g,'wizard',3,2,1),false)
 X.slide(g,'wizard',2,0,1)
 assert.equal(X.boxDamage(g,'wizard'),5);assert.ok(X.task(g,'wizard','check'))
 assert.equal(g.deck.at(-1).id,'wiz')
})
test('printer checks cost, stats and ordered marks on a crafted card',()=>{
 const g=G.fresh(4);G.factory(g);X.walk(g,'lab')
 for(const a of X.terminals){
  a.tiles.forEach((_,i)=>{if(a.mask>>i&1)X.task(g,'power',i)})
  assert.ok(X.task(g,'power','check'))
 }
 X.walk(g,'printer');assert.equal(X.task(g,'print'),false)
 g.money=6
 const design={source:2,energy:2,p:1,h:1,name:'인쇄',mark:'sniper',second:'annoy'}
 assert.ok(G.buildBot(g,design));assert.equal(X.task(g,'print'),false)
 assert.ok(G.buildBot(g,{...design,mark:'annoy',second:'sniper'}))
 assert.ok(X.task(g,'print'))
})
test('the two tentacles award a single Kraken in either visit order',()=>{
 for(const order of [['dock','bath'],['bath','dock']]){
  const g=G.fresh(4);g.meta.film=true;G.photograph(g);G.starter(g,2)
  for(const at of order){X.state(g).at=at;const id=at==='dock'?'tentacle':'bath';assert.ok(X.task(g,id));assert.equal(X.task(g,id),false)}
  assert.equal(g.reserve.filter(c=>c.id==='kraken').length,1)
 }
})
