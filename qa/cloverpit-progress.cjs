const assert=require('node:assert/strict')
const E=require('../dist/cloverpit-engine'),{C,X,P}=E
const fresh=()=>E.start(E.fresh(),'plain',314)
const act=(s,a,k)=>assert(E.act(s,a,k),a+' '+k)
const pay=s=>{s.bank=E.debt(s);act(s,'pay')}
for(const [id,{event,goal}] of Object.entries(P.rules)){
 const s=fresh()
 assert(C.items[id],id)
 assert(!X.pool(s).includes(id),id)
 P.record(s,event,goal-1)
 assert(!P.open(s,id),id)
 P.record(s,event)
 assert(X.pool(s).includes(id),id)
 assert(P.open(E.restart(E.decode(E.encode(s)),'plain'),id),id)
}
{
 const s=fresh();P.record(s,'run:pepper')
 const t=E.restart(s,'plain');P.record(t,'run:pepper')
 assert(!P.open(t,'rock'));t.shop=['chili'];t.tickets=3;act(t,'buy','chili')
 assert(P.open(t,'rock'));assert.match(t.unlock,/./)
 delete t.meta.known;t.meta.seen.push('ankh');P.prepare(t)
 assert(P.open(t,'ankh'))
}
{
 const s=fresh()
 act(s,'toilet','large');assert(P.open(s,'large'));assert(!P.open(s,'small'))
 s.bag=['alien','rock','ring'];const d=E.debt(s)
 act(s,'start',1);act(s,'activate')
 assert.equal(E.debt(s),2n*d);assert(P.open(s,'car'))
 assert(!E.act(s,'activate'));assert.equal(E.debt(s),2n*d)
 while(s.spins)act(s,'spin')
 pay(s);assert.equal(X.charge(s,'ring'),3)
}
{
 const s=fresh();s.parts=1;s.limbs=[1];s.bag=['cross']
 assert(!E.act(s,'fuse','corpse,cross'))
 s.limbs=[0];act(s,'fuse','corpse,cross');act(s,'start',1);act(s,'activate')
 assert.equal(s.spins,0);assert.equal(s.left,2);assert.equal(s.fx.pm,8n)
}
{
 const s=fresh();s.bag=['sin'];act(s,'start',0)
 while(s.spins)act(s,'spin')
 act(s,'sell','sin');pay(s);assert.equal(s.cash,0n);assert.equal(s.tickets,0)
}
{
 const s=fresh();s.day=3;s.pot=100000000n;s.spins=1
 E.score(s,[7,7,7,...Array(12).fill(0)])
 for(const id of ['shadow','ritual','gabi'])assert(P.open(s,id),id)
}
{
 const s=fresh()
 for(let i=0;i<3;i++){s.red=true;pay(s);act(s,'pickup')}
 s.red=true;pay(s);assert.equal(s.refused,3);assert(!s.white)
 s.door='red';act(s,'pickup');assert(s.white);assert.equal(s.door,'white')
 act(s,'exit');assert.equal(s.meta.wall,1);assert(P.open(s,'odd'))
 const t=fresh();t.red=true;pay(t);pay(t);assert.equal(t.refused,0)
 t.refused=3;t.pact=true;t.red=true;pay(t);act(t,'pickup');assert(!t.white)
}
{
 const s=fresh();s.total=1;s.offset=2;assert.equal(E.natural(s,0),0)
 s.total=5;s.offset=2;assert([4,5,6,7,8].includes(E.natural(s,0)))
 s.day=2;s.total=21;s.bonusAt=21
 const b=E.natural(s,0);assert(b>=12&&b<=16);assert([26,27].includes(s.bonusAt))
 s.fx.miss=4;assert.equal(E.natural(s,0),5)
 s.bag=['sad'];assert.equal(E.natural(s,0),0)
}
{
 const s=fresh();s.day=3;s.spins=3
 const n=20000,counts=[0,0,0,0]
 for(let i=0;i<n;i++){s.total++;counts[E.generate(s).grid.filter(v=>v===7).length]++}
 for(const [k,p] of [[3,.015],[2,.985*.06],[1,.985*.94*.075]])assert(Math.abs(counts[k]/n-p)<.006,counts)
 console.log('Seeded special symbol counts (0–3)',counts)
}
for(let i=0;i<7;i++){
 const s=fresh();s.bag=['gold'+i]
 let count=0
 for(let j=0;j<500;j++){X.beforeScore(s,Array(15).fill(i));count+=s.fx.mods.filter(v=>v==='gold').length}
 assert(Math.abs(count/7500-[.2,.2,.2,.2,.25,.25,.3][i])<.025)
}
console.log(Object.keys(P.rules).length,'unlock thresholds, migration, calls, surgery, debt, luck and probabilities passed')
