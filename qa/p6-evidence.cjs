const fs=require('fs'),assert=require('assert/strict');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const dir='qa-results/studio142/p4d-p6/',base='qa-results/p6/';
const models=read(base+'models.json'),lessons=read(base+'lessons.json');
const parts=read(base+'map.json').result,prev=read('qa-results/p5c/score.json').rows;
const csv=(file,rows)=>fs.writeFileSync(file,'\ufeff'+rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'));
const report=[],signals=[],frames=[];
const unique=new Set();
for(const {key,name,models:items,peaks,stock} of models){
 const path=dir+key+'.json',x=fs.existsSync(path)?read(path):null;
 const old=prev.find(v=>v.key===key),lesson=lessons.find(v=>v.key===key);
 const seen=[...new Set([...(x?.material||[]),...(x?.currentSprites||[]),...Object.keys(x?.live?.drawn||{}),...Object.keys(x?.after?.drawn||{}),...(x?.rolled||[])])];
 const times=(x?.frameTimes||[]).filter(t=>t>0).sort((a,b)=>a-b);
 const pct=p=>times.length?+times[Math.floor((times.length-1)*p)].toFixed(1):null;
 if(times.length)frames.push(...times);
 let hits=0;
 for(const [kind,count,vertices,hash] of items){
   const row=parts.find(a=>a[1]===key&&a[4]===kind);assert(row,key+' '+kind);
   const hit=seen.find(v=>['pieces/'+kind,'cpu/'+kind].includes(v.split(' ')[0]));
   if(hit)hits++;
   unique.add(hash);
   signals.push([...row.slice(0,5),count,vertices,hash,row[5],x?(hit?'동명 렌더 관측':'추가 대조 필요'):'재실행 전',hit,path]);
 }
 report.push([old.id,key,name,stock.material,stock.heft,items.length,hits,+Math.max(...peaks).toFixed(4),lesson.duration,lesson.frames,lesson.steps||'별도 실전',lesson.errors.join(';'),x?(x.error||x.errors.join(';')||'오류 미관측'):'미실행',x?.training?.rehearsal,x?.review,times.length,pct(.5),pct(.95),old.total,path]);
}
assert.equal(report.length,142);assert.equal(signals.length,459);
csv('QA-142-P6-PARTS-KO.csv',[['번호','키','게임','구성품','모델','하위 형상','정점 추정','모델 해시','이전 근거','P6 실전','관측값','검사 경로'],...signals]);
csv('QA-142-P6-CHECK-KO.csv',[['번호','키','게임','재료','질량 계수','모델','실전 동명','음원 피크','영상 초','영상 표본 수','시범 단계','시범 데이터 오류','실행 예외','이 수 연습','별도 복습','프레임 간격 수','중앙값 ms','p95 ms','P5C 점수','경로'],...report]);
frames.sort((a,b)=>a-b);
const stats={games:report.length,measured:report.filter(v=>v[12]!=='미실행').length,models:signals.length,hashes:unique.size,live:report.reduce((n,r)=>n+r[6],0),rehearsed:report.filter(v=>v[13]).length,review:report.filter(v=>v[14]).length,sampled:report.filter(v=>v[15]).length,frames:frames.length,p50:frames[Math.floor(frames.length*.5)],p95:frames[Math.floor(frames.length*.95)]};
console.log(stats);
fs.writeFileSync(base+'evidence.json',JSON.stringify(stats,null,1))
