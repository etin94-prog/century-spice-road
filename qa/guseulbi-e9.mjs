// E9-P3a · 구슬비 공방: same devices and start, only the drop lane changes. QA only.
// node qa/guseulbi-e9.mjs [first=9101] [count=32] [--json=path]
// The centre policy plays each seed to the first aim of market days 2–4. From that saved
// state one drop is replayed at five lanes across the auto launcher's range. Recorded per lane:
// gain, device hits, balls, and whether no device was touched (a blocked path). The cost of the
// extra drop (one spring per remaining drop) is set against what that drop earned.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as G from '../dist/guseulbi-engine.mjs'
import {play,policies} from './guseulbi-p3.mjs'
const first=+(process.argv[2]||9101),count=+(process.argv[3]||32)
const jsonOut=process.argv.find(a=>a.startsWith('--json='))?.slice(7)
const offsets=[-1,-.5,0,.5,1]
const copy=r=>JSON.parse(JSON.stringify(r))
const rows=[]
for(const board of Object.keys(G.BOARDS)){
 const spread=board==='hill'?27:50
 for(let seed=first;seed<first+count;seed++){
  const snaps={},extra=[]
  play(seed,board,{...policies.centre,level:'normal',inspect:run=>{
   if(run.phase==='aim'&&run.drop===0&&run.stage>=2&&run.stage<=4&&!snaps[run.stage])snaps[run.stage]=copy(run)
   // At the bank choice: what would one more drop have earned, against the spring it costs.
   if(run.phase==='bank'&&!extra.some(e=>e.stage===run.stage)){
    const t=copy(run);G.bank(t,true)
    while(t.phase==='draft')G.pick(t,0)
    if(t.phase==='place'){const s=G.layout(board).slots.filter(s=>!t.grid[s.i]).sort((a,b)=>Math.abs(a.x-180)+Math.abs(a.y-250)-Math.abs(b.x-180)-Math.abs(b.y-250))[0];if(s)G.place(t,s.i)}
    if(t.phase==='aim'){const r=G.runDrop(t);extra.push({stage:run.stage,gain:r.gain,nextQuota:G.quota(run,run.stage+1),springCost:1})}
   }
  }})
  for(const [stage,snap] of Object.entries(snaps)){
   const lanes=offsets.map(f=>{
    const r=copy(snap);delete r.launch
    const x=G.W/2+Math.round(f*spread),res=G.runDrop(r,x)
    return {x,gain:res.gain,hits:res.hits,balls:res.balls,blocked:res.hits===0}
   })
   const auto=copy(snap),a=G.runDrop(auto)
   rows.push({board,seed,stage:+stage,quota:G.quota(snap),devices:Object.keys(snap.grid).length,lanes,auto:{x:G.launchX(snap),gain:a.gain}})
  }
  for(const e of extra)rows.push({board,seed,extra:e})
 }
}
const mean=a=>a.length?+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):0
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[b.length>>1]:0}
const out={seeds:first+'..'+(first+count-1),boards:{}}
for(const board of Object.keys(G.BOARDS)){
 const o=out.boards[board]={}
 for(const stage of [2,3,4]){
  const s=rows.filter(r=>r.board===board&&r.stage===stage)
  if(!s.length)continue
  o['day'+stage]={n:s.length,quota:s[0].quota,devicesMed:med(s.map(r=>r.devices)),
   // Mean gain at each lane, left to right, as a share of the market day target.
   laneShare:offsets.map((_,i)=>+(mean(s.map(r=>r.lanes[i].gain/r.quota))).toFixed(3)),
   blockedRate:offsets.map((_,i)=>+(s.filter(r=>r.lanes[i].blocked).length/s.length).toFixed(2)),
   // How far apart the best and worst lane are, for the same devices.
   bestOverWorstMed:+med(s.map(r=>{const g=r.lanes.map(l=>l.gain);return Math.max(...g)/Math.max(1,Math.min(...g))})).toFixed(2),
   autoShare:+mean(s.map(r=>r.auto.gain/r.quota)).toFixed(3)}
 }
 const e=rows.filter(r=>r.board===board&&r.extra).map(r=>r.extra)
 o.extraDrop={n:e.length,gainShareOfNextTargetMed:+med(e.map(x=>x.gain/x.nextQuota)).toFixed(3),zeroGain:e.filter(x=>!x.gain).length}
}
console.log(JSON.stringify(out,null,1))
if(jsonOut)fs.writeFileSync(jsonOut,JSON.stringify({out,rows}))
assert(rows.length)
