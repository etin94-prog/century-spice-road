import assert from 'node:assert/strict';
import {state} from '../dist/salon-core.mjs';
import {go} from '../dist/salon-go.mjs';
import {newGame,legal,move} from '../dist/second-engine.js';
const s=state('go',2);
function play(label){
 const m=go(s).moves.find(m=>m.label===label);assert(m,label);m.run()
}
go(s);
s.board[0]=s.board[1]=1;s.board[80]=2;
play('통과');play('통과');
assert(s.review);play('A9');assert.deepEqual([...s.review.dead].sort(),[0,1]);
play('계가 동의');assert.equal(s.review.accepted,true);
play('B9');assert.equal(s.review.accepted,false);assert.equal(s.review.dead.length,0);
play('대국 재개');assert(!s.review);assert.equal(s.passes,0);assert.equal(s.board[0],1);
console.log('go review, chain, revoke and resume OK');
let cases=0;
for(let g=0;g<10;g++){
 const a=newGame(32,undefined,'Medium');
 let turns=0;
 while(!a.end){
   const all=legal(a);assert(all.length);
   const actual=new Set(all.map(m=>m.key)),expected=new Set();
   const range=(from,empty)=>{
     const out=[];
     for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(dx||dy){
       for(let x=from%6+dx,y=Math.floor(from/6)+dy;x>=0&&x<6&&y>=0&&y<6;x+=dx,y+=dy){
         const slot=y*6+x;
         if(a.b[slot]&&slot!==empty)break;
         out.push(slot)
       }
     }
     return out
   };
   a.b.forEach((token,i)=>{
     if(token!==(a.turn?'◆':'●'))return;
     for(const j of range(i))for(const k of range(j,i))expected.add('c'+i+'/c'+j+'/c'+k)
   });
   assert.deepEqual(actual,expected);assert.equal(actual.size,all.length);cases++;
   const m=all[(g*97+turns*31)%all.length],k=Number(m.key.split('/')[2].slice(1));
   move(a,m);turns++;assert.equal(a.b[k],'▧');assert.equal(a.b.filter(x=>x==='▧').length,turns);assert(turns<=32)
 }
}
console.log('amazon 6x6 independent legal sets and blocked squares',cases)
