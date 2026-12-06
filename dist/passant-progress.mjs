import {milestones,setups,scenarios} from './passant-data.mjs'
export function migrate(data){
 data.totals??={}
 data.records??={}
 data.crowns??=[]
 data.earned??=[]
 data.speed??=1
 data.palette??='classic'
 const rename=k=>({dividends:'pan',mine:'hiddenBomb',firstRoll:'window',target:'hunter',gift:'lazy'})[k]||k
 data.crowns=[...new Set(data.crowns.map(rename))]
 const g=data.run
 if(!g)return
 g.extras??=true
 // Old saves stored resale gains by name. Preserve each owned copy, including undo states.
 for(const s of [g,...(g.history||[]),g.b].filter(Boolean)){
  s.bonus??=(s.badges||[]).map(k=>(s.inflation?.[k]||0)+(k==='egg'?(s.egg??g.egg??0)+(s===g?0:3):0))
  if(s.badges)s.badges=s.badges.map(rename)
  delete s.inflation
 }
 delete g.egg
 // Archbishops and dragon knights duplicated princesses and dragon bishops.
 const retype={H:'J',V:'f'},seen=new Set()
 const walk=o=>{
  if(!o||typeof o!=='object'||seen.has(o))return
  seen.add(o)
  if(typeof o.t==='string'&&retype[o.t])o.t=retype[o.t]
  if(o.type==='piece'&&retype[o.id])o.id=retype[o.id]
  if(retype[o.prize])o.prize=retype[o.prize]
  for(const v of Object.values(o))walk(v)
 }
 walk(g)
 for(const o of [...(g.stock||[]),...(g.pack||[]),...Object.values(g.frozen||{})])if(o?.type==='badge')o.id=rename(o.id)
 if(g.locked)g.locked=g.locked.map(rename)
 g.stats??={};g.editor??=g.custom;g.scenario??=0;g.frozen??={};g.earned??=data.earned.slice();g.age??=g.badges.map(()=>0)
 for(const b of [...(g.history||[]),g.b].filter(Boolean)){
  b.wins??=g.wins
  b.stats??={};b.graves??={};b.removed??=[];b.lost??=[];b.puppets??=2
 }
}
export function record(data,g,won){
 if(g.recorded)return []
 const before=new Set(data.earned)
 const totals=data.totals
 for(const [key,n] of Object.entries(g.b.stats||{}))totals[key]=(totals[key]||0)+n
 for(const [key,[,goal,id]] of Object.entries(milestones))if((totals[key]||0)>=goal&&!data.earned.includes(id))data.earned.push(id)
 g.earned=data.earned.slice()
 if(won){
  if(g.custom)data.records.match=1
  else if(g.round===14){
   if(g.scenario)data.records['scenario'+g.scenario]=1
   else{
    const id=g.editor?'setup8':'setup'+g.setup
    data.records[id]=Math.max(data.records[id]??-1,g.modes.length)
   }
   data.crowns=[...new Set([...data.crowns,...g.b.badges])]
  }
 }
 g.recorded=true
 return data.earned.filter(k=>!before.has(k))
}
export function achievements(data){
 const rows=[],r=data.records,t=data.totals
 const row=(name,n,goal=1)=>rows.push({name,n:n||0,goal})
 const levels=Array.from({length:9},(_,i)=>r['setup'+i]??-1)
 ;[...setups.map(x=>x[0]),'맞춤 편성'].forEach((name,i)=>row(name+' 런 승리',Number(levels[i]>=0)))
 row('맞춤 대국 승리',r.match)
 scenarios.slice(1).forEach(([name],i)=>row(name+' 시나리오',r['scenario'+(i+1)]))
 for(let level=1;level<=9;level++)row('도전 '+level+'단계 승리',Number(levels.some(n=>n>=level)))
 for(const n of [3,6,9])for(const level of [3,6,9])row('도전 '+level+'단계 · 편성 '+n+'종',levels.filter(v=>v>=level).length,n)
 for(const [id,[name,goal]] of Object.entries(milestones))row(name,t[id],goal)
 row('앙파상',t.ep);row('자기 폰 앙파상',t.ownEp);row('현금 보상 거절',t.refused)
 return rows
}
