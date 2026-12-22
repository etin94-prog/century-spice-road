const assert=require('node:assert/strict'),E=require('../dist/cloverpit-engine'),D=require('../dist/cloverpit-data')
const run=(seed=1)=>E.start(E.fresh(),'plain',seed)
const doIt=(s,a,k)=>assert.ok(E.act(s,a,k),a+' '+k)
const full=Array(15).fill(6)
assert.equal(new Set(D.patterns.map(p=>p.name)).size,11)
for(const p of D.patterns){
  const grid=full.map((_,i)=>p.cells.includes(i)?0:1+i%6)
  assert(E.matches(grid).includes(p),p.name)
}
assert(E.matches(full).some(p=>p.name==='잭팟'))
assert(!E.matches(full).some(p=>p.name==='가로'))
{
  const s=run();s.cash=0n
  assert.deepEqual(E.packages(s),[{count:1,price:0n,tickets:1}])
  s.bank=100n;doIt(s,'start',0);assert(!E.act(s,'pay'));doIt(s,'spin')
  assert(s.cash>=7n);doIt(s,'pay');assert.equal(s.bank,25n);assert.equal(s.tickets,9)
  assert(!E.act(s,'deposit',-1));assert(!E.act(s,'deposit',s.cash+1n))
  s.cash=10n**400n;assert.deepEqual(E.decode(E.encode(s)),s)
}
{
  const s=run();s.tickets=20;s.shop=['hand'];doIt(s,'buy','hand')
  assert(!E.act(s,'buy','hand'));doIt(s,'start',1);doIt(s,'use','hand')
  assert.equal(E.stats(s).luck,7);assert(!E.act(s,'use','hand'))
  const copy=E.decode(E.encode(s));doIt(s,'spin');doIt(copy,'spin');assert.deepEqual(s,copy)
  assert.equal(E.stats(s).luck,0)
}
{
  const s=run();s.day=7;s.bank=90n;s.pot=44n;s.bag=['rosary']
  const bad=[7,7,7,...full.slice(3)]
  E.score(s,bad);assert.equal(s.pot,44n);assert.equal(s.bag.length,0)
  E.score(s,bad);assert.equal(s.pot+s.cash,0n);assert.equal(s.bank,90n)
  s.white=true;s.pot=31n;E.score(s,[8,8,8,...full.slice(3)]);assert.equal(s.pot,62n)
}
{
  const s=run();s.day=12;s.left=1;doIt(s,'start',0)
  while(s.spins)doIt(s,'spin')
  assert(s.expires);assert(!s.end)
  assert(E.act(s,'tick',null,s.expires))
  assert.equal(s.end,'fall');assert(!E.act(s,'start',1))
}
for(const white of [false,true]){
  const m=E.fresh();m.loop=white;m.drawers=4;m.bones=4
  const s=E.start(m,'plain',1)
  for(let i=0;i<4;i++)doIt(s,'bone')
  s.tickets=1;doIt(s,'skull')
  while(s.day<9){
    if(s.day===5||white&&s.day===7)s.red=true
    s.bank=E.debt(s);doIt(s,'pay');doIt(s,'answer','skip')
    if(s.keys)doIt(s,'drawer')
  }
  assert.equal(s.white,white);doIt(s,'key');doIt(s,'exit')
  assert.equal(s.end,white?'dawn':'loop')
}
// Carry only legitimately unlocked drawers, memory cards and stored items between runs.
function play(s,saveSpins=7n){
  const second=s.meta.loop;doIt(s,'filter','기존')
  const priority=['reel','hand','horseshoe','mirror','purse','lens','cell','ruler','echo','last','jam','mint','spring','heart','stamp','press']
  while(!s.end&&s.day<=16){
    if(s.expires){doIt(s,'fall');break}
    if(s.keys)doIt(s,'drawer')
    while(s.shelves.includes('bone'))doIt(s,'bone')
    if(s.meta.drawers===4&&!s.skull&&s.tickets)doIt(s,'skull')
    if(s.keyDay&&s.day>s.keyDay&&(!second||s.white)){
      for(const k of [...s.bag])E.act(s,'store',k)
      doIt(s,'key');doIt(s,'exit');break
    }
    if(s.call){
      const options=['strong','pattern','again','long','line','long1','short1','fruit','green','gem','seven','tickets','space','jack','fast','sacred']
      doIt(s,'answer',s.call.kind==='red'?(second?'skip':['money','day','bet3','crypt','shiny','mould','free','head','curse'].find(k=>s.call.choices.includes(k))):options.find(k=>s.call.choices.includes(k))||'skip')
    }
    for(const k of priority)if(E.X.canBuy(s,k))doIt(s,'buy',k)
    if(s.opened&&s.bag.length>=s.meta.drawers){
      for(const k of [...s.bag])E.act(s,'store',k)
      break
    }
    if(s.bank+s.cash>=E.debt(s)+E.cost(s)*7n||(!s.left&&s.bank+s.cash>=E.debt(s))){
      const n=E.debt(s)-s.bank;if(n>0n)doIt(s,'deposit',n)
      // Chasing the white phone: keep playing paid-up rounds so a late 666 turns the next call red.
      if(second&&!s.white&&!s.red&&s.left&&s.day>=3&&s.cash>=E.cost(s)){doIt(s,'start',E.packages(s).length-1);while(s.spins)doIt(s,'spin');continue}
      const restored=E.decode(E.encode(s))
      doIt(restored,'pay');doIt(s,'pay')
      assert.deepEqual(restored,s,'payment after restore')
      continue
    }
    const reserve=E.cost(s)*saveSpins
    if(s.cash>reserve)doIt(s,'deposit',s.cash-reserve)
    doIt(s,'start',E.packages(s).length-1)
    while(s.spins){
      if(s.spins===1)for(const k of ['hand','cell'])if(s.bag.includes(k))doIt(s,'use',k)
      doIt(s,'spin')
    }
  }
  return s
}
if(process.argv.includes('--compare')){
 for(const reserve of [7n,4n]){
  const sample=Array.from({length:50},(_,i)=>play(run(i+1),reserve))
  console.log({reserve,secondDay:sample.filter(s=>s.day>=2).length,days:sample.reduce((n,s)=>n+s.day,0)})
 }
}
const deadlines={}
let campaign=run()
for(let seed=1;seed<=4000&&!campaign.meta.dawn;seed++){
  if(seed>1)campaign=E.restart(campaign,campaign.meta.drawers>=2?'wounds':campaign.meta.best>=2?'mint':'plain',seed)
  play(campaign)
  const day=deadlines[campaign.day]??={attempts:0,ends:{},short:0}
  day.attempts++
  const ending=campaign.end||'stored'
  day.ends[ending]=(day.ends[ending]||0)+1
  if(campaign.bank+campaign.cash<E.debt(campaign))day.short++
  if(campaign.opened||campaign.end==='loop'||campaign.end==='dawn')
    console.log({seed,drawers:campaign.meta.drawers,end:campaign.end,day:campaign.day})
  campaign=E.decode(E.encode(campaign))
}
if(process.argv.includes('--report'))console.log(JSON.stringify(deadlines))
assert(campaign.meta.loop&&campaign.meta.dawn)
console.log('CloverPit rules, saves and routes passed')

for(const bag of [[],['florid'],['evil'],['florid','evil']]){
 const run=E.start(E.fresh(),'plain',7)
 run.bag=bag.map(k=>k==='florid'?'food':k)
 if(bag.includes('florid'))run.fx.traits.food='florid'
 run.bank=E.debt(run)
 const before=run.tickets,preview=E.payment(run)
 assert.equal(preview.tickets,(12+3*Number(bag.includes('florid')))*(bag.includes('evil')?2:1))
 assert(E.act(run,'pay'))
 assert.equal(run.tickets-before,preview.tickets)
 assert.equal(E.cost(run),preview.nextCost)
}
