// E3-P4a · 클로버핏 quit-and-resume at the three risky moments, engine level.
// node qa/cloverpit-p4a.cjs [seeds=40]
// Each case runs a twin: the live state and a copy that went through encode → decode (the save).
// Both then take the same actions; deposit, door/key colour, unlocks and spins left must match.
const assert=require('node:assert/strict'),E=require('../dist/cloverpit-engine')
const count=+(process.argv[2]||40)
const go=(s,a,k)=>assert.ok(E.act(s,a,k,0),a+' '+k)
const twin=s=>E.decode(E.encode(s))
const same=(a,b,why)=>assert.equal(E.encode(a),E.encode(b),why)
const seen={lastDeposit:0,freeSpin:0,doorRed:0,doorWhite:0,unlock:0}
for(let seed=1;seed<=count;seed++){
 // 1 · last deposit just before the deadline: no spins left, wallet covers the gap.
 {
  const s=E.start(E.fresh(),'plain',seed);go(s,'firstAid')
  while(s.left){go(s,'start',E.packages(s).length-1);while(s.spins)go(s,'spin')}
  s.cash+=E.debt(s)
  const gap=E.debt(s)-s.bank
  go(s,'deposit',String(gap))
  const r=twin(s);same(s,r,'after last deposit')
  assert.equal(r.bank,E.debt(r));assert.equal(r.left,0)
  go(s,'pay');go(r,'pay');same(s,r,'paid after restore')
  // A second pay must not charge or reward twice.
  assert(!E.act(r,'pay',undefined,0),'second pay refused')
  assert.equal(r.day,2);seen.lastDeposit++
 }
 // 2 · free spin with an empty wallet, quit between the spins of that round.
 {
  const s=E.start(E.fresh(),'plain',seed);s.cash=0n
  assert.deepEqual(E.packages(s).map(p=>p.price),[0n])
  go(s,'start',0)
  const before=s.spins,r=twin(s)
  same(s,r,'free spin armed')
  while(s.spins){go(s,'spin');go(r,'spin');same(s,r,'free spin result')}
  assert.equal(r.left,2);assert(before>=1);seen.freeSpin++
 }
 // 3 · door opened (red key, then white key route), quit, resume, leave.
 for(const white of [false,true]){
  const m=E.fresh();m.loop=white;m.drawers=4;m.bones=4
  const u=E.start(m,'plain',seed)
  for(let i=0;i<4;i++)go(u,'bone')
  u.tickets=1;go(u,'skull')
  while(u.day<9){
   if(u.day===5||white&&u.day===7)u.red=true
   u.bank=E.debt(u);go(u,'pay');go(u,'answer','skip')
   if(u.keys)go(u,'drawer')
  }
  go(u,'key')
  const r=twin(u);same(u,r,'door open')
  assert.equal(r.door,white?'white':'red');assert.equal(r.white,u.white)
  const unlockedBefore=E.unlocked(r.meta).join()
  go(u,'exit');go(r,'exit');same(u,r,'exit after restore')
  assert.equal(r.end,white?'dawn':'loop')
  // Unlocks granted by the ending are the same and survive a second save.
  const rr=twin(r);assert.deepEqual(E.unlocked(rr.meta),E.unlocked(u.meta))
  if(E.unlocked(rr.meta).join()!==unlockedBefore)seen.unlock++
  assert(!E.act(rr,'exit',undefined,0),'second exit must be refused')
  seen[white?'doorWhite':'doorRed']++
 }
}
console.log(JSON.stringify(seen))
console.log('cloverpit P4a: last deposit, free spin, door, unlock restore OK')
