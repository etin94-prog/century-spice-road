import {pathToFileURL} from 'node:url'
// P3 diagnosis for 구슬비 공방. QA only: shipped rules and numbers stay as they are.
// node qa/guseulbi-p3.mjs [count=100] [firstSeed=1] [--board=id] [--quota=scale] [--springs=n] [--check]
// Policies read the offer, the board, springs, the target and what each device has paid so far.
// The auto launch lane and the bounce are never predicted.
import assert from 'node:assert/strict'
import * as G from '../dist/guseulbi-engine.mjs'
import {GADGETS} from '../dist/guseulbi-data.mjs'

function rng(seed){let s=seed|0;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const partners={gear:'gear',cat:'fish',fish:'cat'}
const centre=s=>Math.abs(s.x-180)+Math.abs(s.y-250)
const policies={
 // Random offer, random slot.
 random:{},
 // Rarest offer on the free slot nearest the middle (the shipped QA player).
 centre:{smart:true},
 // Linking: a device whose partner is already placed, put next to as many devices as possible.
 chain:{smart:true,chain:true},
 // Saving springs: skip an all-common offer once six devices are placed, reroll with two or more springs for a rarer one.
 thrift:{smart:true,thrift:true},
 // Building: after the target is met keep dropping and drafting instead of closing the market day.
 build:{smart:true,keep:true},
 // E9: the upcoming auto lane is shown while placing; put the device under it, upper rows first.
 lane:{smart:true,lane:true}
}
export function play(seed,board,o,trace){
 const r=rng(seed*7919+1),run=G.newRun(seed,board,'market',o.level),{slots,near}=G.layout(board)
 const stages=[],replaced={},stat={skips:0,rerolls:0,replacedCount:0,drops:0,hits:0,balls:0}
 let guard=0,stage=null
 const open=()=>{if(!stage||stage.n!==run.stage)stages.push(stage={n:run.stage,quota:G.quota(run),devices:Object.keys(run.grid).length,springs:run.springs,gain:0,drops:0})}
 while(run.phase!=='over'&&run.phase!=='won'){
  o.inspect?.(run)
  assert(++guard<4000,'판이 끝나지 않음')
  open()
  if(run.phase==='draft'){
   const placed=Object.values(run.grid).map(c=>c.id),rare=i=>GADGETS[run.offer[i]].rare
   if(o.thrift){
    const top=Math.max(...run.offer.map((_,i)=>rare(i)))
    if(top===1&&run.springs>=2&&G.reroll(run)){stat.rerolls++;continue}
    if(top===1&&placed.length>=6&&G.skip(run)){stat.skips++;continue}
   }
   let i=o.smart?run.offer.reduce((best,id,j)=>rare(j)>rare(best)?j:best,0):Math.floor(r()*run.offer.length)
   if(o.chain){
    const linked=run.offer.findIndex(id=>placed.includes(partners[id]))
    if(linked>=0&&rare(i)<3)i=linked
   }
   assert(G.pick(run,i))
  }else if(run.phase==='place'){
   const empty=slots.filter(s=>!run.grid[s.i]),list=empty.length?empty:slots
   const filled=s=>near[s.i].filter(i=>run.grid[i]).length
   const lx=o.lane?G.launchX(run):null
   const s=lx!=null?[...list].sort((a,b)=>Math.abs(a.x-lx)+.3*a.y-Math.abs(b.x-lx)-.3*b.y)[0]:o.chain?[...list].sort((a,b)=>centre(a)-30*filled(a)-centre(b)+30*filled(b))[0]
    :o.smart?[...list].sort((a,b)=>centre(a)-centre(b))[0]:list[Math.floor(r()*list.length)]
   const old=run.grid[s.i]
   if(old){
    // A device placed over another one disappears from the board: keep what it had paid.
    const d=replaced[old.id]??={count:0,hits:0,income:0}
    d.count++;d.hits+=old.hits??0;d.income+=old.earned??0;stat.replacedCount++
   }
   assert(G.place(run,s.i))
  }else if(run.phase==='bank'){
   assert(G.bank(run,!!o.keep&&run.drop<G.drops(run)-1))
  }else if(run.phase==='relic'||run.phase==='condition'){
   assert(G.pick(run,Math.floor(r()*run.offer.length)))
  }else{
   const before=run.total,result=G.runDrop(run)
   assert(Number.isInteger(result.gain)&&result.gain>=0);assert.equal(run.total,before+result.gain)
   stage.gain+=result.gain;stage.drops++;stat.drops++;stat.hits+=result.hits;stat.balls+=result.balls
   trace?.push(result.gain)
  }
 }
 const devices={}
 for(const cell of Object.values(run.grid)){const d=devices[cell.id]??={count:0,hits:0,income:0};d.count++;d.hits+=cell.hits??0;d.income+=cell.earned??0}
 return {seed,board,won:run.phase==='won',cleared:run.phase==='won'?G.STAGES:run.stage-1,stages,replaced,devices,stat,total:run.total,springs:run.springs,run}
}
export function summarize(rows){
 const mean=(a,f)=>a.length?+(a.reduce((n,x)=>n+f(x),0)/a.length).toFixed(1):0,sum=(o,k)=>Object.values(o).reduce((n,d)=>n+d[k],0)
 const reach=Array.from({length:G.STAGES},(_,i)=>rows.filter(r=>r.cleared>i).length)
 const last=rows.filter(r=>!r.won).map(r=>r.stages.at(-1))
 const at=n=>rows.map(r=>r.stages.find(s=>s.n===n)).filter(Boolean)
 const kept=rows.reduce((n,r)=>n+sum(r.devices,'income'),0),gone=rows.reduce((n,r)=>n+sum(r.replaced,'income'),0)
 return {wins:rows.filter(r=>r.won).length,clearedByMarketDay:reach.join(' '),
  // Share of the target reached on the failed market day, and springs left there.
  failedDay:{reachedShare:mean(last,s=>s.gain/s.quota),devices:mean(last,s=>s.devices),springsAtStart:mean(last,s=>s.springs)},
  gainPerDrop:[1,2,3,4].map(n=>mean(at(n),s=>s.gain/Math.max(1,s.drops))).join(' '),devicesAtDay:[1,2,3,4].map(n=>mean(at(n),s=>s.devices)).join(' '),
  hitsPerDrop:mean(rows,r=>r.stat.hits/r.stat.drops),ballsPerDrop:mean(rows,r=>r.stat.balls/r.stat.drops),
  replaced:{devices:mean(rows,r=>r.stat.replacedCount),incomeShare:+(gone/Math.max(1,gone+kept)).toFixed(3)},skips:mean(rows,r=>r.stat.skips),rerolls:mean(rows,r=>r.stat.rerolls),springsLeft:mean(rows,r=>r.springs)}
}
export {policies}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const arg=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]
const count=+(process.argv[2]||100),from=+(process.argv[3]||1),only=arg('board')
// One-variable experiments, in this process only.
const quotas=[...G.QUOTAS],springs=G.DIFFICULTIES.normal.springs
if(arg('quota'))G.QUOTAS.forEach((q,i)=>{G.QUOTAS[i]=Math.ceil(q*+arg('quota'))})
if(arg('springs'))G.DIFFICULTIES.normal.springs=+arg('springs')
console.log(JSON.stringify({seeds:from+'..'+(from+count-1),quotas:G.QUOTAS.join(' '),startSprings:G.DIFFICULTIES.normal.springs,slots:Object.fromEntries(Object.keys(G.BOARDS).map(b=>[b,G.layout(b).slots.length]))}))
for(const board of Object.keys(G.BOARDS)){
 if(only&&only!==board)continue
 for(const [name,o] of Object.entries(policies)){
  if(arg('policy')&&arg('policy')!==name)continue
  const rows=Array.from({length:count},(_,i)=>play(from+i,board,o))
  console.log(board,name,JSON.stringify(summarize(rows)))
 }
}
G.QUOTAS.splice(0,G.QUOTAS.length,...quotas);G.DIFFICULTIES.normal.springs=springs
if(process.argv.includes('--check')){
 // Same seed gives the same drops, and a run restored before a drop continues identically.
 for(const board of Object.keys(G.BOARDS))for(const name of ['centre','chain','thrift','build']){
  const a=[],b=[];play(42,board,policies[name],a);play(42,board,policies[name],b)
  assert.deepEqual(a,b,board+' '+name)
 }
 const one=G.newRun(7,'hill'),two=G.newRun(7,'hill')
 for(const run of [one,two]){G.pick(run,0);G.place(run,G.layout('hill').slots[5].i)}
 const saved=JSON.parse(JSON.stringify(two))
 assert.equal(G.runDrop(one,150).gain,G.runDrop(saved,150).gain)
 console.log('same-seed drops and restore OK')
}
}
