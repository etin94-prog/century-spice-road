// E6-P3a · 인스크립션: why the guard lane needs more journeys on some seeds. QA only.
// node qa/ins-e6.mjs [seed ...] [--json=path] [--policies=direct,guard,guard+]
// For every lost battle it keeps act/zone, boss, the sacrifices made in that battle, empty lanes,
// scale and turn on the last player turn. A repeat is a loss in the same act-zone as the previous
// loss with the same board shape (no attacker / no fodder / outnumbered). `+` is the comeback
// support after repeated defeats (G.restart(g,true)); the start support is the supplies map order.
import fs from 'node:fs'
import {run} from './ins-p3.mjs'
const seeds=process.argv.slice(2).filter(a=>/^\d+$/.test(a)).map(Number)
const jsonOut=process.argv.find(a=>a.startsWith('--json='))?.slice(7)
const names=(process.argv.find(a=>a.startsWith('--policies='))?.slice(11)||'direct,guard').split(',')
const shape=t=>!t?'none':t.armed===0?'noAttacker':t.fodder===0&&!t.side?'noFodder':t.foes>t.armed+1?'outnumbered':t.scale<=-3?'scaleBehind':'other'
const rows=[]
for(const seed of seeds)for(const name of names){
 const losses=[]
 const [lane,learn]=name.replace('+','').split('@')
 const r=run(seed,{lane,learn:learn||null,supplies:true,comeback:name.endsWith('+'),cap:36000,onBattle:(g,trace,sacs)=>{
  if(g.b.result!=='loss')return
  const t=trace.at(-1)
  losses.push({act:g.act,zone:g.zone,boss:!!g.b.boss,run:g.meta.runs,sacs,turns:trace.length,empty:t?g.b.me.filter(x=>!x).length:null,scale:t?.scale??null,shape:shape(t)})
 }})
 let repeats=0
 for(let i=1;i<losses.length;i++){const a=losses[i-1],b=losses[i];if(a.act===b.act&&a.zone===b.zone&&a.shape===b.shape)repeats++}
 const first=losses[0]
 const tally=k=>losses.reduce((m,x)=>(m[x[k]]=(m[x[k]]||0)+1,m),{})
 rows.push({seed,name,runs:r.runs,end:r.end,battles:r.battles,losses:losses.length,repeats,
  firstDeath:first&&{act:first.act,zone:first.zone,boss:first.boss,sacs:first.sacs,empty:first.empty,scale:first.scale,shape:first.shape},
  byShape:tally('shape'),byAct:tally('act'),bossLosses:losses.filter(x=>x.boss).length,
  sacsPerLoss:+(losses.reduce((n,x)=>n+x.sacs,0)/Math.max(1,losses.length)).toFixed(2),
  emptyPerLoss:+(losses.reduce((n,x)=>n+(x.empty??0),0)/Math.max(1,losses.length)).toFixed(2)})
 console.log(JSON.stringify(rows.at(-1)))
}
if(jsonOut)fs.writeFileSync(jsonOut,JSON.stringify(rows))
