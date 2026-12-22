const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const games=read('qa-results/p4/inventory.json').rows,base=read('qa-results/p5c/parts.json').results;
const old=read('qa-results/p5b/parts.json').results;
const env={window:{}};
require('node:vm').runInNewContext(fs.readFileSync('dist/table-parts.js','utf8'),env);
const result=[],totals={};
for(const {id,key,name} of games){
 const dir='qa-results/studio142/',p=dir+'p4d-p5c-p5bparts/'+key+'.json';
 const stages=read(p).stages;
 for(const {kind,label} of env.window.tableParts[id-1].parts){
  const match=v=>v[0]===id&&v[2]===label&&v[3]===kind;
  const row=base.find(match)||old.find(match);
  const signals=stages.flatMap(a=>[...a.detail||[],...a.scroll||[]]);
  const exact=signals.find(v=>['canvas/'+kind,'pieces/'+kind,'prints/'+kind].includes(v.split(' ')[0]));
  const shogi=id===17?'KKRBG SNLP'.replace(' ',''):'KRB GSP'.replace(' ','');
  const hint=id===1?'pieces/seed '+kind:(id===17||id===18)&&kind.startsWith('shogi~')?'koma-'+shogi[+kind.at(-1)]:id===51?'pieces/keycap':id===54||id===58?'paper~ playing':id===110?'cast-cube':id===105?'die-|pips|dice':id===94?'triangle':id===33?'striker':'^$';
  const other=[...signals,...stages.flatMap(v=>Object.keys(v.mesh))].find(z=>new RegExp(hint).test(z));
  const grade=exact?'동명 형상 관측':row?.[row.length===10&&base.includes(row)?5:4]||(other?'공용 형상 단서':'연결 미확인');
  const prior=row?(base.includes(row)?row[6]:row[5]):'';
  const path=exact?p:row?(base.includes(row)?row[8]:row[7]):p;
  result.push([id,key,name,label,kind,grade,exact||prior||other,path]);
  totals[grade]=(totals[grade]||0)+1
 }
}
assert.equal(result.length,459);
fs.mkdirSync('qa-results/p6',{recursive:true});
fs.writeFileSync('qa-results/p6/map.json',JSON.stringify({totals,result},null,1));
fs.writeFileSync('QA-142-P6-MAP-KO.csv','\ufeff'+[['번호','키','게임','구성품','형상','P5C 이전 및 초기 화면 근거','신호','출처'],...result].map(a=>a.map(t=>'"'+String(t).replaceAll('"','""')+'"').join(',')).join('\r\n'));
console.log(totals)
