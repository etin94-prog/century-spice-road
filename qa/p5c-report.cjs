const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),dir='qa-results/p5c/',root='qa-results/studio142/',save=(f,s)=>fs.writeFileSync(f,s.join('\n')+'\n');
const {stats:s,rows}=read(dir+'score.json'),{stats:p,results}=read(dir+'parts.json');
const ladder=read(dir+'ladder-25-27-28-31.json'),rules=read(dir+'rules.json'),models=read(dir+'models.json');
const {header}=require('./studio-score.cjs');
const list=t=>Object.entries(t).map(([k,n])=>k+' '+n+'개').join(', ');
const stages=[],audio=[],cues=[],movement=[],chains=[],layout=[];
const round=x=>Math.round(1e4*x)/1e4;
for(const row of rows){
 const key=row.key,record=read(row.path),a=read(root+'p4d-p5c-p5bparts/'+key+'.json');
 stages.push(...a.stages);
 const loudest=Math.max(...a.stages.map(v=>v.mix?.peak||0)),chain=record.chain;
 if(chain)chains.push(chain);
 const types=[...new Set(a.stages.flatMap(v=>v.input.cues))];
 const drag=types.filter(k=>/^(travel|skid)-/.test(k));
 if(!drag.length)movement.push(key);
 if(a.stages.some(v=>v.overflow||v.blocked?.length))layout.push([key,a.stages.map(v=>v.blocked?.length||0)]);
 audio.push([row.id,row.name,drag.join(' ')||'별도 이동음 미관측',round(loudest),chain?.count||0,round(chain?.peak||0),chain?.clips??'—',types.join(' '),row.path]);
}
const csv=(f,a)=>fs.writeFileSync(f,'\ufeff'+a.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'));
csv('QA-142-P5C-CHAIN-KO.csv',[['번호','게임','이동음 요청','두 장면 피크','합성 이벤트 수','합성 피크','클리핑 표본','전체 요청','공통검사'],...audio]);
const piano=read(root+'p4d-p5cpiano/piano.json'),reach=read(root+'p4d-p5c-p5bparts/ww-30.json').stages;
assert(piano.hidden&&piano.mix.clips===0&&piano.solo.includes('완주'));
assert.equal(ladder.length,12);assert.equal(stages.length,284);
const checks=[
'- [x] P5-1·2 기본판 390×844, 568×320, 844×390과 세 시점, 전체화면 전환 회귀검사. 44px 미만 검출 '+s.small+'종, 24px 미만 '+s.tiny+'종.',
'- [x] P5-4 미관측 69개 우선 및 나머지 188개 전수 대조. 아래 판정은 화면 연결 근거의 종류를 표시한다.',
'- [x] P5-3·5·6 탭·이동 및 음향 측정. 142종 발췌 청취, 카드 섞기 음량 조정, 연속음 합성 결과를 별도 기록했다.',
'- [x] P5-7·8·9 회귀검사 '+rules.filter(x=>x.status===0).length+'/'+rules.length+'개 통과, 추가 난이도 대전 '+ladder.length*100+'판 및 학습 흐름 재검사.',
'- [x] P5-10·11 공통 검사 '+s.passed+'/142종, 가중 평균 '+s.weighted+'점, 6영역 평균 '+s.common+'점, 90점 이상 '+s.over90+'종.',
'- [ ] P5-4 모든 상태에서 전용 3D 모델 일치 확인. 배경과 표식은 판면·SVG 등으로 구현했고 공용 모델과 인쇄면의 일치 여부에는 육안 확인이 더 필요하다.',
'- [ ] P5-3·5·6 장기 대전의 모든 자동 이동음과 BGM 중첩 청취. 아래 계측은 표본과 합성 부하에 한정한다.',
'- [ ] P5-7~9 판본별 공식 원문 대조, 인원별 AI 검증, 독립 초심자의 도움 없는 완주.',
'- [ ] P5-11 나머지 7개 항목 독립 재채점 및 전 항목 90점.'
];
const md=['# P5C 실전 구성품 검수와 142종 재평가','',...checks,'',
'## 이번 변경과 재현 화면','',
'- [리치 마작](qa-results/studio142/p4d-p5c/ww-20-compact.jpg)은 두 줄 손패와 설정을 분리했다. [마작 짝맞추기](qa-results/studio142/p4d-p5c/ww-49-compact.jpg)는 패 배치와 섞기를 오른쪽으로 옮겼다. 신규 배치에 자패·매화패를 한 쌍씩 추가했다. 저장된 배치는 그대로 읽는다.',
'- [페어 드로 포커](qa-results/studio142/p4d-p5c/second-8-compact.jpg)의 교체 더미를 한쪽 손패에서 진행 안내 옆으로 옮겼다. Second의 짧은 카드 배분에 한해 셔플 게인을 0.88에서 0.59로 낮췄다.',
'- [테이블 피아노](qa-results/studio142/p4d-p5c/piano-compact.jpg)는 건반 영역과 오선을 분리했다. [연습 재현](qa-results/studio142/p4d-p5cpiano/piano.json)에서 '+piano.guided+'. 혼자 연주에서는 일부러 틀린 건반을 누른 뒤 악보·정답 건반이 가려진 상태로 끝까지 진행했다. 정박은 별도 평가한다. 연속 20회 터치 피크 '+round(piano.mix.peak)+', 클리핑 '+piano.mix.clips+'표본.',
'- [골프](qa-results/studio142/p4d-p5c/ww-31.jpg)의 홀·깃대·클럽, 당구의 큐·포켓, 컬링의 스위핑과 스포츠 판면을 보강했다. [도미노](qa-results/studio142/p4d-p5c/ww-11.jpg) 받침과 패 뒷면, [켄켄](qa-results/studio142/p4d-p5c/second-50.jpg) 구획 테두리, 실제 자원 공급대도 변경했다.',
'','## 구성품 판정','',
'- [257개 대조표](QA-142-P5C-PARTS-KO.csv)에는 이전 판정, 현재 신호, 장면, 검사 파일과 검색식을 남겼다. 앞 69행은 P5B 미관측 대상이다.',
'- 69개 분포는 '+list(p.first)+'.',
'- 257개 분포는 '+list(p.all)+'.',
'- 모델·인쇄면 후보는 가시 영역 내 객체의 CSS 및 캔버스 렌더 신호로 분류했다. 이 수치는 새로 제작한 모델 수나 개별 외관 합격 수가 아니다. 가림, 색상, 동일 재질의 다른 물체까지 자동 판별하지 못한다.',
'- 캔버스 실행은 해당 그리기 구간의 실행 기록이다. 표시 요소는 SVG·HTML 표시, 배치 단서는 뷰포트 내 직접 확인이 어려운 렌더 연결이다. 조건부 장면은 저장 데이터 또는 테스트 서버 응답에서 조건을 바꿨다. [시험 조건](qa/p5c-seek.cjs)과 [그리기 위치](qa/p5c-paint.cjs)를 참조한다.',
'- 9줄 바둑 수거함은 양쪽이 잡은 돌의 합계다. 면적 계가에 다시 더하지 않는다. 젝스님트는 벌점 누계를 카드 두께로 요약하고 상대 패는 드러내지 않는다. Second 5~8은 보유 점수를 칩으로 나타낸다.',
'- 조건부 장면은 '+results.filter(v=>v[5]==='조건부 장면').map(v=>v[1]+' '+v[2]).join(', ')+'. 같은 구성품의 의미를 공유하는 경우도 한 행씩 남겼다. 예를 들어 스파이더의 보충덱 맨 위 패는 뒷면이기도 하다.',
'- 전용 모델로 분류하지 않은 표시 요소는 악보·연결선·수위다. 모델 후보에는 공용 칩·받침의 색상과 모양 변형도 들어 있다. 인쇄면 후보에는 질감이 입혀진 얇은 카드와 양각판도 포함한다.',
'- [모델 검사](qa-results/p5c/models.json)는 '+models.length+'종 '+models.flatMap(x=>x.models).length+'개 모델 생성과 음원 생성 검증이다.',
'','## 조작과 음향','',
'- '+stages.length+'장면 중 입력 후 잔상 정리 '+stages.filter(x=>x.input?.press&&x.input.clean).length+'건, 렌더 신호 변화 '+stages.filter(x=>x.changed).length+'건, 0보다 큰 파형 '+stages.filter(x=>x.mix?.peak>0).length+'건. 두 장면은 저장 국면이 없으면 같은 시작 상태일 수 있다.',
'- [음원 발췌 인덱스](QA-142-P5C-AUDIO-KO.csv)와 [연속음 표](QA-142-P5C-CHAIN-KO.csv). 장면 최대 피크 '+round(Math.max(...audio.map(x=>x[3])))+', 표본 클리핑 '+stages.filter(v=>v.mix?.clips).length+'건.',
'- 개별 이동·마찰음 요청이 관측되지 않은 게임은 '+(movement.join(', ')||'없음')+'. 요청 기록과 실제 들리는 음량은 따로 봐야 한다.',
'- '+chains.length+'종에서 185ms 간격으로 20회 집기·이동·접촉을 합성했다. 최대 피크 '+round(Math.max(...chains.map(v=>v.peak)))+', 클리핑 '+chains.reduce((a,v)=>a+v.clips,0)+'표본. 실제 자동 대전이나 장시간 청취와는 범위가 다르다.',
'- 저장 국면의 가림·넘침 검사 신호는 '+(layout.map(x=>x[0]).join(', ')||'없음')+'. 공통 시작 화면 점수와 별도 집계했다.',
'','돼지 꼬리의 카드 띠는 처음에 일부 카드가 가려졌다. [저장 장면](qa-results/studio142/p4d-p5c-p5bparts/ww-30.json)에서 스크롤 후 중심점 접근은 '+reach.map(v=>v.reach.hit+'/'+v.reach.total).join(', ')+'. 한 화면에 전부 들어오지는 않는다. 피아노에는 말 이동 대신 건반 입력과 음표가 있다.','',
'## 규칙과 난이도','',
'[회귀검사 로그](qa-results/p5c/rules.json)에는 실행한 스크립트와 종료 코드가 기록돼 있다. [대전 원본](qa-results/p5c/ladder-25-27-28-31.json)은 같은 난수 시드에서 좌석을 바꿔 각 조합 100판을 진행했다. 상위 난이도 기준 승·무·패다.','',
'12개 조합 모두 상위 난이도의 승수가 패수보다 많았다. 헥사페시 최상 대 어려움의 경우 54승 중 50승이 후공에서 나왔다. 각 좌석 50판이다. 54승 46패만으로 체감 차이가 확실하다고 판정하지 않았다.','','|게임|상위|하위|선공승|후공승|승·무·패|','|---|---|---|---:|---:|---|',
...ladder.map(x=>'|'+[rows[x.id+50].name,x.higher,x.lower,...x.win,[x.win[0]+x.win[1],x.draw,x.loss].join('·')].join('|')+'|'),
'','## 142종 점수','',
'[점수 CSV](QA-142-P5C-SCORE-KO.csv). 기존 가중치 12·12·13·13·10·7·9·10·7·7%와 완성도 상한 89를 유지했다. 완성도·조작감·편의성 3개는 재계측했고 나머지 7개는 기존 평가를 유지했다. 90점은 사용자 지정 목표다. 실제 스팀 흥행과 직접 비교한 통계는 없다.','',
'|번호|게임|'+header.join('|')+'|이전|현재|90까지|미통과|','|---|---|'+('---:|'.repeat(13))+'---|',
...rows.map(x=>'|'+[x.id,'['+x.name+']('+x.path+')',...x.scores,x.prior,x.total,Math.max(0,90-x.total).toFixed(1),x.issues.join(', ')||'—'].join('|')+'|')];
save('QA-142-P5C-RESULT-KO.md',md);
console.log({s,movement,layout,tests:rules.map(x=>x.status),ladder:ladder.length,chains:chains.length});
