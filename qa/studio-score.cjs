const fs=require('fs'),path=require('path'),assert=require('assert/strict');
process.chdir(path.join(__dirname,'..'));
const text=f=>fs.readFileSync(f,'utf8'),get=f=>JSON.parse(text(f)),dir='qa-results/studio142/';
const original=get('qa-results/sculpt142/scores.json'),cross=get('qa-results/repair142/summary.json'),editorial=text('qa-results/score142/editorial.tsv').trim().split(/\r?\n/);
const header=['완성도','규칙','시각화','조작감','편의성','소리','학습','전략','난이도','재미·반복'],weights=[12,12,13,13,10,7,9,10,7,7];
const round=x=>Math.round(x*10)/10;
function score(prev,x){
 const views=[x.phone,x.small,x.wide],ratio=(g,k)=>Math.max(...views.map(v=>v[g][k]/Math.max(1,v[g].seen)));
 const scores=prev.scores.slice(),block=ratio('all','blocked'),overflow=views.some(v=>v.overflow>1);
 const [vis,hand]=editorial[prev.id-1].split(' ').map(Number);
 const other=cross.find(t=>t.key===x.key).sizes.some(n=>n<99),scroll=x.phone.scroll;
 scores[0]=Math.round(89-12*!!x.errors.length-4*overflow-3*other-6*block-2*(scroll>160)-2*(prev.id===51));
 scores[3]=Math.round(hand-5*ratio('board','tiny')-3*ratio('board','small')-6*block);
 scores[4]=Math.round(90-6*ratio('controls','small')-7*block-4*ratio('all','compact')-4*overflow-3*other-4*(scroll>100)-3*(scroll>400)-2*(vis<76)-3*(hand<74));
 const [a,b,c,d,e,f,g,h,i,j]=scores;
 const areas=[.12*h+.13*Math.min(80,j),.12*b+.08*i,.15*Math.min(80,d),.12*e+.08*g,.06*c+.04*Math.min(80,f),.1*a];
 return {scores,total:round(scores.reduce((s,k,i)=>s+k*weights[i],0)/100),public:areas.reduce((s,v)=>s+v,0),areas,block,overflow,small:views.some(v=>v.all.small),tiny:views.some(v=>v.all.tiny)}
}
if(require.main!==module){
 module.exports={score,header,round};
 return
}
const rows=original.map(prev=>{
 const {id,name,key,group,note}=prev,base=get(dir+'base/'+key+'.json'),x=get(dir+'release/'+key+'.json');
 if(!x.live||!x.wide)throw Error(key+' '+x.error);
 assert.equal(x.live.id,id,key);
 const initial=score(prev,base),current=score(prev,x);
 const training=x.training,feedback=x.feedback;
 const checks={full:!!(x.full&&x.restored),wave:!!(x.wave?.peak>0||key==='piano'&&feedback?.notes),camera:x.phone.angle==='75'&&x.angles?.join()==='55,90,75',bed:!!x.live.bed,pressure:!!training?.pressure,input:!!(x.grip&&feedback?.clean),sound:!!(feedback?.contact||key==='piano'&&feedback?.notes),anim:!!feedback?.animations,study:!!(x.review||training?.pace&&training.blind&&training.guided&&training.retry&&training.finished)};
 return {id,key,name,group,previous:prev.total,start:initial.total,...current,checks,trace:!!x.trace,slide:!!feedback?.travel,draw:x.live.mark,cover:x.live.decorated,errors:x.errors,initialBlock:initial.block,issue:x.error||x.studyError||x.reviewError,note};
});
const count=f=>rows.filter(f).length,mean=(f,all=rows)=>round(all.reduce((s,x)=>s+f(x),0)/all.length);
assert.equal(rows.length,142);assert.equal(new Set(rows.map(x=>x.id)).size,142);
const summary={count:rows.length,baseline:mean(x=>x.start),average:mean(x=>x.total),public:mean(x=>x.public),pass:Object.fromEntries(Object.keys(rows[0].checks).map(k=>[k,count(x=>x.checks[k])])),small:count(x=>x.small),tiny:count(x=>x.tiny),trace:count(x=>x.trace),slide:count(x=>x.slide),blocked:count(x=>x.block),errors:count(x=>x.errors.length),overflow:count(x=>x.overflow),scored90:count(x=>Math.min(...x.scores)>=90),means:header.map((_,i)=>mean(x=>x.scores[i])),areas:rows[0].areas.map((_,i)=>mean(x=>x.areas[i])),groups:[...new Set(rows.map(x=>x.group))].map(g=>[g,mean(x=>x.total,rows.filter(x=>x.group===g))]),grades:[count(x=>x.total<80),count(x=>x.total>=80&&x.total<85),count(x=>x.total>=85&&x.total<90),count(x=>x.total>=90)]};
console.log(summary);
console.log(rows.filter(x=>x.issue||x.block||x.errors.length||Object.values(x.checks).includes(false)).map(x=>[x.key,x.issue||x.errors[0]||Object.keys(x.checks).filter(k=>!x.checks[k]).join('+')]));
fs.writeFileSync(dir+'scores.json',JSON.stringify(rows,null,1));fs.writeFileSync(dir+'summary.json',JSON.stringify(summary,null,1));
if(!process.argv.includes('--publish'))process.exit();
const table=[['번호','게임',...header,'수정 전','수정 후','공용','전체화면','파형 또는 피아노','기본시점·전환','배경','조작반응 설정','입력','소리','동작','연습','이동표시','마찰음','44px 미만','판 형식','이전 평가 비고'],...rows.map(x=>[x.id,x.name,...x.scores,x.start,x.total,round(x.public),...Object.values(x.checks),x.trace,x.slide,x.small,x.draw,x.note])];
fs.writeFileSync('QA-142-STUDIO-KO.csv','\ufeff'+table.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'));
const file='QA-142-SCORE-KO.md',title='### 단일 탭 재평가 결과 · 2026-12-15';
assert(!text(file).includes(title));
const s=summary,a=s.pass;
const side=rows.slice().sort((x,y)=>x.total-y.total),bottom=side.slice(0,3),top=side.slice(-3).reverse(),display=list=>list.map(x=>x.name+' '+x.total).join(', ');
const report=[title,'',
'- [x] 142종을 Edge 한 탭에서 순차 실행했다. 390×844, 568×320, 844×390에서 초기 화면을 측정하고 마지막 크기에서 대표 입력을 실행했다. 전체화면 진입·복원 '+a.full+'종, 음향 파형 또는 피아노 발음 '+a.wave+'종, 기본 75°와 55°·90°·75° 전환 '+a.camera+'종, 판 배경 '+a.bed+'종, 반응 설정 '+a.pressure+'종, 누름·해제 '+a.input+'종, 효과 호출 '+a.anim+'종, 접촉음 또는 피아노 발음 호출 '+a.sound+'종, 연습 '+a.study+'종이다.',
'- [x] 가림 '+s.blocked+'종, 가로 넘침 '+s.overflow+'종, 페이지 오류 '+s.errors+'종. 대표 동작에서 따라오는 표시 '+s.trace+'종과 마찰음 '+s.slide+'종을 확인했다. 나머지는 탭 전용, 캔버스 직접 조작, 드래그 미지원 등을 구분해 추가 확인한다. 44px 미만 '+s.small+'종, 24px 미만 '+s.tiny+'종. 터치 타깃은 화면 안에 중심이 있는 초기 활성 버튼 기준이다.',
'- [ ] 온전한 실물 세트 대조, 모든 상태에서의 겹침과 조작, 실제 기기에서 소리와 진동, 실사용자 학습·재방문 및 전 규칙의 공식 판본 일치가 남았다. 전수 검사는 공통 연습의 스크립트 정답 진행, 별도 복습의 첫 과제, 대표 수를 검사한 것이다. 대국 전체 검증과 구분한다.',
'',
'이전 기준식의 완성도·조작감·편의성만 이번 초기 화면 측정값으로 갱신했다. 다른 7항목과 이전 교차 화면 감점, 공용 6영역의 80점 제한은 유지했다. 완성도 자동식의 최고값은 89다. 90점 인증은 실측과 외부 비교를 별도 심사해야 한다. [계산식](qa/studio-score.cjs) · [세부 결과](QA-142-STUDIO-KO.csv) · [집계](qa-results/studio142/summary.json)',
'',
'가중 평균 '+s.baseline+' → '+s.average+'점, 90점까지 '+round(90-s.average)+'점. 공용 기준 '+s.public+'점. 공용 6영역 순 배점 환산 '+s.areas.join(' / ')+'. 그룹별 '+s.groups.map(x=>x.join(' ')).join(', ')+'. 80 미만·80대 초반·85~89·90 이상 순 '+s.grades.join(' / ')+'종이다. 전 항목 90 이상 '+s.scored90+'종이다.',
'',
'잠정 상위 '+display(top)+'. 잠정 하위 '+display(bottom)+'. 항목별 평균 '+header.map((k,i)=>k+' '+s.means[i]).join(', ')+'.',
'',
'<details><summary>게임별 142행과 캡처 · 비고는 기존 개선 요청</summary>','',
'|번호|게임|'+header.join('|')+'|수정 전|수정 후|추가 점검|비고|',
'|'+Array(16).fill('---').join('|')+'|',
...rows.map(x=>'|'+[x.id,'['+x.name+']('+dir+'release/'+x.key+'.jpg)',...x.scores,x.start,x.total,(x.tiny?'24px 미만':x.small?'44px 미만':'실기기')+' '+Object.keys(x.checks).filter(k=>!x.checks[k]).join(' '),x.note.replaceAll('|','／')].join('|')+'|'),
'','</details>',''];
fs.appendFileSync(file,'\n'+report.join('\n'));
