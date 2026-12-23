import assert from 'node:assert/strict'
import {S,I,E,is} from '../dist/landlord-data.mjs'
import {fresh,spin,choose,due,pay,remove,add,grant,use,reroll,endless,turns,swap,removable} from '../dist/landlord-run.mjs'
import {resolve} from '../dist/landlord-spin.mjs'
assert.deepEqual([0,1,2,3].map(r=>Object.values(S).filter(d=>d.r===r).length),[43,55,38,9])
for(const d of [...Object.values(S),...Object.values(I),...Object.values(E)])assert(d.icon>=0&&d.icon<192)
const g=fresh(1,123)
assert.equal(g.bag.length,5)
spin(g);assert.equal(g.cash,5);assert.equal(g.left,4);assert.equal(g.offers.length,3)
assert(g.offers.every(k=>S[k].r===0))
const before=JSON.stringify(g);spin(g);choose(g,'gem');assert.equal(JSON.stringify(g),before)
for(let i=0;i<4;i++){choose(g,null);spin(g)}
assert.equal(g.phase,'rent');pay(g);assert.equal(g.phase,'lost')
const exact=fresh();exact.phase='rent';exact.cash=25;pay(exact)
assert.equal(exact.cash,1);assert(exact.offers.every(k=>S[k].r>=1));choose(exact,null);assert.equal(exact.phase,'item')
const h=fresh(20,22)
assert.equal(h.bag.length,8);assert.equal(due(h,9),600);assert.equal(due(h,14),1500)
assert.equal(Array.from({length:12},(_,i)=>turns(i+1)).reduce((a,b)=>a+b),90)
h.remove=1;remove(h,h.bag.at(-1).id);assert.equal(h.remove,1)
h.phase='rent';h.paid=2;h.cash=100;pay(h);assert.equal(h.phase,'symbol');assert.equal(h.tokens,1)
h.queue=[];h.phase='rent';h.cash=200;pay(h);assert.equal(h.phase,'ess');assert.equal(h.tokens,0);assert.equal(h.reroll,1);assert.equal(h.remove,2)
choose(h,h.offers[0]);reroll(h);assert.equal(h.reroll,0)
function board(map,items=[]){
 const g=fresh(1,4321);g.bag=[];g.turn=1
 const slots=Array(20).fill(null)
 for(const [i,k] of Object.entries(map))slots[i]=add(g,k)
 items.forEach(k=>grant(g,k))
 const total=resolve(g,slots)
 assert.equal(total,g.board.reduce((a,b)=>a+(b?.pay||0),g.extra))
 return g
}
// A die showing 1 destroys the gambler; a five (forced by the lucky dice) does not.
const gambles=(k,items)=>board({0:'gambler',...Object.fromEntries(Array.from({length:15},(_,i)=>[i+4,k]))},items).bag.some(s=>s.k==='gambler')
assert(gambles('five',['dice']));assert(!gambles('die'));assert(!gambles('five'))
assert.equal(board({0:'flower',1:'bee',6:'sun'}).board[0].pay,10)
assert.equal(board({4:'cat',5:'milk'}).bag.length,2)
assert.equal(board({4:'cat',5:'milk'},['wrap']).bag.length,1)
assert.equal(board({0:'cat',6:'milk',7:'dove'}).bag.length,3)
assert.equal(board({0:'magic',1:'safe'}).board[1].pay,93)
assert.equal(board({0:'key',1:'safe',2:'magic'}).board[1].pay,93)
assert.equal(board({0:'geo',1:'ore'}).bag[0].plus,1)
const party=board({0:'kid',1:'pinata'})
assert.equal(party.lost.pinata,1)
assert.equal(party.lost.candy+party.bag.filter(s=>s.k==='candy').length,7)
assert(party.lost.candy>0,'new candy resolves in the same spin')
assert.equal(board({0:'remove'},['capsule']).remove,2)
assert.equal(board({0:'flower',1:'sun',2:'wild'}).board[2].pay,3)
const string=fresh();grant(string,'coinString');spin(string);assert.equal(string.bag.length,4);assert.equal(string.last,8)
const device=fresh();grant(device,'swap');spin(device);assert.equal(device.phase,'swap')
const pos=device.board.findIndex(Boolean),hole=device.board.indexOf(null),id=device.board[pos].id
swap(device,pos);swap(device,hole);assert.equal(device.board[hole].id,id);assert.equal(device.phase,'symbol')
assert.equal(board({0:'coin',1:'coin',7:'coin'},['gear']).board[0].pay,2)
const active=fresh();grant(active,'papers');use(active,'papers')
for(let i=0;i<3;i++){assert(active.offers.every(k=>is(k,'animals')));choose(active,active.offers[0])}
assert.equal(active.phase,'spin')
const crowded=fresh();for(let i=0;i<40;i++)add(crowded,'rabbit')
spin(crowded);assert.equal(crowded.board.filter(Boolean).length,20);assert.equal(crowded.bag.filter(s=>s.age).length,20)
const copy=JSON.parse(JSON.stringify(crowded))
for(const s of [copy,crowded]){choose(s,s.offers[0]);spin(s)}
assert.deepEqual(JSON.parse(JSON.stringify(crowded)),JSON.parse(JSON.stringify(copy)))
for(const k of Object.keys(S)){
 const t=board({0:k,1:'flower',5:'ore',6:'bee'})
 assert(Number.isFinite(t.board[0].pay),k)
}
for(const k of Object.keys(I))board({0:'cat',1:'milk'},[k])
// Play through the full contract using only legal actions, including draft skips.
function score(g,k){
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
}
function play(floor,seed,report,keepAll=false){
 let lastSpin=0
 const g=fresh(floor,seed)
 for(let step=0;step<700;step++){
  if(report&&g.film&&g.film.turn!==lastSpin){
   lastSpin=g.film.turn
   for(const paid of g.film.paid){
    const entry=report.symbols[paid.k]??={count:0,payout:0}
    entry.count++;entry.payout+=paid.pay
   }
  }
  if(g.phase==='won'||g.phase==='lost')return g
  if(g.phase==='spin'){
   while(!keepAll&&g.remove&&g.bag.length>=20&&!g.prints.includes('block')){
    const s=g.bag.filter(s=>removable(g,s)).sort((a,b)=>score(g,a.k)-score(g,b.k))[0]
    if(!s||score(g,s.k)>1)break
    remove(g,s.id)
   }
   spin(g)
  }else if(g.phase==='swap')swap(g)
  else if(g.phase==='rent'){
   report?.rent.push({turn:g.turn,cash:g.cash,due:due(g)})
   const copy=JSON.parse(JSON.stringify(g))
   pay(copy);pay(g)
   assert.deepEqual(JSON.parse(JSON.stringify(copy)),JSON.parse(JSON.stringify(g)),'rent after restore')
  }
  else if(g.phase==='symbol'){
   const k=[...g.offers].sort((a,b)=>score(g,b)-score(g,a))[0]
   if(score(g,k)<3&&g.reroll>=1+Number(g.prints.includes("rerollCost")))reroll(g)
   else choose(g,g.must||score(g,k)>=(g.bag.length<20?0:2.5)?k:null)
  }else choose(g,g.offers.find(k=>['telescope','copy','ball','clock','wrap','pepperYellow','pepperGreen','luck','protractor','insurance'].includes(k))||g.offers[0])
 }
 throw Error('stuck '+g.phase)
}
const campaignFloors=process.argv.includes('--all-floors')?Array.from({length:20},(_,i)=>i+1):[1,10,20]
for(const floor of campaignFloors){
 let run
 for(const seed of new Set([9,49,274,15,38,111,295,323,136,436,58,...Array.from({length:2000},(_,i)=>i+1)])){run=play(floor,seed);if(run.won)break}
 assert(run.won,'no winning seed on floor '+floor)
 if(process.argv.includes('--report')){
  const report={floor,seed:run.seed,symbols:{},rent:[]}
  assert(play(floor,run.seed,report).won)
  console.log(JSON.stringify(report))
 }
 console.log({floor,seed:run.seed,turn:run.turn,paid:run.paid,best:run.best})
 assert(run.turn>=(floor>=10?91:90));endless(run);assert(run.endless&&run.phase!=='won')
}
if(process.argv.includes('--compare')){
 for(const keepAll of [false,true]){
  const sample=Array.from({length:50},(_,i)=>play(1,i+1,null,keepAll))
  console.log({keepAll,wins:sample.filter(r=>r.won).length,paid:sample.reduce((n,r)=>n+r.paid,0)})
 }
}
console.log('Landlord rules and campaigns passed')
