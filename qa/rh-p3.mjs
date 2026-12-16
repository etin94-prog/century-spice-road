// P3 diagnosis for 로그 화투. QA only: the shipped rules and numbers are not edited here.
// node qa/rh-p3.mjs [count=100] [firstSeed=1] [--house] [--rent=i:v,...] [--cash=n] [--detail] [--assist] [--check]
// Policies read only public state (hand, field, won, fallen, relics, rent). The stock order is never inspected.
import {profile,canUseCoupon,start,play,advance,targets,choices,canShake,shake,shakeMonths,moveCup,decide,rewards,reward,buy,next,rent} from '../dist/rh-game.mjs'
import {score,combos,kind,month,rents} from '../dist/rh-data.mjs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

const val=c=>c.n===32?13:kind(c)===0?10:kind(c)===1?5:kind(c)===2?4:1
const best=(a,f)=>[...a].sort((x,y)=>f(y)-f(x))[0]
const priority=['extra','early','plain','beast','band','cup','light','safe','set','birds','grass','trio']

// Progress toward every open, unbanned set. `bias` separates two human plans:
// collecting many plain cards first, or chasing the high named sets first.
function potential(r,won,bias){
 let total=0
 for(const x of combos({...r,won})){
  if(x.locked||x.ban)continue
  const w=bias==='plain'?(x.k===3?3:x.k>0?1:.6):bias==='set'?(x.k==null||x.k===0?1.6:.8):1
  total+=w*(x.done?4+x.points:Math.max(2,x.points)*(x.count/x.need)**2)
 }
 return total
}
const gainOf=(r,c,t)=>{
 const a=targets(r,c)
 return a.length===2?[c,t||a[0]]:a.length?[c,...a]:[]
}
function pickPlay(r,bias){
 if(bias==='value')return best(r.hand,c=>{
  const t=targets(r,c)
  return t.length?val(c)+Math.max(...t.map(val))+t.length:val(c)*.01
 })
 const now=potential(r,r.won,bias),base=score(r).base,need=r.go>0||score(r).total<rent(r)
 return best(r.hand,c=>{
  const a=targets(r,c)
  if(!a.length){
   // Nothing to take: give up the card that helps least, and prefer one whose month-mate stays in hand.
   const mate=r.hand.some(t=>t!==c&&month(t)===month(c))
   return -1000-(potential(r,[...r.won,c],bias)-now)+(mate?.5:0)
  }
  const options=a.length===2?a:[null]
  const raise=need&&options.some(t=>score({...r,won:[...r.won,...gainOf(r,c,t)]}).base>base)?500:0
  return raise+Math.max(...options.map(t=>potential(r,[...r.won,...gainOf(r,c,t)],bias)-now))+a.length*.01
 })
}
const pickTarget=(r,bias)=>bias==='value'?best(choices(r,r.pending.c),val):best(choices(r,r.pending.c),t=>potential(r,[...r.won,r.pending.c,t],bias))
// A hand card whose capture is already on the table raises the base score for certain on floor 0
// (no bust on your own play). This is what a careful player can verify before calling Go.
export function sureGain(r){
 const base=score(r).base
 return r.hand.some(c=>{
  const a=targets(r,c)
  if(!a.length)return false
  if(r.floor>=1&&a.length===1&&!(r.up.guard&&r.hand.length===1))return false
  return (a.length===2?a:[null]).some(t=>score({...r,won:[...r.won,...gainOf(r,c,t)]}).base>base)
 })
}
const goRules={
 // Stop as soon as the rent is covered.
 stop:(r,s)=>s.total<rent(r),
 // Baseline alternate: always add the first Go.
 first:(r,s)=>s.total<rent(r)||!r.go,
 // Go only when the next raise is already visible on the table.
 sure:(r,s)=>s.total<rent(r)||sureGain(r),
 // Go while at least four cards remain in hand, whatever is on the table.
 long:(r,s)=>s.total<rent(r)||r.hand.length>=4
}
function close(r,cur){
 const a=r.report,s=score(r)
 Object.assign(cur,{paid:a.paid,nagari:a.nagari,go:r.go,total:a.total,held:s.total,kept:a.nagari?a.total:0,forfeited:a.forfeited,coupon:a.coupon,income:a.income,
  won:r.won.length,fallen:r.fallen.length,kinds:[0,1,2,3].map(k=>r.won.filter(c=>kind(c)===k).length),
  near:combos(r).filter(x=>!x.locked&&!x.ban&&!x.done).sort((a,b)=>b.count/b.need-a.count/a.need).slice(0,2).map(x=>x.id+' '+x.count+'/'+x.need)})
}
export function simulate(seed,{floor=0,bias='value',go='stop',house=false,restore=false,cash=0,assist=false,coupon=false,spring=false}={}){
 const p=profile()
 if(house)p.house=true
 if(cash)p.up.cash=cash
 if(coupon)p.up.coupon=1
 let r=start(p,floor,seed,false,assist,spring)
 const months=[]
 let cur=null
 for(let step=0;step<4000&&!r.end;step++){
  switch(r.phase){
   case 'hand':{
    if(!cur||cur.round!==r.round)months.push(cur={round:r.round,rent:rent(r),chances:0,turns:0,first:null,decisions:0,sure:0})
    cur.turns++;cur.chances+=r.hand.filter(c=>targets(r,c).length).length
    if(canShake(r))shake(r,shakeMonths(r)[0])
    play(r,pickPlay(r,bias).id);break
   }
   case 'choose':advance(p,pickTarget(r,bias).id);break
   case 'resolve':advance(p);break
   case 'cup':moveCup(p,false);break
   case 'decision':{
    if(restore)r=p.run=JSON.parse(JSON.stringify(r))
    const s=score(r)
    cur.decisions++;cur.first??={total:s.total,turn:r.turn,hand:r.hand.length}
    if(r.hand.length&&sureGain(r))cur.sure++
    decide(p,!!r.hand.length&&goRules[go](r,s));break
   }
   case 'report':{
    close(r,cur)
    rewards(r);break
   }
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
 assert(r.end);assert.equal(r.history.length,r.round)
 close(r,cur)
 const last=months.at(-1),a=r.report
 const cause=a.win?'win':a.nagari?(last.go?(last.first&&last.first.total>=last.rent?'nagariAfterOptionalGo':'nagariAfterForcedGo'):'nagariNoSet'):'belowRent'
 return {seed,win:!!a.win,round:r.round,cause,months,history:r.history,relics:r.relics,gold:r.gold}
}
export function batch(seeds,options){
 const out={wins:[],hist:Array(14).fill(0),cause:{},early:{},forfeited:0,kept:0,coupons:0,goMonths:0,goNagari:0,goGain:0,goLoss:0,sureSeen:0,income:0,reach:Array(13).fill(0)}
 for(const seed of seeds){
  const x=simulate(seed,options)
  out.hist[x.round]++;out.cause[x.cause]=(out.cause[x.cause]||0)+1
  if(x.win)out.wins.push(seed);else if(x.round<=3)out.early[x.cause]=(out.early[x.cause]||0)+1
  for(const m of x.months){
   out.reach[m.round]++;out.forfeited+=m.forfeited||0;out.kept+=m.kept||0;out.coupons+=Number(!!m.coupon);out.income+=m.income||0;out.sureSeen+=m.sure
   // Net effect of Go chosen while the rent was already covered at the first decision.
   if(m.go&&m.first&&m.first.total>=m.rent){
    out.goMonths++
    if(m.nagari){out.goNagari++;out.goLoss+=m.first.total-m.kept}else out.goGain+=m.total-m.first.total
   }
  }
 }
 return out
}
const brief=(name,x)=>({policy:name,wins:x.wins.length,first:x.wins.slice(0,6).join(' '),endRound:x.hist.slice(1).join(' '),early:JSON.stringify(x.early),optionalGo:x.goMonths,goNagari:x.goNagari,goGain:x.goGain,goLoss:x.goLoss,insured:x.kept,coupons:x.coupons,forfeited:x.forfeited,income:x.income})
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const arg=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]
 const count=+(process.argv[2]||100),from=+(process.argv[3]||1),seeds=Array.from({length:count},(_,i)=>from+i)
 const house=process.argv.includes('--house'),coupon=process.argv.includes('--coupon'),cash=+(arg('cash')||0),original=[...rents]
 // One-variable experiments stay in this process only.
 for(const pair of (arg('rent')||'').split(',').filter(Boolean)){const [i,v]=pair.split(':');rents[+i-1]=+v}
 console.log(JSON.stringify({seeds:from+'..'+(from+count-1),house,cash,coupon,rents:rents.join(' ')}))
 if(process.argv.includes('--check')){
  const p=profile(),r=start(p,0,7,false,true)
  assert(canUseCoupon(r));r.round=2;assert(canUseCoupon(r));r.round=4;assert(!canUseCoupon(r))
  assert(!start(profile(),1,7,false,true).coupon)
  p.up.coupon=1
  const upgraded=start(p,0,7,false,true);upgraded.round=4;assert(canUseCoupon(upgraded))
  const trial=simulate(1,{assist:true})
  assert.deepEqual(simulate(1,{assist:true,restore:true}).history,trial.history)
  // Known clear and decision-point restore must survive every QA change.
  const a=simulate(70,{}),b=simulate(70,{restore:true})
  assert(a.win&&a.round===12);assert.deepEqual(b.history,a.history)
  for(const seed of [1,2,3,54,65])for(const bias of ['plain','set'])assert.deepEqual(simulate(seed,{bias,go:'sure',restore:true}).history,simulate(seed,{bias,go:'sure'}).history)
  console.log('seed 70 clear and decision restore OK')
 }
 const table=[]
 for(const bias of ['value','plain','set','mixed'])for(const go of ['stop','first','sure','long']){
  const x=batch(seeds,{bias,go,house,cash,coupon,assist:process.argv.includes('--assist')})
  table.push(brief(bias+'/'+go,x))
  if(process.argv.includes('--detail')&&go==='stop'){
   const rows=seeds.map(seed=>simulate(seed,{bias,go,house,cash,coupon})).filter(x=>x.cause==='nagariNoSet'&&x.round<=3)
   console.log(bias,'no-set early exits',rows.length,rows.slice(0,8).map(x=>{const m=x.months.at(-1);return 'seed '+x.seed+' m'+m.round+' won '+m.won+' fallen '+m.fallen+' 광/열/띠/피 '+m.kinds.join('/')+' chances/turn '+(m.chances/m.turns).toFixed(1)+' near '+m.near.join(', ')}))
  }
 }
 console.table(table)
 rents.splice(0,rents.length,...original)
}
