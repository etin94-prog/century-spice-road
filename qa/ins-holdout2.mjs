// Second independent sample for Skull Storm 250: mantis deck, all 15 skulls,
// ranked (normal record) mode, one full run per seed. Seeds: ins-holdout2.json.
//
// node qa/ins-holdout2.mjs run   --strategy new|base [--shard i/n]   one shard
// node qa/ins-holdout2.mjs merge --strategy new|base [--shards n]    check and merge
// --label names the output files (default: the strategy name).
//
// Shards go to docs/ins-storm-proof/holdout2/<strategy>-<i>.json. The merged log
// docs/ins-storm-proof/<strategy>-holdout2.json has the same shape as the
// earlier mantis-holdout.json, so qa/ins-storm-browser.cjs can replay it.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const file=p=>new URL(p,import.meta.url)
const read=p=>JSON.parse(readFileSync(file(p)))
const save=(p,x)=>writeFileSync(file(p),JSON.stringify(x,null,1)+'\n')
const sha=p=>createHash('sha256').update(readFileSync(file(p))).digest('hex')
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]}
const mode=process.argv[2],strategy=arg('strategy','new'),label=arg('label',strategy)
assert.ok(!Object.keys(process.env).some(k=>k.startsWith('INS_')),'unset INS_* tuning variables: the measured strategy is the committed default')
const seeds=read('ins-holdout2.json')
assert.equal(seeds.length,1000)
assert.equal(new Set(seeds).size,1000)
for(const p of ['ins-fixed-sample.json','ins-holdout.json','ins-random-seeds.json'])assert.ok(!read(p).some(s=>seeds.includes(s)),p+' overlaps')
const strategyFile=strategy==='base'?'ins-storm-6725ba9.mjs':'ins-storm.mjs'
const plannerFile=strategy==='base'?'ins-planner-6725ba9.mjs':'ins-planner.mjs'
const dir='../docs/ins-storm-proof/holdout2/'
const stamp={policy:'mantis',strategyName:strategy,seedList:sha('ins-holdout2.json'),bundle:existsSync(file('../inscryption-local.html'))?sha('../inscryption-local.html'):null,
 rules:['ins-battle.mjs','ins-game.mjs','ins-cards.mjs','ins-encounters.mjs'].map(f=>sha('../dist/'+f)),strategy:sha(strategyFile),planner:sha(plannerFile),width:2}
if(mode==='run'){
 const {run}=await import('./'+strategyFile)
 const [shard,shards]=arg('shard','0/1').split('/').map(Number)
 let old
 for(const prior of read('ins-unlocks.json'))old=run(prior.seed,old,2).g
 assert.equal(old.profile.level,13)
 mkdirSync(file(dir),{recursive:true})
 const out=dir+label+'-'+shard+'.json'
 let log={...stamp,shard,shards,attempts:[]}
 try{const prior=read(out);if(JSON.stringify({...prior,attempts:0})===JSON.stringify({...log,attempts:0}))log=prior}catch{}
 const mine=seeds.filter((_,i)=>i%shards===shard)
 for(const seed of mine.slice(log.attempts.length)){
  const {g,trace}=run(seed,old,2,false,false,undefined,'mantis')
  const last=trace.battles.at(-1),won=g.screen==='challengeWon'
  const entry={seed,screen:g.screen,inputs:trace.buttons.length,fights:trace.battles.length,zone:g.zone,enemy:last?.enemy,phase:last?.phases.at(-1)}
  if(won){
   assert.ok(g.profile.storm&&g.profile.royal&&g.profile.best===250&&g.challenges.length===15)
   assert.ok(trace.battles.length===13&&trace.battles.every(x=>x.outcome==='win'))
   entry.trace=trace
   console.log('won',seed)
  }
  log.attempts.push(entry)
  if(log.attempts.length%20===0){save(out,log);console.log(label,shard,log.attempts.length)}
 }
 save(out,log)
}
if(mode==='merge'){
 const shards=+arg('shards',3),parts=Array.from({length:shards},(_,i)=>read(dir+label+'-'+i+'.json'))
 for(const p of parts)for(const k of Object.keys(stamp))assert.deepEqual(p[k],stamp[k],'stale shard '+k)
 const bySeed=new Map(parts.flatMap(p=>p.attempts).map(a=>[a.seed,a]))
 const attempts=seeds.map(s=>bySeed.get(s)).filter(Boolean)
 const count=f=>attempts.filter(f).length
 const z1=count(x=>x.zone>=1),z2=count(x=>x.zone>=2),wins=count(x=>x.screen==='challengeWon')
 const summary={runs:attempts.length,unfinished:count(x=>!['challengeWon','challengeLost'].includes(x.screen)),
  region1:z1,region2:z2,region2Rate:+(100*z2/z1).toFixed(2),royal:count(x=>x.zone>=3),wins,winRate:+(100*wins/attempts.length).toFixed(2),
  winSeeds:attempts.filter(x=>x.screen==='challengeWon').map(x=>x.seed)}
 assert.equal(attempts.length,1000,'missing seeds')
 save('../docs/ins-storm-proof/'+label+'-holdout2.json',{...stamp,summary,attempts:attempts.map(({trace,...a})=>a)})
 const winners=attempts.filter(x=>x.trace).map(x=>x.trace)
 if(winners.length)save('../docs/ins-storm-proof/'+label+'-holdout2-wins.json',winners)
 console.log(summary)
}
