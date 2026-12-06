import assert from 'node:assert/strict'
import * as G from '../dist/rh-game.mjs'
import * as D from '../dist/rh-data.mjs'
import {strike} from '../dist/rh-sound.mjs'
const p=G.profile(),r=G.start(p,0,88)
const cs=(...ns)=>ns.map(n=>({n,id:++r.uid}))
const row=id=>D.combos(r).find(x=>x.id===id)
const finish=()=>{let n=0;while(r.phase==='resolve'&&n++<60)G.advance(p);assert(n<60)}
const turn=(hand,field,stock)=>{r.relics=[];r.floor=0;r.round=1;G.deal(r);r.hand=cs(...hand);r.field=cs(...field);r.stock=cs(...stock);r.won=[];r.end=false}
assert.deepEqual(D.rents,[1,3,6,6,20,24,48,90,180,180,360,360])
assert.equal(Object.keys(G.achievements).length,21)
r.floor=2;r.won=cs(0,8,40);assert.equal(row('bright').count,2.5);assert(!row('bright').done)
G.award(r,'early');assert.equal(row('bright').title,'비삼광');assert(row('bright').done)
G.award(r,'umbrella');assert.equal(row('bright').count,3)
r.won=cs(1,5,9);G.award(r,'ribbonPlus')
for(const v of [6,10,14,18]){assert.equal(row('hong').points,v);r.won.push(...cs(1))}
r.won=cs(1,1,1,1);assert.equal(row('hong').points,10)
G.award(r,'rainRibbon');r.won.push(...cs(5,42));assert(row('hong').done)
r.won=cs(4,12,41);G.award(r,'birds');G.award(r,'rainBird');assert(row('birds').done)
r.won=cs(8,32);r.bans=['열끗'];assert(row('flower').done);assert(!G.movableCup(r))
r.bans=['광'];assert(!row('flower').done);assert(G.movableCup(r))
r.bans=[];r.won=cs(52,53,53,54,55,55);assert(row('animal').done&&row('ribbon').done)
G.award(r,'earlyRibbon');G.award(r,'ribbonStack');const before=row('ribbon').points;r.won.push(...cs(54));assert.equal(row('ribbon').points-before,11)
r.won=cs(0,8,28,44);G.award(r,'brightDouble');assert.equal(D.score(r).mult,2)
r.won=cs(45);r.won[0].king=true;G.award(r,'paul');assert.equal(row('plain').count,4)
turn([0,1,2,4],[3],[8,16,20]);G.award(r,'shakePermit');const gold=r.gold;assert(G.shake(r,1));assert(!r.shake);assert(G.bomb(r,1));finish()
assert(r.shake&&r.swept);assert.equal(r.gold,gold+1);assert.equal(r.hand.filter(c=>c.n===57).length,2)
turn([0,4],[1],[2,20,21]);r.floor=1;G.award(r,'eye');assert(G.peek(r));assert(G.known(r));assert(G.peek(r,true));assert(!G.known(r));assert.equal(r.omen,2)
G.award(r,'scry');assert(G.peek(r));assert(G.peek(r,true));assert(G.peek(r,true));assert(!G.peek(r,true))
turn([0,4],[1,20],[8,21,22]);G.award(r,'late');G.play(r,r.hand[0].id);finish();assert.equal(r.fallen.length,0)
turn([0,4],[1,20,21],[8,22,23]);r.field[1].seal='녹';G.play(r,r.hand[0].id);finish();assert.deepEqual(r.greenReady,[6]);G.play(r,r.hand[0].id);assert(r.won.some(c=>c.n===23))
turn([0,4],[1,32],[33,16,20]);G.award(r,'moveCup');G.play(r,r.hand[0].id);finish();assert.equal(r.phase,'cup');G.moveCup(p,true);finish();assert(r.won.find(c=>c.n===32).plainCup)
turn([0],[1],[16]);r.coupon=true;G.play(r,r.hand[0].id);finish();assert(r.report.coupon&&r.report.paid&&!r.coupon)
G.rewards(r);G.reward(r,'skip');r.gold=100;r.floor=7
assert.equal(r.offers.length,5);r.offers=r.offers.filter(o=>!['fortune','pack'].includes(o.type));r.offers.push({type:'fortune',price:4},{type:'pack',price:3,cards:[0,4,8]})
const idx=t=>r.offers.findIndex(o=>o.type===t)
assert.equal(G.removePrice(r),3);assert(!G.buy(r,idx('remove'),[1,2]));assert(G.buy(r,idx('remove'),1));assert.equal(G.removePrice(r),5)
const n=r.deck.length;assert(G.buy(r,idx('fortune'),{mode:'copy',source:2,target:3}));assert.equal(r.deck.length,n);assert.equal(r.deck.find(c=>c.id===3).n,1)
assert(G.buy(r,idx('pack'),r.offers[idx('pack')].cards[0]))
G.syncProgress(p);assert(p.awards.includes('buy'))
const q=G.profile();q.up.rider=1;const rr=G.start(q,0,87);assert(G.contract(rr,'risk','greaterR'));assert.equal(G.rent(rr),2);assert(rr.deck.some(c=>c.n===55));assert(!G.contract(rr,'seed'))
for(const [m,i] of [[1,0],[3,1],[6,2],[9,3]]){rr.round=m;assert.deepEqual(G.shopOdds(rr),D.odds[i])}
for(const chance of [.049,.058]){
 let bright=0
 for(let i=0;i<10000;i++)bright+=G.cardPack(rr,3,chance).filter(n=>D.kind({n})===0).length
 assert(Math.abs(bright/30000-chance)<.005)
}
for(let seed=0;seed<100;seed++){
 const t=G.profile(),s=G.start(t,0,seed,true)
 for(const n of [0,8]){G.play(s,s.hand.find(c=>c.n===n).id);while(s.phase==='resolve')G.advance(t)}
 assert.equal(s.phase,'decision');assert.equal(D.score(s).total,6)
 G.decide(t,true);while(s.phase==='resolve')G.advance(t)
 G.play(s,s.hand.find(c=>c.n===28).id);while(s.phase==='resolve')G.advance(t)
 assert.equal(s.phase,'decision');assert.equal(D.score(s).total,20)
}
for(const k of ['lift','pair','bright','bomb','doubleTap','kiss','clear','four','bust','sweep']){
 for(const rate of [44100,48000]){
  const a=strike(k,1,Math.random,rate);assert(a.every(v=>Number.isFinite(v)&&Math.abs(v)<1));assert(a.some(v=>Math.abs(v)>.06))
 }
}
console.log('Patch rules, contract, shop, card odds, 100 guided openings and audio OK')

for(const id of Object.keys(G.riders)){
 const z=G.profile();z.up.rider=1;const s=G.start(z,0,100)
 const prize=id==='risk'?'greaterA':id==='monthPack'?s.monthOptions[0]:['heavyLight','curseLight'].includes(id)?s.brightOptions[0]:s.deck.slice(0,['heavyChange','debt'].includes(id)?4:2).map(c=>c.id)
 assert(G.contract(s,id,prize),id)
 assert.equal(s.rider,id);assert.equal(new Set(s.deck.map(c=>c.id)).size,s.deck.length)
 assert.equal(s.stock.length+s.hand.length+s.field.length+s.won.length,s.deck.length)
 if(id==='promise'){
  s.round=6;s.phase='report';G.rewards(s);G.reward(s,'skip');G.reward(s,s.prizes[0])
  assert.equal(s.phase,'boss');assert.equal(s.prizes.length,2);G.reward(s,s.prizes[0]);assert.equal(s.phase,'shop')
 }
}
for(const [round,expected] of [[1,[60,30,10]],[3,[56,32,12]],[6,[52,33,15]],[9,[47,35,18]]]){
 const z=G.profile(),s=G.start(z,0,73);s.round=round;s.phase='report';G.rewards(s);G.reward(s,'skip')
 if(s.phase==='boss')G.reward(s,'skip')
 s.gold=1e9;const counts=[0,0,0]
 for(let i=0;i<3000;i++){
  for(const o of s.offers.filter(x=>x.type==='relic')){assert(!D.house.includes(o.id));counts[D.tier(o.id)]++}
  G.reroll(s)
 }
 counts.forEach((n,i)=>assert(Math.abs(n/60-expected[i])<2.5))
}
for(const floor of [0,10]){
 const z=G.profile(),s=G.start(z,floor,10)
 s.round=12;s.bans=[];s.won=cs(0,8,28,44);s.go=8;s.phase='decision'
 G.decide(z,false)
 if(floor===10){
  assert(!s.end);G.rewards(s);G.reward(s,'skip');G.reward(s,'skip');G.next(s)
  assert.equal(s.round,13);s.won=cs(0,8,28,44);s.go=8;s.phase='decision';G.decide(z,false)
 }
 assert(s.report.win);assert(z.awards.includes('bare'));assert(z.awards.includes('free'))
 assert.equal(z.awards.includes('floor10'),floor===10)
}
console.log('All contract choices, seasonal shop frequencies, final collections and achievements OK')
