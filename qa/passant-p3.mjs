import {pathToFileURL} from 'node:url'
// P3 strategy comparison for Passant. QA only: the game modules are imported, never edited.
// node qa/passant-p3.mjs [count=20] [firstSeed=1] [--policy=name] [--level=n] [--badgeprice=id:n] [--check]
// Policies read the board, the score goal and the shop shelf through public actions only.
import assert from 'node:assert/strict'
import * as R from '../dist/passant-run.mjs'
import * as C from '../dist/passant-chess.mjs'
import {goods} from '../dist/passant-data.mjs'
const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),count=nums[0]||20,first=nums[1]||1
// One-variable experiment: the shop price of a single badge.
if(flag('badgeprice')){const[id,n]=flag('badgeprice').split(':');assert(goods.badge[id],'unknown badge '+id);goods.badge[id][1]=+n}
const liked=['income','bank','bounty','medic','frost','check','dragon','mineNow','hunter','duke']
export const policies={
 check:{check:1},                       // baseline: checks first, mate when available
 material:{check:0},                    // baseline --material: trades by value only
 score:{check:0,hold:6,risk:1.1},       // reach the score goal and keep it for two turns
 mate:{check:2,cage:.25},               // heavier check streaks, fewer black replies
 badges:{check:1,allBadges:true}        // baseline play, buys any badge before pieces
}
const worth=p=>C.value(p)+(p?.t==='P'?1:0)
const key=(b,m)=>b.turn+'/'+m.i+'/'+m.j
function choose(b,pol,tie,avoid,m){
 let best=-Infinity,answer
 const moves=C.legal(b,1)
 m.turns++;m.legal+=moves.length
 for(const mv of moves){
  if(avoid.has(key(b,mv)))continue
  // Chance effects (unstable, spectral, button …) are rolled on a stand-in seed, so the
  // bot weighs a plausible outcome without reading the run's real next roll.
  const n=C.move({...b,seed:Math.imul(b.turn+1,2654435761)>>>0},mv),check=C.check(n,-1),replies=C.legal(n,-1)
  if(!replies.length&&check||C.cleared(n))return mv
  // E5 naive: a player without the move preview only sees black's ordinary chess moves.
  const seen=pol.naive?replies.filter(r=>'PNBRQK'.includes(n.a[r.i]?.t)||pol.hint&&C.specialThreat(n,r.take??r.j)):replies
  const risk=Math.max(0,...seen.map(r=>worth(n.a[r.take??r.j])))
  const gain=n.score-b.score+(mv.up?9:0)
  const score=(n.fallen===-1?100:0)+gain-risk*(pol.risk??.85)+(check?pol.check*(2+b.streak):0)+(b.a[mv.i].t==='P'?.15:0)-(!replies.length?40:0)
   +(pol.hold&&n.score>=b.goal?pol.hold:0)-(pol.cage?replies.length*pol.cage:0)+C.rand(tie,100)/200
  if(score>best){best=score;answer=mv}
 }
 return answer
}
function shopping(g,pol,m){
 for(let pass=0;pass<4;pass++){
  const ranked=g.stock.map((o,i)=>({o,i,v:!o?0:o.type==='piece'?R.info(o)[1]:o.type==='coin'&&o.id==='queen'?9:o.type==='badge'&&(liked.includes(o.id)||pol.allBadges)?pol.allBadges?20:10:0})).sort((a,b)=>b.v-a.v)
  for(const {o,i,v} of ranked)if(v>=3&&!R.reason(g,o)){
   const cost=R.price(g,o)
   if(R.buy(g,i)){m.spent+=cost;if(o.type==='badge'){m.badgeBuys[o.id]=(m.badgeBuys[o.id]||0)+1;m.badgeSpent+=cost}else if(o.type==='piece')m.pieceSpent+=cost}
  }
  if(g.money<=g.roll+4)break
  R.reroll(g);m.rerolls++
  reload(g)
 }
 R.select(g)
}
const side=(b,s)=>b.a.filter(p=>p?.s===s&&C.normal(p)).length
// E5-P4a: with play.roundTrip set, the run goes through a JSON save before every step,
// as if the app were closed and reopened there.
const reload=g=>{if(!play.roundTrip)return;const c=JSON.parse(JSON.stringify(g));for(const k of Object.keys(g))delete g[k];Object.assign(g,c)}
export function play(seed,name='check',modes=[],maxRounds=15,level=0,inspect){
 const pol=policies[name],g=R.create({seed,setup:4,level,modes}),tie={seed:1}
 const m={turns:0,legal:0,spent:0,badgeSpent:0,pieceSpent:0,rerolls:0,badgeBuys:{},undos:0,holdFail:0,ownLost:0,foesTaken:0,restore:0,draws:0},finishes={},rounds=[]
 for(let matches=0;matches<40&&g.phase!=='win'&&g.wins<maxRounds;matches++){
  const avoid=new Set(),positions=new Set();assert.ok(R.start(g,'standard'))
  inspect?.(g)
  if(g.b.side===1&&g.b.coins.includes('queen')){
   const i=g.b.a.findIndex(p=>p?.s===1&&p.t==='P')
   if(i>=0)R.act(g,{coin:g.b.coins.indexOf('queen'),i})
  }
  const own0=side(g.b,1),foe0=side(g.b,-1)
  let hold=0
  for(let step=0;step<410&&!g.result;step++){
   reload(g)
   if(g.b.side===-1){
    R.reply(g)
    if(hold>0&&g.b.hold===0&&!g.result)m.holdFail++
    hold=g.b.hold
   }else{
    // Avoid cycling through the same moves in a long game. Keep undo history separate.
    const pos=g.b.a.map(p=>p?p.s+p.t:'').join(',')
    const seen=level&&g.b.turn>=80?new Set(avoid):avoid
    if(seen!==avoid)for(const move of C.legal(g.b,1)){
     if(positions.has(pos+'/'+move.i+'/'+move.j))seen.add(key(g.b,move))
    }
    const canUndo=g.history.length&&g.b.undos&&!g.b.badges.includes('forge')
    let mv=choose(g.b,pol,tie,seen,m)
    if(!mv&&seen!==avoid)mv=choose(g.b,pol,tie,avoid,m)
    if(!mv&&canUndo){R.undo(g);m.undos++;continue}
    // With no undo left, previously tried legal moves are still playable.
    if(!mv)mv=choose(g.b,pol,tie,new Set(),m)
    if(!mv){
     // No normal move: try only coins that the public rules allow as a rescue.
     const b=g.b
     for(const [coin,k] of b.coins.entries()){
      if(!C.rescueCoin(b,coin))continue
      for(const i of C.targets(b,k)){
       for(const j of ['jump','swap'].includes(k)?C.targets(b,k,i):[undefined]){
        const n=C.useCoin(b,coin,i,j)
        if(n&&(k!=='time'||C.legal(n,1).length)){mv={coin,i,j};break}
       }
       if(mv)break
      }
      if(mv)break
     }
    }
    assert(mv,'no ordinary move or rescue coin at seed '+seed)
    if(mv.coin!=null){assert(R.act(g,mv));m.rescue=(m.rescue||0)+1;continue}
    if(level)positions.add(pos+'/'+mv.i+'/'+mv.j)
    avoid.add(key(g.b,mv));assert.ok(R.act(g,mv))
   }
   if(R.lost(g)&&g.history.length&&g.b.undos&&!g.b.badges.includes('forge')){R.undo(g);m.undos++}
  }
  if(!g.result||R.lost(g))return{seed,phase:'lost',wins:g.wins,round:g.round+1,result:g.result||'미완료',finishes,rounds,m,g}
  m.ownLost+=Math.max(0,own0-side(g.b,1));m.foesTaken+=Math.max(0,foe0-side(g.b,-1))
  rounds.push({round:g.round+1,turns:g.b.turn,result:g.result,goal:g.b.goal,score:g.b.score,badges:g.b.badges})
  if(g.result==='무승부')m.draws++;else finishes[g.result]=(finishes[g.result]||0)+1
  const restored=JSON.parse(JSON.stringify(g))
  R.settle(restored);R.settle(g)
  assert.deepEqual(JSON.parse(JSON.stringify(restored)),JSON.parse(JSON.stringify(g)),'settlement after restore')
  m.restore++
  reload(g)
  if(g.phase==='shop')shopping(g,pol,m)
 }
 return{seed,phase:g.phase==='win'?'win':'open',wins:g.wins,round:g.round,finishes,rounds,m,g}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
if(args.includes('--check')){
 // The recorded 15-win path for both baseline policies.
 const a=play(1,'check');assert.equal(a.phase,'win');assert.equal(a.wins,15);assert.deepEqual(a.finishes,{'체크메이트':12,'점수 승리':3})
 const b=play(1,'material');assert.equal(b.phase,'win');assert.deepEqual(b.finishes,{'체크메이트':10,'점수 승리':5})
 const exhausted=play(31,'check')
 assert.notEqual(exhausted.result,'미완료')
 assert.notEqual(exhausted.phase,'open')
 // Undo returns the exact previous board.
 const g=R.create({seed:1,setup:4,level:0});R.start(g,'standard')
 const before=JSON.stringify(g.b),undos=g.b.undos,mv=C.legal(g.b,1)[0]
 assert.ok(undos>0);assert.ok(R.act(g,mv));R.undo(g)
 const after=JSON.parse(JSON.stringify(g.b));after.undos=undos
 assert.deepEqual(after,JSON.parse(before),'undo restores the board')
 // Checkmate-only rule: no score, check-streak, clear or stalemate wins.
 const mate=play(1,'check',['mate'],3)
 for(const r of mate.rounds)assert.ok(['체크메이트','왕 격파','무승부'].includes(r.result),'mate mode ended by '+r.result)
 console.log('passant-p3 check OK',JSON.stringify(a.finishes),JSON.stringify(b.finishes),'mate mode',mate.rounds.map(r=>r.result).join(' '))
 process.exit(0)
}
const only=flag('policy')
for(const name of Object.keys(policies).filter(n=>!only||n===only)){
 const t={win:0,wins:0,lostRound:{},fin:{},badge:{},winBadge:{},seeds:[]},sum={}
 for(let i=0;i<count;i++){
  const r=play(first+i,name,[],15,Number(flag('level')||0))
  if(r.phase==='win'){t.win++;t.seeds.push(r.seed);for(const k of r.g.badges)t.winBadge[k]=(t.winBadge[k]||0)+1}
  else t.lostRound[r.round]=(t.lostRound[r.round]||0)+1
  t.wins+=r.wins
  for(const[k,v]of Object.entries(r.finishes))t.fin[k]=(t.fin[k]||0)+v
  for(const[k,v]of Object.entries(r.m.badgeBuys))t.badge[k]=(t.badge[k]||0)+v
  for(const[k,v]of Object.entries(r.m))if(typeof v==='number')sum[k]=(sum[k]||0)+v
 }
 const per=k=>+(sum[k]/count).toFixed(1),top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,n])=>k+':'+n).join(' ')
 console.log(JSON.stringify({policy:name,runs:count,win:t.win,avgWins:+(t.wins/count).toFixed(1),lostAtRound:Object.entries(t.lostRound).map(([a,n])=>a+':'+n).join(' '),finishes:t.fin,
  legalPerTurn:+(sum.legal/Math.max(1,sum.turns)).toFixed(1),ownLost:per('ownLost'),foesTaken:per('foesTaken'),holdFail:per('holdFail'),undos:per('undos'),
  spent:per('spent'),badgeSpent:per('badgeSpent'),pieceSpent:per('pieceSpent'),rerolls:per('rerolls'),badgesBought:top(t.badge),winBadges:top(t.winBadge),winSeeds:t.seeds.join(' ')}))
}
}
