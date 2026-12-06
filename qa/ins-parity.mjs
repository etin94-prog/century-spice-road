import test from 'node:test'
import assert from 'node:assert/strict'
import * as B from '../dist/ins-battle.mjs'
import * as C from '../dist/ins-cards.mjs'
import * as G from '../dist/ins-game.mjs'
import * as X from '../dist/ins-explore.mjs'
const copy=x=>JSON.parse(JSON.stringify(x))
let uid=1000
const u=(id,o={})=>({...B.card(id),hp:C.cards[id].h,uid:uid++,...o})
function board(z=0,flags=[],act=1){
 const g=act===1?G.challenge(54,0,flags):G.fresh(54)
 if(act===3)G.factory(g)
 if(act===2){g.meta.film=true;G.photograph(g);G.starter(g,2)}
 g.order=[0,1,2,3];g.zone=z;B.fight(g,true)
 return g
}
function phase(g){
 g.items=['tooth'];g.b.scale=4;g.b.stage='play'
 assert.ok(B.item(g,0))
}
function attack(g){
 assert.ok(B.bell(g))
 for(let k=0;k<40&&g.b.stage==='attack'&&!B.pending(g.b);k++)B.tick(g)
}
test('15 skulls, double difficulty, all 12 unlock thresholds and ranked Skull Storm',()=>{
 const all=Object.keys(C.skulls)
 assert.equal(all.length,15);assert.equal(G.score(all),250)
 assert.equal(G.score(['hard','hard2','hard']),30)
 assert.equal(G.challenge(1,0,['royal'],0,G.profile(),true),null)
 assert.equal(G.challenge(1,7,[],0,G.profile(),true),null)
 let p=G.profile()
 for(let l=1;l<=13;l++){
  const flags=all.filter(k=>C.skulls[k][0]<=l)
  const g=G.challenge(l,0,flags,0,copy(p),true)
  assert.ok(G.score(flags)>=G.goal(l))
  g.zone=3;B.fight(g,true);g.b.result='win';G.settle(g)
  p=copy(g.profile);assert.equal(p.level,Math.min(13,l+1))
 }
 assert.equal(p.wins,13);assert.ok(p.storm);assert.equal(p.best,250)
 for(const ranked of [true,false]){
  const g=G.challenge(1,0,ranked?[]:all,0,G.profile(),ranked)
  g.zone=3;B.fight(g,true);g.b.result='win';G.settle(g)
  assert.equal(g.profile.level,1);assert.equal(g.profile.storm,false)
 }
})
test('challenge switches affect inventory, price, enemies, start cards and bear wall',()=>{
 const g=board(0,Object.keys(C.skulls)),b=g.b
 assert.equal(g.clover,false);assert.deepEqual(g.items,['sq','tooth'])
 assert.equal(G.price(g,0),4);assert.equal(g.lives,1);assert.equal(b.scale,-1)
 assert.equal(b.difficulty,2);assert.ok(b.elite);assert.ok(b.hand.some(x=>x.id==='aqua'))
 assert.ok(g.deck.every(x=>B.has(x,'annoy')))
 assert.ok(b.q.some(x=>B.has(x,g.enemySig)))
 phase(g);assert.ok([...b.foe,...b.q].every(x=>x.id==='bear'&&B.has(x,'leap')))
})
test('Royal telegraphs, resolves damage on both sides and switches to the ship',()=>{
 let g=board(3,['royal']),b=g.b
 assert.equal(b.lives,3);assert.equal(b.foe[0].hp,8);assert.equal(b.foe[3].hp,8)
 attack(g);assert.equal(b.targets.length,2)
 g=copy(g);b=g.b
 for(const [t,i] of b.targets)b[t][i]=u('rock',{h:20,hp:20})
 b.scale=3 // Survive the now immediate attacks while checking the volley.
 B.draw(g,'side');attack(g)
 assert.equal(b.log.filter(x=>x.includes('열에 10 피해')).length,2)
 const n=b.hand.length;phase(g);assert.equal(b.hand.length,n+4)
 phase(g);assert.deepEqual(b.targets,[]);assert.equal(b.foe[0].id,'limoncello')
 assert.equal(b.foe[0].hp,80);assert.equal(B.power(b,'foe',0),2)
 g.items=['cut'];assert.equal(B.item(g,0,0),false)
 b.me=[null,null,null,u('wolf',{p:10,s:['lethal']})]
 assert.ok(B.bell(g));for(let j=0;j<4;j++)B.tick(g)
 assert.equal(b.foe[0].hp,70);assert.equal(b.me.filter(x=>x?.id==='sailor').length,0)
 while(b.stage==='attack')B.tick(g)
 assert.equal(b.me.filter(x=>x?.id==='sailor').length,0)
 b.me[3]=u('bear',{p:5});B.draw(g,'side');attack(g)
 assert.equal(b.foe[0].hp,65)
 assert.equal(b.me.filter(x=>x?.id==='sailor').length,3)
})
test('sniper chooses six targets independently, including repeats and empty lanes, across save',()=>{
 let g=board(),b=g.b
 b.foe.fill(null);b.me[1]=u('sniper',{s:['split','tri','twice','sniper']})
 attack(g);assert.equal(b.aiming.left,6)
 for(const i of [0,0,1,2,3,3]){
  g=copy(g);assert.equal(B.pending(g.b),'aim');assert.ok(B.resolve(g,'foe',i))
 }
 assert.equal(g.b.scale,6);assert.equal(B.pending(g.b),null)
})
test('moving into a double sentry consumes armor then applies venom',()=>{
 const g=board(),b=g.b
 b.me[0]=u('pup',{p:0,s:['move','armor'],shield:true})
 b.foe[1]=u('drone',{s:['sentry','sentry','lethal']})
 attack(g);assert.equal(b.me[1],null);assert.equal(b.bones,1)
})
test('Angler displaces the opposing card into the queue to steal the last play',()=>{
 const g=board(1),b=g.b
 b.turn=2;b.me[2]=u('rock');b.last=b.me[2].uid;b.foe[2]=u('fish')
 attack(g);assert.equal(b.foe[2].id,'rock');assert.equal(b.q[2].id,'fish')
})
test('Grimora returns free 0/1 copies, Leshy gives five matching photographs',()=>{
 const g=board(1,[],2);g.b.me[2]=u('wolf');phase(g)
 assert.deepEqual(['cost','p','hp'].map(k=>g.b.hand.at(-1)[k]),['-',0,1])
 const h=board(0,[],2);h.b.photos=['goat','bear','mantis'].map(x=>u(x));phase(h)
 assert.ok(h.b.hand.slice(-5).every(c=>c.cost==='b1'&&c.p===4&&B.has(c,'split')))
})
test('Archivist opens virtual files on death and bases the hostage on age',()=>{
 let g=board(1,[],3);g.b.me[2]=u('wolf')
 attack(g);assert.equal(B.pending(g.b),'size')
 g=copy(g);assert.ok(B.resolve(g,'choice',4))
 while(g.b.stage==='attack')B.tick(g)
 assert.equal(B.pending(g.b),'age');B.resolve(g,'choice',2)
 assert.equal(g.b.hand.at(-1).p,2);assert.ok(g.b.hand.at(-1).captive)
})
test('camera restores the board independently of the hand and snapshot',()=>{
 const g=board(0,[],3),b=g.b
 b.me[0]=u('wolf');B.resolve(g,'choice',1);b.me.fill(null);attack(g)
 assert.equal(B.pending(b),'camera');B.resolve(g,'choice',2)
 assert.equal(b.me[0].hp,2);assert.equal(b.photo,undefined)
})
test('custom rules trigger, persist and request a third rule after phase two',()=>{
 const g=board(2,[],3),b=g.b
 assert.ok(B.setRule(g,'death','gift'))
 b.me[0]=u('bot');const n=b.hand.length;B.hammer(g,0);assert.equal(b.hand.length,n+1)
 phase(g);assert.ok(B.setRule(g,'turn','battery'))
 for(let j=0;j<3;j++){b.foe.fill(null);b.q.fill(null);b.stage='play';attack(g)}
 assert.ok(b.ruleChoice);assert.ok(B.setRule(g,'play','pulse'));assert.equal(b.custom.length,3)
})
test('Golly exchanges a designed bot locally after clearing the board',()=>{
 const g=board(3,[],3);g.b.me[0]=u('wolf');phase(g)
 assert.ok(!g.b.me.some(Boolean));B.resolve(g,'choice',1);B.resolve(g,'choice',3)
 assert.ok(B.has(g.mailBot,'sentry'));assert.equal(g.b.hand.at(-1).p,2)
})
test('world locks, checkpoint recharge and recovery at the actual loss location',()=>{
 const g=G.fresh(42);G.factory(g)
 assert.ok(!X.walk(g,'bridge'));assert.ok(X.walk(g,'forest'))
 g.money=12;g.items=[];X.respawn(g)
 assert.equal(g.money,0);assert.equal(X.state(g).at,'hub')
 X.walk(g,'graves');assert.equal(g.money,0);X.walk(g,'hub');X.walk(g,'forest')
 assert.equal(g.money,12);assert.deepEqual(g.items,g.devices)
 g.progress[0]=2;X.walk(g,'marsh');X.walk(g,'studio')
 assert.ok(X.exits(g).some(x=>x.id==='hub'&&x.warp))
})
test('one-time puzzles survive saving, unlock tools, and never duplicate rewards',()=>{
 let g=G.fresh(42);G.factory(g);X.walk(g,'lab');X.walk(g,'boxes')
 X.slide(g,'remote',0,0,1);g=copy(g);X.slide(g,'remote',1,0,1);X.slide(g,'remote',1,3,-1);X.slide(g,'remote',2,3,-1)
 assert.equal(X.boxDamage(g,'remote'),5);assert.ok(X.task(g,'remote','check'))
 assert.ok(g.devices.includes('remote'));assert.equal(X.task(g,'remote',0),false)
})
test('abandoning the first map reduces pelts, actual losses restore both, practice preserves progress',()=>{
 let g=G.nextChallenge(1,0,[],null,true)
 g.profile.level=4
 g=G.nextChallenge(2,0,[],copy(g),true)
 assert.deepEqual(g.deck.slice(-2).map(x=>x.id),['bones','hide'])
 g=G.nextChallenge(3,0,[],copy(g),true)
 assert.equal(g.rows[0][0],'pick');assert.equal(g.deck.at(-1).id,'worm')
 g.screen='challengeLost'
 g=G.nextChallenge(4,7,['royal'],g,false)
 assert.equal(g.profile.level,4)
 g=G.nextChallenge(5,0,[],g,true)
 assert.deepEqual(g.deck.slice(-2).map(x=>x.id),['hide','hide'])
})
test('bleaching a giant removes its attack pattern but keeps its footprint and immunity to cutting',()=>{
 const g=board(3,['royal']);phase(g);phase(g)
 const b=g.b;g.items=['bleach','cut'];assert.ok(B.item(g,0))
 assert.ok(B.giant(b.foe[0]));assert.ok(!B.has(b.foe[0],'moon'));assert.equal(B.item(g,0,0),false)
 b.me[3]=u('wolf');attack(g)
 assert.equal(b.foe[0].hp,77);assert.equal(b.me[3].hp,2);assert.equal(b.scale,-2)
})
test('dam tokens inherit rabbit generation and worthy sacrifice on both sides',()=>{
 const g=board(),b=g.b
 b.hand=[u('beaver',{cost:'-',s:['dam','rabbit','blood']})]
 assert.ok(B.play(g,0,[],1))
 assert.equal(B.blood(b.me[0]),3);assert.equal(B.blood(b.me[2]),3)
 assert.equal(b.hand.filter(c=>c.id==='rabbit').length,3)
})
test('overclock removes just the chosen copy when it dies',()=>{
 const g=G.fresh(2);G.factory(g);g.deck=[B.card('gun'),B.card('gun')]
 G.upgrade(g,'overclock',0);B.fight(g)
 g.b.me[1]=u('gun',g.deck[0]);B.hammer(g,1)
 assert.equal(g.deck.length,1);assert.equal(g.deck[0].overclock,undefined)
})
test('every skull combination has additive points and only one reaches 250',()=>{
 const ids=Object.keys(C.skulls),scores=[0];let full=0
 for(let mask=1;mask<2**ids.length;mask++){
  const bit=31-Math.clz32(mask)
  const n=G.score(ids.filter((_,i)=>mask&(1<<i)))
  assert.equal(n,scores[mask^(1<<bit)]+C.skulls[ids[bit]][1])
  scores.push(n);if(n===250)full++
 }
 assert.equal(full,1)
})
