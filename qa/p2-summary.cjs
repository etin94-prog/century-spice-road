// P2 uses the existing scoring rules. Keep the previous run intact.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
process.chdir(root);
const dir='qa-results/studio142/',read=f=>fs.readFileSync(f,'utf8'),load=f=>JSON.parse(read(f));
const baseline=load(dir+'scores.json');
const rows=[];
const pending=[];
for(const prev of baseline){
 const {id,key,name,group}=prev,file=dir+'p2/'+key+'.json';
 if(!fs.existsSync(file)){pending.push(key);continue}
 const x=load(file),live=x.live||{},mesh=live.mesh||{};
 const sizes=[x.phone,x.small,x.wide].filter(Boolean),t=x.training,f=x.feedback;
 const checks={
   start:!x.error&&!x.errors.length&&live.id===id,
   board:!!(live.bed&&mesh.boards&&live.meshBoard==='75'&&!mesh.errors),
   angles:x.phone?.angle==='75'&&x.angles?.join()==='55,90,75',
   full:!!(x.full&&x.restored),sound:!!(key==='piano'?f?.notes:x.wave?.peak>0&&f?.contact),
   touch:!!(x.grip&&f?.clean&&t?.pressure),motion:!!f?.animations,
   study:!!(x.review||t?.pace&&t.blind&&t.guided&&t.retry&&t.finished),
   layout:sizes.length===3&&!sizes.some(v=>v.overflow>1||v.all.blocked)
 };
 const drawn=Object.keys({...live.drawn,...x.after?.drawn}),kind=k=>drawn.some(s=>s.startsWith(k+' '));
 const type=[kind('pieces')?'형상':'',kind('prints')?'인쇄':'',kind('canvas')?'경기장':''].filter(Boolean).join('+')||'추가 확인';
 const issue=Object.keys(checks).filter(k=>!checks[k]);
 rows.push({id,key,name,group,checks,issue,type,drawn:live.drawn,after:x.after?.drawn,mesh,small:sizes.some(v=>v.all.small),tiny:sizes.some(v=>v.all.tiny),error:x.error||x.errors[0]||x.studyError||x.reviewError||''})
}
const count=pred=>rows.filter(pred).length;
const types=Object.fromEntries([...new Set(rows.map(x=>x.type))].map(k=>[k,count(x=>x.type===k)]));
const summary={types,after:count(x=>!!x.after),tested:rows.length,pending:pending.length,pass:count(x=>!x.issue.length),visible:count(x=>x.type!=='추가 확인'),small:count(x=>x.small),tiny:count(x=>x.tiny),
 checks:Object.fromEntries(Object.keys(rows[0]?.checks||{}).map(k=>[k,count(x=>x.checks[k])])),
 missing:rows.filter(x=>x.type==='추가 확인').map(x=>x.key),issues:rows.filter(x=>x.issue.length).map(x=>[x.key,x.issue,x.error])};
console.log(summary);
if(!process.argv.includes('--publish'))process.exit();
assert.equal(rows.length,142);assert.equal(new Set(rows.map(x=>x.id)).size,142);
for(const row of rows){
 for(const suffix of row.after?['.jpg','-post.jpg']:['.jpg'])assert(fs.statSync(dir+'p2/'+row.key+suffix).size>1024)
}
fs.writeFileSync(dir+'p2-summary.json',JSON.stringify({summary,rows},null,1));
const md='QA-142-SCORE-KO.md',title='### P2-8 · 142종 화면별 검증';
const doc=read(md),sep=doc.indexOf(title);
const lines=[title,'',
'- [x] Edge 한 탭에서 390×844, 568×320, 844×390 순차 측정. 검사 '+summary.tested+'종, 공통 검사 전체 통과 '+summary.pass+'종. 75° 판 메시 '+summary.checks.board+'종, 초기 또는 첫 입력 후 가로 화면에서 모델로 만든 조각 렌더 결과 감지 '+summary.visible+'종. 44px 미만 '+summary.small+'종, 24px 미만 '+summary.tiny+'종.',
'- [x] 확인 경로별 분포는 '+Object.entries(types).map(([k,n])=>k+' '+n+'종').join(', ')+'. 초기 화면에서 조각이 확인되지 않은 '+summary.after+'종은 해당 수를 실행하고 선택이 필요한 경우 선택을 마친 뒤 추가 캡처했다. 공통 검사는 최종 재시도 결과이며 스피드의 중앙 더미 갱신 중 입력 표시가 끊겨 수정했다.',
'- [x] WebGL 2를 사용하지 못하는 경우의 체스·벽바둑·럭키 넘버스 초기 화면도 별도 실행했다. [예시](qa-results/studio142/flat-preview/ww-16.jpg). 한 화면에서 렌더링 캔버스 하나를 재사용하고 생성된 투영 이미지를 캐시한다. Blender나 외부 라이브러리 설치는 없었다.',
'- 형상은 회전체·다각형 메시, 인쇄는 앞뒤와 외곽을 만든 텍스처 메시, 경기장은 캔버스에 그린 모델을 뜻한다. 뷰어·판 바탕·CSS 변수 보유만으로는 조각을 집계하지 않았다. 화면 안의 배경 주소나 캔버스 그리기 기록으로 분류한다. 빈 판과 뒤집힌 손패는 진행 후 별도 관찰이 필요하다.',
'- [ ] 142종 모든 구성품의 독립 모델 전환, 상태별 수량 대조, 실기기 발열·프레임·손 조작·청감, 상용작과 비교 재채점. 기존 평점은 참고값으로 유지한다.',
'[집계 파일](qa-results/studio142/p2-summary.json) · [검사 코드](qa/studio142.cjs) · [집계 코드](qa/p2-summary.cjs)','',
'|번호|게임 및 캡처|판|조각 확인 유형|공통 검사 미통과|터치|','|---|---|---|---|---|---|',
...rows.map(x=>'|'+[x.id,'['+x.name+']('+dir+'p2/'+x.key+'.jpg)'+(x.after?' [첫 수]('+dir+'p2/'+x.key+'-post.jpg)':''),x.checks.board?'확인':'재검사',x.type,x.issue.join(', ')||'없음',x.tiny?'24px 미만':x.small?'44px 미만':'44px 이상'].join('|')+'|'),''];
const end='<!-- end P2 verification -->';
if(sep>=0)assert(doc.indexOf(end,sep)>sep);
fs.writeFileSync(md,(sep<0?doc+'\n':doc.slice(0,sep))+lines.join('\n')+end+(sep<0?'\n':doc.slice(doc.indexOf(end,sep)+end.length)));
