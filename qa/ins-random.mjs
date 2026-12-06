// Fixed-size evaluation. The unlock route is independent of the held-out seeds.
import {run,search} from './ins-storm.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const file=p=>new URL(p,import.meta.url)
const read=p=>JSON.parse(readFileSync(file(p)))
const save=(p,x)=>writeFileSync(file(p),JSON.stringify(x,null,1)+'\n')
const sha=p=>createHash('sha256').update(readFileSync(file(p))).digest('hex')
const held=process.argv.includes('--holdout'),sample=held?'ins-holdout.json':'ins-fixed-sample.json'
const seeds=read(sample)
assert.equal(seeds.length,1000)
assert.equal(new Set(seeds).size,seeds.length)
assert.equal(sha('ins-fixed-sample.json'),'2c6f214a3a3295dfbe62d7cf4e41a1842aab9b30f7060ac79a733c69e0f97cbd')
assert.equal(sha('ins-holdout.json'),'587724ceab5dc9ce128d05c49a448d83122bddb244a57b251b7a2db3e88e5410')
assert.equal(new Set([...read('ins-fixed-sample.json'),...read('ins-holdout.json')]).size,2000)
const policy=process.argv.includes('--planner')?'planner':process.argv.includes('--mantis')?'mantis':process.argv.includes('--prepared')?'prepared':'original'
const out='../docs/ins-storm-proof/'
const log={policy,seedList:sha(sample),bundle:sha('../inscryption-local.html'),strategy:sha('ins-storm.mjs'),planner:sha('ins-planner.mjs'),width:2,attempts:[]}
const history=out+policy+(held?'-holdout':'-fixed')+'.json'
const oldRuns=read('ins-unlocks.json'),winners=[]
let old
for(let l=1;l<=12;l++){
 const prior=oldRuns[l-1]||read('ins-victories.json')[l-1]
 let r=prior&&run(prior.seed,old,2)
 if(r?.g.screen!=='challengeWon')r=search(l,1,20000,2,old,false)
 old=r.g;winners.push(r.trace)
 console.log('unlock',l,r.trace.seed)
 if(process.argv.includes('--unlock'))save('ins-unlocks.json',winners)
}
assert.equal(old.profile.level,13)
if(process.argv.includes('--unlock'))process.exit(0)
let prior={}
try{prior=read(history)}catch{}
if(!process.argv.includes('--fresh')&&prior.policy===policy&&prior.bundle===log.bundle&&prior.strategy===log.strategy&&prior.planner===log.planner&&prior.seedList===log.seedList)log.attempts=prior.attempts
assert.deepEqual(log.attempts.map(x=>x.seed),seeds.slice(0,log.attempts.length))
let wins=log.attempts.filter(x=>x.screen==='challengeWon').length
for(const seed of seeds.slice(log.attempts.length)){
 const first={}
 const {g,trace}=run(seed,old,log.width,false,false,h=>{
  if(h.zone)return
  const b=h.b
  if(h.step===2)first.core=b.hand.some(c=>c.id===(h.modDeck===1?'goat':'god'))
  if(b.boss&&b.phase===2)first.wall=h.items.slice()
 },policy)
 const last=trace.battles.at(-1)
 const result={seed,screen:g.screen,inputs:trace.buttons.length,fights:trace.battles.length,zone:g.zone,enemy:last?.enemy,phase:last?.phases.at(-1)}
 assert.ok(['challengeLost','challengeWon'].includes(g.screen),'unfinished seed '+seed)
 log.attempts.push({...result,first})
 if(g.screen==='challengeWon'){
  assert.ok(g.profile.storm&&g.profile.royal&&g.profile.best===250)
  assert.ok(trace.battles.length===13&&trace.battles.every(x=>x.outcome==='win'))
  if(!wins&&held&&policy==='mantis')save('ins-victories.json',[...winners,trace])
  wins++;console.log('won',log.attempts.length,seed)
 }
 if(log.attempts.length%25===0){save(history,log);console.log(policy,log.attempts.length,wins)}
}
assert.equal(log.attempts.length,seeds.length)
console.log({policy,wins,total:seeds.length})
