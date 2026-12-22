import {pathToFileURL} from 'node:url'
// P3 strategy comparison for the Plasma Deck run. QA only: the game modules are imported, never edited.
// node qa/balatro-p3.mjs [count=20] [firstSeed=1] [--prefix=P3A] [--policy=name] [--price=joker:n] [--check]
// Policies use only what the player sees: hand, jokers, shop shelf, money. No draw-pile order, no future shop.
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
import * as P from '../dist/balatro-progress.mjs'
import * as D from '../dist/balatro-data.mjs?v=chain-1' // same instance the engine imports
import assert from 'node:assert/strict'
const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),count=nums[0]||20,first=nums[1]||1,prefix=flag('prefix')||'P3A'
const weights={stunt:99,blue:89,banner:85,runner:75,square:79,castle:70,wee:65,arrow:64,face:68,scholar:55,odd:60,ice:42,stone:12,bull:86,blueprint:96,brain:90,hiker:49,walkie:54,drunk:20,c0:40,c1:26,c2:38,c3:42,c4:36,space:30,splash:45,gold:33,rocket:36,abstract:22,supernova:22,egg:1,half:22,joker:10,banana:20}
const econ={bull:86,rocket:95,gold:90,egg:60,space:30}
const weight=(a,table=weights)=>a?.t==='joker'?(table[a.k]||0)+(a.ed==='foil'?50:0):0
// One-variable experiment: shelf price of a single joker.
const priced=flag('price')
if(priced){const[k,n]=priced.split(':');assert(D.jokers[k],'unknown joker '+k);D.jokers[k][2]=+n}

function pick(s,forcedOnly=false){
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
   if(S.active(s)==='mouth'&&!s.seen.length&&h.i===0)score+=1000
   if(!h.blocked&&score>best.score)Object.assign(best,{score,ids:a.map(c=>c.id),i:h.i,scoring:h.scoring.map(c=>c.id)})
  }
  if(a.length<5)for(let i=start;i<cards.length;i++)visit([...a,cards[i]],i+1)
 }
 visit([],0)
 return best.ids?best:{ids:[s.forced||s.hand[0]],i:0,scoring:[]}
}
// Hand-upgrade play: when the best hand is only a high card or a pair, throw the lowest cards outside it.
function turn(s,policy,m){
 const best=pick(s)
 if(policy.discard&&s.dis>0&&best.i<=1&&!S.has(s,'banner')){
  const keep=new Set([...best.scoring,s.forced])
  const spare=E.cards(s,s.hand).filter(c=>!keep.has(c.id)&&!s.hidden.includes(c.id)).sort((a,b)=>a.r-b.r).slice(0,5).map(c=>c.id)
  if(spare.length>=3){const dis=s.dis;E.act(s,spare,true);if(s.dis<dis){m.discards++;return}}
 }
 if(policy.order)reorder(s,best.ids,m)
 E.act(s,best.ids)
}
// E1: the order the game recommends for the chosen cards (same scorer on copies, chance effects off),
// applied before playing. Mirrors bestOrder in balatro.mjs.
const scoreCopy=(st,played,held)=>S.score(structuredClone(st),played.map(c=>({...c})),held.map(c=>({...c})),()=>.99,()=>{},E.sellPrice)
function reorder(s,ids,m){
 if(s.j.length<2||s.j.length>6||s.j.some(a=>a.pinned||a.k==='amber'))return
 const played=E.cards(s,ids),held=E.cards(s,s.hand.filter(id=>!ids.includes(id)))
 const base=scoreCopy(s,played,held).total,list=s.j.map((_,i)=>i)
 let best={total:base,order:null}
 const perm=(rest,acc)=>{if(!rest.length){const r=scoreCopy({...s,j:acc.map(i=>s.j[i]),off:s.off>=0?acc.indexOf(s.off):-1},played,held);if(Number.isFinite(r.total)&&r.total>best.total)best={total:r.total,order:acc};return}for(const [k,i] of rest.entries())perm([...rest.slice(0,k),...rest.slice(k+1)],[...acc,i])}
 perm(list,[])
 if(!best.order)return
 const off=s.off;s.j=best.order.map(i=>s.j[i]);if(off>=0)s.off=best.order.indexOf(off)
 m.reorders=(m.reorders||0)+1
}
function spend(s,m,key,fn){const before=s.money;fn();m[key]+=Math.max(0,before-s.money)}
function shop(s,policy,m){
 const table=policy.table||weights,start=s.money
 m.shops++;m.shopMoney+=s.money;m.byAnte[s.ante]??={n:0,money:0};m.byAnte[s.ante].n++;m.byAnte[s.ante].money+=s.money
 // Economy policy keeps the interest base once the first ante is over.
 const floor=()=>policy.floor&&s.ante>1?Math.min(policy.floor,5*[5,10,20][0]):0
 const can=a=>E.afford(s,E.price(s,a))&&s.money-E.price(s,a)>=floor()
 for(let i=0;i<12;i++){
  if(policy.planets){
   const target=E.most(s)
   const p=s.goods.findIndex(a=>a.t==='planet'&&a.k===target&&can(a))
   if(p>=0){const lv=s.level[target];spend(s,m,'planet',()=>E.buy(s,'goods',p,true));if(s.level[target]>lv){m.levels++;continue}}
   const c=s.packs.findIndex(a=>a.k==='celestial'&&can(a))
   if(c>=0){
    spend(s,m,'pack',()=>E.buy(s,'packs',c))
    for(let n=0;n<6&&s.pack;n++){
     const want=s.pack.choices.findIndex(a=>a.t==='planet'&&a.k===target)
     const lv=s.level.reduce((a,b)=>a+b,0)
     E.take(s,want>=0?want:0)
     if(s.level.reduce((a,b)=>a+b,0)>lv){if(want>=0)m.levels++}else if(s.pack)E.take(s,-1)
    }
    if(s.pack)E.take(s,-1)
    continue
   }
  }
  const goods=s.goods.map((a,i)=>({a,i,w:weight(a,table)})).sort((a,b)=>b.w-a.w)
  const worst=s.j.slice().sort((a,b)=>weight(a,table)-weight(b,table))[0]
  const offer=goods.find(({a,w})=>w>0&&can(a)&&(E.room(s,a)||w>weight(worst,table)))
  if(offer){
   if(!E.room(s,offer.a))E.sell(s,'j',s.j.indexOf(worst))
   const n=s.j.length;spend(s,m,'joker',()=>E.buy(s,'goods',offer.i));if(s.j.length>=n){m.jokersBought++;continue}
  }
  const p=s.packs.findIndex(a=>a.k==='buffoon'&&can(a))
  if(p>=0){
   spend(s,m,'pack',()=>E.buy(s,'packs',p))
   if(s.pack){
    const best=s.pack.choices.slice().sort((a,b)=>weight(b,table)-weight(a,table))[0]
    if(!E.room(s,best)&&weight(best,table)>weight(worst,table))E.sell(s,'j',s.j.indexOf(worst))
    if(E.room(s,best)&&weight(best,table))E.take(s,s.pack.choices.indexOf(best))
    if(s.pack)E.take(s,-1)
   }
   continue
  }
  if(s.money<(S.has(s,'bull')?30:policy.reserve)+floor())break
  const before=s.money;E.reroll(s);if(s.money===before)break
  m.reroll+=before-s.money;m.rerolls++
 }
 m.spent+=Math.max(0,start-s.money);m.left+=s.money
 E.leaveShop(s)
}
export const policies={
 joker:{reserve:13},                                  // baseline: jokers by fixed weight, no discards
 hands:{reserve:13,planets:true,discard:true},        // level the most-played hand, discard weak hands
 economy:{reserve:13,floor:25,table:{...weights,...econ}}, // keep $25 for interest after ante 1, money jokers first
 // Control for the weight table: every joker is worth the same, so the first affordable one is bought and kept.
 anyJoker:{reserve:13,table:new Proxy({},{get:()=>50})},
 anyJokerHands:{reserve:13,planets:true,discard:true,table:new Proxy({},{get:()=>50})}
}
export function play(seed,name='joker',inspect){
 const policy=policies[name],profile=P.profile()
 profile.stakes.red=4
 profile.unlocked=[...Object.keys(P.jokerGoals).map(k=>'joker/'+k),...Object.keys(P.voucherGoals).map(k=>'voucher/'+k)]
 const s=E.start('plasma',seed,0,profile)
 const m={shops:0,shopMoney:0,spent:0,left:0,joker:0,planet:0,pack:0,reroll:0,rerolls:0,jokersBought:0,levels:0,discards:0,interest:0,byAnte:{},guard:0}
 while(!['lost','won'].includes(s.phase)&&m.guard++<4000){
  inspect?.(s)
  if(s.phase==='blind')E.begin(s)
  else if(s.phase==='play')turn(s,policy,m)
  else if(s.phase==='cash'){m.interest+=(s.pay||[]).find(p=>p[0]==='이자')?.[1]||0;E.cash(s)}
  else if(s.phase==='shop')shop(s,policy,m)
  else if(s.phase==='pack')E.take(s,-1)
  else break
 }
 return{s,m}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
if(args.includes('--check')){
 const wallet={money:25,v:[]}
 assert.deepEqual([-1,0,4,5,24,25,100].map(n=>E.baseInterest(wallet,n)),[0,0,0,1,4,5,5])
 for(const flags of [{deck:'green'},{challenge:1},{challenge:6}])assert.equal(E.baseInterest({...wallet,...flags}),0)
 assert.equal(E.baseInterest({v:['interest']},125),10)
 assert.equal(E.baseInterest({v:['interest','interest2']},125),20)
 // The recorded sample must stay a legal ante-8 win, and every policy must replay identically.
 const base=play('RUN31','joker')
 assert.equal(base.s.phase,'won');assert.equal(base.s.round,24);assert.equal(base.s.ante,8)
 for(const name of Object.keys(policies)){
  const a=play('TABLE2',name),b=play('TABLE2',name)
  assert.deepEqual(a.s,b.s,name+' replay')
  assert(['won','lost'].includes(a.s.phase),name+' finished')
 }
 console.log('balatro-p3 check OK',base.s.best,base.s.j.map(j=>j.k).join(','))
 process.exit(0)
}
const only=flag('policy'),rows=[]
for(const name of Object.keys(policies).filter(n=>!only||n===only)){
 const out={policy:name,runs:count,won:0,ante:{},rounds:0,shopMoney:0,spent:0,joker:0,planet:0,pack:0,reroll:0,interest:0,levels:0,discards:0,top:{},seeds:[]}
 let shops=0
 for(let i=0;i<count;i++){
  const seed=prefix+(first+i),{s,m}=play(seed,name)
  if(s.phase==='won'){out.won++;out.seeds.push(seed);for(const j of s.j)out.top[j.k]=(out.top[j.k]||0)+1}
  else out.ante[s.ante]=(out.ante[s.ante]||0)+1
  out.rounds+=s.round;shops+=m.shops
  for(const k of ['shopMoney','spent','joker','planet','pack','reroll','interest','levels','discards'])out[k]+=m[k]
 }
 const per=n=>+(n/Math.max(1,shops)).toFixed(1)
 rows.push({policy:name,runs:count,won:out.won,lostAtAnte:Object.entries(out.ante).map(([a,n])=>a+':'+n).join(' '),avgRound:+(out.rounds/count).toFixed(1),
  moneyPerShop:per(out.shopMoney),spentPerShop:per(out.spent),joker:out.joker,planet:out.planet,pack:out.pack,reroll:out.reroll,interest:out.interest,levels:out.levels,discards:out.discards,
  winJokers:Object.entries(out.top).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,n])=>k+':'+n).join(' '),winSeeds:out.seeds.join(' ')})
}
for(const r of rows)console.log(JSON.stringify(r))
}
