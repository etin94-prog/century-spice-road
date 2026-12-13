// Deterministic playthrough using only public game actions. No board fixtures.
import assert from 'node:assert/strict'
import * as R from '../dist/passant-run.mjs'
import * as C from '../dist/passant-chess.mjs'
const g=R.create({seed:Number(process.argv[2]||1),setup:4,level:0})
const worth=(p)=>C.value(p)+(p?.t==='P'?1:0)
const tie={seed:1}
let avoid=new Set()
const key=(b,m)=>b.turn+"/"+m.i+"/"+m.j
function choose(b){
 let best=-Infinity,answer
 for(const m of C.legal(b,1)){
  if(avoid.has(key(b,m)))continue
  const n=C.move(b,m),check=C.check(n,-1),replies=C.legal(n,-1)
  if(!replies.length&&check||C.cleared(n))return m
  const risk=Math.max(0,...replies.map(r=>worth(n.a[r.take??r.j])))
  const gain=n.score-b.score+(m.up?9:0)
  const score=(n.fallen===-1?100:0)+gain-risk*.85+(check&&!process.argv.includes('--material')?2+b.streak:0)+(b.a[m.i].t==='P'?.15:0)-(!replies.length?40:0)+C.rand(tie,100)/200
  if(score>best){best=score;answer=m}
 }
 return answer
}
function shopping(){
 for(let pass=0;pass<4;pass++){
  const ranked=g.stock.map((o,i)=>({o,i,v:!o?0:o.type==='piece'?R.info(o)[1]:o.type==='coin'&&o.id==='queen'?9:o.type==='badge'&&['income','bank','bounty','medic','frost','check','dragon','mineNow','hunter','duke'].includes(o.id)?10:0})).sort((a,b)=>b.v-a.v)
  for(const {o,i,v} of ranked)if(v>=3&&!R.reason(g,o))R.buy(g,i)
  if(g.money<=g.roll+4)break
  R.reroll(g)
 }
 R.select(g)
}
const finishes={},rounds=[]
for(let matches=0;matches<30&&g.phase!=='win';matches++){
 avoid=new Set();assert.ok(R.start(g,'standard'))
 if(g.b.side===1&&g.b.coins.includes('queen')){
  const i=g.b.a.findIndex(p=>p?.s===1&&p.t==='P')
  if(i>=0)R.act(g,{coin:g.b.coins.indexOf('queen'),i})
 }
 for(let step=0;step<410&&!g.result;step++){
  if(g.b.side===-1)R.reply(g)
  else{
   const m=choose(g.b)
   if(!m&&g.history.length&&g.b.undos){R.undo(g);continue}
   assert.ok(m);avoid.add(key(g.b,m));assert.ok(R.act(g,m))
  }
  if(R.lost(g)&&g.history.length&&g.b.undos)R.undo(g)
 }
 console.log(g.round+1,g.result,g.b.turn+' turns','$'+g.b.money)
 assert.ok(g.result)
 assert.ok(!R.lost(g))
 rounds.push({round:g.round+1,turns:g.b.turn,result:g.result,goal:g.b.goal,score:g.b.score,hold:g.b.hold,badges:g.b.badges})
 finishes[g.result]=(finishes[g.result]||0)+1
 const restored=JSON.parse(JSON.stringify(g))
 R.settle(restored)
 R.settle(g)
 assert.deepEqual(JSON.parse(JSON.stringify(restored)),JSON.parse(JSON.stringify(g)),'settlement after restore')
 if(g.phase==='shop')shopping()
}
assert.equal(g.phase,'win')
assert.equal(g.wins,15)
console.log({finishes})
if(process.argv.includes('--report'))console.log(JSON.stringify(rounds))
