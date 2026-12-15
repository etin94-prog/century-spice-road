const fs=require('fs'),assert=require('assert/strict');
const root='qa-results/studio142/',dir=root+'p4d-phases/',out='qa-results/p4g/';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),scores=read(out+'score.json').rows;
const headers=['번호','게임','공통 검사','목록 모형','엔진 진행 수','엔진 종료','진행 표본 저장값 읽음','진행 판 렌더 신호','진행 입력','접촉 애니메이션','이동음','뒷면 들기','음향','음향 피크','효과음 시작(초)','진행 중 겹침 후보(화면 수)','스크롤 후 중심 접근','기타 확인 필요','증거'];
const csv=[headers],summary=[],clips=[];
let offset=0;
for(const r of scores){
 const k=r.key,file=dir+k+'.json';
 if(!fs.existsSync(file))continue;
 const x=read(file),states=read(out+'states/'+k+'.json'),initial=read(r.path),s=x.stages||[];
 const issues=[],add=(fail,n)=>{if(fail)issues.push(n)};
 const loaded=s.filter(v=>v.read).length,seen=s.filter(v=>Object.keys(v.mesh).length).length,input=s.filter(v=>v.input?.press>0).length;
 const blocked=s.filter(v=>v.blocked?.length||v.overflow>1).length;
 const reach=s.filter(v=>v.reach).map(v=>v.reach.hit+'/'+v.reach.total).join(' · ');
 const audio=x.sample;
 const motion=s.filter(v=>v.input?.actions.some(a=>typeof a==='string'&&/piece-contact|sculpt-trace|studio-flight|deck-lift|contact-point/.test(a))).length;
 const travel=s.filter(v=>v.input?.cues.some(c=>/^(skid|travel)-/.test(c))).length;
 const back=s.filter(v=>v.input?.back).length;
 add(x.error||x.errors.length||s.length<2,'실행');
 add(states.error||states.kind!=='live'&&loaded<states.samples.length,'저장값');
 add(seen!==2,'진행 모형');add(input!==2,'추가 입력');add(motion!==2,'애니메이션');add(s.some(v=>v.overflow>1||v.blocked.length&&!(v.reach?.total>0&&v.reach.hit===v.reach.total&&v.blocked.every(b=>b[0].includes('playing-card')))),'배치');
 add(s.some(v=>v.input?.leak||v.input?.clean===false),'임시 효과');
 add(k!=='piano'&&!audio?.layer,'재질음');
 add(k==='piano'?!s.some(v=>v.input?.notes):!(audio?.peak>0&&audio?.peak<1&&audio.rms>0),'소리');
 let start='';
 if(audio&&fs.existsSync(dir+k+'.pcm')){
   const pcm=fs.readFileSync(dir+k+'.pcm');
   start=(offset/44100).toFixed(2);
   const clip=Buffer.alloc(2*30870);
   pcm.copy(clip,0,0,clip.length);
   assert(clip.some(b=>b!==0),k+' silent excerpt');
   for(let i=0;i<900;i++){const at=clip.length-2-2*i;clip.writeInt16LE(Math.round(clip.readInt16LE(at)*i/900),at)}
   clips.push(clip);offset+=clip.length/2
 }
 const note=states.kind==='live'?'직접 입력':states.finished?'종료 도달':fs.existsSync(out+'end-'+k.slice(3)+'.json')?'별도 종료 예제':'진행만';
 const sound=audio?.layer||audio?.contact||(k==='piano'?'건반':'');
 csv.push([r.id,r.name,r.issues.length?r.issues.join(' '):'통과',r.count,states.steps,note,states.kind==='live'?'해당 없음':loaded+'/'+states.samples.length,seen+'/2',input+'/2',motion+'/2',travel+'/2',back,sound,audio?.peak?.toFixed(3)||'',start,blocked,reach,issues.join(' '),file]);
 summary.push({k,seen,loaded,input,motion,travel,back,issues,blocked,reach,layer:audio?.layer,initial:initial.feedback?.contact,finished:states.finished,start});
}
const failed=summary.filter(r=>r.issues.length);
console.log({games:summary.length,failed:failed.map(v=>[v.k,v.issues.join(',')]),layers:summary.filter(x=>x.layer).length,clips:clips.length,loaded:summary.reduce((n,x)=>n+x.loaded,0),seen:summary.reduce((n,x)=>n+x.seen,0),motions:summary.filter(v=>v.motion).length,travels:summary.filter(v=>v.travel).length,backs:summary.filter(v=>v.back).length,pressed:summary.reduce((n,x)=>n+x.input,0)});
if(process.argv.includes('--publish')){
 assert.equal(new Set(summary.map(t=>t.k)).size,142);
 assert.equal(clips.length,141);
 const wav=Buffer.alloc(44);wav.write('RIFF');wav.writeUInt32LE(36+offset*2,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);
 wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(44100,24);wav.writeUInt32LE(88200,28);
 wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(offset*2,40);
 fs.writeFileSync(out+'contact.wav',Buffer.concat([wav,...clips]));
 fs.writeFileSync(out+'phases.json',JSON.stringify(summary,null,1));
 fs.writeFileSync('QA-142-P4G-KO.csv','\ufeff'+csv.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'))
}
