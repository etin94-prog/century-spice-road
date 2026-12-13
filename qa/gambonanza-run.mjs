import assert from 'node:assert/strict'
import * as R from '../dist/gambonanza-engine.mjs'
import {prices} from '../dist/gambonanza-data.mjs'

function shop(g){
 const preferred=['love','bride','gambler','zen','chrys','recruit','coconut','ghost','hour','diver','falling','mirror','key','discount','catapult','watch','dungeon','stallion','musk','ludo','backup','grave','banana','rage','protector','life','chrono','survivor','jump','porter']
 const priority=id=>preferred.includes(id)?preferred.indexOf(id):999
 for(const id of [...g.cards])if(priority(id)===999)R.sell(g,id)
 const buy=(i)=>R.trade(g,'buy',i)
 for(let n=0;n<5;n++){
  const best=g.grave.reduce((j,t,i)=>prices[t]>(prices[g.grave[j]]||0)?i:j,-1)
  if(best>=0&&(prices[g.grave[best]]>=7||R.own(g).length<=2)&&R.reviveCost(g)<=12)R.trade(g,'revive',best)
  for(const [i,o] of g.offers.entries()){
   if(o.kind==='piece'&&('QR'.includes(o.t)||R.own(g).length<4))buy(i)
   if(o.kind==='card'&&preferred.includes(o.id)&&!o.sold){
    const worst=[...g.cards].sort((a,b)=>priority(b)-priority(a))[0]
    if(g.cards.length>=R.slots(g)&&priority(worst)>priority(o.id)&&g.cash+R.cardValue(g,worst)>=R.price(g,o.cost))R.sell(g,worst)
    buy(i)
   }
   if(o.kind==='capsule'&&buy(i)){
    const id=preferred.find(k=>g.pending.choices.includes(k))
    R.token(g,id||'pass')
   }
   if(o.kind==='slot'&&R.own(g).length<3&&buy(i)){
    R.token(g,'spin');R.token(g,[...g.pending.reels].sort((a,b)=>prices[b]-prices[a])[0])
   }
   if(o.kind==='pin'&&g.cash>=20&&buy(i)){
    R.token(g,0.5);R.token(g,'place')
    const cells=R.squares(g).filter(j=>!g.tiles[j])
    R.token(g,cells[Math.floor(cells.length/2)]??0)
   }
  }
  if(g.limit<9&&R.own(g).length>R.cap(g))R.trade(g,'upgrade')
  if(g.cash<=(R.own(g).length<3?6:17)||!R.trade(g,'reroll'))break
 }
 R.leave(g)
}
function arrange(g){
 const team=R.own(g).sort((a,b)=>prices[b.t]-prices[a.t]).slice(0,R.cap(g))
 const cells=R.squares(g).filter(i=>i>=3*g.w)
 for(const p of team){
  let best=-Infinity,target
  for(const i of cells){
   if(g.tiles[i]==='curse')continue
   const previous=p.pos,q=R.at(g,i)
   if(q)q.pos=previous
   p.pos=i
   const captures=R.moves(g,p).map(j=>R.at(g,j)).filter(Boolean)
   const score=captures.reduce((s,e)=>s+prices[e.t],0)-R.enemies(g).filter(e=>R.moves(g,e).includes(i)).length*5+(i<4*g.w?1:0)
   p.pos=previous
   if(q)q.pos=i
   if(score>best){best=score;target=i}
  }
  if(target!==undefined){R.place(g,p,target);cells.splice(cells.indexOf(target),1)}
 }
 R.start(g)
}
function bestAction(g,warningCost){
 let best=-Infinity,choice
 const candidates=R.own(g).flatMap(p=>R.targets(g,p).map(i=>[p.id,i]))
 if(R.canWait(g))candidates.push([null,null])
 for(const action of candidates){
  const next=structuredClone(g)
  assert.ok(R.act(next,...action))
  while(next.pending)R.promote(next,'Q')
  let score=next.phase==='lost'?-10000:next.phase==='setup'?-5000:next.phase==='reward'||next.phase==='clear'?10000:0
  score+=R.own(next).reduce((sum,p)=>sum+prices[p.t]+(p.pos===null?0:1),0)
  score-=R.enemies(next).reduce((sum,p)=>sum+prices[p.t]+3+(p.freeze?2:0),0)
  score+=next.cash*0.08-Math.min(6,next.turn)*0.002
  if(next.phase==='battle')score+=Math.min(4,R.stock(next).length)*0.3
  for(const p of R.army(next)){
   if(next.warning.includes(p.pos))score-=prices[p.t]*warningCost
   score+=R.moves(next,p).length*0.03
   if(p.t==='P')score+=(4-Math.floor(p.pos/next.w))*0.6
  }
  if(next.phase==='battle'&&!next.crumbling&&next.turn>35)score-=next.quiet
  if(score>best){best=score;choice=action}
 }
 assert.ok(choice,'no usable action at game '+g.game)
 return choice
}
export function play(seed,report,warningCost=0.6){
 const g=R.newRun(0,seed)
 for(let actions=0;actions<2500;actions++){
  assert.ok(Number.isFinite(g.cash)&&g.cash>=0)
  assert.equal(new Set(g.units.filter(p=>p.pos!==null).map(p=>p.pos)).size,g.units.length-R.stock(g).length)
  if(report&&['reward','clear'].includes(g.phase))report.push({won:g.won,cash:g.cash,stock:R.stock(g).length,...g.reward})
  if(g.phase==='clear'||g.phase==='lost')return {seed,won:g.won,phase:g.phase,actions,reason:g.reason}
  if(g.phase==='wheel')R.spin(g)
  else if(g.phase==='setup')arrange(g)
  else if(g.phase==='reward'){
   const restored=JSON.parse(JSON.stringify(g))
   R.shop(restored);R.shop(g)
   assert.deepEqual(JSON.parse(JSON.stringify(restored)),JSON.parse(JSON.stringify(g)),'shop after restore')
  }
  else if(g.phase==='shop')shop(g)
  else if(g.pending)R.promote(g,'Q')
  else{
   assert.ok(R.act(g,...bestAction(g,warningCost)))
  }
 }
 throw Error('run did not finish '+seed)
}
if(process.argv[1]?.endsWith('gambonanza-run.mjs')){
 // Seed 27 clears with this bot since settlement clears collapsed squares (2026-12-07); seed 15 no longer does.
 const report=[]
 const result=play(Number(process.argv[2]||27),report)
 if(process.argv.includes('--report'))console.log(JSON.stringify(report))
 if(!process.argv[2])assert.equal(result.phase,'clear')
 console.log(result)
 if(process.argv.includes('--compare'))console.log({avoidCollapse:play(result.seed,null,1.2)})
}
