// Replay data edits only. Browser input and human comprehension are separate checks.
const fs=require('fs'),vm=require('vm'),{targets}=require('./relief-lib.cjs');
const env={window:{}};
vm.runInNewContext(fs.readFileSync('dist/table-scenes.js','utf8'),env);
const rows=[];
for(const {key,name} of targets()){
 const errors=[],scene=env.window.tableScenes[key],cells=Array(15).fill('');
 function check(i){if(!Number.isInteger(+i)||i<0||i>=15)errors.push('address '+i)}
 function apply(change){
   for(const edit of change.trim().split(/\s+/)){
     if(edit.includes('>')){
       const [a,b]=edit.split('>');check(a);check(b);
       if(!cells[a])errors.push('empty move '+edit);
       cells[b]=cells[a];cells[a]='';
     }else{
       const [i,v]=edit.split(':');check(i);cells[i]=v||'';
     }
   }
 }
 if(scene){
   apply(scene.start);
   for(const step of scene.steps){
     check(step.tap);if(!step.caption)errors.push('caption');
     apply(step.change)
   }
 }
 let frames=0,duration=0;
 try{
   const file='dist/art/tutorial-'+key+'.mp4';
   const fd=fs.openSync(file,'r'),length=fs.fstatSync(fd).size;
   try{
     const buf=Buffer.alloc(Math.min(length,65536));
     for(const offset of [0,length-buf.length]){
       fs.readSync(fd,buf,0,buf.length,offset);
       const i=buf.indexOf('stsz'),j=buf.indexOf('mvhd');
       if(i>=0&&i+16<=buf.length)frames=buf.readUInt32BE(i+12);
       if(j>=0&&j+24<=buf.length&&buf[j+4]===0)duration=buf.readUInt32BE(j+20)/buf.readUInt32BE(j+16);
     }
   }finally{fs.closeSync(fd)}
   if(!duration||frames<2)errors.push('metadata')
 }catch(e){errors.push(e.message)}
 rows.push({key,name,frames,duration,steps:scene?.steps.length,errors})
}
fs.writeFileSync('qa-results/p6/lessons.json',JSON.stringify(rows,null,1));
console.log(rows.length,rows.filter(x=>x.steps).length,rows.filter(x=>x.errors.length).map(x=>[x.key,x.errors]).slice(0,10));
