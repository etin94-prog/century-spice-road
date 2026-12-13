import {profile,start,play,advance,targets,choices,canShake,shake,shakeMonths,moveCup,decide,rewards,reward,buy,next,rent} from '../dist/rh-game.mjs'
import {score,kind,month,upgrades} from '../dist/rh-data.mjs'
import assert from 'node:assert/strict'
const val=c=>c.n===32?13:kind(c)===0?10:kind(c)===1?5:kind(c)===2?4:1
const best=(a,f)=>[...a].sort((x,y)=>f(y)-f(x))[0]
const priority=['extra','early','plain','beast','band','cup','light','safe','set','birds','grass','trio']
export function run(seed,floor=0,extraGo=false,restore=false){
 const p=profile()
 if(process.argv[4]==='grown')p.up=Object.fromEntries(Object.entries(upgrades).filter(([id])=>id!=='rider').map(([id,x])=>[id,x[3]]))
 let r=start(p,floor,seed)
 for(let step=0;step<2000&&!r.end;step++){
  switch(r.phase){
   case 'hand':{
    if(canShake(r))shake(r,shakeMonths(r)[0])
    const c=best(r.hand,c=>{
     const t=targets(r,c)
     return t.length?val(c)+Math.max(...t.map(val))+t.length:val(c)*.01
    })
    play(r,c.id);break
   }
   case 'choose':advance(p,best(choices(r,r.pending.c),val).id);break
   case 'resolve':advance(p);break
   case 'cup':moveCup(p,false);break
   case 'decision':
    if(restore)r=p.run=JSON.parse(JSON.stringify(r))
    decide(p,!!r.hand.length&&(score(r).total<rent(r)||(extraGo&&!r.go)))
    break
   case 'report':rewards(r);break
   case 'reward':reward(r,r.extraReward?'bonus':String(best(r.options,n=>val({n}))));break
   case 'boss':reward(r,['double','go','early','extra','earlyAnimal','earlyRibbon','wind','bolt','king'].find(x=>r.prizes.includes(x))||r.prizes[0]);break
   case 'shop':{
    const get=f=>buy(r,r.offers.findIndex(f))
    for(const id of priority)get(o=>o.id===id)
    for(const [i,o] of r.offers.entries()){
     if(o.type==='levelPack'||o.type==='openPack')buy(r,i,['plain','animal','ribbon','bright','birds','grass'].find(id=>o.ids.includes(id))||o.ids[0])
     if(o.type==='pack')buy(r,i,best(o.cards,n=>val({n})))
     if(o.type==='fortune'&&o.actions.includes('copy')){
      const a=r.deck.filter(c=>o.ids.includes(c.id)),source=best(a,val),target=best(a,c=>-val(c))
      buy(r,i,{mode:'copy',source:source.id,target:target.id})
     }
    }
    get(o=>o.type==='relic'&&!o.sold)
    for(const id of ['plain','animal','ribbon','bright'])get(o=>o.id===id)
    const c=best(r.deck.filter(c=>!c.seal),val)
    if(c)buy(r,r.offers.findIndex(o=>o.type==='적'),c.id)
    next(r);break
   }
   default:throw Error(r.phase)
  }
 }
 assert(r.end);assert.equal(r.history.length,r.round);if(r.report.win)assert.equal(r.round,floor===10?13:12);return r
}
for(const floor of process.argv[3]==='all'?Array.from({length:11},(_,i)=>i):[0]){
const hist=Array(14).fill(0),wins=[],early={},alternate=[]
for(let seed=1;seed<=+(process.argv[2]||100);seed++){
 const r=run(seed,floor);hist[r.round]++
 if(r.report.win)wins.push(seed)
 if(process.argv.includes('--compare')){
  if(r.round<=3&&!r.report.win){
   const reason=r.report.nagari?(r.go?'nagariAfterGo':'nagariNoGo'):'belowRent'
   early[reason]=(early[reason]||0)+1
  }
  const alt=run(seed,floor,true)
  if(alt.report.win)alternate.push(seed)
  if(seed<=10||r.report.win)assert.deepEqual(run(seed,floor,false,true).history,r.history)
 }
}
if(process.argv.includes('--compare'))console.log({early,extraGoWins:alternate.length})
console.log(JSON.stringify({floor,hist,wins:wins.length,first:wins.slice(0,5)}))
}
