// E4-P4a for Gambonanza: resume twins at every action (including right after a collapse warning),
// the third stalemate, the 25-win ending, and no duplicate payout. QA only.
// node qa/gambonanza-p4a.mjs [first=27] [count=6]
import assert from 'node:assert/strict'
import * as R from '../dist/gambonanza-engine.mjs'
import {play} from './gambonanza-p3.mjs'
const nums=process.argv.slice(2).filter(a=>/^\d+$/.test(a)).map(Number),first=nums[0]||27,count=nums[1]||6
const t={twins:0,warnSaves:0,draws3:0,clears:0,shopTwice:0,endChecks:0}
const pure=g=>JSON.parse(JSON.stringify(g))
for(let seed=first;seed<first+count;seed++)for(const name of ['capture','mixed','reserve']){
 const plain=play(seed,name)
 let warned=false
 // Same run, but the whole state goes through a JSON save boundary before every action.
 const twin=play(seed,name,1500,g=>{
  const fresh=g.phase==='battle'&&g.crumbling&&g.warning.length&&!warned
  warned=g.phase==='battle'&&g.crumbling&&g.warning.length>0
  if(fresh)t.warnSaves++
  const copy=pure(g);for(const k of Object.keys(g))delete g[k];Object.assign(g,copy)
  if(g.phase==='shop'){ // entering the shop again must not pay the stage again
   const before=pure(g);R.shop(g);assert.deepEqual(pure(g),before,'second shop entry changed the run '+seed);t.shopTwice++
  }
 })
 assert.deepEqual([twin.phase,twin.won,twin.game,twin.actions,twin.reason,twin.m.prize,twin.m.interest],[plain.phase,plain.won,plain.game,plain.actions,plain.reason,plain.m.prize,plain.m.interest],'resume twin '+seed+' '+name)
 assert.equal(twin.m.captureMismatch,0)
 t.twins++
 if(/세 번 교착/.test(plain.reason||''))t.draws3++
}
// Third stalemate and the 25-win ending, then nothing more can be paid or played.
for(const [seed,name] of [[27,'capture'],[27,'avoid']]){
 let last
 // The ending is reached with the look-ahead oracle: an engine state check, not a strategy result.
 const r=play(seed,name,1500,g=>{last=g},true)
 assert.equal(r.phase,'clear');assert.equal(r.won,25)
 const end=pure(last)
 R.shop(last);assert.equal(last.phase,'clear');assert.deepEqual(pure(last),end,'clear → shop pays again')
 assert.equal(R.act(last,null),false);assert.equal(R.trade(last,'reroll'),false)
 assert.deepEqual(pure(last),end,'actions after the ending changed the run')
 t.clears++;t.endChecks+=3
}
{
 let last,seen=false
 for(let seed=3101;seed<3133&&!seen;seed++){
  const r=play(seed,'reserve',1500,g=>{last=g})
  if(!/세 번 교착/.test(r.reason||''))continue
  seen=true
  assert.equal(last.phase,'lost');assert.equal(last.draws,3);assert.equal(last.checkpoint,null)
  const end=pure(last);R.start(last);R.shop(last);assert.deepEqual(pure(last),end,'lost run restarted or paid')
  t.endChecks+=2
 }
 assert.ok(seen,'no third stalemate in 3101-3132')
}
console.log(JSON.stringify(t))
console.log('gambonanza P4a: resume twins, collapse-warning saves, third stalemate, 25-win ending OK')
