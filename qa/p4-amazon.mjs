// Paired seeds and alternating seats, low priority on the local machine.
import {newGame,legal,move,computer,TABLE_LEVELS} from '../dist/second-engine.js';
import fs from 'node:fs';
import os from 'node:os';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const results=[];
const N=Number(process.argv[2]||100);
assert(N>0&&N%2===0);
const dir='qa-results/p4c';
fs.mkdirSync(dir,{recursive:true});
const original=Math.random;
const initial=TABLE_LEVELS.Medium.look[32];
try{
 for(const [level,lower,look] of [['Medium','Easy',0],['Medium','Easy',.2],['Hard','Medium',.2]]){
   TABLE_LEVELS.Medium.look[32]=look;
   const report={level,lower,look,wins:[0,0],draws:0,games:0,ms:0,turns:0};
   for(let g=0;g<N;g++){
     while(os.freemem()<1100*1048576)await wait(5000);
     let seed=((process.argv[3]?0xcef423e1:0x8b812123)+Math.floor(g/2)*709)>>>0;
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
     const s=newGame(32,undefined,'Medium'),seat=g%2;
     while(!s.end){
       const o=legal(s);assert(o.length);
       const start=performance.now(),m=computer(s,o,s.turn===seat?level:lower);
       report.ms+=performance.now()-start;report.turns++;
       assert(o.includes(m));move(s,m);
       assert(report.turns<=(g+1)*40)
     }
     if(s.end==='무승부')report.draws++;
     else{assert(['승리','패배'].includes(s.end));if((s.end==='승리'?0:1)===seat)report.wins[seat]++}
     report.games++;
     await wait(180);
     if(g%4===3){
       const ticks=()=>os.cpus().reduce(([idle,total],{times})=>[idle+times.idle,total+Object.values(times).reduce((a,b)=>a+b,0)],[0,0]);
       const [a,b]=ticks();await wait(450);const [c,d]=ticks();
       if((c-a)/Math.max(1,d-b)<.22)await wait(2500)
     }
   }
   results.push(report);console.log(report);
   fs.writeFileSync(dir+'/amazon-'+N+(process.argv[3]?'-holdout':'')+'.json',JSON.stringify(results,null,2))
 }
}finally{Math.random=original;TABLE_LEVELS.Medium.look[32]=initial}
