const fs=require('fs'),assert=require('node:assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),dir='qa-results/studio142/';
const all=read('qa-results/p4c/summary.json').rows.filter(x=>x.candidates);
assert.equal(all.length,31);
const report=[];
const what={
 2:'소유 도장',3:'점수 기록 명령',8:'도착 칸',9:'도착 칸 또는 출발 흔적',11:'한 장 뽑기',12:'점프 도착 칸',
 14:'이동 후 지점과 수량',16:'체스 이동 칸',17:'쇼기 이동 칸',19:'화투 패 받침',22:'패스',26:'자동 진행 토글',50:'빈 교차점',
 52:'빈칸과 벽 경계',53:'빈칸과 벽 경계',69:'제거한 자리',72:'첫 칸 선택',73:'첫 칸 선택',74:'빈칸',75:'빈칸',76:'빈칸',77:'색 선택 전 칸',
 78:'소형 판의 빈칸과 종료 표시',79:'빈칸',80:'문자 선택 전 칸',82:'출발 흔적',83:'합법 도착 칸과 선택 표시',95:'기억 퀴즈 입력 대기 소켓',
 107:'줄 인수 등 행동 명령',118:'타일 받기 명령',123:'선택 취소'
};
for(const row of all){
 const files=['p4d-turns','p4d-detail','p4d-special'].map(s=>dir+s+'/'+row.key+'.json').filter(f=>fs.existsSync(f));
 const runs=files.map(read);
 assert(runs.every(x=>!x.error&&!x.errors.length));
 for(const selector of row.candidates.split(' ')){
   const found=runs.flatMap(x=>x.snapshots.flatMap(frame=>frame[selector]||[]));
   const labels=runs.map(x=>x.roles[selector]?.label).filter(Boolean);
   const model=[...new Set(found.flatMap(v=>v.self.concat(v.sub)))];
   const added=[2,19,95].includes(row.id);
   if(added)assert(model.length,selector);
   const category=selector.includes('move-chip')?'이동 명령':what[row.id];
   const status=!found.length?'동일 상태 미재현':added?'신규 모델 표시':model.length?'하위 모델 또는 혼합 상태':'조작·판 상태';
   report.push([row.id,row.name,selector,category,status,labels.join(' / '),model.join(' '),files.join(' ')])
 }
}
const summary={};
for(const row of report)summary[row[4]]=(summary[row[4]]||0)+1;
console.log(report.length,summary,report.filter(x=>x[4].includes('미재현')).map(x=>x.slice(1,3)));
const list=[['번호','게임','선택자','용도 판단','결과','관찰한 문구','렌더 신호','근거 경로'],...report];
fs.writeFileSync('QA-31-P4D-KO.csv','\ufeff'+list.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'))
