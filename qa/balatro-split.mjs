// E1-P3b: same hand, only the joker order changes. The first split the review names must be the first
// step where chips or mult differ, every earlier step must agree, and each final step must give the total.
// node qa/balatro-split.mjs [first=3101] [count=40]
import assert from 'node:assert/strict'
import * as P3 from './balatro-p3.mjs'
import * as E from '../dist/balatro-engine.mjs?v=e1-1'
import * as S from '../dist/balatro-score.mjs?v=e1-1'
const nums=process.argv.slice(2).map(Number).filter(n=>n>0),first=nums[0]||3101,count=nums[1]||40
const run=(st,order,played,held)=>S.score(structuredClone({...st,j:order.map(i=>st.j[i]),off:st.off>=0?order.indexOf(st.off):-1}),played.map(c=>({...c})),held.map(c=>({...c})),()=>.99,()=>{},E.sellPrice)
const perms=a=>a.length<=1?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]))
const t={hands:0,better:0,kinds:{},totalChecks:0}
for(let n=first;n<first+count;n++)P3.play('PLUS'+n,'hands',s=>{
 if(s.phase!=='play'||s.j.length<2||s.j.length>5||s.j.some(a=>a.pinned||a.k==='amber'))return
 t.hands++
 const ids=s.hand.slice(0,5),played=E.cards(s,ids),held=E.cards(s,s.hand.slice(5)),list=s.j.map((_,i)=>i)
 const base=run(s,list,played,held)
 let best=null
 for(const p of perms(list)){const r=run(s,p,played,held);if(Number.isFinite(r.total)&&r.total>(best?.total??base.total))best={...r,order:p}}
 for(const r of [base,best].filter(Boolean))if(!r.reason&&r.steps.length){const e=r.steps.at(-1);if(Number.isFinite(e.c*e.m)){assert.equal(r.total,Math.floor(e.c*e.m),'total is the last step');t.totalChecks++}}
 if(!best)return
 t.better++
 const d=S.firstSplit(base.steps,best.steps)
 assert(d,'a better order has a split')
 for(let i=0;i<d.i;i++)assert(base.steps[i].c===best.steps[i].c&&base.steps[i].m===best.steps[i].m,'steps before the split agree')
 assert(!d.now||!d.best||d.now.c!==d.best.c||d.now.m!==d.best.m,'split step differs')
 t.kinds[d.kind]=(t.kinds[d.kind]||0)+1
})
assert.equal(S.firstSplit([{c:1,m:1}],[{c:1,m:1}]),null)
console.log(JSON.stringify(t));console.log('balatro split review OK')
