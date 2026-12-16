// E4 diagnosis for Gambonanza: the run state at 5/10/15/20 wins and how runs end.
// node qa/gambonanza-e4.mjs [first=3101] [count=32] [--policies=reserve,mixed] [--json=file]
// Reads gambonanza-p3 policies; QA only, the game modules are not edited.
import fs from 'node:fs'
import * as R from '../dist/gambonanza-engine.mjs'
import {play} from './gambonanza-p3.mjs'
const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),first=nums[0]||3101,count=nums[1]||32
const names=(flag('policies')||'reserve,mixed').split(',')
const marks=[5,10,15,20],guards=['protector','life','survivor','backup','grave','ghost']
const rows=[]
for(const name of names)for(let seed=first;seed<first+count;seed++){
 const snaps={},buys={pieces:0,cards:0};let last=null,drawsMax=0,stage=0,draws=[]
 const r=play(seed,name,1500,g=>{
  last=g
  if(g.phase==='battle'&&g.draws>drawsMax){drawsMax=g.draws;draws.push({game:g.game,own:R.own(g).length,foes:R.enemies(g).length,stock:R.stock(g).length,cards:g.cards.length})}
  if(Math.floor((g.game-1)/5)!==stage){stage=Math.floor((g.game-1)/5);drawsMax=0}
  if(g.phase==='shop'&&marks.includes(g.won)&&!snaps[g.won])snaps[g.won]={cash:g.cash,own:R.own(g).length,cap:R.cap(g),stock:R.stock(g).length,reserveLimit:R.reserveLimit(g),cards:g.cards.length,slots:R.slots(g),guards:g.cards.filter(c=>guards.includes(c)).length}
 })
 const end={own:R.own(last).length,cap:R.cap(last),stock:R.stock(last).length,cards:last.cards.length,cash:last.cash,draws:last.draws}
 rows.push({name,seed,won:r.won,phase:r.phase,game:r.game,reason:r.phase==='clear'?'clear':r.reason,snaps,end,draws,m:{pieces:r.m.pieces,cards:r.m.cards,revives:r.m.revives,upgrades:r.m.upgrades,rerolls:r.m.rerolls,lostCapture:r.m.lostCapture,lostCollapse:r.m.lostCollapse}})
}
if(flag('json'))fs.writeFileSync(flag('json'),JSON.stringify(rows))
const avg=a=>a.length?+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(1):'-'
for(const name of names){
 const rs=rows.filter(r=>r.name===name),kind=r=>r.reason==='clear'?'clear':/전멸/.test(r.reason)?'wipe':/교착/.test(r.reason)?'draw':'other'
 const k={};for(const r of rs)k[kind(r)]=(k[kind(r)]||0)+1
 console.log(name,'wins',rs.reduce((s,r)=>s+r.won,0),'ends',JSON.stringify(k))
 for(const w of marks){const s=rs.map(r=>r.snaps[w]).filter(Boolean)
  console.log(' at',w,'n',s.length,'cash',avg(s.map(x=>x.cash)),'own/cap',avg(s.map(x=>x.own))+'/'+avg(s.map(x=>x.cap)),'stock',avg(s.map(x=>x.stock)),'cards',avg(s.map(x=>x.cards))+'/'+avg(s.map(x=>x.slots)),'guards',avg(s.map(x=>x.guards)))}
 for(const t of ['wipe','draw']){const e=rs.filter(r=>kind(r)===t)
  console.log(' end',t,e.length,'won',avg(e.map(r=>r.won)),'own/cap',avg(e.map(r=>r.end.own))+'/'+avg(e.map(r=>r.end.cap)),'stock',avg(e.map(r=>r.end.stock)),'cards',avg(e.map(r=>r.end.cards)),'cash',avg(e.map(r=>r.end.cash)),'buys p/c',avg(e.map(r=>r.m.pieces))+'/'+avg(e.map(r=>r.m.cards)))
  if(t==='draw')console.log('  third draw at',JSON.stringify(e.map(r=>r.draws.at(-1))))}
}
