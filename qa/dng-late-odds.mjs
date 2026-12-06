import assert from 'node:assert/strict'
import {lateOptions,latePath,rollShop,weightedShops,forkCandidates,latePools} from '../dist/dng-late.mjs'
import {pick} from '../dist/dng-battle.mjs'
import {launch,stepBall} from '../dist/dng-arcade.mjs'

// These measure this implementation. They are not observations of the original.
const runs=50000,g={seed:148159,region:'watch'}
const offered={},chosen={}
for(let n=0;n<runs;n++){
 g.visited=[]
 g.path=latePath('camera','chief',rollShop(g))
 const seen=new Set()
 for(g.step=0;g.step<g.path.length;g.step++){
  const node=g.path[g.step]
  if(!['early','late'].includes(node))continue
  const pair=lateOptions(g,node)
  pair.forEach(k=>seen.add(k))
  g.visited.push(pick(g,pair))
 }
 for(const k of seen)offered[k]=(offered[k]||0)+1
 for(const k of g.visited)chosen[k]=(chosen[k]||0)+1
}
const pct=(n,d)=>Number((100*n/d).toFixed(2))
console.table(Object.keys(offered).map(k=>({id:k,offered:pct(offered[k],runs),chosen:pct(chosen[k],runs)})))

// Enumerate both draws and a uniformly random player choice. Once a target
// appears its "offered" probability is 1 on that branch, even if declined.
function chances(region,target,shop){
 const path=latePath('entry','boss',shop).filter(k=>k==='early'||k==='late')
 const memo=new Map()
 function visit(visited){
  const step=visited.length
  if(step===path.length)return [0,0]
  const key=[...visited].sort().join(',')
  if(memo.has(key))return memo.get(key)
  const {starters,all}=forkCandidates({region,path,step,visited},path[step])
  const weight=1/(starters.length*(all.length-1)*2)
  const sum=[0,0]
  for(const a of starters)for(const b of all)if(a!==b)for(const k of [a,b]){
   const next=k===target?[1,1]:visit([...visited,k])
   sum[0]+=weight*(a===target||b===target?1:next[0])
   sum[1]+=weight*next[1]
  }
  memo.set(key,sum)
  return sum
 }
 return visit([])
}
const exact=[]
for(const region of ['lab','watch'])for(const target of latePools[region].events){
 const slots=new Map([...new Set(weightedShops)].map(s=>[s,chances(region,target,s)]))
 const [a,b]=[0,1].map(i=>weightedShops.reduce((n,s)=>n+slots.get(s)[i],0)/weightedShops.length)
 assert.ok(0<b&&b<a&&a<1)
 if(region==='watch'){
  assert.ok(Math.abs(offered[target]/runs-a)<.01)
  assert.ok(Math.abs(chosen[target]/runs-b)<.01)
 }
 exact.push({region,target,offered:pct(a,1),chosen:pct(b,1)})
}
console.log('Enumerated model probabilities (%)')
console.table(exact)
const row=powers=>{
 const slots=[0,0,0,0,0,0]
 for(const power of powers)for(let i=0;i<1000;i++){
  const b=launch(power,(i+.5)/1000-.5)
  let slot
  do{slot=stepBall(b)}while(slot==null)
  slots[slot+1]++
 }
 return Object.fromEntries(['miss','left','upperLeft','middle','upperRight','right'].map((k,i)=>[k,pct(slots[i],powers.length*1000)]))
}
console.table(Object.fromEntries([...([10,30,50,70,90].map(n=>[n,row([n])])),['uniform',row(Array.from({length:101},(_,i)=>i))]]))
