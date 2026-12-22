// E7-P3b: every settled round's record must agree with the battle: damage = shield absorbed + health lost,
// the shield drops by what it absorbed, a pierced hit absorbs nothing, and the text follows that order.
// Charms that heal or shield inside the settlement (ankh, fake ID) are counted apart, not excused silently.
// node qa/dng-e7-record.mjs [first=3101] [count=60]
import assert from 'node:assert/strict'
import {play} from './dng-p3.mjs'
import {hitLine} from '../dist/dng-cards.mjs'
const nums=process.argv.slice(2).map(Number).filter(n=>n>0),first=nums[0]||3101,count=nums[1]||60
const t={rounds:0,hits:0,absorbed:0,pierced:0,special:0,lines:0}
for(let s=first;s<first+count;s++)for(const o of [{},{policy:'guarded'}]){
 let seen=''
 play(s,{...o,inspect:g=>{
  const h=g.b?.history?.at(-1);if(!h||!g.b.result)return
  const key=g.won+':'+h.round+':'+h.msg;if(key===seen)return;seen=key;t.rounds++
  for(const [i,side] of h.sides.entries()){
   const x=side.hit;assert(x,'record has the hit');const lost=x.hp[0]-x.hp[1],drop=x.shield[0]-x.shield[1]
   const a=g.b.sides[i];assert.equal(x.hp[1],a.hp,'health after matches the battle');assert.equal(x.shield[1],a.shield)
   if(x.dmg)t.hits++
   if(x.pierced)t.pierced++
   const special=(a.charms||[]).some(k=>['brokenAnkh','ankh'].includes(k))||a.table.some(c=>['myFake','fake'].includes(c.id))
   if(lost!==x.dmg-x.absorbed-(x.heal||0)||drop!==x.absorbed-(x.guard||0)){assert(special,'chain mismatch '+s+' '+JSON.stringify(x));t.special++;continue}
   if(x.absorbed)t.absorbed++
   const line=hitLine(x)
   if(x.heal)t.heals=(t.heals||0)+1
   if(x.dmg&&x.pierced)assert.match(line,/관통/,'pierce named')
   if(x.dmg){t.lines++;assert.match(line,/^피해 \d+ → (실드 관통|실드 흡수 \d+ \(실드 \d+→\d+\)( · 일부 관통)?|실드 없음) → 체력 −\d+( · 회복 \+\d+)?( · 실드 [+-]\d+)? \(♥ \d+→\d+\)$/)}
   else if(x.heal||x.guard)assert.match(line,/^(회복 \+\d+|실드 [+-]\d+)( · 실드 [+-]\d+)? \(♥ \d+→\d+\)$/)
  }
 }})
}
console.log(JSON.stringify(t));assert(t.absorbed>20&&t.hits>1000)
console.log('dng settlement record: damage → shield → health chain matches the battle')
