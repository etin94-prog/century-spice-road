const fs=require('node:fs'),os=require('node:os'),{spawnSync}=require('node:child_process'),{setTimeout:wait}=require('node:timers/promises');
const tests=['p6-chess','p5b-shogi','p4-rules','p4c-rules','ww-rules','tactile-rules','relief-rules','second-poker-rules','salon-lesson'];
const ticks=()=>os.cpus().reduce(([i,n],{times:t})=>[i+t.idle,n+Object.values(t).reduce((a,b)=>a+b,0)],[0,0]);
(async()=>{
 try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
 const results=[];
 for(const test of tests){
  for(;;){
    const [i,n]=ticks();await wait(950);const [j,m]=ticks();
    if(os.freemem()>950*1048576&&(j-i)/Math.max(1,m-n)>.35)break;
    await wait(8000)
  }
  const path='qa/'+test+'.mjs';
  const {status,stdout,stderr}=spawnSync(process.execPath,[path],{encoding:'utf8',windowsHide:true});
  results.push({path,status,stdout,stderr});
  console.log(test,status,stderr.slice(0,130));
  fs.mkdirSync('qa-results/p6',{recursive:true});
  fs.writeFileSync('qa-results/p6/rules.json',JSON.stringify(results,null,1))
 }
 if(results.some(x=>x.status!==0))process.exitCode=1
})()
