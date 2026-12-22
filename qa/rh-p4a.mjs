// E8-P4a for 로그 화투: a JSON save boundary at every step (same-month choice, wildcard capture,
// nagari forfeiture, December and the floor-10 re-collection month) changes nothing, and no card,
// relic, month or payout is ever duplicated. QA only.
// node qa/rh-p4a.mjs [first=3101] [count=12]
import assert from 'node:assert/strict'
import {simulate} from './rh-p3.mjs'
import {rent} from '../dist/rh-game.mjs'
const nums=process.argv.slice(2).filter(a=>/^\d+$/.test(a)).map(Number),first=nums[0]||3101,count=nums[1]||12
const t={runs:0,steps:0,choose:0,wild:0,nagari:0,forfeit:0,december:0,thirteen:0,wins:0,coupon:0}
const pure=o=>JSON.parse(JSON.stringify(o))
function audit(r,seen){
 const ids=[...r.hand,...r.field,...r.won,...r.fallen,...(r.stock||[]),...(r.held||[])].map(c=>c.id)
 assert.equal(new Set(ids).size,ids.length,'duplicated card '+r.round+'/'+r.turn)
 assert.equal(new Set(r.relics).size,r.relics.length,'duplicated relic')
 assert.ok(r.round>=seen.round&&r.round<=seen.round+1,'month jumped '+seen.round+'→'+r.round);seen.round=r.round
 assert.ok(Number.isFinite(r.gold)&&r.gold>=0)
}
const cases=[]
for(let s=first;s<first+count;s++)for(const [bias,go] of [['set','first'],['set','sure'],['value','stop']])cases.push({seed:s,bias,go,floor:0})
for(const s of [70,3101,9101])cases.push({seed:s,bias:'set',go:'sure',floor:10})
for(const c of cases){
 const plain=simulate(c.seed,{...c,assist:true})
 const seen={round:1,history:0}
 let prev=null
 const twin=simulate(c.seed,{...c,assist:true,inspect:r=>{
  audit(r,seen)
  if(r.phase==='choose')t.choose++
  if(r.hand.some(x=>x.n===51)&&r.phase==='hand')t.wild++
  if(r.round===12)t.december++
  if(r.round===13)t.thirteen++
  // Rent shown for the month never changes inside the month.
  if(prev&&prev.round===r.round)assert.equal(rent(r),prev.rent,'rent changed inside month '+r.round)
  prev={round:r.round,rent:rent(r)}
  const copy=pure(r);for(const k of Object.keys(r))delete r[k];Object.assign(r,copy)
  t.steps++
 }})
 assert.deepEqual(pure(twin.history),pure(plain.history),'resume twin '+JSON.stringify(c))
 assert.deepEqual([twin.win,twin.round,twin.gold,twin.relics],[plain.win,plain.round,plain.gold,plain.relics])
 for(const h of plain.history){
  assert.ok(!(h.nagari&&h.income),'nagari paid income')
  if(h.nagari){t.nagari++;if(h.forfeited)t.forfeit++}
  if(h.coupon)t.coupon++
 }
 assert.equal(plain.history.filter(h=>h.coupon).length<=2,true,'coupon used more than twice')
 const rounds=plain.history.map(h=>h.round);assert.deepEqual(rounds,rounds.map((_,i)=>i+1),'month history skipped or repeated')
 if(plain.win)t.wins++
 t.runs++
}
console.log(JSON.stringify(t))
console.log('rh P4a: save twins, no duplicated card/relic/month/payout OK')
