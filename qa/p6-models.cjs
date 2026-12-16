// Exercise model generation and material envelopes without creating a GPU context.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),os=require('node:os');
const {setTimeout:wait}=require('node:timers/promises');
const read=f=>fs.readFileSync('dist/'+f,'utf8');
const sculpt=read('table-sculpt.js'),physical=read('table-physical.js');
const code=new vm.Script(read('table-relief.js')+'\n'+read('table-parts.js')+'\n'+read('table-resonance.js')+'\n'+
 sculpt.slice(0,sculpt.indexOf('const cache=new Map();'))+'window.solid=solid;})();\n'+physical);
const games=fs.readFileSync('qa-results/repair142/targets.tsv','utf8').trim().split(/\r?\n/).slice(0,142);
const tick=()=>os.cpus().reduce(([i,n],{times:t})=>[i+t.idle,n+Object.values(t).reduce((a,b)=>a+b,0)],[0,0]);
async function rest(){
 for(;;){
   const [i,n]=tick();await wait(500);const [j,m]=tick();
   if(os.freemem()>800*1048576&&(j-i)/Math.max(1,m-n)>.30)return;
   await wait(6000)
 }
}
(async()=>{
 const rows=[];
 for(const [i,line] of games.entries()){
   if(i%15===0)await rest();
   const [,,key,name,src]=line.split('\t'),root={dataset:{shelf:src.split('.')[0]},style:{setProperty(){}}};
   const bus={voices:{},define(k,v){this.voices[k]=v},cue(k,o){assert(this.voices[k]);assert(Number.isFinite(o.rate))}};
   const world={window:{addEventListener(){},tableInlayArt:{}},document:{documentElement:root,addEventListener(){}},innerWidth:568,location:new URL(src,'http://localhost/'),URLSearchParams,cardAudio:bus,matchMedia(){return {matches:false}}};
   code.runInNewContext(world);
   const {tableRelief:p,tableParts,solid,tableArrival}=world.window;
   assert.equal(p.id,i+1);
   const models=tableParts[i].parts.map(({kind})=>{
     const mesh=solid(kind,'#ad794e');
     assert(mesh.length,key+' '+kind);
     for(const m of mesh){
       assert(m.outline.flat().every(Number.isFinite));
       assert(m.rings.flat().every(Number.isFinite));
       assert(m.outline.length>2&&m.rings.length>1);
     }
     const vertices=mesh.reduce((n,m)=>n+m.outline.length*m.rings.length,0);
     assert(vertices>5);
     return [kind,mesh.length,vertices,require('node:crypto').createHash('sha256').update(JSON.stringify(mesh)).digest('hex').slice(0,16)]
   });
   for(const kind of ['paper','felt','wood','stone','ceramic','metal','dice','glass']){
     tableArrival(kind,284);
     const voice=bus.voices['seat-'+kind+'-'+p.id];
     assert(voice.length>=4&&voice.every(v=>v.dur>0&&v.gain>0&&Object.values(v).every(x=>typeof x!=='number'||Number.isFinite(x))));
   }
   const peaks=[];
   for(let j=0;j<3;j++){
     const samples=world.window.tableResonance.synth(p,44100,j);
     let peak=0;for(const a of samples)peak=Math.max(peak,Math.abs(a));
     assert(peak>0&&peak<.25,key+' peak '+peak);peaks.push(peak);
   }
   rows.push({key,name,models,peaks,stock:p.stock})
 }
 fs.mkdirSync('qa-results/p6',{recursive:true});
 fs.writeFileSync('qa-results/p6/models.json',JSON.stringify(rows,null,1));
 console.log(rows.length,rows.flatMap(r=>r.models).length)
})().catch(e=>{console.error(e);process.exitCode=1})
