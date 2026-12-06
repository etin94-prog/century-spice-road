// Hooks use the run's seeded RNG. Persistent, deadline and round counters are separate.
function pitEffects(C,D,{rand,draw,has,interest,debt,matches,finish,note}){
 const {items,traits,recipes}=C,base=[2n,2n,3n,3n,5n,5n,7n]
 const instant='cookie album voucher case car house smoke bar tape purgatory trash bin dump drive booster apocalypse'.split(' ')
 const ingredients=new Set(Object.values(recipes).flat())
 const legacy=Object.keys(D.charms).filter(k=>!items[k]&&!['halo','relic'].includes(k))
 const init=s=>s.fx??=( {q:{},traits:{},offer:{},wear:{},sale:{},ban:[],avoid:[],used:[],revive:[],free:0,extraDebt:0,lost:0n,saved:0n,
  sm:1n,pm:1n,chain:{},daily:{},round:{},mods:[],miss:0,force:0,jack:0,next:0,phone:0,skips:0,filter:'원작',activated:0} )
 const count=(s,t)=>s.bag.filter(k=>init(s).traits[k]===t).length
 const slots=s=>s.slots+2*has(s,'deed')+3*has(s,'hotel')-has(s,'double')-has(s,'mega')
 const cap=k=>items[k]?.[4]||0
 const charge=(s,k)=>init(s).q[k]??cap(k)
 const chance=(s,n)=>n>0&&(init(s).certain||rand(s)*100<n*(has(s,'shoe')?2:1))
 const pick=(s,a)=>a[Math.floor(rand(s)*a.length)]
 const add=(o,k,n=1)=>o[k]=(o[k]||0)+n
 const grow=(s,i)=>{s.values=s.values.map((v,j)=>i==null||j===i?v+base[j]:v)}
 const up=(s,k)=>{const x=init(s);x[k]=has(s,'grade')?x[k]*2n:x[k]+1n}
 const price=(s,k)=>Math.max(0,(D.charms[k][1]+(traits[init(s).offer[k]]?.[2]||0)-Number(has(s,'member')))*(has(s,'fraud')?2:1))
 const sale=(s,k)=>(Math.floor(D.charms[k][1]/2)+(init(s).sale[k]||0))*(k==='sardine'?2:1)
 const available=(s,k)=>!has(s,k)&&!s.shelves.includes(k)&&!init(s).ban.includes(k)&&(!has(s,'rest')||ingredients.has(k))
 const pool=s=>Object.keys(items).filter(k=>available(s,k)&&['일반','고급','희귀','전설'].includes(items[k][5]))
 const weight=k=>({일반:8,고급:6,희귀:4,전설:2}[items[k]?.[5]]||3)
 function stock(s,kind=init(s).filter){
  const x=init(s),all=pool(s),old=legacy.filter(k=>available(s,k)),select=kind==='그림'?all.filter(k=>k.startsWith('photo')):kind==='행운'?all.filter(k=>items[k][2].includes('행운')):kind==='기존'?old:all
  const fixed=x.revive.filter(k=>available(s,k)).slice(0,4);x.revive=[]
  if(kind==='혼합')fixed.push(...draw(s,old.filter(k=>!fixed.includes(k)),Math.min(2,4-fixed.length)))
  s.shop=[...fixed,...draw(s,select.filter(k=>!fixed.includes(k)),4-fixed.length,weight)]
  x.offer={};for(const k of s.shop)if(rand(s)<.16)x.offer[k]=pick(s,Object.keys(traits))
  if(has(s,'meter'))recharge(s,1,true)
 }
 function recharge(s,n,one=false){
  const a=s.bag.filter(k=>cap(k)&&charge(s,k)<cap(k))
  for(const k of one&&a.length?[pick(s,a)]:a)init(s).q[k]=Math.min(cap(k),charge(s,k)+n)
 }
 function remove(s,k,why){
  if(!has(s,k))return
  const x=init(s);s.bag.splice(s.bag.indexOf(k),1)
  if(why==='store')return
  if(why==='break'&&has(s,'glutton'))s.cash+=x.lost
  if(why==='sell'){
   if(has(s,'beetle'))grow(s)
   if(has(s,'vorago'))x.ban.push(k)
   if(has(s,'revive'))x.revive.push(k)
  }
  if(k==='vorago'||k==='abyss'||k==='hole'){
   const a=k==='hole'?x.lastRecipe||[]:k==='vorago'?x.ban:[]
   for(const id of a)if(id!=='corpse'&&s.shelves.length<s.meta.drawers&&!s.shelves.includes(id))s.shelves.push(id)
   if(k!=='hole')x.ban=[]
  }
  if(k==='barathrum')x.avoid=[]
  for(const o of [x.q,x.wear,x.sale,x.traits])delete o[k]
 }
 function give(s,k){
  const x=init(s)
  if(!s.meta.seen.includes(k))s.meta.seen.push(k)
  if(!instant.includes(k)){if(!has(s,k))s.bag.push(k);return}
  if(has(s,'abyss'))x.ban.push(k)
  switch(k){
   case 'cookie':stock(s,'행운');break
   case 'album':stock(s,'그림');break
   case 'voucher':s.tickets+=4;break
   case 'case':s.cash+=debt(s)*3n/10n;break
   case 'car':recharge(s,99);break
   case 'house':s.slots++;break
   case 'smoke':case 'trash':grow(s);break
   case 'bar':x.free+=3;break
   case 'tape':s.left++;break
   case 'purgatory':x.daily.rate=(x.daily.rate||0)+10;x.extraDebt+=100*(1+Math.floor(rand(s)*5));break
   case 'bin':up(s,'sm');break
   case 'dump':up(s,'pm');break
   case 'drive':x.free=chance(s,10)?0:x.free*2;break
   case 'booster':give(s,pick(s,Object.keys(recipes).filter(id=>!instant.includes(id)&&!has(s,id)))||'trash');break
   case 'apocalypse':s.meta.carry=s.bag.slice();finish(s,'apocalypse');break
  }
 }
 function canBuy(s,k){return !s.spins&&s.shop.includes(k)&&!has(s,k)&&(instant.includes(k)||s.bag.length<slots(s))&&s.tickets>=price(s,k)}
 function buy(s,k){
  if(!canBuy(s,k))return false
  const x=init(s),n=price(s,k),i=s.shop.indexOf(k)
  s.tickets-=n;s.shop.splice(i,1)
  if(has(s,'aceC')){add(x,'spent',n);while(x.spent>=3){grow(s,2);grow(s,3);x.spent-=3}}
  add(x,'bought');if(x.offer[k])x.traits[k]=x.offer[k]
  give(s,k)
  if(k==='smoke'&&!has(s,'abyss'))s.shop.splice(i,0,k)
  else if(has(s,'vip')&&chance(s,40)&&s.shop.length<4){
   const next=pick(s,pool(s).filter(t=>!s.shop.includes(t)));if(next)s.shop.splice(i,0,next)
  }
  note(s,D.charms[k][0]+(instant.includes(k)?' 사용':' 장착'));return true
 }
 function fuse(s,ids){
  if(s.spins||ids.length<2||ids.length>4||new Set(ids).size!==ids.length||ids.some(k=>k==='corpse'?!s.parts:!has(s,k)))return false
  const key=Object.keys(recipes).find(k=>recipes[k].length===ids.length&&ids.every(j=>recipes[k].includes(j)))||['trash','bin','dump'][ids.length-2]
  if(has(s,key))return false
  const x=init(s);x.lastRecipe=ids.slice()
  for(const k of ids){if(k==='corpse'){s.parts--;s.keyDay=0}else remove(s,k,'fusion')}
  if(!['trash','bin','dump'].includes(key))x.ban.push(...ids)
  give(s,key);note(s,'수술 결과 · '+items[key][0]);return true
 }
 function use(s,k){
  if(!s.spins||!has(s,k)||!cap(k)||charge(s,k)<cap(k)||k==='possess'&&s.day<3)return false
  const x=init(s),r=x.round,d=x.daily
  if(!has(s,'sacred')||!chance(s,50))x.q[k]=0
  if(has(s,'alien'))x.extraDebt+=5
  const times=(has(s,'double')?2:1)*(has(s,'trumpet')?(chance(s,30)?3:2):1)
  for(let i=0;i<times;i++){
   if(k.startsWith('photo'))add(d,k,16)
   else switch(k){
    case 'rock':x.next+=4;break
    case 'ancient':s.spins++;x.next+=7;break
    case 'ring':up(s,'sm');break
    case 'possess':x.force++;break
    case 'goldShoe':x.certain=true;break
    case 'odd':s.left++;if(add(d,'odd')>=5)remove(s,k,'break');break
    case 'cross':if(rand(s)<.5)up(s,'pm');else s.risk+=3;break
    case 'angel':r.pair=pick(s,[1,5,4]);break
    case 'sacrifice':add(r,'sac',s.spins-1);s.spins=1;break
    default:add(r,k)
   }
  }
  add(x,'activated');return true
 }
 function modify(s,v){
  const x=init(s),h=k=>has(s,k),d=x.daily,r=x.round
  v.weights=v.weights.map((w,i)=>w+(h('photo'+i)?d['photo'+i]||0:0)+(h('potion')&&i===s.day%7?32:0))
  const top=Math.max(...v.weights),max=v.values.reduce((a,b)=>a>b?a:b)
  if(h('scratch'))v.weights=v.weights.map(w=>w+(w===top?8:0))
  if(h('pills')&&v.values.some(n=>n<max))v.weights=v.weights.map((w,i)=>v.values[i]===max?0:w)
  v.luck+=x.next+(r.luck||0)+(s.spins===1&&h('rotated')?7:0)+(s.left===1&&h('ten')?4:0)
  return v
 }
 function pre(s){
  const x=init(s),h=k=>has(s,k),r=x.round,d=x.daily
  r.turn=(r.turn||0)+1;r.extra=0
  const disk=h('platinum')&&s.total%2===0?pick(s,['A','B','C']):''
  r.disk=['A','B','C'].filter(c=>disk===c||h('disc'+c)&&s.total%7===0)
  if(r.disk.includes('B'))x.next+=7
  if(h('train')&&x.miss>=2)x.next+=5+2*(add(x,'train')-1)
  if(h('toy')&&x.miss===3){x.next+=8;s.spins+=2}
  if(h('fake')&&chance(s,10)){s.spins++;x.next+=4}
  for(const [k,p,n,life] of [['chili',20,5,12],['pepper',15,7,9],['rotten',10,d.threes||0],['goldPep',15,x.skips*3],['greenPep',10,s.rolls*2]]){
   if(h(k)&&chance(s,p)){x.next+=n;if(life&&add(x.wear,k)>=life)remove(s,k,'break')}
  }
  if(h('blackPep')&&chance(s,7))add(r,'luck',3)
  if(h('alien'))recharge(s,99)
  if(h('capacitor'))for(const k of s.bag)if(cap(k)&&charge(s,k)===cap(k))recharge(s,1,true)
 }
 function shape(s,g,pickSymbol){
  const x=init(s),h=k=>has(s,k),r=x.round
  const fill=cells=>{const id=pickSymbol();for(const i of cells)g[i]=id}
  if(x.line){fill([5,6,7,8,9]);x.line=false}
  if(x.nose>=3){fill(pick(s,[D.patterns.at(-3),D.patterns.at(-4)]).cells);x.nose=0}
  if(x.eye>=3){fill(D.patterns.at(-2).cells);x.eye=0}
  if(r.disk.includes('C')){fill([10,6,2,8,14]);fill([0,6,12,8,4])}
  if(h('d4')&&chance(s,30)){
   const keep=new Set(matches(g).flatMap(p=>p.cells));g.forEach((_,i)=>{if(!keep.has(i))g[i]=pickSymbol()})
  }
  if(x.jack||h('trick')){g.fill(pickSymbol());if(h('trick'))remove(s,'trick','break');else x.jack--}
  const hit=matches(g)
  if(hit.length===1){
   const a=hit[0].cells
   if(h('pain')){const v=s.values.reduce((a,b)=>a>b?a:b);for(const i of a)g[i]=s.values.indexOf(v)}
   if(h('aura'))for(const i of a)for(let j=0;j<15;j++)if(Math.abs(i%5-j%5)<=1&&Math.abs(Math.floor(i/5)-Math.floor(j/5))<=1)g[j]=g[i]
  }
  x.next=0
 }
 function special(s,g,pickSymbol){
  const x=init(s),h=k=>has(s,k),r=x.round
  if(!s.white&&(h('bible')||h('beads')&&chance(s,35))){
   if(h('bible')&&chance(s,50))remove(s,'bible','break')
   g.forEach((v,i)=>{if(v>=7)g[i]=pickSymbol()});return
  }
  if(!s.white&&h('rosary'))return
  if(s.white)x.saved+=s.pot;else x.lost+=s.pot+(s.day>=7?s.cash:0n)
  if(h('ritual'))x.free+=3
  if(h('horn'))x.next+=10
  if(h('shadow'))s.spins+=Math.max(0,3-(r.special||0))
  if(h('baph'))add(x,'baph')
  if(h('wrath')&&add(x.daily,'wrath')%3===0)s.left++
  if(s.white&&h('wheel'))x.jack++
  if(s.white&&h('spirit'))for(const k of s.bag)x.traits[k]=pick(s,Object.keys(traits))
  add(r,'special')
 }
 function modifiers(s,g){
  const x=init(s),h=k=>has(s,k),w=x.wear,all=Object.keys(C.mods),betray=h('betray')&&chance(s,40)
  const seven=h('sins')&&g.filter(i=>i===6).length>=7
  x.mods=g.map(i=>{
   if(i>=7)return ''
   if(seven&&i===6)return 'gold'
   if(betray)return 'revenge'
   const fruit=i<2,green=i===2||i===3,rich=i>=4
   const options=[
    ['gold',20*h('gold'+i)+h('king')*Math.min(25,3+2*(x.skipped||0))+15*(rich&&h('holyBody'))],
    ['token',[25,25,15,15,10,10,10][i]*h('tile'+i)+h('dealer')*Math.min(25,5+(x.fives||0))+15*(fruit&&h('holyBody'))],
    ['ticket',20*h('piece'+i)+h('capital')*Math.min(25,3+(x.bought||0))+15*(green&&h('holyBody'))],
    ['repeat',15*(fruit&&(h('click')||h('holyBlood')))+h('trainer')*(25-5*(w.trainer||0))],
    ['chain',12*(rich&&(h('ball')||h('holyBlood')))+h('seer')*(25-5*(w.seer||0))],
    ['battery',6*(green&&(h('aa')||h('holyBlood')))+h('electric')*(5-(w.electric||0))],
    ['revenge',5*(+h('lover1')+h('violence'))+20*(h('sloth')&&fruit)+h('heresy')*2*s.risk+50*(h('desire')&&s.left===1)],
    ['invest',20*h('greed')+10*h('spaceCat')],['rise',h('seal')*Math.min(50,10+(x.fives||0))],
    ['copy',h('amalgam')*(30-(w.amalgam||0))]]
   if(h('emperor')&&chance(s,10*(1+s.bag.filter(k=>items[k]?.[5]==='수술').length)))return pick(s,all)
   return options.find(([,n])=>n>0&&rand(s)*100<n)?.[0]||''
  })
  const orig=x.mods.slice()
  x.mods=x.mods.map((m,i)=>m!=='copy'?m:orig.map((v,j)=>({v,d:Math.abs(j%5-i%5)+Math.abs(Math.floor(j/5)-Math.floor(i/5))})).filter(o=>o.v&&o.v!=='copy').sort((a,b)=>a.d-b.d)[0]?.v||'')
 }

 function patterns(s,g){
  const list=matches(g),step=init(s).round.pair
  if(step)for(const delta of step===4?[4,6]:[step])for(let i=0;i+delta<15;i++){
   const j=i+delta
   if(g[i]<7&&g[i]===g[j]&&Math.abs(i%5-j%5)<=1&&!list.some(p=>p.cells.includes(i)&&p.cells.includes(j)))list.push({name:'두 칸',m:1,cells:[i,j]})
  }
  return list
 }
 function payout(s,p,id,value,index,n){
  const x=init(s),r=x.round,d=x.daily,h=k=>has(s,k),sp=r.special||0
  let sm=x.sm+BigInt(2*count(s,'avid')+h('pet')*Math.floor(s.tickets/5)+h('cart')*2*x.free+h('lotus')*s.bag.reduce((a,k)=>a+sale(s,k),0)+h('pentagram')*(1+(x.fives||0))+h('tarot')*(r.tarot||0)+h('voice')*x.phone+h('sand')*Math.floor(s.day/2)+h('calendar')*(x.skipped||0)+(d.rise||0))
  let pm=x.pm+BigInt(count(s,'amb')+h('wallet')*Math.floor(s.tickets/15)+2*h('dead')+h('belt')*s.refused+h('collector')*s.bag.filter(k=>x.traits[k]).length+h('sand')*Math.floor((s.day-1)/2)+(r.stain||0)+(r.sac||0))
  let copies=1+(index===n-1?count(s,'repeat'):0)+Number(h('hamsa')&&r.turn===1)+Number(!!r.disk?.includes('A'))+Number(h('ten')&&s.left===3)+(r.repeat||0)+(s.white&&h('eternal')?sp:0)
  if(id<2)copies+=Number(h('basket'))+(h('tomato')?sp:0)
  if(n===1&&(id===4||id===5)&&h('necklace'))copies+=2
  copies+=([1,3,5].includes(id)?r.small:r.large)||0
  let bonus=0n
  for(const i of p.cells){
   switch(x.mods[i]){
    case 'gold':grow(s,id);break
    case 'chain':add(x.chain,p.name);break
    case 'repeat':copies++;break
    case 'token':bonus+=interest(s)/2n;break
    case 'ticket':s.tickets++;break
    case 'battery':recharge(s,1,true);break
    case 'revenge':bonus+=x.lost/(h('violence')?10n:20n);break
    case 'rise':add(d,'rise');break
    case 'invest':add(r,'rate');break
   }
  }
  if(h('eye')&&p.name==='눈')bonus+=x.saved
  const exp=(r.double||0)+(d.double||0)+sp*(Number(h('gabi'))+Number(s.white&&h('rib')))+(['천상','지상'].includes(p.name)?x.baph||0:0)
  const scale=(1n<<BigInt(exp))*(h('crystal')&&id>=4?3n**BigInt(sp):1n)*(h('evil')?4n:1n)*BigInt(1+(x.chain[p.name]||0))*BigInt(r.jimbo||1)
  return (value*sm*pm*scale*BigInt(copies)+bonus)/(p.cells.length===2?2n:1n)
 }
 function beforeScore(s,g){
  const x=init(s),r=x.round
  modifiers(s,g);r.repeat=Number(has(s,'calc')&&chance(s,35));r.jimbo=has(s,'jimbo')?pick(s,[1,2,3,5]):1
 }
 function afterScore(s,g){
  const x=init(s),r=x.round,d=x.daily,h=k=>has(s,k),n=s.hits.length,ids=new Set(s.hits.map(p=>p.id))
  const wide=s.hits.some(p=>p.cells.length>=4),long=s.hits.some(p=>p.cells.length>=5)
  let extra=0n
  if(n>=3){
   add(d,'threes');if(h('cat'))extra+=interest(s)
   if(h('aceH')){grow(s,0);grow(s,1)}
   if(h('spaceCat'))add(r,'rate')
  }
  if(n>=7&&h('fat'))extra+=2n*interest(s)
  if(n>=15){if(h('muscle'))extra+=4n*interest(s);if(h('bigShroom'))add(d,'double')}
  if(n>=5){add(x,'fives');if(h('soup'))add(r,'double')}
  if(wide&&h('stain'))add(r,'stain')
  if(wide&&h('aceD')){grow(s,4);grow(s,5)}
  if(long&&h('abstract'))add(r,'double')
  if(n>1&&h('mushroom'))add(r,'mushroom',n-1)
  if(h('chime')&&ids.has(2)&&ids.has(3))x.free+=3
  if(h('vision')&&n===1&&s.hits[0].name==='눈')x.pm*=2n
  if(h('jar'))x.eye=[...ids].some(i=>i>=4)?(x.eye||0)+1:0
  if(h('nose')&&!n&&g.some(i=>g.filter(j=>j===i).length>=5))add(x,'nose')
  if(r.midas||h('trophy')&&chance(s,40))for(const id of ids)grow(s,id)
  if(h('poker')){r.scored=[...new Set([...(r.scored||[]),...ids])];if(r.scored.length===7){s.values=s.values.map(v=>v*2n);r.scored=[]}}
  const triggers=n+x.activated;x.activated=0
  if(h('tarot'))r.tarot=triggers?(r.tarot||0)+triggers:0
  const old=r.events||0;r.events=old+triggers
  if(h('carrier')&&Math.floor(old/5)<Math.floor(r.events/5))x.next+=7
  if(h('aceS')&&Math.floor(old/7)<Math.floor(r.events/7))grow(s,6)
  x.miss=n?0:x.miss+1
  if(!n){
   if(h('runner')&&chance(s,25))grow(s)
   if(h('star')&&s.spins===1)x.line=true
   if(x.miss%2===0&&h('potato'))recharge(s,1)
   if(x.miss%3===0){if(h('steam'))grow(s);if(h('diesel'))up(s,'pm')}
  }
  return extra
 }
 function roundEnd(s){
  const x=init(s),h=k=>has(s,k)
  recharge(s,1);if(h('dynamo')&&chance(s,40))recharge(s,1)
  if(h('field'))for(const k of s.bag)add(x.sale,k)
  if(h('express')&&!s.pot){x.sm*=2n;x.pm*=2n}
  if(h('sin')){s.cash*=2n;s.tickets=Math.min(Number.MAX_SAFE_INTEGER,2*s.tickets)}
  for(const [k,n] of Object.entries({granny:5,trainer:5,electric:5,seer:5,amalgam:30,basket:10}))if(h(k)&&add(x.wear,k)>=n)remove(s,k,'break')
  if(h('d6'))stock(s)
  if(h('d20'))s.shelves=s.shelves.map(k=>k==='bone'?k:pick(s,pool(s))||k)
  x.round={}
 }
 function rescue(s){
  if(has(s,'ankh')){remove(s,'ankh','break');s.left=2;delete s.expires;note(s,'앙크 · 두 라운드를 더 얻었다.');return true}
  if(has(s,'ra')&&chance(s,40)){s.bank=debt(s);if(add(init(s).wear,'ra')>=3)remove(s,'ra','break');return true}
  return false
 }
 function paid(s){
  const x=init(s);x.skips=s.left;add(x,'skipped',s.left)
  x.free+=count(s,'bet')+Number(has(s,'cart'))+2*has(s,'evil')
  if(has(s,'pot'))s.tickets+=Math.floor(s.tickets/s.day)
  if(has(s,'sin')){s.cash/=2n;s.tickets=Math.floor(s.tickets/2)}
  x.daily={};x.round={}
 }
 function extraRate(s){
  const x=init(s)
  return 3*count(s,'spec')+5*has(s,'stocks')+has(s,'granny')*(15-3*(x.wear.granny||0))+(x.daily.rate||0)+(x.round.rate||0)
 }
 function extraRisk(s){return .6*count(s,'devious')+1.5*(+has(s,'dead')+has(s,'shadow'))+3*(+has(s,'lover2')+has(s,'heresy'))+2*has(s,'greed')}
 return {init,count,slots,cap,charge,price,sale,stock,pool,give,remove,canBuy,buy,fuse,use,modify,pre,shape,special,patterns,beforeScore,payout,afterScore,roundEnd,rescue,paid,extraRate,extraRisk}
}
if(typeof module!=='undefined')module.exports=pitEffects
