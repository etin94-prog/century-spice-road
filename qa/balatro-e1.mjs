// E1 diagnosis for 발라트로: ante 2 interest keeping against buying, ante 6-8 losses by boss,
// and how much the joker order alone could have changed the losing blind. QA only.
// node qa/balatro-e1.mjs [first=3101] [count=80] [--policies=hands,hybrid,economy,soft] [--order] [--json=file]
import fs from 'node:fs'
import * as P3 from './balatro-p3.mjs'
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),first=nums[0]||3101,count=nums[1]||80
P3.policies.soft??={...P3.policies.economy,floor:10}
P3.policies.hybrid??={...P3.policies.soft,planets:true,discard:true}
for(const k of ['hands','hybrid','economy','soft'])P3.policies[k+'+order']={...P3.policies[k],order:true}
const names=(flag('policies')||'hands,hybrid,economy,soft').split(','),ordering=args.includes('--order')
const perms=a=>a.length<=1?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]))
export function orderGain(s){
 // The last hand played in the losing blind, rescored with every joker order (pinned jokers stay).
 if(!s.last||!s.lastPlay||s.j.length<2||s.j.length>6||s.j.some(a=>a.pinned))return null
 const run=order=>{const t=structuredClone(s);t.j=order.map(i=>structuredClone(s.j[i]));return S.score(t,s.lastPlay.played.map(c=>({...c})),s.lastPlay.held.map(c=>({...c})),()=>.99,()=>{},E.sellPrice).total}
 const now=run(s.j.map((_,i)=>i));let best=now
 for(const p of perms(s.j.map((_,i)=>i)))best=Math.max(best,run(p))
 return {now,best}
}
const rows=[]
for(const name of names)for(let n=first;n<first+count;n++){
 const seed='PLUS'+n,money={},snap={}
 let lastPlay=null
 const {s,m}=P3.play(seed,name,st=>{
  if(st.phase==='shop'&&!money[st.ante])money[st.ante]={money:st.money,jokers:st.j.length}
  if(st.phase==='play')lastPlay={played:null,held:null,hand:st.hand.slice(),ante:st.ante,blind:st.blind,boss:S.active(st)}
 })
 const row={name,seed,won:s.phase==='won',ante:s.ante,round:s.round,boss:s.blind===2?s.boss:null,blind:s.blind,interest:m.interest,ante2:money[2]||null,ante3:money[3]||null,jokers:s.j.map(a=>a.k),need:E.target?.(s)??null,score:s.score}
 if(ordering&&!row.won&&s.ante>=6&&s.last){
  // Rebuild the last play from the recorded result: the cards it scored and the rest of the hand.
  const played=E.cards(s,s.used.slice(-5)).filter(c=>s.last.scoring?.includes(c.id))
  s.lastPlay={played:played.length?played:E.cards(s,s.last.scoring||[]),held:[]}
  row.order=orderGain(s)
 }
 rows.push(row)
}
if(flag('json'))fs.writeFileSync(flag('json'),JSON.stringify(rows))
const tally=a=>{const o={};for(const k of a)o[k]=(o[k]||0)+1;return o}
for(const name of names){
 const rs=rows.filter(r=>r.name===name),lost=rs.filter(r=>!r.won)
 console.log(name,'wins',rs.filter(r=>r.won).length,'rounds',rs.reduce((s,r)=>s+r.round,0),'lost at ante',JSON.stringify(tally(lost.map(r=>r.ante))),'interest',rs.reduce((s,r)=>s+r.interest,0))
 const a2=rs.filter(r=>r.ante2);console.log('  ante-2 shop money',(a2.reduce((s,r)=>s+r.ante2.money,0)/Math.max(1,a2.length)).toFixed(1),'jokers',(a2.reduce((s,r)=>s+r.ante2.jokers,0)/Math.max(1,a2.length)).toFixed(1),'lost at ante 2',lost.filter(r=>r.ante===2).length)
 const late=lost.filter(r=>r.ante>=6)
 console.log('  ante 6-8 losses',late.length,'at boss',late.filter(r=>r.blind===2).length,'bosses',JSON.stringify(tally(late.filter(r=>r.blind===2).map(r=>r.boss))))
 if(ordering){const o=late.map(r=>r.order).filter(Boolean);console.log('  order rescored',o.length,'better order exists',o.filter(x=>x.best>x.now).length,'median gain',o.length?(o.map(x=>x.best/Math.max(1,x.now)).sort((a,b)=>a-b)[o.length>>1]).toFixed(2):'-')}
}
