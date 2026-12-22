// E1-P4a, engine side: every step is resumed from a JSON save (the app's own mapScores round trip,
// profile dropped and reattached as the app does) and must continue exactly like the live run.
// Repeated taps must never pay twice: a second cash-out, a second buy of the same shelf slot, a second
// shop exit, and the ante-8 reward / endless switch called twice.
// node qa/balatro-p4a.mjs [first=3101] [count=12]
import assert from 'node:assert/strict'
import * as P3 from './balatro-p3.mjs'
import * as E from '../dist/balatro-engine.mjs?v=e1-1'
import * as S from '../dist/balatro-score.mjs?v=e1-1'
const nums=process.argv.slice(2).map(Number).filter(n=>n>0),first=nums[0]||3101,count=nums[1]||12
const pure=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='profile'?undefined:v))
const saved=s=>{const r={...s};delete r.profile;return JSON.parse(JSON.stringify(S.mapScores(r,S.storedScore)))}
const loaded=(d,profile)=>{const r=S.mapScores(d,S.loadedScore);r.profile=profile;return r}
const t={runs:0,steps:0,twins:0,cash2:0,buy2:0,leave2:0,won:0,endless:0,endlessSteps:0}
function twin(s){
 // Resume mid-run: the reloaded copy plays the next step and must land on the same state.
 const copy=loaded(saved(s),s.profile)
 assert.deepEqual(pure(copy),pure(s),'save round trip')
 return copy
}
for(let n=first;n<first+count;n++){
 for(const name of ['hands','economy']){
  t.runs++
  const {s}=P3.play('PLUS'+n,name,st=>{
   t.steps++
   // Resume in place every 7th step: the run continues from the reloaded copy.
   if(t.steps%7===0){t.twins++;const r=twin(st);for(const k of Object.keys(st))delete st[k];Object.assign(st,r)}
   if(st.phase==='cash'){
    const a=structuredClone({...st,profile:null});a.profile=st.profile
    E.cash(a);const money=a.money,phase=a.phase,ante=a.ante,blind=a.blind;E.cash(a)
    assert.equal(a.money,money,'second cash-out pays again');assert.equal(a.phase,phase);assert.equal(a.ante,ante);assert.equal(a.blind,blind);t.cash2++
   }
   if(st.phase==='shop'){
    const a=structuredClone({...st,profile:null});a.profile=st.profile
    const i=a.goods.findIndex(x=>x&&E.afford(a,E.price(a,x))&&E.room(a,x))
    if(i>=0){
     const before=a.money,len=a.goods.length,item=a.goods[i];E.buy(a,'goods',i)
     if(a.money<before){
      const spent=before-a.money,got=a.j.length+a.items.length
      // Same slot again: the shelf moved on, so either nothing happens or a different item is bought at its own price.
      const next=a.goods[i],m2=a.money;E.buy(a,'goods',i)
      // Only a different item that is now in the slot may be bought, and only at its own price.
      if(next&&next!==item){if(a.money!==m2)assert.equal(m2-a.money,E.price({...a,money:m2},next))}
      else assert.equal(a.money,m2,'bought the same item twice')
      assert(spent>0);t.buy2++
     }
    }
    const b=structuredClone({...st,profile:null});b.profile=st.profile
    E.leaveShop(b);const snap=pure(b);E.leaveShop(b);assert.deepEqual(pure(b),snap,'second shop exit');t.leave2++
   }
  })
  const plain=P3.play('PLUS'+n,name).s
  assert.deepEqual(pure(s),pure(plain),'resumed run ends like the uninterrupted run')
  if(s.phase==='won'){
   t.won++
   const money=s.money;E.cash(s);assert.equal(s.money,money,'won: cash pays again')
   const resumed=twin(s)
   E.nextShop(s);const snap=pure(s);E.nextShop(s);assert.deepEqual(pure(s),snap,'endless switch twice')
   assert.equal(s.ante,9);assert.equal(s.phase,'shop')
   E.nextShop(resumed);assert.deepEqual(pure(resumed),snap,'endless switch after resume')
   // A few endless blinds, live and resumed, stay identical.
   for(let k=0;k<30&&!['lost'].includes(s.phase);k++){
    for(const x of [s,resumed]){
     if(x.phase==='shop')E.leaveShop(x)
     else if(x.phase==='blind')E.begin(x)
     else if(x.phase==='play')E.act(x,x.hand.slice(0,5))
     else if(x.phase==='cash')E.cash(x)
     else if(x.phase==='pack')E.take(x,-1)
    }
    assert.deepEqual(pure(resumed),pure(s),'endless twin');t.endlessSteps++
    if(k%5===4){const r=twin(s);Object.keys(resumed).forEach(k=>delete resumed[k]);Object.assign(resumed,r)}
   }
   t.endless++
  }
 }
}
console.log(JSON.stringify(t))
assert(t.won>=1,'no ante-8 win in the sample');assert(t.buy2>=50&&t.cash2>=50)
console.log('balatro P4a: resume twins, single cash-out, single purchase, single shop exit, ante-8 reward and endless OK')
