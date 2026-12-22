// P3 diagnosis for 클로버핏. QA only: shipped rules and numbers stay as they are.
// node qa/cloverpit-p3.cjs [count=200] [firstSeed=1] [--debt=day:n] [--cost=day:n] [--assist] [--check]
// Every run starts from a fresh profile, so this is the first-session condition.
// Policies read the wallet, deposit, debt, spin price, shelf and phone choices only.
const assert=require('node:assert/strict'),E=require('../dist/cloverpit-engine'),D=require('../dist/cloverpit-data')
const doIt=(s,a,k)=>assert.ok(E.act(s,a,k),a+' '+k)
const late=['reel','hand','horseshoe','mirror','purse','lens','cell','ruler','echo','last','jam','mint','spring','heart','stamp','press']
const calls=['strong','pattern','again','long','line','long1','short1','fruit','green','gem','seven','tickets','space','jack','fast','sacred']
// saving: keep seven spins, deposit the rest at once for interest (the shipped QA player).
// charms: the same, and every ticket goes to the cheapest charm on the shelf.
// tickets: first round of a deadline takes the three-spin bundle for two tickets, then buys charms.
// lateDeposit: charms, but coins stay in the wallet until the debt is covered.
// picked: charms, choosing by the printed effect first (debt refund, extra spins, value growth), then by price.
const policies={
 saving:{},
 charms:{buy:true},
 tickets:{buy:true,small:true},
 lateDeposit:{buy:true,hold:true},
 // read: charms, but skips what the shelf marks as idle this deadline (E3 UI tag).
 read:{buy:true,read:true},
 picked:{buy:true,order:['case','food','mushroom','pentagram','fake','chili','train','pepper','stain','cat','granny','stocks']}
}
function play(seed,o){
 const s=E.start(E.fresh(),'plain',seed),deadlines=[]
 if(o.assist??process.argv.includes('--assist'))doIt(s,'firstAid')
 if(o.second)doIt(s,'secondAid')
 let bought=0,answers=[]
 doIt(s,'filter','기존')
 const record=end=>deadlines.push({day:s.day,end,left:s.left,cash:s.cash,bank:s.bank,debt:E.debt(s),cost:E.cost(s),charms:s.bag.length,tickets:s.tickets,short:E.debt(s)-s.bank-s.cash})
 let guard=0
 while(!s.end&&s.day<=16){
  assert(++guard<=3000,'cloverpit stuck '+seed)
  if(s.expires){record('fall');doIt(s,'fall');break}
  if(s.call){
   const k=s.call.kind==='red'?['money','day','bet3','crypt','shiny','mould','free','head','curse'].find(k=>s.call.choices.includes(k)):calls.find(k=>s.call.choices.includes(k))||'skip'
   doIt(s,'answer',k);answers.push(k)
  }
  for(const k of late)if(E.X.canBuy(s,k)){doIt(s,'buy',k);bought++}
  if(o.buy)for(let n=0;n<8;n++){
   const rank=k=>o.order?(o.order.indexOf(k)+1||99):0
   const k=s.shop.filter(k=>E.X.canBuy(s,k)&&!(o.read&&E.idleNow(s,k))).sort((a,b)=>rank(a)-rank(b)||E.X.price(s,a)-E.X.price(s,b))[0]
   if(!k)break
   doIt(s,'buy',k);bought++
  }
  if(s.bank+s.cash>=E.debt(s)+E.cost(s)*7n||(!s.left&&s.bank+s.cash>=E.debt(s))){
   const n=E.debt(s)-s.bank;if(n>0n)doIt(s,'deposit',n)
   record('paid')
   const restored=E.decode(E.encode(s))
   doIt(restored,'pay');doIt(s,'pay')
   assert.deepEqual(restored,s,'payment after restore')
   continue
  }
  const reserve=E.cost(s)*7n
  if(!o.hold&&s.cash>reserve)doIt(s,'deposit',s.cash-reserve)
  const bundles=E.packages(s)
  doIt(s,'start',o.small&&s.left===3&&bundles.length>1?0:bundles.length-1)
  while(s.spins){
   o.inspect?.(s)
   if(s.spins===1)for(const k of ['hand','cell'])if(s.bag.includes(k))E.act(s,'use',k)
   doIt(s,'spin')
  }
 }
 if(!s.end&&!deadlines.some(d=>d.end==='fall'))record('limit')
 return {seed,day:s.day,end:s.end,deadlines,bought,spins:s.total,answers}
}
function summarize(rows){
 const reach=d=>rows.filter(r=>r.day>d||r.deadlines.some(x=>x.day===d&&x.end==='paid')).length
 const falls=rows.map(r=>r.deadlines.find(d=>d.end==='fall')).filter(Boolean),first=falls.filter(d=>d.day===1)
 const mean=(a,f)=>a.length?+(a.reduce((n,x)=>n+Number(f(x)),0)/a.length).toFixed(1):0
 return {paidDay1:reach(1),paidDay2:reach(2),paidDay3:reach(3),paidDay5:reach(5),bestDay:Math.max(...rows.map(r=>r.day)),
  fallByDay:falls.reduce((m,d)=>{m[d.day]=(m[d.day]||0)+1;return m},{}),
  // Public balance at the first deadline for runs that fell there.
  day1Fall:{wallet:mean(first,d=>d.cash),deposit:mean(first,d=>d.bank),short:mean(first,d=>d.short),charms:mean(first,d=>d.charms),ticketsLeft:mean(first,d=>d.tickets)},
  charmsBought:mean(rows,r=>r.bought)}
}
module.exports={play,policies}
if(require.main===module){
const arg=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]
const count=+(process.argv[2]||200),from=+(process.argv[3]||1)
const original={debts:[...D.debts],prices:[...D.prices]}
// One-variable experiments, in this process only.
for(const [key,table] of [['debt',D.debts],['cost',D.prices]])if(arg(key)){const [day,n]=arg(key).split(':');table[+day-1]=+n}
console.log(JSON.stringify({seeds:from+'..'+(from+count-1),debts:D.debts.slice(0,4).join(' '),spinCost:D.prices.slice(0,4).join(' ')}))
for(const [name,o] of Object.entries(policies)){
 const rows=Array.from({length:count},(_,i)=>play(from+i,o))
 console.log(name,JSON.stringify(summarize(rows)))
}
D.debts.splice(0,D.debts.length,...original.debts);D.prices.splice(0,D.prices.length,...original.prices)
if(process.argv.includes('--check')){
 const a=E.start(E.fresh(),'plain',7)
 assert.equal(E.debt(a),75n);doIt(a,'firstAid');assert.equal(E.debt(E.decode(E.encode(a))),60n)
 doIt(a,'firstAid');assert.equal(E.debt(a),75n);doIt(a,'firstAid')
 a.cash=60n;doIt(a,'deposit',60n);assert(!E.act(a,'firstAid'));doIt(a,'pay')
 assert.equal(E.debt(a),200n);assert.equal(E.debt(E.restart(a,'plain',8)),75n)
 // Free spin with an empty wallet, final deposit before payment, both exits and save round trip.
 const s=E.start(E.fresh(),'plain',1);s.cash=0n
 assert.deepEqual(E.packages(s),[{count:1,price:0n,tickets:1}])
 s.bank=100n;doIt(s,'start',0);assert(!E.act(s,'pay'));doIt(s,'spin');doIt(s,'pay');assert.equal(s.day,2)
 const t=E.start(E.fresh(),'plain',2);t.cash=80n;assert(!E.act(t,'pay'));doIt(t,'deposit',75n);assert.deepEqual(E.decode(E.encode(t)),t);doIt(t,'pay');assert.equal(t.day,2)
 for(const white of [false,true]){
  const m=E.fresh();m.loop=white;m.drawers=4;m.bones=4
  const u=E.start(m,'plain',1)
  for(let i=0;i<4;i++)doIt(u,'bone')
  u.tickets=1;doIt(u,'skull')
  while(u.day<9){
   if(u.day===5||white&&u.day===7)u.red=true
   u.bank=E.debt(u);doIt(u,'pay');doIt(u,'answer','skip')
   if(u.keys)doIt(u,'drawer')
  }
  doIt(u,'key');doIt(u,'exit');assert.equal(u.end,white?'dawn':'loop')
 }
 console.log('free spin, last deposit, loop, dawn and restore OK')
}
}
