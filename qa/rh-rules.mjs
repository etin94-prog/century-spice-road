import assert from 'node:assert/strict'
import {visibleRaise,profile,start,upgrade,deal,play,advance,decide,buy,reroll,next,reward,rewards,award,swap,canShake,rent} from '../dist/rh-game.mjs'
import {kind,score,combos,month} from '../dist/rh-data.mjs'
import {strike} from '../dist/rh-sound.mjs'
const cards=(...ns)=>ns.map((n,i)=>({n,id:i+1}))
{
 const run=start(profile(),0,31)
 run.hand=cards(51)
 run.field=cards(0,8,28)
 run.won=[]
 assert.equal(visibleRaise(run),undefined,'the wildcard takes only one card, never all three lights')
 run.won=cards(0,8)
 run.field=cards(28,3,7)
 const snapshot=JSON.stringify(run)
 assert.equal(visibleRaise(run)?.n,51)
 assert.equal(JSON.stringify(run),snapshot)
}
const p=profile(),r=start(p,0,31)
assert.deepEqual([0,1,2,3].map(k=>r.deck.filter(c=>kind(c)===k).length),[5,9,10,24])
assert.equal(new Set([...r.stock,...r.hand,...r.field].map(c=>c.id)).size,48)
r.won=cards(0,8,28,32,1,5,9)
assert.equal(score(r).base,22)
r.won[1].seal='적';assert.equal(score(r).base,26)
r.bans=['광'];assert.equal(score(r).base,6)
r.bans=[];r.won=cards(0,8,28,40,44,0);assert.equal(score(r).base,20)
r.won=cards(2,3,6,7,10,49,48);assert.equal(score(r).base,1)
r.won=cards(4,12,29);assert.equal(score(r).base,0);award(r,'birds');assert.equal(score(r).base,6)
r.won=cards(12,12,29);assert.equal(score(r).base,6)
const finish=()=>{for(let i=0;i<20&&r.phase==='resolve';i++)advance(p);assert.notEqual(r.phase,'resolve')}
function fixture(hand,field,stock,won=[]){
 deal(r);r.hand=cards(...hand);r.field=cards(...field).map(c=>({...c,id:c.id+30}));r.stock=cards(...stock).map(c=>({...c,id:c.id+50}));r.won=cards(...won);r.floor=0;r.bans=[];r.end=false
}
fixture([0,4],[1,2],[16,20,21]);play(r,1);advance(p);assert.equal(r.phase,'choose')
const copy=JSON.parse(JSON.stringify(p));advance(copy,32);advance(p,32);assert.deepEqual(copy.run,r)
finish();assert.deepEqual(r.won.map(c=>c.n),[0,2]);assert.equal(r.fallen.length,2)
fixture([0,4],[1,2,3],[16,20,21]);play(r,1);finish();assert.equal(r.won.length,4)
fixture([0,4],[1],[2,20,21]);r.floor=1;play(r,1);finish();assert.equal(r.won.length,0);assert.equal(r.field.length,3)
fixture([0,4],[1],[2,20,21]);play(r,1);finish();assert.equal(r.won.length,2)
fixture([0,4],[1],[16,20,21,24],[8,28]);play(r,1);finish();assert.equal(r.phase,'decision');assert.equal(r.stock.length,3)
decide(p,true);finish();assert.equal(r.fallen.length,2);play(r,2);finish();assert(r.report.nagari);assert.equal(r.report.total,0);assert(r.end)
fixture([0],[1],[16],[8,28]);play(r,1);finish();decide(p,false);assert(r.report.paid)
rewards(r);reward(r,String(r.options[0]));r.gold=60
r.offers.push(...['적','금','copy'].map(type=>({type,price:4})))
const idx=t=>r.offers.findIndex(o=>o.type===t)
assert(buy(r,idx('remove'),[1,2]));assert(!buy(r,idx('remove'),3));assert.equal(r.deck.length,47)
assert(buy(r,idx('적'),3));assert(!buy(r,idx('금'),3));assert(buy(r,idx('copy'),3))
const pinned=r.offers[0];pinned.pinned=true;reroll(r);assert(r.offers.includes(pinned))
next(r);assert.equal(r.round,2);assert.equal(rent(r),3)
award(r,'swap');const old=r.hand[0].id;swap(r,[old]);assert(!r.hand.some(c=>c.id===old))
r.hand=cards(0,1,2);if(!r.relics.includes('shakePermit'))assert(!canShake(r));award(r,'shakePermit');assert(canShake(r))
p.petals=20;upgrade(p,'cash');assert.equal(p.petals,20);r.end=true;upgrade(p,'cash');assert.equal(p.up.cash,1);upgrade(p,'reset');assert.equal(p.petals,20)
for(const k of ['hit','flip','miss','big','fall','sweep']){
 const samples=strike(k);assert(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<1));assert(samples.some(x=>Math.abs(x)>.05))
}
for(const floor of [0,1,6,10]){
 const q=profile(),s=start(q,floor,987)
 assert.equal(s.deck.length,floor>=5?49:48)
 s.round=3;deal(s);assert.equal(s.bans.length,floor>=6?2:1)
 assert.equal(combos(s).length,15);assert(s.field.every(c=>month(c)))
}
console.log('Rules, persistence, shop, floors and audio OK')
