// E6-P4a · 인스크립션 resume checks, engine level. node qa/ins-p4a.mjs [seed ...]
//  · every step through a JSON save (the autosave boundary) gives the same campaign as no save at all,
//    which covers act changes, death card confirmations and battles quit between steps
//  · choosing sacrifices and cancelling never touches the game: B.reason is pure
//  · confirming the death card twice carves one card only
import assert from 'node:assert/strict'
import * as G from '../dist/ins-game.mjs'
import * as B from '../dist/ins-battle.mjs'
import {run} from './ins-p3.mjs'
const seeds=process.argv.slice(2).filter(a=>/^\d+$/.test(a)).map(Number)
if(!seeds.length)seeds.push(42,4101,9101)
const seen={twins:0,actChanges:0,deaths:0,sacrificeChecks:0,doubleConfirm:0}
for(const seed of seeds){
 const pick=r=>[r.battles,r.losses,r.runs,r.end,r.steps].join('/')
 let acts=0,last=1,deaths=0,checks=0
 const a=run(seed,{lane:'direct',supplies:true,cap:36000,inspect:g=>{
  if(g.act!==last){acts++;last=g.act}
  if(g.screen==='death')deaths++
  // Sacrifice selection then cancel: try every subset against every hand card, nothing may change.
  if(g.screen==='battle'&&g.b?.stage==='play'&&checks<40){
   const before=JSON.stringify(g),b=g.b
   for(const c of b.hand)for(let m=0;m<1<<b.me.length;m++){
    const sacs=b.me.map((_,i)=>i).filter(i=>m>>i&1)
    B.reason(b,c,sacs);for(let i=0;i<b.me.length;i++)B.reason(b,c,sacs,i)
   }
   assert.equal(JSON.stringify(g),before,'sacrifice preview changed the game');checks++
  }
 }})
 const b=run(seed,{lane:'direct',supplies:true,cap:36000,noRoundTrip:true})
 assert.equal(pick(a),pick(b),'seed '+seed+' differs with and without saves')
 assert(a.end&&acts>=3)
 seen.twins++;seen.actChanges+=acts;seen.deaths+=deaths;seen.sacrificeChecks+=checks
}
// Double confirm of the death card.
{
 const g=G.fresh(7);g.screen='death';g.parts=[];g.memorialPool=JSON.parse(JSON.stringify(g.deck));g.options=g.deck.slice(0,3)
 for(let i=0;i<3;i++)G.memorial(g,0)
 const n=g.meta.dead.length
 G.memorial(g,0,'하나');const saved=JSON.parse(JSON.stringify(g))
 G.memorial(g,0,'둘');G.memorial(saved,0,'둘')
 assert.equal(g.meta.dead.length,n+1);assert.equal(saved.meta.dead.length,n+1);assert.equal(g.screen,'lost')
 seen.doubleConfirm++
}
console.log(JSON.stringify(seen))
console.log('inscryption P4a: save twins, sacrifice cancel and death card confirm OK')
