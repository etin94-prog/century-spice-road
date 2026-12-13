// A legal, deterministic Plasma Deck run. No state injection or lookahead at the draw pile.
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
import * as P from '../dist/balatro-progress.mjs'
import assert from 'node:assert/strict'
const weights={stunt:99,blue:89,banner:85,runner:75,square:79,castle:70,wee:65,arrow:64,face:68,scholar:55,odd:60,ice:42,stone:12,bull:86,blueprint:96,brain:90,hiker:49,walkie:54,drunk:20,c0:40,c1:26,c2:38,c3:42,c4:36,space:30,splash:45,gold:33,rocket:36,abstract:22,supernova:22,egg:1,half:22,joker:10,banana:20}
const weight=a=>a.t==='joker'?(weights[a.k]||0)+(a.ed==='foil'?50:0):0
function shop(s,reserve){
 for(let i=0;i<10;i++){
  const goods=s.goods.map((a,i)=>({a,i,w:weight(a)})).sort((a,b)=>b.w-a.w)
  const worst=s.j.slice().sort((a,b)=>weight(a)-weight(b))[0]
  const offer=goods.find(({a,w})=>w>0&&E.afford(s,E.price(s,a))&&(E.room(s,a)||w>weight(worst)))
  if(offer){
   if(!E.room(s,offer.a))E.sell(s,'j',s.j.indexOf(worst))
   E.buy(s,'goods',offer.i);continue
  }
  const p=s.packs.findIndex(a=>a.k==='buffoon'&&E.afford(s,E.price(s,a)))
  if(p>=0){
   E.buy(s,'packs',p)
   const best=s.pack.choices.slice().sort((a,b)=>weight(b)-weight(a))[0]
   if(!E.room(s,best)&&weight(best)>weight(worst))E.sell(s,'j',s.j.indexOf(worst))
   if(E.room(s,best)&&weight(best))E.take(s,s.pack.choices.indexOf(best))
   if(s.pack)E.take(s,-1)
   continue
  }
  if(s.money<(S.has(s,'bull')?30:reserve))break
  E.reroll(s)
 }
 E.leaveShop(s)
}
function choose(s){
 const cards=E.cards(s,s.hand).map(c=>s.hidden.includes(c.id)?{id:c.id,r:0,s:-1}:c),best={score:-1}
 function visit(a,start){
  if(a.length&&(!s.forced||a.some(c=>c.id===s.forced))){
   const h=S.detect(s,a),[c,m]=S.base(s,h.i)
   let score=c+m+h.scoring.reduce((n,b)=>n+(S.dead(s,b)?0:S.value(b)),0)
   for(const card of h.scoring){
    if(S.dead(s,card)||s.hidden.includes(card.id))continue
    if(S.has(s,'face')&&S.picture(s,card))score+=30
    if(S.has(s,'odd')&&(card.r===14||card.r<=9&&card.r%2))score+=31
    if(S.has(s,'scholar')&&card.r===14)score+=24
    if(S.has(s,'arrow')&&S.matches(s,card,0))score+=50
    if(S.has(s,'wee')&&card.r===2)score+=24
   }
   if(S.has(s,'square')&&a.length===4)score+=12
   if(S.has(s,'runner')&&h.flags[3])score+=25
   // The Mouth locks the first hand type. High Card can always be repeated.
   if(S.active(s)==='mouth'&&!s.seen.length&&h.i===0)score+=1000
   if(!h.blocked&&score>best.score)Object.assign(best,{score,ids:a.map(c=>c.id)})
  }
  if(a.length<5)for(let i=start;i<cards.length;i++)visit([...a,cards[i]],i+1)
 }
 visit([],0)
 return best.ids||[s.forced||s.hand[0]]
}
export function play(seed,reserve=13){
 const profile=P.profile()
 profile.stakes.red=4
 profile.unlocked=[...Object.keys(P.jokerGoals).map(k=>'joker/'+k),...Object.keys(P.voucherGoals).map(k=>'voucher/'+k)]
 const s=E.start('plasma',seed,0,profile)
 while(!['lost','won'].includes(s.phase)){
  if(s.phase==='blind')E.begin(s)
  if(s.phase==='play')E.act(s,choose(s))
  if(s.phase==='cash')E.cash(s)
  if(s.phase==='shop')shop(s,reserve)
 }
 return s
}
// Preserve both previous seeds as deterministic replays after pool changes.
if(!process.argv[2])for(const seed of ['TABLE2','TABLE9'])assert.deepEqual(play(seed),play(seed))
const s=play(process.argv[2]||'RUN31')
console.log(s.seed,s.phase,s.round,s.ante,s.best,s.j.map(j=>j.k))
assert.equal(s.phase,'won')
assert.equal(s.round,24)
if(process.argv.includes('--compare')){
 for(const seed of [s.seed,'TABLE2','TABLE9'])for(const reserve of [13,20]){
  const run=play(seed,reserve)
  console.log({seed,reserve,round:run.round,phase:run.phase})
 }
}
