const os=require('node:os');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
const read=()=>os.cpus().reduce(([idle,total],cpu)=>[idle+cpu.times.idle,total+Object.values(cpu.times).reduce((s,t)=>s+t,0)],[0,0]);
let prev=read(),then=Date.now();
module.exports=function cool(){
 while(Date.now()-then>=1800){
   const next=read(),busy=1-(next[0]-prev[0])/Math.max(1,next[1]-prev[1]),gb=os.freemem()/2**30;
   prev=next;then=Date.now();
   if(busy<.8&&gb>1.55)return;
   console.log('pause',Math.round(busy*100),gb.toFixed(1));
   Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,5000);
 }
};
