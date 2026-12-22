import {month,kind,has,score,combos,blocked,relics,boss,upgrades,rents,label,bonusCards,isBonus,tier,odds,opening,house} from './rh-data.mjs'
export const profile=()=>({xp:0,awards:[],stats:{},haptic:false,punch:true,petals:0,spent:0,up:{},floor:0,best:0,wins:0,plays:0,seen:[],volume:78,tone:1,speed:1,labels:true,guide:true,run:null})
export const upgradePrice=(p,id)=>upgrades[id][2]*(id==='free'||id==='cap'?(p.up[id]||0)+1:1)
export function upgrade(p,id){
 if(p.run&&!p.run.end)return
 if(id==='reset'){p.petals+=p.spent;p.spent=0;p.up={};return}
 const max=upgrades[id][3],n=p.up[id]||0,price=upgradePrice(p,id)
 if(!lockReason(p,id)&&n<max&&p.petals>=price){p.petals-=price;p.spent+=price;p.up[id]=n+1}
}
function rand(r){r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0;return r.seed/4294967296}
function shuffle(r,a){
 a=[...a]
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rand(r)*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const take=(a,c)=>a.splice(a.indexOf(c),1)[0]
const add=(r,n,extra={})=>({id:++r.uid,n,...extra})
export function start(p,floor=0,seed=Date.now(),guide=false,assist=false,spring=false){
 const r=p.run={floor,shakeNeedsRelic:!p.house,house:!!p.house,seed:seed>>>0,initial:seed>>>0,uid:0,round:1,gold:p.up.cash||0,up:{...p.up},levels:{},relics:[],earned:0,guide,history:[],deck:[]}
 r.deck=Array.from({length:48},(_,n)=>add(r,n))
 if(floor>=5)r.deck.push(add(r,50))
 const trial=assist&&floor===0&&!p.up.coupon
 if(trial)r.trialCoupon=true
 if(spring&&floor===0)r.springAid=true
 Object.assign(r,{coupon:!!p.up.coupon||trial,unlockBust:!!p.stats?.bust,buys:0,rolls:0,opened:{},rider:p.up.rider?'pending':'',stats:{}})
 r.riderOptions=[...sample(r,['seed','wayfarer','clean','reweave','promise','plain','animal','ribbon'],2),sample(r,['debt','risk','monthPack','heavyLight','curseLight','heavyChange'],1)[0]]
 r.monthOptions=sample(r,Array.from({length:12},(_,i)=>i+1),3)
 r.brightOptions=sample(r,[0,8,28,40,44],3)
 r.promise=false
 p.plays++;deal(r)
 return r
}
// Floor surcharges round to the nearest point so the 1-point move-in rent is not doubled by rounding up.
export function rent(r,m=r.round){
 if(m===3&&r.floor===0&&r.springAid)return 4
 return Math.round((r.rider==='risk'&&m===1?2:1)*rents[Math.min(11,m-1)]*(r.floor>=8?1.8:r.floor>=4||r.floor>=3&&m%3===0?1.25:1))
}
const normal=c=>month(c)>0
const sort=a=>a.sort((a,b)=>a.n-b.n)
// The notice and the eventual restriction must agree across reloads, purchases
// and rerolls. Keep this stream independent of the deck and preserve old saves.
export function embargo(r,m=r.round){
 const end=Math.min(12,Math.ceil(m/3)*3)
 if((r.round===end||r.round===13&&end===12)&&r.bans?.length)return r.bans
 const rng={seed:((r.initial||0)^Math.imul(end,0x9e3779b9))>>>0}
 return shuffle(rng,end===12?Object.keys(blocked):['hong','blue','trio','moon','flower','bright','animal','ribbon','plain']).slice(0,r.floor>=6&&end<12?2:1)
}
export function deal(r){
 if(r.trialCoupon&&r.round>2)r.coupon=false
 const repeat=r.round===13?r.bans:null
 Object.assign(r,{phase:'hand',hand:[],field:[],won:[],fallen:[],go:0,shake:false,doubled:false,turn:0,prev:0,prevBase:0,pending:null,queue:[],held:[],busts:[],swapped:false,peeked:false,log:[],last:null,report:null,offers:[],bans:[],monthGold:r.gold,passGift:false,monthly:null,continueMult:null,firstStop:null})
 if(r.round%3===0||r.round===13)r.bans=repeat?.length?repeat:embargo(r)
 r.stock=shuffle(r,r.deck.map(c=>({...c})))
 Object.assign(r,{omen:has(r,'scry')?4:3,chain:0,known:false,scryUsed:0,shakeMonth:0,turnStart:0,burst:0,bustPiles:[],bomb:false,soldBright:0,openedCup:false,greenReady:[],previous:{},newRows:[]})
 if(r.guide&&r.floor===0&&r.round===1){
  const order=[2,5,10,14,21,26,29,46,0,4,8,12,20,24,28,36,44,6,18,39,32,33,30,37,17,13,27,34]
  r.stock.sort((a,b)=>(order.includes(a.n)?order.indexOf(a.n):99)-(order.includes(b.n)?order.indexOf(b.n):99))
 }
 for(const c of [...r.stock]){
  if(r.field.length>=8)break
  if(isBonus(c)){gain(r,[take(r.stock,c)],false);continue}
  if(normal(c)){
   r.field.push(take(r.stock,c))
   const four=r.field.filter(t=>month(t)===month(c))
   if(four.length===4){gain(r,four.map(t=>take(r.field,t)),false);r.swept=true}
  }
 }
 const n=8+Number(has(r,'extra'))-Number(has(r,'wind'))-Number(has(r,'late'))
 while(r.hand.length<n&&r.stock.length){
  const c=r.stock.shift()
  if(isBonus(c))gain(r,[c],false);else r.hand.push(c)
 }
 sort(r.hand);sort(r.field)
 if(has(r,'broker')){r.soldBright=r.hand.filter(c=>kind(c)===0).length*2;r.gold+=r.soldBright}
 r.log.push(r.bans.length?'이번 달 봉쇄 족보를 확인하세요.':r.guide&&r.round===2?'둘째 달 · 득점 표시가 있는 패로 족보를 완성하세요.':'같은 월의 패를 맞춰 보세요.')
}
export function targets(r,c){return r.field.filter(t=>c.n===51||normal(c)&&month(t)===month(c))}
// Only visible pairs. Never use the next draw to recommend a Go.
export function visibleRaise(r){
 const base=score(r).base
 return r.hand.find(c=>{
  const a=targets(r,c)
  if(!a.length||r.floor>=1&&a.length===1&&!(r.up.guard&&r.hand.length===1))return false
  const groups=c.n===51||a.length===2?a.map(t=>[t]):[a]
  return groups.some(cards=>score({...r,won:[...r.won,c,...cards]}).base>base)
 })
}
export function choices(r,c){
 const a=targets(r,c)
 return c.n===51||a.length===2?a:[]
}
const triples=r=>[...new Set(r.hand.filter(c=>normal(c)&&r.hand.filter(t=>month(t)===month(c)).length>=3).map(month))]
export const shakeMonths=r=>r.shakeNeedsRelic&&!has(r,'shakePermit')?[]:triples(r)
export function shake(r,m){
 if(r.phase!=='hand'||r.shake||!shakeMonths(r).includes(m))return false
 r.shakeMonth=m;return true
}
export const bombMonths=r=>triples(r).filter(m=>r.field.some(c=>month(c)===m))
export function bomb(r,m){
 if(r.phase!=='hand'||!bombMonths(r).includes(m))return false
 const hand=r.hand.filter(c=>month(c)===m).slice(0,3)
 for(const c of hand.slice(1)){take(r.hand,c);r.hand.push(add(r,57))}
 play(r,hand[0].id);r.pending.bomb=hand.slice(1);return true
}
export const canShake=r=>!r.shake&&shakeMonths(r).length>0
export function swap(r,ids){
 if(r.phase!=='hand'||r.turn||r.swapped||!has(r,'swap'))return
 const old=r.hand.filter(c=>ids.includes(c.id))
 for(const c of old){take(r.hand,c);while(isBonusTop(r))gain(r,[r.stock.shift()],false);r.hand.push(r.stock.shift()||c)}
 r.stock.push(...old.filter(c=>!r.hand.includes(c)));sort(r.hand);r.swapped=true
}
function gain(r,cards,fall){
 const dest=fall?r.fallen:r.won
 dest.push(...cards)
 if(!fall)r.gold+=cards.filter(c=>c.seal==='금').length*(2+(r.up.gold||0))*(has(r,'rich')?2:1)
}
const note=(r,msg)=>{r.log.push(msg);r.log=r.log.slice(-40)}
function flush(r){gain(r,r.held,false);r.held=[]}
// A turn is a serializable queue. Each impact is committed once, even on reload.
export function play(r,id){
 if(r.phase!=='hand')return
 const c=r.hand.find(t=>t.id===id);if(!c)return
 if(r.shakeMonth&&month(c)===r.shakeMonth&&!r.shake){r.shake=true;r.gold++;note(r,'흔들기 ×2 · 1냥')}
 r.openedCup=false;r.turnStart=r.won.length
 for(const m of r.greenReady||[]){
  const group=r.field.filter(t=>month(t)===m)
  if(group.length>=4&&month(c)!==m){gain(r,group.map(t=>take(r.field,t)),false);r.swept=true}
 }
 r.greenReady=[]
 r.scryUsed=0;r.bomb=false
 r.turn++;r.pending={c:take(r.hand,c),src:'hand'}
 r.queue=has(r,'wind')?['flip','flip','score','fall']:['flip','score','fall','fall']
 r.phase='resolve'
}
export function advance(p,target){
 const r=p.run
 if(!['resolve','choose'].includes(r.phase))return
 if(!r.pending){
  if(r.queue[0]==='score'){r.queue.shift();return finishTurn(p)}
  if(!r.queue.length){r.phase='hand';return null}
  if(!r.stock.length){r.queue.shift();return null}
  r.known=false;r.chain=0;r.pending={src:r.queue.shift(),c:r.stock.shift()}
 }
 const {src,c,bomb:extra}=r.pending,fall=src==='fall',matches=targets(r,c),pick=extra?[]:choices(r,c)
 if(!fall&&pick.length&&!pick.some(t=>t.id===target)){
  r.phase='choose';return {sound:'flip',msg:'바닥에서 가져갈 패를 고르세요.'}
 }
 r.phase='resolve';r.pending=null
 const taken=pick.length?[pick.find(t=>t.id===target)||pick[0]]:matches
 const from={hand:'손패',flip:'뒤집기',fall:'낙장'}[src]
 let msg=from+' · '+label(c),sound=fall?'fall':src==='flip'?'flip':'hit',capture=false
 const bust=src==='flip'&&r.held.length===2&&month(c)===month(r.held[0])&&r.floor>=1&&!(r.up.guard&&!r.hand.length)
 let event=''
 const green=normal(c)&&[c,...matches].some(t=>t.seal==='녹')
 const protectedPile=fall&&normal(c)&&(green||matches.length<3&&has(r,'late'))
 if(extra){
  for(const t of matches)take(r.field,t)
  taken.push(...extra);gain(r,[c,...taken],false);capture=true;r.bomb=true;event='bomb';sound='big';msg='폭탄! '+month(c)+'월'
  if(has(r,'doubleBomb'))gain(r,[add(r,48)],false)
  if(has(r,'tripleBomb'))gain(r,[add(r,49)],false)
 }else if(c.n===57){msg='폭탄 보충패 · 더미만 뒤집습니다.';sound='flip'}
 else if(protectedPile){
  r.field.push(c);msg='낙장 방지 · '+month(c)+'월'
  if(green&&matches.length>=3){r.greenReady??=[];if(!r.greenReady.includes(month(c)))r.greenReady.push(month(c));msg+=' · 4/4'}
 }
 else if(bust){
  event='bust';r.burst=(r.burst||0)+1;r.bustPiles??=[];r.bustPiles.push(month(c))
  p.stats??={};p.stats.bust=true;p.stats.maxBust=Math.max(p.stats.maxBust||0,r.burst)
  if(!r.hand.length)p.stats.lastBust=true
  if(r.burst===2&&r.up.twice)gain(r,[add(r,56)],false)
  if(r.burst>=3&&r.up.thrice)gain(r,[48,52,54].map(n=>add(r,n)),false)
  r.field.push(...r.held,c);r.held=[];r.busts.push(month(c));msg='뻑! '+month(c)+'월 세 장이 바닥에 남습니다.';sound='big'
  if(has(r,'bust'))r.gold+=5
 }else if(!normal(c)&&c.n!==51){
  gain(r,[c],c.n===50||fall&&!has(r,'basket'))
  if(c.n!==50&&src!=='hand')r.queue.unshift(src)
  if(c.n===50)msg='저주패가 낙장으로 갑니다.'
 }else if(taken.length){
  for(const t of taken)take(r.field,t)
  const group=[c,...taken]
  if(src==='hand'&&taken.length===1&&normal(c))r.held=group
  else gain(r,group,fall)
  capture=true
  if(!fall){
   if(r.bustPiles?.includes(month(c))&&r.up.recover)gain(r,[add(r,56)],false)
   if(!r.field.length&&has(r,'sweep'))r.gold+=5
   const same=src==='flip'&&r.last?.src==='hand'&&month(r.last.c)===month(c)
   event=taken.length>=3?'four':same?(r.held.length?'doubleTap':'kiss'):!r.field.length?'clear':group.some(t=>kind(t)===0)?'bright':'pair'
   const special=taken.length>=3?'한꺼번에! ':!r.field.length?'싹쓸이! ':src==='flip'&&r.last?.src==='hand'&&month(r.last.c)===month(c)?(r.held.length?'따닥! ':'쪽! '):''
   if(special||group.some(t=>kind(t)===0))sound='big'
   msg=special+msg+' · '+group.length+'장'
  }
 }else if(c.n===51)gain(r,[c],fall)
 else {r.field.push(c);if(src==='hand')sound='miss'}
 if(src==='flip'&&!r.queue.slice(0,1).includes('flip'))flush(r)
 if(capture&&taken.length>=3){
  if(!fall){r.swept=true;if(has(r,'picker'))gain(r,[add(r,56)],false)}
  r.bustPiles=r.bustPiles?.filter(m=>m!==month(c))||[]
 }
 r.last={c,src,taken,capture,msg,event};note(r,msg)
 return {...r.last,sound}
}
function finishTurn(p){
 const r=p.run;flush(r)
 const fresh=r.won.slice(r.turnStart)
 if(has(r,'general')&&new Set(fresh.map(kind)).size===4)gain(r,[add(r,56)],false)
 if(has(r,'moveCup')&&!r.openedCup&&movableCup(r)){
  r.openedCup=true;r.phase='cup';return {sound:'coin'}
 }
 return evaluate(p)
}
function evaluate(p){
 const r=p.run
 const s=score(r)
 if(s.base>r.prevBase||(s.base>0&&r.continueMult!=null&&s.mult>r.continueMult)){
  r.newRows=s.rows.filter(x=>x.points>(r.previous?.[x.id]||0)).map(x=>x.id)
  // E8: what stopping at the month's first chance would have paid, to review a later Go honestly.
  if(!r.firstStop){const pay=s.total>=rent(r)||canUseCoupon(r);r.firstStop={total:s.total,pay,coupon:s.total<rent(r)&&pay,gold:pay?goldPreview(r).total:0}}
  r.phase='decision';return {sound:'combo',msg:'족보 완성'}
 }
 if(!r.hand.length){settle(p,true);return {sound:r.report.paid?'win':'lose'}}
 return null
}
export function decide(p,go){
 const r=p.run;if(r.phase!=='decision')return
 const s=score(r)
 if(go&&r.hand.length){
  r.prev=s.total;r.prevBase=s.base;r.previous=Object.fromEntries(s.rows.map(x=>[x.id,x.points]))
  r.go++;r.continueMult=score(r).mult;r.phase='resolve';note(r,r.go+'고! 다음 득점까지 계속합니다.')
 }else settle(p,false)
}
function settle(p,nagari){
 const r=p.run,s=score(r),total=nagari?(has(r,'safe')?Math.floor(r.prev/2):0):s.total
 const coupon=total<rent(r)&&canUseCoupon(r)
 if(coupon)r.coupon=false
 const paid=total>=rent(r)||coupon,win=paid&&r.round>=(r.floor===10?13:12)
 const forfeited=nagari?Math.max(0,r.gold-(r.monthGold??r.gold)):0
 r.gold-=forfeited
 const payout=goldPreview(r),interest=paid&&!nagari?payout.interest:0
 const income=paid&&!nagari?payout.total:0
 const xp=20+Number(paid&&!coupon)*15+r.go*3
 const petals=Math.floor(((p.xp||0)+xp)/35);p.xp=((p.xp||0)+xp)%35
 r.gold+=income;r.earned+=petals;p.petals+=petals;p.best=Math.max(p.best,total)
 r.report={paid,win,nagari,total,income,interest,petals,xp,coupon,forfeited,payout,first:r.firstStop||null}
 p.stats??={};p.stats.xp=(p.stats.xp||0)+xp;r.history.push({...r.report,round:r.round,rent:rent(r),go:r.go,captured:r.won.length,sets:s.rows.map(x=>x.title)})
 r.phase='report';r.end=!paid||win
 syncProgress(p)
 if(win){p.wins++;p.floor=Math.max(p.floor,Math.min(10,r.floor+1))}
}
const pool=r=>Object.keys(relics).filter(id=>!has(r,id)&&!opening.includes(id)&&(r.house!==false||!house.includes(id))&&(id!=='shakePermit'||r.shakeNeedsRelic)&&(id!=='bust'||r.unlockBust)&&(id!=='umbrella'||r.floor>=2))
const sample=(r,a,n)=>shuffle(r,a).slice(0,n)
export function award(r,id){
 if(!relics[id]||has(r,id))return
 r.relics.push(id)
 if(id in bonusCards)r.deck.push(add(r,bonusCards[id]))
 if(id==='bolt')r.deck.push(add(r,51))
 if(id==='king')r.deck.push(add(r,45,{king:true}))
}
export function rewards(r){
 if(r.phase!=='report'||r.end)return
 r.phase='reward';r.options=cardPack(r,3,.049);r.extraReward=has(r,'wider')||r.house!==false
 const eligible=pool(r).filter(id=>tier(id)<3&&!r.offers.some(o=>o.pinned&&o.id===id))
 r.monthly=eligible.length&&rand(r)<rewardChance(r.go)?drawRelic(r,eligible):null
 r.prizes=sample(r,pool(r).filter(id=>boss.includes(id)),3)
 if(r.prizes.length<3)r.prizes.push(...sample(r,pool(r).filter(id=>!boss.includes(id)),3-r.prizes.length))
}
export function reward(r,value){
 if(r.phase==='reward'){
  if(value==='bonus'&&r.extraReward!==false)r.deck.push(add(r,r.go>=2?49:48))
  else if(r.options.includes(+value))r.deck.push(add(r,+value))
  else if(value!=='skip')return
  if(r.monthly&&!r.passGift)award(r,r.monthly)
  if(r.round%3===0){r.phase='boss';r.bossLeft=r.promise&&r.round===6?2:1;return}
 }else if(r.phase==='boss'){
  if(r.prizes.includes(value))award(r,value);else if(value!=='skip')return
  if(value!=='skip'&&r.bossLeft>1){r.bossLeft--;take(r.prizes,value);return}
 }else return
 r.phase='shop';r.roll=0;r.removed=0;stockShop(r)
}
// The video confirms a rising chance with Go. These intermediate odds are local tuning.
export const rewardChance=go=>Math.min(.9,.12+.12*go)
function drawRelic(r,available){
 const [a,b]=shopOdds(r),roll=rand(r)*100,t=roll<a?0:roll<a+b?1:2
 const candidates=available.filter(id=>tier(id)===t)
 return sample(r,candidates.length?candidates:available,1)[0]
}
function stockShop(r){
 const held=r.offers.filter(o=>o.pinned&&!o.sold)
 const items=[],available=pool(r).filter(id=>tier(id)<3&&!held.some(o=>o.id===id))
 while(items.length+held.length<2+(r.up.shelf||0)&&available.length){
  const id=drawRelic(r,available)
  take(available,id);items.push({type:'relic',id,price:[4,7,10][tier(id)]})
 }
 const rows=combos(r),locked=rows.filter(x=>x.locked)
 const packs=[
  {type:'levelPack',price:4,ids:sample(r,rows.filter(x=>!x.locked),3).map(x=>x.id)},
  {type:'pack',price:4,cards:cardPack(r,5,.058)},
  {type:'fortune',price:5,ids:sample(r,r.deck,8).map(c=>c.id),actions:sample(r,['copy','change','remove','적','금','녹','sell'],3)}
 ]
 if(locked.length)packs.push({type:'openPack',price:7,ids:sample(r,locked,2).map(x=>x.id)})
 const picks=sample(r,packs,2)
 if(picks[0].type==='fortune'&&rand(r)<.15)picks[1]={...picks[0],ids:sample(r,r.deck,8).map(c=>c.id),actions:sample(r,['copy','change','remove','적','금','녹','sell'],3)}
 r.offers=[...held,...items,...picks,{type:'remove',price:removePrice(r),sold:!!r.removed}]
 for(const o of r.offers)if(!o.pinned&&o.type!=='remove'&&rand(r)<.12){o.was=o.price;o.price=Math.ceil(o.price/2)}
}
export const rollPrice=r=>r.roll<(r.up.free||0)?0:3+Math.max(0,r.roll-(r.up.free||0))
export function reroll(r){
 const price=rollPrice(r)
 if(r.phase!=='shop'||r.gold<price)return
 r.spentGold=(r.spentGold||0)+price;r.gold-=price;r.rolls=(r.rolls||0)+1;r.roll++;stockShop(r)
}
export function buy(r,i,id){
 const o=r.offers[i],c=r.deck.find(c=>c.id===id)
 if(r.phase!=='shop'||!o||o.sold||r.gold<o.price)return false
 switch(o.type){
  case 'relic':award(r,o.id);break
  case 'openPack':
   if(!o.ids.includes(id)||!combos(r).some(x=>x.id===id&&x.locked))return false
   award(r,id);r.opened??={};r.opened[id]=(r.opened[id]||0)+1;break
  case 'levelPack':
   if(!o.ids.includes(id))return false
   r.levels[id]=(r.levels[id]||0)+(has(r,'level2')?2:1);break
  case 'open':if(!combos(r).some(x=>x.id===o.id&&x.locked))return false;r.relics.push(o.id);r.opened??={};r.opened[o.id]=(r.opened[o.id]||0)+1;break
  case 'pack':if(!o.cards.includes(id))return false;r.deck.push(add(r,id));break
  case 'fortune':if(!fortune(r,id,o))return false;break
  case 'level':r.levels[o.id]=(r.levels[o.id]||0)+(has(r,'level2')?2:1);break
  case 'bonus':r.deck.push(add(r,48));break
  case 'copy':if(!c||c.n===50)return false;r.deck.push({...c,id:++r.uid});break
  case 'remove':{
   const drop=r.deck.filter(t=>[id].flat().includes(t.id))
   if(!drop.length||drop.length>(r.floor>=7?1:2)||r.deck.length-drop.length<32||r.deck.filter(t=>normal(t)&&!drop.includes(t)).length<20)return false
   for(const t of drop)take(r.deck,t)
   r.removed=1;r.removedCards=(r.removedCards||0)+drop.length;r.removals=(r.removals||0)+1
   break
  }
  default:if(!['적','금','월','녹'].includes(o.type)||!c||c.n===50||c.seal||!normal(c)&&['월','녹'].includes(o.type))return false;c.seal=o.type
 }
 r.spentGold=(r.spentGold||0)+o.price;r.gold-=o.price;r.buys=(r.buys||0)+1;o.sold=true;return true
}
export function next(r){
 if(r.phase!=='shop')return
 const held=r.offers.filter(o=>o.pinned&&!o.sold)
 r.round++;deal(r);r.offers=held;r.previous={};r.newRows=[]
}

// Player-facing contract, collection and shop operations share the same save.
const isBonusTop=r=>r.stock.length&&isBonus(r.stock[0])
export const shopOdds=r=>odds[Math.min(3,Math.floor(r.round/3))]
export const removePrice=r=>(r.floor>=7?3:5)+2*(r.removals||0)
export const canUseCoupon=r=>!!r.coupon&&(!r.trialCoupon||r.round<=2)&&r.round<12&&r.round%3!==0
export const goGold=n=>n<3?n:n<5?2+3*(n-2):14+3*(n-5)
export function goldPreview(r,go=r.go){
 const cap=2+(r.up.cap||0)+(has(r,'interest')?5:0)
 const balance=Math.max(0,r.gold+(has(r,'vault')?5:0))
 const interest=Math.min(cap,Math.floor(balance/5)),bonus=goGold(go)
 const extra=has(r,'purse')?4:0,base=r.floor>=9?2:4
 return {base,bonus,extra,interest,cap,balance,total:base+bonus+extra+interest}
}
export const known=r=>!!r.known
export function peek(r,bottom=false){
 if(r.phase!=='hand'||!r.stock.length)return false
 if(bottom){
  if(!known(r))return false
  r.stock.push(r.stock.shift())
  r.known=has(r,'scry')&&(r.chain||0)===0
  r.chain=r.known?1:0
 }else{
  if(!(has(r,'eye')||has(r,'scry'))||known(r)||!(r.omen??3))return false
  r.omen=(r.omen??3)-1;r.known=true;r.chain=0
 }
 return true
}
export function movableCup(r){
 const used=score(r).rows.filter(x=>['moon','flower'].includes(x.id)).flatMap(x=>x.cards)
 return r.won.find(c=>c.n===32&&!c.plainCup&&!used.includes(c))
}
export function moveCup(p,move){
 const r=p.run
 if(r.phase!=='cup')return
 const c=movableCup(r);if(move&&c)c.plainCup=true
 r.phase='resolve';return evaluate(p)
}
export function cardPack(r,n,brightChance){
 const pool=Array.from({length:48},(_,i)=>i),result=[]
 while(result.length<n&&pool.length){
  const bright=rand(r)<brightChance,group=pool.filter(n=>(kind({n})===0)===bright)
  const a=group.length?group:pool,id=a[Math.floor(rand(r)*a.length)]
  result.push(take(pool,id))
 }
 return result
}
function fortune(r,choice,o){
 if(!choice||o.actions&&!o.actions.includes(choice.mode))return false
 const ids=[choice.target].flat()
 if(o.ids&&(!ids.every(id=>o.ids.includes(id))||choice.mode==='copy'&&!o.ids.includes(choice.source)))return false
 if(['remove','change'].includes(choice.mode)){
  const cards=r.deck.filter(c=>ids.includes(c.id))
  if(!cards.length||cards.length>2)return false
  if(choice.mode==='remove'){
   if(r.deck.length-cards.length<32||r.deck.filter(c=>normal(c)&&!cards.includes(c)).length<20)return false
   for(const c of cards)take(r.deck,c)
  }else for(const c of cards){
   const n=sample(r,Array.from({length:48},(_,i)=>i).filter(n=>n!==c.n),1)[0]
   r.deck[r.deck.indexOf(c)]={id:c.id,n}
  }
  return true
 }
 const {mode,source,target}=choice,c=r.deck.find(t=>t.id===target),from=r.deck.find(t=>t.id===source)
 if(!c)return false
 if(mode==='sell'){if(!c.seal)return false;delete c.seal;r.gold+=2;return true}
 if(['적','금','녹'].includes(mode)){if(c.seal||!normal(c))return false;c.seal=mode;return true}
 if(mode==='copy'){
  if(!from||from===c||normal(c)&&!normal(from)&&r.deck.filter(normal).length<=20)return false
  r.deck[r.deck.indexOf(c)]={...from,id:c.id};return true
 }
 return false
}
export const riders={
 heavyLight:['무거운 짐 · 길잡이 광','무작위 피 두 장을 받고 광 세 장 중 하나를 고릅니다.'],
 curseLight:['흐린 징조 · 길잡이 광','저주패 한 장을 받고 광 세 장 중 하나를 고릅니다.'],
 heavyChange:['무거운 짐 · 네 장 새기기','무작위 피 두 장을 받고 고른 네 장을 바꿉니다.'],
 seed:['종잣돈','7냥을 받습니다.'],
 wayfarer:['나그네 유물','무작위 일반·희귀·영웅 유물 하나를 받습니다.'],
 clean:['두 장 덜기','고른 패 두 장을 제거합니다.'],
 reweave:['두 장 새기기','고른 두 장을 무작위 월패로 바꿉니다.'],
 promise:['여섯째 달의 약속','6월 계절 유물을 세 개 중 두 개 고릅니다.'],
 plain:['보너스 피','쌍피 한 장을 덱에 추가합니다.'],animal:['보너스 열끗','열끗 보너스 한 장을 추가합니다.'],ribbon:['보너스 띠','띠 보너스 한 장을 추가합니다.'],
 monthPack:['묵은 빚 · 월 팩','5냥을 빚지고 세 달 중 하나를 골라 네 장을 추가합니다.'],
 debt:['묵은 빚 · 네 장 새기기','5냥을 빚지고 네 장을 무작위 월패로 바꿉니다.'],
 risk:['위험한 족보','첫 달 집세가 두 배가 됩니다. 큰 보너스 패 세 종류 중 하나를 고릅니다.'],
 skip:['표준 계약','추가 조건 없이 시작합니다.']
}
export function contract(r,id,prize){
 if(r.rider!=='pending'||!Object.hasOwn(riders,id)||r.turn)return false
 if(id==='risk'&&!['greaterA','greaterR','greaterP'].includes(prize))return false
 if(['clean','reweave','debt','heavyChange'].includes(id)){
  if(!Array.isArray(prize))return false
  const selected=r.deck.filter(c=>prize.includes(c.id))
  if(selected.length!==(['debt','heavyChange'].includes(id)?4:2))return false
  for(const c of selected)if(id==='clean')take(r.deck,c);else c.n=sample(r,Array.from({length:48},(_,i)=>i).filter(n=>n!==c.n),1)[0]
 }
 if(['heavyLight','curseLight'].includes(id)){
  if(!r.brightOptions?.includes(prize))return false
  r.deck.push(add(r,prize))
 }
 if(id==='curseLight')r.deck.push(add(r,50))
 if(['heavyLight','heavyChange'].includes(id)){
  const plains=Array.from({length:48},(_,n)=>n).filter(n=>kind({n})===3)
  for(const n of sample(r,plains,2))r.deck.push(add(r,n))
 }
 if(id==='monthPack'){
  if(!r.monthOptions?.includes(prize))return false
  for(let i=0;i<4;i++)r.deck.push(add(r,(prize-1)*4+i))
 }
 r.rider=id
 if(id==='seed')r.gold+=7
 if(id==='debt'||id==='monthPack')r.gold-=5
 if(id==='wayfarer')award(r,sample(r,pool(r).filter(k=>tier(k)<3),1)[0])
 if(id==='promise')r.promise=true
 if(['plain','animal','ribbon'].includes(id))award(r,{plain:'bonusP',animal:'bonusA',ribbon:'bonusR'}[id])
 if(id==='risk')award(r,prize)
 deal(r);return true
}
export const achievements={
 rent:'첫 집세 납부',go:'첫 고',buy:'첫 구매',spring:'봄 생존',fail:'고 이후 나가리',go3:'한 달 3고',summer:'여름 생존',p100:'한 달 100점',collector:'유물 8개 동시 보유',autumn:'가을 생존',five:'오광 완성',sweep:'같은 월 네 장 동시 획득',win:'12개월 완주',p1000:'한 달 1,000점',go5:'한 달 5고',all:'꽃잎으로 여섯 족보 모두 열기',p10000:'한 달 10,000점',floor5:'5층 완주',free:'구매 없이 완주',bare:'꽃잎 강화 없이 완주',floor10:'10층 완주'
}
export function syncProgress(p){
 const r=p.run;p.awards??=[];p.stats??={};p.seen??=[]
 const mark=(id,ok)=>{if(ok&&!p.awards.includes(id))p.awards.push(id)}
 mark('all',opening.every(id=>p.up[id]||id.startsWith('set')&&p.up.set))
 if(!r)return
 for(const id of r.relics)if(!p.seen.includes(id))p.seen.push(id)
 r.logged??={}
 for(const [id,n] of Object.entries({...r.opened,rolls:r.rolls||0})){
  p.stats[id]=(p.stats[id]||0)+Math.max(0,n-(r.logged[id]||0));r.logged[id]=n
 }
 const a=r.report||{},win=a.win
 mark('buy',r.buys);mark('collector',r.relics.filter(id=>!opening.includes(id)).length>=8);mark('sweep',r.swept)
 r.mastered??=[]
 for(const x of combos(r))if(x.done&&['decision','report'].includes(r.phase)&&!r.mastered.includes(r.round+'-'+x.id)){
  r.mastered.push(r.round+'-'+x.id)
  p.stats['made'+x.id]=(p.stats['made'+x.id]||0)+1
 }
 mark('five',combos(r).some(x=>x.id==='bright'&&x.done&&x.count>=5))
 mark('go',r.go);mark('go3',r.go>=3);mark('go5',r.go>=5);mark('fail',a.nagari&&r.go)
 mark('rent',a.paid&&!a.coupon);mark('spring',a.paid&&r.round>=3);mark('summer',a.paid&&r.round>=6);mark('autumn',a.paid&&r.round>=9)
 for(const n of [100,1000,10000])mark('p'+n,a.total>=n)
 mark('win',win);mark('floor5',win&&r.floor===5);mark('floor10',win&&r.floor===10)
 mark('free',win&&!r.buys);mark('bare',win&&!Object.values(r.up).some(Boolean))
}
export function lockReason(p,id){
 const s=p.stats||{}
 if(id.endsWith('Master')||id==='bright'){
  const key=id==='bright'?'bright':id.slice(0,-6),goal=5*((p.up[id]||0)+1),count=s['made'+key]||0
  if(count<goal)return '족보 달성 '+count+' / '+goal+'회'
 }
 if(id==='guard'&&!s.lastBust)return '마지막 손패로 뻑을 경험하세요.'
 if(id==='twice'&&!(s.maxBust>=2))return '한 달에 뻑 두 번'
 if(id==='thrice'&&!(s.maxBust>=3))return '한 달에 뻑 세 번'
 if(id==='free'&&(s.rolls||0)<(p.up.free?10:1))return '상점 새로고침 '+(p.up.free?10:1)+'회'
 if(id.startsWith('set')&&id!=='set'&&!(s[id]>=2))return '이 족보를 두 번 여세요. '+(s[id]||0)+' / 2'
 return ''
}
