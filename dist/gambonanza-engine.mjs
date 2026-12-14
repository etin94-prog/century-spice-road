import {gambits,prices,names,bosses} from './gambonanza-data.mjs'

import {formations,tokens,rarityWeights,pieceWeights,rewardByRound,crumbleDelay,weighted} from './gambonanza-balance.mjs'
import {count as track,available,drawUnlock} from './gambonanza-progress.mjs'

export const crumbleAfter=g=>crumbleDelay(g.enhanced)
export const maskBlack=(g,turn=g.turn)=>(turn+Number(g.level>=3))%2===1
export const rerollCost=g=>2+2*(g.rerolls||0)
export const stage=g=>Math.floor((g.game-1)/5)+1
export const boss=g=>g.game%5===0?g.route[stage(g)-1]:null
export const has=(g,id)=>g.cards.includes(id)
export const cap=g=>g.limit+Number(has(g,'porter'))
export const slots=g=>g.level===5?Math.min(5,g.limit-1):5
export const reserveLimit=g=>g.level?4:7
export const own=g=>g.units.filter(p=>!p.enemy)
export const army=g=>own(g).filter(p=>p.pos!==null)
export const enemies=g=>g.units.filter(p=>p.enemy)
export const stock=g=>own(g).filter(p=>p.pos===null)
export const at=(g,i)=>g.units.find(p=>p.pos===i)
export const squares=g=>Array.from({length:g.w*5},(_,i)=>i).filter(i=>!g.holes.includes(i))
export const coord=(g,i)=>'abcdefgh'[i%g.w]+(5-Math.floor(i/g.w))
export const black=(g,i)=>((i%g.w+Math.floor(i/g.w))%2===0)!==!!g.flipped?.includes(i)
export const eggRarity=g=>['Common','Rare','Epic','Legendary'][Math.floor((g.eggExits||0)/2)%4]
const types=Object.keys(names),special=['gold','protect','bless','trap','phantom']
function random(g){
 g.seed=(Math.imul(1664525,g.seed)+1013904223)>>>0
 return g.seed/4294967296
}
const pick=(g,a)=>a[Math.floor(random(g)*a.length)]
function sample(g,a,n){
 const pool=[...a],result=[]
 while(pool.length&&result.length<n)result.push(pool.splice(Math.floor(random(g)*pool.length),1)[0])
 return result
}
// Transient, ordered presentation events. Never stored in a run or consumed by AI.
const observers=new WeakMap()
export function record(g,action){
 const events=[]
 observers.set(g,events)
 try{action()}finally{observers.delete(g)}
 return events
}
function emit(g,kind,fields){observers.get(g)?.push({kind,...fields})}
function fired(g,id){emit(g,'gambit',{id});return true}
function active(g,id){return has(g,id)&&fired(g,id)}
function log(g,msg){g.log=[msg,...g.log].slice(0,24)}
function pay(g,n){const before=g.cash;g.cash=Math.max(0,g.cash+n);if(before!==g.cash)emit(g,'money',{delta:g.cash-before,cash:g.cash});if(g.cash>=300)track(g,'rich')}
const multiplier=g=>(has(g,'gambler')?2:1)*(g.boost?2:1)
function payFor(g,id,n){
 if(n&&active(g,id))pay(g,n)
}
function lucky(g){
 track(g,'chance')
 if(active(g,'clover'))pay(g,3)
}
function chance(g,d,id){
 if(random(g)>=multiplier(g)/d)return false
 if(id)fired(g,id)
 lucky(g)
 return true
}
function once(g,id){
 if(!has(g,id)||g.used[id])return false
 fired(g,id)
 g.used[id]=true
 return true
}
function remove(g,p){g.units=g.units.filter(q=>q!==p)}
function unit(g,t,pos=null,enemy=false){
 const p={id:++g.serial,t,base:t,pos,enemy,kills:0}
 g.units.push(p)
 return p
}
function is(g,p,t){
 if(!p)return false
 if(p.enemy)return p.t===t
 return (p.t==='P'&&has(g,'mini')?'R':p.t)===t||
  (t==='Q'&&p.t==='B'&&has(g,'pope'))||(t==='N'&&p.promoted&&has(g,'pegasus'))||(t==='K'&&has(g,'anarchy'))
}
const ofType=(g,t,list=army(g))=>list.filter(p=>is(g,p,t))
const adjacent=(g,a,b)=>a!=null&&b!=null&&Math.abs(a%g.w-b%g.w)+Math.abs(Math.floor(a/g.w)-Math.floor(b/g.w))===1
const near=(g,i)=>army(g).filter(p=>adjacent(g,i,p.pos))
function tile(g,t,filter=()=>true){
 const i=pick(g,squares(g).filter(j=>!g.tiles[j]&&filter(j)))
 if(i!==undefined)setTile(g,i,t)
}
function paint(g,i,t){
 emit(g,'paint',{to:i,t})
 g.tiles[i]=t
}
function setTile(g,i,t){
 paint(g,i,t)
 track(g,'place'+t[0].toUpperCase()+t.slice(1))
}
function grant(g,t=pick(g,types),kind='',overflow=false){
 let pos=null
 if(stock(g).length>=reserveLimit(g)){
  if(overflow&&army(g).length<cap(g))pos=squares(g).find(i=>i>=3*g.w&&!at(g,i))
  if(pos==null){log(g,'예비가 가득 찼습니다.');return}
 }
 if(t==='B'&&active(g,'rebirth'))t=pick(g,types.filter(type=>type!=='B'))
 const p=unit(g,t,pos)
 if(kind==='phantom')p.phantom=true
 if(kind==='gold')gold(g,p)
 if(has(g,'druid')){
  const golden=chance(g,3,'druid'),phantom=chance(g,3,'druid')
  if(golden)gold(g,p)
  else if(phantom)Object.assign(p,{phantom:true,gold:false})
 }
 if(t==='P'&&active(g,'squirrel'))pay(g,1)
 if(t==='R'&&has(g,'templar')&&chance(g,3,'templar'))tile(g,'protect')
 if(t==='K'&&active(g,'sun'))tile(g,'gold')
 emit(g,'piece',{t,id:p.id})
 log(g,names[t]+' 획득')
 return p
}
function cardPool(g,rarity){
 return Object.keys(gambits).filter(k=>available(g.progress,k)&&!has(g,k)&&(!rarity||gambits[k].rarity===rarity))
}
function addCard(g,id){
 if(arguments.length===1)id=pick(g,cardPool(g))
 if(!id||has(g,id)||g.cards.length>=slots(g))return false
 if(active(g,'graal'))tile(g,'bless')
 track(g,'runCards')
 if(id==='pot')g.bishopKills=[]
 if(id==='sacrifice')g.losses=0
 if(id==='exchange')g.sold=0
 if(id==='glutton')g.glutton=0
 if(id==='egg')g.eggExits=0
 if(id==='genes')g.genesType=pick(g,types)
 if(id==='hour')g.hourTurns=0
 if(id==='afk')g.skipped=0
 if(id==='copycat'&&!g.copyType)g.copyType=pick(g,types)
 emit(g,'card',{id})
 g.cards.push(id);g.age[id]=0;g.bonus[id]=0
 if(!g.seen.includes(id))g.seen.push(id)
 log(g,gambits[id].name+' 갬빗 획득')
 if(id==='life')lifeline(g)
 return true
}
function drop(g,id){g.cards=g.cards.filter(k=>k!==id)}
function morph(p,t){if(p){p.t=p.base=t;p.promoted=false}}
function gold(g,p,spread=true){
 if(!p||p.gold)return
 emit(g,'status',{to:p.pos,t:'gold'})
 p.gold=true;p.phantom=false
 if(is(g,p,'K')&&active(g,'blade'))g.skip=true
 if(spread&&has(g,'goldSeek')&&chance(g,2,'goldSeek'))gold(g,pick(g,army(g)),false)
}
function status(g,p,key,spread=true){
 if(!p||key==='trap'&&p.trap)return
 emit(g,'status',{to:p.pos,t:key})
 const extra={protect:'armor',bless:'priest',trap:'artemis'}
 if(has(g,extra[key]))emit(g,'gambit',{id:extra[key],to:p.pos})
 p[key]=1+Number(has(g,extra[key]))+Number(g.responding)
 const other=()=>pick(g,army(g).filter(q=>q!==p&&!q[key]))
 if(key==='protect'){
  track(g,'protect');track(g,'runProtect')
  if(is(g,p,'R'))track(g,'protectR')
  if(g.crumbling)track(g,'crumbleProtect')
  if(active(g,'bunker'))pay(g,1)
  if(has(g,'seraph')&&!p.copied&&chance(g,2,'seraph')){p.copied=true;grant(g,p.t)}
  if(spread&&has(g,'bubble')&&chance(g,2,'bubble'))status(g,other(),key,false)
 }else if(key==='bless'){
  if(has(g,'jar')&&chance(g,3,'jar'))pay(g,sellPrice(g,p))
  if(spread&&active(g,'pendant'))status(g,other(),key,false)
 }else{
  track(g,'trap')
  if(active(g,'trapper'))pay(g,2)
  if(active(g,'wanted'))addCard(g)
  if(active(g,'trophy'))grant(g,p.t)
  if(spread&&active(g,'bear'))status(g,pick(g,enemies(g).filter(q=>!q.trap)),key,false)
 }
}
function trigger(g,p){
 const i=p.pos,t=g.tiles[i]
 if(!t||g.spent.includes(i))return
 if(p.enemy&&t!=='trap'||!p.enemy&&t==='trap')return
 emit(g,'tile',{to:i,t})
 track(g,'use'+t[0].toUpperCase()+t.slice(1))
 if(g.level>=4)g.spent.push(i)
 if(active(g,'twist'))pay(g,1)
 if(once(g,'chemist'))tile(g,t)
 if(t==='gold'){
  gold(g,p)
  if(has(g,'stair')&&chance(g,3,'stair'))tile(g,t)
 }else if(t==='curse'){p.t='P';p.promoted=false}
 else if(t==='phantom'){
  const count=has(g,'scream')&&chance(g,2,'scream')?2:1
  for(let n=0;n<count;n++)grant(g,p.t,has(g,'stone')&&chance(g,4,'stone')?'':'phantom')
 }else status(g,p,t)
}
const straight=[[1,0],[-1,0],[0,1],[0,-1]],diagonal=[[1,1],[1,-1],[-1,1],[-1,-1]]
const knight=[[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]]
export function moves(g,p){
 if(!p||p.pos===null||p.trap||p.summoned)return []
 const result=new Set(),x=p.pos%g.w,y=Math.floor(p.pos/g.w)
 function trace(directions,range=1,mode='any'){
  for(const [dx,dy] of directions)for(let n=1;n<=range;n++){
   const a=x+dx*n,b=y+dy*n,i=b*g.w+a
   if(a<0||a>=g.w||b<0||b>=5)break
   if(g.holes.includes(i)){if(!p.enemy&&has(g,'jump'))continue;break}
   const q=at(g,i)
   if(q){
    if(q.enemy===p.enemy&&!p.enemy&&has(g,'ghost'))continue
    if(q.enemy!==p.enemy&&mode!=='walk'&&!q.protect&&!q.freeze&&!(q.elite&&enemies(g).length>1))result.add(i)
    break
   }
   if(mode!=='take')result.add(i)
  }
 }
 const patterns=new Set([p.t])
 if(!p.enemy){
  if(is(g,p,'P')&&has(g,'brave'))patterns.add('N')
  if(is(g,p,'N')&&has(g,'empress'))patterns.add('R')
  if(is(g,p,'R')&&has(g,'baron')||p.t==='B'&&has(g,'dragon'))patterns.add('K')
  if(is(g,p,'P')&&g.turn===0&&has(g,'hidden'))patterns.add('Q')
  if(is(g,p,'Q')&&has(g,'goddess'))patterns.add('N')
 }
 for(const t of patterns){
  if(t==='P'){
   const dy=p.enemy?1:-1
   trace([[0,dy]],1,'walk');trace([[-1,dy],[1,dy]],1,'take')
  }
  if(t==='N')trace(knight)
  if(t==='K')trace([...straight,...diagonal])
  if(t==='B'||t==='Q')trace(diagonal,g.w)
  if(t==='R'||t==='Q')trace(straight,g.w)
 }
 return [...result]
}
export function targets(g,p){
 if(!p||p.enemy||g.pending)return []
 if(g.phase==='setup')return squares(g).filter(i=>i>=3*g.w&&(p.pos!==null||army(g).length<cap(g)||at(g,i)))
 if(g.phase!=='battle')return []
 if(p.pos!==null)return moves(g,p)
 if(boss(g)==='ban'||army(g).length>=cap(g))return []
 return squares(g).filter(i=>i>=(g.level>=2?4:3)*g.w&&!at(g,i))
}
export function place(g,p,i){
 if(g.phase!=='setup'||!p||p.enemy)return false
 if(i===null){
  if(p.pos===null||stock(g).length>=reserveLimit(g))return false
 }else{
  if(!targets(g,p).includes(i))return false
  const q=at(g,i)
  if(q)q.pos=p.pos
 }
 emit(g,'place',{from:p.pos,to:i,id:p.id,t:p.t})
 p.pos=i;g.changed=true;lifeline(g)
 return true
}

export function newRun(level=0,seed=Date.now(),tutorial=false,progress={counts:{},open:[]},enhanced=false){
 const g={rulesVersion:2,enhanced:!!enhanced&&!tutorial,flipped:[],hourTurns:0,progress:structuredClone(progress),gameCounts:{},runCounts:{},unlockSeed:(seed^0x51ad)>>>0,level,seed:seed>>>0,tutorial,game:1,w:5,serial:0,units:[],tiles:{},holes:[],cards:[],seen:[],age:{},bonus:{},log:[],grave:[],revives:0,limit:3,wheelPiece:'Q',cash:tutorial?8:level>=2?10:5,draws:0,sold:0,skipped:0,won:0,phase:'wheel',pending:null}
 g.route=[...sample(g,Object.keys(bosses).filter(id=>id!=='double'),5),'double']
 if(level>=3)for(const t of sample(g,special,3))tile(g,t)

 if(tutorial){for(const i of [21,17,23])unit(g,'P',i);prepare(g)}
 return g
}
export function spin(g){
 if(g.phase!=='wheel')return
 const count=g.level>=2?2:3
 for(let n=0;n<count;n++)unit(g,n===0&&g.level?(g.wheelPiece||'Q'):weighted(pieceWeights.start,random(g)),[21,17,23][n])
 prepare(g)
 if(g.level>=4)addCard(g)
}
function deploy(g){
 for(const p of stock(g)){
  if(army(g).length>=cap(g))break
  const i=squares(g).find(j=>j>=4*g.w&&!at(g,j))??squares(g).find(j=>j>=3*g.w&&!at(g,j))
  if(i===undefined)break
  p.pos=i
 }
}
function shuffleArmy(g){
 const team=own(g),positions=sample(g,team.map(p=>p.pos),team.length)
 team.forEach((p,i)=>p.pos=positions[i])
}
function prepare(g){
 Object.assign(g,{gameCounts:{},phase:'setup',turn:0,waits:3,quiet:0,warning:[],holes:[],spent:[],crumbling:false,changed:false,used:{},motion:[],last:[],lastLost:null,losses:g.losses||0,bishopKills:g.bishopKills||[],skip:false,bribes:0,stasisWaits:0,delayedFalls:[],fallenGold:0,captures:0,boost:false,pending:null,promotions:[],glutton:g.glutton||0,responding:false})
 deploy(g)
 if(g.tutorial&&g.game===1){unit(g,'P',1,true);unit(g,'P',3,true);return}
 if(g.tutorial&&g.game===2){
  for(const i of [0,2,4,6,8])unit(g,'P',i,true)
  return
 }
 const traits={e:'elite',i:'invoker',m:'polymorph',c:'crumbler'}
 const layout=pick(g,formations[g.game-1])
 layout.forEach((row,y)=>{
  row.match(/\.|[PNRBQK][eimc]?/g).forEach(([t,flag],x)=>{
   if(t==='.')return
   const p=unit(g,t,y*g.w+x,true)
   if(flag&&!(flag==='e'&&g.enhanced))p[traits[flag]]=true
  })
 })
 const foes=enemies(g)
 if(g.level>=4&&!foes.some(p=>p.t==='Q'))morph(pick(g,foes),'Q')
 if(g.level>=3&&!foes.some(p=>p.crumbler||p.polymorph||p.invoker)){
  const candidate=pick(g,foes.filter(p=>!p.elite))
  if(candidate){
   const modifiers=boss(g)==='freeze'?['polymorph','crumbler']:['invoker','crumbler','polymorph']
   for(const key of Object.values(traits))delete candidate[key]
   candidate[pick(g,modifiers)]=true
  }
 }
 if(boss(g)==='freeze')for(const p of sample(g,foes.filter(p=>!p.elite&&!p.invoker),2))p.freeze=true
 if(boss(g)==='shuffle')shuffleArmy(g)
 if(boss(g)==='curse')for(const i of sample(g,squares(g).filter(i=>i>=g.w&&i<4*g.w),5))g.tiles[i]='curse'
}
export function start(g){
 if(g.phase!=='setup'||!army(g).length||army(g).length>cap(g))return
 g.checkpoint=null
 g.checkpoint=structuredClone(g)
 g.phase='battle';g.glutton=0
 const team=army(g)
 if(team.every(p=>p.t==='P'))track(g,'pawnOnly')
 if(ofType(g,'B').length>=5)track(g,'fiveB')
 if(ofType(g,'Q',stock(g)).length>=3)track(g,'threeQ')
 if(stock(g).length>=reserveLimit(g))track(g,'fullStock')
 if(ofType(g,'K').some(p=>near(g,p.pos).length>=3))track(g,'kingThree')
 payFor(g,'sleep',stock(g).length)
 payFor(g,'church',2*ofType(g,'B').length)
 payFor(g,'watch',3*ofType(g,'R').filter(p=>!near(g,p.pos).length).length)
 if(team.every(p=>!black(g,p.pos))&&active(g,'light'))pay(g,7)
 if(!g.changed&&active(g,'sparta'))pay(g,7)
 if(active(g,'lemon'))grant(g,'P')
 if(ofType(g,'K').some(k=>near(g,k.pos).length)&&active(g,'lily'))for(const k of ofType(g,'K'))near(g,k.pos).forEach(p=>gold(g,p))
 if(has(g,'wheel')&&chance(g,7,'wheel'))own(g).forEach(p=>gold(g,p))
 if(has(g,'letter')){if(chance(g,5,'letter'))pay(g,5);if(chance(g,3,'letter'))pay(g,2)}
 if(active(g,'invest')){pay(g,4);if(chance(g,7)){drop(g,'invest');pay(g,-20)}}
 if(active(g,'soul')){const p=pick(g,team);p.phantom=true;p.gold=false;grant(g,p.t)}
 if(active(g,'gift'))addCard(g)
 if(team.every(p=>is(g,p,'P'))&&active(g,'nemo')){addCard(g);addCard(g)}
 log(g,'대국 시작')
 if(g.level>=3){reply(g);g.replied=true;if(nextPromotion(g))return}
 threats(g)
 check(g)
}
function promoteLater(g,p){
 if(p&&!g.promotions.includes(p.id))g.promotions.push(p.id)
}
function nextPromotion(g){
 while(g.promotions.length){
  const id=g.promotions.shift(),p=g.units.find(q=>q.id===id)
  if(!is(g,p,'P'))continue
  const choices=g.level>=3?['K',...sample(g,['P','N','B','R','Q'],2)]:types
  g.pending={kind:'promote',id,choices}
  return true
 }
 return false
}
export const promotionCost=(g,t)=>g.level===5?({P:0,K:0,B:2,N:3,R:4,Q:6})[t]:0
export function promote(g,t){
 const choice=g.pending
 if(choice?.kind!=='promote'||!choice.choices.includes(t)||g.cash<promotionCost(g,t))return
 const p=g.units.find(q=>q.id===choice.id)
 g.pending=null
 if(p){
  emit(g,'promote',{to:p.pos,t})
  pay(g,-promotionCost(g,t));p.t=t;p.promoted=true
  log(g,names[t]+' 승급')
  track(g,'promote'+t);if(t!=='Q')track(g,'nonQueen')
  if(p.phantom)track(g,'phantomPromotion')
  if(ofType(g,'P').some(q=>q!==p))track(g,'otherPawn')
  if(Object.values(g.tiles).filter(t=>t==='bless').length>=8)track(g,'holyPromotion')
  if(active(g,'ceo'))p.base=t
  if(active(g,'flag'))pay(g,3)
  if(has(g,'larva')&&chance(g,2,'larva'))grant(g,'P')
  if(active(g,'fairy'))tile(g,'bless')
  if(active(g,'winter'))own(g).forEach(q=>q.phantom=false)
  if(t!=='Q'&&active(g,'clown'))tile(g,{R:'protect',N:'trap',B:'bless',K:'gold',P:'phantom'}[t])
  payFor(g,'rear',4*ofType(g,'N').length)
  if(active(g,'throne'))grant(g,'K')
  if(active(g,'anna'))grant(g,t)
  if(active(g,'crown'))g.skip=true
 }
 if(!nextPromotion(g)){if(g.turn===0){threats(g);check(g)}else finishTurn(g)}
}
function bury(g,p){
 remove(g,p)

}
function lose(g,p,fall=false){
 const i=p.pos
 if(fall&&active(g,'depth'))pay(g,4)
 if(fall&&active(g,'valhalla'))grant(g,p.t,'phantom')
 if(p.enemy){remove(g,p);const left=enemies(g);if(left.length===1)left[0].elite=false;return}
 if(p.gold){track(g,'lostGold');if(active(g,'geode'))pay(g,5)}
 if(fall)track(g,'fall')
 else{
  track(g,'lost'+p.t)
  if(p.t==='N')track(g,'gameLostN')
  if(p.bless)track(g,'lostBless')
  if(p.t==='P'&&Object.values(g.tiles).filter(t=>t==='trap').length>=5)track(g,'poached')
 }
 if(!fall&&!p.phantom&&g.level<2)g.grave=[p.t,...g.grave].slice(0,5)
 if(!fall)g.lastLost=p.t
 if(!fall&&p.bless&&stock(g).length<reserveLimit(g)){
  p.pos=null;p.bless=0;p.gold=false;p.kills=0
  if(p.promoted)p.base=p.t
  if(has(g,'miracle')&&chance(g,2,'miracle'))grant(g,p.t)
 }else bury(g,p)
 if(has(g,'sacrifice')&&++g.losses%3===0&&fired(g,'sacrifice'))addCard(g)
 if(fall)return
 if(active(g,'grave'))pay(g,2)
 if(active(g,'inherit'))gold(g,pick(g,army(g)))
 if(black(g,i)&&active(g,'demon'))g.skip=true
 if(is(g,p,'P')){
  if(active(g,'poach'))paint(g,i,'trap')
  if(active(g,'cape'))promoteLater(g,pick(g,ofType(g,'P')))
 }
 if(is(g,p,'R')){
  if(active(g,'dark'))setTile(g,i,'protect')
  if(active(g,'wreck'))grant(g,'K')
  if(active(g,'roooook'))pay(g,1)
 }
 if(is(g,p,'N')){
  if(active(g,'shoe'))pay(g,3)
  if(active(g,'jokey'))grant(g)
 }
 if(is(g,p,'B')){
  if(active(g,'goat'))grant(g)
  if(active(g,'relic'))paint(g,i,'phantom')
 }
 if(is(g,p,'K')&&active(g,'fallen'))grant(g,'P')
 if(is(g,p,'Q')&&once(g,'ant'))for(let n=0;n<3;n++)grant(g,'P')
}
function collapse(g,i){
 if(i===undefined||g.holes.includes(i))return
 const p=at(g,i)
 if(p)lose(g,p,true)
 emit(g,'fall',{to:i,ally:p&&!p.enemy?p.t:null})
 g.holes.push(i)
 log(g,coord(g,i)+' 붕괴')
}
function collapseBatch(g,positions){
 const golden=army(g).filter(p=>p.gold&&positions.includes(p.pos)).length
 for(const i of positions)collapse(g,i)
 if(!enemies(g).length)g.fallenGold=golden
}
function copyStock(g){
 const q=pick(g,stock(g))
 if(q)grant(g,q.t)
}
function changePawn(g){morph(pick(g,ofType(g,'P')),pick(g,types.filter(t=>t!=='P')))}
function capture(g,p,q,isolated,threatensKing){
 const dark=black(g,p.pos),onWhite=!dark||(has(g,'yang')&&chance(g,2,'yang')),onBlack=dark||(has(g,'yin')&&chance(g,2,'yin'))
 track(g,'take');track(g,'take'+p.t)
 if(p.t==='P'&&q.t==='Q')track(g,'pawnQueen')
 if(p.promoted)track(g,'promotedTake')
 if(p.gold)track(g,'goldTake')
 if(p.phantom)track(g,'phantomTake')
 if(q.trap)track(g,'takeTrapped')
 if(threatensKing)track(g,'defend')
 if(g.crumbling)track(g,'crumbleTake')
 if(p.t==='N'&&onBlack)track(g,'darkN')
 if(p.t==='B'&&onBlack)track(g,'darkB')
 if(p.t==='Q'&&onWhite)track(g,'lightQ')
 if(p.t==='Q'&&!enemies(g).length)track(g,'lastQ')
 if(g.turn===1&&active(g,'rage'))pay(g,4)
 if(g.crumbling&&active(g,'axe'))pay(g,3)
 if(threatensKing&&!is(g,p,'K')&&active(g,'guard'))g.skip=true
 if(has(g,'key')&&!g.used.key&&chance(g,2,'key')){g.used.key=true;grant(g)}
 if(has(g,'mirror')&&p.t===q.t&&chance(g,2,'mirror'))grant(g,q.t)
 if(has(g,'wisp')&&onWhite&&chance(g,3,'wisp'))paint(g,p.pos,'phantom')
 if(has(g,'dina')&&chance(g,4,'dina'))status(g,pick(g,enemies(g)),'trap')
 if(p.gold&&active(g,'goldPay'))pay(g,2)
 if(p.phantom&&active(g,'ice'))grant(g,q.t,'phantom')
 if(active(g,'necro'))p.phantom=false
 if(p.promoted&&active(g,'medal'))p.base=p.t
 if(is(g,p,'P')){
  if(active(g,'bug'))pay(g,2)
  if(active(g,'thunder'))g.skip=true
 }
 if(is(g,p,'R')&&isolated){
  if(active(g,'scout'))addCard(g)
  if(active(g,'catapult'))g.skip=true
 }
 if(ofType(g,'R').some(r=>r!==p&&(r.pos%g.w===p.pos%g.w||Math.floor(r.pos/g.w)===Math.floor(p.pos/g.w)))&&once(g,'banner'))status(g,p,'protect')
 if(is(g,p,'N')){
  if(once(g,'ludo'))grant(g,'N')
  if(once(g,'spike'))enemies(g).filter(e=>adjacent(g,e.pos,p.pos)).forEach(e=>status(g,e,'trap'))
  if(has(g,'cowboy')&&chance(g,3,'cowboy'))paint(g,p.pos,'trap')
  if(active(g,'whip'))morph(pick(g,ofType(g,'P',stock(g))),'N')
  if(onBlack&&active(g,'stallion'))g.skip=true
 }
 if(is(g,p,'B')){
  if(active(g,'musk'))grant(g,'K',chance(g,5)?'gold':'')
  if(has(g,'pot')){g.bishopKills.push(q.t);if(g.bishopKills.length===2){fired(g,'pot');grant(g,pick(g,g.bishopKills));g.bishopKills=[]}}
  if(onBlack&&active(g,'exorcist'))grant(g,q.t,'phantom')
  if(active(g,'glutton')){pay(g,-1);g.glutton++}
  if(onWhite&&active(g,'mime'))g.skip=true
 }
 if(is(g,p,'Q')){
  if(has(g,'love')&&chance(g,4,'love'))grant(g,q.t)
  if(onBlack&&active(g,'witch'))changePawn(g)
  if(onWhite&&active(g,'white'))copyStock(g)
  if(!enemies(g).length&&active(g,'beth'))pay(g,2)
 }
 if(++p.kills>=5&&g.level>=4){morph(p,pick(g,types.filter(t=>t!==p.t)));p.kills=0}
}

function land(g,p){
 for(const foe of enemies(g))if(foe.polymorph){foe.t='Q';foe.polymorph=false;log(g,'변신 · 적 퀸')}
 track(g,'gameLand');track(g,'land')
 if(g.tiles[p.pos])track(g,'landTile')
 if(g.tiles[p.pos]==='protect')track(g,'landProtect')
 if(p.phantom)track(g,'landPhantom')
 if(p.t==='N')drawUnlock(g,'luckyLand',4)
 if(active(g,'backup'))pay(g,2)
 if(active(g,'spy'))tile(g,'trap',i=>i%g.w===p.pos%g.w)
 if(black(g,p.pos)&&active(g,'warlock'))tile(g,'bless',i=>black(g,i))
 if(has(g,'frog')&&chance(g,2,'frog'))g.skip=true
 if(is(g,p,'R')&&once(g,'dungeon'))grant(g,'R')
 if(is(g,p,'N')&&active(g,'show'))addCard(g)
 if(is(g,p,'Q')){
  if(active(g,'princess'))near(g,p.pos).forEach(q=>status(g,q,'bless'))
  if(active(g,'valk'))changePawn(g)
 }
 if(active(g,'super'))near(g,p.pos).forEach(q=>status(g,q,'protect'))
 if(has(g,'spring')&&chance(g,2,'spring'))grant(g,p.t)
 if(once(g,'star'))gold(g,p)
 if(army(g).length<cap(g)&&active(g,'lich')){
  const i=pick(g,squares(g).filter(i=>!at(g,i)&&adjacent(g,i,p.pos)))
  if(i!==undefined)unit(g,p.t,i).phantom=true
 }
 if(g.tiles[p.pos]!=='curse'&&active(g,'supply'))trigger(g,p)
 if(p.t==='P'&&active(g,'diver'))promoteLater(g,p)
 if(g.level>=2&&random(g)<1/3)g.delayedFalls.push(pick(g,squares(g)))
}
function moved(g,p){
 if(p.t==='N')track(g,'moveN')
 if(p.t==='R'&&near(g,p.pos).some(q=>q.t==='K'))track(g,'rookKing')
 if(is(g,p,'R')&&has(g,'merc')){
  const kings=near(g,p.pos).filter(q=>is(g,q,'K'))
  if(kings.length){fired(g,'merc');status(g,p,'protect')}
  for(const king of kings)status(g,king,'protect')
 }
 if(is(g,p,'N')){
  if(active(g,'champ'))pay(g,1)
  if(has(g,'fork')&&moves(g,p).filter(i=>at(g,i)).length>=2&&chance(g,2,'fork'))g.skip=true
  if(has(g,'squire')&&near(g,p.pos).some(q=>is(g,q,'P'))&&chance(g,2,'squire'))g.skip=true
 }
 if(is(g,p,'B')&&active(g,'joker'))setTile(g,p.pos,pick(g,special))
 if(is(g,p,'K')){
  if(has(g,'xi')&&!black(g,p.pos)&&chance(g,2,'xi'))setTile(g,p.pos,'gold')
  if(has(g,'emperor')&&chance(g,2,'emperor'))pay(g,1)
 }
 if(p.t==='P'){
  const early=p.pos>=g.w&&has(g,'sword')&&near(g,p.pos).some(q=>is(g,q,'K'))
  if(early&&is(g,p,'P'))fired(g,'sword')
  if(p.pos<g.w||early)promoteLater(g,p)
 }
}
export const waitCost=g=>g.level&&!(boss(g)==='freeze'&&g.cash===0)?1:0
export const canWait=g=>g.phase==='battle'&&!g.pending&&(g.waits>0||has(g,'coconut'))&&g.cash>=waitCost(g)
function wait(g){
 track(g,'wait')
 if(Object.keys(g.tiles).length>=20)track(g,'waitTiles')
 if(enemies(g).some(p=>moves(g,p).some(i=>at(g,i))))track(g,'waitThreat')
 pay(g,-waitCost(g))
 if(!active(g,'coconut'))g.waits=Math.max(0,g.waits-1)
 const frozen=enemies(g).some(p=>p.freeze)
 if(frozen){
  g.pauseCrumble=true
  g.stasisWaits=(g.stasisWaits||0)+1
  if(g.stasisWaits>=3)for(const p of enemies(g))p.freeze=false
 }
 for(const caster of enemies(g).filter(p=>p.invoker)){
  const i=pick(g,squares(g).filter(j=>!at(g,j)))
  if(i!==undefined)unit(g,caster.t,i,true).summoned=true
 }
 if(active(g,'falling'))promoteLater(g,pick(g,ofType(g,'P')))
 payFor(g,'tax',ofType(g,'K').length)
 if(has(g,'chrys')&&chance(g,3,'chrys'))grant(g)
 if(has(g,'bride')&&chance(g,2,'bride'))grant(g,'Q','phantom')
 if(has(g,'invent')&&chance(g,3,'invent'))addCard(g)
 if(has(g,'recruit')&&chance(g,3,'recruit'))copyStock(g)
 if(g.crumbling&&active(g,'zen'))grant(g)
 if(has(g,'pray')&&stock(g).length&&chance(g,3,'pray')){
  const count=t=>stock(g).filter(p=>p.t===t).length
  grant(g,[...types].sort((a,b)=>count(b)-count(a))[0])
 }
 if(has(g,'choice')){
  const p=army(g).find(q=>moves(g,q).some(i=>at(g,i)))
  if(p&&fired(g,'choice'))pay(g,sellPrice(g,p))
 }
 if(g.lastLost&&active(g,'violet'))grant(g,g.lastLost,'phantom')
 if(active(g,'brush'))tile(g,pick(g,special))
 log(g,frozen?'대기 · 정지 해제 '+g.stasisWaits+'/3':'대기')
}
function step(g,p,i,cues=[]){
 const from=p.pos,q=at(g,i)
 emit(g,'move',{from,to:i,id:p.id,t:p.t,enemy:p.enemy,victim:q?.id})
 for(const id of cues)emit(g,'gambit',{id,to:i})
 const isolated=q&&!g.units.some(a=>a!==p&&a!==q&&adjacent(g,a.pos,i))
 const threatensKing=q&&!p.enemy&&moves(g,q).some(j=>is(g,at(g,j),'K'))
 const message=(p.enemy?'상대 ':'나 ')+names[p.t]+' '+(from===null?'투입':coord(g,from))+' → '+coord(g,i)+(q?' · '+names[q.t]+' 포획':'')
 if(q&&!p.enemy){
  g.captures=(g.captures||0)+1
  if(boss(g)==='mask'&&black(g,i)===maskBlack(g,g.turn-1))g.delayedFalls.push(i)

 }
 if(q){
  g.captured=true
  lose(g,q)
  if(active(g,'apocalypse'))grant(g,'N','phantom')
  if(p.enemy&&boss(g)==='shark'&&stock(g).length)bury(g,pick(g,stock(g)))
 }
 p.pos=i;g.last=[from,i];g.motion.push({from,to:i,id:p.id,enemy:p.enemy})
 if(!p.enemy){
  if(black(g,i))track(g,'black')
  if(g.turn===1){
   if(p.t==='P')track(g,'openP')
   if(active(g,'chrono'))status(g,p,'bless')
   if(is(g,p,'P')){
    if(active(g,'multiply'))grant(g,'P')
    if(active(g,'opening'))addCard(g)
   }
  }
  if(q)capture(g,p,q,isolated,threatensKing)
  if(from===null)land(g,p)
  else{trigger(g,p);moved(g,p)}
 }else{
  trigger(g,p)
  if(p.t==='P'&&i>=4*g.w)p.t='Q'
 }
 if(q&&!p.enemy)for(const foe of enemies(g))if(foe.crumbler)collapse(g,pick(g,squares(g)))
 if(q&&!p.enemy&&active(g,'enigma')){
  if(g.flipped.includes(i))g.flipped=g.flipped.filter(j=>j!==i)
  else g.flipped.push(i)
 }
 log(g,message)
 return !!q
}
// Only inspect a committed move, before the first-turn flag changes. Remove
// redundant modifiers in rack order so overlapping legal paths play once.
const movementCards=new Set(['mini','pope','pegasus','brave','empress','baron','dragon','hidden','goddess','jump','ghost'])
function movementCues(g,p,to){
 if(!observers.has(g)||p?.pos==null)return []
 const needed=g.cards.filter(id=>movementCards.has(id))
 let cards=g.cards
 for(const id of needed){
  const without=cards.filter(k=>k!==id)
  if(moves({...g,cards:without},p).includes(to))cards=without
 }
 return needed.filter(id=>cards.includes(id))
}
export function act(g,id,i){
 if(g.phase!=='battle'||g.pending)return false
 const p=g.units.find(q=>q.id===id)
 if(id===null?!canWait(g):!targets(g,p).includes(i))return false
 const cues=movementCues(g,p,i)
 g.turn++;g.motion=[];g.captured=false;g.pauseCrumble=false;g.waited=id===null;g.replied=false
 if(p)step(g,p,i,cues)
 else wait(g)
 if(!nextPromotion(g))finishTurn(g)
 return true
}
// The base opponent can be baited onto a falling square. Enhanced play
// projects the fall and the strongest immediate material reply. Evaluation
// never consumes the run RNG or invokes reward hooks on the real position.
function projected(g,p,i){
 const victim=at(g,i)
 const promotes=is(g,p,'P')&&(p.enemy?i>=4*g.w:i<g.w)
 const moved={...p,pos:i,t:promotes?'Q':p.t}
 if(p.enemy&&g.tiles[i]==='trap'&&!g.spent.includes(i))moved.trap=1
 const units=g.units.filter(q=>q!==victim).map(q=>q===p?moved:q)
 return {...g,units}
}
function exchangeRisk(position,opponents){
 let worst=0
 for(const reply of opponents)for(const i of moves(position,reply)){
  const victim=at(position,i)
  if(!victim)continue
  const after=projected(position,reply,i)
  const protectedLanding=!reply.enemy&&position.tiles[i]==='protect'&&!position.spent.includes(i)
  const defended=!protectedLanding&&after.units.some(p=>p.enemy===victim.enemy&&moves(after,p).includes(i))
  const loss=prices[victim.t]-(defended?prices[reply.t]*0.7:0)
  worst=Math.max(worst,loss)
 }
 return worst
}
function evaluateMove(g,p,i){
 const victim=at(g,i),position=projected(g,p,i),mover=at(position,i)
 const opponents=p.enemy?army(position):enemies(position)
 const finalCapture=victim&&!opponents.length&&(!p.enemy||!stock(g).length||boss(g)==='ban')
 if(finalCapture)return 1000
 const threatened=opponents.some(q=>moves(position,q).includes(i))
 const attacks=moves(position,mover).filter(j=>at(position,j))
 let score=victim?prices[victim.t]+2:0
 if(mover.t!==p.t)score+=6
 score+=attacks.length*0.6-Math.abs(i%g.w-(g.w-1)/2)*0.04
 if(!g.enhanced){
  if(threatened)score-=prices[mover.t]*0.48
  // Seeded variation keeps saves reproducible without exposing future draws.
  const jitter=Math.imul(g.seed^Math.imul(p.id,7919)^i,2654435761)>>>0
  return score+(g.tutorial&&g.game===1?0:jitter/4294967296*1.8)
 }
 const falling=new Set([...g.warning,...g.delayedFalls])
 if(falling.has(i))return score-100
 if(falling.has(p.pos))score+=prices[p.t]+3
 if(mover.trap)score-=3
 if(victim?.bless)score-=prices[victim.t]
 position.units=position.units.filter(q=>!falling.has(q.pos)).map(q=>({...q,protect:Math.max(0,(q.protect||0)-1)}))
 position.holes=[...g.holes,...falling]
 const replies=p.enemy?army(position):enemies(position)
 if(!replies.length&&(!p.enemy||!stock(g).length))return 900
 score-=exchangeRisk(position,replies)
 if(threatened)score-=0.25
 if(victim&&boss(g)==='double')score+=4
 return score
}
export function chooseMove(g,enemy=true){
 let best=null,high=-Infinity
 for(const p of enemy?enemies(g):army(g))for(const i of moves(g,p)){
  const score=evaluateMove(g,p,i)
  if(score>high){high=score;best={id:p.id,i}}
 }
 return best
}
function reply(g){
 g.responding=true
 for(let n=0;n<=g.units.length+10;n++){
  const action=chooseMove(g)
  if(!action){if(enemies(g).some(p=>p.trap&&moves(g,{...p,trap:0}).length))track(g,'trapSkip');log(g,'상대 대기');break}
  const took=step(g,g.units.find(p=>p.id===action.id),action.i)
  if(!took||boss(g)!=='double'||!army(g).length)break
 }
 g.responding=false
}
function threats(g){
 for(const e of enemies(g)){
  const threatened=moves(g,e).map(i=>at(g,i)).filter(Boolean)
  track(g,'threat',threatened.length)
  if(threatened.length>=2&&has(g,'bait')&&chance(g,3,'bait')){status(g,e,'trap');e.trap++}
  for(const p of threatened){
   if(is(g,p,'Q')&&once(g,'chicken'))grant(g,'P')
   if(has(g,'oldShield')&&chance(g,7,'oldShield'))status(g,p,'protect')
   if(has(g,'idol')&&chance(g,5,'idol'))status(g,p,'bless')
  }
 }
}
// Recycled reserves can reset quiet indefinitely. Allow two turns per
// original square before forcing the normal warning and collapse sequence.
export const crumbleLimit=g=>10*g.w
function crumble(g){
 const limit=g.turn>=crumbleLimit(g)
 if(g.pauseCrumble&&!g.crumbling&&!limit)return
 g.quiet=g.captured?0:g.quiet+1
 if(!g.crumbling&&(limit||g.quiet>=crumbleAfter(g))){
  g.crumbling=true;track(g,'crumble')
  if(ofType(g,'B').length>=4)track(g,'crumbleB')
  if(active(g,'scepter'))grant(g,'B')
  if(active(g,'chamber'))for(const p of ofType(g,'B'))gold(g,p)
  log(g,(limit?'장기전 · ':'')+'붕괴 시작 · 빗금 칸을 피하세요.')
 }
 if(!g.crumbling)return
 collapseBatch(g,g.warning)
 g.warning=sample(g,squares(g),g.level>=3?3:2)
}
function finishTurn(g){
 if(!g.replied){
  if(g.turn===1&&ofType(g,'R').length&&active(g,'protector'))ofType(g,'R').forEach(p=>status(g,p,'protect'))
  if(has(g,'hour'))g.hourTurns=((g.hourTurns||0)+1)%5
  if(has(g,'banana')&&chance(g,10,'banana')||has(g,'hour')&&g.hourTurns===0&&fired(g,'hour')||
   has(g,'castle')&&ofType(g,'K').length&&ofType(g,'R').length&&chance(g,3,'castle'))g.skip=true
  if(has(g,'billion')&&chance(g,4,'billion'))pay(g,own(g).filter(p=>p.gold).length)
  for(const pair of ['PR','BQ','PN','RK','RN'])if([...pair].every(t=>ofType(g,t).length))track(g,'pair'+pair)
  if(ofType(g,'N').length&&army(g).some(p=>p.promoted))track(g,'pairNP')
  if(enemies(g).length){
   if(g.bribes>0){g.bribes--;g.skip=true}
   if(g.skip){emit(g,'skip');track(g,'skip');if(g.cash<10)track(g,'poorSkip');g.skip=false;log(g,'상대 차례 생략');if(active(g,'bullet'))pay(g,1)}
   else reply(g)
  }
  g.replied=true
  if(nextPromotion(g))return
 }
 for(const p of g.units)for(const k of ['protect','trap','bless'])if(p[k])p[k]--
 g.boost=g.waited&&active(g,'patience')
 for(const p of enemies(g))p.summoned=false
 if(enemies(g).length)collapseBatch(g,g.delayedFalls||[])
 g.delayedFalls=[]
 if(enemies(g).length){crumble(g);threats(g)}
 check(g)
}
function lifeline(g){
 if(!stock(g).length&&active(g,'life')){drop(g,'life');for(let n=0;n<3;n++)grant(g)}
}
function check(g){
 lifeline(g)
 if(!own(g).length||!army(g).length&&boss(g)==='ban'&&enemies(g).length){end(g,'아군이 전멸했습니다.');return}
 if(!enemies(g).length){settle(g);return}
 const team=army(g)
 if(team.some(p=>moves(g,p).some(i=>!g.warning.includes(i))))return
 // A reserve piece that can still enter the board (outside collapsing squares) is a legal move, so it is not a stalemate.
 if(stock(g).some(p=>targets(g,p).some(i=>!g.warning.includes(i))))return
 if(++g.draws>=3){end(g,'이번 스테이지에서 세 번 교착됐습니다.');return}
 // An old save without a restore point cannot roll back; end cleanly instead of erasing the run.
 if(!g.checkpoint){end(g,'교착됐지만 되돌릴 배치 기록이 없습니다.');return}
 const saved=g.checkpoint,draws=g.draws,progress=g.progress,seen=g.seen
 for(const key of Object.keys(g))delete g[key]
 Object.assign(g,saved,{draws,progress,seen,checkpoint:null})
 log(g,'교착 '+draws+'/3 · 배치부터 다시 시작합니다.')
}
function end(g,reason){track(g,'lose');g.phase='lost';g.reason=reason;g.checkpoint=null}
function settle(g){
 const team=army(g),before=g.cash
 if(g.turn<7)track(g,'fast')
 if(ofType(g,'K').length>=5)track(g,'fiveK')
 if(!has(g,'lavender')&&stock(g).filter(p=>p.phantom).length>=7)track(g,'vanishSeven')
 if(boss(g))drawUnlock(g,'luckyBoss',10)
 if(boss(g)==='mask')track(g,maskBlack(g,g.turn-1)?'maskBlack':'maskWhite')
 if(boss(g)==='freeze')track(g,'freezeBoss')
 const interest=g.tutorial&&g.game===1?0:Math.min(5,Math.floor(before/(g.level?15:5)))
 const prize=rewardByRound[(g.game-1)%5]
 const captures=g.captures||0
 const golden=(own(g).filter(p=>p.gold).length+(g.fallenGold||0))*2
 payFor(g,'family',5*new Set(ofType(g,'K').flatMap(k=>near(g,k.pos))).size)
 if(team.length&&team.every(p=>black(g,p.pos))&&active(g,'shadow'))pay(g,10)
 if(team.length===1&&active(g,'survivor'))pay(g,10)
 if(g.turn<7&&active(g,'savage'))pay(g,5)
 if(active(g,'limited'))g.bonus.limited+=3
 if(boss(g)&&active(g,'tooth'))g.bonus.tooth+=10
 if(own(g).every(p=>p.phantom))(team[0]||own(g)[0]).phantom=false
 for(const p of own(g)){
  if(p.phantom&&!has(g,'lavender')){remove(g,p);if(active(g,'ouija'))pay(g,2);continue}
  if(p.phantom)active(g,'lavender')
  if(p.gold)active(g,'midas')
  const clean={id:p.id,t:p.base,base:p.base,pos:p.pos,enemy:false,kills:0,phantom:p.phantom,gold:p.gold&&has(g,'midas')}
  Object.keys(p).forEach(k=>delete p[k]);Object.assign(p,clean)
 }
 g.reward={prize,captures,interest,golden,extra:g.cash-before}
 pay(g,prize+captures+interest+golden)
 if(g.game===(g.level===5?30:25))g.medalCards=[...g.cards]
 for(const id of [...g.cards])if(++g.age[id]>=5&&g.level>=4)drop(g,id)
 // The battle is over: its collapsed squares are gone before pieces return, so no piece ends on a hole.
 g.holes=[];g.warning=[];g.delayedFalls=[];g.crumbling=false
 // Surviving pieces return to their formation slots before the next shop.
 const formation=new Map((g.checkpoint?.units||[]).map(p=>[p.id,p.pos]))
 for(const p of own(g))p.pos=formation.get(p.id)??null
 deploy(g);lifeline(g)
 g.won++;g.checkpoint=null;g.phase=g.game===30||g.game===25&&g.level!==5?'clear':'reward'
 if(g.phase==='clear')track(g,'clear')
 log(g,'승리 · 총 $'+(g.cash-before))
}

export const price=(g,n)=>Math.max(1,Math.floor(n*(g.level?120:100)*(has(g,'discount')?70:100)/10000))
export const upgradeCost=g=>10+(g.limit-3)*5
export const reviveCost=g=>3*g.revives
export function sellPrice(g,p){
 let n=Math.floor(prices[p.base]/2)
 if((is(g,p,'B')||has(g,'plague'))&&has(g,'glutton'))n+=g.glutton||0
 if(is(g,p,'N')&&has(g,'dealer'))n*=2
 if(has(g,'mask'))n+=2
 return p.phantom?(has(g,'lantern')?Math.floor(n/2):0):n
}
export const cardValue=(g,id)=>Math.floor(gambits[id].cost/2)+(g.bonus[id]||0)
function drawCard(g,weights,excluded=[]){
 const pool=cardPool(g).filter(id=>!excluded.includes(id))
 const rarity=weighted(weights,random(g),r=>pool.some(id=>gambits[id].rarity===r))
 return pick(g,pool.filter(id=>gambits[id].rarity===rarity))
}
function roll(g,refresh=false){
 const old=g.offers||[]
 const kept=old.filter(o=>refresh&&o.tier||o.locked&&!o.sold&&!(o.id&&has(g,o.id)))
 const pieces=kept.filter(o=>o.kind==='piece')
 const cards=kept.filter(o=>o.kind==='card')
 const machines=kept.filter(o=>o.tier)
 while(pieces.length<1+Number(has(g,'stock'))){
  const t=weighted(pieceWeights.shop,random(g),t=>g.level<2||t!=='Q')
  pieces.push({kind:'piece',t,cost:prices[t]})
 }
 if(pieces.length>1)active(g,'stock')
 if(cards.length<2)active(g,'cave')
 if(!refresh)active(g,'addict')
 const weights=has(g,'cave')?rarityWeights.cave:rarityWeights.shop
 while(cards.length<2){
  const id=drawCard(g,weights,cards.map(o=>o.id))
  if(!id)break
  cards.push({kind:'card',id,cost:gambits[id].cost})
 }
 if(!refresh)while(machines.length<3+Number(has(g,'addict')))machines.push({...pick(g,tokens)})
 g.offers=[...pieces,...cards,...machines]
}
export function lockOffer(g,index){
 const offer=g.offers?.[index]
 if(g.phase!=='shop'||g.pending||!offer||offer.sold)return false
 offer.locked=!offer.locked
 return true
}
export function shop(g){
 if(!['reward','clear'].includes(g.phase))return
 if(g.phase==='clear'||g.game>=30)return
 if(boss(g))g.draws=0
 g.game++
 track(g,'stage'+stage(g))
 const width=Math.min(8,4+stage(g))
 const remap=i=>Math.floor(i/g.w)*width+i%g.w
 g.flipped=(g.flipped||[]).map(remap)
 const permanent={}
 for(const [i,t] of Object.entries(g.tiles))if(t!=='curse')permanent[i]=t
 g.tiles=Object.fromEntries(Object.entries(permanent).map(([i,t])=>[remap(+i),t]))
 for(const p of own(g))if(p.pos!==null)p.pos=remap(p.pos)
 g.w=width;g.holes=[];g.spent=[];g.warning=[];g.last=[];g.phase='shop';g.traded=false;g.purchased=false;g.secretMask=false
 g.copyType=pick(g,types);g.pending=null;g.rerolls=0;g.barterLeft=5
 roll(g)
 if(g.tutorial&&g.game===2){
  g.offers[1]={kind:'card',id:'thunder',cost:gambits.thunder.cost}
  g.offers.splice(3,3,...[tokens[5],tokens[2],tokens[3]].map(o=>({...o})))
 }
}
export function leave(g){
 if(g.phase!=='shop'||g.pending)return
 if(active(g,'egg'))g.eggExits=(g.eggExits||0)+1
 if(active(g,'genes'))g.genesType=pick(g,types)
 if(has(g,'afk')&&!g.purchased&&++g.skipped>=3){
  fired(g,'afk');drop(g,'afk')
  for(let n=0;n<2;n++)addCard(g,pick(g,cardPool(g,'Legendary')))
  for(let n=0;n<3;n++)grant(g,undefined,'',true)
  g.skipped=0
 }
 for(const p of army(g))if(p.pos<3*g.w)p.pos=null
 deploy(g)
 prepare(g)
}
export function sell(g,id){
 if(!['shop','battle','setup'].includes(g.phase)||g.pending)return false
 if(typeof id==='string'){
  if(!has(g,id)||id==='porter'&&army(g).length>=cap(g)&&stock(g).length>=reserveLimit(g))return false
  fired(g,id);track(g,'sellCard');if(id==='alchemy')track(g,'sellAlchemy')
  pay(g,cardValue(g,id));drop(g,id)
  if(id==='evolution')ofType(g,'P',own(g)).forEach(p=>morph(p,'Q'))
  if(id==='copycat')ofType(g,'B',own(g)).forEach(p=>morph(p,g.copyType||'P'))
  if(id==='missing')own(g).forEach(p=>morph(p,weighted(pieceWeights.transform,random(g))))
  if(id==='genes')addCard(g,pick(g,cardPool(g).filter(k=>gambits[k].desc.includes(names[g.genesType]))))
  if(id==='egg')for(let n=0;n<2;n++)addCard(g,pick(g,cardPool(g,eggRarity(g))))
  if(active(g,'alchemy'))grant(g)
  if(g.phase==='battle'&&active(g,'bribe'))g.bribes=(g.bribes||0)+1
 }else{
  const p=own(g).find(p=>p.id===id)
  if(!p||own(g).length===1||g.phase==='battle'&&p.pos!==null)return false
  if(g.phase==='setup'&&boss(g)==='shuffle')track(g,'glitched')
  track(g,'sell'+p.t)
  if(p.phantom)track(g,'sellPhantom')
  if(p.t==='B'){track(g,'runSellB');drawUnlock(g,'luckySale',20)}
  if(p.phantom)active(g,'lantern')
  if(!p.phantom||has(g,'lantern')){
   if(is(g,p,'N'))active(g,'dealer')
   if((is(g,p,'B')||has(g,'plague'))&&g.glutton)active(g,'glutton')
   active(g,'mask')
  }
  pay(g,sellPrice(g,p));remove(g,p)
  if(is(g,p,'R')&&active(g,'scale'))grant(g,'N')
  if(is(g,p,'B')||has(g,'plague')){
   if(active(g,'scale'))grant(g,'K')
   if(active(g,'candle'))tile(g,'bless',i=>!at(g,i))
   if((g.barterLeft??5)>0&&active(g,'barter')){
    g.barterLeft=(g.barterLeft??5)-1
    grant(g)
   }
  }
  if(has(g,'exchange')&&++g.sold%3===0&&fired(g,'exchange'))addCard(g)
 }
 g.traded=true;lifeline(g)
 if(g.phase==='battle')check(g)
 return true
}
export function trade(g,action,index){
 if(g.phase!=='shop'||g.pending)return false
 const offer=g.offers[index],dead=g.grave[index]
 const spend=n=>{if(g.cash<n)return false;pay(g,-n);g.traded=true;return true}
 if(action==='reroll'){
  if(!spend(rerollCost(g)))return false
  g.rerolls=(g.rerolls||0)+1;g.skipped=0;g.purchased=true
  if(stage(g)>2&&!available(g.progress,'mask'))g.secretMask=random(g)<1/3
  roll(g,true);return true
 }
 if(action==='upgrade'){
  if(g.limit>=9||!spend(upgradeCost(g)))return false
  g.limit++;return true
 }
 if(action==='revive'){
  if(!dead||stock(g).length>=reserveLimit(g)||!spend(reviveCost(g,dead)))return false
  g.grave.splice(index,1);g.revives++;grant(g,dead);return true
 }
 if(action!=='buy'||!offer||offer.sold)return false
 const {kind,id,t,tier}=offer
 if(['piece','slot'].includes(kind)&&stock(g).length>=reserveLimit(g))return false
 if(['card','capsule'].includes(kind)&&(g.cards.length>=slots(g)||has(g,id)))return false
 if(!spend(price(g,offer.cost)))return false
 if(price(g,offer.cost)<Math.max(1,Math.floor(offer.cost*(g.level?1.2:1))))active(g,'discount')
 offer.sold=true;offer.locked=false;g.skipped=0;g.purchased=true
 if(kind==='piece'){
  if(t==='K')track(g,'runBuyK')
  grant(g,t)
  if(t==='N'&&has(g,'foal')&&chance(g,2,'foal'))grant(g,'P')
 }else if(kind==='card')addCard(g,id)
 else{
  track(g,'token');if(kind==='capsule')track(g,'capsule')
  if(active(g,'favor'))grant(g)
  if(has(g,'carousel')&&chance(g,2,'carousel'))grant(g,'N')
  if(kind==='slot'){
   const reels=Array.from({length:tier},()=>weighted(pieceWeights.reel,random(g)))
   g.pending={kind,tier,reels}
  }else if(kind==='capsule'){
   const rarity=active(g,'lucky')?'Legendary':weighted(rarityWeights.capsule,random(g))
   g.pending={kind:'choose',rarity,choices:sample(g,cardPool(g,rarity),3)}
  }else g.pending={kind:'pin',exits:sample(g,special,Math.min(3,tier+1))}
 }
 return true
}
export function token(g,value){
 const a=g.pending
 if(g.phase!=='shop'||!a)return false
 if(value==='pass'){g.pending=null;return true}
 if(a.kind==='slot'&&value==='spin'){
  g.pending={kind:'pieceChoice',reels:a.reels}
 }else if(a.kind==='pieceChoice'&&a.reels.includes(value)){
  if(stock(g).length>=reserveLimit(g))return false
  grant(g,value)
  g.pending=null
 }else if(a.kind==='choose'&&a.choices.includes(value)&&addCard(g,value)){
  if(gambits[value].rarity==='Legendary')track(g,'legendary')
  g.pending=null
 }else if(a.kind==='pin'&&Number.isFinite(value)&&value>=0&&value<=1){
  // The release point is a fraction of the board width. Reflect at the rails.
  const path=[value]
  for(let n=0;n<7;n++){
   const x=path.at(-1)+(random(g)<0.5?-1:1)/9
   path.push(x<0?-x:x>1?2-x:x)
  }
  const exit=Math.min(a.exits.length-1,Math.floor(path.at(-1)*a.exits.length))
  g.pending={kind:'pinResult',t:a.exits[exit],exits:a.exits,path,left:1}
 }else if(a.kind==='pinResult'&&value==='place')a.kind='tile'
 else if(a.kind==='tile'&&squares(g).includes(value)){
  setTile(g,value,a.t)
  if(--a.left===0)g.pending=null
 }else if(a.kind==='result'&&value==='ok')g.pending=null
 else return false
 return true
}

// Upgrade copies in memory, including the retry checkpoint. Leave unrelated
// keys, negotiated shop prices and already paid rewards intact.
export function migrate(data){
 const replacements=new Map([['horse','clown'],['shield','graal'],['trojan','missing']])
 const rename=id=>replacements.get(id)||id
 const list=ids=>[...new Set((ids||[]).map(rename))]
 const progress=p=>({counts:{},...p,open:list(p?.open)})
 data.progress=progress(data.progress)
 data.seen=list(data.seen)
 function visit(g){
  if(!g)return
  const legacy=!g.rulesVersion
  g.rulesVersion=2
  g.progress=progress(g.progress||data.progress)
  for(const key of ['cards','seen','medalCards'])if(g[key])g[key]=list(g[key])
  for(const key of ['age','bonus','used'])if(g[key])g[key]=Object.fromEntries(Object.entries(g[key]).map(([id,n])=>[rename(id),n]))
  for(const o of g.offers||[])if(o.id)o.id=rename(o.id)
  for(const p of g.units){delete p.queenMove;delete p.kingMove}
  g.enhanced??=false;g.flipped??=[];g.delayedFalls??=[];g.wheelPiece??='Q'
  g.bribes??=0;g.stasisWaits??=0;g.hourTurns??=0;g.barterLeft??=5
  if(legacy&&g.phase==='shop')g.purchased=!!g.traded
  g.gameCounts??={};g.runCounts??={};g.unlockSeed??=g.seed;g.motion??=[]
  g.captures??=own(g).reduce((n,p)=>n+(p.kills||0),0)
  if(g.reward)g.reward.captures??=0
  if(has(g,'genes'))g.genesType??=pick(g,types)
  if(legacy&&g.phase==='setup'&&boss(g)==='shuffle')shuffleArmy(g)
  const a=g.pending
  if(a?.kind==='choose')a.choices=list(a.choices)
  if(a?.kind==='capsule'){
   const rarity=pick(g,a.rarities)||'Common'
   g.pending={kind:'choose',rarity,choices:sample(g,cardPool(g,rarity),3)}
  }
  if(a?.kind==='pin'&&!a.exits)a.exits=sample(g,special,3)
  if(a?.kind==='pinResult'&&!a.exits){a.exits=[a.t];a.path=a.path.map(x=>0.1+x*0.2)}
  visit(g.checkpoint)
 }
 visit(data.run)
 return data
}
