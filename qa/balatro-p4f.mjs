// E1-P4f: how hard a first ordinary run is. Red Deck, White Stake, everything unlocked. QA only.
// Bots stand in for habits, from a first-timer to a planner who knows every tool. They read only what the player sees: hand, jokers, shelf, money and
// the deck list (never the draw order or a later shop). A bot is not a person: the bands below are the
// project's own design target for these bots, written before the first measurement.
// node qa/balatro-p4f.mjs [first=1] [count=200] [--prefix=P4F] [--policies=novice,casual,skilled] [--json=file] [--check]
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import * as E from '../dist/balatro-engine.mjs?v=e1-1'
import * as S from '../dist/balatro-score.mjs?v=e1-1'
import * as P from '../dist/balatro-progress.mjs?v=chain-1'
import * as planner from './balatro-p4f-planner.mjs'

// Share of runs that clear the ante's boss, as [low, high].
export const bands={
 novice:{1:[.8,1],2:[.4,.85],4:[.02,.4],8:[0,.05]},
 casual:{1:[.95,1],2:[.8,1],4:[.4,.85],8:[.05,.3]},
 skilled:{1:[.95,1],2:[.9,1],4:[.6,.95],8:[.15,.6]},
 // Fixed before its first measurement: the planner is held to the skilled band.
 planner:{1:[.95,1],2:[.9,1],4:[.6,.95],8:[.15,.6]}
}
export const policies={
 // Plays the best poker hand it holds, never discards, buys the first joker it can pay for.
 novice:{},
 // One habit added to the novice at a time, to see which one carries the first antes. No band of their own.
 'novice+discard':{discard:true},
 // The novice who follows an on-screen discard hint in antes 1-2 with a pair or less in hand:
 // once a round from the first hand, once a round after one hand, or as long as discards remain (shipped).
 'novice+hintFirst':{hint:'first'},
 'novice+hintAfter':{hint:'after'},
 'novice+hintWhile':{hint:'while'},
 'novice+judge':{judge:true},
 // Discards weak hands, buys jokers that raise the score of hands it could draw, levels its main hand.
 casual:{discard:true,judge:true,planets:true,keep:0},
 // Also compares real scores before playing, orders jokers, and keeps up to $15 for interest after ante 2.
 skilled:{discard:true,judge:true,planets:true,exact:true,order:true,keep:15},
 // Knows the whole toolbox: Tarots, vouchers, xmult jokers, deck shaping, boss answers. See balatro-p4f-planner.mjs.
 planner:{planner:true},
 // The planner barred from jokers with xmult, to see how much of the late game rests on them.
 'planner-x':{planner:true,plain:true},
 // Half a planner each: only its play (discards, card choice) or only its shop, the rest as the skilled bot.
 'skilled+play':{discard:true,judge:true,planets:true,exact:true,order:true,keep:15,play:true},
 'skilled+shop':{discard:true,judge:true,planets:true,exact:true,order:true,keep:15,shop:true},
 // The older bots following one more tip from ante 4: while no owned joker multiplies, look for one that does.
}
for(const n of ['casual','skilled'])policies[n+'+seek']={...policies[n],seek:true}
const combos=(cards,forced)=>{const out=[];(function walk(a,i){if(a.length&&(!forced||a.some(c=>c.id===forced)))out.push(a);if(a.length<5)for(let k=i;k<cards.length;k++)walk([...a,cards[k]],k+1)})([],0);return out}
const total=(s,played,held)=>{const n=S.score(structuredClone(s),played.map(c=>({...c})),held.map(c=>({...c})),()=>.99,()=>{},E.sellPrice).total;return Number.isFinite(n)?n:1e300}
// Same quick estimate for every bot: hand chips x mult without jokers.
function rank(s,cards){
 return combos(cards,s.forced).map(a=>{
  const h=S.detect(s,a);if(h.blocked)return null
  const [c,m]=S.base(s,h.i)
  return {a,i:h.i,scoring:h.scoring,est:(c+h.scoring.reduce((n,b)=>n+(S.dead(s,b)?0:S.value(b)),0))*m}
 }).filter(Boolean).sort((x,y)=>y.est-x.est)
}
function choose(s,exact){
 const seen=E.cards(s,s.hand).map(c=>s.hidden.includes(c.id)?{id:c.id,r:0,s:-1}:c)
 const list=rank(s,seen);if(!list.length)return {ids:[s.forced||s.hand[0]],i:0,scoring:[],total:0}
 let best=list[0],top=-1
 for(const x of exact?list.slice(0,14):[list[0]]){
  const n=total(s,x.a,seen.filter(c=>!x.a.includes(c)));if(n>top){top=n;best=x}
 }
 return {ids:best.a.map(c=>c.id),i:best.i,scoring:best.scoring.map(c=>c.id),total:top}
}
function turn(s,p,m){
 const best=choose(s,p.exact),need=E.target(s)-s.score
 const hinted=p.hint&&s.ante<=2&&best.i<=1&&(p.hint==='while'||!s.thrown&&(p.hint==='first'||s.seen.length>0))
 if((p.discard||hinted)&&s.dis>0&&best.total<need&&best.i<=2){
  const cards=E.cards(s,s.hand),suits=[0,1,2,3].map(k=>cards.filter(c=>c.s===k)),flush=suits.sort((a,b)=>b.length-a.length)[0]
  const keep=new Set(best.i<=1&&flush.length>=4?flush.map(c=>c.id):best.scoring);keep.add(s.forced)
  const spare=cards.filter(c=>!keep.has(c.id)&&!s.hidden.includes(c.id)).sort((a,b)=>a.r-b.r).slice(0,5).map(c=>c.id)
  if(spare.length>=2){const dis=s.dis;E.act(s,spare,true);if(s.dis<dis){m.discards++;return}}
 }
 if(p.order)arrange(s,best.ids)
 E.act(s,best.ids)
}
function arrange(s,ids){
 if(s.j.length<2||s.j.length>5||s.j.some(a=>a.pinned||a.k==='amber')||s.off>=0)return
 const played=E.cards(s,ids),held=E.cards(s,s.hand.filter(i=>!ids.includes(i)))
 let top=total(s,played,held),order=null
 ;(function perm(rest,acc){if(!rest.length){const n=total({...s,j:acc},played,held);if(n>top){top=n;order=acc}return}rest.forEach((x,k)=>perm([...rest.slice(0,k),...rest.slice(k+1)],[...acc,x]))})(s.j,[])
 if(order)s.j=order
}
// Hands the player could draw from the deck they own. The bot's own dice, never the run's.
function samples(s,n=6){
 let x=s.round*7919+s.ante*104729+17
 const rnd=()=>(x=x*16807%2147483647)/2147483647
 return Array.from({length:n},()=>{const deck=[...s.cards],hand=[];while(hand.length<8&&deck.length)hand.push(deck.splice(Math.floor(rnd()*deck.length),1)[0]);const best=rank({...s,forced:null,hidden:[],blind:0},hand)[0];return {a:best.a,held:hand.filter(c=>!best.a.includes(c))}})
}
const strength=(s,hands,j)=>{const t={...s,j,blind:0,off:-1,forced:null,hidden:[]};return hands.reduce((n,h)=>n+Math.log(1+total(t,h.a,h.held)),0)/hands.length}
function shop(s,p,m){
 const room=()=>s.ante>2?p.keep||0:0
 const can=a=>E.afford(s,E.price(s,a))&&s.money-E.price(s,a)>=room()
 for(let guard=0;guard<12;guard++){
  if(!p.judge){
   const i=s.goods.findIndex(a=>a.t==='joker'&&can(a)&&E.room(s,a));if(i<0)break
   const n=s.j.length;E.buy(s,'goods',i);if(s.j.length>n)m.bought++;else break
   continue
  }
  const hands=samples(s),now=strength(s,hands,s.j)
  // Dropping the weakest joker is considered when the row is full.
  const offers=s.goods.map((a,i)=>({a,i})).filter(({a})=>a.t==='joker'&&can(a)).map(({a,i})=>{
   if(E.room(s,a))return {i,gain:strength(s,hands,[...s.j,a])-now}
   const swaps=s.j.map((_,k)=>k).filter(k=>!s.j[k].eternal).map(k=>({k,gain:strength(s,hands,[...s.j.filter((_,q)=>q!==k),a])-now})).sort((x,y)=>y.gain-x.gain)
   return swaps[0]?{i,...swaps[0]}:null
  }).filter(x=>x&&x.gain>(x.k==null?.02:.12)).sort((x,y)=>y.gain-x.gain)
  const seek=p.seek&&s.ante>=4&&!s.j.some(a=>planner.XMULT.has(a.k))
  if(seek){
   // Any xmult joker that does not weaken the row, in place of the weakest joker if it is full.
   const x=s.goods.map((a,i)=>({a,i})).filter(({a})=>a.t==='joker'&&planner.XMULT.has(a.k)&&E.afford(s,E.price(s,a))).map(({a,i})=>E.room(s,a)?{i,gain:strength(s,hands,[...s.j,a])-now}:s.j.map((j,k)=>j.eternal?null:{i,k,gain:strength(s,hands,[...s.j.filter((_,q)=>q!==k),a])-now}).filter(Boolean).sort((x,y)=>y.gain-x.gain)[0]).filter(x=>x&&x.gain>=0).sort((x,y)=>y.gain-x.gain)[0]
   if(x&&!offers.includes(x))offers.unshift(x)
  }
  if(offers.length){const o=offers[0],a=s.goods[o.i];if(o.k!=null)E.sell(s,'j',o.k);E.buy(s,'goods',s.goods.indexOf(a));if(!s.goods.includes(a)){m.bought++;continue}}
  const most=E.most(s),planet=s.goods.findIndex(a=>a.t==='planet'&&a.k===most&&can(a))
  if(planet>=0){const lv=s.level[most];E.buy(s,'goods',planet,true);if(s.level[most]>lv)continue}
  const pack=s.packs.findIndex(a=>(a.k==='celestial'||a.k==='buffoon'&&s.j.length<5)&&can(a))
  if(pack>=0){
   E.buy(s,'packs',pack)
   while(s.pack){
    const list=s.pack.choices,before=list.length
    let i=list.findIndex(a=>a.t==='planet'&&a.k===most)
    if(list[0]?.t==='joker'){const g=list.map((a,k)=>({k,gain:E.room(s,a)?strength(s,hands,[...s.j,a])-now:-1})).sort((x,y)=>y.gain-x.gain)[0];i=g?.gain>=0?g.k:-1}
    else if(i<0&&list[0]?.t==='planet')i=0
    E.take(s,i);if(s.pack&&s.pack.choices.length===before)E.take(s,-1)
   }
   continue
  }
  if(s.j.length<5&&s.money>=(s.roll??5)+room()+6||seek&&s.money>=(s.roll??5)+6){const money=s.money;E.reroll(s);if(s.money===money)break;m.rerolls++;continue}
  break
 }
 m.left[s.ante]??=[0,0];m.left[s.ante][0]+=s.money;m.left[s.ante][1]++
 E.leaveShop(s)
}
export function play(seed,name,deck='red'){
 const profile=P.profile()
 profile.unlocked=[...Object.keys(P.jokerGoals).map(k=>'joker/'+k),...Object.keys(P.voucherGoals).map(k=>'voucher/'+k)]
 const s=E.start(deck,seed,0,profile),p=policies[name],m={opt:p,bought:0,levels:0,discards:0,rerolls:0,left:{},jokersAt:{},multAt:{},tarots:0,vouchers:0}
 for(let guard=0;guard<4000&&!['lost','won'].includes(s.phase);guard++){
  if(s.phase==='blind'){if(s.blind===2){m.jokersAt[s.ante]=s.j.length;m.multAt[s.ante]=s.j.filter(a=>planner.XMULT.has(a.k)).length};E.begin(s)}
  else if(s.phase==='play')p.planner||p.play?planner.plan(s,m):turn(s,p,m)
  else if(s.phase==='cash')E.cash(s)
  else if(s.phase==='shop')p.planner||p.shop?planner.market(s,m):shop(s,p,m)
  else if(s.phase==='pack')E.take(s,-1)
 }
 m.levels=s.level.reduce((a,b)=>a+b-1,0)
 assert(['lost','won'].includes(s.phase),seed+' '+name+' did not finish')
 delete m.opt;delete m.cache
 return {seed,name,fam:m.fam,vs:s.v,lv:s.level,won:s.phase==='won',ante:s.ante,blind:s.blind,boss:s.blind===2?s.boss:null,round:s.round,short:s.phase==='lost'?s.score/E.target(s):1,jokers:s.j.map(a=>a.k),...m}
}
if(!isMainThread)parentPort.postMessage(workerData.map(([seed,name])=>play(seed,name)))
else if(process.argv[1]?.replaceAll('\\','/').endsWith('qa/balatro-p4f.mjs')){
 const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
 const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),first=nums[0]||1,count=args.includes('--check')?2:nums[1]||200,prefix=flag('prefix')||'P4F'
 const names=(flag('policies')||Object.keys(policies).join(',')).split(',')
 if(args.includes('--check')){
  for(const n of names)assert.deepEqual(play(prefix+first,n),play(prefix+first,n),n+' replay')
  console.log('balatro P4f bots replay identically');process.exit(0)
 }
 const jobs=names.flatMap(n=>Array.from({length:count},(_,i)=>[prefix+(first+i),n])),size=+flag('workers')||5
 const parts=Array.from({length:size},(_,k)=>jobs.filter((_,i)=>i%size===k))
 const rows=(await Promise.all(parts.map(part=>new Promise((ok,no)=>new Worker(new URL(import.meta.url),{workerData:part}).on('message',ok).on('error',no))))).flat()
 if(flag('json'))fs.writeFileSync(flag('json'),JSON.stringify(rows))
 for(const n of names){
  const rs=rows.filter(r=>r.name===n),clear=a=>rs.filter(r=>r.won||r.ante>a).length
  console.log('\n'+n+' · '+rs.length+'판 · 앤티별 통과 '+[1,2,3,4,5,6,7,8].map(a=>a+':'+(100*clear(a)/rs.length).toFixed(0)+'%').join(' '))
  for(const [a,[lo,hi]] of Object.entries(bands[n]||{})){
   // 95% Wilson interval, so a borderline sample is not read as a clear miss.
   const k=clear(+a),N=rs.length,z=1.96,q=k/N,d=1+z*z/N,mid=(q+z*z/2/N)/d,half=z*Math.sqrt(q*(1-q)/N+z*z/4/N/N)/d
   console.log('  앤티 '+a+' '+(q*100).toFixed(1)+'% ['+((mid-half)*100).toFixed(0)+'~'+((mid+half)*100).toFixed(0)+'] 목표 '+lo*100+'~'+hi*100+'% '+(q<lo?mid+half<lo?'낮음':'경계(낮음)':q>hi?mid-half>hi?'높음':'경계(높음)':'안'))
  }
  const lost=rs.filter(r=>!r.won),by=f=>JSON.stringify(lost.reduce((o,r)=>(o[f(r)]=(o[f(r)]||0)+1,o),{}))
  console.log('  탈락 앤티 '+by(r=>r.ante)+' · 블라인드 '+by(r=>['스몰','빅','보스'][r.blind])+' · 목표의 80% 이상에서 탈락 '+lost.filter(r=>r.short>=.8).length)
  const avg=(a,f)=>a.length?(a.reduce((t,r)=>t+f(r),0)/a.length).toFixed(1):'-'
  console.log('  보스 앞 조커 수 '+[1,2,3,4].map(a=>a+':'+avg(rs.filter(r=>r.jokersAt[a]!=null),r=>r.jokersAt[a])).join(' ')+' · 구매 '+avg(rs,r=>r.bought)+' · 족보 레벨 상승 '+avg(rs,r=>r.levels)+' · 버리기 '+avg(rs,r=>r.discards)+' · 타로 '+avg(rs,r=>r.tarots)+' · 바우처 '+avg(rs,r=>r.vouchers))
 }
}
