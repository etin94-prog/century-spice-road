// P3 strategy comparison for Gambonanza. QA only: the game modules are imported, never edited.
// node qa/gambonanza-p3.mjs [count=20] [firstSeed=1] [--policy=name] [--reward=+n] [--pieceprice=T:n] [--check]
// Policies read the board, the shop shelf, the warning squares and cash. No future RNG:
// moves are scored on a copy of the board without running the opponent or the next turn.
import assert from 'node:assert/strict'
import * as R from '../dist/gambonanza-engine.mjs'
import {prices} from '../dist/gambonanza-data.mjs'
import {rewardByRound,pieceWeights} from '../dist/gambonanza-balance.mjs'
const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),count=nums[0]||20,first=nums[1]||1
// One-variable experiments. Supply: every stage prize +n. Price: one piece type on the shelf.
if(flag('reward'))rewardByRound.forEach((v,i)=>rewardByRound[i]=v+Number(flag('reward')))
// Supply: one shelf weight, e.g. --pieceweight=P:0.5 (E4-P3b).
if(flag('pieceweight')){const[t,n]=flag('pieceweight').split(':');assert(t in pieceWeights.shop);pieceWeights.shop[t]=+n}
if(flag('pieceprice')){const[t,n]=flag('pieceprice').split(':');assert(prices[t]);prices[t]=+n}
const preferred=['love','bride','gambler','zen','chrys','recruit','coconut','ghost','hour','diver','falling','mirror','key','discount','catapult','watch','dungeon','stallion','musk','ludo','backup','grave','banana','rage','protector','life','chrono','survivor','jump','porter']
const priority=id=>preferred.includes(id)?preferred.indexOf(id):999
export const policies={
 capture:{warning:0.6},                              // baseline: material and captures
 avoid:{warning:1.2},                                // same shop, stays off warned squares
 gambit:{warning:0.6,cardsFirst:true},               // cards and capsules before pieces, keeps every card
 reserve:{warning:0.6,piecesFirst:true},             // every piece, slot machine and unit-limit upgrade first
 interest:{warning:0.6,floor:25}                     // keeps $25 (max interest) from game 6 on
}
function shop(g,pol,m){
 m.shops++;m.shopCash+=g.cash
 const floor=()=>pol.floor&&g.game>5?pol.floor:0
 const can=cost=>!floor()||g.cash-R.price(g,cost)>=floor() // without a floor the engine itself refuses what cannot be paid
 if(!pol.cardsFirst)for(const id of [...g.cards])if(priority(id)===999)R.sell(g,id)
 const buy=(i,key)=>{const ok=R.trade(g,'buy',i);if(ok)m[key]++;return ok}
 for(let n=0;n<5;n++){
  const best=g.grave.reduce((j,t,i)=>prices[t]>(prices[g.grave[j]]||0)?i:j,-1)
  // E4: a shelf tag "출전 한도 충족" on pieces once the roster reaches the lineup cap (+ tag slack). A reader skips non-queen pieces.
  const full=()=>pol.tag!=null&&R.own(g).length>=R.cap(g)+pol.tag
  const wantRevive=full()&&prices[g.grave[best]]<9?false:pol.piecesFirst?best>=0:best>=0&&(prices[g.grave[best]]>=7||R.own(g).length<=2)
  if(wantRevive&&R.reviveCost(g)<=12&&g.cash-R.reviveCost(g)>=floor()&&R.trade(g,'revive',best))m.revives++
  const order=[...g.offers.entries()]
  if(pol.cardsFirst)order.sort((a,b)=>Number(b[1].kind==='card'||b[1].kind==='capsule')-Number(a[1].kind==='card'||a[1].kind==='capsule'))
  if(full())order.sort((a,b)=>Number(b[1].kind==='card'||b[1].kind==='capsule')-Number(a[1].kind==='card'||a[1].kind==='capsule'))
  else if(pol.piecesFirst)order.sort((a,b)=>Number(b[1].kind==='piece'||b[1].kind==='slot')-Number(a[1].kind==='piece'||a[1].kind==='slot'))
  for(const [i,o] of order){
   if(o.sold||!can(o.cost))continue
   if((o.kind==='piece'&&o.t!=='Q'||o.kind==='slot')&&full())continue
   if(o.kind==='piece'&&(pol.piecesFirst||'QR'.includes(o.t)||R.own(g).length<4)&&!(pol.cardsFirst&&R.own(g).length>=4&&!'Q'.includes(o.t)))buy(i,'pieces')
   if(o.kind==='card'&&(preferred.includes(o.id)||pol.cardsFirst)&&!o.sold&&!(pol.piecesFirst&&g.cash<20&&!full())){
    const worst=[...g.cards].sort((a,b)=>priority(b)-priority(a))[0]
    if(g.cards.length>=R.slots(g)&&priority(worst)>priority(o.id)&&g.cash+R.cardValue(g,worst)>=R.price(g,o.cost))R.sell(g,worst)
    buy(i,'cards')
   }
   if(o.kind==='capsule'&&!(pol.piecesFirst&&g.cash<20&&!full())&&buy(i,'cards')){
    const id=preferred.find(k=>g.pending.choices.includes(k))
    R.token(g,id||(pol.cardsFirst?g.pending.choices[0]:'pass'))
    if(g.pending)R.token(g,'pass')
   }
   if(o.kind==='slot'&&(pol.piecesFirst||R.own(g).length<3)&&buy(i,'pieces')){
    R.token(g,'spin');R.token(g,[...g.pending.reels].sort((a,b)=>prices[b]-prices[a])[0])
   }
   if(o.kind==='pin'&&g.cash>=20&&buy(i,'pins')){
    R.token(g,0.5);R.token(g,'place')
    const cells=R.squares(g).filter(j=>!g.tiles[j])
    R.token(g,cells[Math.floor(cells.length/2)]??0)
   }
  }
  if(g.limit<9&&(pol.piecesFirst?R.own(g).length>=R.cap(g):R.own(g).length>R.cap(g))&&g.cash-R.upgradeCost(g)>=floor()&&R.trade(g,'upgrade'))m.upgrades++
  const stop=pol.cardsFirst?10:R.own(g).length<3?6:17
  if(g.cash<=stop+floor()||!R.trade(g,'reroll'))break
  m.rerolls++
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
 // Selling the porter lowers the unit limit: bench (or, with a full reserve, sell) the cheapest extra pieces.
 for(const p of R.army(g).sort((a,b)=>prices[a.t]-prices[b.t])){
  if(R.army(g).length<=R.cap(g))break
  if(!R.place(g,p,null))R.sell(g,p.id)
 }
 R.start(g)
}
// Public evaluation only. The bot moves its own piece on a copy of the board and weighs the
// opponent's legal captures there. It never runs R.act ahead, so the opponent AI's choice,
// the next warning squares and gambit chances stay unseen until the move is committed.
function bestAction(g,warningCost){
 const falling=new Set([...g.warning,...(g.delayedFalls||[])])
 let best=-Infinity,choice
 const candidates=R.own(g).flatMap(p=>R.targets(g,p).map(i=>[p.id,i]))
 if(R.canWait(g))candidates.push([null,null])
 for(const action of candidates){
  const [id,i]=action,p=id===null?null:g.units.find(q=>q.id===id)
  const victim=p?R.at(g,i):null
  let units=g.units
  if(p){
   const promotes=p.t==='P'&&i<g.w
   const moved={...p,pos:i,t:promotes?'Q':p.t}
   units=g.units.filter(q=>q!==victim).map(q=>q===p?moved:q)
  }
  const position={...g,units},mine=R.own(position),foes=R.enemies(position)
  if(victim&&!foes.length){best=Infinity;choice=action;break}
  let score=mine.reduce((sum,q)=>sum+prices[q.t]+(q.pos===null?0:1),0)
  score-=foes.reduce((sum,q)=>sum+prices[q.t]+3+(q.freeze?2:0),0)
  score+=Math.min(4,R.stock(position).length)*0.3-(p?0:R.waitCost(g)*0.08)
  // Worst immediate capture the opponent could answer with, from public geometry.
  let worst=0
  for(const e of foes)for(const j of R.moves(position,e)){
   const target=R.at(position,j)
   if(!target||target.enemy)continue
   const after={...position,units:position.units.filter(q=>q!==target).map(q=>q===e?{...e,pos:j}:q)}
   const defended=R.army(after).some(q=>R.moves(after,q).includes(j))
   worst=Math.max(worst,prices[target.t]-(defended?prices[e.t]*0.7:0))
  }
  score-=worst*0.9
  for(const q of R.army(position)){
   if(falling.has(q.pos))score-=prices[q.t]*warningCost
   score+=R.moves(position,q).length*0.03
   if(q.t==='P')score+=(4-Math.floor(q.pos/g.w))*0.6
  }
  if(!victim&&!g.crumbling&&g.turn>35)score-=g.quiet+1
  if(score>best){best=score;choice=action}
 }
 assert.ok(choice,'no usable action at game '+g.game)
 return choice
}
// Oracle for reaching end states in P4 checks only (25-win ending, payouts after it). It runs
// R.act on a copy and therefore sees the opponent's reply and the next warning squares, so its
// results are never used for strategy or difficulty numbers.
function oracleAction(g,warningCost){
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
// One committed action, with the pieces that left the board sorted by cause.
function step(g,action,m){
 const before=new Map(g.units.map(p=>[p.id,{...p}])),danger=new Set([...g.warning,...(g.delayedFalls||[])]),game=g.game,turn=g.turn,caps=g.captures||0
 const mover=before.get(action[0]),victim=action[1]===null?null:[...before.values()].find(p=>p.pos===action[1])
 if(mover&&mover.pos===null)m.deployed++
 assert.ok(R.act(g,...action))
 while(g.pending&&g.phase==='battle')R.promote(g,'Q')
 if(g.game!==game||g.turn<=turn)return // stalemate restore: the position was rolled back to the checkpoint
 const now=new Set(g.units.map(p=>p.id)),delta=(g.captures||0)-caps
 // A capture is counted only when my moving piece lands on an enemy. Collapsed enemies are not captures.
 if(delta!==Number(!!victim?.enemy))m.captureMismatch++
 m.captures+=delta
 let foes=0
 for(const [id,p] of before){
  if(now.has(id))continue
  if(p.enemy){foes++;continue}
  if(p.phantom&&['reward','clear'].includes(g.phase))m.lostPhantom++
  else if(p.pos===null)m.lostReserve++
  else if(g.holes.includes(p.pos)||danger.has(p.pos)&&!g.captured)m.lostCollapse++
  else m.lostCapture++
 }
 m.foesOther+=Math.max(0,foes-delta)
}
export function play(seed,name='capture',cap=1500,inspect,oracle=false){
 const at=name.indexOf('@'),tag=at<0?null:+name.slice(at+1);if(at>=0)name=name.slice(0,at)
 const pick=p=>tag==null?p:{...p,tag}
 const pol=pick(name==='mixed'?policies.avoid:name==='pivot'?policies.reserve:policies[name]),g=R.newRun(0,seed)
 const m={shops:0,shopCash:0,pieces:0,cards:0,pins:0,revives:0,upgrades:0,rerolls:0,deployed:0,captures:0,captureMismatch:0,foesOther:0,lostCapture:0,lostCollapse:0,lostReserve:0,lostPhantom:0,interest:0,rewardCaptures:0,prize:0,restore:0}
 for(let actions=0;actions<cap;actions++){
  inspect?.(g)
  assert.ok(Number.isFinite(g.cash)&&g.cash>=0)
  // Count forced crumble starts independently of the run outcome.
  if(g.phase==='battle'&&g.turn===R.crumbleLimit(g)&&g.crumbling&&!g.holes.length&&!g.pending)m.longGames=(m.longGames||0)+1
  if(g.phase==='battle'&&g.turn>400)return{seed,won:g.won,phase:'stalled',game:g.game,actions,reason:'400턴 넘게 끝나지 않음',m,g}
  if(g.phase==='clear'||g.phase==='lost')return{seed,won:g.won,phase:g.phase,game:g.game,actions,reason:g.reason,m}
  if(g.phase==='wheel')R.spin(g)
  else if(g.phase==='setup')arrange(g)
  else if(g.phase==='reward'){
   m.interest+=g.reward.interest;m.rewardCaptures+=g.reward.captures;m.prize+=g.reward.prize
   const restored=JSON.parse(JSON.stringify(g))
   R.shop(restored);R.shop(g)
   assert.deepEqual(JSON.parse(JSON.stringify(restored)),JSON.parse(JSON.stringify(g)),'shop after restore')
   m.restore++
  }
  else if(g.phase==='shop')shop(g,name==='mixed'&&R.own(g).length<R.cap(g)?pick(policies.reserve):name==='pivot'&&g.game>5?pick(policies.gambit):pol,m)
  else if(g.pending)R.promote(g,'Q')
  else step(g,(oracle?oracleAction:bestAction)(g,pol.warning),m)
 }
 throw Object.assign(Error('run did not finish '+seed+' · game '+g.game+' turn '+g.turn+' phase '+g.phase+' own '+R.own(g).length+' foes '+R.enemies(g).length+' cash '+g.cash+' draws '+g.draws),{g})
}
const main=process.argv[1]?.endsWith('gambonanza-p3.mjs')
if(main&&args.includes('--check')){
 // The recorded 25-win sample, the reward → shop restore on every stage, and capture accounting.
 // Recorded with the public-information bot (no look-ahead into the opponent or the next turn).
 for(const [seed,name,won] of [[32,'capture',13],[15,'avoid',19]]){
  const r=play(seed,name)
  assert.equal(r.phase,'lost');assert.equal(r.won,won);assert.equal(r.m.restore,won)
  assert.equal(r.m.captureMismatch,0,'collapse counted as capture')
  console.log(name,'seed',seed,r.won,'wins',r.actions,'actions · captures',r.m.captures,'· enemies removed otherwise',r.m.foesOther)
 }
 console.log('gambonanza-p3 check OK');process.exit(0)
}
const only=flag('policy')
for(const name of main?Object.keys(policies).filter(n=>!only||n===only):[]){
 const t={policy:name,runs:count,clear:0,wins:0,lostAt:{},reasons:{},seeds:[]},sum={}
 for(let i=0;i<count;i++){
  const r=play(first+i,name)
  if(r.phase==='clear'){t.clear++;t.seeds.push(r.seed)}else{const st=Math.floor((r.game-1)/5)+1;t.lostAt[st]=(t.lostAt[st]||0)+1;t.reasons[r.reason]=(t.reasons[r.reason]||0)+1}
  t.wins+=r.won
  for(const[k,v]of Object.entries(r.m))sum[k]=(sum[k]||0)+v
 }
 const per=k=>+(sum[k]/count).toFixed(1)
 console.log(JSON.stringify({policy:name,runs:count,clear:t.clear,avgWins:+(t.wins/count).toFixed(1),lostAtStage:Object.entries(t.lostAt).map(([a,n])=>a+':'+n).join(' '),
  cashPerShop:+(sum.shopCash/Math.max(1,sum.shops)).toFixed(1),interest:per('interest'),prize:per('prize'),captureIncome:per('rewardCaptures'),
  pieces:per('pieces'),cards:per('cards'),revives:per('revives'),upgrades:per('upgrades'),rerolls:per('rerolls'),deployed:per('deployed'),
  lostCapture:per('lostCapture'),lostCollapse:per('lostCollapse'),lostReserve:per('lostReserve'),foesByCollapse:per('foesOther'),captureMismatch:sum.captureMismatch,longGames:sum.longGames||0,
  reasons:t.reasons,clearSeeds:t.seeds.join(' ')}))
}
