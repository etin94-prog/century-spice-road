const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),base='qa-results/p5/',dir='qa-results/studio142/';
const {rows,stats}=read(base+'score.json'),parts=read(base+'parts.json').report;
const table=[['번호','게임','공통 검사','확대 취소(화면)','확대 최소 px','확정 1회 검증','모형 대응','진행 표본 입력','시범 또는 복습','게임성 /25','시스템 /20','조작감 /15','화면·UI /20','표현 /10','출시 완성도 /10','가중','90점 차이','낮은 항목 3개','추가 검증']];
const names=['완성도','규칙','시각화','조작감','편의성','소리','학습','전략','난이도','재미·반복'];
let widths=[],confirmed=0,hints=0,review=0;
for(const v of rows){
 const f=dir+'p4d-p5fit/'+v.key+'.json',fit=fs.existsSync(f)?read(f).fit:[];
 const x=read(v.path),live=read(dir+'p4d-p5parts/'+v.key+'.json');
 const p=parts.filter(t=>t[0]===v.id),matched=p.filter(t=>!t[4].startsWith('개별')).length;
 for(const a of fit){
  assert(a.clean&&a.size>=44&&a.shown&&!a.fail&&a.confirm!==false,v.key);
  widths.push(a.size);
  if(a.confirm)confirmed++;
 }
 const bottom=names.map((n,i)=>[n,v.scores[i]]).sort((a,b)=>a[1]-b[1]).slice(0,3);
 const next=[v.tiny?'24px 미만 원판 개편':v.small?'원판 터치 영역 개선':'',p.length>matched?'미대응 '+(p.length-matched)+'개 확인':'','초보자 이해도·판본 검수'].filter(Boolean);
 if(x.training?.helped)hints++;
 if(x.review)review++;
 table.push([v.id,v.name,v.issues.join(' ')||'통과',fit.length,fit.length?Math.min(...fit.map(a=>a.size)).toFixed(1):'',fit.some(a=>a.confirm)?'확인':'미측정',matched+'/'+p.length,live.stages.filter(s=>s.input?.press).length,x.review?'복습':x.training?.helped?'힌트·혼자 풀기':'미확인',...v.areas.map(n=>n.toFixed(2)),v.total,(90-v.total).toFixed(1),bottom.map(a=>a.join(' ')).join(' / '),next.join(' · ')])
}
assert.equal(rows.length,142);
fs.writeFileSync('QA-142-P5-EVIDENCE-KO.csv','\ufeff'+table.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'));
const avg=rows[0].areas.map((v,i)=>(rows.reduce((a,x)=>a+x.areas[i],0)/rows.length).toFixed(2));
const rank=rows.slice().sort((a,b)=>b.total-a.total);
console.log({avg,widths:widths.length,min:Math.min(...widths),confirmed,hints,review,high:rank.slice(0,3).map(x=>[x.name,x.total]),low:rank.slice(-3).map(x=>[x.name,x.total]),under80:rank.filter(x=>x.total<80).length})
