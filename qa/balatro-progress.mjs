import test from 'node:test'
import assert from 'node:assert/strict'
import * as P from '../dist/balatro-progress.mjs'
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
import * as D from '../dist/balatro-data.mjs'

const regular=(p=P.profile())=>E.start('red','',0,p)
const challenge=n=>E.start('red','',0,null,n)
test('last hand loss records once and resets only a pre-victory streak',()=>{
 for(const won of [false,true]){
  const s=regular()
  s.profile.streak=3;s.won=won;E.begin(s);s.left=1
  E.act(s,s.hand.slice(0,1))
  assert.equal(s.phase,'lost')
  const restored=JSON.parse(JSON.stringify(s))
  P.inspectRun(restored,E.size(restored))
  assert.equal(restored.profile.counts.losses,1)
  assert.equal(restored.profile.streak,won?3:0)
 }
})
function win(s){
 s.ante=8;s.blind=2;s.phase='cash';s.pay=[];E.cash(s)
 assert.equal(s.phase,'won')
}
test('fresh profile, legacy migration, discoveries and independent stake ladders',()=>{
 const p=P.profile()
 assert.deepEqual(P.deckOrder.filter(d=>!P.deckLock(p,d)),['red'])
 assert.throws(()=>E.start('blue','',0,p))
 assert.throws(()=>E.start('red','',1,p))
 const s=regular(p)
 Object.keys(D.jokers).slice(0,20).forEach(k=>P.discover(s,'joker',k))
 assert.equal(P.deckLock(p,'blue'),'')
 win(s)
 assert.equal(P.deckLock(p,'magic'),'')
 assert.equal(P.maxStake(p,'red'),1);assert.equal(P.maxStake(p,'blue'),0)
 assert.equal(P.lock(p,'joker','blueprint'),'')
 win(E.start('red','',1,p));assert.equal(P.deckLock(p,'zodiac'),'')
 const old=P.profile({winsByDeck:{blue:2},found:['brain']})
 assert.equal(old.stakes.blue,0);assert.equal(P.lock(old,'joker','brain'),'')
})
test('typed seeds do not grant discoveries, unlocks, wins or achievements',()=>{
 const p=P.profile(),before=structuredClone(p),s=E.start('red','SEED',0,p)
 E.begin(s);E.act(s,s.hand.slice(0,2));win(s)
 assert.deepEqual(p,before)
})
test('five winning decks open five challenges, distinct clears open the rest',()=>{
 const p=P.profile()
 assert.throws(()=>E.start('red','',0,p,1))
 for(const d of P.deckOrder.slice(0,5))p.stakes[d]=0
 assert.equal(P.challengeLimit(p),5)
 assert.throws(()=>E.start('red','',0,p,6))
 for(const i of [1,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]){
  const s=E.start('red','',0,p,i);E.begin(s);win(s)
  assert.equal(P.challengeLimit(p),Math.min(20,i+5))
  E.nextShop(s);assert.equal(s.phase,'won')
 }
 assert.equal(p.cleared.length,20);assert.deepEqual(p.seen,[])
 assert.deepEqual(p.awards,[22,23]);assert.deepEqual(p.unlocked,[])
})
test('challenge setups and restrictions survive save and restore',()=>{
 for(let i=1;i<=20;i++){
  const s=JSON.parse(JSON.stringify(challenge(i))),c=P.rules(s)
  assert.equal(s.cards.length,i===6?32:52)
  assert.deepEqual(s.j.map(a=>a.k),c.j||[])
  assert.equal(s.cards.filter(a=>a.e==='stone').length,i===9?12:0)
  assert.equal(s.cards.filter(a=>a.e==='glass').length,i===14?52:0)
  assert.equal(s.cards.filter(a=>a.seal==='red').length,i===10?52:0)
  if(i===2)assert.equal(s.cards.filter(S.face).length,24)
  for(const [t,ks] of Object.entries(c.ban||{}))for(const k of ks)assert.equal(P.allowed(s,t,k),false)
  E.begin(s)
  assert.equal(s.left,c.hands??4);assert.equal(s.dis,c.dis??3)
  assert.equal(s.hand.length,c.size??8)
  assert.equal(S.slots(s),(c.slots??5)+(c.negative?.length||0))
  assert.ok(E.act(s,s.hand.slice(0,1)).total>=0)
 }
})
test('challenge economy, permanent debuffs, fixed slots and forced glass breaks',()=>{
 const rich=challenge(3);E.begin(rich);rich.money=3
 assert.equal(E.act(rich,[rich.hand[0]]).total,3)
 const needle=challenge(18);E.begin(needle);E.act(needle,[needle.hand[0]],true);assert.equal(needle.money,9)
 const tax=challenge(7);tax.money=21;assert.equal(E.size(tax),6)
 const twice=challenge(10);E.begin(twice);const id=twice.hand[0]
 E.act(twice,[id]);assert.ok(S.dead(twice,E.cards(twice,[id])[0]))
 const fragile=challenge(14);E.begin(fragile);E.act(fragile,[fragile.hand[0]]);assert.equal(fragile.cards.length,51)
 const cast=challenge(11);cast.ante=4;cast.blind=2;cast.boss='club';cast.j=[{k:'joker',n:0,t:'joker'}]
 E.begin(cast);cast.level.fill(500);E.act(cast,[cast.hand[0]])
 assert.equal(S.slots(cast),0);assert.ok(cast.j[0].eternal)
 const inflation=challenge(12);inflation.phase='shop';inflation.money=50;inflation.goods=[{t:'planet',k:0},{t:'planet',k:1}]
 E.buy(inflation,'goods',0);assert.equal(E.price(inflation,inflation.goods[0]),4)
 for(const n of [1,6,19]){
  const s=challenge(n);s.money=50;E.begin(s);s.level.fill(30);E.act(s,[s.hand[0]])
  assert.equal(s.pay[0][1],n===6?3:0)
  if(n!==19){assert.equal(s.pay[1][1],0);assert.equal(s.pay[3][1],0)}
 }
})
test('locked and banned items stay out of shops, tags and packs',()=>{
 for(const s of [regular(),challenge(8),challenge(13),challenge(14),challenge(20)]){
  s.money=100000
  for(let n=0;n<36;n++){
   s.phase='cash';E.nextShop(s)
   assert.ok(P.allowed(s,'boss',s.boss))
   assert.ok(s.tags.every(k=>P.allowed(s,'tag',k)))
   if(s.voucher)assert.ok(P.allowed(s,'voucher',s.voucher))
   E.reroll(s)
   for(const a of s.goods){
    assert.ok(P.allowed(s,a.t,a.k))
    if(P.rules(s).noShop)assert.notEqual(a.t,'joker')
    if(s.challenge===8&&a.t==='joker')assert.ok(a.eternal)
   }
   while(s.packs.length){
    assert.ok(P.allowed(s,'pack',s.packs[0].k))
    E.buy(s,'packs',0)
    for(const a of s.pack.choices)assert.ok(P.allowed(s,a.t,a.k))
    E.take(s,-1)
   }
  }
 }
})
test('45 Joker conditions, 16 voucher upgrades and 31 achievements',()=>{
 assert.deepEqual([0,1,2,3].map(r=>Object.values(D.jokers).filter(a=>(a[4]||0)===r).length),[61,64,20,5])
 assert.equal(Object.keys(P.jokerGoals).length,45);assert.equal(Object.keys(P.voucherGoals).length,16);assert.equal(P.awards.length-1,31)
 const s=regular(),p=s.profile
 E.begin(s)
 const ids=s.hand.slice(0,5)
 E.cards(s,ids).forEach((c,i)=>Object.assign(c,{r:10+i,s:1}))
 E.act(s,ids,true);assert.equal(P.lock(p,'joker','brain'),'')
 p.counts.played=2499;E.act(s,[s.hand[0]])
 assert.equal(P.lock(p,'voucher','hand2'),'');assert.ok(p.awards.includes(7))
 s.cards.slice(0,5).forEach(c=>c.e='glass');P.inspectRun(s,8)
 assert.equal(P.lock(p,'joker','glass'),'')
})
test('shop prices, negative slots, copied triggers and disabling the Needle',()=>{
 const s=regular();assert.equal(E.price(s,{t:'card'}),1)
 s.v.push('sale');assert.equal(E.price(s,{t:'joker',k:'joker'}),1)
 s.j=[{k:'blueprint',n:0},{k:'burglar',n:0},{k:'lucha',n:0,t:'joker'}]
 s.blind=2;s.boss='needle';E.begin(s);assert.equal(s.left,7)
 E.sell(s,'j',2);assert.equal(s.left,10);assert.equal(E.target(s),300)
})
