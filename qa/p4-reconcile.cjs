const fs=require('fs'),assert=require('assert/strict'),read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const out='qa-results/p4b';fs.mkdirSync(out,{recursive:true});
const games=read('qa-results/p4/inventory.json').rows, rows=[],keyset=new Set();
function role(id,s,item){
 if(id===46&&s.endsWith('.open'))return '빈 격자';
 if(id===68&&item?.children.length===1&&item.children[0]==='small.undefined')return '양쪽 더미 조작 버튼';
 if(id===6&&s==='button.piece.cell.legal'||/\.void$|\.box$|\.cell\.empty$|\.empty-slot$|\.animal-tile\.open$|\.foundation\.|\.point$/.test(s)&&!item?.children.length)return '격자·착점';
 if(/opt-key|primary|war-auto|mah-key|sixball-tool|\.drop$/.test(s)||id===46&&s==='button.piece')return '설정·행동 버튼';
 if(id===45&&s==='span.piece'||id===123||id>=128&&id<=131&&s.startsWith('span.piece.t')&&!s.endsWith('t4')||id>=136&&s.startsWith('span.')&&item&&!item.part&&!item.children.length)return '점수·상태 표시';
 if(s.includes('.move.')&&![114,117,140,141,142].includes(id)&&!item?.part&&!item?.children.length)return '행동 버튼';
 if(/\.void|\.garden-hole|\.empty-slot|\.peg-hole|\.sol-slot|\.foundation|\.die-empty|\.die.idle|\.guide\.|\.box$|\.bar-slot|\.bear-off|\.domino-end|\.pit\.|\.point$|\.score-cell|\.open$|\.empty$/.test(s))return '판·받침';
 if(s.startsWith('canvas'))return '캔버스';

 if(id===45&&s.endsWith('.cell')||id===50&&s==='button.piece.t0')return '격자·착점';
 if(id<=102&&s.startsWith('button.cell')&&!/side[01]|sculpt-cell|rod|flooded|frontier/.test(s))return '격자·착점';
 if(item?.part==='well'||s.includes('card-rack'))return '판·받침';
 return '실물 후보'
}
const hits=e=>[...e.self,...e.sub.map(k=>'하위/'+k)];
for(const g of games){
 const path=t=>'qa-results/studio142/'+t+'/'+g.key+'.json';
 const load=t=>fs.existsSync(path(t))?read(path(t)):{};
 const baseline=load('p4-links'),now=load('p4b'),more=load('p4b-extra');
 for(const z of g.observed.filter(z=>z.evidence.includes('미확정'))){
   const s=z.selector,prior=baseline.links?.[s]||[],samples=[now.links,now.postLinks,more.links,...(more.frames||[])].flatMap(x=>x?.[s]||[]);
   const matched=samples.filter(v=>hits(v).length);
   const types=[...new Set((samples.length?samples:[prior[0]]).map(v=>role(g.id,s,v)))];
   const controls=types.every(v=>/버튼|표시|격자/.test(v));
   const pending=samples.filter(v=>!hits(v).length&&!/버튼|표시|격자/.test(role(g.id,s,v)));
   const state=!now.key?'검사 대기':s==='canvas.arena'&&pending.length&&matched.length?'동작 중 렌더':!samples.length?'동일 상태 미재현':pending.length?(matched.length?'부분 연결':'연결 미확인'):matched.length?'렌더 확인':controls?'조작·격자·상태':'연결 미확인';
   const detail=arr=>[...new Set(arr.flatMap(hits))].join(' ');
   const k=g.key+' '+s;assert(!keyset.has(k));keyset.add(k);
   rows.push({id:g.id,key:g.key,name:g.name,selector:s,role:types.join('/'),state,early:detail(prior),current:detail(samples),observations:samples.length,matched:matched.length,unresolved:[...new Set(pending.map(x=>x.part||x.children.join('+')||'직접 요소'))].join(' '),file:path('p4b'),extra:more.key?path('p4b-extra'):''})
 }
}
assert.equal(rows.length,336);
const counts={};for(const x of rows)counts[x.state]=(counts[x.state]||0)+1;
fs.writeFileSync(out+'/reconcile.json',JSON.stringify({counts,rows},null,2));
const csv=[['순서','키','게임','이전 관찰 식별자','용도 후보','판정','초기 대조 흔적','새 렌더 흔적','표본 유형 수','렌더 유형 수','남은 확인','실행 근거','추가 근거'],...rows.map(r=>Object.values(r))];
fs.writeFileSync('QA-336-LINKS-KO.csv','\ufeff'+csv.map(l=>l.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'));
console.log(counts);
console.log(rows.filter(x=>/미재현|미확인|부분/.test(x.state)).map(x=>x.id+':'+x.selector+' '+x.unresolved).join('\n'));
