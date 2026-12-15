const fs=require('fs'),assert=require('node:assert/strict');
const base='qa-results/studio142/',read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const previous=read(base+'p4b-summary.json').rows;
const pathFor=(tag,key)=>base+'p4c-'+tag+'/'+key+'.json';
const load=(tag,key)=>fs.existsSync(pathFor(tag,key))?read(pathFor(tag,key)):null;
const rows=previous.map(row=>{
 const {key,name,id,tiny,small}=row,first=load('turns',key),extra=load('confirm',key),map=load('map',key);
 const current=extra||first;
 const issues=[];
 if(!first||first.errors.length||first.error)issues.push('기본 검사 오류');
 if(extra&&(extra.errors.length||extra.error))issues.push('추가 검사 오류');
 const v=map?.views.filter(x=>x.n)||[];
 const timed=key==='ww-47';
 const invalid=v.filter(x=>x.small||x.overlap||x.blocked||!x.ok||x.clipped);
 if(small&&!timed&&(!map||!v.length||invalid.length||map.after-map.before!==1||map.error||map.errors.length))issues.push('확대 검사 필요');
 const later=new Set(),without=new Set();
 for(const s of current.snapshots.slice(1))for(const [k,el] of Object.entries(s)){
   if(!Object.hasOwn(current.snapshots[0],k)){
     later.add(k);
     if(el.some(a=>!a.self.length&&!a.sub.length))without.add(k)
   }
 }
 return {id,key,name,taps:first.taps.length,changed:first.changes,repeat:!!extra,observed:later.size,
   candidates:[...without].join(' '),tiny,small,views:v.length,plans:v.filter(v=>v.mapped).length,
   touch:timed?'시간제 제외':!small?'기존 44px 이상':issues.length?'재검토':'확정 1회',
   issues:issues.join(' '),path:pathFor(extra?'confirm':'turns',key)}
});
assert.equal(rows.length,142);
const count=f=>rows.filter(f).length;
const sum={tested:rows.length,taps:rows.reduce((s,x)=>s+x.taps,0),changed:count(x=>x.changed),repeat:count(x=>x.repeat),fail:rows.filter(x=>x.issues).map(x=>x.key),touch:count(x=>x.touch==='확정 1회'),views:rows.reduce((s,x)=>s+x.views,0),plans:rows.reduce((s,x)=>s+x.plans,0),pending:count(x=>x.candidates)};
console.log(sum);
if(process.argv.includes('--publish')){
 const csv=[['번호','키','게임','입력 시도','문자·클래스 변화 횟수','추가 대조','입력 후 새 식별자 수','렌더 신호 없는 신규 식별자 후보(상태 포함)','기존 24px 미만','기존 44px 미만','작은 조작 화면','위치 기반 확대 화면','확정 검사','오류','최종 대조 경로'],...rows.map(x=>Object.values(x))];
 fs.writeFileSync('QA-142-P4C-KO.csv','\ufeff'+csv.map(line=>line.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'));
 fs.writeFileSync('qa-results/p4c/summary.json',JSON.stringify({sum,rows},null,1))
}
