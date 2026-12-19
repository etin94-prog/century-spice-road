// Repeated captures with regranted pieces once kept a battle open beyond turn 400. The turn
// limit itself is a rule test in qa/gambonanza.mjs ("long games telegraph before collapse").
// Here every run of the public-information bot must end in a win or a loss, never a stall.
import assert from 'node:assert/strict'
import {play} from './gambonanza-p3.mjs'
for(const [seed,name] of [[10,'interest'],[13,'interest'],[15,'avoid'],[32,'capture'],[124,'interest']]){
 const r=play(seed,name)
 console.log(seed,name,r.phase,'game',r.game,'actions',r.actions,'long',r.m.longGames||0)
 assert.ok(['lost','clear'].includes(r.phase),'run ended as '+r.phase)
 assert.equal(r.m.captureMismatch,0,'collapse counted as capture')
}
console.log('gambonanza-stall OK')
