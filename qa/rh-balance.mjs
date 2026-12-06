// Balance probe with a stronger automatic player than rh-campaign.mjs.
// Usage: node qa/rh-balance.mjs <runs> <floors|all> <bare|grown> [policy]
// policy: safe (stop once rent is met) | greedy (Go while 3+ cards remain and a Go is cheap)
import {profile,start,play,advance,targets,choices,canShake,shake,shakeMonths,moveCup,decide,rewards,reward,buy,next,rent,bombMonths,bomb} from '../dist/rh-game.mjs'
import {score,combos,kind,month,upgrades,has} from '../dist/rh-data.mjs'

const [runs=200,floorArg='all',mode='bare',policy='greedy']=process.argv.slice(2)
const base=c=>c.n===32?9:kind(c)===0?10:kind(c)===1?4:kind(c)===2?4:c.n===49?4:c.n===48||c.king?3:1
// Card worth in context: brights and cards that advance an open combination count more.
function worth(r,c){
 let v=base(c)
 for(const x of combos(r))if(!x.ban&&!x.locked&&x.k==null&&x.ids.includes(c.n)&&!x.cards.some(t=>t.n===c.n))v+=3+2*x.count
 if(c.seal==='적'||c.seal==='월')v+=2
 if(c.seal==='금')v+=1
 return v
}
const best=(a,f)=>a.reduce((m,x)=>f(x)>f(m)?x:m)
function pickHand(r){
 return best(r.hand,c=>{
  const t=targets(r,c)
  if(!t.length)return -worth(r,c)-50 // throw away the least useful card
  const gain=t.length===3?t.reduce((s,x)=>s+worth(r,x),0)+6:Math.max(...t.map(x=>worth(r,x)))
  return worth(r,c)+gain
 })
}
function wantGo(r){
 const s=score(r),need=rent(r),cards=r.hand.length
 if(!cards)return false
 if(s.total<need)return true
 if(policy==='safe')return false
 // Go only with plenty of cards left; each Go doubles the score but a dry finish forfeits the month.
 return cards>=5&&r.go<2
}
const relicOrder=['extra','double','go','early','brightDouble','plainDouble','animalDouble','ribbonStack','ribbonPlus','animalPlus','setPlus','light','plain','beast','band','cup','red','trio','safe','set','birds','grass','general','picker','basket','interest','purse','vault','umbrella','rainPlain','paul','greaterP','greaterA','greaterR','bonusP','bonusA','bonusR','shakePermit','tripleBomb','doubleBomb']
export function run(seed,floor){
 const p=profile()
 if(mode==='grown')p.up=Object.fromEntries(Object.entries(upgrades).filter(([id])=>id!=='rider').map(([id,x])=>[id,x[3]]))
 const r=start(p,floor,seed)
 for(let step=0;step<3000&&!r.end;step++){
  switch(r.phase){
   case 'hand':{
    if(canShake(r))shake(r,shakeMonths(r)[0])
    const b=bombMonths(r)
    if(b.length){bomb(r,b[0]);break}
    play(r,pickHand(r).id);break
   }
   case 'choose':advance(p,best(choices(r,r.pending.c),c=>worth(r,c)).id);break
   case 'resolve':advance(p);break
   case 'cup':moveCup(p,false);break
   case 'decision':decide(p,wantGo(r));break
   case 'report':rewards(r);break
   case 'reward':reward(r,r.extraReward?'bonus':String(best(r.options,n=>worth(r,{n}))));break
   case 'boss':reward(r,['double','go','extra','early','earlyAnimal','earlyRibbon','king','bolt','basket','scry','eye','wind','late','swap'].find(x=>r.prizes.includes(x))||r.prizes[0]);break
   case 'shop':{
    const get=f=>{const i=r.offers.findIndex(f);return i>=0&&buy(r,i)}
    for(const id of relicOrder)get(o=>o.type==='relic'&&o.id===id&&!o.sold)
    for(const [i,o] of r.offers.entries()){
     if(o.sold)continue
     if(o.type==='levelPack'||o.type==='openPack'){
      const rows=combos(r),pref=o.ids.map(id=>rows.find(x=>x.id===id)).sort((a,b)=>(b.done-a.done)||(b.count/b.need-a.count/a.need))[0]
      buy(r,i,pref.id)
     }
     if(o.type==='pack')buy(r,i,best(o.cards,n=>worth(r,{n})))
     if(o.type==='fortune'&&o.actions.includes('copy')){
      const a=r.deck.filter(c=>o.ids.includes(c.id)),source=best(a,c=>worth(r,c)),target=best(a,c=>-worth(r,c))
      if(source!==target)buy(r,i,{mode:'copy',source:source.id,target:target.id})
     }
    }
    next(r);break
   }
   default:throw Error(r.phase)
  }
 }
 return r
}
if(process.argv[1].endsWith("rh-balance.mjs")){
const floors=floorArg==='all'?Array.from({length:11},(_,i)=>i):String(floorArg).split(',').map(Number)
for(const floor of floors){
 const hist=Array(14).fill(0);let wins=0,rounds=0,gos=0,months=0
 for(let seed=1;seed<=+runs;seed++){
  const r=run(seed,floor);hist[r.round]++;rounds+=r.round;if(r.report?.win)wins++
  for(const h of r.history){gos+=h.go;months++}
 }
 console.log(JSON.stringify({floor,mode,policy,win:+(wins/runs*100).toFixed(1),avgRound:+(rounds/runs).toFixed(2),goPerMonth:+(gos/months).toFixed(2),hist}))
}
}
