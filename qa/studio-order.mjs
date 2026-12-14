import {newGame,legal,computer,move} from '../dist/second-engine.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
let seed=717;
const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
const child=(s,m)=>{const y=structuredClone(s);move(y,m);return y};
function winner(s){
 if(s.end)return s.end==='승리'?0:1;
 for(const m of legal(s))if(winner(child(s,m))===s.turn)return s.turn;
 return 1-s.turn
}
let count=0,maxMs=0,forced=0;
for(let i=0;i<300&&count<24;i++){
 let s=newGame(26,undefined,'Hell');
 while(s.b.filter(x=>!x).length>3&&!s.end){
   const options=legal(s);
   if(options.length===12){
     const start=performance.now();assert(options.includes(computer(s,options,'Hell')));
     maxMs=Math.max(maxMs,performance.now()-start)
   }
   const safe=options.filter(x=>!x.rank);
   s=child(s,safe.length?safe[rand(safe.length)]:options[0])
 }
 if(s.end)continue;
 if(count%2===0)s=child(s,legal(s).find(m=>!m.rank)||legal(s)[0]);
 if(s.end)continue;
 const before=JSON.stringify(s),options=legal(s),best=winner(s),m=computer(s,options,'Hell');
 assert.equal(JSON.stringify(s),before);assert(options.includes(m));assert.equal(winner(child(s,m)),best);
 if(options.some(x=>winner(child(s,x))!==best))forced++;
 count++
}
assert.equal(count,24);
console.log({count,forced,maxMs});
fs.writeFileSync('qa-results/studio142/order.json',JSON.stringify({count,forced,maxMs}));
