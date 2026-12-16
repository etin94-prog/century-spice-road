import {pieces,mods,badges,coins,upgrades,goods,bosses,extraBosses,setups,linked,unlocks,tileBadges,openingTransforms,machines,coinLimit,badgeLimit} from './passant-data.mjs'
import {kings,atomic,royal,poison,expose,enhanced,welcome,grant,tally,fork,stronger,unit,normal,value,indices,rand,sample,pick,has,check,free,move,legal,finishTurn,useCoin,canRescue,cleared,extraCoin,ai} from './passant-chess.mjs'

import {shopOdds,weights,badgeBand,pieceBand} from './passant-odds.mjs'

export const stage=g=>1+Math.floor(g.round/3)
export const round=g=>1+g.round%3
export const boss=g=>round(g)===3
export const reward=g=>boss(g)?8:g.path==='hard'?6:4
const empty=()=>Array(64).fill(null)
const keys=Object.keys
const pool=g=>g.modes.includes('classic')?'PNBRQ':'PNBRQMAFJWLZUEdef'
const put=(a,p)=>{const i=a.indexOf(null);if(i>=0)a[i]=p}
const goodsOf=(type,id)=>({type,id})
export function create({setup=0,level=1,modes=[],seed=Date.now(),custom=false,extras=false,editor=custom,scenario=0,tutorial=false,unlocked=0,earned=[]}={}){
 const [,back,front,badge,coin,money]=setups[setup]
 const g={seed:seed>>>0,setup,level,modes:modes.slice(),custom,extras,editor,scenario,earned,locked:[],stats:{},frozen:{},sold:0,tutorial,round:0,wins:0,skips:0,cherries:0,bonus:[],
  money:modes.includes('poor')?0:money,badges:[badge],coins:modes.includes('sealed')?[]:[coin],
  army:[...(back+front)].map(t=>t==='.'?null:unit(t,1,linked[badge]===t?{link:badge}:{})),history:[],b:null}
 g.age=[];g.initialSeed=g.seed;g.unlocked=unlocked;g.curse=false
 configure(g)
 arrangeRanks(g)
 g.age=g.badges.map(()=>0);g.bonus=g.badges.map((_,i)=>g.bonus[i]||0)
 select(g)
 return g
}
const army=layout=>[...layout].map(t=>t==='.'?null:unit(t))
function configure(g){
 if(g.setup===3)g.badges.push('slip')
 if(g.setup===7){
  g.army=army('X...K...........')
  for(let i=0;i<6;i++)put(g.army,unit(pick(g,'PPNBRMAF')))
 }
 if(!g.scenario)return
 g.badges=[];g.coins=[];g.money=6
 switch(g.scenario){
  case 1:g.army=army('RNBQKBNRPPPPPPPP');break
  case 2:g.army=army('..L.KL....PPPP..');g.badges=['photocopy','again','revival','squared'];break
  case 3:g.army=army('....K...PPPPPPPP');g.badges=Array(4).fill('egg');g.bonus=g.badges.map(()=>9);break
  case 4:g.army=army('..N.K.B..PPPPPP.');g.badges=['permanent'];break
  case 5:g.army=army('..TIKI....PPPP..');g.badges=['duke','cannon'];for(const p of g.army)if(p&&'TI'.includes(p.t))p.link=p.t==='T'?'cannon':'duke';break
  case 6:g.army=army('RNB.KBNRPPPPPPPP');g.badges=['hire'];break
  case 7:g.army=army('XKKKKXXXXXXXXXXX');g.badges=['twins','four','pan'];g.army[2].link='twins';g.army[3].link=g.army[4].link='four';break
  case 8:g.army=army('..N.K.B.PPPPPPPP');g.badges=['rapid','blitz','bullet'];g.locked=g.badges.slice();break
 }
}
export const rankOK=(g,p,i)=>!g.modes.includes('rank')||i<8||!p||'PMbc'.includes(p.t)
function arrangeRanks(g){
 if(!g.modes.includes('rank'))return
 for(let i=8;i<16;i++)if(!rankOK(g,g.army[i],i)){
  const j=g.army.findIndex((p,k)=>k<8&&rankOK(g,p,i))
  if(j>=0)[g.army[i],g.army[j]]=[g.army[j],g.army[i]]
 }
}
export function equip(g,id){
 if(id==='noKing')g.army=g.army.map(p=>royal(p)?null:p)
 if(id==='dragon')for(const p of g.army)if(royal(p))p.t='Y'
 if(['twins','four'].includes(id))for(let i=0;i<(id==='four'?2:1);i++)put(g.army,unit(has(g,'dragon')?'Y':'K',1,{link:id}))
 if(linked[id])put(g.army,unit(linked[id],1,{link:id}))
 arrangeRanks(g)
 g.bonus??=[]
 g.bonus[g.badges.length]=0;g.badges.push(id);g.age??=[];g.age.push(0)
}
export function editorAdd(g,type,id){
 if(!g.editor||g.phase!=='select'||g.round!==0)return
 if(type==='coin'&&coins[id]&&g.coins.length<coinLimit(g))g.coins.push(id)
 if(type==='badge'&&badges[id]&&!reason({...g,pack:[]},{type,id}))equip(g,id)
}
function enemy(g,hard){
 const a=empty(),s=stage(g),r=round(g)
 a[60]=unit('K',-1)
 const order=[50,51,52,53,49,54,48,55]
 for(const i of order.slice(0,Math.min(8,4+s-1+(r===3?2:0))))a[i]=unit('P',-1)
 const strength=g.round+(hard?1:0)+(r===3?1:0)+(g.modes.includes('hard')?2:0)
 const slots=[58,62,56,59,61,57,63]
 for(let k=0;k<Math.min(7,strength);k++){
  const tier=Math.max(0,Math.floor((strength-k)/3))
  a[slots[k]]=unit(pick(g,['BNM','BNARFE','RWfJU','QJLW','QZLJ'][Math.min(4,tier)]),-1)
 }
 if(hard&&strength>3)a[51]=unit(pick(g,'NAB'),-1)
 // Late endless games have three ranks. The progression between observed boards is interpolated.
 if(g.round>=15){
  const depth=Math.min(8,1+Math.floor((g.round-15)/2)+(hard?1:0))
  for(let file=0;file<depth;file++){
   const x=order[file]%8
   a[40+x]=unit(r===3?'T':'Z',-1)
   a[48+x]=unit('Z',-1)
   if(x!==4)a[56+x]=unit('Z',-1)
  }
 }
 for(const i of sample(g,indices.filter(i=>normal(a[i])),Math.max(0,s-2)))a[i].m=pick(g,['ghost','rainbow','merc','gold'])
 // The preview leaves the summoned piece's home square open.
 if(r===3&&['buffalo','vampire'].includes(g.boss))a[g.boss==='buffalo'?62:61]=null
 return a
}
export const bossPool=g=>keys(bosses).filter(k=>k!==g.boss&&(g.extras||!extraBosses.includes(k)))
export function select(g){
 g.phase='select';g.b=null;g.history=[];g.result='';g.pack=null
 if(round(g)===1){const pool=bossPool(g);g.bossChoices=pool.length;g.boss=pick(g,pool)}
 g.enemies={standard:enemy(g,false),hard:enemy(g,true)}
 // Only some endless bosses are cursed. More challenge rules make curses rarer.
 g.curse=!g.disableCurses&&g.round>=15&&boss(g)&&rand(g,100)<Math.max(25,75-8*g.modes.length)
 g.curseChoices=g.curse?sample(g,['pay','yard','badges',...['second','mate'].filter(k=>!g.modes.includes(k))],3):null
}
const curseBadges=g=>g.badges.map((_,i)=>i).filter(i=>resale(g,'badge',i)!=null)
export const curseBadgeCount=g=>Math.min(2,curseBadges(g).length)
// The listed options always include one that can be taken.
export function curseOptions(g){
 const list=(g.curseChoices||['pay','yard','challenge']).slice()
 const usable=k=>k==='pay'?g.money>=10:k==='yard'?yardCount(g)>0:k==='badges'?curseBadgeCount(g)>0:true
 if(!list.some(usable))list[list.length-1]='challenge'
 return list
}
// Keep the last playable piece in kingless runs. Linked pieces stay with their badge.
function salePool(g){return g.army.filter(p=>normal(p)&&!p.link)}
export function yardCount(g){
 const reserve=g.army.some(p=>royal(p)||normal(p)&&p.link)?0:1
 return Math.min(2,Math.max(0,salePool(g).length-reserve))
}
export function payCurse(g,choice){
 if(!g.curse)return
 if(choice==='pay'&&g.money>=10)g.money-=10
 else if(choice==='second'||choice==='mate'){if(!g.modes.includes(choice))g.modes.push(choice)}
 else if(choice==='badges'&&curseBadgeCount(g)){
  for(const i of sample(g,curseBadges(g),curseBadgeCount(g)).sort((a,b)=>b-a)){
   const {money,sold}=g;recycle(g,'badge',i);g.money=money;g.sold=sold
  }
 }
 else if(choice==='yard'&&yardCount(g)){
  for(const p of sample(g,salePool(g),yardCount(g))){
   g.money+=Math.max(1,Math.floor(value(p)*rate(g)))
   g.army[g.army.indexOf(p)]=null;g.sold=(g.sold||0)+1
  }
 }else if(choice==='challenge'){
  const remaining=['iron','sealed','rush','mate','poor','blind','classic','hard'].filter(k=>!g.modes.includes(k)&&k!=='poor')
  if(remaining.length)g.modes.push(remaining[0])
  else g.money=0
 }else return
 g.curse=false
}
export const difficulty=a=>a.reduce((n,p)=>n+value(p),0)
export function start(g,path){
 if(g.army.some((p,i)=>!rankOK(g,p,i)))return false
 if(g.phase!=='select'||g.curse||g.pack||!['standard','hard'].includes(path)||boss(g)&&path==='hard')return false
 const a=g.enemies[path].map(p=>p&&{...p});a.splice(0,16,...g.army.map((p,origin)=>p&&{...p,origin}))
 const b={a,editor:g.editor,wins:g.wins,sold:g.sold||0,bonus:g.badges.map((id,i)=>(g.bonus?.[i]||0)+g.badges.filter(k=>k==='pan').length+(id==='egg'?3:0)),slots:g.slots||0,seed:g.seed,badges:g.badges.slice(),coins:g.coins.slice(),money:g.money,modes:g.modes,boss:boss(g)?g.boss:null,
  stats:{},graves:{},lost:[],removed:[],events:[],puppets:2,clock:0,turn:1,side:1,ep:-1,score:0,hold:0,streak:0,tiles:{},seen:{},last:[],note:'',undos:0}
 b.undos=g.modes.includes('iron')||has(b,'noMistakes')||b.boss==='mistakes'?0:3+(has(b,'rewind')?2:0)
 const add=(p,s=1)=>{const j=free(b,s);if(j!=null){a[j]={...p,s,link:null,origin:null};welcome(b,j)}}
 const group=s=>indices.filter(i=>a[i]?.s===s&&normal(a[i])).sort((i,j)=>value(a[j])-value(a[i]))
 const freeze=(s,n)=>{for(const i of sample(b,group(s),n)){a[i]={...a[i],ice:2};tally(b,'frozen')}}
 const tile=(kind,n)=>{for(const i of sample(b,indices.filter(i=>i>=16&&i<48&&!a[i]&&!b.tiles[i]),n)){
  if(kind==='rock')a[i]=unit('X',0);else b.tiles[i]=kind
 }}
 if(has(b,'takeTwo')){
  const p=g.army.filter(p=>normal(p)&&!p.link).sort((a,b)=>value(a)-value(b))[0]
  if(p)b.copies=[{s:1,t:p.t,m:p.m}]
 }
 if(has(b,'third')&&g.army.every(Boolean))for(let i=16;i<24;i++)if(!a[i])a[i]=unit('P')
 if(atomic(b))for(let i=40;i<56;i++)if(a[i]&&!a[i-8]){a[i-8]=a[i];a[i]=null}
 const shuffle=s=>{const ids=group(s),ps=sample(b,ids.map(i=>a[i]),ids.length);ids.forEach((i,k)=>a[i]=ps[k])}
 const tag=(s,n,attrs,filter=()=>true)=>{for(const i of sample(b,group(s).filter(i=>filter(a[i])),n))if(attrs.m){const {m,...rest}=attrs;grant(b,i,m);a[i]={...a[i],...rest}}else a[i]={...a[i],...attrs}}
 if(g.scenario===4)for(const i of group(1))a[i].m=pick(b,['gold','ghost','merc','rainbow','unstable'])
 if(g.scenario===6)tag(1,Math.floor(group(1).length/2),{m:'merc'})
 if(has(b,'helping'))for(const i of group(1))if(['merc','unstable'].includes(a[i].m)){
  if(a[i].origin!=null)(b.cleansed??=[]).push(a[i].origin)
  a[i].m=null
 }
 for(const id of b.badges){
  if(openingTransforms[id])for(const i of group(1))if(a[i].t===openingTransforms[id][0]){
   a[i]={...a[i],t:openingTransforms[id][1]};grant(b,i,'unstable')
  }
  if(id==='bet')tag(1,2,{bet:true})
  if(id==='boys'||id==='long')for(const i of group(1)){
   if(id==='boys'&&a[i].t==='P'){a[i].t='M';if(!a[i].m)grant(b,i,'unstable')}
   if(id==='long'&&a[i].t==='A')a[i].t='a'
  }
  if(id==='gild'){
   const i=pick(b,group(1).filter(i=>!a[i].m&&!a[i].link&&a[i].origin!=null))
   if(i!=null){grant(b,i,'gold');b.gilded=group(1).filter(j=>a[j].m==='gold'&&a[j].origin!=null).map(j=>a[j].origin)}
  }
  if(id==='lazy')tile('gift',has(b,'squared')?2:1)
  if(machines[id]&&b.coins.length<coinLimit(b))b.coins.push(machines[id])
  if(tileBadges[id])tile(tileBadges[id],(id==='gift'?2:1)*(has(b,'squared')?2:1))
  if(id==='hunter')tag(-1,2,{bounty:2})
  if(id==='rocktopus')tile('rock',8)
  if(id==='hire')add(unit(pick(b,'RfWJL'),1,{m:'merc'}))
  if(id==='exchange'||id==='vip'){
   let budget=id==='vip'?2*(g.stats?.rolls||0):3*(g.stats?.spent||0)
   while(budget>0&&free(b,1)!=null){
    const types=[...pool(g)].filter(t=>pieces[t][1]<=budget)
    if(!types.length)break
    const t=pick(b,types);add(unit(t));budget-=pieces[t][1]
   }
  }
  if(id==='fisher')shuffle(-1)
  if(id==='edges')for(const i of [16,24,32,40,23,31,39,47])poison(b,i,'toxic')
  if(id==='twoForOne'){
   const i=pick(b,group(1).filter(i=>!a[i].link))
   if(i!=null&&group(1).length>1)a[i]=null
   tag(-1,2,{twin:true})
  }
  if(id==='bombPawn'||id==='icePawn')for(const i of group(1))if(a[i].t==='P')a[i].t=id==='bombPawn'?'b':'c'
  if(id==='unwanted'){
   // Keep the last playable piece of a kingless army, as the shop and yard sale do.
   const choices=group(1).filter(i=>a[i].origin!=null&&!a[i].link)
   const reserve=!a.some(p=>p?.s===1&&(royal(p)||normal(p)&&p.link))
   const i=choices.length>(reserve?1:0)?pick(b,choices):null
   if(i!=null){b.removed.push(a[i].origin);b.money+=Math.floor(value(a[i])*1.5)}
  }
 }
 if(has(b,'arsenal')){extraCoin(b);extraCoin(b)}
 if(has(b,'coronation')){const i=pick(b,group(1).filter(i=>a[i].t==='P'));if(i!=null)a[i]={...a[i],t:'Q'}}
 for(const [key,m] of [['rainbow','rainbow'],['alchemy','gold']]){
  if(!has(b,key))continue
  for(const copy of b.badges.filter(k=>k===key)){
   const eligible=group(1).filter(i=>!a[i].m)
   for(const i of sample(b,eligible,key==='rainbow'?2:3))grant(b,i,m)
  }
 }
 if(has(b,'clone')){const i=group(1).find(i=>a[i].m&&!a[i].link);if(i!=null)add(a[i])}
 if(has(b,'shield')){add(unit('P'));add(unit('P'))}
 if(has(b,'rocks'))tile('rock',4)

 if(has(b,'venom'))tile('venom',4)
 if(has(b,'frost'))freeze(-1,2)
 if(has(b,'ice')&&b.coins.length<coinLimit(b)&&!g.modes.includes('sealed'))b.coins.push('freeze')
 const beforeBoss=a.map(p=>p&&{...p})
 switch(b.boss){
  case 'buffalo':case 'vampire':{
   const home=b.boss==='buffalo'?62:61
   const j=!a[home]?home:free(b,-1)??group(-1).at(-1)
   if(j!=null)a[j]=unit(b.boss==='buffalo'?'U':'O',-1)
   break
  }
  case 'bomb':tag(-1,3,{bomb:true});break
  case 'fisher':shuffle(1);break
  case 'dragon':for(const p of a)if(p?.s===-1&&royal(p))p.t='Y';break
  case 'twins':{
   // The observed pair stands on c8 and f8. Move the displaced unit into the old king's square.
   const old=a.findIndex(p=>p?.s===-1&&royal(p))
   if(old>=0&&old!==58&&old!==61)a[old]=a[61]
   a[58]=unit('K',-1);a[61]=unit('K',-1)
   break
  }
  case 'four':
   for(const i of [59,60,49,54])a[i]=unit('K',-1)
   break
  case 'mercenary':tag(1,5,{m:'merc',temporary:true});break
  case 'unstable':tag(1,3,{m:'unstable',temporary:true});break
  case 'rainbow':tag(-1,2,{m:'rainbow'});break
  case 'kingless':for(const i of indices)if(a[i]?.s===-1&&royal(a[i]))a[i]=null;break
  case 'artillery':{const j=free(b,-1)??group(-1).at(-1);if(j!=null)a[j]=unit('T',-1);break}
  case 'court':for(let k=0;k<2;k++){const j=free(b,-1)??group(-1).at(-1);if(j!=null)a[j]=unit('C',-1)}break
  case 'venom':for(const i of [16,24,32,40,23,31,39,47])b.tiles[i]='toxic';break
  case 'quake':tile('rock',6);break
  case 'toxic':tile('toxic',10);break
  case 'frost':freeze(1,3);break
  case 'ghost':for(const i of group(-1).slice(0,3))a[i]={...a[i],m:'ghost'};break
  case 'wings':for(const i of group(-1))a[i]={...a[i],t:({R:'W',B:'f'})[a[i].t]||a[i].t};break
  case 'mirror':{
   const targets=[...indices.filter(i=>i>=48&&!a[i]),...group(-1).reverse()]
   for(const i of group(1).slice(0,2)){
    const j=targets.shift()
    if(j!=null)a[j]={...a[i],s:-1,origin:null,link:null}
   }
   break
  }
  case 'crown':for(const [i,t] of [[59,'Z'],[58,'L']])a[i]=unit(t,-1);break
 }
 for(const i of indices){
  const p=a[i]
  if(!normal(p))continue
  if(p.s===1&&p.m&&p.m!==g.army[p.origin]?.m&&!p.temporary)tally(b,'modified')
 }
 b.bossChanges=b.boss?indices.filter(i=>JSON.stringify(beforeBoss[i])!==JSON.stringify(a[i])).map(i=>({i,from:beforeBoss[i]})):[]
 b.goal=Math.max(2,Math.min(14,Math.ceil(difficulty(a.filter(p=>p?.s===-1))*.5))-(has(b,'score')?3:0))+(atomic(b)||has(b,'cannon')?5:0)
 g.recorded=false;g.path=path;g.b=b;g.history=[];g.phase='battle';g.result=''
 if(g.modes.includes('second')||check(b,-1)&&!check(b,1))b.side=-1
 b.tracking=true;expose(b,b.side)
 if(!legal(b,b.side).length){
  // A start the player had no hand in is never held against them.
  if(b.side===-1)g.result=check(b,-1)?'체크메이트':'스테일메이트 승리'
  else if(!canRescue(b))g.result='패배'
 }
 return true
}
export const lost=g=>['패배','시간 초과'].includes(g.result)
export function act(g,action){
 const b=g.b
 if(g.phase!=='battle'||g.result||b.side!==1)return false
 let n
 if(action.forge){
  if(!has(b,'forge')||b.money<2)return false
  n=fork(b);const i=pick(n,indices.filter(i=>b.a[i]?.s===1&&normal(b.a[i])&&stronger(b.a[i].t,3).length))
  if(i==null)return false
  n.a[i]={...n.a[i],t:enhanced(n,pick(n,stronger(n.a[i].t,3)))};n.money-=2;n.note='즉석 강화'
  if(check(n,1))return false
 }else if(action.puppet){
  if(!has(b,'puppet')||!b.puppets||!normal(b.a[action.i]))return false
  const m=legal(b,-1,action.i).find(m=>m.j===action.j)
  if(!m)return false
  n=move(b,m);if(check(n,1)||n.fallen===1)return false
  n.puppets--
 }else if(action.coin!=null)n=useCoin(b,action.coin,action.i,action.j)
 else{
  const m=legal(b,1,action.i).find(m=>m.j===action.j)
  if(!m)return false
  n=move(b,m)
 }
 if(!n)return false
 // The player's own move, kept on the board so the undo button can name what it takes back.
 n.mine=action.coin==null&&!action.forge&&!action.puppet?[action.i,action.j]:null
 g.history.push(b);if(g.history.length>12)g.history.shift()
 g.b=n
 const extra=action.forge||action.coin!=null&&b.coins[action.coin]==='time'||action.coin==null&&b.a[action.i]?.t==='D'||n.extra
 if((!extra||check(n,-1)||n.fallen)&&has(n,'bullet')&&!(action.elapsed<=4))n.bulletMissed=true
 if(n.fallen){g.result=n.fallen===1?'패배':'왕 격파';return true}
 if(!extra||check(n,-1)){
  const elapsed=action.elapsed??Infinity
  if(has(n,'blitz')&&elapsed<=7){n.money++;n.clock=(n.clock||0)+1}
  if(has(n,'rapid')&&!(elapsed<=10))n.rapidMissed=true
 }
 if(!extra||check(n,-1))g.result=finishTurn(n,1)
 else if(!g.modes.includes('mate')&&cleared(n))g.result='전멸 승리'
 else if(!legal(n,1).length&&!canRescue(n))g.result='패배'
 return true
}
export function reply(g){
 if(g.phase!=='battle'||g.result||g.b.side!==-1)return
 const m=ai(g.b,g.level)
 if(!m){
  if(check(g.b,-1))g.result='체크메이트'
  else if(g.b.modes.includes('mate')){g.b.draw='stalemate';g.result='무승부'}
  else g.result='스테일메이트 승리'
  return
 }
 const prev=g.b.note
 g.b=move(g.b,m);g.b.note=prev+'  /  '+g.b.note
 g.result=finishTurn(g.b,-1)
}
export function undo(g){
 if(g.phase!=='battle'||!g.history.length||!g.b.undos||has(g.b,'forge'))return
 g.usedUndo=true
 const left=g.b.undos-1
 g.b=g.history.pop();g.b.undos=Math.min(left,g.b.undos);g.result=''
}
export function winnings(g){
 const vacant=has(g.b,'lostCoins')?2*Math.max(0,badgeLimit(g.b)-g.b.badges.length):0
 const base=reward(g),income=vacant+(has(g.b,'bullet')&&!g.b.bulletMissed?5:0)+(has(g.b,'rapid')?g.b.rapidMissed?-3:3:0)+(has(g.b,'income')?3:0)+(has(g.b,'noMistakes')?5:0),interest=has(g.b,'bank')?Math.min(10,Math.floor(g.b.money/5)):0
 const survivors=g.b.a.reduce((n,p)=>n+(p?.s===1?(p.m==='gold'?1:p.m==='merc'?-1:0):0),0)
 const unused=has(g.b,'pass')?g.b.undos:0
 return {base,income,interest,survivors,unused,total:base+income+interest+survivors+unused}
}
export function settle(g){
 if(g.phase!=='battle'||!g.result)return
 if(lost(g)){g.phase='loss';return}
 if(g.result==='무승부'){g.phase='select';g.b=null;g.history=[];g.result='';return}
 for(const [k,v] of Object.entries(g.b.stats||{}))tally(g,k,v)
 g.bonus=g.b.badges.map((_,i)=>g.b.bonus?.[i]||0)
 for(const i of g.b.cleansed||[])if(g.army[i])g.army[i].m=null
 for(const i of g.b.gilded||[])if(g.army[i])g.army[i].m='gold'
 // Positive traits held by surviving starting pieces at the end of the match stay.
 if(has(g.b,'permanent'))for(const p of g.b.a)if(p?.s===1&&p.origin!=null&&!p.temporary&&g.army[p.origin]&&['gold','rainbow','ghost'].includes(p.m))g.army[p.origin].m=p.m
 for(const i of g.b.ghosted||[])if(g.army[i])g.army[i].m='ghost'
 for(const original of [...(g.b.soldBadges||[])].sort((a,b)=>b-a)){
  const id=g.badges[original];g.badges.splice(original,1);g.age?.splice(original,1)
  let count=id==='four'?2:1
  g.army=g.army.map(p=>p?.link===id&&count-->0?null:p)
  if(id==='dragon')for(const p of g.army)if(p?.t==='Y')p.t='K'
 }
 for(const i of g.b.removed||[])if(!g.army[i]?.link)g.army[i]=null
 for(const p of g.b.copies||[]){
  if(rankOK(g,p,8)||g.army.slice(0,8).some(q=>rankOK(g,q,8)))put(g.army,p)
  arrangeRanks(g)
 }
 if(g.b.prize&&(rankOK(g,unit(g.b.prize),8)||g.army.slice(0,8).some(p=>rankOK(g,p,8))))put(g.army,unit(g.b.prize))
 arrangeRanks(g)
 g.money=Math.max(0,g.b.money+winnings(g).total);g.coins=g.b.coins;g.seed=g.b.seed;g.wins++
 g.age=g.badges.map((_,i)=>(g.age?.[i]||0)+1)
 g.b=null;g.history=[];g.round++;g.result=''
 if(g.custom||g.round===15){g.phase='win';return}
 shop(g)
}
export function shop(g){
 g.phase='shop';g.sold=0;g.roll=has(g,'window')?0:2;g.pack=null
 if(g.modes.includes('shelf')){
  for(let i=g.badges.length-1;i>=0;i--)if(g.age?.[i]>=6&&resale(g,'badge',i)!=null)recycle(g,'badge',i)
  g.sold=0
 }
 stock(g)
}
const available=g=>keys(badges).filter(k=>(!unlocks.includes(k)||g.earned?.includes(k)||(!g.earned&&unlocks.indexOf(k)<(g.unlocked||0)))&&!has(g,k)&&(!linked[k]||g.army.includes(null))&&(!g.modes.includes('sealed')||!['ice','arsenal'].includes(k)))
const piecePool=g=>[...pool(g)].filter(t=>value(unit(t))<=Math.min(12,5+stage(g)*2)||rand(g,8)===0)
function weighted(g,ids,mass){
 const total=mass.reduce((a,b)=>a+b,0)
 let point=rand(g,4294967296)/4294967296*total
 for(let i=0;i<ids.length;i++)if((point-=mass[i])<0)return ids[i]
 return ids.at(-1)
}
export function shopPieceWeights(g,ids){
 return weights(ids,t=>pieceBand(pieces[t][1]),shopOdds.pieces,t=>t==='A'&&has(g,'rangedStock')?3:1)
}
export function shopBadgeWeights(ids){
 return weights(ids,k=>badgeBand(badges[k][1]),shopOdds.badges)
}
function stock(g){
 const kept=g.frozen||{}
 const candidates=available(g).filter(k=>![kept[0]?.id,kept[1]?.id].includes(k))
 const bs=[0,1].map(i=>{
  if(kept[i])return kept[i]
  if(!candidates.length)return null
  const id=weighted(g,candidates,shopBadgeWeights(candidates))
  candidates.splice(candidates.indexOf(id),1)
  return goodsOf('badge',id)
 })
 // Both positions can independently show upgrades. Duplicate coins and pieces are intentional.
 const cs=shopOdds.upgrades.map(([count,total],i)=>{
  if(kept[i+2])return kept[i+2]
  const upgrade=g.modes.includes('sealed')||rand(g,total)<count
  return upgrade?goodsOf('upgrade',pick(g,keys(upgrades))):goodsOf('coin',pick(g,keys(coins)))
 })
 const ids=piecePool(g),mass=shopPieceWeights(g,ids)
 const [special,total]=shopOdds.modified
 const ps=[4,5,6].map(i=>{
  if(kept[i])return kept[i]
  const o=goodsOf('piece',weighted(g,ids,mass))
  if(g.scenario===4||rand(g,total)<special*(has(g,'specialStock')?5:1))o.m=pick(g,['gold','ghost','rainbow','unstable','merc'])
  return o
 })
 g.stock=[...bs,...cs,...ps,goodsOf('piece','PPP')]
}
export function lockOffer(g,i){
 if(g.phase!=='shop'||g.pack||!g.stock[i]||i===7)return
 g.frozen??={}
 if(g.frozen[i])delete g.frozen[i];else g.frozen[i]=g.stock[i]
}
export function reroll(g){
 if(g.phase!=='shop'||g.pack||g.money<g.roll)return
 tally(g,'rolls');g.money-=g.roll;g.roll++;stock(g)
}
function pack(g){
 const items=[goodsOf('badge',pick(g,available(g))),goodsOf('piece',pick(g,piecePool(g))),
  g.modes.includes('sealed')?goodsOf('upgrade','cherry'):goodsOf('coin',pick(g,keys(coins)))]
 if(g.phase==='select'&&rand(g,3)===0)g.pack=['cash','inflate','interest'].map(k=>goodsOf('bonus',k))
 else g.pack=items
}
export function skip(g){
 if(g.phase!=='select'||boss(g)||g.custom||g.pack)return
 g.skips++;pack(g)
}
export function closePack(g){
 if(!g.pack)return
 g.pack=null
 if(g.phase==='select'){g.round++;select(g)}
}
const bonuses={cash:['현금',0,'즉시 $10을 얻습니다.','$'],inflate:['배지 인플레이션',0,'현재 배지의 재활용 가격을 각각 $5 높입니다.','↑'],interest:['저축',0,'보유액이 두 배가 됩니다. 최대 $20까지 늘어납니다.','%']}
export const info=o=>o.type==='bonus'?bonuses[o.id]:o.id==='PPP'?['폰 세트',2,'빈자리에 폰을 최대 세 기 배치합니다.','P']:goods[o.type][o.id]
export const price=(g,o)=>Math.max(0,info(o)[1]-(has(g,'sale')?1:0)+(['merc','unstable'].includes(o.m)?-2:o.m?1:0))
export function reason(g,o){
 if(!o)return '판매 완료'
 if(!g.pack&&price(g,o)>g.money)return '잔액 부족'
 if(o.type==='badge'&&g.badges.length>=badgeLimit(g))return '배지 가득 참'
 if(o.type==='coin'&&g.coins.length>=coinLimit(g))return '코인 가득 참'
 if(o.id==='slot'&&((g.slots||0)>=4||g.editor))return '슬롯 공간 필요'
 if(o.id==='boost'&&!g.army.some(p=>boosts(g,p).length))return '대상 없음'
 if(o.type==='badge'){
  if(g.editor&&has(g,o.id)&&!linked[o.id]&&!['egg','rainbow','alchemy','spectral'].includes(o.id))return '이미 보유'
  if(has(g,o.id)&&!g.editor)return '이미 보유'
  if(coinLimit({...g,badges:[...g.badges,o.id]})<g.coins.length)return '코인 공간 필요'
  if(['twins','four'].includes(o.id)&&g.army.filter(p=>!p).length<(o.id==='four'?2:1))return '진영 공간 필요'
  if(o.id==='noKing'&&(!g.army.some(normal)||has(g,'twins')||has(g,'four')))return '왕 유지 필요'
  if(has(g,'noKing')&&['twins','four','dragon'].includes(o.id))return '왕 없음'
 }
 if(g.modes.includes('rank')){
  const needed=o.type==='piece'&&o.id!=='PPP'&&!rankOK(g,unit(o.id),8)?1:linked[o.id]||o.id==='twins'?1:o.id==='four'?2:0
  if(needed>g.army.slice(0,8).filter(p=>rankOK(g,p,8)).length)return '뒷줄 공간 필요'
 }
 if((o.type==='piece'||linked[o.id])&&!g.army.includes(null))return '진영 가득 참'
 if(['enhance','evolve'].includes(o.id)&&!g.army.some(p=>canUpgrade(g,p,o.id)))return '대상 없음'
 return ''
}
const evolutions=(g,p)=>[...pool(g)].filter(t=>value(unit(t))>value(p)&&
 (rankOK(g,unit(t),8)||g.army.indexOf(p)<8||g.army.slice(0,8).some(q=>rankOK(g,q,8)))).sort((a,b)=>value(unit(a))-value(unit(b)))
const boosts=(g,p)=>normal(p)&&!p.link?evolutions(g,p).filter(t=>value(unit(t))<=value(p)+3):[]
export const canUpgrade=(g,p,id)=>normal(p)&&!p.link&&(id==='enhance'?!['ghost','gold','rainbow'].includes(p.m):evolutions(g,p).length>0)
export function buy(g,i,target){
 if(!g.pack&&g.phase!=='shop')return false
 const list=g.pack||g.stock,o=list[i]
 if(reason(g,o))return false
 const {id,type}=o
 if(['enhance','evolve'].includes(id)){
  const p=id==='enhance'?pick(g,g.army.filter(p=>canUpgrade(g,p,id))):g.army[target]
  if(!canUpgrade(g,p,id))return false
  if(id==='enhance'){p.m=pick(g,['ghost','gold','rainbow']);tally(g,'modified')}
  else p.t=pick(g,evolutions(g,p).slice(0,4))
 }
 if(id==='slot')g.slots=(g.slots||0)+1
 if(id==='boost'){
  const p=g.army.filter(p=>boosts(g,p).length).sort((a,b)=>value(a)-value(b))[0]
  p.t=pick(g,boosts(g,p))
 }
 const cost=g.pack?0:price(g,o)
 if(type==='badge'){
  equip(g,id);g.boughtBadge=true;if(id==='window')g.roll=Math.max(0,g.roll-2)
 }
 if(type==='coin')g.coins.push(id)
 if(type==='piece')for(const t of id)put(g.army,unit(t,1,{...(o.m?{m:o.m}:{}),...(g.pack||id==='PPP'?{}:{paid:cost})}))
 if(type==='piece'&&o.m)tally(g,'modified')
 if(id==='cash')g.money+=10
 if(id==='interest')g.money+=Math.min(g.money,20)
 if(id==='inflate')g.bonus=g.badges.map((_,i)=>(g.bonus?.[i]||0)+5)
 if(!g.pack&&g.frozen)delete g.frozen[i]
 if(id==='cherry')tally(g,'cherries')
 if(id==='cherry')g.money+=Math.min(20,2*++g.cherries)
 arrangeRanks(g)
 g.money-=cost;list[i]=null
 if(g.pack)closePack(g)
 if(id==='pack')pack(g)
 return true
}
export function rearrange(g,i,j){
 if(!['shop','select'].includes(g.phase)||!g.army[i]||j<0||j>15)return
 if(!rankOK(g,g.army[i],j)||!rankOK(g,g.army[j],i))return
 ;[g.army[i],g.army[j]]=[g.army[j],g.army[i]]
}
const rate=g=>has(g,'turnover')&&g.wins>0&&!g.sold?1:.5
export const rockPrice=()=>-6
export function resale(g,type,i){
 if(type==='piece'){
  const p=g.army[i]
  if(g.scenario===1&&g.sold)return null
  if(p?.t==='X')return g.money+rockPrice(g)>=0?rockPrice(g):null
  if(has(g,'noKing')&&g.army.filter(normal).length===1)return null
  return !normal(p)||p.link?null:rate(g)===1?(p.paid??value(p)):Math.floor(value(p)/2)
 }
 const k=(type==='badge'?g.badges:g.coins)[i]
 if(!k||g.locked?.includes(k)||k==='noKing'&&!g.army.includes(null))return null
 if(type==='badge'&&k==='noKing'&&!g.army.slice(0,8).some(p=>rankOK(g,p,8)))return null
 if(type==='badge'&&has(g,'noKing')&&g.army.filter(normal).every(p=>p.link===k))return null
 if(type==='badge'&&['estate','sugnoma'].includes(k)){
  const after={...g,badges:g.badges.filter((_,j)=>j!==i)}
  if(after.badges.length>badgeLimit(after)||after.coins.length>coinLimit(after))return null
 }
 return Math.floor(goods[type][k][1]*(type==='coin'&&has(g,'salesman')?1:rate(g)))+(type==='badge'?g.bonus?.[i]||0:0)
}
export function battlePrice(g,type,i){
 const b=g.b
 if(!b||b.side!==1||g.result||!legal(b,1).length)return null
 if(type==='coin')return resale(b,type,i)
 if(type!=='badge')return null
 const k=b.badges[i]
 if(!k||g.locked?.includes(k)||['noKing','forge'].includes(k))return null
 if(['twins','four'].includes(k)&&!has(b,'noKing')){
  const all=b.a.filter(p=>p?.s===1&&royal(p)),linkedKings=all.filter(p=>p.link===k).length
  if(all.length-Math.min(linkedKings,k==='four'?2:1)<1)return null
 }
 return resale({...g,sold:b.sold,bonus:b.bonus,badges:b.badges,coins:b.coins},type,i)
}
export function recycle(g,type,i){
 if(g.phase==='battle'&&type==='badge'){
  const cash=battlePrice(g,type,i);if(cash==null)return
  const b=fork(g.b),id=b.badges[i]
  b.bonus=b.badges.map((_,j)=>b.bonus?.[j]||0);b.bonus.splice(i,1);b.sold=(b.sold||0)+1
  let original=i
  for(const j of [...(b.soldBadges||[])].sort((a,b)=>a-b))if(j<=original)original++
  b.soldBadges=[...(b.soldBadges||[]),original];b.badges=b.badges.filter((_,j)=>j!==i)
  let count=id==='four'?2:1
  b.a=b.a.map(p=>p?.link===id&&count-->0?null:id==='dragon'&&p?.s===1&&p.t==='Y'?{...p,t:'K'}:p)
  if(!has(b,'noKing')&&!kings(b,1).length||check(b,1)||!legal(b,1).length)return
  b.money+=cash;g.history.push(g.b);if(g.history.length>12)g.history.shift()
  g.b=b;return
 }
 if(g.phase==='battle'&&type==='coin'&&g.b.side===1&&!g.result){
  const cash=resale(g.b,type,i)
  if(cash==null||!legal(g.b,1).length)return
  g.history.push(g.b);if(g.history.length>12)g.history.shift()
  g.b={...g.b,sold:(g.b.sold||0)+1,money:g.b.money+cash,coins:g.b.coins.filter((_,j)=>i!==j)}
  return
 }
 if(!['select','shop'].includes(g.phase))return
 const cash=resale(g,type,i);if(cash==null)return
 if(type==='piece')g.army[i]=null
 if(type==='badge'){
  const [k]=g.badges.splice(i,1);g.age?.splice(i,1)
  g.bonus?.splice(i,1)
  if(k==='noKing')put(g.army,unit('K'))
  if(k==='dragon')for(const p of g.army)if(p?.t==='Y')p.t='K'
  arrangeRanks(g)
  let n=k==='four'?2:1
  g.army=g.army.map(p=>p?.link===k&&n-->0?null:p)
 }
 if(type==='coin')g.coins.splice(i,1)
 g.sold=(g.sold||0)+1;if(type!=='piece')g.soldGear=true
 g.money+=cash
}
