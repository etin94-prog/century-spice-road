const fs=require('fs'),dir=process.argv[2]||'../reports';
const read=n=>JSON.parse(fs.readFileSync(dir+'/cept-'+n+'.json','utf8'));
const cards=read('p21a'),trials=read(fs.existsSync(dir+'/cept-p27-probes.json')?'p27-probes':'p21'),effects=read('p21c'),motion=read('p23-after');
const keyed=new Map(motion.rows.map(x=>[x.ed+'/'+x.id,x]));
const spell=new Map(effects.map(x=>[x.ed+'/'+x.id,x]));
const twins=new Map();
for(const g of motion.similar)for(const k of g.keys)twins.set(g.ed+'/'+k,g.keys);
const index=cards.map(c=>{
 const m=keyed.get(c.uid),s=spell.get(c.uid),t=twins.get(c.ed+'/'+(c.key??null));
 const row=trials[c.ed].find(r=>r.id===c.id);
 const probes=row.checks.filter(t=>!t.label.includes('연출 ID'));
 const cfg=(probes[0]||row.checks[0])?.cases[0].config??{[c.kind==='creature'?'attacker':'left']:c.id};
 const q=new URLSearchParams({edition:c.ed,lab:'1'});
 for(const [k,v] of Object.entries(cfg))if(v!=null)q.set(k,v);
 return {ed:c.ed,name:c.name,key:c.key,uid:c.uid,kind:c.kind,desc:c.ability,
 level:probes.length?'효과 대조':s?s.checks.length?'주문 수치 표본':'주문 상태 기록':'전투 회귀',
 motion:[m.motion||m.pattern,m.fx,m.sound].filter(Boolean).join(' · '),twins:t?.filter(k=>k&&k!==c.key),
 details:{probes:probes.map(t=>[t.label,...t.cases.map(x=>({expected:x.expected,actual:x.actual,status:x.status}))]),...(s?{checks:s.checks,actions:s.actions,diffs:s.diffs}:{})},link:'http://127.0.0.1:8099/cept.html?'+q};
});
const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>카드 품질 검사 센터</title>
<style>body{font:16px/1.6 system-ui;margin:auto;max-width:1020px;background:#101927;color:#e3ebf7;padding:14px}header{position:sticky;top:0;background:#101927;padding:8px 0}a,h1{color:#ffdb95}button,select,input{min-height:44px;border:1px solid #46576d;color:#eef4fa;border-radius:8px;padding:6px;background:#1b2b40;font:inherit;max-width:95%}article{border-top:1px solid #374861;padding:12px 0}small{color:#9ee4d5}pre{white-space:pre-wrap;overflow-wrap:anywhere}summary{cursor:pointer}</style>
<h1>카드 품질 검사 센터</h1>
<p>효과 대조는 발동 조건과 대조 조건을 따로 검사합니다. 전투 회귀는 기존 전투 수치와 결과를 비교합니다. 주문 상태 기록은 시전 전후 관측값이며 전체 능력의 정답 판정은 별도입니다. 카드 이름을 누르면 8099 로컬 실험실로 이동합니다.</p>
<a href="cept-p22c.json">AI 대전</a> · <a href="cept-p22b.json">효과 충돌</a> · <a href="cept-p23/after/ps2-4.png">PS2 타격</a> · <a href="cept-p23/after/begins-4.png">비긴즈 타격</a>
<header><select id="ed"><option value="">모든 판본</option></select> <select id="lv"><option value="">모든 검사</option></select> <input id="q" type="search" placeholder="이름 · 능력 · 효과"> <label><input type="checkbox" id="same" style="min-height:0"> 유사 후보</label> <b></b></header><main></main>
<script>
const rows=${JSON.stringify(index).replaceAll('<','\\u003c')};
const get=s=>document.querySelector(s),add=(parent,tag,text)=>{const x=document.createElement(tag);x.textContent=text;parent.append(x);return x};
for(const [id,k] of [['#ed','ed'],['#lv','level']])for(const v of new Set(rows.map(r=>r[k])))get(id).add(new Option(v,v));
function render(n=50){
const e=get('#ed').value,l=get('#lv').value,q=get('#q').value.toLowerCase(),same=get('#same').checked;
const res=rows.filter(r=>(!e||r.ed===e)&&(!l||r.level===l)&&(!same||r.twins?.length)&&[r.name,r.key,r.desc,r.motion,r.uid].join(' ').toLowerCase().includes(q));
get('b').textContent=res.length+'건';const main=get('main');main.replaceChildren();
for(const r of res.slice(0,n)){
const el=add(main,'article',''),a=add(el,'a',r.uid+' · '+r.name);a.href=r.link;a.target='_blank';a.rel='noopener';
add(el,'small','　'+r.level+'　'+r.motion);
add(el,'div',r.desc||'능력 설명 미등록');
if(r.twins?.length)add(el,'small','유사 후보　'+r.twins.join(', '));
const d=add(el,'details','');add(d,'summary','검사 근거');add(d,'pre',!r.details.probes.length&&!r.details.actions?'기본 검사만 수행. 고유 능력은 별도 검증 필요':JSON.stringify(r.details,null,2));
}
if(res.length>n)add(main,'button','50건 더 보기').onclick=()=>render(n+50);
}
document.oninput=()=>render();render()</script></html>`;
fs.writeFileSync(dir+'/cept-quality.html',html);
console.log(index.length,'cards in dashboard');
