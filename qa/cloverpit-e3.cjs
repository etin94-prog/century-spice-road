// E3-P3a/P3b diagnosis for 클로버핏. QA only, no production save is touched.
// node qa/cloverpit-e3.cjs [first=9101] [count=160] [--json=path]
// Pairs the saving and charms policies on the same seed with the first aid on, and keeps
// apart the runs where the two actually diverged (a charm was bought before deadline 3).
// For every deadline it records wallet, deposit, remaining rounds, next spin price,
// cheapest charm on the shelf, the spins the wallet can still buy and the payment gap.
// P3b changes one variable only: the second-deadline aid (debt 200 -> 170).
const assert=require('node:assert/strict'),fs=require('node:fs')
const E=require('../dist/cloverpit-engine'),pit=require('./cloverpit-p3.cjs')
const first=+(process.argv[2]||9101),count=+(process.argv[3]||160)
const jsonOut=process.argv.find(a=>a.startsWith('--json='))?.slice(7)
const N=Number
function trace(seed,policy,second){
 const snaps=[],buys=[]
 // Wrap act so every deadline decision and charm purchase is captured with public numbers.
 const act=E.act
 E.act=function(s,a,k,now){
  if(a==='buy'&&!s.spins){
   const price=E.X.price(s,k),ok=act.call(this,s,a,k,now)
   if(ok)buys.push({day:s.day,left:s.left,id:k,price})
   return ok
  }
  if(a==='start'&&!s.spins&&s.left===3&&s.day<=3&&!snaps.some(x=>x.day===s.day)){
   const shelf=s.shop.filter(id=>E.X.canBuy(s,id)||!s.bag.includes(id)).map(id=>E.X.price(s,id))
   snaps.push({day:s.day,cash:N(s.cash),bank:N(s.bank),left:s.left,tickets:s.tickets,cost:N(E.cost(s)),debt:N(E.debt(s)),
    cheapest:shelf.length?Math.min(...shelf):null,charms:s.bag.length,
    spinsAffordable:N(s.cash/E.cost(s)),gap:N(E.debt(s)-s.bank-s.cash)})
  }
  return act.call(this,s,a,k,now)
 }
 try{
  const x=pit.play(seed,{...pit.policies[policy],assist:true,second})
  const paid=x.deadlines.filter(d=>d.end==='paid').length
  const fall=x.deadlines.find(d=>d.end==='fall')
  return {paid,fall:fall?{day:fall.day,short:N(fall.short),charms:fall.charms}:null,snaps,buys,spins:x.spins,d:x.deadlines.map(d=>({day:d.day,end:d.end,short:N(d.short),cash:N(d.cash),bank:N(d.bank)}))}
 }finally{E.act=act}
}
const rows=[]
for(let seed=first;seed<first+count;seed++){
 const r={seed}
 for(const second of [false,true])for(const p of ['saving','charms','read']){
  r[p+(second?'+':'')]=trace(seed,p,second)
 }
 rows.push(r)
}
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[b.length>>1]:null}
function compare(a,b,filter=()=>true){
 const pick=rows.filter(filter)
 let better=0,worse=0,tie=0
 for(const r of pick){const d=r[b].paid-r[a].paid;if(d>0)better++;else if(d<0)worse++;else tie++}
 return {n:pick.length,paid:[sum(pick,r=>r[a].paid),sum(pick,r=>r[b].paid)],
  third:[pick.filter(r=>r[a].paid>=3).length,pick.filter(r=>r[b].paid>=3).length],
  fallBy2:[pick.filter(r=>r[a].fall&&r[a].fall.day<=2).length,pick.filter(r=>r[b].fall&&r[b].fall.day<=2).length],
  fallDay3:[pick.filter(r=>r[a].fall?.day===3).length,pick.filter(r=>r[b].fall?.day===3).length],
  better,worse,tie}
}
// Divergence = the charms run bought something before its third deadline.
const early=(r,p)=>r[p].buys.some(b=>b.day<=2)
const diverged=r=>early(r,'charms')
const out={seeds:first+'..'+(first+count-1),
 all:compare('saving','charms'),
 diverged:compare('saving','charms',diverged),
 notDiverged:compare('saving','charms',r=>!diverged(r)),
 secondAid:{saving:compare('saving','saving+'),charms:compare('charms','charms+')},
 read:compare('charms','read'),readDiverged:compare('charms','read',r=>r.charms.buys.some(b=>b.day<=2&&['rosary','bible','beads'].includes(b.id))),readVsSaving:compare('saving','read'),
 secondAidDiverged:compare('saving+','charms+',r=>early(r,'charms+'))}
// What the wallet looked like at deadlines 1 and 2 in diverged runs, split by who did better.
const groups={better:[],worse:[],tie:[]}
for(const r of rows.filter(diverged)){const d=r.charms.paid-r.saving.paid;groups[d>0?'better':d<0?'worse':'tie'].push(r)}
out.snapshot={}
for(const [g,list] of Object.entries(groups)){
 out.snapshot[g]={}
 for(const day of [1,2]){
  const s=list.map(r=>r.charms.snaps.find(x=>x.day===day)).filter(Boolean)
  const b=list.map(r=>r.charms.buys.filter(x=>x.day===day)).flat()
  out.snapshot[g]['day'+day]={n:s.length,cashMed:med(s.map(x=>x.cash)),bankMed:med(s.map(x=>x.bank)),ticketsMed:med(s.map(x=>x.tickets)),
   spinsAffordableMed:med(s.map(x=>x.spinsAffordable)),cheapestMed:med(s.map(x=>x.cheapest).filter(x=>x!=null)),gapMed:med(s.map(x=>x.gap)),
   buys:b.length,topBuys:Object.entries(b.reduce((m,x)=>(m[x.id]=(m[x.id]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]).slice(0,5)}
 }
 // Shortfall at the deadline that ended the charms run.
 const f=list.map(r=>r.charms.fall).filter(Boolean)
 out.snapshot[g].fall={n:f.length,dayMed:med(f.map(x=>x.day)),shortMed:med(f.map(x=>x.short))}
}
// P3b: spins the wallet could buy at deadline 2 and the gap there, charms vs saving.
out.p3b={}
for(const p of ['saving','charms','saving+','charms+']){
 const s=rows.map(r=>r[p].snaps.find(x=>x.day===2)).filter(Boolean)
 const f2=rows.map(r=>r[p].d.find(x=>x.day===2&&x.end==='fall')).filter(Boolean)
 out.p3b[p]={reachedDay2:s.length,spinsAffordableMed:med(s.map(x=>x.spinsAffordable)),gapMed:med(s.map(x=>x.gap)),fallAt2:f2.length,fallAt2ShortMed:med(f2.map(x=>x.short)),fallAt3:rows.filter(r=>r[p].fall?.day===3).length,paid3:rows.filter(r=>r[p].paid>=3).length}
}
console.log(JSON.stringify(out,null,1))
if(jsonOut)fs.writeFileSync(jsonOut,JSON.stringify({out,rows}))
assert(rows.length===count)
