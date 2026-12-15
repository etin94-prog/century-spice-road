// Join half-second excerpts without normalization, in catalogue order.
const fs=require('node:fs'),read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const c=process.argv.includes('--p5c');
const data=c?'qa-results/studio142/p4d-p5c-p5bparts/':'qa-results/studio142/p4d-p5bparts/',dest=c?'qa-results/p5c/':'qa-results/p5b/';
const games=read('qa-results/p4/inventory.json').rows;
const rows=[],missing=[],silent=[],clips=[];
const rate=16000;
function wav(raw){
 const b=Buffer.alloc(44);
 b.write('RIFF');b.writeUInt32LE(raw.length+36,4);b.write('WAVEfmt ',8);
 b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
 b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);
 b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(raw.length,40);
 return Buffer.concat([b,raw])
}
for(let start=0;start<142;start+=20){
 const blocks=[];
 for(const {key,name,id} of games.slice(start,start+20)){
   const f=data+key+'.json';
   if(!fs.existsSync(f)){missing.push(key);continue}
   const x=read(f),v=x.stages||[];
   const i=v.findIndex(s=>s.mix?.peak>0&&s.input?.press);
   if(i<0){silent.push(key);continue}
   const s=v[i],raw=fs.readFileSync(data+key+'-'+i+'.pcm');
   const max=Math.max(...v.map(a=>a.mix?.peak||0));
   if(v.some(a=>a.mix?.clips))clips.push(key);
   const buf=Buffer.alloc(rate*1.2),step=s.mix.rate/rate;
   for(let j=0;j<rate*.55;j++){
     const a=Math.floor(j*step),b=Math.min(raw.length/2,Math.floor((j+1)*step));
     if(b<=a)break;
     let y=0;for(let p=a;p<b;p++)y+=raw.readInt16LE(2*p);
     buf.writeInt16LE(Math.round(y/(b-a)),2*j)
   }
   rows.push([id,name,key,start+1,+(blocks.length*.6).toFixed(1),i,max.toFixed(4),s.mix.rms.toFixed(4),s.input.cues.join(' '),f]);
   blocks.push(buf)
 }
 if(blocks.length)fs.writeFileSync(dest+'mix-'+(start+1)+'.wav',wav(Buffer.concat(blocks)));
}
console.log({games:rows.length,missing:missing.length,silent,clips,peak:Math.max(...rows.map(x=>+x[6]))});
if(!missing.length)fs.writeFileSync(c?'QA-142-P5C-AUDIO-KO.csv':'QA-142-P5B-AUDIO-KO.csv','\ufeff'+[['번호','게임','키','모음 번호','시작 초','장면','두 장면 최대 절댓값','발췌 장면 RMS','재생 요청','근거'],...rows].map(a=>a.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'))
