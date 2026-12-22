// Train a policy selector on matched seeds, freeze it, then evaluate unseen seeds.
// Only the base variants compete. Assistance is compared within policy separately.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const dir=new URL('../.rogue-qa/',import.meta.url)
const sizes={gambonanza:32,yard:64,hill:64,glass:64,canal:64,ins:12,landlord:80,rh:150,cloverpit:160,dng:120,balatro:80,passant1:6,passant2:6}
const variants=[5,5,5,5,5,4,4,6,6,4,5,3,3]
const sum=(a,k)=>a.reduce((s,x)=>s+x[k],0)
function pairs(a,b){
 const delta=a.map((x,i)=>{
  assert.equal(x.seed,b[i].seed)
  return b[i].progress-x.progress
 })
 return {improved:delta.filter(x=>x>0).length,worse:delta.filter(x=>x<0).length,unchanged:delta.filter(x=>x===0).length,
  progress:sum(b,'progress')-sum(a,'progress'),wins:sum(b,'win')-sum(a,'win')}
}
function summary(a){
 const failed=a.filter(x=>!x.win),hist={}
 let adjacent=0,repeat=0
 for(const [i,x] of a.entries()){
  if(!x.win)hist[x.reason]=(hist[x.reason]||0)+1
  if(i&&!x.win&&!a[i-1].win){adjacent++;if(a[i-1].reason===x.reason)repeat++}
 }
 return {n:a.length,progress:sum(a,'progress'),wins:sum(a,'win'),reward:sum(a,'reward'),observations:sum(a,'observations'),
  duplicatePaths:a.length-new Set(a.map(x=>x.path)).size,failed:failed.length,hist,adjacent,repeat}
}
const report={}
let total=0
for(const [i,[id,n]] of Object.entries(sizes).entries()){
 const rows=JSON.parse(readFileSync(new URL('plus-'+id+'.json',dir)))
 const names=[...new Set(rows.map(x=>x.name))]
 assert.equal(names.length,variants[i])
 assert.equal(rows.length,2*n*names.length)
 total+=rows.length
 const group=(first,name)=>{
  const a=rows.filter(x=>x.first===first&&x.name===name)
  assert.equal(a.length,n)
  a.forEach((x,j)=>{
   assert(x.id===id&&x.seed===first+j&&x.path?.length===64&&x.observations>0)
   assert([0,1].includes(x.win)&&Number.isFinite(x.progress)&&Number.isFinite(x.reward))
  })
  return a
 }
 const base=names.filter(k=>!k.endsWith('+'))
 const train=Object.fromEntries(names.map(k=>[k,summary(group(3101,k))]))
 const selected=base.reduce((a,b)=>train[b].progress>train[a].progress?b:a)
 const test=Object.fromEntries(names.map(k=>[k,summary(group(4101,k))]))
 const initial=base[0],change=pairs(group(4101,initial),group(4101,selected))
 const assistance={}
 for(const k of base)if(train[k+'+']){
  assistance[k]=[3101,4101].map(first=>pairs(group(first,k),group(first,k+'+')))
  if(id==='canal')for(const first of [3101,4101])assert.deepEqual(group(first,k).map(x=>x.path),group(first,k+'+').map(x=>x.path))
 }
 const sets=base.map(k=>group(4101,k))
 const best=Object.fromEntries(base.map(k=>[k,0]))
 let tied=0
 for(let j=0;j<n;j++){
  const high=Math.max(...sets.map(a=>a[j].progress))
  const top=base.filter((_,i)=>sets[i][j].progress===high)
  if(top.length===1)best[top[0]]++;else tied++
 }
 report[id]={initial,selected,change,train,test,assistance,best,tied}
 const x=test[selected]
 console.log(id,n,selected,change.progress,change.wins,change.improved,change.worse,x.duplicatePaths,x.repeat+'/'+x.adjacent)
}
assert.equal(total,9168)
console.log(total,'matched runs')
writeFileSync(new URL('plus-results.json',dir),JSON.stringify(report,null,2))
