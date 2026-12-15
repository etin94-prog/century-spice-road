const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.argv[2]||'../reports');
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8'));
const matrix=read('cept-lab-matrix'),out=[];
for(const ed of Object.keys(matrix)){
 const rows=read('cept-lab-recheck/'+ed);
 if(rows.length!==matrix[ed].all.resolved+matrix[ed].all.blocked)throw Error(ed);
 for(const r of rows){
  const q=new URLSearchParams({lab:1,edition:ed});
  for(const [k,v] of Object.entries(r.config))if(v!=null)q.set(k,v);
  const [a,l,d,h,m]=r.cardNames;
  out.push([ed,r.status,[m,a+(l?' + '+l:''),'↔',d+(h?' + '+h:'')].filter(Boolean).join(' '),r.reason||String(r.trace),r.initialReason||'',String(q)]);
 }
}
const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>카드 연출 검사 기록</title>
<style>body{background:#111a28;color:#eff6ff;font:16px/1.6 system-ui;max-width:1100px;margin:auto;padding:20px}a{color:#ffda92}select,input{background:#20314b;color:white;font:inherit;padding:9px;border:1px solid #678;border-radius:7px;max-width:95%}article{padding:12px 0;border-bottom:1px solid #456}small{color:#bad1ec}header{position:sticky;top:0;background:#111a28;padding:8px 0}</style>
<h1>카드 연출 검사 기록</h1><p>카드를 누르면 로컬 실험실에 해당 조건을 불러옵니다. 재생 버튼을 누르세요. 전투는 최종 HP·타격 수·카드 영역, 지도는 효과 요소 생성을 검사했습니다. 조건을 바꾼 사례는 최초 제한 사유를 덧붙였습니다.</p>
<header><select id="edition"><option value="">모든 판본</option></select> <select id="status"><option value="">전체 결과</option><option value="blocked">조건 미충족</option><option value="frame">전투</option><option value="map">지도</option><option value="retry">재검 통과</option></select> <input type="search" placeholder="카드 이름 · 효과 · 제한 사유"><b></b></header><main></main>
<script>
const rows=${JSON.stringify(out).replaceAll('<','\\u003c')},get=s=>document.querySelector(s);
for(const e of new Set(rows.map(r=>r[0])))get('#edition').add(new Option(e.toUpperCase(),e));
function draw(){
 const ed=get('#edition').value,k=get('#status').value,q=get('input').value.toLowerCase();
 const result=rows.filter(([e,s,n,t,i])=>(!ed||e===ed)&&(!k||(k==='retry'?i&&(s==='frame'||s==='map'):k===s))&&(n+t+i).toLowerCase().includes(q));
 get('b').textContent=' '+result.length+'건';
 const m=get('main');m.replaceChildren();
 for(const [e,s,n,t,i,url] of result){
 const a=document.createElement('article'),l=document.createElement('a'),p=document.createElement('small');
 l.href='http://127.0.0.1:8099/cept.html?'+url;l.target='_blank';l.rel='noopener';l.textContent=e.toUpperCase()+' · '+n;
 p.textContent=({blocked:'조건 미충족',frame:'전투',map:'지도'}[s]||s)+' · '+t+(i&&s!=='blocked'?' / 조건 변경 전 · '+i:'');
 a.append(l,document.createElement('br'),p);m.append(a);
 }
}
document.oninput=draw;draw()</script></html>`;
fs.writeFileSync(path.join(dir,'cept-lab-review.html'),html);
console.log(out.length,'cases',out.filter(r=>r[1]==='blocked').length,'blocked',out.filter(r=>r[1]==='error').length,'errors');
