// Values taken from the original's public tables: payout without a cell-count term,
// lever and restock costs, deadline bonus, phone pools and reroll price, memory cards.
const assert=require('node:assert/strict'),E=require('../dist/cloverpit-engine.js')
const fresh=(memory='plain',seed=3)=>{const m=E.fresh();m.drawers=2;return E.start(m,memory,seed)}
let s=fresh();s.spins=3
E.score(s,[1,1,1,0,2, 3,4,5,6,0, 2,3,4,5,6]);assert.equal(s.pot,2n,'three lemons pay value × 1')
s=fresh();s.spins=3;E.score(s,Array(15).fill(1))
assert.equal(s.hits.find(p=>p.name==='잭팟').amount,20n);assert.equal(s.hits.find(p=>p.name==='눈').amount,16n)
s=fresh();assert.deepEqual([1,2,3,6,10,13,14].map(d=>(s.day=d,Number(E.cost(s)))),[1,2,4,20,108,214,78])
s.day=1;assert.equal(E.reward(s),6n);s.day=5;assert.equal(E.reward(s),60n)
s.rolls=0;assert.equal(E.reroll(s),300n);s.rolls=1;assert.equal(E.reroll(s),360n);s.rolls=3;assert.equal(E.reroll(s),519n)
assert.equal(E.phoneCost(s),4);s.tickets=4;s.call={kind:'normal',choices:['fruit'],viewed:true}
assert(E.act(s,'phoneRoll'));assert.equal(s.tickets,0);assert.equal(E.phoneCost(s),5)
const kinds={normal:new Set,red:new Set,white:new Set}
for(let seed=1;seed<400;seed++){
  const r=fresh('plain',seed);r.day=4;r.bank=E.debt(r);if(seed%3===1)r.red=true;if(seed%3===2)r.white=true
  assert(E.act(r,'pay'));for(const k of r.call.choices)kinds[r.call.kind].add(k)
}
assert.deepEqual([...kinds.red].sort(),['bet3','crypt','curse','day','free','head','money','mould','shiny'])
assert.deepEqual([...kinds.white].sort(),['again','fast','heal','line','long','pattern','sacred','strong'])
for(const k of ['greed','blood','deal','light','sky','peace','gift','rate','luck','trait'])assert(!kinds.normal.has(k)&&!kinds.red.has(k)&&!kinds.white.has(k),k)
s=fresh();s.cash=10n;s.tickets=3;s.call={kind:'red',choices:['money','crypt','head'],viewed:false}
assert(E.act(s,'answer','money'));assert.deepEqual([s.cash,s.tickets,s.pact],[20n,0,true])
s=fresh();s.tickets=3;s.cash=9n;s.call={kind:'red',choices:['free','day'],viewed:false};assert(E.act(s,'answer','free'))
assert.equal(s.fx.gratis.length,2);assert.equal(E.X.price(s,s.fx.gratis[0]),0);assert(E.act(s,'buy',s.fx.gratis[0]))
s=fresh();s.call={kind:'red',choices:['bet3'],viewed:false};E.act(s,'answer','bet3');assert.deepEqual(E.stats(s).weights,[13,13,10,10,4,4,2.5])
// Offers stored by earlier versions still resolve.
s=fresh();s.call={kind:'red',choices:['greed'],viewed:false};assert(E.act(s,'answer','greed'));assert.equal(s.scale,4n)
assert.equal(E.encode(E.decode(E.encode(s))),E.encode(s))
const card=m=>fresh(m,7)
assert.equal(card('cold').tickets,12);assert.equal(E.debt(card('wounds')),37n);assert.equal(card('wounds').bank,15n)
assert.equal(card('sacrifices').slots,6);assert.equal(card('desperate').shop.length,3);assert.equal(card('desperate').fx.free,2)
assert.equal(E.stats(card('dunce')).weights.reduce((a,b)=>a+b),67-[13,13,10,10,8,8,5].filter((w,i)=>E.stats(card('dunce')).weights[i]<w).reduce((a,b)=>a+b)/2)
s=card('expensive');assert.equal(Object.keys(s.fx.offer).length,s.shop.filter(k=>!E.X.instant.includes(k)).length)
s=card('recovery');s.day=3;assert.equal(E.risk(s),3)
s=card('important');s.day=3;s.spins=3;s.award=1;assert.equal(E.risk(s),3);s.award=2;assert.equal(E.risk(s),.75)
s=card('cold');s.cash=50n;E.act(s,'start',0);while(s.spins)E.act(s,'spin');assert.equal(s.tickets,12)
assert(!E.unlocked(E.fresh()).includes('cold'))
console.log('Original payout, costs, phone pools, traits and memory cards passed')
