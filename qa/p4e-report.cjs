const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const get=(tag,k)=>{
 const file='qa-results/studio142/p4d-'+tag+'/'+k+'.json';
 if(!fs.existsSync(file))return null;
 const x=read(file);assert(!x.error&&!x.errors.length,file);return x
};
const {rows}=read('qa-results/p4e/score.json');
const count={zoom:0,screens:0,confirmed:0,lessons:0,replays:0,rechecked:0};
const list=[['번호','게임','공통 재검사','판 확대·취소 통과 화면 수','확정 1회','시범·혼자 풀기','보관·복귀·삭제','비고']];
for(const r of rows){
 const k=r.key,zoom=get('zoom',k),lesson=get('lesson',k),library=get('library',k),reg=get('regression',k);
 let n='',checked='',note='';
 if(k==='ww-47'){
   const lanes=get('lanes',k).lanes;
   assert(lanes.length===6&&lanes.every(l=>l.record.length===6&&l.record.every(([w,h,y,hit,match,overlap])=>w>=44&&h>=44&&hit&&match&&!overlap)));
   note='낙하 키 6개 직접 확대 후 화면 6종에서 크기·중심과 열 대응·보조 버튼 겹침 확인';
 }else if(zoom){
   if(zoom.fit.length){
     assert(zoom.fit.every(v=>v.size>=44&&v.clean&&v.shown&&v.guard==='fine-shield'),k);
     n=zoom.fit.length;count.zoom++;count.screens+=n;
     if(zoom.fit.some(v=>v.confirm===true)){checked='통과';count.confirmed++}
     assert(!zoom.fit.some(v=>v.confirm===false));
     note='명시적 확대 모드, 원본 크기는 별도';
   }else note='이전 작은 대상 미재현';
 }
 if(lesson){assert(lesson.demo.active&&lesson.demo.blind&&lesson.demo.dist<12);count.lessons++}
 if(library){assert(library.once===1&&library.step==='1'&&library.restore&&library.deleted);count.replays++}
 if(reg){assert(!r.issues.length);count.rechecked++}
 list.push([r.id,r.name,reg?'통과':'',n,checked,lesson?'통과':'',library?'통과':'',note])
}
fs.writeFileSync('QA-142-P4E-KO.csv','\ufeff'+list.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'));
console.log(count);
