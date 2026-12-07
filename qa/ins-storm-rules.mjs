import test from 'node:test'
import assert from 'node:assert/strict'
import * as G from '../dist/ins-game.mjs'
import * as B from '../dist/ins-battle.mjs'
import {skulls,belongs} from '../dist/ins-cards.mjs'
const game=seed=>G.challenge(seed,3,Object.keys(skulls),0,{...G.profile(),level:13},true)
function visit(g,kind){
 g.screen='map';g.step=0;g.path=[];g.rows=[[kind]];G.visit(g,0)
}
function board(){
 const g=game(10);B.fight(g)
 const b=g.b;b.me.fill(null);b.foe.fill(null);b.q.fill(null);b.remaining=[];b.scale=0
 return g
}
let uid=900
const unit=id=>({...B.card(id),hp:B.card(id).h,uid:uid++})
function finish(g){
 while(g.b.stage==='attack')B.tick(g)
}
test('every map path reaches the boss and displayed links match saved movement',()=>{
 const layouts=new Set()
 for(let seed=1;seed<=300;seed++){
  const g=JSON.parse(JSON.stringify(game(seed)))
  assert.deepEqual(g.rows[0],['trade'])
  assert.deepEqual(g.rows.at(-1),['boss'])
  assert.ok(!g.rows.flat().some(x=>['paint','merge','bone'].includes(x)))
  layouts.add(JSON.stringify(g.edges))
  for(const [r,edges] of g.edges.entries()){
   const next=g.rows[r+1]
   assert.equal(new Set(edges.flat()).size,next.length)
   for(const [i,links] of edges.entries()){
    assert.ok(links.length)
    if(i)assert.ok(Math.max(...edges[i-1])<=Math.min(...links))
    g.step=r+1;g.path=[i]
    next.forEach((_,j)=>assert.equal(G.accessible(g,j),links.includes(j)))
   }
  }
 }
 assert.ok(layouts.size>100)
 const old=game(1);delete old.edges;old.rows=[['pick','bag'],['fire','wood']];old.step=1;old.path=[0]
 assert.ok(G.accessible(old,1))
})
test('peltless visit pays once, exchanging the last pelt does not pay',()=>{
 const g=game(1);G.visit(g,0)
 assert.deepEqual([g.event.options.length,g.event.wolves.length,g.event.rares.length],[8,8,4])
 G.choose(g,0);G.choose(g,0);G.leave(g);assert.equal(g.money,0)
 visit(g,'trade');assert.equal(g.money,5);assert.equal(g.screen,'map')
})
test('prospecting is committed before the rock choice and cannot be skipped',()=>{
 const seen=new Set()
 for(let i=1;i<=100;i++){
  const g=game(i);visit(g,'prospect');G.leave(g)
  const [c,a,b]=g.event.options
  assert.deepEqual(c,a);assert.deepEqual(c,b);seen.add(c.id)
  assert.ok(c.id==='gold'||belongs(c,'곤충')&&c.extra.length===1)
  G.choose(g,i%3);assert.equal(g.deck.at(-1).id,c.id)
 }
 assert.ok(seen.has('gold')&&seen.size>3)
})
test('trial counts variable power and gives two distinct additional marks',()=>{
 const g=game(3),d=['ant','ant','hand'].map(B.card)
 assert.ok(G.passed(g,'힘',d));g.deck=d
 visit(g,'trial');g.event.options=['힘'];G.choose(g,0)
 assert.equal(g.event.kind,'pick')
 for(const c of g.event.options)assert.equal(new Set(c.extra).size,2)
 visit(g,'fire');assert.equal(g.event.stat,'h')
 g.event.stat='p';assert.deepEqual(G.candidates(g),[])
})
test('a queued cub attacks before growing, including after a mid-attack reload',()=>{
 const g=board(),b=g.b;b.q[1]=unit('pup');b.remaining=[['wolf']]
 B.bell(g);while(b.sideTurn==='me')B.tick(g)
 assert.equal(b.foe[1].id,'pup');assert.ok(b.q.some(c=>c?.id==='wolf'))
 const saved=JSON.parse(JSON.stringify(g));finish(saved);finish(g)
 assert.equal(b.scale,-1);assert.equal(saved.b.scale,-1);assert.deepEqual(saved.b.q,b.q)
 B.draw(g,'side');B.bell(g);finish(g);assert.equal(b.foe[1].id,'wolf')
})
test('ordinary Angler waits until after attack and cannot steal a killed target',()=>{
 const g=board(),b=g.b;g.order[0]=1;b.boss=true;b.opponentTurns=1
 b.me[0]=unit('sq');b.last=b.me[0].uid;b.q[0]=unit('wolf')
 B.bell(g);finish(g);assert.equal(b.foe[0].id,'wolf');assert.equal(b.me[0],null)
})
test('scissors and skinning reject the mule, wolf and common pelts differ',()=>{
 const g=board(),b=g.b;g.items=['skin','cut'];b.foe[0]=unit('mule')
 assert.ok(!B.item(g,0,0)&&!B.item(g,1,0));assert.equal(g.items.length,2)
 b.foe[0]=unit('wolf');B.item(g,0,0);assert.equal(b.hand.at(-1).id,'pelt')
 g.items=['skin'];b.foe[0]=unit('bear');B.item(g,0,0);assert.equal(b.hand.at(-1).id,'hide')
})
test('fan follows existing creatures but excludes later plays',()=>{
 const g=board(),b=g.b;g.items=['fan'];b.me[0]=unit('wolf');B.item(g,0)
 b.me[1]=unit('wolf');b.foe[0]=unit('rock');b.foe[1]=unit('rock')
 B.bell(g);finish(g);assert.equal(b.scale,3)
})
test('starvation opens a non-leaping lane even on a full wall',()=>{
 const g=board(),b=g.b;b.foe=b.foe.map(()=>unit('bear'));b.deck=[];b.side=0;b.skip=true
 B.bell(g);finish(g)
 const star=b.foe.find(c=>c.id==='star')
 assert.equal(star.p,1);assert.ok(!B.has(star,'leap'));assert.equal(b.scale,0)
})
test('fifth starvation flies and ninth also tips the scale',()=>{
 for(const n of [4,5,8,9]){
  const g=board(),b=g.b;b.starve=n-1;b.deck=[];b.side=0;b.skip=true
  B.bell(g);finish(g)
  assert.equal(B.has(b.foe[0],'fly'),n>=5);assert.equal(b.scale,n>=9?-1:0)
 }
})
test('a giant strikes submerged cards too, and those blows reach the scale',()=>{
 const g=board(),b=g.b
 b.foe[0]=unit('limoncello');b.foe[0].p=7
 b.me[0]=unit('aqua');b.me[1]=unit('rabbit');b.me[2]=unit('aqua')
 b.stage='attack';b.sideTurn='foe';b.lane=0
 for(let n=0;n<8&&b.sideTurn==='foe'&&b.stage==='attack';n++)B.tick(g)
 assert.equal(b.me[1],null)
 assert.ok(b.scale<=-14||b.result==='loss')
})
