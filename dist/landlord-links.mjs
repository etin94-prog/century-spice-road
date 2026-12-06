import {S,I,E,is,tiers} from './landlord-data.mjs'
import {aura,eats,children,breaks} from './landlord-spin.mjs'
import {boardPerks,otherPerks,flatItems,on,active,power,locked,living,periodic,timed,countLost,duplicateKinds} from './landlord-effects.mjs'
import {rank,fine} from './landlord-run.mjs'
import {pepper} from './landlord-items.mjs'

// Use the same target sets as settlement. The bag counts are potential partners,
// never a prediction that they will land next to each other.
const keys=Object.keys(S),members=list=>keys.filter(k=>is(k,list))
const label=k=>S[k].name
const names=list=>members(list).map(label).join('·')
const payKey=k=>['die','five','wild'].includes(k)?'?':S[k].v
const board=new Map(boardPerks.map(([k,list,n])=>[k,{list,n}]))
const permanent=Object.fromEntries([...boardPerks,...otherPerks].map(([k,list])=>[k,list]))
const itemTargets={
 ...Object.fromEntries(flatItems.map(([k,list])=>[k,list])),quigley:'dog wolf',
 ace:'suits',oil:periodic,anvil:'dwarf ore bigOre',carton:'egg',tank:'fish',pan:'egg goldEgg milk cheese omelet',
 robber:'urn bigUrn tomb',guillotine:'rich',happy:'beer wine martini',jack:'kid candy',lockpick:'boxes',
 luckyCat:'cat',luckySeven:'seven',maxwell:'bear',pick:'ore bigOre',ninjaMouse:'ninja mouse',oswald:'monkey',
 rerollDice:'die five',ricky:'banana peel',comfy:'rabbit',taxFree:'magpie thief robin crow steal essence hustle',
 race:'rabbit turtle',poster:'thief',blackCat:'cat',coinString:'coin',compost:'seed',belt:'rabbit cow chicken goose oyster hive tomb bar',
 katana:'ninja',humor:'comic beer wine urn bigUrn bar tomb spirit',fertile:'seed',flush:'suits',
 lefty:'rabbit fluff',lint:'fluff',glove:Object.keys(breaks).join(' ')+' gambler thief seven',
 grave:keys.filter(living).join(' '),machine:timed,triple:'coin',xray:'ore bigOre',contract:'hunter people',
 capsule:'caps',coop:'egg chick chicken goldEgg',clear:'sun moon',luckyCarrot:'rabbit',dice:'die five',
 quiver:'arrows',undertaker:'spirit',voidParty:'voidBeast voidGem voidFruit',catCopy:'cat',carrots:'rabbit',mobius:'loop'
}
const essenceTargets={
 ...itemTargets,...permanent,papers:'animals',lunchbox:'food',barrel:'dwarf',grave:'spirit',guillotine:'',
 anvil:'dwarf beer wine',jack:'kid candy',maxwell:'bear honey',oswald:'monkey banana coconut half',
 pizzaCat:'cat milk',poster:'hunter thief',pan:itemTargets.pan,robber:itemTargets.robber,
 humor:'comic peel banana dog monkey kid joker',contract:'hunter general people',compost:'',map:'',
 coop:itemTargets.coop,clear:'sun moon',quigley:'dog wolf',rainCloud:'rain flower',luckyCat:'cat',
 lefty:'rabbit fluff',carrots:'',luckyCarrot:'',luckySeven:'seven',comfy:'rabbit',fertile:'seed'
}
const gifts={papers:'animals',lunchbox:'food',barrel:'dwarf',bears:'bear',map:'chest key',blackSuits:'club spade',redSuits:'heart diamondSuit'}
const products={
 ...Object.fromEntries(Object.entries(children).map(([k,[child]])=>[k,child])),
 cow:'milk',goose:'goldEgg',chicken:'egg goldEgg',oyster:'pearl',soap:'bubble',mine:'ore',hive:'honey',
 bar:'beer wine martini',king:'coin',midas:'coin',egg:'chick',chick:'chicken',coal:'gem',
 seed:'flower cherry banana orange peach coconut voidFruit pear apple berry melon',ore:'gems',bigOre:'gems'
}
const connected={bird:['birds',3],quigley:['dog wolf',3],catCopy:['cat',5]}
const pairNeeds={pizzaCat:['cat','milk'],maxwell:['bear','honey'],jack:['kid','candy'],anvil:['dwarf','beer wine'],oswald:['monkey','banana coconut half'],poster:['hunter','thief'],rainCloud:['rain','flower'],clear:['sun','moon'],race:['rabbit','turtle'],ninjaMouse:['ninja','mouse']}
const specialSymbol={
 cow:'등장할 때마다 15% 확률로 우유 1개를 만듭니다. 우유는 보관함에 남아 이후에도 등장할 수 있습니다.',
 hive:'등장할 때마다 10% 확률로 꿀 1개를 만듭니다. 벌과 인접하면 벌집의 지급액도 2배가 됩니다.',
 dog:'인접한 사람이 한 명 이상이면 +2를 받습니다. 여러 명이 있어도 한 번만 받습니다.',
 coal:'슬롯에 20번 등장하면 다이아몬드로 변합니다. 보관함에만 있던 스핀은 세지 않습니다.',
 egg:'등장할 때마다 10% 확률로 병아리로 변합니다. 프라이팬으로 조리할 수 있으면 부화하지 않습니다.',
 chick:'등장할 때마다 10% 확률로 닭이 됩니다. 닭은 달걀이나 황금알을 만들 수 있습니다.',
 chicken:'등장할 때마다 달걀 5%, 황금알 1%를 따로 추첨합니다. 한 번에 둘 다 생길 수도 있습니다.',
 dwarf:'인접한 맥주와 와인을 모두 마셔 파괴합니다. 마신 술마다 그 지급액의 10배를 추가로 받습니다.',
 mouse:'인접 치즈를 모두 먹습니다. 치즈는 파괴되고 생쥐는 하나당 +20을 받습니다.',
 bear:'인접 꿀을 모두 먹습니다. 꿀은 파괴되고 곰은 하나당 +40을 받습니다.',
 miner:'인접 광석과 큰 광석을 모두 파괴하고 하나당 +20을 받습니다. 광석은 보석 1개, 큰 광석은 2개를 남깁니다.',
 cat:'인접한 우유를 모두 마십니다. 우유 1개당 고양이가 9코인을 더 받고 우유는 파괴됩니다.',
 bee:'인접한 꽃과 벌집의 지급액을 2배로 만듭니다. 벌도 강화한 심볼 하나당 +1을 받습니다.',
 milk:'기본 1코인입니다. 고양이 옆에 나오면 우유가 사라지고 고양이가 +9를 받습니다.',
 flower:'기본 1코인입니다. 인접한 벌·비는 각각 ×2, 태양은 ×5입니다. 배율은 곱해집니다.',
 seed:'등장할 때마다 25%로 꽃이나 과일로 변합니다. 인접한 비·농부·태양 하나당 성장 확률이 50%p 오릅니다.',
 sun:'인접한 꽃은 ×5입니다. 인접한 씨앗은 성장 확률이 25%에서 75%로 올라갑니다.',
 rain:'인접한 꽃은 ×2입니다. 인접한 씨앗은 성장 확률이 25%에서 75%로 올라갑니다.',
 cult:'같이 나온 다른 광신도 하나당 +1입니다. 총 3명 이상이면 각자 추가로 +1을 받습니다.',
 monkey:'인접 바나나·코코넛·반쪽을 파괴하고 각각의 지급액 ×6을 더 받습니다. 새로 나온 반쪽도 먹을 수 있습니다.',
 diver:'인접 해양 심볼을 제거할 때마다 영구 +1입니다. 제거 효과는 발동하고 파괴 효과는 발동하지 않습니다.',
 magic:'인접 상자의 기본 지급액과 파괴 보상이 ×3입니다. 상자를 열면 열쇠도 사라집니다.',
 wild:'이웃 중 가장 높은 지급액을 복사한 뒤 자신의 보너스를 적용합니다. 다른 복사 심볼은 제외합니다.',
 crab:'같은 가로줄에 나온 다른 게 한 마리당 +3입니다. 바로 옆에 붙을 필요는 없습니다.',
 ninja:'같이 나온 다른 닌자 한 명당 −1입니다. 저주받은 카타나가 하나 있으면 대신 +1입니다.',
 time:'파괴 이력에 있는 심볼 한 종류를 무작위로 다시 추가합니다. 시간 캡슐 자체는 제외합니다.',
 fruitLady:'인접 바나나·체리·코코넛·반쪽·오렌지·복숭아를 먹습니다. 하나당 기본 지급액이 영구히 1 증가합니다.',
 bomb:'인접한 모든 심볼의 지급액을 7배로 만들고 파괴합니다. 폭탄도 사라지므로 남겨야 할 심볼에 주의하세요.',
 dove:'이웃이 파괴될 때 대신 보호하고 영구 +1을 얻습니다. 파괴해야 받는 보상도 막히며 토큰 제거는 막지 못합니다.',
 gambler:'등장할 때마다 상금이 2씩 쌓입니다. 같은 화면에서 주사위가 1 또는 5를 내면 파괴되고 상금을 받습니다.',
 die:'등장할 때 1·2·3 중 하나를 같은 확률로 지급합니다. 보정 전 평균은 2코인입니다.',
 five:'등장할 때 1~5 중 하나를 같은 확률로 지급합니다. 보정 전 평균은 3코인입니다.',
 pebble:'화면에 나오면 고급 이상 심볼의 등장 확률에 ×1.1을 적용합니다. 아이템 추첨에는 적용되지 않습니다.',
 fluff:'화면에 나오면 고급 이상 심볼의 등장 확률에 ×1.2를 적용합니다. 여러 개가 나오면 곱해집니다.',
 key:'인접한 잠긴 상자를 모두 열어 각 상자의 파괴 보상을 받습니다. 하나라도 열면 열쇠도 사라집니다.',
 cherry:'등장할 때 1코인을 받습니다. 농부·요리사가 옆에 있으면 각각 ×2입니다.',
 pearl:'등장할 때 1코인을 받습니다. 전구·귀부인이 강화하며 지질학자와 잠수부의 성장 재료가 됩니다.',
 coin:'등장할 때 1코인을 받습니다. 미다스 왕이 옆에 있으면 ×3입니다.',
 cheese:'인접한 생쥐가 먹으면 치즈가 파괴되고 생쥐가 +20을 받습니다.',
 honey:'인접한 곰이 먹으면 꿀이 파괴되고 곰이 +40을 받습니다.'
}
const itemText={
 fruitBasket:'슬롯에 나온 과일 하나당 +1입니다. 같은 종류가 여러 개 나와도 각각 받습니다.',
 ninjaMouse:'닌자와 생쥐가 인접하면 둘 다 ×6입니다. 한 스핀에 한 번만 적용됩니다.',
 blackCat:'고양이마다 지급액이 ×2입니다. 스핀 지급액이 13의 배수이면 추가로 +9를 받습니다.',
 rainCloud:'비가 일반 등급으로 등장하고 지급액이 +1 늘어납니다. 꽃과 씨앗에 주는 효과도 그대로 유지됩니다.',
 lockpick:'슬롯의 잠긴 상자마다 35% 확률로 엽니다. 열쇠 없이도 상자가 파괴되고 파괴 보상을 받습니다.',
 coinString:'매 스핀 +1입니다. 스핀 전에 동전을 제거하고 하나당 +3을 받습니다. 제거한 동전은 슬롯에 나오지 않습니다.',
 pan:'달걀이 다른 달걀·황금알·치즈·우유·오믈렛과 인접하면 달걀을 파괴합니다. 달걀이 파괴될 때 오믈렛을 만듭니다.',
 telescope:'획득 후 3스핀마다 화면 전체가 서로 인접합니다. 강화 범위와 소비·파괴 범위가 모두 넓어집니다.',
 protractor:'3스핀마다 네 모서리 칸이 다른 모든 칸과 인접합니다. 모서리 밖의 두 칸은 평소대로 계산합니다.',
 gear:'같은 심볼 3개 이상이 가로·세로·대각선으로 이어지면 연결된 심볼 각각이 그 스핀에 ×2를 받습니다.',
 capsule:'캡슐이 파괴될 때 효과를 두 번 적용합니다. 강화 캡슐의 ×2는 두 번 곱해져 ×4가 됩니다.',
 oilCan:'5스핀마다 정산 전에 한 열을 다시 돌릴 수 있습니다. 새로 배치된 그 열의 심볼은 이번 지급액이 ×2입니다.',
 swap:'매 스핀 정산 전에 두 칸을 골라 자리를 바꿉니다. 빈칸과도 교환할 수 있고 그대로 정산할 수도 있습니다.',
 pizzaCat:'화면에 나온 고양이마다 기본 지급액 +1입니다. 우유가 없어도 적용됩니다.',
 luckyCat:'화면의 고양이 한 마리당 고급 이상 심볼 등장 확률 ×1.3입니다. 두 마리면 ×1.69입니다.',
 pillow:'납부까지 1스핀이 남았을 때 그 스핀을 포기하면 다음 아이템 후보 중 하나 이상이 희귀 이상입니다. 월세는 그대로 냅니다.',
 belt:'심볼을 만들어 내는 확률이 2배가 됩니다. 예를 들어 소의 우유 생성 확률은 15%에서 30%가 됩니다.',
 bank:'매 스핀 수익에서 2코인을 저축합니다. 보관함에서 깨면 저축액의 2.5배를 받고 사라집니다.',
 watering:'씨앗이 등장하면 확정 성장하고 +12를 받습니다. 씨앗 성장 금지 특약이 있으면 변하지 않습니다.'
}
const essenceText={
 pizzaCat:'고양이가 인접 우유를 한 번 마시면 정수가 소모됩니다. 이후 이번 게임의 모든 고양이가 ×1.5를 받습니다.',
 bird:'새 3마리 이상이 서로 이어진 스핀에 소모됩니다. 이후 모든 새가 +2를 받습니다.',
 pan:'인접한 달걀·황금알·치즈·우유·오믈렛이 있으면 달걀을 파괴합니다. 달걀이 파괴되면 오믈렛을 만들고 이후 오믈렛은 ×3입니다.',
 gear:'같은 심볼 3개 이상이 서로 이어지면 소모됩니다. 연결된 개체만 이후에도 ×1.5를 유지합니다.',
 oil:'주기적으로 지급하는 대상이 등장할 때마다 주기 보상을 받습니다. 대상의 지급 횟수가 합계 7회에 도달하면 소모됩니다.',
 telescope:'다음 3스핀 동안 모든 칸이 서로 인접합니다. 강화와 파괴 범위가 함께 넓어지며 기간이 끝나면 소모됩니다.',
 papers:'획득한 뒤 동물을 총 7개 추가하면 정수가 소모되며 77코인을 받습니다. 이미 보유한 동물은 횟수에 포함되지 않습니다.',
 lunchbox:'획득한 뒤 음식·음료를 총 7개 추가하면 33코인을 받고 소모됩니다. 기존 보유분은 세지 않습니다.',
 poster:'현상금 사냥꾼이 도둑을 파괴하면 소모됩니다. 이후 모든 현상금 사냥꾼의 지급액이 ×2.5가 됩니다.',
 luckyCat:'고양이 3마리가 한 화면에 나오면 소모됩니다. 이후 고급 이상 심볼의 등장 확률이 ×2.5가 됩니다.',
 holy:'저주 6개가 한 화면에 나오면 소모됩니다. 이후 저주의 불이익이 사라지고 저주 지급액은 ×2가 됩니다.',
 capsule:'캡슐이 파괴되는 스핀에 효과를 세 번 적용하고 소모됩니다. 일반 캡슐 기계 한 개와 함께라면 여섯 번 적용합니다.'
}

const db={symbol:S,item:I,ess:E}
const broad=new Set(['buff','wild','bomb','dove','bronze','silver','gold','destroy','drain'])
const thresholds={gear:3,pepperGreen:3,pepperPurple:3}
const singleTurn='동시 등장과 인접 조건은 실제 배치에서 판정합니다. 인접은 대각선을 포함한 주변 8칸입니다.'
const needsAdjacency=new Set(['bird','quigley','catCopy','gear','pepperPurple'])
// Discovery history, live inventory and activated permanent effects are distinct.
export function ownership(g,kind,k){
 const n=kind==='symbol'?g.bag.filter(s=>s.k===k).length:kind==='item'?g.items.filter(id=>id===k).length:g.ess.filter(e=>e.k===k).length
 const perk=kind==='ess'?power(g,k):0
 const off=!!n&&(kind==='item'?!on(g,k):kind==='ess'&&!active(g,k))
 return {n,perk,off,owned:!!(n||perk),label:[n?'보유 '+n+'개':'',off?'꺼짐':'',perk?'영구 적용'+(perk>1?' '+perk+'회':''):''].filter(Boolean).join(' · ')||'미보유'}
}
export function collectionGuide(g,kind,k){
 const m=guideFor(g,kind,k,null,true),state=ownership(g,kind,k),links=new Map()
 function add(t,id,reason,warning=false,priority=0){
  const key=t+'/'+id
  if(!db[t][id])return
  if(!links.has(key))links.set(key,{kind:t,k:id,d:db[t][id],...ownership(g,t,id),why:[],warning:false,priority})
  const entry=links.get(key)
  if(reason&&!entry.why.includes(reason))entry.why.push(reason)
  entry.warning||=warning
  entry.priority=Math.min(entry.priority,priority)
 }
 for(const x of [...m.held,...m.missing]){
  // Inventory already contains the inspected copy. A self-pair needs another.
  const same=kind==='symbol'&&x.k===k&&state.n<2
  const why=kind==='symbol'||x.priority?x.why:[m.needed?.includes(x.k)?'발동에 필요한 심볼':'효과 관련 심볼']
  for(const line of why)add('symbol',x.k,(same?'같은 심볼이 2개 이상 필요 · ':'')+line,x.warning,x.priority)
 }
 for(const id of m.products||[])add('symbol',id,'생성·추가 또는 변신 대상',false,1)
 const sources=production(g)
 if(kind==='symbol'){
  for(const [id,list] of Object.entries(sources))if(is(k,list))add('symbol',id,label(id)+'에서 '+label(k)+' 획득 가능',false,1)
 }
 // Look up equipment in both directions. A shared target is a building
 // suggestion, not a promise that its effects stack.
 const target=kind==='symbol'?[k]:members(targets(g,kind,k))
 for(const t of ['item','ess'])for(const id of Object.keys(db[t])){
  if(t===kind&&id===k)continue
  const list=targets(g,t,id,kind==='symbol')
  const common=target.filter(x=>is(x,list))
  if(common.length&&(kind==='symbol'||common.length===target.length&&target.length<=3||common.some(x=>m.counts[x]))){
   common.sort((a,b)=>(m.counts[b]||0)-(m.counts[a]||0))
   const shared=kind==='symbol'?'':'공통 대상 '+common.slice(0,2).map(label).join('·')+' / '
   add(t,id,shared+explanation(t,id),false,kind==='symbol'?1:3)
  }
  if(kind==='symbol'&&t==='item'&&gifts[id]&&is(k,gifts[id]))add(t,id,explanation(t,id),false,2)
 }
 if(kind==='symbol')for(const x of m.support)if(x.type==='영구 적용')add('ess',x.id,x.desc)
 const entries=[...links.values()].sort((a,b)=>a.priority-b.priority||b.n-a.n||a.d.name.localeCompare(b.d.name,'ko'))
 // Never show hypothetical draft counts or "after choosing" text here.
 let status=kind==='symbol'?'':m.status
 if(kind==='item'&&k==='luckySeven')status='행운의 7 보유 '+g.sevens+' / 3개'
 if(kind==='ess'&&state.perk&&!state.n)status='영구 효과가 이번 계약에 적용 중입니다.'
 return {...m,state,status,entries}
}

export {rich,kindName}
function explanation(kind,k){
 const d=db[kind][k]
 if(kind==='symbol')return specialSymbol[k]||d.desc||'등장할 때 기본 '+d.v+'코인을 지급합니다. 다른 심볼이나 아이템의 보정을 받을 수 있습니다.'
 if(kind==='item')return itemText[k]||d.desc
 if(essenceText[k])return essenceText[k]
 if(board.has(k)){
  const [,list,n,v,m]=boardPerks.find(x=>x[0]===k)
  const target=({suits:'카드 무늬',black:'검은 무늬',red:'빨간 무늬',gems:'보석',fruit:'과일',people:'사람'})[list]||names(list)
  return target+' 합계 '+n+'개 이상이 한 화면에 나오면 소모됩니다. 이후 해당 심볼은 '+(m?'×'+m:'+'+v)+'를 받습니다.'
 }
 return d.desc
}
function targets(g,kind,k,adding=false){
 if(thresholds[k]||['cyan','pepperRed','blade'].includes(k)){
  const freq=new Map()
  for(const s of g.bag)freq.set(s.k,(freq.get(s.k)||0)+1)
  return [...freq].filter(([,n])=>n>=(adding?1:2)).map(([id])=>id).join(' ')
 }
 return (kind==='item'?itemTargets:essenceTargets)[k]||''
}
function relations(g){
 const edges=[]
 const add=(a,b,text,warning=false)=>edges.push({a,b,text,warning})
 const sky=on(g,'clear')||power(g,'clear')
 for(const [a,[list,m]] of Object.entries(aura)){
  for(const b of members(list))add(a,b,(sky&&is(a,'sun moon')?'같이 나오면 ':'인접하면 ')+label(a)+' → '+label(b)+' ×'+m+(a==='bee'?', 벌도 +1':'')+(is(b,'amethyst pear')?', 강화받은 개체는 영구 +1':''))
 }
 for(const [a,[base,val]] of Object.entries(eats)){
  const contract=a==='hunter'&&on(g,'contract'),anvil=a==='dwarf'&&on(g,'anvil')
  for(const b of members(contract?'people':anvil?base+' ore bigOre':base)){
   const v=contract?25:anvil&&is(b,'ore bigOre')?0:val
   const gain=anvil&&is(b,'ore bigOre')?'광석 개방':v==='grow'?'영구 +1':v<0?label(b)+' 지급액의 '+(-v)+'배 추가':v?'+'+v:a==='eldritch'?'사라진 대상 수만큼 강화':'함께 사라짐'
   const bonus=breaks[b]?' · '+label(b)+' 파괴 보상 +'+breaks[b]+(a==='magic'?'에도 ×3':''):''
   const warn=locked(g,b)||is(b,'boxes')&&g.prints.includes(b+'Lock')
   add(a,b,'인접 시 '+label(b)+' '+(a==='diver'?'제거':'파괴')+' → '+label(a)+' '+gain+bonus+(warn?' · 현재 특약으로 차단':''),warn||a==='general'||contract)
  }
 }
 for(const a of ['sun','rain','farmer'])add(a,'seed',label(a)+(a==='sun'&&sky?'과 함께 나오면':' 인접 시')+' 씨앗 성장 확률 +50%p')
 for(const b of members('people'))add('dog',b,'사람이 하나라도 인접하면 개 +2. 여러 명이어도 한 번만 적용')
 for(const b of members('egg goldEgg cheese milk omelet'))add('omelet',b,'인접한 재료 한 종류당 오믈렛 +2')
 for(const b of members('suits')){
  add('shark',b,'카드 고수와 인접한 무늬가 와일드카드처럼 최고 지급액을 복사')
  for(const c of members(on(g,'ace')?'suits':is(b,'red')?'red':'black'))add(b,c,'해당 무늬끼리 인접하면 서로 +1')
 }
 for(const b of members('arrows thief'))add('robin',b,'로빈 후드에 인접하면 '+label(b)+' +3')
 for(const b of ['die','five'])add('gambler',b,'같은 화면에서 1 또는 5가 나오면 도박사가 파괴되고 누적 상금 지급')
 for(const b of members('arrows'))add(b,'target','화살이 과녁을 가리키면 과녁 파괴 · 기본 파괴 보상 +10')
 for(const [k,text] of Object.entries({crab:'같은 가로줄의 다른 게마다 +3',cult:'같이 나온 다른 광신도마다 +1, 총 3명 이상이면 추가 +1',ninja:on(g,'katana')?'함께 나온 다른 닌자마다 기본 −1에 카타나 한 개당 +2':S.ninja.desc,gem:S.gem.desc,melon:S.melon.desc,berry:S.berry.desc,ruby:S.ruby.desc,emerald:S.emerald.desc}))add(k,k,text,k==='ninja'&&!on(g,'katana'))
 if(on(g,'ninjaMouse')||active(g,'ninjaMouse'))add('ninja','mouse',on(g,'ninjaMouse')?I.ninjaMouse.desc:E.ninjaMouse.desc)
 if(on(g,'pan')||active(g,'pan'))for(const b of members('egg goldEgg milk cheese omelet'))add('egg',b,'프라이팬 효과로 인접 달걀을 파괴하고 오믈렛 생성')
 if(on(g,'humor'))for(const b of members('beer wine urn bigUrn bar tomb spirit'))add('comic',b,'블랙 유머로 코미디언에 인접한 '+label(b)+' ×3')
 return edges
}
function production(g){
 const sources={...products}
 if(on(g,'comfy')||active(g,'comfy'))sources.rabbit='fluff'
 if(on(g,'quigley')||power(g,'quigley'))sources.dog='wolf'
 if(on(g,'pan')||active(g,'pan'))sources.egg+=' omelet'
 if(active(g,'fertile'))sources.seed='melon'
 else if(on(g,'fertile'))sources.seed='pear apple berry melon'
 else if(on(g,'compost'))sources.seed='orange peach coconut voidFruit pear apple berry melon'
 if(active(g,'xray'))sources.ore=sources.bigOre='gem'
 else if(on(g,'xray'))sources.ore=sources.bigOre='amethyst ruby emerald gem'
 for(const id of g.prints){
  if(id==='penalty-seed')delete sources.seed
  if(id.endsWith('Stop')&&id!=='tombStop')delete sources[id.slice(0,-4)]
 }
 return sources
}
function partnerList(g,k,counts,edges,explore=false){
 const result=new Map()
 function add(id,text,warning=false,priority=0,via=null){
  const old=result.get(id)||{k:id,n:counts[id]||0,why:[],warning:false,priority,via}
  if(!old.why.includes(text))old.why.push(text)
  old.warning||=warning;old.priority=Math.min(old.priority,priority);result.set(id,old)
 }
 for(const e of edges){
  if(e.a===k)add(e.b,e.text,e.warning)
  if(e.b===k)add(e.a,e.text,e.warning)
 }
 // A producer can feed an owned consumer, or the candidate can use the
 // product of a producer already in the bag. A future result is conditional.
 const sources=production(g)
 for(const [producer,list] of Object.entries(sources)){
  if(!explore&&producer!==k&&!counts[producer])continue
  for(const product of members(list)){
   for(const e of edges){
    if(e.b!==product||e.a===producer)continue
    const other=k===producer?e.a:e.a===k?producer:null
    if(other&&(counts[other]||explore)&&!result.has(other)){
     add(other,label(producer)+'에서 '+label(product)+' 획득 시 · '+e.text,e.warning,1,product)
     result.get(other).producer=other===producer
    }
   }
  }
 }
 for(const id of Object.keys(counts)){
  for(const [a,b] of [[k,id],[id,k]]){
   if(!broad.has(a))continue
   const text=a==='buff'?'인접 시 ×2. 강화 캡슐은 파괴됨':a==='wild'?'인접한 복사 대상 중 최고 지급액 사용':a==='dove'?'인접 시 파괴를 막음. 파괴 보상도 발동하지 않음':S[a].desc
   if(a==='wild'&&b==='wild')continue
   if(a==='dove'&&!is(b,'caps boxes loop')&&!children[b]&&!breaks[b]&&!is(b,timed+' spirit soap bubble mine bomb key magic bulb'))continue
   add(id,label(a)+' · '+text,['bomb','destroy','drain','dove'].includes(a),2)
  }
 }
 return [...result.values()]
}
// Spatial items can connect existing pairs even when they target no named type.
function spatialPairs(g,counts){
 const pairs=[],seen=new Set()
 for(const e of relations(g)){
  if(!counts[e.a]||!counts[e.b]||e.a===e.b&&counts[e.a]<2||!e.text.includes('인접'))continue
  const key=[e.a,e.b].sort().join('/')
  if(seen.has(key))continue
  seen.add(key)
  pairs.push(e)
 }
 return pairs
}
function equipment(g,kind,k,counts){
 const list=targets(g,kind,k),desc=explanation(kind,k)
 const output=kind==='item'?gifts[k]:k==='map'?'mega key':''
 const result=members(list).map(id=>({k:id,n:counts[id]||0,priority:0,why:[desc],warning:['flush','carton','tank','lint','coinString'].includes(k)||kind==='ess'&&k==='barrel'}))
 if(['telescope','protractor','swap'].includes(k)){
  for(const e of spatialPairs(g,counts))for(const id of new Set([e.a,e.b])){
   const prev=result.find(x=>x.k===id)
   if(prev){prev.why.push(e.text);prev.warning||=e.warning}
   else result.push({k:id,n:counts[id],priority:1,warning:e.warning,why:[e.text]})
  }
 }
 // An owned producer can supply a missing target, but is never counted
 // towards a simultaneous or cumulative requirement.
 if(list&&!thresholds[k]&&!['cyan','pepperRed','blade','papers','lunchbox'].includes(k)){
  for(const [id,possible] of Object.entries(production(g))){
   if(!counts[id]||result.some(x=>x.k===id))continue
   const via=members(possible).find(x=>is(x,list))
   if(via)result.push({k:id,n:counts[id],priority:1,via,producer:true,warning:false,why:[label(id)+'에서 '+label(via)+' 획득 시 대상이 될 수 있습니다.']})
  }
 }
 // Items which grant symbols are useful to their future partners.
 if(output)for(const e of relations(g)){
  for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){
   if(!is(a,output)||!counts[b]||result.some(x=>x.k===b))continue
   result.push({k:b,n:counts[b],priority:1,warning:e.warning,why:['추가 후보 '+label(a)+' · '+e.text]})
  }
 }
 return result
}
function ownedEffects(g,k){
 const out=[]
 const add=(type,id,d,off,desc)=>out.push({type,id,icon:d.icon,name:d.name,off,desc})
 for(const id of new Set(g.items)){
  if(I[id]&&is(k,targets(g,'item',id,true)))add('아이템',id,I[id],!on(g,id),explanation('item',id))
 }
 for(const {k:id} of g.ess)if(E[id]&&is(k,targets(g,'ess',id,true)))add('정수',id,E[id],!active(g,id),explanation('ess',id))
 for(const id of new Set(g.perks)){
  if(E[id]&&is(k,({poster:'hunter',quigley:'dog wolf',clear:'sun moon',luckySeven:'seven',belt:itemTargets.belt,robber:itemTargets.robber})[id]||permanent[id]||''))add('영구 적용',id,E[id],false,E[id].desc)
 }
 return out
}

function context(g,kind,k,counts){
 const sum=list=>members(list).reduce((n,id)=>n+(counts[id]||0),0)
 const qty=list=>members(list).map(label).join('·')
 const p={notes:[],status:'',progress:null}
 if(kind==='symbol'){
  if(counts[k])p.notes.push('이미 '+counts[k]+'개 보유 중입니다. 선택하면 '+(counts[k]+1)+'개가 됩니다.')
  const source=production(g)[k]
  if(source)p.products=members(source)
  if(k==='time')p.products=g.dead.filter(id=>id!=='time'&&S[id]&&!(id==='highlander'&&counts[id]))
  if(k==='time'&&!p.products.length)p.warning='현재 복원할 수 있는 파괴 기록이 없습니다.'
  if(k==='flower'||k==='sun'||k==='rain'||k==='bee'){
   const n=id=>(counts[id]||0)+Number(k===id)
   const mult=5**n('sun')*2**(n('rain')+n('bee'))
   if(n('flower')&&mult>1&&n('sun')+n('rain')+n('bee')<=8)p.notes.push('배치 예시 · 꽃 한 송이에 '+['bee','rain','sun'].filter(n).map(id=>label(id)+' '+n(id)+'개').join(', ')+'의 효과가 모두 닿으면 1 × '+mult+' = '+mult+'코인입니다. 다른 보정은 제외했습니다.')
  }
  if(k==='cult'||k==='crab'||k==='ninja'||k==='gem'||k==='melon'||is(k,'ruby berry emerald')){
   const n=(counts[k]||0)+1
   p.status='선택 후 '+label(k)+' '+n+'개'
   if(k==='cult')p.notes.push('전부 함께 나오면 광신도 한 명당 '+(n-1+Number(n>=3))+'코인입니다. 다른 보정은 제외했습니다.')
  }
  if(is(k,'suits')){
   const n=sum(is(k,'red')?'red':'black')+1
   p.status='선택 후 같은 색 '+n+'개 · 화면에 3개부터 +1'
  }
  if(is(k,'voidFruit voidBeast voidGem'))p.notes.push('기본 슬롯 20칸에서 선택 후 예상 빈칸은 '+Math.max(0,19-g.bag.length)+'칸입니다. 생성과 파괴에 따라 달라집니다.')
  if(k==='fossil'||k==='eldritch'){
   const n=members('cult hex witch').reduce((v,id)=>v+(g.lost[id]||0)+(g.removed[id]||0),0)
   p.status='파괴·제거 기록 '+n+'개'
  }
  if(g.prints.length){
   const relevant=g.prints.filter(id=>id==='penalty-'+k||id===k+'Stop'||id===k+'Lock'||id===k+'Twice'||id==='loot-'+k||id==='legend'&&S[k].r===3||locked(g,k)&&id===({coin:'lock',egg:'eggLock',voidGem:'voidLock'})[k])
   if(relevant.length)p.warning='집주인 특약 · '+relevant.map(id=>fine[id]).join(' / ')
  }
  return p
 }
 const ess=kind==='ess',d=db[kind][k]
 const gate=ess&&(board.get(k)||(connected[k]&&{list:connected[k][0],n:connected[k][1]})||(k==='lefty'&&{list:'rabbit fluff',n:6}))
 if(gate){
  const n=sum(gate.list),need=gate.n
  p.progress={n,need}
  p.status='보유 '+n+' / '+need+'개 · '+(n<need?(need-n)+'개 더 필요':needsAdjacency.has(k)?'서로 연결 필요':'동시 등장 필요')
  p.notes.push('보유만으로는 발동하지 않습니다. 한 화면에 대상 '+need+'개가 '+(needsAdjacency.has(k)?'가로·세로·대각선으로 이어져야 합니다.':'같이 나와야 합니다.'))
 }
 const pair=ess?pairNeeds[k]:['ninjaMouse','race'].includes(k)&&pairNeeds[k]
 if(pair){
  const missing=pair.filter(x=>!sum(x))
  p.needed=missing.flatMap(members)
  p.status=missing.length?missing.map(x=>qty(x)).join(' + ')+' 필요':k==='race'&&!ess?'양쪽 끝에 배치 필요':'두 종류 보유 · 인접 필요'
 }
 if(thresholds[k]||k==='cyan'||k==='pepperRed'){
  const max=Math.max(0,...Object.values(counts))
  p.status='같은 심볼 최대 '+max+'개 보유'
  if(thresholds[k]){
   p.progress={n:max,need:3}
   p.status+=' · '+(max<3?(3-max)+'개 더 필요':needsAdjacency.has(k)?'3개 연결 필요':'3개 동시 등장 필요')
  }
 }
 if(k==='lemon'||k==='pepperBlue'||k==='pepperYellow')p.status='현재 보관함 기준 빈칸 '+Math.max(0,20-g.bag.length)+'개'
 if(k==='blade')p.status='중복 '+duplicateKinds(g)+'종 · 현재 기준 +'+Math.max(0,(ess?40:9)-(ess?8:1)*duplicateKinds(g))
 if(k==='portal')p.status='지금까지 '+countLost(g)+'개 파괴'
 if(k==='glasses')p.status='제거 토큰 '+g.remove+' / 3개 보유'
 if(k==='chili'&&!ess)p.status='후추 '+g.items.filter(pepper).length+'개 보유'
 if(k==='luckySeven'&&!ess)p.status='선택 후 행운의 7 '+(g.sevens+1)+' / 3개'
 if(k==='quantum'&&!ess)p.status='지나친 후보 '+(g.missed?.length||0)+'종'
 const income={ball:1,horseshoe:2,bowling:3,clover:4}[k]
 if(income){
  p.status=ess?'기간 전체 지급액 60코인':'남은 '+g.left+'스핀 동안 최대 +'+g.left*income
  p.notes.push(ess?'매 스핀 자동 지급합니다. '+(60/income)+'스핀을 모두 채우면 소모됩니다.':'슬롯 배치와 무관하게 매 스핀 지급합니다. 같은 아이템을 여러 개 보유하면 각각 지급합니다.')
 }
 if(k==='portal'&&!ess)p.status+=' · 현재 매 스핀 +'+Math.floor(countLost(g)/8)
 if(k==='lemon')p.notes.push('빈칸은 정산 시점의 슬롯 기준입니다. 스핀 중 생성된 심볼이 빈칸을 채우면 보상이 줄어들 수 있습니다.')
 if(ess&&['papers','lunchbox'].includes(k))p.status='획득 후 새로 추가한 '+(k==='papers'?'동물':'음식·음료')+'만 집계'
 if(ess&&k==='coop')p.status='달걀 부화와 병아리 성장이 같은 스핀에 필요'
 if(k==='map'&&ess)p.products=['mega','key']
 if(k==='compost')p.products=['seed']
 if(k==='lefty'&&!ess)p.products=['fluff']
 if(k==='pan')p.products=['omelet']
 if(!ess&&gifts[k])p.products=members(gifts[k])
 if(ess&&['papers','lunchbox','pick','happy','lockpick','mobius','voidParty','belt','grave','machine','barrel','carton','tank','coinString','flush','lint'].includes(k))p.notes.push('획득 이후 발생한 사건만 누적합니다. 지금 가진 심볼은 앞으로 조건을 채울 수 있는 대상입니다.')
 if(!ess&&d.active)p.notes.push('보관함의 아이템 탭에서 조건을 확인하고 직접 사용할 수 있습니다.')
 if(!ess&&g.items.includes(k))p.notes.push('같은 아이템을 '+g.items.filter(x=>x===k).length+'개 보유 중입니다. 같은 종류는 켜기와 끄기를 공유합니다.')
 if(ess){
  if(!g.prints.includes('toggle'))p.notes.push('보관함에서 정수를 켜거나 끌 수 있습니다. 발동한 영구 효과는 이번 게임이 끝날 때까지 유지됩니다.')
  if(on(g,'popsicle')||active(g,'popsicle')&&k!=='popsicle')p.notes.push('보유한 아이스바 효과로 정수가 추가로 발동할 수 있습니다.')
 }
 if(!ess&&g.prints.includes(k))p.warning='집주인 특약 · '+fine[k]
 return p
}

export function guideFor(g,kind,k,edges,explore=false){
 const counts={}
 for(const s of g.bag)counts[s.k]=(counts[s.k]||0)+1
 const d=db[kind][k],symbol=kind==='symbol'
 const links=symbol?partnerList(g,k,counts,edges||relations(g),explore):equipment(g,kind,k,counts)
 links.sort((a,b)=>Number(!a.n)-Number(!b.n)||a.priority-b.priority||b.n-a.n||a.k.localeCompare(b.k))
 const held=links.filter(x=>x.n),missing=links.filter(x=>!x.n)
 const support=symbol?ownedEffects(g,k):[]
 const info=context(g,kind,k,counts)
 const r=symbol?rank(g,k):kind==='ess'?4:d.r
 return {kind,k,d,r,held,missing,support,counts,desc:explanation(kind,k),...info}
}
const rich=s=>s.replace(/(×[0-9.]+[0-9]|×\d|[+−]\d+(?:%p)?|\d+%p?)/g,'<b class="number">$1</b>')
const kindName=m=>m.kind==='symbol'?tiers[m.r]+' 심볼':m.kind==='ess'?'정수':tiers[m.r]+(m.d.active?' 사용 아이템':' 아이템')
const chip=(icon,k,n,dim=false)=>'<span class="partner'+(dim?' absent':'')+'" title="'+label(k)+(n?' · '+n+'개 보유':' · 미보유')+'" aria-label="'+label(k)+(n?' '+n+'개 보유':' 미보유')+'">'+icon(S[k].icon)+(n?'<b>'+n+'개</b>':'')+'</span>'
function strip(m,icon){
 const owned=m.held.length>0,gear=m.support.filter(x=>!x.off)
 const candidates=owned?m.held:gear.length?[]:m.missing
 const icons=candidates.slice(0,4).map((x,i)=>{
  const held=chip(icon,x.k,x.n,!owned)
  if(!x.via||i)return held
  const via='<span class="partner" title="중간 심볼 · '+label(x.via)+'">'+icon(S[x.via].icon)+'</span>'
  return x.producer?held+' → '+via:via+' → '+held
 }).join('')
 const gearIcons=!owned&&gear.length?gear.slice(0,4).map(x=>'<span class="partner" title="'+x.name+'">'+icon(x.icon)+'</span>').join(''):''
 const rest=Math.max(0,(candidates.length||gear.length||m.products?.length||0)-4)
 const needed=owned&&m.needed?.length?'<span class="needed">필요 '+m.needed.map(id=>chip(icon,id,0,true)).join('')+'</span>':''
 const title=owned?(m.held[0].via?'간접 조합':m.kind==='ess'&&['papers','lunchbox'].includes(m.k)?'해당 종류':'보유 조합'):gearIcons?'보유 효과':icons?'조합 예시':m.products?.length?'생성 대상':''
 const products=!icons&&!gearIcons&&m.products?.length?m.products.slice(0,4).map(k=>'<span class="partner" title="'+label(k)+'">'+icon(S[k].icon)+'</span>').join(''):''
 return '<span class="partners '+(owned||gearIcons?'matched':'')+'">'+title+icons+gearIcons+products+(rest?' +'+rest:'')+needed+'</span>'
}
function headline(m){
 if(m.warning)return m.warning
 if(m.status)return m.status
 const h=m.held[0]
 if(h&&(m.kind==='symbol'||h.priority))return h.why[0]
 if(h&&!h.priority){
  const direct=m.held.filter(x=>!x.priority)
  return '보유 대상 '+direct.reduce((n,x)=>n+x.n,0)+'개 · '+direct.slice(0,3).map(x=>label(x.k)).join(' · ')+(direct.length>3?' 외 '+(direct.length-3)+'종':'')
 }
 const effect=m.support.find(x=>!x.off)
 if(effect)return effect.name+' · '+effect.desc
 return ''
}
export function choiceCards(g,icon){
 const edges=g.phase==='symbol'?relations(g):null
 return g.offers.map((k,i)=>{
  const m=guideFor(g,g.phase,k,edges),d=m.d,h=headline(m)
  const base=m.kind==='symbol'?'<span class="basePay" title="기본 지급액">'+icon(0)+payKey(k)+'</span>':''
  const progress=m.progress?'<span class="needBar"><i style="width:'+Math.min(100,100*m.progress.n/m.progress.need)+'%"></i></span>':''
  return '<article class="offer r'+m.r+'" data-links="'+m.held.map(x=>x.k).join(' ')+'">'+
   '<button class="take" data-a="choose" data-v="'+k+'"><span class="portrait">'+icon(d.icon)+'</span><span class="offerText"><span class="offerTop">'+kindName(m)+base+(i<3?'<kbd>'+(i+1)+'</kbd>':'')+'</span><strong>'+d.name+'</strong><span class="rule">'+rich(m.desc)+'</span></span></button>'+
   '<button class="inspect" data-a="inspect" data-v="'+k+'" aria-label="'+d.name+' 효과와 보유 조합 상세">'+
   (h?'<span class="matchNote'+(m.warning||m.held[0]?.warning?' caution':'')+'">'+rich(h)+'</span>':'')+progress+
   '<span class="strip">'+strip(m,icon)+'<span class="more">효과 상세 ›</span></span></button>'+
   // Touch has no hover: this shows the same partner glow on the reels.
   (m.held.length?'<button class="seeBoard" data-a="seeBoard" data-v="'+k+'" aria-label="'+d.name+'과 조합되는 심볼을 슬롯에서 보기"><span aria-hidden="true">◎</span><span>판에서</span></button>':'')+'</article>'
 }).join('')
}

export function guideHTML(g,kind,k,icon){
 const m=guideFor(g,kind,k)
 const section=(title,body)=>body?'<h3>'+title+'</h3>'+body:''
 const tiles=(ids,showCount=true)=>'<div class="guideTiles">'+ids.map(id=>'<span title="'+S[id].desc+'">'+icon(S[id].icon)+label(id)+(showCount&&m.counts[id]?' <b>'+m.counts[id]+'개</b>':'')+'</span>').join('')+'</div>'
 function partners(list){
  if(!list.length)return ''
  const rows=list.filter(x=>kind==='symbol'||x.priority)
  const direct=list.filter(x=>!rows.includes(x))
  return (direct.length?tiles(direct.map(x=>x.k)):'')+rows.map(x=>'<div class="guidePair">'+icon(S[x.k].icon)+'<div><b>'+label(x.k)+(x.n?' '+x.n+'개':'')+'</b>'+x.why.map(t=>'<p class="'+(x.warning?'caution':'')+'">'+rich(t)+'</p>').join('')+'</div></div>').join('')
 }
 const support=m.support.map(x=>'<div class="guidePair">'+icon(x.icon)+'<div><small>'+x.type+(x.off?' · 꺼짐':'')+'</small><b>'+x.name+'</b><p>'+rich(x.desc)+'</p></div></div>').join('')
 const base=kind==='symbol'?' · 기본 지급 '+payKey(k)+'코인':''
 return '<div class="guideHero r'+m.r+'"><span class="portrait">'+icon(m.d.icon)+'</span><div><small>'+kindName(m)+base+'</small><b>'+m.d.name+'</b><small>'+(m.d.en||'')+'</small></div></div>'+
  '<p class="guideRule">'+rich(m.desc)+'</p>'+
  (m.warning?'<p class="caution">'+m.warning+'</p>':'')+(m.status?'<p class="guideStatus">'+m.status+'</p>':'')+
  m.notes.map(t=>'<p>'+t+'</p>').join('')+
  section(kind==='ess'&&['papers','lunchbox'].includes(k)?'해당 종류의 보유 심볼':'보유 심볼과의 조합',partners(m.held))+
  section('보유 아이템과 정수',support)+
  section(kind==='item'?'추가 가능한 심볼':'생성·변신 대상',m.products?.length?tiles(m.products):'')+
  (m.missing.length?'<details class="future" '+(!m.held.length?'open':'')+'><summary>미보유 관련 심볼 '+m.missing.length+'종</summary>'+partners(m.missing)+'</details>':'')+
  '<p class="guideFoot">수량은 보관함 전체 기준입니다. '+(g.prints.includes('vertical')?'현재 특약으로 바로 위아래 칸은 인접하지 않습니다.':singleTurn)+' 파괴와 제거는 서로 다른 효과를 발동합니다.</p>'+
  '<div class="guideActions"><button data-a="close">후보 비교</button><button class="mint" data-a="choose" data-v="'+k+'">'+m.d.name+' 선택</button></div>'
}
