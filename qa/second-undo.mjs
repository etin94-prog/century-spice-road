// Board tables 1, 2, 15-32: taking back my move and the reply restores the exact earlier state.
// Mirrors second-ui.js: a snapshot is kept before each of my moves, never before the computer's.
import assert from 'node:assert/strict';
import {newGame,legal,move,computer,catalog} from '../dist/second-engine.js';
let seed=31337;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const any=list=>list[Math.floor(Math.random()*list.length)];
let undone=0;
for(const id of [1,2,...Array.from({length:18},(_,i)=>i+15)])for(let g=0;g<6;g++){
 let s=newGame(id,undefined,'Medium');const history=[];
 const step=()=>{const opts=legal(s);if(s.turn===0){history.push(structuredClone(s));move(s,any(opts));}else move(s,computer(s,opts,'Medium'));};
 for(let i=0;i<4+g&&!s.end;i++)step();
 while(history.length>1&&!s.end&&Math.random()<.8){
  const before=history.at(-1),stored=JSON.parse(JSON.stringify(before)),keys=legal(before).map(m=>m.key);
  // The snapshot survives the save format, still has me to move and offers the same moves.
  assert.deepEqual(stored,before,'snapshot survives storage '+id);assert.equal(before.turn,0);
  s=JSON.parse(JSON.stringify(history.pop()));assert.deepEqual(legal(s).map(m=>m.key),keys);undone++;
  for(let i=0;i<3&&!s.end;i++)step();
 }
 for(let i=0;!s.end&&i<400;i++)step();assert(s.end,catalog[id-1].name+' still ends after undo');
}
// Every fresh board and puzzle table survives the save format, so old and new fields load alike.
for(const g of catalog.filter(g=>g.id<3||g.id>14))for(const level of ['Easy','Hell']){const s=newGame(g.id,undefined,level);assert.deepEqual(JSON.parse(JSON.stringify(s)),s,'save round trip '+g.id);}
console.log('Board undo: '+undone+' take-backs across 20 tables restored the earlier state and played on');
