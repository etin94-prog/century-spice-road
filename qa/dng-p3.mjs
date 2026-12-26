// P3 diagnosis for 블랙잭 던전. QA only: shipped rules and numbers stay as they are.
// node qa/dng-p3.mjs [count=2048] [firstSeed=1] [--inn-heal=n] [--inn-price=n] [--check]
// Policies see the table, both visible totals, their own hand, hp, shield and the make-up of their own
// draw pile (deck list minus cards already seen). Totals turned face down by a moon card are estimated. Draw order and the foe's pile are never read.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {profile,begin,act,events,floors} from '../dist/dng-world.mjs'
import {total,bust,plain,hitCounts} from '../dist/dng-cards.mjs'
import {handOK,room,baseLoss} from '../dist/dng-battle.mjs'

// The moon cards turn one side face down, as concealed() does in dist/gamblers.mjs.
export const concealed=(b,p)=>p.table.some(c=>c.id==='rmoon'&&!c.inactive)||b.sides[1-p.side].table.some(c=>c.id==='moon'&&!c.inactive)
const HIDDEN_FOE=18
// Own total while face down: number of cards on the table times the mean value left in the draw pile.
export const guessOwn=p=>{const v=p.draw.map(c=>c.v||0);return p.table.length*(v.length?v.reduce((a,b)=>a+b,0)/v.length:6)}
const withCard=(p,c)=>total({table:[...p.table,c],limit:p.limit})
// Result of standing on `mine` against the foe's expected final score, weighted by how much health is left.
function worth(p,q,mine,foe){
 const my=mine>p.limit?0:mine,d=my-foe
 if(d>=0)return d+(d>=q.hp+q.shield?25:0)+(my===p.limit?4:0)
 const through=Math.max(0,-d-p.shield)
 if(through>=p.hp)return -1000
 return -(through*(1+1.5*Math.max(0,1-p.hp/60))+Math.min(-d,p.shield)*.3)
}
function guarded(p,q,hideFoe=false){
 const mine=total(p),foe=hideFoe?HIDDEN_FOE:bust(q)?0:q.stood||total(q)>=17?total(q):18
 const options=[['stand',worth(p,q,mine,foe)]]
 if(room(p)&&p.draw.length){
  // One draw ahead over the known pile; a total that cannot break next time keeps some extra value.
  const mean=p.draw.reduce((sum,c)=>{
   const next=withCard(p,c),now=worth(p,q,next,foe)
   return sum+(next<=p.limit-10&&next<foe?Math.max(now,worth(p,q,Math.min(next+8,p.limit-1),foe)*.8):now)
  },0)/p.draw.length
  options.push(['hit',mean])
 }else if(room(p)&&!p.draw.length&&p.bin.length)options.push(['hit',mine<=p.limit-10?1:-1])
 p.hand.forEach((c,i)=>{
  if(!handOK(p,c))return
  const next=withCard(p,c)
  if(next<=p.limit)options.push(['hand',worth(p,q,next,foe)+.2,i])
 })
 return options.sort((a,b)=>b[1]-a[1])[0]
}
export function play(seed,{standAt=17,policy='fixed',restore=false,innHeal=0,innPrice=0,inspect}={}){
 let previous,round='',moves=0
 let m=profile();begin(m,'H',0,seed)
 const loss={bust:0,loss:0,effect:0,event:0},gain={battle:0,event:0},absorbed={n:0},enter={},inn=[]
 let settled=''
 const read=g=>g.b?g.b.sides[0].hp:g.hp
 const step=(a,i)=>{
  const g=m.run,phase=g.phase,before=read(g),shield=g.b?g.b.sides[0].shield:0
  act(m,a,i)
  const h=m.run,after=Math.max(0,read(h)),d=after-before
  const last=(h.b?.history||h.history||[]).at(-1),key=last?h.won+':'+last.round+':'+last.msg:''
  const fresh=phase==='battle'&&key&&key!==settled
  if(fresh)settled=key
  if(d<0){
   if(phase!=='battle')loss.event-=d
   else if(fresh&&last.sides[0].score>last.sides[0].limit)loss.bust-=d
   else if(fresh)loss.loss-=d
   else loss.effect-=d
  }else if(d>0)gain[phase==='battle'?'battle':'event']+=d
  if(h.b&&phase==='battle')absorbed.n+=Math.max(0,shield-h.b.sides[0].shield)
 }
 for(let n=0;n<12000;n++){
  if(restore)m=JSON.parse(JSON.stringify(m))
  inspect?.(m.run)
  const g=m.run
  if(['won','lost'].includes(g.phase)){
   const p=g.b?.sides[0],q=g.b?.sides[1],node=g.path?.[g.step]
   return {seed,result:g.phase,region:g.region,foes:g.won,step:n,previous,depth:g.depth,node:g.step,
    spot:g.phase==='won'?'win':g.depth+':'+(node===floors[g.region][3]?'boss':g.step===0?'intro':'fork'+g.step),
    foe:q?.id,foeHp:q?.hp,money:g.money,loss,gain,absorbed:absorbed.n,enter,inn,
    finish:g.phase==='won'?'win':!p?'event':bust(p)?'battleOverLimit':'battleWithinLimit'}
  }
  previous=g.phase
  enter[g.depth]??={hp:g.hp,money:g.money,foes:g.won}
  if(g.phase==='battle'){
   const b=g.b,[p,q]=b.sides
   assert.ok(Number.isFinite(total(p))&&Number.isFinite(total(q)))
   if(b.pending)step('target',b.pending.options[0].key)
   else if(b.result)step('next')
   else if(b.turn)step('cpu')
   else{
    const now=g.won+'-'+b.round
    if(now!==round){round=now;moves=0}
    if(++moves>24){step('stand');continue}
    const hideFoe=concealed(b,q)
    if(concealed(b,p)){step(room(p)&&guessOwn(p)<Math.min(standAt,p.limit-4)?'hit':'stand');continue}
    if(hideFoe&&policy!=='guarded'){step(room(p)&&!bust(p)&&total(p)<Math.min(standAt,p.limit)?'hit':'stand');continue}
    if(policy==='pressure'&&!bust(p)&&room(p)){
     const {exposed}=baseLoss(b),{size,over}=hitCounts(p)
     const hit=total(p)<p.limit&&!bust(q)&&((exposed>=p.hp&&size>over)||(!q.stood&&total(p)<18||exposed>0)&&(!size?total(p)<12:over/size<=(exposed?0.6:0.28)))
     step(hit?'hit':'stand');continue
    }
    if(policy==='guarded'){
     if(bust(p)||!room(p)){step('stand');continue}
     const [a,,i]=guarded(p,q,hideFoe);step(a,i);continue
    }
    const hand=p.hand.findIndex(c=>handOK(p,c)&&total(p)+c.v<=p.limit)
    if(hand>=0&&total(p)<standAt)step('hand',hand)
    else if(!room(p)||bust(p)||total(p)===p.limit||bust(q)&&total(p)>0||q.stood&&total(p)>=total(q)||!q.stood&&total(p)>=standAt)step('stand')
    else step('hit')
   }
  }else if(g.phase==='mark')step('select',0)
  else if(g.phase==='reward'){
   const i=g.offers.slice(0,3).findIndex(c=>c.foil||['ace','blank','scratch','all','hermit','sweep','blood','magic','gerald'].includes(c.id)||c.ace===1)
   step(i<0?'skip':'pick',i)
  }else if(g.phase==='tarot'){
   const i=g.offers.findIndex((_,j)=>!g.revealed.includes(j))
   if(i>=0)step('turn',i)
   else step('pick',Math.max(0,g.offers.findIndex(c=>['empress','hermit','emperor','pope','rstrength','star','sun'].includes(c.id))))
  }else if(events[g.phase]){
   const i=g.offers?.findIndex(c=>c&&['ace','blank','scratch','all','blood','magic','gerald'].includes(c.id))
   if(['four','eight','found'].includes(g.phase)&&i>=0&&g.money>=g.price)step('buy',i)
   else if(g.phase==='inn'){
    const paid=g.money>=65,hp=g.hp
    step('rest',paid?2:0)
    // Experiment only: emulate a stronger or cheaper paid night without touching the shipped table.
    if(paid&&m.run.phase!=='inn'){
     if(innHeal)m.run.hp=Math.min(m.run.max,m.run.hp+innHeal-15)
     if(innPrice)m.run.money+=65-innPrice
    }
    inn.push({depth:g.depth,paid,from:hp,to:m.run.hp})
   }
   else step('leave')
  }else{
   const i=g.options.findIndex(k=>['ankh','medal','milk','shoe','blue','squirrel','inn','four','eight'].includes(k))
   step('pick',g.phase==='route'&&g.options.length>1?(g.depth===1?seed%2:(seed>>1)%2):Math.max(0,i))
  }
 }
 throw Error('Run did not end: '+seed+' '+m.run.phase+' '+m.run.log.slice(-6))
}
export function summarize(rows){
 const tally=f=>rows.reduce((counts,r)=>{const k=f(r);counts[k]=(counts[k]||0)+1;return counts},{})
 const lost=rows.filter(r=>r.result==='lost'),sum=(a,f)=>a.reduce((n,r)=>n+f(r),0),per=(n,a=lost)=>+(n/Math.max(1,a.length)).toFixed(1)
 const reach=d=>rows.filter(r=>r.enter[d]).length
 return {wins:rows.length-lost.length,winSeeds:rows.filter(r=>r.result==='won').map(r=>r.seed),finish:tally(r=>r.finish),
  reachDepth:[1,2,3,4,5].map(reach).join(' '),bossReached:rows.filter(r=>r.result==='won'||r.depth===5&&r.spot.endsWith('boss')||r.depth===6).length,
  tavern:tally(r=>r.depth===1&&r.result==='lost'?r.spot:'later'),
  // Health lost per defeated run, by source.
  lossPerDefeat:{overLimitRound:per(sum(lost,r=>r.loss.bust)),lostWithinLimit:per(sum(lost,r=>r.loss.loss)),effects:per(sum(lost,r=>r.loss.effect)),events:per(sum(lost,r=>r.loss.event))},
  healPerDefeat:{battle:per(sum(lost,r=>r.gain.battle)),events:per(sum(lost,r=>r.gain.event))},shieldPerDefeat:per(sum(lost,r=>r.absorbed)),
  chipsLeftAtDefeat:per(sum(lost,r=>r.money)),paidInn:sum(rows,r=>r.inn.filter(x=>x.paid).length),freeInn:sum(rows,r=>r.inn.filter(x=>!x.paid).length),
  hpEnteringDepth2:per(sum(rows.filter(r=>r.enter[2]),r=>r.enter[2].hp),rows.filter(r=>r.enter[2]))}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const arg=k=>+(process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]||0)
 const count=+(process.argv[2]||2048),from=+(process.argv[3]||1),seeds=Array.from({length:count},(_,i)=>from+i)
 const innHeal=arg('inn-heal'),innPrice=arg('inn-price')
 console.log(JSON.stringify({seeds:from+'..'+(from+count-1),innHeal:innHeal||15,innPrice:innPrice||65}))
 const policies={stand17:{standAt:17},stand15:{standAt:15},guarded:{policy:'guarded'}}
 const out={}
 for(const [name,o] of Object.entries(policies)){
  out[name]=seeds.map(seed=>play(seed,{...o,innHeal,innPrice}))
  console.log(name,JSON.stringify(summarize(out[name])))
 }
 const won=k=>new Set(out[k].filter(r=>r.result==='won').map(r=>r.seed))
 console.log(JSON.stringify({sharedWins:{'17&15':[...won('stand17')].filter(s=>won('stand15').has(s)).length,'17&guarded':[...won('stand17')].filter(s=>won('guarded').has(s)).length,'15&guarded':[...won('stand15')].filter(s=>won('guarded').has(s)).length}}))
 if(process.argv.includes('--check')){
  const sample={limit:21,table:[plain('A'),plain(9)],draw:[plain(9),plain('A'),{...plain(10),foil:true},{...plain(10),handy:true}]}
  assert.deepEqual(hitCounts(sample),{over:0,hand:2,size:4})
  sample.table=[plain(10),plain(10)]
  assert.deepEqual(hitCounts(sample),{over:1,hand:2,size:4})
  assert.deepEqual(hitCounts({...sample,draw:[]}),{over:0,hand:0,size:0})
  // Four regional clears and mid-run restore of the shipped baseline policy.
  const regions={388:'hope',1493:'despair',18:'apathy',723:'anxiety'}
  for(const [seed,region] of Object.entries(regions)){
   const a=play(+seed,{}),b=play(+seed,{restore:true})
   assert.equal(a.result,'won');assert.equal(a.region,region)
   assert.deepEqual([b.result,b.region,b.foes,b.step],[a.result,a.region,a.foes,a.step])
  }
  const a=play(7,{policy:'guarded'}),b=play(7,{policy:'guarded',restore:true})
  assert.deepEqual([b.result,b.region,b.foes,b.step,b.loss],[a.result,a.region,a.foes,a.step,a.loss])
  console.log('seeds 388 1493 18 723 clear and restore OK')
 }
}
