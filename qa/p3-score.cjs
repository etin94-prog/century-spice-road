// Reuse the same 10-item and six-area score formulas. The lens does not enlarge
// the original board; keep its usability measurements separate from raw sizes.
const fs=require('fs'),assert=require('assert/strict'),path=require('path');
process.chdir(path.join(__dirname,'..'));
const {score,header,round}=require('./studio-score.cjs');
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),dir='qa-results/studio142/p3/';
const prev=json('qa-results/studio142/scores.json');
const rows=[];
const touchDir='qa-results/studio142/touch3/';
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
 const checks={
   start:!x.error&&!x.errors.length&&v.id===id,
   board:!!(v.bed&&v.mesh?.boards&&v.meshBoard==='75'&&!v.mesh.errors),
   model:types.length>0,view:x.phone?.angle==='75'&&x.angles?.join()==='55,90,75',
   fullscreen:!!(x.full&&x.restored),
   audio:!!(key==='piano'?f?.notes:x.wave?.peak>0&&x.wave.peak<1&&x.wave.rms>0&&x.wave.model&&f?.contact),
   input:!!(x.grip&&f?.clean&&t?.pressure),motion:!!f?.animations,
   study:!!(x.review||t?.pace&&t.blind&&t.guided&&t.retry&&t.finished),
   layout:sizes.length===3&&!sizes.some(v=>v.overflow>1||v.all.blocked),lens:lens!==false
 };
 const issues=Object.keys(checks).filter(k=>!checks[k]);
 rows.push({key,name,id,group,touch:getTouch(key),prior:p.total,...(sizes.length===3?score(p,x):{}),checks,issues,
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
fs.writeFileSync('qa-results/studio142/p3-summary.json',JSON.stringify({sum,rows},null,1));
const csv=[['번호','게임','묶음',...header,'이전 평균','현재 가중점수','6영역 환산','조각 형태','44미만','24미만','확대 최소px','확대 통과 화면','확대 측정 화면','터치 취소 및 확정','미통과'],...rows.map(x=>[x.id,x.name,x.group,...x.scores,x.prior,x.total,round(x.public),x.types.join('+'),x.small,x.tiny,x.min??'',x.large,x.views,x.touch?.status||'대상 없음',x.issues.join(' ')])];
fs.writeFileSync('QA-142-P3-KO.csv','\ufeff'+csv.map(a=>a.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'));
const title='### P3 · 실기기 제외 후속 재검증',end='<!-- p3-end -->',file='QA-142-SCORE-KO.md';
const doc=read(file),start=doc.indexOf(title);
const lines=[title,'',
'Edge 한 탭으로 390×844, 568×320, 844×390에서 각 게임 초기 상태를 열었다. 이후 전체화면 전환과 75°→55°→90°→75° 변경, 대표 입력, 음향 신호, 연습 경로를 확인했다. 재시도가 있으면 마지막 결과를 기록한다. [전체 점수표](QA-142-P3-KO.csv) · [검사 근거](qa-results/studio142/p3-summary.json) · [집계](qa/p3-score.cjs)','',
'- [x] 대표 경로 통과 '+sum.pass+'/142. 판 '+sum.checks.board+'종, 조각 '+sum.checks.model+'종, 애니메이션 '+sum.checks.motion+'종, 효과음 또는 건반 '+sum.checks.audio+'종이다. 접촉음 합성 신호의 표본 해시는 '+sum.models+'종이다. 신호 차이는 음질이나 청취 구분 능력의 증명이 아니다.',
'- [x] 원래 판에서 44px 미만 '+sum.small+'종, 24px 미만 '+sum.tiny+'종. 확대 선택 패널에서 44px 이상 버튼과 중심 도달, 다음 항목 이동, 취소를 확인한 게임은 '+sum.lens+'종, 해당 화면 조합은 '+sum.enlarged+'/'+sum.smallViews+'이다. 메뉴에서 선택 모드를 켜고 표본 버튼을 검사했다. 모든 원래 칸이 커졌다는 뜻은 아니다.',
'- [x] 가로 확대 패널의 이전 스타일 충돌을 제거한 뒤 터치 시뮬레이션을 별도로 재실행했다. 원래 버튼의 클릭 전달 횟수는 취소 시 0회, 확정 시 1회였다. 버튼 경계·겹침·화면 안쪽·최소 48px까지 확인된 게임은 '+sum.direct+'종이다. 6볼 퍼즐은 시간 제한 때문에 메뉴로 켠 상태에서 검사했다. 리치 마작은 재실행 시 해당 크기 칸이 사라져 터치 확정 판정을 보류했다. 첫 화면·입력별 검사와 한 판 완주를 구분한다.',
'- [x] [8초 음향 비교](qa-results/studio142/p3-contact.wav)에서 만칼라, 체스, 9줄 바둑, 아줄, 젝스님트, 라스베가스, 럭키 넘버스, 벽바둑 순서로 매초 두 번의 추가 접촉음을 재생한다. [검사 코드](qa/p3-audio.cjs)로 141종 × 3가지 파형의 유한 범위와 중복 여부, 첫 변주의 브라우저 기록 일치를 검사했다. 배경음과 기존 효과음을 제외한 합성층이다.',
'- [ ] 조각은 대표 상태의 이미지·캔버스 표시를 검사했다. 전 상태의 구성품 목록 대조, 각각의 독립 조형 완성도와 체감 음질·재미는 미확인이다. 실기기 측정은 이번 범위에서 제외했다.','',
'#### 상용작과의 기능 비교','',
'|비교 대상|공개된 비교 요소|현재 빌드에서 확인한 차이|',
'|---|---|---|',
'|[Clubhouse Games](https://www.nintendo.com/us/store/products/clubhouse-games-51-worldwide-classics-switch/)|도움말, 튜토리얼, 일부 게임의 수 되돌리기, CPU 난이도|시범·연습 진입 및 복습을 확인했다. 난이도별 전체 승률과 무도움 완주 비교는 남았다.|',
'|[Tabletop Simulator](https://store.steampowered.com/app/286160/Tabletop_Simulator/)|물리 시뮬레이션과 물체 간 상호작용|판정은 각 엔진이 담당하고 공개된 조각의 투영과 손을 뗀 뒤 감쇠 동작을 구현했다. 자유 충돌과 쌓기의 범위가 더 제한적이다.|',
'|[Wingspan](https://store.steampowered.com/app/1054490/Wingspan/)|다양한 개별 애니메이션과 실제 녹음|접촉음은 재질·두께·주파수에 맞춰 합성했다. 실제 녹음이나 모든 조각별 독립 음원은 없다.|','',
'상용작은 공개 자료를 기준으로 비교했다. 동일 기기에서 양쪽을 플레이한 결과가 아니므로 상대 점수와 우열은 보류한다. 기존 10항목 배점과 공용 6영역은 유지하고 완성도·조작감·편의성의 자동 측정치만 갱신했다. 같은 공식의 가중 평균 '+sum.old+' → '+sum.score+'점, 공용 환산 '+sum.public+'점. 자동식의 완성도 상한은 89점이다. 90점 달성을 판정할 수 없다.','',
'|번호|게임 및 캡처|적용 방식|작은 칸 확대 통과/화면|터치 확인|기존|현재|미통과|',
'|---|---|---|---|---|---|---|---|',
...rows.map(x=>'|'+[x.id,'['+x.name+']('+dir+x.key+'.jpg)'+(x.after?' [진행 후]('+dir+x.key+'-post.jpg)':''),x.types.map(t=>({prints:'인쇄 메시',pieces:'형상',canvas:'경기장'})[t]).join(' + '),x.views?x.large+'/'+x.views+' · '+x.min+'px':'대상 없음',x.touch?.ok?'['+x.touch.status+']('+touchDir+x.key+'.jpg)':x.touch?.status||'—',x.prior,x.total,x.issues.join(', ')||'없음'].join('|')+'|'),end,''];
if(start>=0)assert(doc.indexOf(end,start)>start);
fs.writeFileSync(file,(start<0?doc+'\n':doc.slice(0,start))+lines.join('\n')+(start<0?'':doc.slice(doc.indexOf(end,start)+end.length).trimStart()));
