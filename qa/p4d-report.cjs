const fs=require('fs'),assert=require('node:assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const dir='qa-results/p4d/',load=(name)=>{
 const path='qa-results/studio142/p4d-'+name+'/';
 return fs.readdirSync(path).filter(f=>f.endsWith('.json')).map(f=>read(path+f))
};
const rows=read('qa-results/p4c/summary.json').rows;
const report=rows.map(({id,key,name})=>({id,key,name,scope:[],failures:[]}));
function check(tag,n,valid){
 const a=load(tag);assert.equal(a.length,n,tag);
 for(const x of a){
   const target=report.find(r=>r.key===x.key);assert(target,x.key);
   target.scope.push(tag);
   if(x.error||x.errors.length||!valid(x))target.failures.push(tag)
 }
}
check('turns',31,x=>x.snapshots.length>=2);
check('detail',7,x=>x.snapshots.length>=2);
check('special',3,x=>x.snapshots.length>0);
check('browser',20,x=>x.viewSame&&x.saveSame&&x.one==='1'&&x.auto==='1'&&x.last.split(' / ')[0]===x.last.split(' / ')[1].split('수')[0]);
check('feedback',6,x=>x.physical?.clean&&x.physical.sounds.some(([n])=>n.startsWith('contact-'))&&x.tutorial?.revealed&&x.tutorial?.retry.includes('1 /'));
check('touch',19,x=>x.confirm&&x.open&&x.cancel&&x.panel?.inside&&x.panel.gap&&x.panel.min>=44);
const labels={turns:'진행 중 구성품',detail:'추가 수순',special:'특수 상태',browser:'수순 복기',feedback:'접촉·오답·복습',touch:'확대 취소·확정'};
const data=[['번호','게임','브라우저 표본 검사','결과'],...report.map(r=>[r.id,r.name,r.scope.map(k=>labels[k]).join(' / '),r.failures.length?r.failures.join(' '):r.scope.length?'표본 통과':'추가 검사 미대상'])];
fs.writeFileSync('QA-142-P4D-KO.csv','\ufeff'+data.map(line=>line.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'));
console.log(report.filter(x=>x.scope.length).length,report.filter(x=>x.failures.length));
assert(!report.some(r=>r.failures.length));
const ladder=read(dir+'ladder.json');
console.log(ladder.map(r=>[r.id,r.higher,r.lower,r.win[0]+r.win[1],r.draw,r.loss]));
assert.equal(ladder.length,10);
assert(ladder.every(x=>x.win[0]+x.win[1]+x.draw+x.loss===100));
fs.writeFileSync(dir+'report.json',JSON.stringify({report,ladder},null,1))
