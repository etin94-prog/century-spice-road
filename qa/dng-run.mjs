import assert from 'node:assert/strict'
import {profile,begin,act,events} from '../dist/dng-world.mjs'
import {total,bust} from '../dist/dng-cards.mjs'
import {handOK,room} from '../dist/dng-battle.mjs'
// No state overrides. The player sees the table, hand and visible offers only.
function play(seed,standAt=17,restore=false){
 let previous
 let round='',moves=0
 let m=profile();begin(m,'H',0,seed)
 for(let step=0;step<12000;step++){
  if(restore)m=JSON.parse(JSON.stringify(m))
  const g=m.run
  if(['won','lost'].includes(g.phase)){
   const p=g.b?.sides[0]
   return {seed,result:g.phase,region:g.region,foes:g.won,step,previous,depth:g.depth,
    finish:g.phase==='won'?'win':!p?'event':bust(p)?'battleOverLimit':'battleWithinLimit'}
  }
  previous=g.phase
  if(g.phase==='battle'){
   const b=g.b,[p,q]=b.sides
   assert.ok(Number.isFinite(total(p))&&Number.isFinite(total(q)))
   if(b.pending)act(m,'target',b.pending.options[0].key)
   else if(b.result)act(m,'next')
   else if(b.turn)act(m,'cpu')
   else{
    const now=g.won+'-'+b.round
    if(now!==round){round=now;moves=0}
    if(++moves>24){act(m,'stand');continue}
    const hand=p.hand.findIndex(c=>handOK(p,c)&&total(p)+c.v<=p.limit)
    if(hand>=0&&total(p)<standAt)act(m,'hand',hand)
    else if(!room(p)||bust(p)||total(p)===p.limit||bust(q)&&total(p)>0||q.stood&&total(p)>=total(q)||!q.stood&&total(p)>=standAt)act(m,'stand')
    else act(m,'hit')
   }
  }else if(g.phase==='mark')act(m,'select',0)
  else if(g.phase==='reward'){
   const i=g.offers.slice(0,3).findIndex(c=>c.foil||['ace','blank','scratch','all','hermit','sweep','blood','magic','gerald'].includes(c.id)||c.ace===1)
   act(m,i<0?'skip':'pick',i)
  }else if(g.phase==='tarot'){
   const i=g.offers.findIndex((_,j)=>!g.revealed.includes(j))
   if(i>=0)act(m,'turn',i)
   else act(m,'pick',Math.max(0,g.offers.findIndex(c=>['empress','hermit','emperor','pope','rstrength','star','sun'].includes(c.id))))
  }else if(events[g.phase]){
   const i=g.offers?.findIndex(c=>c&&['ace','blank','scratch','all','blood','magic','gerald'].includes(c.id))
   if(['four','eight','found'].includes(g.phase)&&i>=0&&g.money>=g.price)act(m,'buy',i)
   else if(g.phase==='inn')act(m,'rest',g.money>=65?2:0)
   else act(m,'leave')
  }else{
   const i=g.options.findIndex(k=>['ankh','medal','milk','shoe','blue','squirrel','inn','four','eight'].includes(k))
   act(m,'pick',g.phase==='route'&&g.options.length>1?(g.depth===1?seed%2:(seed>>1)%2):Math.max(0,i))
  }
 }
 throw Error('Run did not end: '+seed+' '+m.run.phase+' '+m.run.log.slice(-6))
}
const runs=Array.from({length:Number(process.argv[2]||2048)},(_,i)=>play(i+1))
const wins=runs.filter(r=>r.result==='won')
console.log({runs:runs.length,wins:wins.length,examples:['hope','despair','apathy','anxiety'].map(k=>wins.find(r=>r.region===k))})
assert.ok(wins.length)
if(process.argv.includes('--compare')){
 for(const seed of [1,124,1493,18,723]){
  if(seed<=runs.length)assert.deepEqual(play(seed,17,true),runs[seed-1],'restore seed '+seed)
 }
 const summarize=rows=>{
  const tally=key=>rows.reduce((counts,r)=>{counts[r[key]]=(counts[r[key]]||0)+1;return counts},{})
  return {finish:tally('finish'),depth:tally('depth'),lastPhase:tally('previous')}
 }
 const alternate=runs.map(r=>play(r.seed,15))
 console.log(JSON.stringify({stand17:summarize(runs),stand15:summarize(alternate),
  only17:runs.filter((r,i)=>r.result==='won'&&alternate[i].result==='lost').length,
  only15:alternate.filter((r,i)=>r.result==='won'&&runs[i].result==='lost').length}))
}
