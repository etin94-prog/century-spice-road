// Reuse the same 10-item and six-area score formulas. The lens does not enlarge
// the original board; keep its usability measurements separate from raw sizes.
const fs=require('fs'),assert=require('assert/strict'),path=require('path');
process.chdir(path.join(__dirname,'..'));
const {score,header,round}=require('./studio-score.cjs');
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),dir='qa-results/studio142/p4b/';
const prev=json('qa-results/studio142/scores.json');
const rows=[],inventory=json('qa-results/p4/inventory.json').rows,last=json('qa-results/studio142/p4-summary.json').rows;
const touchDir='qa-results/studio142/touch4b/';
function getTouch(key){
 if(!fs.existsSync(touchDir+key+'.json'))return null;
 const x=json(touchDir+key+'.json');
 if(!x.spot)return {status:'작은 칸 미재현'};
 const ok=!!(x.confirm&&x.cancel&&x.open&&x.panel?.gap&&x.panel?.inside&&x.panel.min>=44&&!x.errors.length);
 return {ok,status:ok?x.optIn?'설정 후 통과':'통과':'다시 확인',min:x.panel?.min,view:x.where}
}
for(const p of prev){
 const {key,name,id,group}=p;
 if(!fs.existsSync(dir+key+'.json'))continue;
 const x=json(dir+key+'.json'),v=x.live||{},t=x.training,f=x.feedback;
 const sizes=[x.phone,x.small,x.wide].filter(Boolean);
 const lenses=sizes.filter(s=>s.all.small).map(s=>s.lens);
 const okLens=l=>l?.open&&l.min>=44&&l.keys>=5&&l.step&&l.clear&&l.reachable;
 const lens=lenses.length?lenses.every(okLens):null;
 const types=[...new Set(Object.keys({...v.drawn,...x.after?.drawn}).map(k=>k.split(' ')[0]))].sort();
 const extra=json('qa-results/studio142/p4b-extra/'+key+'.json');
 const {review,demo,large}=extra;
 const checks={
   review:!!(review?.captured&&review.tiles>0&&review.played&&review.cleared&&!extra.error&&!extra.errors.length),
   lessonModelOrReview:x.review&&!demo||!!(demo?.marked&&demo.marked===demo.drawn),
   actions:!!large&&!large.error&&(!large.count||!!(large.disabled&&large.armed&&large.min>=44)),
   start:!x.error&&!x.errors.length&&v.id===id,
   board:!!(v.bed&&v.mesh?.boards&&v.meshBoard==='75'&&!v.mesh.errors),
   kit:inventory[id-1].parts.every(p=>x.models?.some(m=>m.ok&&m.kind===p.kind)),model:types.length>0,view:x.phone?.angle==='75'&&x.angles?.join()==='55,90,75',
   fullscreen:!!(x.full&&x.restored),
   audio:!!(key==='piano'?f?.notes:x.wave?.peak>0&&x.wave.peak<1&&x.wave.rms>0&&x.wave.model&&f?.contact),
   input:!!(x.grip&&f?.clean&&t?.pressure),motion:!!f?.animations,
   study:!!(x.review||t?.pace&&t.blind&&t.guided&&t.retry&&t.finished),
   layout:sizes.length===3&&!sizes.some(v=>v.overflow>1||v.all.blocked),lens:lens!==false
 };
 const issues=Object.keys(checks).filter(k=>!checks[k]);
 rows.push({review,demo,actions:large,key,name,id,group,touch:getTouch(key),prior:last.find(v=>v.key===key).total,rendered:x.models?.filter(m=>m.ok).length||0,expected:inventory[id-1].parts.length,...(sizes.length===3?score(p,x):{}),checks,issues,
   lens,views:lenses.length,large:lenses.filter(okLens).length,min:lenses.length?Math.min(...lenses.map(l=>l?.min||0)):null,
   types,after:!!x.after,model:x.wave?.model,peak:x.wave?.peak,reason:x.error||x.errors[0]||x.studyError||x.reviewError||''})
}
const count=fn=>rows.filter(fn).length;
const avg=fn=>round(rows.reduce((s,x)=>s+fn(x),0)/rows.length);
const sum={direct:count(x=>x.touch?.ok),tested:rows.length,pass:count(x=>!x.issues.length),small:count(x=>x.small),tiny:count(x=>x.tiny),lens:count(x=>x.lens),
  enlarged:rows.reduce((a,r)=>a+r.large,0),smallViews:rows.reduce((a,r)=>a+r.views,0),
  models:new Set(rows.map(x=>x.model).filter(Boolean)).size,after:count(x=>x.after),
  checks:Object.fromEntries(Object.keys(rows[0]?.checks||{}).map(k=>[k,count(x=>x.checks[k])])),
  old:avg(x=>x.prior),score:avg(x=>x.total),public:avg(x=>x.public),means:header.map((_,i)=>avg(x=>x.scores?.[i])),
  issues:rows.filter(x=>x.issues.length).map(x=>x.key+' '+x.issues+' '+x.reason)};
console.log(sum);
if(!process.argv.includes('--publish'))process.exit();
assert.equal(rows.length,142);assert.equal(new Set(rows.map(r=>r.id)).size,142);
for(const row of rows)for(const suffix of row.after?['.jpg','-post.jpg']:['.jpg'])assert(fs.statSync(dir+row.key+suffix).size>1024);
fs.writeFileSync('qa-results/studio142/p4b-summary.json',JSON.stringify({sum,rows},null,1));
const csv=[['번호','게임','묶음',...header,'이전 평균','현재 가중점수','6영역 환산','조각 형태','44미만','24미만','확대 최소px','확대 통과 화면','확대 측정 화면','P4B 별도 터치','선택 모형 통과','목록 수','다시 보기 조각 수','시범 모델 표시 횟수','작은 조작 목록 수','미통과'],...rows.map(x=>[x.id,x.name,x.group,...x.scores,x.prior,x.total,round(x.public),x.types.join('+'),x.small,x.tiny,x.min??'',x.large,x.views,x.touch?.status||'미실행',x.rendered,x.expected,x.review?.tiles,x.demo?.drawn??'',x.actions?.count,x.issues.join(' ')])];
fs.writeFileSync('QA-142-P4B-KO.csv','\ufeff'+csv.map(a=>a.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'));

const format=n=>Number(n).toFixed(1);
const stats=rows.filter(x=>x.touch?.ok).length,art=rows.reduce((n,x)=>n+x.rendered,0);
const notes=rows.map(x=>{
 const problems=x.issues.slice();
 if(x.tiny)problems.push('24px 미만');else if(x.small)problems.push('44px 미만');
 const low=Math.min(...x.scores);
 const focus=header.filter((v,i)=>x.scores[i]===low).join('·');
 return '|'+[x.id,x.name,...x.scores,format(x.total),x.rendered+'/'+x.expected,problems.join(' · ')||'표본 통과',focus+' '+low].join('|')+'|'
});
const title='### P4B 실전 연결 재측정';
const report=[title,'',
 'Edge 한 탭에서 390×844, 568×320, 844×390으로 측정했다. 실기기는 제외했다. 시작 또는 한 수 뒤 화면과 모형 선택 검사를 분리했다. 모든 수순과 숨은 상태를 검사한 것은 아니다.','',
 '자동 검사 '+sum.pass+'/'+sum.tested+'종 통과. 구성품 선택 화면에서 '+art+'개 렌더링을 확인했다. 작은 원본 조작 대상이 있는 게임 '+sum.small+'종 중 24px 미만은 '+sum.tiny+'종이다. 별도 터치 취소·확정 통과는 '+stats+'종이다.','',
 '조작 기록과 판 조각 표시·재생·삭제 '+sum.checks.review+'종. 공통 시범의 모델 표시 '+count(x=>x.demo?.drawn>0&&x.checks.lessonModel)+'종. 가로 화면에서 작은 조작 목록이 나온 '+count(x=>x.actions?.count)+'종은 목록 버튼 크기와 선택 시 확정 활성화를 점검했다. 나머지는 해당 화면에 작은 목록 항목이 없었다.','',
 '기존 10항목 가중 평균 '+sum.old+' → '+sum.score+'점. 6영역 환산 '+sum.public+'점. 90점 이상 '+rows.filter(x=>x.total>=90).length+'종. 완성도·조작감·편의성의 화면 계측값을 갱신했고 나머지 7개 항목은 앞선 평가를 유지했다. 완성도 기초점은 89점이며 조작감의 주관 평가는 종전 값을 사용한다. 이 방식으로는 모든 항목 90점을 인증할 수 없다.','',
 '세부 근거는 qa-results/studio142/p4b, P4B 점수 원본은 QA-142-P4B-KO.csv, 목록은 QA-142-P4-INVENTORY-KO.csv에 있다. 미통과 열의 영문은 검사 식별자다.','',
 '|번호|게임|'+header.join('|')+'|가중|모형|검사·주의|우선 검토|','|'+'---|'.repeat(16),...notes,'','<!-- p4b-score-end -->'].join('\n');
const f='QA-142-SCORE-KO.md',doc=read(f),start=doc.indexOf(title),end=doc.indexOf('<!-- p4b-score-end -->',start);
if(start>=0&&end<start)throw Error('missing end');
fs.writeFileSync(f,start<0?doc+'\n'+report+'\n':doc.slice(0,start)+report+doc.slice(end+'<!-- p4b-score-end -->'.length));
