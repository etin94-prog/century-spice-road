import test from 'node:test'
import assert from 'node:assert/strict'
import * as G from '../dist/ins-game.mjs'
import * as B from '../dist/ins-battle.mjs'
import {cards,sig} from '../dist/ins-cards.mjs'
const unit=(id,p)=>({...B.card(id),hp:cards[id].h,...(p===undefined?{}:{p})})
function setup(z=0,boss=false){
 const g=G.fresh(77);g.meta.runs=3;g.zone=z;B.fight(g,boss)
 const b=g.b;b.me.fill(null);b.foe.fill(null);b.q.fill(null);b.remaining=[]
 return g
}
function turn(g){
 assert.ok(B.bell(g))
 let n=0
 while(g.b.stage==='attack'){B.tick(g);assert.ok(++n<20)}
}
test('catalog and sigil descriptions',()=>{
 for(const c of Object.values(cards))for(const s of c.s)assert.ok(sig[s],s)
})
test('opening, atomic sacrifices, bones and single draw',()=>{
 const g=setup(),b=g.b
 assert.equal(b.hand.length,4);assert.equal(b.side,9)
 assert.ok(B.play(g,0,[],0))
 b.hand.push(unit('wolf'))
 const snap=structuredClone(b)
 assert.equal(B.play(g,3,[0,0],0),false);assert.deepEqual(b,snap)
 assert.ok(B.play(g,b.hand.findIndex(c=>c.cost==='b1'),[0],0));assert.equal(b.bones,1)
 turn(g);assert.ok(B.draw(g,'side'));assert.equal(B.draw(g,'side'),false)
})
test('many lives needs a separate space and goat pays three',()=>{
 const g=setup(),b=g.b;b.me[0]=unit('cat');b.me[1]=unit('goat');b.hand=[unit('bear'),unit('stoat')]
 assert.ok(!B.play(g,1,[0],0));assert.ok(B.play(g,1,[0],2));assert.equal(b.bones,0)
 assert.ok(B.play(g,0,[1],1));assert.equal(b.bones,1)
})
test('overkill reaches the queue before surviving enemies advance and attack',()=>{
 const g=setup(),b=g.b;b.me[0]=unit('wolf');b.foe[0]=unit('sq');b.q[0]=unit('pup');b.q[1]=unit('wolf')
 turn(g);assert.equal(b.scale,-3);assert.equal(b.foe[0],null);assert.equal(b.foe[1].id,'wolf')
})
test('flying bypass, leap, thorns and split lanes',()=>{
 const g=setup(),b=g.b;b.me[0]=unit('raven');b.foe[0]=unit('pine');b.me[1]=unit('mantis');b.me[3]=unit('raven');b.foe[3]=unit('bull')
 turn(g);assert.equal(b.me[1],null);assert.equal(b.foe[3],null);assert.equal(b.scale,2)
})
test('all lanes count toward excess teeth before victory',()=>{
 const g=setup(),b=g.b;b.me[0]=unit('bear');b.me[1]=unit('bear');turn(g)
 assert.equal(b.result,'win');G.settle(g);assert.equal(g.money,3)
})
test('boss gold, bait, pelts, and early bear wall',()=>{
 for(const z of [0,1,2]){
  const g=setup(z,true),b=g.b;b.me[1]=unit('wolf',5);turn(g)
  assert.equal(b.phase,2);assert.equal(b.scale,0)
  if(z===0)assert.equal(b.me[1].id,'nugget')
  if(z===1)assert.equal(b.foe[1].id,'bait')
  if(z===2){assert.ok(b.trade);B.tradeBattle(g,'foe',0);assert.equal(b.foe[0],null);assert.ok(!b.trade)}
 }
 const g=setup(1,true);g.meta.runs=1;g.b.me[0]=unit('wolf',5);turn(g)
 assert.ok([...g.b.foe,...g.b.q].every(c=>c.id==='bear'&&B.has(c,'leap')))
})
test('Leshy third candle, moon covers every lane and venom works',()=>{
 const g=setup(3,true),b=g.b;b.me[1]=unit('wolf',6);turn(g)
 assert.equal(b.foe[1].id,'stump');B.draw(g,'side');b.me[2]=unit('wolf',6);turn(g)
 b.me[2]=null
 assert.equal(b.foe[0].hp,40);B.draw(g,'side');b.me[1]=unit('adder');turn(g)
 assert.equal(b.foe[0],null);assert.equal(b.scale,0)
})
test('snapshot in the middle of a turn resumes identically',()=>{
 const g=setup();g.b.me[1]=unit('mantis');B.bell(g);B.tick(g)
 const copy=JSON.parse(JSON.stringify(g))
 for(const x of [g,copy])while(x.b.stage==='attack')B.tick(x)
 assert.equal(JSON.stringify(g),JSON.stringify(copy))
})
test('death card persists, camera requires film',()=>{
 const g=setup();g.meta.runs=1;G.photograph(g);assert.equal(g.screen,'death')
 for(let i=0;i<4;i++)G.memorial(g,0,'여행자')
 G.restart(g);assert.equal(g.meta.dead[0].name,'여행자');assert.equal(g.meta.runs,2)
 g.meta.film=true;G.photograph(g);assert.equal(g.act,2)
})
test('mox presence and energy costs are enforced',()=>{
 const g=setup(),b=g.b;b.hand=[unit('mage'),unit('tank')]
 assert.ok(!B.play(g,0,[],1));b.me[0]=unit('green');assert.ok(B.play(g,0,[],1))
 assert.ok(!B.play(g,0,[],2));b.energy=5;assert.ok(B.play(g,0,[],2));assert.equal(b.energy,0)
})
test('unfinished boss accepts a new rule during second phase draw',()=>{
 const g=setup();G.factory(g);g.zone=2;B.fight(g,true)
 B.special(g,'battery');g.b.me[0]=unit('wolf',6);turn(g)
 assert.equal(g.b.stage,'draw');assert.ok(g.b.ruleChoice)
 B.special(g,'bones');assert.ok(!g.b.ruleChoice);assert.ok(B.draw(g,'deck'))
})
test('painting rewards require the depicted lanes and cannot be claimed twice',()=>{
 const g=setup(),b=g.b
 G.claimPainting(g);assert.ok(!g.clover)
 b.hand=[unit('sq'),unit('sq'),unit('stoat')]
 B.play(g,0,[],0);B.play(g,0,[],1);B.play(g,0,[1],2)
 assert.ok(g.meta.paintReady);G.claimPainting(g);G.claimPainting(g)
 assert.equal(g.meta.paint,1);assert.ok(g.clover)
})
test('bot design rejects excess spending without consuming currency or source',()=>{
 const g=setup();G.factory(g);g.money=3
 const d={source:0,energy:1,p:6,h:8,mark:'split',name:'봇'}
 assert.equal(G.buildBot(g,d),false);assert.equal(g.money,3);assert.equal(g.deck[0].id,'leapBot')
 assert.ok(G.buildBot(g,{...d,energy:4,p:1,h:1,mark:'fly'}));assert.equal(g.money,0)
})
test('altar transfers sigils and removes only the donor',()=>{
 const g=setup();g.deck=['mantis','wolf','bull'].map(B.card)
 g.event={kind:'altar',options:[]};G.choose(g,0);G.choose(g,1)
 assert.deepEqual(g.deck.map(x=>x.id),['wolf','bull']);assert.ok(B.has(g.deck[0],'split'))
})
test('ordinary defeat costs a candle and boss defeat starts a death card',()=>{
 const g=setup();g.b.result='loss';G.settle(g)
 assert.equal(g.lives,1);assert.equal(g.screen,'map')
 g.lives=2;B.fight(g,true);assert.equal(g.lives,1)
 g.b.result='loss';G.settle(g);assert.equal(g.screen,'death')
})

test('optional opening squirrel survives restart, preserves fair draw and does not enter challenges',()=>{
 const base=G.fresh(42),aid=G.fresh(42)
 aid.squirrelAid=true
 B.fight(base);B.fight(aid)
 assert.deepEqual(aid.b.hand.slice(0,-1),base.b.hand)
 assert.equal(aid.b.hand.at(-1).id,'sq')
 assert.equal(new Set(aid.b.hand.map(c=>c.uid)).size,aid.b.hand.length)
 G.restart(aid);assert.equal(aid.squirrelAid,true)
 const first=G.challenge(42,0,[]),second=structuredClone(first)
 aid.screen='lost';G.restart(aid,true);assert(!aid.comeback)
 aid.screen='lost';G.restart(aid,true);assert(aid.comeback)
 const regular=structuredClone(aid);delete regular.comeback
 B.fight(regular);B.fight(aid);assert.equal(aid.b.scale,regular.b.scale+1)
 G.restart(aid);assert(!aid.comeback)
 second.comeback=true
 second.squirrelAid=true
 B.fight(first);B.fight(second);assert.deepEqual(second.b.hand,first.b.hand)
})
