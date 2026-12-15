const fs=require('fs'),assert=require('assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),base='qa-results/p5b/',d='qa-results/studio142/';
const {stats,rows}=read(base+'score.json'),parts=read(base+'parts.json');
const keys=fs.readFileSync('qa-results/p5/targets','utf8').trim().split('|');
const probes=keys.map(k=>read(d+'p4d-reach/'+k+'.json'));
const tests=probes.flatMap(x=>x.test);
const passes=x=>x.min>=43.9&&!x.off.length&&!x.small.length&&x.visible>0&&x.overflow<=1;
const goodTap=x=>x.tap?.down===1&&(x.tap.click===1||x.key==='ww-48'&&x.tap.name.includes('movable-tile')&&x.tap.changed);
const samples=rows.flatMap(v=>read(d+'p4d-p5bparts/'+v.key+'.json').stages);
const sum={views:tests.length,size:tests.filter(x=>!x.small.length).length,min:Math.min(...tests.map(x=>x.min)),pass:tests.filter(passes).length,taps:probes.filter(goodTap).length,input:samples.filter(x=>x.input?.press&&x.input.clean&&!x.input.leak).length,mixes:samples.filter(x=>x.mix?.peak>0).length,changed:samples.filter(x=>x.changed).length};
console.log(sum,probes.filter(x=>x.test.some(y=>!passes(y))||!goodTap(x)).map(x=>x.key));
assert.equal(rows.length,142);assert.equal(parts.results.length,349);assert.equal(probes.length,51);assert.equal(tests.length,153);assert.equal(samples.length,284);
const table=['# P5B 실전 검수와 재평가','',
 '## 결과','',
 '- 공통 검사 '+stats.passed+'/142종. 기본 시점, 시점 전환, 전체화면 복귀, 입출력, 동작, 학습 흐름 및 모형 보기를 포함한다.',
 '- 51종 기본판에서 크기 '+sum.size+'/153화면, 표본 중심점 및 넘침 포함 '+sum.pass+'/153화면, 가로 모의 터치 '+sum.taps+'/51종. 최소 '+sum.min.toFixed(2)+' CSS px. 원판 맞춤 옵션은 제외했다.',
 '- 슬라이딩 퍼즐은 그리드가 포인터를 잡아 이동을 처리하므로 타일의 pointerdown과 이동 후 접근성 이름 변경을 확인했다. 다른 50종은 한 번의 탭에 한 번의 클릭이 발생하는지 확인했다.',
 '- 284장면 중 입력과 잔상 정리 '+sum.input+'건, 파형 기록 '+sum.mixes+'건, 표시 신호 변화 '+sum.changed+'건. 두 장면은 저장 경기를 우선 사용하며 일부 게임은 같은 시작점을 사용한다.',
 '- 가중 평균 '+stats.weighted+'점, 6영역 '+stats.common+'점, 90점 이상 '+stats.over90+'종. 10개 항목 중 완성도·조작감·편의성만 자동 계측으로 갱신했다. 가중치는 12·12·13·13·10·7·9·10·7·7%다. 기존 완성도 상한 89를 유지했다.',
 '- 349개 항목은 [판정표](QA-142-P5B-PARTS-KO.csv) 참조. '+Object.entries(parts.totals).map(([k,v])=>k+' '+v+'개').join(', ')+'.',
 '- 동일 이름은 실제 화면의 렌더 신호다. 공용·변형은 색상과 면이 다른 경우까지 포함한 후보이며 확정 수에 넣지 않는다. 조건 설정은 시험용 상태를 주입한 장면이다. DOM 단서는 요소만 식별한 경우다. 관측 안 됨은 누락 확정 수가 아니다.',
 '- 화면별 원본은 qa-results/studio142 아래 p4d-p5b, p4d-reach, p4d-p5bparts, p4d-p5bseek 폴더에서 각 키의 JSON으로 확인할 수 있다.',
 '','## 게임별 기록','',
 '잉카의 황금과 조수 정원은 첫 장면 파형이 누락되어 qa-results/studio142/p4d-repeat-p5bparts에서 별도 재검사하고 각 장면의 출력음을 확인했다. 재검사 기록은 기본 검사 수치에 합산하지 않았다.',
 '',
 '기본판은 보조 확대 없이 표본이 통과한 화면 수다. 대시는 이전에 크기 문제가 없었던 게임으로 공통 검사만 진행했다. 구성품 열은 349개 중 해당 게임에 속한 수다. 비고에 개별 확인이 필요한 항목을 남겼다.',
 '','|번호|게임|공통|기본판|구성품|완성도|규칙|시각화|조작감|편의성|소리|학습|전략|난이도|반복|기존|가중|90점 차이|비고|','|'+Array(19).fill('---').join('|')+'|'];
for(const v of rows){
 const i=probes.find(x=>x.key===v.key),a=parts.results.filter(x=>x[0]===v.id);
 const rest=a.filter(t=>t[4]!=='동일 이름 렌더');
 const note=[i&&!goodTap(i)?'터치 재확인':'',...rest.map(t=>t[2]+'('+t[4]+')')].filter(Boolean).join(', ');
 table.push('|'+[v.id,'['+v.name+']('+v.path+')',v.issues.join(', ')||'통과',i?i.test.filter(passes).length+'/3':'—',a.length,...v.scores,v.prior,v.total,Math.max(0,90-v.total).toFixed(1),note||'예외 국면 추가 표본 필요'].join('|')+'|');
}
table.push('','## AI 대전','', '동일 난수 시드를 두 좌석에 번갈아 적용했다. 결과는 상위 난이도 기준 승·무·패, 각 100판이다. 첫 수 유불리는 별도로 남아 있다.','',
 '|게임|보통 대 쉬움|어려움 대 보통|최상 대 어려움|','|---|---|---|---|');
const initial=read(base+'ladder-19-20-21-22-23-24.json'),updated=read(base+'ladder-24.json');
for(const id of [19,20,21,22,23,24]){
 const a=(id===24?updated:initial).filter(x=>x.id===id);assert.equal(a.length,3);
 table.push('|'+[rows[id+50].name,...a.map(x=>[x.win[0]+x.win[1],x.draw,x.loss].join('·'))].join('|')+'|')
}
table.push('','콜의 변경 전 상위 난이도 승수는 50·74·74승이다. 재검사에는 300판을 추가했다. 6종의 결과는 다른 게임의 난이도를 보장하지 않는다.','');
fs.writeFileSync('QA-142-P5B-RESULT-KO.md',table.join('\n'));
