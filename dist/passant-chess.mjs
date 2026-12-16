import {pieces,coins,coinLimit,zombies,revivalRules,transforms} from './passant-data.mjs'
export const unit=(t,s=1,extra={})=>({t,s,...extra})
export const value=p=>p?pieces[p.t][1]:0
export const royal=p=>!!p&&'KY'.includes(p.t)
export const normal=p=>!!p&&!royal(p)&&!'DXG'.includes(p.t)
export const atomic=b=>has(b,'atomic')||b.boss==='blast'
export const tally=(b,k,n=1)=>{b.stats={...b.stats,[k]:(b.stats?.[k]||0)+n}}
export const stronger=(t,limit=Infinity)=>[...'PMNBARFJLfWQZ'].filter(k=>pieces[k][1]>pieces[t][1]&&pieces[k][1]<=pieces[t][1]+limit).sort((a,c)=>pieces[a][1]-pieces[c][1])
export const kings=(b,s)=>indices.filter(i=>royal(b.a[i])&&b.a[i].s===s)
const armyAlive=(b,s)=>b.a.some(p=>p?.s===s&&(normal(p)||royal(p)))
const effect=(b,id,s)=>s===1?has(b,id):b.boss===id
const sliding=b=>has(b,'slip')||b.boss==='slip'
export const pos=i=>'abcdefgh'[i%8]+(1+(i>>3))
export const indices=Array.from({length:64},(_,i)=>i)
export const has=(b,k)=>b.badges.includes(k)
export function rand(b,n){
 b.seed=(Math.imul(1664525,b.seed)+1013904223)>>>0
 return Math.floor(b.seed/4294967296*n)
}
export const pick=(b,a)=>a[rand(b,a.length)]
export function sample(b,a,n){
 const pool=a.slice(),out=[]
 while(pool.length&&out.length<n)out.push(pool.splice(rand(b,pool.length),1)[0])
 return out
}
const orth=[[1,0],[0,1],[-1,0],[0,-1]],diag=[[1,1],[1,-1],[-1,1],[-1,-1]],all=orth.concat(diag)
const jumps=d=>diag.flatMap(([x,y])=>[[x*d,y],[x,y*d]])
const horse=jumps(2),camel=jumps(3)
const xy=(x,y)=>x<0||x>7||y<0||y>7?-1:x+y*8
const add=(i,x,y)=>xy(i%8+x,(i>>3)+y)
const around=indices.map(i=>all.map(([x,y])=>add(i,x,y)).filter(j=>j>=0))
export const blocked=(b,i)=>!!b.a[i]&&!royal(b.a[i])&&(!!b.a[i].ice||around[i].some(j=>{
 const p=b.a[j];return p?.s===-b.a[i].s&&!p.ice&&p.t==='C'
}))
export const king=(b,s)=>kings(b,s)[0]??-1
export const promotion=b=>has(b,'early')?6:7
export function promotesTo(b,p){
 if(p.t==='U')return 'Z'
 if(p.t==='K'&&p.s===1&&has(b,'kingDragon'))return 'Y'
 if('PMbc'.includes(p.t))return p.s<0?'Q':has(b,'dragonPawn')?'Y':has(b,'royal')?'Z':'Q'
 if(p.s<0)return null
 if(p.t==='Q'&&has(b,'queenAmazon'))return 'Z'
 if('Nd'.includes(p.t)&&has(b,'knightBuffalo'))return 'U'
 const type=({d:'N',e:'R'})[p.t]||p.t
 for(const k of b.badges)if(transforms[k]?.[0]===type&&transforms[k][1]!==p.t)return transforms[k][1]
 return null
}
// Rocks block every square. Ducks can be captured but are never pushed or slid.
const wall=p=>p?.t==='X'
const anchored=p=>p&&'DX'.includes(p.t)
// The aura changes movement only. Keep identity, capture value and permanent upgrades intact.
const aura={g:'P',P:'M',N:'U',B:'J',R:'L',Q:'Z'}
export function movement(b,i){
 const p=b.a[i]
 return p?.s===1&&aura[p.t]&&has(b,'presence')&&around[i].some(j=>b.a[j]?.s===1&&royal(b.a[j]))?aura[p.t]:p?.t
}
export function pseudo(b,i,attack=false){
 const a=b.a,p=a[i],out=[]
 if(!p||blocked(b,i))return out
 const t=movement(b,i),s=p.s
 function put(j,extra={}){
  if(j<0||wall(a[j])||(!attack&&(a[j]?.s===s||royal(a[j])&&(t==='T'||kings(b,-s).length<=1))))return
  if(atomic(b)&&royal(p)&&(attack||a[j]))return
  const dest=landing(b,i,j)
  const up=dest>=0&&promotesTo(b,p)&&(s===1?(dest>>3)>=promotion(b):dest<8)
  out.push({i,j,...extra,...(up?{up:true}:{})})
 }
 function leap(dirs){for(const [x,y] of dirs)put(add(i,x,y))}
 function slide(dirs,max=7,reflect=false){
  for(let [x,y] of dirs){
   let k=i,bounced=false
   for(let n=0;n<max;n++){
    let j=add(k,x,y)
    if(j<0&&reflect&&!bounced){
     if(k%8+x<0||k%8+x>7)x=-x
     if((k>>3)+y<0||(k>>3)+y>7)y=-y
     j=add(k,x,y);bounced=true
    }
    if(j<0||j===i)break
    put(j);if(a[j])break
    k=j
   }
  }
 }
 if('PMbc'.includes(t)){
  if(!attack&&s===1&&has(b,'retreat')&&i>=8&&!a[i-8])put(i-8)
  for(const x of [-1,1]){
   const j=add(i,x,s)
   if(attack||a[j])put(j)
   else if(j>=0&&b.ep===j&&Math.abs((b.epVictim??j-8*s)%8-i%8)===1&&'PMbc'.includes(a[b.epVictim??(j-8*s)]?.t))put(j,{take:b.epVictim??(j-8*s)})
  }
  const j=add(i,0,s)
  if(!attack&&j>=0&&!a[j]){
   put(j)
   if(((i>>3)===(s===1?1:6)||(s===1&&has(b,'stride')&&(i>>3)===2))&&!a[j+8*s])put(j+8*s,{double:true})
  }
 }
 if('KMdeS'.includes(t))leap(all)
 if('NLZJIUSd'.includes(t))leap(horse)
 if(t==='E')leap(diag.flatMap(([x,y])=>[[2*x,3*y],[3*x,2*y]]))
 if(t==='U')leap(camel)
 if(t==='O'){slide(all,2);leap(horse)}
 if(t==='F')leap(camel)
 if('RQLWZTYIe'.includes(t))slide(orth)
 if('BQZJIYf'.includes(t))slide(diag,14,t==='B'&&effect(b,'reflect',s))
 if(t==='W')leap(diag)
 if(t==='f')leap(orth)
 if(t==='N'&&s===1&&has(b,'knight'))leap(all)
 if(t==='a'){
  slide(diag)
  if(!attack)for(const [x,y] of orth){const j=add(i,x,y);if(j>=0&&!a[j])put(j)}
 }
 if(t==='A')slide(diag,2)
 if(t==='C'&&!attack)for(const j of around[i])if(!a[j])put(j)
 if(t==='D'&&!attack)for(const j of indices)if(!a[j])put(j)
 if(t==='K'&&!attack&&!p.moved&&i===(s===1?4:60)&&!check(b,s)){
  for(const d of [-1,1]){
   const r=i+(d===1?3:-4),rook=a[r]
   if(rook?.t!=='R'||rook.s!==s||rook.moved||blocked(b,r)||a[i+d]||a[i+2*d]||(d<0&&a[i-3]))continue
   const tmp=a.slice();tmp[i]=null;tmp[i+d]=p
   if(!check({...b,a:tmp},s))put(i+2*d,{castle:r})
  }
 }
 return out.filter((m,k)=>out.findIndex(x=>x.j===m.j)===k)
}
export function landing(b,i,j){
 if(b.a[i]?.t==='T'&&b.a[j])return add(i,Math.sign(i%8-j%8),Math.sign((i>>3)-(j>>3)))
 if(!sliding(b)||b.a[i]?.t==='D')return j
 const x=j%8-i%8,y=(j>>3)-(i>>3)
 if(x&&y&&Math.abs(x)!==Math.abs(y))return j
 const k=add(j,Math.sign(x),Math.sign(y))
 return k<0?-1:!b.a[k]?k:j
}
export function threatened(b,j,s){
 const blast=atomic(b)
 return b.a.some((p,i)=>p?.s===-s&&pseudo(b,i,true).some(m=>{
  if(blast&&around[m.j].some(k=>royal(b.a[k])&&b.a[k].s===-s))return false
  if(m.j===j)return p.t!=='T'||!royal(b.a[j])
  return (blast||b.a[m.j]?.t==='b'||b.a[m.j]?.bomb)&&b.a[m.j]?.s===s&&around[m.j].includes(j)
 }))
}
// E5: a piece of side s that an enemy special piece (not P N B R Q K) can take next turn.
// Shown on the board even with the threat overlay off, since these moves are the ones misread.
export function specialThreat(b,j,s=1){
 if(b.a[j]?.s!==s)return false
 return b.a.some((p,i)=>p?.s===-s&&!'PNBRQK'.includes(p.t)&&pseudo(b,i,true).some(m=>m.j===j||m.take===j))
}
// A quiet move that would push the last king off the board attacks that king.
let pushing=false
function pushes(b,j,s){
 const x=j%8,y=j>>3,ps=-s
 if(pushing||x>0&&x<7&&y>0&&y<7)return false
 pushing=true
 try{return pushThreat(b,j,s,x,y,ps)}finally{pushing=false}
}
function pushThreat(b,j,s,x,y,ps){
 const area=effect(b,'push',ps),long=ps===1&&has(b,'goLong')
 const off=c=>add(j,x-c%8,y-(c>>3))<0
 return b.a.some((p,i)=>p?.s===ps&&(area&&p.t!=='D'||p.t==='S'||long)&&pseudo(b,i).some(m=>{
  const target=b.a[m.take??m.j]
  if(m.castle!=null||'AaT'.includes(p.t)&&target)return false
  const d=landing(b,i,m.j)
  if(d<0)return false
  if(!target&&(area&&p.t!=='D'||p.t==='S')&&around[d].includes(j)&&off(d))return true
  return long&&add(d,Math.sign(m.j%8-i%8),Math.sign((m.j>>3)-(i>>3)))===j&&off(d)
 }))
}
export const check=(b,s)=>{const ids=kings(b,s);return ids.length===1&&(threatened(b,ids[0],s)||pushes(b,ids[0],s))}
export const free=(b,s)=>indices.find(i=>!b.a[i]&&(s===1?i<16:i>=48))
export function extraCoin(b){
 if(!b.modes.includes('sealed')&&b.coins.length<coinLimit(b))b.coins.push(pick(b,Object.keys(coins)))
}
// Board snapshots share immutable piece records. Always replace changed records.
export const fork=b=>({...b,a:b.a.slice(),coins:b.coins.slice(),tiles:{...b.tiles},graves:{...b.graves},
 waiting:[...(b.waiting||[])],lost:[...(b.lost||[])],removed:[...(b.removed||[])],events:[],extra:false})
export function welcome(b,i){
 const p=b.a[i]
 if(p?.s===1&&normal(p)&&!p.m&&has(b,'undeserved'))grant(b,i,pick(b,['gold','ghost','rainbow']))
}
const spawn=(b,p)=>{
 const i=free(b,p.s)
 if(i!=null){b.a[i]={...p,link:null,origin:null,moved:true,exposed:false};welcome(b,i)}
}
function resolveSpawns(b){
 // Resolve after the capturer lands. A converted piece may not give immediate check.
 if(b.rainbowReturns?.length){
  for(const p of b.rainbowReturns)spawn(b,p)
  b.rainbowReturns=[]
 }
 if(b.converts?.length){
  for(const p of b.converts)for(const i of indices){
   if(b.a[i]||(p.s===1?i>=16:i<48))continue
   b.a[i]={...p,moved:true}
   if(!check(b,-p.s)){welcome(b,i);break}
   b.a[i]=null
  }
  b.converts=[]
 }
 if(b.fillSides?.length){
  for(const s of b.fillSides)while(free(b,s)!=null)spawn(b,unit('P',s))
  b.fillSides=[]
 }
 while(b.reinforcements>0){spawn(b,unit(pick(b,'NBAR')));b.reinforcements--}
 while(b.dummies>0){
  const i=pick(b,indices.filter(j=>!b.a[j]))
  if(i!=null){b.a[i]=unit('g');welcome(b,i)}
  b.dummies--
 }
 return b
}
function lose(b,i,killer=-1,cause='take'){
 const p=b.a[i],q=b.a[killer]
 if(!p)return
 b.a[i]=null
 b.events?.push({kind:cause,i,t:p.t,s:p.s})
 if(royal(p)){if(!kings(b,p.s).length)b.fallen=p.s;return}
 if(!normal(p))return
 b[p.s===1?'lastLost':'lastTaken']={t:p.t,s:p.s,m:p.m}
 b.score-=p.s*value(p)
 if(cause==='blast'){
  tally(b,'explosive')
  if(p.s===-1&&has(b,'debris')){
   b.blastKills=(b.blastKills||0)+1
   if(b.blastKills%6===0)b.reinforcements=(b.reinforcements||0)+1
  }
 }
 if(cause==='push')tally(b,'pushed')
 if(q?.s===1&&p.s===-1){
  if(has(b,'mineNow')&&!b.prize)b.prize=p.t
  if(p.twin)b.copies=[...(b.copies||[]),{t:p.t,s:1}]
  if(royal(q)){
   tally(b,'royalTakes')
   if(has(b,'blessed')){
    const j=pick(b,indices.filter(k=>b.a[k]?.s===1&&normal(b.a[k])&&tradeUps(b.a[k].t).length))
    if(j!=null){
     b.a[j]={...b.a[j],t:enhanced(b,pick(b,tradeUps(b.a[j].t)))}
     b.events?.push({kind:'promote',i:j,t:b.a[j].t,s:1})
    }
   }
  }
  b.money+=(has(b,'bet')&&q.bet&&value(q)>=value(p)?2:0)+(has(b,'bounty')?1:0)+(p.bounty||0)
 }
 if(p.s===1){
  if(cause==='take'&&p.t!=='g'&&has(b,'dummy'))b.dummies=(b.dummies||0)+1
  if(has(b,'trap')){
   const k=pick(b,indices.filter(j=>b.a[j]?.s===1&&normal(b.a[j])&&stronger(b.a[j].t).length))
   if(k!=null){b.a[k]={...b.a[k],t:enhanced(b,stronger(b.a[k].t)[0])};b.events?.push({kind:'promote',i:k,t:b.a[k].t,s:1})}
  }
  b.lost??=[];b.lost.push({...p,ice:0,poison:0})
 }
 if(p.t==='I')b.fillSides=[...(b.fillSides||[]),p.s]
 if(normal(q)&&(p.t==='c'||['ice','venom'].includes(p.m))){
  b.a[killer]={...q,[p.m==='venom'?'poison':'ice']:3};if(p.m!=='venom')tally(b,'frozen')
 }
 if(cause==='take'&&p.m&&has(b,'handoff')){
  const j=pick(b,around[i].filter(k=>k!==killer&&b.a[k]?.s===1&&normal(b.a[k])))
  if(j!=null)for(const k of grant(b,j,p.m))b.events?.push({kind:'transfer',i,j:k})
 }
 if(p.m==='ghost'||p.s===1&&has(b,'medic')){
  b.graves??={};b.graves[i]={...p,m:p.m==='ghost'?null:p.m,ice:0,poison:0}
 }
 if(p.m==='rainbow'){
  const pool=[...'PMNBRQAFJWLUEZdef'].filter(t=>pieces[t][1]<value(p)/2)
  if(pool.length)b.rainbowReturns=[...(b.rainbowReturns||[]),unit(pick(b,pool),p.s)]
 }
 if(p.m==='zombie'||p.s===1&&Object.entries(zombies).some(([id,t])=>has(b,id)&&(t===p.t||({b:'P',c:'P',d:'N',e:'R'})[p.t]===t))){
  const type=({b:'P',c:'P',d:'N',e:'R'})[p.t]||p.t
  b.waiting??=[]
  if(p.m==='zombie')b.waiting.push({turn:b.turn+2,p:unit('P',p.s)})
  else if(!b.waiting.some(q=>q.type===type)&&(b.revives?.[type]||0)<revivalRules[type][1]){
   b.revives={...b.revives,[type]:(b.revives?.[type]||0)+1}
   b.waiting.push({type,turn:b.turn+revivalRules[type][0],p:{...p,m:null,ice:0,poison:0}})
  }
 }else if(has(b,'necro'))b.converts=[...(b.converts||[]),unit(p.t,-p.s)]
}
export const vulnerable=(b,p)=>normal(p)&&p.m!=='ghost'&&!(p.s===1&&has(b,'mask'))
const tradeUps=t=>stronger(t,4).filter(k=>pieces[k][1]>=pieces[t][1]+2)
function positivity(b){
 if(!has(b,'positivity'))return
 const i=pick(b,indices.filter(j=>b.a[j]?.s===1&&normal(b.a[j])))
 if(i!=null)grant(b,i,pick(b,['gold','ghost','rainbow']))
}
export function enhanced(b,t){
 if(!has(b,'plusTwo')||royal(unit(t)))return t
 const pool=stronger(t,2).filter(k=>pieces[k][1]===pieces[t][1]+2)
 return pool.length?pick(b,pool):t
}
export function grant(b,i,m){
 const p=b.a[i]
 if(!normal(p))return []
 const ids=has(b,'love')?sample(b,indices.filter(j=>j!==i&&b.a[j]?.s===p.s&&normal(b.a[j])&&!b.a[j].m),2):[i]
 for(const j of ids){
  b.a[j]={...b.a[j],m}
  if(p.s===1&&b.tracking)tally(b,'modified')
 }
 return ids
}
export function expose(b,s){
 for(const i of indices){
  const p=b.a[i]
  if(p?.s!==s)continue
  const danger=vulnerable(b,p)&&(b.tiles[i]==='toxic'||b.tiles[i]==='venom'&&s===-1)
  if(!!p.exposed!==danger)b.a[i]={...p,exposed:danger}
 }
}
export function poison(b,i,kind='venom'){
 for(const j of has(b,'dark')?[i,...around[i]]:[i]){
  if(b.tiles[j]!==kind)tally(b,'poisoned')
  b.tiles[j]=kind
 }
}
function push(b,center,only){
 for(const j of around[center]){
  if(only!=null&&j!==only)continue
  const p=b.a[j];if(!p||anchored(p))continue
  const k=add(j,j%8-center%8,(j>>3)-(center>>3))
  if(k<0){lose(b,j,-1,'push');continue}
  if(!b.a[k]){b.a[k]={...p,moved:true};b.a[j]=null;b.events?.push({kind:'slide',i:j,j:k});land(b,k)}
 }
}
function explode(b,j,self,protectKings=false){
 b.events?.push({kind:'burst',i:j})
 for(const k of self?[j,...around[j]]:around[j])if(!protectKings||!royal(b.a[k]))lose(b,k,-1,'blast')
}
function land(b,j){
 if(b.a[j]?.exposed)b.a[j]={...b.a[j],exposed:false}
 const p=b.a[j],tile=b.tiles[j]
 if(!p)return
 if(royal(p)&&b.graves?.[j]?.s===p.s){spawn(b,b.graves[j]);delete b.graves[j]}
 if(has(b,'rightPlace')&&p.s===1&&normal(p)&&[27,28,35,36].includes(j))b.a[j]={...p,t:enhanced(b,stronger(p.t)[0]||p.t)}
 if(!tile)return
 if(tile==='toxic'||tile==='venom')return
 if(p.s!==1)return
 delete b.tiles[j]
 b.events?.push({kind:'tile',i:j,tile})
 if(tile==='positive')grant(b,j,pick(b,['gold','ghost','rainbow']))
 if(tile==='fairy'){
  const ups=normal(p)?stronger(p.t,4).filter(k=>pieces[k][1]>=pieces[p.t][1]+3):[]
  const t=p.t==='K'?'Y':ups.length?pick(b,ups):normal(p)?stronger(p.t).at(-1):null
  if(t&&t!==p.t){b.a[j]={...p,t:enhanced(b,t)};positivity(b);b.events.push({kind:'promote',i:j,t:b.a[j].t,s:1})}
 }
 if(tile==='gift')extraCoin(b)
 if(tile==='treasure')b.money+=3
 if(tile==='extra')b.extra=true
 if(tile==='copy'&&normal(p)&&!p.link)b.copies=[...(b.copies||[]),{t:p.t,s:1,m:p.m}]
 if(tile==='revive'&&b.lost.length&&free(b,1)!=null)spawn(b,b.lost.splice(rand(b,b.lost.length),1)[0])
 if(tile==='upgrade'&&normal(p))b.a[j]={...p,t:enhanced(b,stronger(p.t)[0]||p.t)}
 if(tile==='freeze'&&normal(p)){b.a[j]={...p,ice:3};tally(b,'frozen')}
 if(tile==='blast')explode(b,j,true)
 if(tile==='button'){
  const k=pick(b,indices.filter(i=>b.a[i]?.s===-1&&!royal(b.a[i])&&b.a[i].t!=='X'))
  if(k!=null)lose(b,k,-1,'button')
 }
 if(has(b,'refill')){
  const k=pick(b,indices.filter(i=>i>=16&&i<48&&!b.a[i]&&!b.tiles[i]))
  if(k!=null)b.tiles[k]=tile
 }
}
export function move(b,m,choice){
 const n=fork(b),{i,j}=m,p=n.a[i],victim=m.take??j,captured=n.a[victim],ranged='AaT'.includes(p.t)&&captured
 choice??=promotesTo(b,p)||'Q'
 n.ep=m.double?(i+j)/2:-1;n.epVictim=m.double?j:null
 n.note=pos(i)+(captured?' × ':' → ')+pos(j)+(m.up?' = '+pieces[choice][0]:'')
 if(m.take!=null)tally(n,captured?.s===p.s?'ownEp':'ep')
 if(captured)lose(n,victim,i)
 const moved={...n.a[i],moved:true,t:m.up?choice:p.t}
 if(royal(p)&&p.s===1&&has(b,'kingWind'))poison(n,i,'toxic')
 if(captured?.s===-1&&p.s===1&&normal(p)&&captured.t===p.t&&has(b,'butterfly')){
  const pool=tradeUps(p.t)
  if(pool.length)moved.t=pick(n,pool)
 }
 if(captured&&p.s===1&&normal(p)&&has(b,'gunGame'))moved.t=stronger(moved.t)[0]||moved.t
 if(moved.t!==p.t&&p.s===1)moved.t=enhanced(n,moved.t)
 if(moved.t!==p.t)n.events.push({kind:'promote',i:ranged?i:j,t:moved.t,s:p.s})
 if(moved.t!==p.t&&p.s===1&&has(b,'thrift')){
  const k=pick(n,indices.filter(k=>k!==i&&n.a[k]?.s===1&&normal(n.a[k])&&value(n.a[k])<=value(p)))
  if(k!=null)n.a[k]={...n.a[k],t:stronger(n.a[k].t)[0]||n.a[k].t}
 }
 if(p.t==='O'&&normal(captured))moved.t=captured.t
 if(!ranged){n.a[i]=null;n.a[j]=moved}
 else n.a[i]=moved
 if(p.s===1&&(m.up||moved.t!==p.t&&p.t!=='O'))positivity(n)
 if(captured&&p.s===1&&b.boss==='backlash')grant(n,ranged?i:j,'unstable')
 if(captured&&p.s===-1&&has(b,'martyr'))grant(n,ranged?i:j,'unstable')
 if(captured?.s===-1&&p.s===1&&normal(p)&&p.m!=='ghost'){
  for(const id of b.badges)if(id==='spectral'&&rand(n,8)===0){
   for(const k of grant(n,ranged?i:j,'ghost')){
    const q=n.a[k]
    if(q.origin!=null)n.ghosted=[...(n.ghosted||[]),q.origin]
    n.events.push({kind:'ghost',i:k,t:q.t,s:q.s})
   }
   break
  }
 }
 if(m.castle!=null){n.a[(i+j)/2]={...n.a[m.castle],moved:true};n.a[m.castle]=null}
 if(captured&&p.s===1&&has(b,'blade'))poison(n,j)
 if(captured&&p.s===-1&&b.boss==='poisonBlade')n.tiles[j]='toxic'
 if(captured&&p.t==='T'&&!atomic(b)){
  const k=landing(b,i,j)
  if(k<0)lose(n,i,-1,'push')
  else if(!wall(n.a[k])){
   if(n.a[k])lose(n,k)
   n.a[k]=n.a[i];n.a[i]=null;n.events.push({kind:'slide',i,j:k});land(n,k)
  }
 }
 if(captured&&(atomic(b)||p.t==='T'||captured.t==='b'||captured.bomb)){
  if(atomic(b)&&ranged)lose(n,i,-1,'blast')
  explode(n,j,atomic(b)||captured.t==='b'||captured.bomb,p.t==='T'&&!atomic(b))
 }
 // Roll only for a modifier held before the capture. Track cannon recoil too.
 const at=ranged?(p.t==='T'&&!atomic(b)&&!n.a[i]?landing(b,i,j):i):j
 if(captured&&p.m==='unstable'&&n.a[at]?.s===p.s&&rand(n,3)===0){
  lose(n,at,-1,'unstable')
 }
 let dest=j
 if(!ranged&&n.a[j]){
  if(m.castle==null){
   dest=landing(b,i,j)
   if(dest<0){lose(n,j,-1,'push');n.last=[i,j];return resolveSpawns(n)}
   if(dest!==j&&!n.a[dest]){n.a[dest]=n.a[j];n.a[j]=null}else dest=j
  }
  if(m.double){n.epVictim=dest;if(dest!==j)n.ep=-1}
  land(n,dest)
  if(!captured&&p.t!=='D'&&(effect(b,'push',p.s)||p.t==='S'))push(n,dest)
  if(p.s===1&&has(b,'goLong'))push(n,dest,add(dest,Math.sign(j%8-i%8),Math.sign((j>>3)-(i>>3))))
 }
 n.last=[i,dest]
 return resolveSpawns(n)
}
export function legal(b,s,i){
 const from=i==null?indices:[i],out=[]
 for(const k of from)if(b.a[k]?.s===s)for(const m of pseudo(b,k)){
  const n=move(b,m);if(n.fallen!==s&&!check(n,s))out.push(m)
 }
 return out
}
export function tick(b,s){
 for(const i of indices){
  const p=b.a[i];if(p?.s!==s)continue
  if(p.exposed&&vulnerable(b,p)){lose(b,i,-1,'poison');continue}
  if(p.ice||p.poison||p.timer){
   b.a[i]={...p,ice:Math.max(0,(p.ice||0)-1),poison:Math.max(0,(p.poison||0)-1)}
   if(p.timer)b.a[i]=p.timer===1?p.back:{...p,timer:p.timer-1}
   if(p.poison===1&&vulnerable(b,p))lose(b,i,-1,'poison')
  }
 }
}
export function targets(b,k,first){
 if(b.boss==='lock'||b.modes.includes('sealed'))return []
 const own=i=>normal(b.a[i])&&b.a[i].s===1
 if(k==='time')return b.modes.includes('iron')||has(b,'noMistakes')||b.boss==='mistakes'||has(b,'forge')?[]:[-1]
 return indices.filter(i=>{
  const p=b.a[i]
  if(k==='promote')return own(i)&&!!promotesTo(b,p)
  if(k==='poison')return p?.s===-1&&vulnerable(b,p)
  if(k==='money')return !!p&&p.t!=='X'
  if(k==='queen')return normal(p)
  if(k==='demote')return normal(p)&&(p.s===1?i<56:i>=8)
  if(k==='pawn')return !p&&i<16
  if(k==='rock')return !p
  if(k==='jump'&&first!=null)return !p
  if(k==='swap'&&first!=null)return own(i)&&i!==first
  if(['knight','rook','bishop','revive'].includes(k))return !p&&i<16&&(k!=='revive'||b.lost?.length)
  if(['freeze','demote','remove','poison','mark'].includes(k))return normal(p)&&p.s===-1
  return own(i)&&(k!=='copy'||free(b,1)!=null)
 })
}
export function useCoin(b,index,i,j){
 const k=b.coins[index],two=['jump','swap'].includes(k)
 if(!k||!targets(b,k).includes(i)||(two&&!targets(b,k,i).includes(j)))return null
 const n=fork(b),a=n.a,p=a[i]
 n.coins.splice(index,1);n.note=coins[k][0];n.ep=-1
 tally(n,'spent')
 if(has(n,'mint')&&rand(n,8)===0)extraCoin(n)
 if(k==='promote'){a[i]={...p,t:enhanced(n,promotesTo(b,p))};positivity(n);n.events.push({kind:'promote',i,t:a[i].t,s:1})}
 if(k==='money')n.money+=Math.floor(value(p)/2)

 if(k==='penny'){n.money+=Math.floor(value(p)/2);a[i]=null}
 if(k==='mark')a[i]={...p,bounty:Math.max(1,Math.floor(value(p)/2))}
 if(k==='revive')a[i]={...n.lost.pop(),exposed:false}
 if(k==='upgrade')a[i]={...p,t:enhanced(n,stronger(p.t)[0]||p.t)}
 if(['knight','rook','bishop'].includes(k))a[i]=unit(({knight:'N',rook:'R',bishop:'B'})[k])
 if(k==='time'&&!b.modes.includes('iron')&&!has(b,'noMistakes')&&b.boss!=='mistakes')n.undos++
 if(k==='pawn')a[i]=unit('P')
 if(k==='rock')a[i]=unit('X',0)
 if(k==='freeze'){a[i]={...p,ice:2};tally(n,'frozen')}
 if(k==='poison')a[i]={...p,poison:2}
 if(k==='queen'||k==='demote')a[i]={...p,t:k==='queen'?'Q':'P',moved:true}
 if(k==='remove')lose(n,i)
 if(k==='copy'){const j=free(n,1);a[j]={...p,link:null,origin:null,exposed:false};welcome(n,j)}
 if(['pawn','knight','rook','bishop','revive'].includes(k))welcome(n,i)
 if(two){a[i]=a[j];a[j]={...p,moved:true};land(n,j);land(n,i)}
 resolveSpawns(n);n.extra=false
 return check(n,1)?null:n
}
export const cleared=b=>!b.a.some(p=>p?.s===-1&&(normal(p)||p.t==='G'))
export function rescueCoin(b,index){
 const k=b.coins[index]
 return targets(b,k).some(i=>{
  const ok=j=>{const n=useCoin(b,index,i,j);return !!n&&(k!=='time'||legal(n,1).length>0)}
  return ['jump','swap'].includes(k)?targets(b,k,i).some(ok):ok()
 })
}
export const canRescue=b=>b.coins.some((_,i)=>rescueCoin(b,i))
export const checkGoal=b=>has(b,'check')?4:6
export function finishTurn(b,s){
 tick(b,s)
 resolveSpawns(b)
 if(b.fallen)return b.fallen===1?'패배':'왕 격파'
 if(!armyAlive(b,1))return '패배'
 if(!armyAlive(b,-1))return '전멸 승리'
 const checking=check(b,-s)
 if(s===1)b.streak=checking?b.streak+1:0
 if(s===-1){
  b.hold=b.score>=b.goal?b.hold+1:0;b.turn++
  b.waiting=(b.waiting||[]).filter(entry=>{
   if(entry.turn>b.turn||free(b,entry.p.s)==null)return true
   spawn(b,entry.p);return false
  })
 }
 b.side=-s
 expose(b,b.side)
 if(!b.modes.includes('mate')){
  if(cleared(b))return '전멸 승리'
  if(b.streak>=checkGoal(b))return '연속 체크 승리'
  if(b.hold>=2)return '점수 승리'
 }
 if(!legal(b,-s).length&&!(s===-1&&canRescue(b))){
  if(!checking){
   if(s===-1)return '패배'
   if(!b.modes.includes('mate'))return '스테일메이트 승리'
   b.draw='stalemate';return '무승부'
  }
  return s===1?'체크메이트':'패배'
 }
 // Only checkmate wins under 'mate', so a deadlocked match would never end: replay the round instead.
 if(b.modes.includes('mate')){
  const key=b.side+b.a.map(p=>p?p.t+p.s+(p.m||''):'.').join()
  b.seen={...b.seen,[key]:(b.seen?.[key]||0)+1}
  const count=b.a.filter(Boolean).length
  b.quiet=count===b.count?(b.quiet||0)+1:0;b.count=count
  if(b.seen[key]>=3){b.draw='repeat';return '무승부'}
  if(b.quiet>=100){b.draw='quiet';return '무승부'}
 }
 if(s===-1&&b.modes.includes('rush')&&b.turn>40)return '시간 초과'
 // Resolve normal victories first. End otherwise unbounded standard games.
 if(s===-1&&!b.modes.includes('mate')&&b.turn>150){b.draw='long';return '무승부'}
 return ''
}
// Search from Black's perspective. Keep a bounded shortlist on crowded boards.
function evaluate(b){
 let v=-b.score*.16
 for(const i of indices){
  const p=b.a[i];if(!p||!p.s)continue
  const center=7-Math.abs(i%8-3.5)-Math.abs((i>>3)-3.5)
  v-=p.s*((value(p)*(p.poison?.2:p.ice?.75:1))+(p.t==='K'?0:center*.055)+(p.t==='P'?(p.s===1?i>>3:7-(i>>3))*.11:0))
 }
 return v
}
export function ai(b,level=1){
 const list=legal(b,-1).map(m=>{
  const n=move(b,m);tick(n,-1)
  const threat=check(n,1)
  return {m,n,threat,v:evaluate(n)+(threat?.38:0)}
 }).sort((a,b)=>b.v-a.v)
 if(!list.length)return null
 let best=-Infinity,answer=list[0].m
 for(const {m,n,threat,v} of list.slice(0,level===2?40:18)){
  const replies=legal(n,1)
  if(n.fallen===1||!replies.length&&!canRescue(n))return m
  let worst=v
  if(!replies.length)worst=-0.5
  else if(level){
   worst=Infinity
   for(const reply of replies){
    const r=move(n,reply);let score=evaluate(r)
    if(check(r,-1))score-=!legal(r,-1).length?1000:.4
    if(level===2&&score<worst&&r.a[reply.j]?.s===1){
     const counter=r.a.some((p,i)=>p?.s===-1&&pseudo(r,i).some(x=>x.j===reply.j&&!check(move(r,x),-1)))
     if(counter)score+=value(r.a[reply.j])*.65
    }
    worst=Math.min(worst,score)
    if(.8*worst+.2*v<best-.1)break
   }
  }
  const score=.8*worst+.2*v+(level?0:rand(b,250)/100)
  if(score>best){best=score;answer=m}
 }
 return answer
}
