// E9-P4a · 구슬비 공방 quit-and-resume, engine level. node qa/guseulbi-p4a.mjs [seeds=24]
// The page saves the run before a drop and only writes again after endDrop, so a quit mid-drop
// resumes at the same aim with the same random state. Checked here for every board:
//  · a drop abandoned half way, then replayed from the save, equals one uninterrupted drop
//    (gain, drop count and ledger counted once)
//  · picking a device for an occupied slot and cancelling leaves grid, springs and offer alone
//  · the last market day settles once: replay from the save before the final drop gives the
//    same total, and a finished run refuses further drops, banking and picks
import assert from 'node:assert/strict'
import * as G from '../dist/guseulbi-engine.mjs'
import {play,policies} from './guseulbi-p3.mjs'
const count=+(process.argv[2]||24)
const copy=r=>JSON.parse(JSON.stringify(r))
const seen={midDrop:0,cancel:0,finalDay:0}
for(const board of Object.keys(G.BOARDS))for(let seed=1;seed<=count;seed++){
 let aims=[],lastAim=null
 const x=play(seed,board,{...policies.build,level:'normal',inspect:run=>{
  if(run.phase==='aim'){lastAim=copy(run);if(aims.length<3&&run.drop===1)aims.push(copy(run))}
 }})
 // 1 · abandoned drop.
 for(const save of aims){
  const live=copy(save),quit=copy(save)
  const sim=G.startDrop(quit);for(let i=0;i<200&&!sim.done;i++)G.stepDrop(sim)
  // The page never wrote `quit` back; the next load reads `save`.
  const resumed=copy(save)
  const a=G.runDrop(live),b=G.runDrop(resumed)
  assert.equal(JSON.stringify(live),JSON.stringify(resumed),board+' '+seed+' replay differs')
  assert.equal(a.gain,b.gain);assert.equal(resumed.drop,save.drop+1)
  const ledger=o=>Object.values(o.ledger).reduce((n,v)=>n+v,0)
  assert.equal(ledger(resumed)-ledger(save),Object.values(b.sources).reduce((n,v)=>n+v,0),'ledger counted once')
  assert.equal(resumed.total,save.total+b.gain)
  seen.midDrop++
 }
 // 2 · replace a device, then cancel.
 {
  const r=G.newRun(seed,board,'market','normal')
  assert(G.pick(r,0));const slot=G.layout(board).slots[3].i;assert(G.place(r,slot))
  G.runDrop(r)
  if(r.phase==='draft'){
   const before=copy(r)
   assert(G.pick(r,0));assert.equal(r.phase,'place')
   assert(G.unpick(r))
   assert.deepEqual(r.grid,before.grid);assert.equal(r.springs,before.springs);assert.deepEqual(r.offer,before.offer)
   assert.equal(r.phase,'draft');seen.cancel++
  }
 }
 // 3 · final market day.
 if(x.won&&lastAim){
  const a=copy(lastAim),b=copy(lastAim)
  G.runDrop(a);G.runDrop(b)
  // Reaching the target early on the last day still asks bank or one more drop.
  for(const r of [a,b])if(r.phase==='bank')assert(G.bank(r,false))
  if(a.phase!=='won')continue
  assert.equal(a.phase,'won');assert.equal(a.total,x.total);assert.equal(JSON.stringify(a),JSON.stringify(b))
  assert.equal(G.startDrop(a),null);assert(!G.bank(a));assert(!G.pick(a,0));assert(!G.skip(a))
  seen.finalDay++
 }
}
console.log(JSON.stringify(seen))
console.log('guseulbi P4a: mid-drop quit, replace cancel and final settlement OK')
