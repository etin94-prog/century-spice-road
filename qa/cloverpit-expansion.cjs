const assert=require('node:assert/strict')
const E=require('../dist/cloverpit-engine'),D=require('../dist/cloverpit-data')
const {C,X}=E
const fresh=()=>{const s=E.start(E.fresh(),'plain',42);s.day=4;s.cash=5000n;s.tickets=100;s.meta.drawers=4;return s}
const act=(s,a,k)=>assert(E.act(s,a,k),a+' '+k)
assert.equal(Object.keys(C.items).length,198)
for(const [k,[name,price,desc,,cap,tier]] of Object.entries(C.items)){
 assert(name&&desc&&tier&&Number.isInteger(price),k)
 const s=fresh()
 X.give(s,k)
 if(s.end)continue
 act(s,'start',1)
 if(cap)act(s,'activate')
 for(let i=0;i<40&&s.spins;i++)act(s,'spin')
 assert.deepEqual(E.decode(E.encode(s)),s,k)
 assert(s.cash>=0n&&Number.isFinite(s.tickets),k)
}
for(const [id,ids] of Object.entries(C.recipes)){
 const s=fresh();s.bag=ids.filter(k=>k!=='corpse');s.parts=1;s.limbs=[X.limb[id]??0]
 for(const k of ids)assert(C.items[k],k)
 act(s,'fuse',ids.join(','))
 assert(s.meta.seen.includes(id),id)
}
{
 const s=fresh();s.bag=['rock','double','ring'];act(s,'start',1);act(s,'activate')
 assert.equal(E.stats(s).luck,8);assert.equal(s.fx.sm,3n);assert.equal(X.charge(s,'ring'),0)
 while(s.spins)act(s,'spin')
 assert.equal(X.charge(s,'ring'),1)
}
{
 const s=fresh();s.bag=['possess','ritual','shadow'];act(s,'start',1);act(s,'activate');act(s,'spin')
 assert.equal(s.grid.filter(i=>i===7).length,3);assert.equal(s.fx.free,3);assert.equal(s.spins,9)
}
{
 const s=fresh();s.bag=['member'];s.shop=['stocks'];s.fx.offer.stocks='spec'
 assert.equal(X.price(s,'stocks'),3);act(s,'buy','stocks');assert.equal(E.rate(s),15)
 act(s,'store','stocks');assert.equal(E.rate(s),7);act(s,'take','stocks');assert.equal(E.rate(s),15)
}
{
 const s=fresh();delete s.fx;const old=E.decode(E.encode(s));act(old,'start',0);act(old,'spin')
 assert(old.fx);assert.equal(old.spins,2)
}
console.log('198 catalog entries, all named recipes, charged effects, forced special, traits and legacy save passed')

{
 const s=fresh();s.day=1;s.left=0;s.bank=65n;s.cash=10n
 assert(E.act(s,'roll',null,100));assert.equal(s.expires,15100)
 s.shop=['case'];assert(E.act(s,'buy','case',200));assert.equal(s.expires,undefined)
 s.cash=0n;E.reconcile(s,300);assert.equal(s.expires,15300)
 E.reconcile(s,900);assert.equal(s.expires,15300)
 E.reconcile(s,15300);assert.equal(s.end,'fall')
}
