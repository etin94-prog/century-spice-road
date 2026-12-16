import {pathToFileURL} from 'node:url'
// P3 diagnosis for 집주인이 너무해. QA only: shipped rules and numbers stay as they are.
// node qa/landlord-p3.mjs [count=200] [firstSeed=1] [--floor=n] [--tokens=n] [--check]
// Policies read the bag, the three offers, cash, rent due and tokens. The next spin layout is never read.
import assert from 'node:assert/strict'
import {S,is} from '../dist/landlord-data.mjs'
import {fresh,spin,choose,due,pay,remove,reroll,endless,swap,removable} from '../dist/landlord-run.mjs'

const pairs=[['cat','milk'],['mouse','cheese'],['monkey','banana coconut'],['kid','candy gift pinata bubble'],['miner','ore bigOre'],['dwarf','beer wine'],['bear','honey'],['fish','bubble soap'],['punk','urn bigUrn tomb'],['key','box safe']]
const scores={
 // Long-term growth: adjacency partners first (the shipped QA player).
 growth(g,k){
  const d=S[k],has=list=>g.bag.some(s=>is(s.k,list))
  if(is(k,'sun rain bee')&&has('flower'))return k==='sun'?25:5
  if(k==='flower'&&has('sun rain bee'))return has('sun')?12:4
  if(k==='milk'&&has('cat')||k==='cheese'&&has('mouse')||k==='honey'&&has('bear'))return 6
  if(is(k,'money lucky remove item seven buff'))return 5
  if(is(k,'chef farmer beast geo diver fruitLady wild joker'))return 9
  if(is(k,'die five'))return k==='die'?2:3
  if(is(k,'voidGem voidFruit voidBeast'))return 4
  if(is(k,'hex thief'))return -2
  if(is(k,'diamondSuit spade heart club'))return 1+g.bag.filter(s=>is(s.k,'suits')).length*.8
  return d.v+(is(k,'rabbit wine')?1.5:0)
 },
 // Immediate income: the printed payout only, whatever is already in the bag.
 immediate(g,k){return is(k,'hex thief')?-2:S[k].v+(is(k,'money')?10:is(k,'die')?2:is(k,'five')?3:0)},
 // Create and consume: eaters and the things they break, then capsules, then printed payout.
 consume(g,k){
  const has=list=>g.bag.some(s=>is(s.k,list))
  for(const [eater,food] of pairs){
   if(k===eater)return has(food)?9:has(eater)?2:5
   if(is(k,food))return has(eater)?8:3
  }
  if(is(k,'money lucky remove item seven buff pinata golem doll'))return 5
  if(is(k,'hex thief'))return -2
  return S[k].v
 }
}
export function play(floor,seed,{draft='growth',prune=true,tokens=0,inspect,pruneBy,onRemove}={}){
 const score=draft==='bridge'?((g,k)=>g.paid<2?scores.immediate(g,k):scores.growth(g,k)):scores[draft],g=fresh(floor,seed),rent=[],stats={spins:0,income:0,removed:0,rerolls:0,skipped:0,picked:0,empty:0}
 // Experiment only: extra removal tokens at the start of the contract.
 g.remove+=tokens
 for(let step=0;step<900;step++){
  inspect?.(g)
  if(g.phase==='won'||g.phase==='lost'){
   const lost=Object.values(g.lost||{}).reduce((a,b)=>a+b,0)
   return {seed,won:g.phase==='won',paid:g.paid,turn:g.turn,rent,stats,destroyed:lost,bag:g.bag.length,tokensLeft:g.remove,g}
  }
  if(g.phase==='spin'){
   while(prune&&g.remove&&g.bag.length>=20&&!g.prints.includes('block')){
    // E2: pruneBy(g,s) ranks by what the contract has shown (lower = remove first); null = not a candidate.
    const rank=s=>pruneBy?pruneBy(g,s):score(g,s.k)
    const s=g.bag.filter(s=>removable(g,s)&&rank(s)!=null).sort((a,b)=>rank(a)-rank(b))[0]
    if(!s||(pruneBy?rank(s)>1:score(g,s.k)>1))break
    onRemove?.(g,s)
    const before=g.remove;remove(g,s.id);if(g.remove===before&&g.bag.includes(s))break
    stats.removed++
   }
   const cash=g.cash;spin(g);stats.spins++;stats.income+=g.cash-cash;stats.empty+=g.board.filter(x=>!x).length
  }else if(g.phase==='swap')swap(g)
  else if(g.phase==='rent'){
   rent.push({n:g.paid+1,turn:g.turn,cash:g.cash,due:due(g),bag:g.bag.length})
   const copy=JSON.parse(JSON.stringify(g))
   pay(copy);pay(g)
   assert.deepEqual(JSON.parse(JSON.stringify(copy)),JSON.parse(JSON.stringify(g)),'rent after restore')
  }else if(g.phase==='symbol'){
   const k=[...g.offers].sort((a,b)=>score(g,b)-score(g,a))[0]
   if(score(g,k)<3&&g.reroll>=1+Number(g.prints.includes('rerollCost'))){reroll(g);stats.rerolls++}
   else{
    const take=g.must||score(g,k)>=(g.bag.length<20?0:2.5)
    stats[take?'picked':'skipped']++;choose(g,take?k:null)
   }
  }else choose(g,g.offers.find(k=>['telescope','copy','ball','clock','wrap','pepperYellow','pepperGreen','luck','protractor','insurance'].includes(k))||g.offers[0])
 }
 throw Error('stuck '+seed)
}
export function summarize(rows){
 const mean=(a,f)=>a.length?+(a.reduce((n,x)=>n+f(x),0)/a.length).toFixed(1):0
 // How many runs paid each of the twelve rents.
 const survive=Array.from({length:12},(_,i)=>rows.filter(r=>r.paid>i).length)
 const failed=rows.filter(r=>!r.won).map(r=>r.rent.at(-1)).filter(Boolean)
 const at=n=>failed.filter(x=>x.n===n)
 const first=[1,2,3,4].map(n=>n+':'+at(n).length+'건 평균 '+mean(at(n),x=>x.cash)+'/'+(at(n)[0]?.due??'-'))
 return {wins:rows.filter(r=>r.won).length,rentsPaid:rows.reduce((n,r)=>n+r.paid,0),survive:survive.join(' '),failAtRent:first.join(' | '),
  incomePerSpin:mean(rows,r=>r.stats.income/r.stats.spins),emptySlotsPerSpin:mean(rows,r=>r.stats.empty/r.stats.spins),destroyed:mean(rows,r=>r.destroyed),
  removed:mean(rows,r=>r.stats.removed),tokensLeft:mean(rows,r=>r.tokensLeft),skipped:mean(rows,r=>r.stats.skipped),bagAtEnd:mean(rows,r=>r.bag)}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const arg=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]
const count=+(process.argv[2]||200),from=+(process.argv[3]||1),floor=+(arg('floor')||1),tokens=+(arg('tokens')||0)
console.log(JSON.stringify({seeds:from+'..'+(from+count-1),floor,extraRemovalTokens:tokens}))
for(const [name,o] of Object.entries({growth:{draft:'growth'},'growth/keepAll':{draft:'growth',prune:false},immediate:{draft:'immediate'},consume:{draft:'consume'}})){
 const rows=Array.from({length:count},(_,i)=>play(floor,from+i,{...o,tokens}))
 console.log(name,JSON.stringify(summarize(rows)))
}
if(process.argv.includes('--check')){
 // Known clears on floors 1, 10 and 20, then the switch to endless play.
 for(const [f,seed,turn] of [[1,9,90],[10,323,99],[20,274,104]]){
  const r=play(f,seed)
  assert(r.won,'floor '+f);assert.equal(r.turn,turn);endless(r.g);assert(r.g.endless&&r.g.phase!=='won')
 }
 console.log('floors 1 10 20 clear, rent restore and endless switch OK')
}
}
