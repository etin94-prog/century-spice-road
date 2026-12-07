// Summarise one or more qa/ins-zone2.mjs outputs.
// node qa/ins-zone2-report.mjs <label>=<json[,json...]> ...  [--md out.md] [--json out.json]
import {readFileSync,writeFileSync} from 'node:fs'
const args=process.argv.slice(2).filter(a=>a.includes('='))
const opt=k=>{const i=process.argv.indexOf('--'+k);return i<0?null:process.argv[i+1]}
const cut=x=>x==='cut'||x==='skin'
const bosses=['miner','angler','trapper']
function stage(x){
 if(x.zone>1)return 'pass'
 if(x.zone<1)return 'zone0'
 if(x.fights<=7)return 'normal'+(x.fights-4)
 return x.phase===1?'boss1':'wall'
}
function reach(rows,edges,r,i,kinds){
 let frontier=new Set([i])
 for(let k=r+1;k<rows.length-1;k++){
  const next=new Set()
  for(const j of frontier)for(const t of edges[k-1][j]||[])next.add(t)
  if([...next].some(t=>kinds.includes(rows[k][t])))return true
  frontier=next
 }
 return false
}
export function summarise(r){
 const by=k=>r.filter(x=>stage(x)===k).length
 const count=f=>r.filter(f).length
 const s={n:r.length,zone0:by('zone0'),zone1:count(x=>x.zone>=1),normal1:by('normal1'),normal2:by('normal2'),normal3:by('normal3'),boss1:by('boss1'),wall:by('wall'),pass:by('pass'),
  wins:count(x=>x.screen==='challengeWon')}
 const ent=r.filter(x=>x.entry)
 s.entryCut=count(x=>x.entry?.items.some(cut))
 s.entryNoItems=count(x=>x.entry?.items.length===0)
 s.consumedCutAtWall0=count(x=>x.entry?.consumedAtWall0?.some(cut))
 // supply opportunities on the region-two route before the boss row
 let bagOffered=0,bagTaken=0,shopOffered=0,shopTaken=0,missed=0,missedRuns=0
 for(const x of r){
  if(!x.route)continue
  let miss=false
  for(const st of x.route){
   if(st.row===x.map.length-1)continue
   const b=st.offered.includes('bag'),sh=st.offered.includes('shop')
   bagOffered+=b;shopOffered+=sh;bagTaken+=st.chosen==='bag';shopTaken+=st.chosen==='shop'
   if((b&&st.chosen!=='bag')||(sh&&st.chosen!=='shop'))miss=true,missed++
  }
  missedRuns+=miss
 }
 Object.assign(s,{bagOffered,bagTaken,shopOffered,shopTaken,missedSupplySteps:missed,runsMissingSupply:missedRuns})
 const walls=r.flatMap(x=>x.walls.filter(w=>w.zone===1).map(w=>({...w,pass:x.zone>1})))
 s.wallReached=walls.length
 s.wallWithCut=walls.filter(w=>w.items.some(cut)).length
 s.wallWithCutPassed=walls.filter(w=>w.items.some(cut)&&w.pass).length
 s.wallNoCutPassed=walls.filter(w=>!w.items.some(cut)&&w.pass).length
 s.wallDirect=walls.map(w=>w.direct)
 s.wallDirect5=walls.filter(w=>w.direct>=5).length
 const w0=r.flatMap(x=>x.walls.filter(w=>w.zone===0))
 s.wall0Direct=w0.map(w=>w.direct)
 s.firstFightRating=[...new Set(r.flatMap(x=>x.battles.slice(0,1).map(b=>b.rating)))]
 s.firstFightEnemies=Object.fromEntries(Object.entries(Object.groupBy(r.filter(x=>stage(x)==='normal1'),x=>x.enemy)).map(([k,v])=>[k,v.length]))
 s.deckSize=avg(ent.map(x=>x.entry.deck.length))
 s.entryMoney=avg(ent.map(x=>x.entry.money))
 s.entryItems=avg(ent.map(x=>x.entry.items.length))
 return s
}
const avg=a=>a.length?+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2):null
const all={}
for(const a of args){
 const [label,files]=a.split('=')
 const r=files.split(',').flatMap(f=>JSON.parse(readFileSync(f)))
 all[label]={summary:summarise(r),passing:summarise(r.filter(x=>x.zone>1)),failing:summarise(r.filter(x=>x.zone===1))}
}
const brief=s=>{const {wallDirect,wall0Direct,...rest}=s;return rest}
for(const [k,v] of Object.entries(all)){console.log('==',k);console.log(brief(v.summary));console.log('pass',brief(v.passing));console.log('fail',brief(v.failing))}
if(opt('json'))writeFileSync(opt('json'),JSON.stringify(all,null,1)+'\n')
