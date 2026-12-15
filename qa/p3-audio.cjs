// Reproduce the additional contact layer without invoking a browser.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
process.chdir(path.join(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8'),rate=44100;
const code=read('dist/table-relief.js')+'\n'+read('dist/table-resonance.js');
const games=read('qa-results/repair142/targets.tsv').trim().split(/\r?\n/).slice(0,142);
const clips=new Map(),names=[],hashes=new Set();
for(const [index,line] of games.entries()){
 const [, ,key,name,src]=line.split('\t');
 const root={dataset:{shelf:src.split('.')[0]},style:{setProperty(){}}};
 const world={document:{documentElement:root},location:new URL(src,'http://localhost/'),URLSearchParams,window:{}};
 vm.runInNewContext(code,world);
 const {tableRelief:p,tableResonance:mode}=world.window;
 assert.equal(p.id,index+1,key);
 if(key==='piano')continue;
 const set=[];
 for(let i=0;i<3;i++){
   const data=mode.synth(p,rate,i);
   const peak=data.reduce((v,n)=>Math.max(v,Math.abs(n)),0);
   assert(peak>0&&peak<1,key);
   const hash=data.reduce((a,b)=>(Math.imul(a,31)+Math.round(b*32767))|0,7);
   if(!i)assert.equal(hash,JSON.parse(read('qa-results/studio142/p3/'+key+'.json')).wave.model,key);
   hashes.add(hash);set.push(data)
 }
 clips.set(key,set)
}
assert.equal(hashes.size,423);
const keys=['ww-1','ww-16','salon-go','salon-azul','salon-six','vegas','salon-lucky','second-1'];
const samples=Buffer.alloc(44+keys.length*rate*2);
samples.write('RIFF');samples.writeUInt32LE(samples.length-8,4);samples.write('WAVEfmt ',8);
samples.writeUInt32LE(16,16);samples.writeUInt16LE(1,20);samples.writeUInt16LE(1,22);
samples.writeUInt32LE(rate,24);samples.writeUInt32LE(rate*2,28);samples.writeUInt16LE(2,32);
samples.writeUInt16LE(16,34);samples.write('data',36);samples.writeUInt32LE(samples.length-44,40);
keys.forEach((k,n)=>{
 for(let i=0;i<2;i++){
   const v=clips.get(k)[i],start=n*rate+Math.round((.04+i*.46)*rate);
   for(let j=0;j<v.length;j++)samples.writeInt16LE(Math.round(v[j]*32767),44+(start+j)*2)
 }
});
fs.writeFileSync('qa-results/studio142/p3-contact.wav',samples);
console.log(clips.size,'titles',hashes.size,'unique impulses, verified browser hashes');
