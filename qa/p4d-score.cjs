// Final-run measurements only. Old editorial judgements stay visible in the CSV.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {score,header,round}=require('./studio-score.cjs');
const p6=process.argv.includes("--p6");
const p5c=p6||process.argv.includes('--p5c');
const p5b=p5c||process.argv.includes('--p5b');
const p5=p5b||process.argv.includes('--p5');
const full=p5||process.argv.includes('--p4g');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),dir='qa-results/studio142/'+(p6?'p4d-p6':p5c?'p4d-p5c':p5b?'p4d-p5b':p5?'p4d-p5final':full?'p4d-p4g':'p4d-final')+'/';
const refresh=!full&&process.argv.includes('--p4e');
const updated='qa-results/studio142/p4d-regression/';
const prev=read('qa-results/studio142/scores.json'),prior=read(p6?'qa-results/p5c/score.json':p5c?'qa-results/p5b/score.json':p5b?'qa-results/p5/score.json':p5?'qa-results/p4g/score.json':full?'qa-results/p4e/score.json':'qa-results/studio142/p4b-summary.json').rows;
const catalogue={window:{}};
if(p5b)require('node:vm').runInNewContext(fs.readFileSync('dist/table-parts.js','utf8'),catalogue);
const inventory=p5b?catalogue.window.tableParts:read('qa-results/p4/inventory.json').rows;
const rows=[];
for(const game of prev){
 const {key,name,id}=game,path=(refresh&&fs.existsSync(updated+key+'.json')?updated:dir)+key+'.json';
 if(!fs.existsSync(path))continue;
 const x=read(path),f=x.feedback,t=x.training,b=x.live;
 const screens=[x.phone,x.small,x.wide].filter(Boolean);
 const small=screens.filter(v=>v.all.small);
 const checks={
   start:!x.error&&!x.errors.length&&b?.id===id,
   board:!!(b?.bed&&b.mesh?.boards&&b.meshBoard==='75'&&!b.mesh.errors),
   kit:inventory[id-1].parts.every(p=>x.models?.some(m=>m.ok&&m.kind===p.kind)),
   live:Object.keys({...b?.drawn,...x.after?.drawn}).length>0,
   camera:x.phone?.angle==='75'&&x.angles?.join()==='55,90,75',
   full:!!(x.full&&x.restored),
   sound:!!(key==='piano'?f?.notes:x.wave?.peak>0&&x.wave.peak<1&&x.wave.rms>0&&x.wave.model&&f?.contact),
   input:!!(x.grip&&f?.clean&&t?.pressure),motion:!!f?.animations,
   study:!!(x.review||(!p5||t?.helped)&&t?.pace&&t.blind&&t.guided&&t.retry&&t.finished),
   layout:screens.length===3&&!screens.some(v=>v.overflow>1||v.all.blocked),
   zoom:small.every(({lens:l})=>l?.open&&l.min>=44&&l.keys>=5&&l.step&&l.clear&&l.reachable)
 };
 const issues=Object.keys(checks).filter(k=>!checks[k]);
 const measured=screens.length===3?score(game,x):{};
 if(measured.scores){
   const value=measured.scores.reduce((s,k,i)=>s+k*[12,12,13,13,10,7,9,10,7,7][i],0);
   assert.equal(measured.total,Math.round(value/10)/10)
 }
 rows.push({key,id,name,path,prior:prior.find(o=>o.key===key).total,...measured,checks,issues,reason:x.error||x.errors[0]||x.studyError||x.reviewError||'',count:x.models?.filter(m=>m.ok).length||0,views:small.length,free:x.free});
}
const count=f=>rows.filter(f).length,avg=f=>round(rows.reduce((a,v)=>a+f(v),0)/rows.length);
const stats={games:rows.length,passed:count(v=>!v.issues.length),models:rows.reduce((n,v)=>n+v.count,0),small:count(v=>v.small),tiny:count(v=>v.tiny),views:rows.reduce((n,r)=>n+r.views,0),weighted:avg(v=>v.total),common:avg(v=>v.public),over90:count(v=>v.total>=90),means:header.map((_,i)=>avg(v=>v.scores?.[i])),issues:rows.filter(x=>x.issues.length).map(x=>[x.key,x.issues,x.reason])};
if(p6)console.log(JSON.stringify(stats.issues));console.log(stats);
if(!process.argv.includes('--publish'))process.exit();
assert.equal(new Set(rows.map(x=>x.key)).size,142);
assert.equal(count(v=>!!v.scores),142);
for(const r of rows)assert(fs.statSync(r.path.replace(/\.json$/,'.jpg')).size>1024);
if(full)fs.mkdirSync('qa-results/p4g',{recursive:true});
if(refresh)fs.mkdirSync('qa-results/p4e',{recursive:true});
if(p5b)fs.mkdirSync(p6?'qa-results/p6':p5c?'qa-results/p5c':'qa-results/p5b',{recursive:true});
fs.writeFileSync(p6?'qa-results/p6/score.json':p5c?'qa-results/p5c/score.json':p5b?'qa-results/p5b/score.json':p5?'qa-results/p5/score.json':full?'qa-results/p4g/score.json':refresh?'qa-results/p4e/score.json':'qa-results/p4d/score.json',JSON.stringify({stats,rows},null,1));
const labels=header.map((name,i)=>name+([0,3,4].includes(i)?' (계측 갱신)':' (기존 평가)'));
const csv=[['번호','게임',...(refresh?['공통 계측 회차']:[]),...labels,'이전 가중','가중','6영역','모형','44px 미만','24px 미만','미통과','근거'],...rows.map(x=>[x.id,x.name,...(refresh?[x.path.startsWith(updated)?'P4E':'P4D']:[]),...x.scores,x.prior,x.total,round(x.public),x.count,x.small,x.tiny,x.issues.join(' '),x.path])];
fs.writeFileSync(p6?'QA-142-P6-SCORE-KO.csv':p5c?'QA-142-P5C-SCORE-KO.csv':p5b?'QA-142-P5B-SCORE-KO.csv':p5?'QA-142-P5-SCORE-KO.csv':full?'QA-142-P4G-SCORE-KO.csv':refresh?'QA-142-P4E-SCORE-KO.csv':'QA-142-P4D-SCORE-KO.csv','\ufeff'+csv.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'))
