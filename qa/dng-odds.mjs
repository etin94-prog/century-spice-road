// Exercise the actual reward/event code. These measure the local model only.
import assert from 'node:assert/strict'
import {profile,begin,act,event,rollsFoil,enemy,rates} from '../dist/dng-world.mjs'
import {startBattle,wishChance} from '../dist/dng-battle.mjs'
const m=profile();begin(m,'H',0,77)
const g=m.run,rate=(n,total)=>Number((100*n/total).toFixed(4))
let foils=0
for(let i=0;i<200000;i++)foils+=Number(rollsFoil(g))
const summary={normalFoilPercent:rate(foils,200000),configured:rates,wishPercent:[1,3,5,10,52].map(n=>[n,rate(wishChance(n),1)])}
for(const [id,gear] of [['bar',[]],['ceo',[]],['bar',['sticks']],['bar',['albatross']]]){
 let count=0,foil=0,tarot=0,ordinary=0
 g.region=id==='ceo'?'office':'tavern';g.charms=gear
 for(let i=0;i<2000;i++){
  // Isolate the reward roll. Do not give the defeated foe another hit.
  g.hp=g.max;startBattle(g,enemy(g,id));g.b.sides[1].hp=0;act(m,'settleFixture')
  assert.equal(g.phase,'reward')
  for(const c of g.offers){
   count++;if(c.foil)foil++;if(c.tarot)tarot++;if(c.id==='plain')ordinary++
  }
 }
 if(id==='ceo'){assert.equal(foil,count);assert.equal(ordinary,0)}
 if(gear.includes('sticks'))assert.equal(foil,0)
 summary[id+' '+gear.join()]= {count,foil:rate(foil,count),tarot:rate(tarot,count),ordinary:rate(ordinary,count)}
}
let heads=0
g.path=['event','shop']
for(let i=0;i<20000;i++){
 g.deck=g.deck.slice(0,2);while(g.deck.length<2)g.deck.push({...g.deck[0]})
 g.step=0;event(g,'flip');act(m,'select',0)
 if(g.deck.length===4)heads++
}
summary.coinHeadsPercent=rate(heads,20000)
assert.ok(Math.abs(summary.coinHeadsPercent-50)<1)
console.log(JSON.stringify(summary,null,2))
