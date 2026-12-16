// E7 diagnosis for 블랙잭 던전: first-depth losses split into over-limit and within-limit, and every
// settled round traced (score, limit, shield absorbed, pierced, health lost) so the pairs where the
// guarded policy did worse than the fixed one can be compared fight by fight. QA only.
// node qa/dng-e7.mjs [first=3101] [count=120] [--json=file]
import fs from 'node:fs'
import {play} from './dng-p3.mjs'
import {total} from '../dist/dng-cards.mjs'
const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),first=nums[0]||3101,count=nums[1]||120
export function traced(seed,opts){
 const rounds=[];let prev=null,key=''
 const x=play(seed,{...opts,inspect:g=>{
  const b=g.b
  if(b&&b.result&&prev){
   const k=g.won+':'+b.round+':'+b.result
   if(k!==key){key=k
    const [p,q]=b.sides,log=g.log.slice(-8).join(' ')
    rounds.push({fight:g.won,depth:g.depth,foe:q.id,round:b.round,me:total(p),limit:p.limit,foeScore:total(q),foeLimit:q.limit,
     bust:total(p)>p.limit,lost:!!b.lost,hp:prev.hp-p.hp,absorbed:Math.max(0,prev.shield-p.shield),pierced:/실드 관통/.test(log)&&b.lost,hpAfter:p.hp,shieldBefore:prev.shield})
   }
  }
  prev=b&&!b.result?{hp:b.sides[0].hp,shield:b.sides[0].shield}:prev&&b?prev:null
 }})
 return {...x,rounds}
}
const names={fixed:{},guarded:{policy:'guarded'}}
const rows=[]
for(let s=first;s<first+count;s++)for(const [name,o] of Object.entries(names)){const r=traced(s,o);rows.push({name,seed:s,foes:r.foes,result:r.result,depth:r.depth,finish:r.finish,rounds:r.rounds,loss:r.loss})}
if(flag('json'))fs.writeFileSync(flag('json'),JSON.stringify(rows))
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
for(const name of Object.keys(names)){
 const rs=rows.filter(r=>r.name===name),d1=rs.filter(r=>r.result==='lost'&&r.depth===1)
 const r1=rs.flatMap(r=>r.rounds.filter(x=>x.depth===1&&x.lost))
 console.log(name,'wins',rs.filter(r=>r.result==='won').length,'foes',sum(rs,r=>r.foes),'depth-1 defeats',d1.length,JSON.stringify(d1.reduce((o,r)=>(o[r.finish]=(o[r.finish]||0)+1,o),{})),
  '| depth-1 lost rounds: bust',r1.filter(x=>x.bust).length,'hp',sum(r1.filter(x=>x.bust),x=>x.hp),'· within',r1.filter(x=>!x.bust).length,'hp',sum(r1.filter(x=>!x.bust),x=>x.hp),'absorbed',sum(r1,x=>x.absorbed),'pierced',r1.filter(x=>x.pierced).length)
}
// Pairs where guarded reached fewer foes than fixed: the fight guarded died in, both policies side by side.
const by=s=>Object.fromEntries(rows.filter(r=>r.seed===s).map(r=>[r.name,r]))
const worse=[]
for(let s=first;s<first+count;s++){const v=by(s);if(v.guarded.foes<v.fixed.foes)worse.push(v)}
const fight=(r,i)=>{const a=r.rounds.filter(x=>x.fight===i);return {foe:a[0]?.foe,rounds:a.length,lost:a.filter(x=>x.lost).length,bust:a.filter(x=>x.bust).length,within:a.filter(x=>x.lost&&!x.bust).length,hp:sum(a,x=>x.hp),absorbed:sum(a,x=>x.absorbed),pierced:a.filter(x=>x.pierced).length,limits:[...new Set(a.map(x=>x.limit))].join('/'),closeStand:a.filter(x=>x.lost&&!x.bust&&x.foeScore-x.me<=2).length}}
console.log('guarded worse than fixed',worse.length,'of',count)
for(const v of worse){const i=v.guarded.foes;console.log(' ',v.fixed.seed,'foes',v.fixed.foes,'→',v.guarded.foes,'| guarded',JSON.stringify(fight(v.guarded,i)),'| fixed same fight',JSON.stringify(fight(v.fixed,i)))}
