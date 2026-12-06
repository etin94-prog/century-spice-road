// Replay the old 354 seeds with the original policy. Optional module path
// allows checking a snapshot whose run() exposes the same phase observer.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const file=p=>new URL('../docs/ins-storm-proof/'+p,import.meta.url)
const before=!!process.argv[2]
const {run}=await import(process.argv[2]||'./ins-storm.mjs')
const previous=JSON.parse(readFileSync(file('previous.json')))
const attempts=[]
for(const prev of previous.attempts){
 const encounters=[]
 const observe=(g,r)=>{
  if(g.zone!==0)return
  const b=g.b
  encounters.push({enemy:r.enemy,phase:b.phase,rating:b.rating,hand:b.hand.map(c=>c.id),
   deckGod:g.deck.some(c=>c.id==='god'),items:[...g.items],money:g.money,
   board:b.me.map((c,i)=>c?[c.id,c.p,c.s]:null),sig:g.enemySig})
 }
 globalThis.observe=observe
 const {g,trace}=run(prev.seed,null,2,true,false,observe)
 const last=trace.battles.at(-1)
 const result={seed:prev.seed,screen:g.screen,fights:trace.battles.length,phase:last.phases.at(-1),encounters}
 if(before){
  for(const k of ['seed','screen','fights','phase'])assert.equal(result[k],prev[k])
  assert.equal(trace.buttons.length,prev.inputs)
 }
 attempts.push(result)
}
writeFileSync(file(before?'before.json':'after.json'),JSON.stringify(attempts)+'\n')
console.log(Object.fromEntries(Object.entries(Object.groupBy(attempts,x=>x.fights+'-'+x.phase)).map(([k,v])=>[k,v.length])))
