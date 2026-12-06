import {lateOptions,latePath,shopSlots} from '../dist/dng-late.mjs'
import {pick} from '../dist/dng-battle.mjs'
import {launch,stepBall} from '../dist/dng-arcade.mjs'

// These measure this implementation. They are not observations of the original.
const runs=50000,g={seed:148159,region:'watch'}
const offered={},chosen={}
for(let n=0;n<runs;n++){
 g.visited=[]
 g.path=latePath('camera','chief',pick(g,shopSlots))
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
