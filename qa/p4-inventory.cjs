const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),window={};
require('vm').runInNewContext(read('dist/table-parts.js'),{window});
const dir='qa-results/p4';fs.mkdirSync(dir,{recursive:true});
const files=fs.readdirSync('dist/art',{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>/\.(svg|webp|png|jpg)$/i.test(f));
// Candidate filenames only. A shared image can be used by several games.
const tags=[
 ['34','jade-paddle red-paddle'],['44','gallery-target'],['52 53','vwall-'],['54-65 140-142','bid-card- card-back- card-frame-'],['72 73','domino-half-'],['1','amber emerald sapphire turquoise'],['3 13 14 36','ivory-die'],['4','gold-disc red-disc'],['5 12 45','-glass'],['6 10 15 50','-stone'],['8 14','-checker'],['9','hare hound'],['16','ivory- ebony-'],['17 18','shogi-'],['20 47','tile-faces'],['21','season-'],['19-28 48 49','back jack queen king'],['29','golf- putting- grass sport-course'],['30 33','felt'],['31','pin bowling-'],['32','dart sisal'],['34','tennis- paddle sport-court'],['35','football -player sport-pitch'],['36','-curling ice'],['37','-boxer boxing-'],['38','ballpark bat baseball'],['39','hockey- -mallet'],['40','tire -car sport-race'],['41','trout pond float water'],['42 43','-tank terrain rocks'],['44','gallery'],['46','waterway-'],['1-51','maple walnut paper pencil pines'],
 ['52 53','wall-'],['54-65','bid-card card-back card-frame chip- fold-'],['70 71','pin-'],['72 73','domino-half'],['86 96-102','tile-'],
 ['105 118 136-139','die-ivory-'],['128-131','rail-'],['104 107 109 111-113 115-117 119 122 123 140-142','card-linen bid-card'],['103-142','slot-well-'],
 ['3 13 14','die-'],['22-28 48 49','ace- court- card-back casino-back pip-'],['34 35 38','toy-']
].map(([list,match])=>[list.split(' ').flatMap(x=>{const [a,b]=x.split('-').map(Number);return Array.from({length:(b||a)-a+1},(_,i)=>a+i)}),match.split(' ')]);
function common(f,id){
 if(!f.includes('/shared/')&&!f.startsWith('worldwide/table/'))return false;
 const name=f.split('/').at(-1).split('.')[0];
 if(f.includes('/salon/')&&id<103||f.includes('/second/')&&(id<52||id>102)||f.includes('worldwide/')&&id>51&&id!==50)return false;
 return tags.some(([ids,keys])=>ids.includes(id)&&keys.some(k=>k.startsWith('-')?name.endsWith(k):k.endsWith('-')?name.startsWith(k):name===k))
}
const rows=read('qa-results/repair142/targets.tsv').trim().split(/\r?\n/).slice(0,142).map((line,i)=>{
 const [group,slot,key,name,url]=line.split('\t'),id=i+1,kit=window.tableParts[i];
 const owner=key==='vegas'?'vegas':group==='world'?({7:'07-hex',11:'11-dominoes',13:'13-ludo',14:'14-backgammon',15:'15-reversi',33:'35-carrom',34:'36-tennis',38:'40-baseball',46:'48-sliding'})[id]:group==='second'?'g'+Number(slot):slot;
 const path='components/'+(group==='world'?'worldwide':group)+'/'+owner+'/';
 const edition=key==='vegas'?'salon-vegas':key==='piano'?'ww-51':key;
 const assets=files.filter(f=>f==='editions/'+edition+'.svg'||common(f,id)||f.startsWith(path)||f.startsWith('editions/'+edition+'-')||id===103&&f.startsWith('tactile-tile-')||id===106&&f.startsWith('clover-')||['piece','board'].some(k=>f==='table-mill/'+k+'-'+id+'.webp'));
 const test=['p4','p3'].map(t=>'qa-results/studio142/'+t+'/'+key+'.json').find(f=>fs.existsSync(f));
 const run=test&&JSON.parse(read(test)),seen={...run?.live?.drawn,...run?.after?.drawn};
 const observed=Object.entries({...run?.live?.seen,...run?.after?.seen}).map(([selector,[count,,width,height]])=>{
   const matches=Object.keys(seen).filter(k=>selector===k.split(' ')[1]||selector.startsWith(k.split(' ')[1]+'.'));
   return {selector,count,width,height,evidence:matches.join(' ')||'직접 연결 미확정'}
 });
 if(new Set(kit.parts.map(p=>p.kind)).size!==kit.parts.length)throw Error('duplicate '+key);
 if(!kit.parts.every(p=>p.kind&&p.label))throw Error(key);
 return {id,key,name,url,...kit,assets,test,seen,observed,models:run?.models||[]}
});
if(rows.length!==142||window.tableParts.length!==142)throw Error('count');
fs.writeFileSync(dir+'/inventory.json',JSON.stringify({rows,otherArt:files.filter(f=>!rows.some(row=>row.assets.includes(f))&&/^(components|worldwide\/table)\//.test(f))},null,2));
const csv=[['게임','이름','플레이','판','모델','구성품 후보','모형 렌더 검사','게임별 파일 후보','플레이 표본 전체에서 관찰한 요소','증거','모든 상태의 대응']];
for(const x of rows)for(const p of x.parts)csv.push([x.key,x.name,x.url,x.board,p.kind,p.label,x.models.find(m=>m.kind===p.kind)?.ok?'통과':'미확인',x.assets.join(' '),Object.keys(x.seen).join(' '),x.test,'검토 필요']);
fs.writeFileSync('QA-142-P4-INVENTORY-KO.csv','\ufeff'+csv.map(l=>l.map(v=>JSON.stringify(v||'')).join(',')).join('\r\n'));
console.log(rows.length,csv.length-1,rows.reduce((s,x)=>s+x.assets.length,0));

const ledger=files.filter(f=>/^(components|worldwide\/table|editions|table-mill)\//.test(f)||rows.some(x=>x.assets.includes(f))).map(f=>{
 const path='dist/art/'+f,owners=rows.filter(x=>x.assets.includes(f)).map(x=>x.key);
 const bytes=fs.readFileSync(path);
 if(!bytes.length)throw Error(path);
 return [path,owners.join(' ')||'소속 미확정',bytes.length,require('crypto').createHash('sha256').update(bytes).digest('hex')];
});
fs.writeFileSync(dir+'/assets.csv','\ufeff경로,후보게임,바이트,SHA256\r\n'+ledger.map(l=>l.join(',')).join('\r\n'));
console.log('files',ledger.length,'unassigned',ledger.filter(x=>x[1]==='소속 미확정').length);

const visible=rows.flatMap(x=>x.observed.map(z=>[x.key,x.name,z.selector,z.count,z.width,z.height,z.evidence,x.test]));
fs.writeFileSync(dir+'/observed.csv','\ufeff게임,이름,관찰클래스,표본수,너비,높이,같은클래스의렌더흔적,근거\r\n'+visible.map(l=>l.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'));
console.log('classes',visible.length,'no direct evidence',visible.filter(x=>x[6].includes('미확정')).length);
