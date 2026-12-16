// E7-P4a, engine side. Every step is saved and reloaded (JSON round trip, the shape the app stores):
// a run resumed in place at each step ends exactly like the uninterrupted run, including steps taken
// while a chain of card effects is still queued or a target choice is pending. At each reward the pick
// is repeated after a reload: the deck grows by one card, once, and the chips do not move twice.
// node qa/dng-p4a.mjs [first=3101] [count=60]
import assert from 'node:assert/strict'
import {play} from './dng-p3.mjs'
import {act,profile} from '../dist/dng-world.mjs'
const nums=process.argv.slice(2).map(Number).filter(n=>n>0),first=nums[0]||3101,count=nums[1]||60
const t={runs:0,steps:0,queued:0,pending:0,rewards:0,picks:0,skips:0,tarot:0}
const clone=o=>JSON.parse(JSON.stringify(o)),meta=run=>({...profile(),run:clone(run)})
for(let s=first;s<first+count;s++)for(const o of [{},{policy:'guarded'}]){
 t.runs++
 const plain=play(s,o),resumed=play(s,{...o,restore:true,inspect:g=>{
  t.steps++
  if(g.b?.queue?.length)t.queued++
  if(g.b?.pending)t.pending++
  if(g.phase==='reward'){
   t.rewards++
   // Pick each visible offer on a reloaded copy, then tap the same pick again after another reload.
   for(let i=0;i<Math.min(3,g.offers.length);i++){
    const m=meta(g),deck=m.run.deck.length
    act(m,'pick',i);if(m.run.deck.length===deck)continue
    assert.equal(m.run.deck.length,deck+1,'one card added')
    // The same pick tapped again after a reload: the reward screen is gone, so the offered card is never
    // added a second time. A pick on the next screen is that screen's own choice (two separate taps).
    const same=c=>JSON.stringify(c)===JSON.stringify(g.offers[i]),copies=run=>run.deck.filter(same).length
    const again=meta(m.run);act(again,'pick',i)
    assert.notEqual(m.run.phase,'reward','still on the reward after picking')
    assert.equal(copies(again.run),copies(m.run),'reward card added twice')
    assert.equal(copies(m.run),g.deck.filter(same).length+1,'reward card not added once')
    t.picks++
   }
   const m=meta(g);act(m,'skip');const after=clone(m.run);act(m,'skip')
   // A stray second skip lands on the next screen. Only the run's mirrors of the live battle side
   // (banked AP, chips, health, charms; endBattle copies them after any battle action) may move.
   const sync=x=>{const y=clone(x);if(y.b){const p=y.b.sides[0];y.bankAP=(y.chip==='squirrel'||y.chip==='bottle'||y.b.rolled?.some(k=>['squirrel','bottle'].includes(k)))?p.ap:0;y.money=p.money;y.hp=Math.max(0,p.hp);y.charms=[...p.charms]}return y}
   assert.deepEqual(sync(m.run),sync(after),'second skip changed the next screen');t.skips++
  }
  if(g.phase==='tarot'){const m=meta(g),i=g.offers.findIndex((_,j)=>!g.revealed.includes(j));if(i>=0){act(m,'turn',i);const hp=m.run.hp,n=m.run.revealed.length;act(m,'turn',i);assert.equal(m.run.hp,hp,'turned twice healed twice');assert.equal(m.run.revealed.length,n);t.tarot++}}
 }})
 assert.deepEqual([resumed.result,resumed.region,resumed.foes,resumed.step,resumed.loss,resumed.money],[plain.result,plain.region,plain.foes,plain.step,plain.loss,plain.money],'resumed run differs '+s)
}
console.log(JSON.stringify(t));assert(t.queued>0&&t.pending>100&&t.picks>100,'sample too thin')
console.log('dng P4a: per-step resume incl. queued effects and pending targets, single reward pick, single skip, single tarot turn OK')
