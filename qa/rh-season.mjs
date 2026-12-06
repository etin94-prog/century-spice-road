import assert from 'node:assert/strict'
import * as G from '../dist/rh-game.mjs'
import {score} from '../dist/rh-data.mjs'
assert.deepEqual(Array.from({length:9},(_,i)=>G.goGold(i)),[0,1,2,5,8,14,17,20,23])
assert.equal(G.upgradePrice({...G.profile(),up:{cash:1}},'cash'),1)
for(const floor of [0,6,10]){
 const p=G.profile(),r=G.start(p,floor,82)
 for(let m=1;m<=12;m+=3){
  r.round=m;G.deal(r)
  const forecast=G.embargo(r)
  assert.equal(forecast.length,floor>=6&&m<10?2:1)
  r.seed+=812;r.round+=2;G.deal(r)
  assert.deepEqual(r.bans,forecast)
  assert.deepEqual(G.embargo(JSON.parse(JSON.stringify(r))),forecast)
 }
}
for(const round of [1,3,6,9,12,13]){
 const p=G.profile(),r=G.start(p,10,3)
 Object.assign(r,{round,coupon:true,phase:'decision',won:[]})
 G.decide(p,false)
 assert.equal(r.report.coupon,round===1)
 assert.equal(r.coupon,round!==1)
}
const p=G.profile(),r=G.start(p,0,222)
r.go=2;r.gold=0;assert.equal(G.goldPreview(r).total,6)
r.gold=60;assert.equal(G.goldPreview(r).interest,2)
r.up.cap=2;assert.equal(G.goldPreview(r).interest,4)
assert(G.rewardChance(5)>G.rewardChance(1))
let packs=0,gifts=0
for(let seed=1;seed<=120;seed++){
 const q=G.profile(),s=G.start(q,0,seed)
 s.phase='report';s.go=3;G.rewards(s)
 const gift=s.monthly
 s.passGift=seed%2===0
 G.reward(s,'skip')
 if(gift){gifts++;assert.equal(s.relics.includes(gift),!s.passGift)}
 for(const o of s.offers.filter(o=>o.type==='pack')){
  packs++;assert.equal(o.was||o.price,4);assert.equal(new Set(o.cards).size,5)
 }
}
assert(packs>0&&gifts>0&&gifts<120)
const cards=(...ns)=>ns.map(n=>({n,id:++r.uid}))
r.gold=17;G.deal(r);r.gold+=4;r.hand=cards(0);r.field=cards(4);r.stock=cards(8)
G.play(r,r.hand[0].id);while(r.phase==='resolve')G.advance(p)
assert(r.report.nagari);assert.equal(r.gold,17);assert.equal(r.report.forfeited,4)
// A newly activated multiplier counts even when its card family is embargoed.
G.deal(r);G.award(r,'brightDouble')
r.bans=['bright'];r.won=cards(1,5,9,0,8,28);r.hand=cards(44,12);r.field=cards(46);r.stock=cards(20)
r.phase='decision';assert.equal(score(r).base,6);G.decide(p,true)
r.queue=[];G.advance(p);G.play(r,r.hand[0].id);while(r.phase==='resolve')G.advance(p)
assert.equal(r.phase,'decision');assert.equal(score(r).total,24)
console.log('Season notices, coupons, rewards, pack sizes, forfeiture and multiplier regression passed')
