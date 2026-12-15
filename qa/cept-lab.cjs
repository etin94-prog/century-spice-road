// Run sequentially. Default covers each playable creature, item on both sides and spell.
// --matrix adds ordered pairs. --edition=ps2 limits the suite. No live account or game files.
const E=require('../dist/cept-engine'),create=require('../dist/cept-lab-core'),os=require('os'),fs=require('fs');
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const report={};let errors=0;
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
const sample=()=>os.cpus().reduce(([a,b],c)=>[a+c.times.idle,b+Object.values(c.times).reduce((x,y)=>x+y,0)],[0,0]);
let previous=sample(),time=Date.now();
function checkLoad(){
  while(Date.now()-time>=2000){
    const now=sample(),busy=now[0]-previous[0]<.2*(now[1]-previous[1])||os.freemem()<1.6*2**30;
    previous=now;time=Date.now();if(!busy)return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,5000);
  }
}
for(const edition of (arg('edition')||'ps2,dc,saturn,ps1,saga,3ds,revolt,begins').split(',')){
  const C=E.createEdition(edition),lab=create(C),data=report[edition]={cards:lab.all.length};
  for(const mode of process.argv.includes('--matrix')?['all','duel','gear','items','magic','tools','pair']:['all']){
    const row=data[mode]={resolved:0,blocked:0,'no-cue':0,error:0,examples:[]};
    let n=0;
    for(const x of lab.cases(mode)){
      if(!(n++%40))checkLoad();
      const result=lab.run(x);row[result.status]++;
      if(result.status==='error'){errors++;if(row.examples.length<5)row.examples.push([x,result.reason])}
    }
    console.log(edition,mode,n,JSON.stringify(row));
    if(arg('out'))fs.writeFileSync(arg('out'),JSON.stringify(report,null,2));
  }
}
process.exitCode=errors?1:0;
