// Solved games 15-25, 27, 28, 30, 31: the compact solver agrees with the real rules and Hell never gives a win back
// (Hard plays the proof most of the time, so it may; its slips are counted).
import assert from 'node:assert/strict';
import {newGame,legal,move,computer} from '../dist/second-engine.js';
import {solved,exactValue,perfect,swapTables,budget} from '../dist/second-solve.js?v=replay-1';
let seed=20261202;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const ids=[15,16,17,18,19,20,21,22,23,24,25,27,28,30,31],big=[22,23,24,27];
const any=list=>list[Math.floor(Math.random()*list.length)];
const outcome=(s,player)=>s.end==='무승부'?0:(s.end==='승리')===(player===0)?1:-1;
const clock=label=>{const t=performance.now();return ()=>console.log(label,((performance.now()-t)/1000).toFixed(1)+'s');};
// Reference: plain negamax over the real engine, no compact encoding.
function reference(s,memo){
 if(s.end)return outcome(s,s.turn);
 const key=JSON.stringify([s.turn,s.b,s.heaps,s.owners]);if(memo.has(key))return memo.get(key);
 let best=-1;for(const m of legal(s)){const next=structuredClone(s),mover=s.turn;move(next,m);const v=next.end?outcome(next,mover):next.turn===mover?reference(next,memo):-reference(next,memo);if(v>best)best=v;if(best===1)break;}
 memo.set(key,best);return best;
}
for(const id of ids)assert(solved(id),'solver covers '+id);
// 1. Whole-game agreement for the small games, endgame agreement for the large boards.
let done=clock('1 reference agreement'),compared=0;
for(const id of [15,16,17,18,19,20,25,28,31]){const memo=new Map(),s=newGame(id);assert.equal(exactValue(s),reference(s,memo),'initial value '+id);
 for(let g=0;g<40;g++){const t=newGame(id);while(!t.end){assert.equal(exactValue(t),reference(t,memo),'value '+id);compared++;move(t,any(legal(t)));}}}
for(const id of [21,22,23,24,27,30])for(let g=0;g<30;g++){const line=[],t=newGame(id);while(!t.end){line.push(structuredClone(t));move(t,any(legal(t)));}
 const memo=new Map();for(const p of line.filter(p=>legal(p).length<=8)){assert.equal(exactValue(p),reference(p,memo),'endgame value '+id);compared++;}}
done();done=clock('2 move consistency');
// 2. Every legal move is known to the solver, none beats the value and at least one keeps it.
for(const id of ids)for(let g=0;g<(big.includes(id)?6:20);g++){const t=newGame(id);while(!t.end){
 const v=exactValue(t),opts=legal(t),mover=t.turn;let best=-1;
 for(const m of opts){const n=structuredClone(t);move(n,m);const after=n.end?outcome(n,mover):-exactValue(n);assert(after<=v,'no move beats the value '+id);best=Math.max(best,after);}
 assert.equal(best,v,'some move keeps the value '+id+' '+JSON.stringify(t.b||t.heaps));compared++;move(t,any(opts));}}
done();done=clock('3 opening book');
// 3. Opening book replies for Snort and Col keep the solved value.
for(const id of [23,24])for(const first of legal(newGame(id))){const s=newGame(id);move(s,first);const v=exactValue(s),reply=perfect(s,legal(s));move(s,reply);assert.equal(-exactValue(s),v,'book '+id+' '+first.key);}
done();done=clock('4 Hard and Hell');
// 4. Hard and Hell against a random and against a perfect opponent (only Hell must be exact). The computer starts every game with
// empty tables, as in a fresh page; the checker keeps its own. The budget is lifted so a busy machine
// cannot turn a slow search into a failure; the slowest move is reported instead.
let truth=swapTables();budget.ms=20000;
const checked=f=>{const play=swapTables(truth);try{return f();}finally{truth=swapTables(play);}};
const report=[];
for(const level of ['Hard','Hell'])for(const id of ids){let won=0,held=0,games=big.includes(id)?8:20,slowest=0,cpuWins=0,slips=0;
 for(let g=0;g<games;g++){const s=newGame(id),turns=[];swapTables();
  while(!s.end){const opts=legal(s);
   if(s.turn===1){const before=structuredClone(s),t=performance.now(),m=computer(s,opts,level);slowest=Math.max(slowest,performance.now()-t);move(s,m);turns.push([before,structuredClone(s)]);}
   else move(s,g%2?checked(()=>perfect(s,opts)):any(opts));}
  let owed=-1;for(const [before,after] of turns){const v=checked(()=>exactValue(before));owed=Math.max(owed,v);
   const kept=after.end?outcome(after,1):after.turn===1?checked(()=>exactValue(after)):-checked(()=>exactValue(after));
   if(level==='Hell')assert.equal(kept,v,level+' '+id+' kept its value');else slips+=kept<v;}
  const result=outcome(s,1);if(owed===1){won++;if(level==='Hell')assert.equal(result,1,level+' '+id+' won a won position');}if(owed===0){held++;if(level==='Hell')assert(result>=0,level+' '+id+' did not lose a drawn position');}if(result===1)cpuWins++;}
 report.push([level,id,games,won,held,cpuWins,slowest,slips]);}
done();done=clock('5 first player');
// 5. Moving first from a winning start, the top level wins every game.
const firstWins=[];for(const id of ids){if(checked(()=>exactValue(newGame(id)))!==1)continue;firstWins.push(id);
 for(let g=0;g<12;g++){const s=newGame(id);swapTables();while(!s.end){const opts=legal(s);move(s,s.turn===0?computer(s,opts,'Hell'):g%2?checked(()=>perfect(s,opts)):any(opts));}assert.equal(s.end,'승리','first-player win '+id);}}
done();done=clock('6 lower levels');
// 6. Lower levels stay beatable by a perfect player.
const soft=[];for(const level of ['Easy','Medium'])for(const id of ids){let lost=0;for(let g=0;g<3;g++){const s=newGame(id);while(!s.end){const opts=legal(s);move(s,s.turn===0?checked(()=>perfect(s,opts)):computer(s,opts,level));}if(s.end==='승리')lost++;}soft.push(level[0]+id+':'+lost);
 if(level==='Easy')assert(lost>0,'Easy can be beaten at '+id);}
done();
console.log('position checks',compared,'· first player wins from the start in',firstWins.join(','));
for(const [level,id,games,won,held,cpuWins,slowest,slips] of report)console.log(level,id,'games',games,'reached a won position',won,'drawn',held,'CPU wins',cpuWins,level==='Hard'?'moves that gave value back '+slips:'','slowest cold move',slowest.toFixed(0)+'ms');
console.log('perfect player wins out of 3 vs lower levels',soft.join(' '));
console.log('Solved-game AI: reference agreement, book, value never dropped at Hell');
