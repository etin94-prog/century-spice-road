import {newGame,legal,move,computer} from '../dist/second-engine.js?v=p4d';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import os from 'node:os';
import {setTimeout as wait} from 'node:timers/promises';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const ticks=()=>os.cpus().reduce(([i,a],{times})=>[i+times.idle,a+Object.values(times).reduce((s,v)=>s+v,0)],[0,0]);
async function rest(){
 for(;;){
  const [i,a]=ticks();await wait(420);const [j,b]=ticks();
  if(1-(j-i)/Math.max(1,b-a)<.70&&os.freemem()>1900*1048576)return;
  await wait(5500)
 }
}
const results=[],rnd=Math.random;
try{
 const subset=(process.env.SECOND_IDS||'19,20,21,22,23,24').split(',').map(Number);
 for(const id of subset)for(const [higher,lower] of [['Medium','Easy'],['Hard','Medium'],['Hell','Hard']]){
  const record={id,higher,lower,win:[0,0],draw:0,loss:0,plies:0,ms:0};
  for(let i=0;i<100;i++){
    if(i%5===0)await rest();
    let seed=(id*439117+Math.floor(i/2)*433)>>>0;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const s=newGame(id,undefined,'Medium'),seat=i%2,start=performance.now();
    while(!s.end){
      const choices=legal(s),m=computer(s,choices,s.turn===seat?higher:lower);
      assert(choices.some(x=>x.key===m.key));move(s,m);record.plies++;
      assert(record.plies<=(i+1)*80)
    }
    record.ms+=performance.now()-start;
    assert(['무승부','승리','패배'].includes(s.end),s.end);if(s.end==='무승부')record.draw++;else if((s.end==='승리'?0:1)===seat)record.win[seat]++;else record.loss++;
    await wait(20)
  }
  results.push(record);console.log(id,higher,lower,record.win,record.draw,Math.round(record.ms));
  fs.writeFileSync('qa-results/'+(process.argv.includes('--p5c')?'p5c':'p5b')+'/ladder-'+subset.join('-')+'.json',JSON.stringify(results,null,1))
 }
}finally{Math.random=rnd}
