import {cards,groups,beasts,rare,list,lootPool,capacity,modBeasts,modRare,modDecks,skulls,deckLevels,unlocks,randomMarks,marks,tribes,belongs,actPools,factoryPool} from './ins-cards.mjs'
import {add,card,clone,fight,area,pelts,pick,rand,shuffle,power} from './ins-battle.mjs'
import * as X from './ins-explore.mjs'
import {planNodes} from './ins-encounters.mjs'
const sample=(g,a,n=3)=>shuffle(g,a).slice(0,n)
const tools=g=>g.mod||g.meta.goo?lootPool(g):[...lootPool(g),'goo']
const available=(g,ids)=>ids.filter(id=>!g.ranked||(unlocks[id]||1)<=g.profile.level)
const rares=g=>g.mod?[...rare,...available(g,modRare)]:rare
export const price=(g,i)=>(g.challenges?.includes("pricey")?2:1)*Math.ceil(([2,4+g.zone,7+2*g.zone][i])/(g.meta.discount?2:1))
export const tradeTier=g=>pelts.findIndex(id=>g.deck.some(x=>x.id===id))
export function trading(g){
 const e=g.event,t=tradeTier(g)
 return t===2?e.rares:t===1?(e.wolves??=e.options.map(x=>infuse(g,clone(x)))):e.options
}
function infuse(g,c){
 const s=pick(g,(g.mod?[...randomMarks,'stone']:randomMarks).filter(x=>!c.s.includes(x)))
 if(s){add(c,s);c.infused=true;c.extra=[...(c.extra||[]),s]}
 return c
}
export function totems(g){
 return (g.heads||[]).flatMap(h=>(g.bases||[]).map(s=>[h,s]))
}
export function passed(g,o,a){
 const total=f=>a.reduce((n,c)=>n+f(c),0)
 switch(o){
 case '힘':case '강력':return total(c=>c.p+(g.mod&&c.s.includes('swarm')?a.filter(x=>x.s.includes('swarm')).length:g.mod&&c.s.includes('hand')?a.length:0))>=(o==='힘'?4:12)
 case '체력':return total(c=>c.h)>=6
 case '인장':return total(c=>marks(c).length)>=3
 case '피':case '헌혈':return total(c=>/^b\d/.test(c.cost)?+c.cost.slice(1):0)>=4
 case '뼈':return total(c=>c.cost[0]==='n'?+c.cost.slice(1):0)>=5
 case '혈족':return [...tribes,'설치류'].some(t=>a.filter(c=>belongs(c,t)).length>=2)
 case '반지':return !!g.meta.ring||a.some(c=>['worm','ouro'].includes(c.id))
 case '희귀':return a.some(c=>rare.includes(c.id))
 case '가죽':return a.some(c=>pelts.includes(c.id))
 case '질주':return a.some(c=>c.s.includes('move'))
 case '잠수':return a.some(c=>c.s.includes('dive'))
 case '비행':return a.some(c=>c.s.includes('fly'))
 default:return false
 }
}
const supplies=list('bag wood fire altar bone merge')
export function fresh(seed=Date.now(),meta,deferMap=false){
 const g={version:1,seed:seed>>>0,serial:0,meta:meta||{dead:[],runs:0,ouro:0,drawer:0,arms:[12,12,12]},act:1,zone:0,lives:2,money:0,bone:0,items:['sq','tooth'],deck:list('stoat wolf wolf bull').map(card),note:''}
 const m=g.meta;m.runs++
 g.lives=m.paint>=2?3:2
 g.clover=m.paint>=1
 if(m.safe)g.deck[1]=card('bug')
 if(m.runs>1)g.deck[3]=card(pick(g,['bull','pup','pine','skunk','warren','cat']))
 if(m.drawer>=3&&!m.free)g.deck.push(card('cage'))
 if(m.film)g.deck[2]=card('small')
 g.heads=m.drawer===4?['설치류']:[];g.bases=[]
 if(m.hook)g.items.push('hook')
 if(!deferMap)map(g)
 return g
}
export const score=flags=>[...new Set(flags)].reduce((n,k)=>n+(skulls[k]?.[1]||0),0)
export const goal=l=>[0,5,15][l]??10*l
export const profile=()=>({level:1,best:0,wins:0,decks:[],cleared:[],storm:false})
export function nextChallenge(seed,index,flags,old,ranked){
 const early=old?.ranked&&old.zone===0&&!['challengeLost','challengeWon'].includes(old.screen)&&old.event?.kind!=='rare'
 const record=clone(old?.profile||profile())
 if(early)record.aborts=Math.min(2,(old.penalty||0)+1)
 return challenge(seed,index,flags,old?.meta.paint||0,record,ranked)
}
export function challenge(seed,index,flags=[],paint=0,record=profile(),ranked=false){
 flags=[...new Set(flags)].filter(k=>Object.hasOwn(skulls,k))
 if(!modDecks[index]||ranked&&(deckLevels[index]>record.level||flags.some(k=>skulls[k][0]>record.level)))return null
 const g=fresh(seed,undefined,true)
 Object.assign(g,{ranked,profile:clone(record),startLevel:record.level})
 g.order=[...shuffle(g,[0,1,2]),3]
 g.mod=true;g.challenges=[...flags];g.meta.paint=paint;g.modDeck=index
 map(g)
 g.penalty=ranked?(record.aborts||0):0
 if(ranked)g.profile.aborts=0
 g.deck=[...modDecks[index],g.penalty?'bones':'hide',g.penalty===2?'worm':'hide'].map(card)
 if(g.penalty)g.note='첫 지역에서 이전 도전을 중단해 시작 가죽 '+g.penalty+'장이 다른 카드로 바뀌었다.'
 for(const c of g.deck)if(c.id==='stoat')c.h=2
 if(flags.includes('annoy'))for(const c of g.deck)add(c,'annoy')
 g.items=(flags.includes('noHook')?['sq','tooth']:flags.includes('lean')?['sq','hook']:['sq','tooth','hook']).slice(0,capacity(g));g.lives=flags.includes('single')?1:2
 g.rows[0]=[g.penalty===2?'pick':'trade'];g.clover=!flags.includes('noClover')
 return g
}
function recordWin(g){
 if(!g.ranked)return
 const p=g.profile,n=score(g.challenges)
 if(g.challenges.includes('royal'))p.royal=true
 p.wins++;p.best=Math.max(n,p.best)
 p.decks=[...new Set([...p.decks,g.modDeck])]
 p.cleared=[...new Set([...p.cleared,...g.challenges])]
 if(n===score(Object.keys(skulls)))p.storm=true
 if(n>=goal(p.level)&&p.level<13)p.level++
}
export function buySkin(g){
 if(!g.mod||g.boughtSkin||g.event?.kind!=='shop'||g.items.length>=capacity(g)||g.money<7)return false
 g.money-=7;g.boughtSkin=true;g.items.push('skin');return true
}
// Relative frequencies are estimates. Draw distinct symbols within a row.
function rewards(g,used){
 const tickets={pick:4,cost:3,tribe:3,trial:3,shop:2,trade:2,prospect:1}
 const row=[],n=2+rand(g,2)
 while(row.length<n){
  const k=pick(g,Object.keys(tickets).filter(x=>!used.has(x)&&!row.includes(x)).flatMap(x=>Array(tickets[x]).fill(x)))
  row.push(k)
  if(['shop','trade','prospect'].includes(k))used.add(k)
 }
 return row
}
// Walk a monotone path across the adjacency matrix. Every node has a
// predecessor and successor, and paths can split or merge without crossing.
function links(g,m,n){
 const edges=Array.from({length:m},()=>[])
 let i=0,j=0
 for(;;){
  edges[i].push(j)
  if(i===m-1&&j===n-1)return edges
  if(i===m-1)j++
  else if(j===n-1)i++
  else {const step=rand(g,4);if(step!==0)i++;if(step!==1)j++}
 }
}
function map(g){
 g.screen='map';g.step=0;g.path=[]
 delete g.nodes
 delete g.edges
 if(g.mod&&g.zone===3){g.rows=[['trade'],['bag','altar','wood'],['boss']];return}
 if(g.zone===3){g.rows=[['trade','pick'],['bless'],['bless'],['boss']];return}
 const utility=g.mod?(g.zone===0?list('bag wood fire altar'):[...supplies,'paint']):supplies
 if(!g.mod)g.rows=[['pick'],sample(g,utility,2),['fight'],[pick(g,['cost','tribe']),'pick','trial'],sample(g,utility,2),['fight','elite'],['shop',pick(g,['pick','prospect']),'trade'],sample(g,utility,2),['fight','elite'],['trade','fire'],['boss']]
 if(g.mod){
  const used=new Set(),rest=()=>sample(g,utility,1+rand(g,3)),battle=()=>rand(g,3)?shuffle(g,['fight','elite']):['fight']
  g.rows=[g.zone?rewards(g,used):['trade'],rest(),['fight'],rewards(g,used),rest(),battle(),rewards(g,used),rest(),battle(),rest(),['boss']]
  g.edges=g.rows.slice(1).map((row,r)=>links(g,g.rows[r].length,row.length))
 }
 g.nodes=planNodes(g,shuffle)
}
export function connected(g,r,i,j){
 if(g.edges?.[r])return !!g.edges[r][i]?.includes(j)
 const a=g.rows[r],b=g.rows[r+1]
 return a.length===1||b.length===1||Math.abs((i+.5)/a.length-(j+.5)/b.length)<=.51
}
export function accessible(g,i){
 const prev=g.rows[g.step-1],row=g.rows[g.step]
 if(!row||!(i in row))return false
 return !prev||connected(g,g.step-1,g.path.at(-1),i)
}
function advance(g){g.step++;g.screen='map';delete g.event}
function offer(g,a,kind='pick'){g.event={kind,options:a};g.screen='event'}
const pool=g=>[...beasts.map(card),...(g.mod?available(g,modBeasts).map(card):g.meta.dead)]
const eligible=c=>!pelts.includes(c.id)
const variable=c=>c.s.some(s=>['swarm','hand','bell','mirror','bonePower','sacrifices'].includes(s))
export function visit(g,i){
 if(g.screen!=='map'||!accessible(g,i))return
 const kind=g.rows[g.step][i]
 g.path.push(i);g.note=''
 if(['fight','elite','boss'].includes(kind)){
  g.enemySig=pick(g,list('prick fly leap grow'))
  fight(g,kind==='boss',kind==='elite'||kind==='boss'&&g.challenges?.includes('bossTotems')||kind==='fight'&&g.challenges?.includes('totems'));return
 }
 offer(g,[],kind)
 const e=g.event
 switch(kind){
 case 'pick':e.options=sample(g,pool(g));break
 case 'tribe':e.options=sample(g,tribes);break
 case 'prospect':{
  const reward=rand(g,3)?infuse(g,pick(g,pool(g).filter(c=>belongs(c,'곤충')))):card('gold')
  e.options=[reward,reward,reward];break
 }
 case 'cost':e.options=sample(g,list('b1 b2 b3 n'));break
 case 'bag':
  if(g.items.length>=capacity(g)){g.deck.push(card('rat'));g.note='배낭이 가득 차 배낭쥐를 얻었다.';advance(g)}
  else e.options=sample(g,tools(g))
  break
 case 'merge':if(!candidates(g).length&&g.deck.length){offer(g,sample(g,g.deck).map(x=>clone(x)));g.note='같은 카드가 없다. 한 장을 골라 복제한다.'}break
 case 'fire':e.stat=rand(g,2)&&g.deck.some(c=>eligible(c)&&!variable(c)&&!c.s.includes('fixed'))?'p':'h';break
 case 'wood':{
  g.heads??=[];g.bases??=[]
  const heads=tribes.filter(t=>!g.heads.includes(t)),bases=randomMarks.filter(s=>!g.bases.includes(s))
  e.options=sample(g,[...sample(g,heads,2),...sample(g,bases,3)])
  if(!g.heads.length&&heads.length)e.options[0]=heads[0]
  if(!g.bases.length&&bases.length&&!e.options.some(s=>bases.includes(s)))e.options[1]=bases[0]
  break
 }
 case 'shop':g.deck.push(card('hide'));break
 case 'trade':
  if(tradeTier(g)<0){g.money+=5;g.note='교환할 가죽이 없어 상인이 금니 5개를 주었다.';advance(g);break}
  e.options=sample(g,pool(g),8);e.wolves=sample(g,pool(g),8).map(x=>infuse(g,clone(x)));e.rares=sample(g,rares(g).map(card),4);break
 case 'trial':case 'bless':e.options=kind==='trial'?sample(g,['힘','체력','인장','피','뼈','혈족']):g.step===1?sample(g,['강력','헌혈','희귀','가죽','질주','잠수']):[...sample(g,['강력','헌혈','희귀','가죽','질주','잠수'],2),'반지'];break
 }
}
export function candidates(g){
 const e=g.event
 return g.deck.flatMap((c,i)=>{
  if(!eligible(c)&&e.kind!=='merge')return []
  if(e.kind==='fire'&&(c.s.includes('fixed')||e.stat==='p'&&variable(c)))return []
  if(e.kind==='altar'&&(e.source===undefined?(!marks(c).length||c.infused):i===e.source||c.infused))return []
  if(e.kind==='merge'&&!g.deck.some((d,j)=>i!==j&&c.id===d.id))return []
  return [i]
 })
}
export function choose(g,i){
 const e=g.event,o=e.options[i],d=g.deck,c=d[i]
 g.note=''
 switch(e.kind){
 case 'pick':case 'rare':
  if(!o)return
  d.push(clone(o));g.note=o.name+' 카드를 얻었다.'
  if(e.kind==='rare'){g.zone++;g.lives=g.mod?(g.challenges.includes('single')?1:2):g.meta.paint>=2?3:2;map(g);return}
  break
 case 'paint':{
  if(!candidates(g).includes(i))return
  const x=clone(c),change=rand(g,6)
  if(change<2)x.p=Math.max(0,x.p+(change?1:-1))
  else if(change<4)x.h=Math.max(1,x.h+(change===3?2:-2))
  else if(change===4&&x.extra?.length){
   const old=pick(g,x.extra),s=pick(g,randomMarks.filter(k=>!x.s.includes(k)))
   if(s){x.s=x.s.map(k=>k===old?s:k);x.extra=x.extra.map(k=>k===old?s:k)}
  }
  d.push(x);g.note='화가가 '+x.name+'을 복제했다. 공격 '+x.p+' · 체력 '+x.h
  break
 }
 case 'prospect':if(!o)return;d.push(o);g.note=o.name+' 획득';break
 case 'tribe':case 'cost':{
  if(!o)return
  const a=pool(g).filter(x=>e.kind==='tribe'?belongs(x,o):x.cost.startsWith(o))
  const reward=pick(g,a);d.push(clone(reward));g.note=reward.name+' 획득';break
 }
 case 'bag':
  if(!o||g.items.length>=capacity(g))return
  g.items.push(o);if(g.items.length<capacity(g)){e.options=sample(g,tools(g));return}break
 case 'wood':
  if(!o)return
  if(Array.isArray(o)){g.totem=o;break}
  if(!e.assembled){
   ;(tribes.includes(o)?g.heads:g.bases).push(o)
   e.assembled=true;e.options=totems(g)
   if(!e.options.length){g.note='조각을 보관했다. 다음 조각가에게서 나머지 부품을 찾자.';break}
  }
  return
 case 'shop':
  if(price(g,i)<=g.money){g.money-=price(g,i);d.push(card(pelts[i]))}
  return
 case 'trade':{
  const tier=tradeTier(g),k=d.findIndex(x=>x.id===pelts[tier]),a=trading(g)
  if(k<0||!a[i])return
  const reward=a.splice(i,1)[0]
  if(d.some(x=>x.id===pelts[tier]&&x.fused)){reward.p*=2;reward.h*=2}
  d.splice(k,1,reward)
  return
 }
 case 'fire':
  if(!candidates(g).includes(i)||e.source!==undefined&&e.source!==i)return
  if(e.source!==undefined&&!g.safeFire&&rand(g,1000)<(g.mod?500:225*(e.heats||1))){
   d.splice(i,1);g.note=c.name+'을 잃었다.'
   if(c.id==='worm'||c.s.includes('lethal')){g.safeFire=true;g.note+=' 앞으로 모닥불이 안전하다.'}
  }else{
   c[e.stat]+=e.stat==='p'?1:2
   e.source=i;e.heats=(e.heats||0)+1;if(e.heats<(g.mod?2:g.meta.runs>=5?4:1))return
  }
  break
 case 'altar':
  if(!candidates(g).includes(i))return
  if(e.source===undefined){e.source=i;return}
  c.extra=marks(d[e.source]);for(const s of c.extra)add(c,s)
  c.infused=true;d.splice(e.source,1);break
 case 'merge':{
  if(!candidates(g).includes(i))return
  const k=d.findIndex((x,j)=>i!==j&&x.id===c.id),a=d.splice(k,1)[0]
  c.p+=a.p;c.h+=a.h;c.fused=true;c.infused=!!(a.infused||c.infused);for(const s of a.s)add(c,s)
  break
 }
 case 'bone':
  if(!candidates(g).includes(i)||d.length<2)return
  if(c.id==='cage')g.meta.free=true
  g.bone+=c.id==='goat'?8:1;d.splice(i,1);break
 case 'trial':case 'bless':{
  if(!o)return
  const a=sample(g,d),ok=passed(g,o,a)
  g.note=a.map(x=>x.name).join(' · ')+(ok?' — 통과':' — 실패')
  if(ok&&e.kind==='bless'){offer(g,sample(g,['draw','eye','goat','bone','forest'].filter(x=>!g.boons?.includes(x))),'boon');return}
  if(ok){offer(g,sample(g,pool(g)).map(x=>g.mod?infuse(g,infuse(g,x)):infuse(g,x)));return}
  break
 }
 case 'boon':if(!o)return;(g.boons??=[]).push(o);break
 default:return
 }
 advance(g)
}
export const canLeave=g=>!['pick','rare','cost','boon','tribe','prospect','trial'].includes(g.event.kind)
export function leave(g){if(canLeave(g))advance(g)}
export function redraw(g){
 if(g.clover&&['pick','cost','tribe'].includes(g.event.kind)&&!g.event.redrawn){
  g.event.options=sample(g,g.event.kind==='cost'?list('b1 b2 b3 n'):g.event.kind==='tribe'?tribes:pool(g));g.event.redrawn=true
 }
}
function death(g){
 g.screen='death';g.parts=[];g.memorialPool=clone(g.deck.filter(c=>c.id!=='cage'));g.options=sample(g,g.memorialPool.length?g.memorialPool:[card('stoat')])
}
export function memorial(g,i,name){
 // A repeated confirm (double tap, held Enter, replayed save) must not carve a second death card.
 if(g.screen!=='death')return
 if(g.parts.length<3){
  if(!g.options[i])return
  const chosen=g.options[i];g.parts.push(chosen)
  const pool=g.memorialPool??=clone(g.deck),k=pool.findIndex(x=>JSON.stringify(x)===JSON.stringify(chosen))
  if(k>=0)pool.splice(k,1)
  g.options=sample(g,pool.length?pool:g.deck.length?g.deck:[card('stoat')]);return
 }
 const [cost,stats,donor]=g.parts
 const c={...card('sk'),id:'death'+g.meta.runs,name:(name||'여행자').trim().slice(0,12)||'여행자',cost:cost.cost,p:stats.p,h:stats.h,s:marks(donor)}
 g.meta.dead.push(c);g.screen='lost'
}
export function restart(g,assist=false){
 const comeback=assist&&!g.mod&&g.screen==='lost'&&g.meta.runs>=3
 const next=fresh(g.seed,g.meta)
 if(g.squirrelAid&&!g.mod)next.squirrelAid=true
 if(comeback)next.comeback=true
 for(const k of Object.keys(g))delete g[k]
 Object.assign(g,next)
}
export function settle(g){
 const b=g.b
 if(!b?.result)return
 const win=b.result==='win'
 if(b.takeover){delete g.b;factory(g);return}
 if(g.pendingEye){delete g.pendingEye;g.screen='eye';return}
 // E6: what the board looked like when an act 1 battle was lost, for the one-line cause on the lost screen.
 if(!win&&g.act===1&&!g.mod){
  const [armed,foes]=b.rung||[b.me.filter((c,i)=>c&&power(b,'me',i)>0).length,b.foe.filter(Boolean).length]
  g.meta.lastCause=armed===0?'noAttacker':foes>armed+1?'outnumbered':'other'
 }
 delete g.b
 g.note=win?'승리했다.':'패배했다.'
 if(win)g.money+=Math.max(0,b.scale-5)
 if(g.act===1){
  if(!win){if(--g.lives<=0){if(g.mod)g.screen='challengeLost';else death(g);return}g.note='촛불 하나가 꺼졌다.'}
  if(win&&b.boss){
   if(g.zone===3){if(g.mod)recordWin(g);g.screen=g.mod?'challengeWon':'camera';return}
   if(area(g)===1)g.meta.hook=true
   if(area(g)===2)g.meta.discount=true
   offer(g,sample(g,g.challenges?.includes('noRare')?pool(g):rares(g).map(card)),'rare');return
  }
  advance(g);return
 }
 if(g.act===4){
  g.note='';g.screen='farewell'
  return
 }
 g.screen='world'
 if(b.dummy)return
 if(b.myco){
  if(win){g.mycoDone=true;g.deck.push(b.specimen);g.note='균류학자의 융합 실험에서 균사봇을 얻었다.'}
  refill(g);return
 }
 if(!win){
  if(g.act===3){X.respawn(g);refill(g)}
  return
 }
 const z=g.zone
 g.progress[z]++
 if(g.act===2){
  g.pack=[...sample(g,actPools[z],3),...sample(g,actPools.flat(),2)].map(card)
  g.reserve.push(...g.pack);g.screen='pack'
 }else{
  g.money+=3;g.streak=(g.streak||0)+1
  if(g.dropped?.zone===z&&!g.dropped.room){g.money+=g.dropped.n;delete g.dropped}
  if(b.boss)refill(g)
  if(b.boss&&z===2)g.vessels=true
  g.options=sample(g,factoryPool).map(card);g.screen='module'
 }
}
export function photograph(g){
 if(!g.meta.film){death(g);return}
 g.cabinDeck=clone(g.deck)
 Object.assign(g,{act:2,screen:'starter',zone:0,money:0,bone:0,items:[],totem:null,boons:[],progress:[0,0,0,0],reserve:[],note:''})
}
export function starter(g,i){
 g.chosen=i;g.deck=groups[i][1].map(card);g.reserve=list('sq sq sq sk sk green blue orange gun wolf' ).map(card);g.screen='world'
}
export const experiments=[['mice','copy'],['dig','dig'],['drone','sentry'],['seer','gemDraw']]
export function experiment(g){
 if(g.act!==2||!experiments[g.spores||0])return false
 const [id,s]=experiments[g.spores||0]
 if([...g.reserve,...g.deck].filter(x=>x.id===id).length<2)return false
 for(let n=0;n<2;n++){
  const a=g.reserve.some(x=>x.id===id)?g.reserve:g.deck
  a.splice(a.findIndex(x=>x.id===id),1)
 }
 const c=card(id);c.s.push(s);c.name='포자 '+c.name;g.reserve.push(c)
 g.spores=(g.spores||0)+1
 if(g.spores===4)g.sporeKey=true
 return true
}
export function boneLord(g){
 if(g.act!==2||!g.obol||g.boneKey)return
 g.boneKey=true;g.bone=3;g.reserve.push(card('horn'))
}
export const target=g=>g.act===2?4:3
export const cleared=g=>g.progress.every(n=>n>=target(g))
export const rivals=[
 ['광부','낚시꾼','덫사냥꾼'],['소여','로열','케이시'],['검수원','용광로','준설기'],['녹색 제자','주황 제자','청색 제자']
]
export const locks=[
 [['숲의 사진','발자국은 개울에서 시작해 둥지를 지나 굴에서 끝난다.',['굴','개울','둥지'],[1,2,0]]],
 [['묘비','비문을 시간순으로 놓아라. 얼음보다 먼저 배가 가라앉았고, 그보다 앞서 우물이 무너졌다.',['난파','얼음','우물'],[2,0,1]]],
 [['공장 회로','전류가 두 회로 사이의 봇을 지나야 한다.',['봇','회로'],[1,0,1]]],
 [['녹색 층','단안경을 쓰고 탑 입구의 문서를 읽으세요.',['루비 심장','비행','밀치기','발굴'],[0,1,0]],
  ['주황 층','연습실 인형의 카드를 부수면 물감 자국이 드러납니다.',['루비 심장','비행','밀치기','발굴'],[0,2,1]],
  ['청색 층','상자 바닥, 벽 너머, 소리 설정에 단서가 있습니다.',['루비 심장','비행','밀치기','발굴'],[1,0,3]]]
]
export function unlock(g,i){
 const p=g.puzzle,answer=locks[g.zone][p.level][3]
 p.input.push(i)
 if(p.input.length<answer.length)return
 if(p.input.every((x,j)=>x===answer[j])){
  ;(g.solved??={})[g.zone+'-'+p.level]=true
  delete g.puzzle;g.screen='world';region(g,g.zone)
 }else{p.input=[];g.note='순서가 맞지 않는다. 다시 골라 보자.'}
}
export function region(g,i){
 if(g.progress[i]>=target(g)||g.act===2&&(g.deck.length<20||i>1&&!g.progress.slice(0,2).some(n=>n>=4)))return
 g.zone=i;g.note=''
 const level=i===3?g.progress[i]:0
 if(g.act===2&&(i===3?level<3:!g.travel&&g.progress[i]===3)&&!g.solved?.[i+'-'+level]){
  g.puzzle={level,input:[]};g.screen='puzzle';return
 }
 fight(g,g.progress[i]===target(g)-1)
}
export function practice(g){
 if(g.act!==2||g.deck.length<20)return
 g.zone=3;fight(g);g.b.dummy=true;g.b.remaining=[];g.b.q.fill(null)
 for(const [i,mark] of ['루비 심장','밀치기','비행'].entries())g.b.foe[i]={...card('practice'),hp:3,uid:++g.serial,paintClue:mark,clueIndex:i}
}
export function secret(g){
 if(g.act!==3||!g.sporeKey||g.mycoDone)return
 g.zone=0;fight(g,true);g.b.myco=true;g.b.pending=[];g.b.remaining=[['gun','drone'],['tank']]
}
function refill(g){g.items=[...(g.devices||list('charge wipe remote'))]}
export function contest(g){
 const z=X.opponent(g)
 if(g.screen==='world'&&z>=0&&!X.requirement(g))region(g,z)
}
export function replaceScribe(g,i){
 if(g.act!==2||!cleared(g)||X.state(g).at!=='hub'||!(i in rivals))return
 g.replacement=i;g.screen='takeover'
}
export function takeover(g){
 if(g.screen!=='takeover')return
 g.zone=2;fight(g,true)
 const b=g.b
 b.takeover=true;b.lives=1;b.remaining=[];b.q.fill(null)
 b.q[1]={...card('bot'),name:'OLD_DATA',cost:'-',s:['repel','fixed'],hp:2,uid:++g.serial}
}
export function factory(g){
 Object.assign(g,{act:3,screen:'world',zone:0,bone:0,devices:['charge'],progress:[0,0,0,0],money:0,note:'P03가 판을 장악했다. 이제 전력으로 싸운다.',deck:list('leapBot miner gun fishBot sniper double').map(card),vessel:card('bot')})
 refill(g)
}
export function finale(g){
 Object.assign(g,{act:4,screen:'finale',zone:0,items:[],note:''})
}
export function handshake(g){
 if(g.screen!=='farewell')return
 g.zone++;g.screen=g.zone===3?'oldData':'finale'
}
export function finish(g){
 if(g.screen!=='oldData')return
 g.meta.complete=true;g.screen='end'
}
export function goodbye(g){
 g.deck=[groups[1][1].map(card),list('stoat bull wolf mantis goat pup').map(card),groups[3][1].map(card)][g.zone]
 if(g.zone===1&&g.cabinDeck?.length)g.deck=clone(g.cabinDeck)
 fight(g)
 g.b.deleting=true
 if(g.zone===2)g.b.life=[400,400]
 if(g.zone===2)for(const c of g.b.hand)if(c.id==='sq')Object.assign(c,card('green'),{hp:1})
}
export function upgrade(g,what,i){
 if(what==='overclock'&&g.act===3&&g.deck[i]&&!g.deck[i].overclock&&!X.state(g).done.overclock){g.deck[i].p++;g.deck[i].overclock=++g.serial;X.state(g).done.overclock=true}
 if(what==='armor'&&g.devices&&!g.devices.includes('wipe')&&g.money>=10){g.money-=10;g.devices.push('wipe');g.items.push('wipe')}
 if(what==='gemify'&&g.vessels&&g.money>=5&&g.deck[i]&&!g.deck[i].gemified){g.money-=5;g.deck[i].gemified=true}
 if(what==='clock'&&!g.ouroBot){g.ouroBot=true;g.deck.push(card('ouroBot'))}
 if(what==='mark'&&g.money>=5&&g.deck[i]){g.money-=5;add(g.deck[i],'fly')}
 if(what==='power'&&g.money>=4&&g.deck[i]){g.money-=4;g.deck[i].p++}
 if(what==='vessel'&&g.money>=6&&!g.vessel.s.includes('battery')){g.money-=6;add(g.vessel,'battery')}
}
export function claimPainting(g){
 const m=g.meta
 if(!m.paintReady||m.paint>=3)return
 m.paint=(m.paint||0)+1;m.paintReady=false
 if(g.mod){const id=['bleach','clock','glass'][m.paint-1];if(g.items.length<capacity(g))g.items.push(id);return}
 if(m.paint===1)g.clover=true
 if(m.paint===2)g.lives++
}
export const botMarks={none:0,annoy:-1,sniper:2,fly:2,prick:1,split:4,sentry:2,battery:2,undying:3}
export function budget(g,design){
 const {source,energy,p,h,mark}=design,c=g.deck[source]
 if(!c||![energy,p,h].every(Number.isInteger)||energy<1||energy>6||p<0||p>6||h<1||h>8||!Object.hasOwn(botMarks,mark)||!Object.hasOwn(botMarks,design.second||'none')||design.second===mark&&mark!=='none')return -1
 return 1+energy+Math.min(4,c.p+Math.floor(c.h/2))-2*p-h-botMarks[mark]-botMarks[design.second||'none']
}
export function buildBot(g,design){
 if(g.act!==3||g.money<3||budget(g,design)<0)return false
 const {source,energy,p,h,mark,second='none',name}=design
 g.money-=3
 g.deck[source]={...card('bot'),name:name.trim().slice(0,12)||'조립봇',cost:'e'+energy,p,h,s:[mark,second].filter(x=>x!=='none')}
 return true
}
// Drawer tiles cycle between the player's row, the opposing row and the reserve.
export const drawers=[
 [[1,1,1],[1,1,0],[2,1,1],[1,1,2]],
 [[2,1,1],[1,1,2],[1,1,0],[1,1,1]],
 [[1,1,0,'split'],[2,1,1],[1,1,2],[1,1,0]],
 [[1,1,1],[1,1,0,'split'],[2,1,1],[1,1,2]]
]
export function drawerScore(m){
 const tiles=drawers[m.drawer],pos=m.pos||tiles.map(t=>t[2])
 return tiles.reduce((n,[p,,,s],i)=>n+(pos[i]===0?(s==='split'?[i-1,i+1].filter(j=>j>=0&&j<4&&pos[j]!==1).length*p:p):0),0)
}
export function cabin(g,action,value){
 const m=g.meta
 g.note=''
 if(action==='safe'&&!m.safe){
  if(value==='273'){m.safe=true;g.deck.push(card('bug'));g.note='열쇠와 노린재를 찾았다.'}
  else g.note='잠금쇠가 움직이지 않는다.'
 }
 if(m.safe&&m.drawer<4){
  m.pos??=drawers[m.drawer].map(t=>t[2])
  if(action==='tile')m.pos[value]=(m.pos[value]+1)%3
  if(action==='check'){
   if(drawerScore(m)===5){
    const id=['skunk','ant','cage','sq'][m.drawer++]
    if(id==='sq')g.heads=[...new Set([...(g.heads||[]),'설치류'])]
    else {g.deck.push(card(id));if(id==='ant')g.deck.push(card('queen'))}
    delete m.pos;g.note=(id==='sq'?'다람쥐 토템 머리':cards[id].name)+' 획득'
   }else g.note='정확히 5점을 맞춰야 한다.'
  }
 }
 if(action==='smoke'&&g.smokeZone!==g.zone){g.smokeZone=g.zone;m.smoke=(m.smoke||0)+1}
 if(action==='statue'&&m.free)m.relic=true
 if(action==='arm')m.arms[value]=m.arms[value]%12+1
 if(action==='clock'){
  const v=m.arms.join(',')
  if(v==='11,12,12'){m.ring=true;g.note='반지를 찾았다.'}
  else if(m.eye&&v==='4,5,1'&&!m.film){m.film=true;g.deck.push(card('small'));g.note='필름과 작은 늑대를 찾았다.'}
  else g.note='시계가 조용하다.'
 }
}
