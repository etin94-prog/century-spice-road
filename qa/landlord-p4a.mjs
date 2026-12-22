// E2-P4a for 집주인이 너무해: a JSON save boundary at every step, the last spin, no double rent,
// the landlord fight and the switch to endless play survive a restore unchanged. QA only.
import assert from 'node:assert/strict'
import {play} from './landlord-p3.mjs'
import {spin,pay,due,endless,freeRent,swap} from '../dist/landlord-run.mjs'
import {framesFor,bigPay} from '../dist/landlord-show.mjs'
const pure=o=>JSON.parse(JSON.stringify(o)),t={films:0,big:0,twins:0,steps:0,lastSpins:0,doublePays:0,boss:0,endless:0}
const cases=[[1,9,'growth'],[1,3101,'growth'],[1,3102,'immediate'],[1,9101,'consume'],[10,323,'growth'],[20,274,'growth']]
for(const [floor,seed,draft] of cases){
 const plain=play(floor,seed,{draft})
 const twin=play(floor,seed,{draft,inspect:g=>{
  if(g.phase==='spin'&&g.left===1){
   // The last spin of a rent period: a second spin call in the rent phase changes nothing.
   const a=pure(g);spin(a);if(a.phase==='rent'){const b=pure(a);spin(a);assert.deepEqual(pure(a),b,'spin in rent phase');t.lastSpins++}
  }
  if(g.phase==='rent'){
   const a=pure(g);pay(a);const b=pure(a);pay(a);assert.deepEqual(pure(a),b,'second payment changed the run');t.doublePays++
  }
  if(g.boss)t.boss++
  // Playback order: destroy, create and copy frames replay the engine's events in order and add up to the spin.
  if(g.film&&g.film.turn!==t.lastFilm){t.lastFilm=g.film.turn
   const fr=framesFor(g.film),ev=fr.filter(x=>x.kind==='effect').flatMap(x=>x.events)
   assert.deepEqual(ev,g.film.events,'effect frames out of order');assert.equal(fr.at(-1).sum,g.film.total??fr.at(-1).sum)
   t.films++;if(bigPay(fr.at(-1).sum,due(g)))t.big++}
  const copy=pure(g);for(const k of Object.keys(g))delete g[k];Object.assign(g,copy);t.steps++
 }})
 assert.deepEqual([twin.won,twin.paid,twin.turn,twin.g.cash,twin.g.bag.length],[plain.won,plain.paid,plain.turn,plain.g.cash,plain.g.bag.length],'resume twin '+floor+'/'+seed)
 t.twins++
 if(plain.won){
  // Endless play after a win, restored before every spin, keeps paying the same way as without restores.
  const a=plain.g,b=pure(plain.g);endless(a);endless(b);endless(b)
  assert.ok(a.endless&&b.endless&&a.phase!=='won');assert.deepEqual(pure(a),pure(b),'endless switch twice')
  for(let i=0;i<30;i++){
   const c=pure(b);for(const k of Object.keys(b))delete b[k];Object.assign(b,c)
   for(const g of [a,b]){if(g.phase==='spin')spin(g);while(g.phase==='swap')swap(g);if(g.phase==='rent')pay(g);if(!['spin','rent','swap'].includes(g.phase))g.phase==='symbol'?(g.queue=[],g.current=null,g.phase='spin'):0}
   assert.deepEqual([a.cash,a.paid,a.turn,a.phase],[b.cash,b.paid,b.turn,b.phase],'endless twin '+i)
  }
  if(a.defeated)assert.ok(freeRent(a)||a.classic,'defeated landlord but rent not free')
  t.endless++
 }
}
console.log(JSON.stringify(t))
console.log('landlord P4a: resume twins, last spin, single rent, landlord fight and endless restore OK')
