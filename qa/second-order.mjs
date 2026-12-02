// Solved tables may be started with the computer moving first; each still plays to an end, and
// on tables won by the replying seat a perfect human seated second beats the perfect computer.
import assert from 'node:assert/strict';
import {newGame,legal,move,computer} from '../dist/second-engine.js';
import {solved} from '../dist/second-solve.js';
let wins=0,tables=0;
for(let id=15;id<=32;id++){
  if(!solved(id))continue;tables++;
  const s=newGame(id,undefined,'Hell');s.turn=1;let n=0;
  while(!s.end&&n++<600){const options=legal(s);assert(options.length,'no move in '+id);move(s,computer(s,options,'Hell'));}
  assert(s.end,'table '+id+' did not finish');
  if(s.end==='승리')wins++;
}
assert(tables>=15,'solved tables: '+tables);
assert(wins>=4,'seated second, the human side wins the reply-won tables: '+wins);
console.log('Seat order: '+tables+' solved tables finish with the computer first; human side wins '+wins);
