import {S,I,E,is} from './landlord-data.mjs'
import {pepper} from './landlord-items.mjs'
import {active,fire,hit,power,added,spent,credit,locked,tokenCost,on,quantity,reserves,spendItem,ticks} from './landlord-effects.mjs'
import {resolve} from './landlord-spin.mjs'
export const rents=[25,50,100,150,225,300,350,425,575,625,675,777]
export const turns=n=>Math.min(10,5+Math.floor((n-1)/2))
export const due=(g,n=g.paid+1)=>n>12?1000+(n-13)*500:rents[n-1]+(g.floor>=({7:2,8:3,9:18,10:6,11:8}[n]??99)?25:0)
export const floors=['기본 계약','7회 월세 +25','8회 월세 +25','우편 제거 토큰 −1','꽝 1개로 시작','10회 월세 +25','꽝 2개로 시작 · 정수 해금','11회 월세 +25','우편 다시 뽑기 −1','25스핀마다 꽝 추가 · 집주인전','집주인 체력 1,000','꽝 3개로 시작','집주인 체력 1,500','20스핀마다 꽝 추가','강화된 특약','우편 정수 토큰 −1','특약 2배','9회 월세 +25','15스핀마다 꽝 추가','특약 3배']
// Fine Print mods distinguish a static type from a randomly selected owned
// group member. Keep resolved keys stable for older saves and for the ledger.
export const fine={toggle:'아이템 전환 금지',vertical:'바로 위아래는 인접하지 않음',debit:'차감 심볼 비용 +1',fewer:'심볼 후보 −1',luck:'행운 ÷2.5',rerollCost:'다시 뽑기 비용 +1',removeCost:'제거 비용 +1',dud:'꽝 1개 추가',hex:'파괴의 저주 1개 추가',legend:'전설 심볼 −1'}
const families=Object.keys(fine).map(id=>({id,targets:[{key:id}],hard:['vertical','debit','fewer','toggle','removeCost','rerollCost'].includes(id)}))
function family(id,list,label,key=k=>'penalty-'+k,items=false){
 const targets=list.split(' ').map(k=>{
  const code=key(k)
  fine[code]=(items?I:S)[k].name+' '+label
  return {key:code,k}
 })
 families.push({id,targets,items})
}
family('hexChance','steal destroy drain empty hoard midas','발동 확률 ×2',k=>k+'Twice')
family('payout','gift rich gambler thief target box safe chest mega seven','파괴 보상 −10',k=>['gambler','rich','mega'].includes(k)?'penalty-'+k:'loot-'+k)
family('chest','box safe chest mega','파괴 금지',k=>k+'Lock')
family('spirit','urn bigUrn tomb','파괴 시 영혼 −1')
family('slow','owl magpie snail sloth turtle robin','지급 주기 +1')
family('chance','oyster chick egg chicken goose cow hive tomb bar','확률 효과 금지',k=>k+'Stop')
family('ore','ore bigOre','보석 생성 금지',k=>k+'Stop')
family('pepper',Object.keys(I).filter(pepper).join(' '),'지급 −1',k=>k,true)
family('scale','dove diver fruitLady geo pirate amethyst pear','수익 절반')
family('pair','gem melon','−1')
family('suit','heart spade club diamondSuit','−1')
family('void','voidGem voidFruit voidBeast','제거·파괴 금지',k=>k==='voidGem'?'voidLock':k+'Lock')
family('capsule','buff money lucky item remove reroll time tedium essence hustle','효과 무효',k=>k+'Stop')
for(const k of ['die','ninja','eldritch'])family(k,k,'−1')
family('five','five','−2')
for(const k of ['dwarf','monkey'])family(k,k,'수익 절반')
family('seed','seed','성장 불가')
family('coin','coin','제거·파괴 금지',()=>'lock')
family('egg','egg','제거·파괴 금지',()=>'eggLock')
family('guillotine','guillotine','효과 무효',k=>k,true)
export const printFamilies=families.length
export function eligiblePrints(g){
 const symbols=new Set(g.bag.map(s=>s.k)),items=new Set(g.items)
 return families.flatMap(f=>{
  if(f.hard&&g.floor<15||f.targets.some(t=>g.prints.includes(t.key)))return []
  const keys=f.targets.filter(t=>!t.k||(f.items?items:symbols).has(t.k)).map(t=>t.key)
  return keys.length?[keys]:[]
 })
}
export const freeRent=g=>!!(g.defeated&&g.endless&&!g.classic)
export function rand(g){
 let x=g.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;g.rng=x>>>0;return g.rng/4294967296
}
export const pick=(g,a)=>a[Math.floor(rand(g)*a.length)]
export function shuffle(g,a){
 a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand(g)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
export const has=on
export function add(g,k){
 if(k==='highlander'&&g.bag.some(s=>s.k===k))return
 const s={k,id:++g.serial,age:0,plus:0,hits:0};g.bag.push(s);added(g,k);return s
}
export function grant(g,k){
 if(!k)return
 if(g.items.includes(k))reserves(g,k).push({since:g.turn,saved:0})
 else g.since[k]=g.turn
 g.items.push(k)
 if(k==='luckySeven')g.sevens++
}
export function fresh(floor=1,seed=Date.now(),meta={}){
 const g={floor,seed,rng:(seed>>>0)||1,serial:0,bag:[],items:[],off:[],since:{},ess:[],perks:[],dead:[],lost:{},removed:{},board:Array(20).fill(null),log:[],mail:[],queue:[],offers:[],phase:'spin',turn:0,paid:0,left:5,cash:1,earned:0,best:0,reroll:0,remove:0,tokens:0,bank:0,sevens:0,luck:1,prints:[],boss:null,won:false,essOK:floor>=7||meta.max>=7||meta.wins>=7,bossOK:floor>=10||meta.max>=11||meta.wins>=10}
 ;['coin','cherry','cat','flower','pearl',...Array(floor>=12?3:floor>=7?2:floor>=5?1:0).fill('dud')].forEach((k,i)=>{const s=add(g,k);g.board[[1,8,12,16,4,5,14,18][i]]={...s,notes:[]}})
 g.mail.push('집주인 · 입주를 환영합니다. 5스핀 뒤 첫 월세 25코인을 받겠습니다.')
 return g
}
export function forget(g,s,removed){
 const k=s.k,counts=removed?g.removed:g.lost
 counts[k]=(counts[k]||0)+1
 g.bag=g.bag.filter(b=>b.id!==s.id)
 if(!removed){if(!g.dead.includes(k)&&k!=='time')g.dead.push(k);return}
 if(k==='jelly')g.remove++
 if(k==='puffer')g.reroll++
 if(k==='sand')credit(g,10,'모래 달러')
 if(k==='oyster')add(g,'pearl')
}
export function removable(g,s){return g.remove>=tokenCost(g,'remove')&&s&&s.k!=='dud'&&!g.prints.includes('block')&&!locked(g,s.k)&&!['lost','won','swap'].includes(g.phase)}
export function remove(g,id){
 const s=g.bag.find(x=>x.id===id);if(!removable(g,s))return
 g.remove-=tokenCost(g,'remove');spent(g,'remove');forget(g,s,true)
 const cell=g.board.find(x=>x?.id===id);if(cell)cell.gone=true
}
const odds=[[0,0,0],[10,0,0],[20,1,0],[25,1,0],[29,1.5,.5],[30,1.5,.5]]
// Allocate probability from the highest tier down. Luck boosts non-common
// symbols only. A guaranteed minimum redirects all lower mass to that tier.
export function distribution(g,min=0,item=false){
 const base=item&&g.paid>=6?[35,3.5,1.5]:odds[Math.min(5,g.paid)]
 const luck=item?1:Math.max(0,g.luck)
 const weights=[0,0,0,0]
 let remaining=100
 for(let r=3;r>min;r--){
  weights[r]=Math.min(remaining,base[r-1]?base[r-1]*luck:0)
  remaining-=weights[r]
 }
 weights[min]=remaining
 return weights
}
export function rarity(g,min=0,item=false){
 const weights=distribution(g,min,item)
 let roll=100*rand(g)
 for(let r=3;r>0;r--){if(roll<weights[r])return r;roll-=weights[r]}
 return 0
}
export function rank(g,k){
 if(has(g,'flush')&&is(k,'suits')||has(g,'rainCloud')&&k==='rain'||has(g,'voidParty')&&k.startsWith('void')||power(g,'luckySeven')&&k==='seven')return 0
 if(has(g,'humor')&&k==='comic')return 1
 return S[k].r
}
export function randomItem(g,r=0){
 const all=Object.values(I).filter(x=>x.r===r&&(g.essOK||!['washer','popsicle'].includes(x.id)))
 const fresh=all.filter(x=>!g.items.includes(x.id))
 return pick(g,fresh.length?fresh:all)?.id||'ball'
}
export function offer(g){
 const {kind,bonus,group}=g.current
 g.phase=kind;g.offers=[]
 const symbol=kind==='symbol',item=kind==='item'
 let all=Object.values(symbol?S:item?I:E).filter(x=>{
  if(symbol)return x.r<4&&(!group||is(x.id,group))&&(!g.current.history||g.missed?.includes(x.id))&&(x.id!=='essence'||g.essOK)&&(x.id!=='highlander'||!g.bag.some(b=>b.k===x.id))
  if(item)return (g.essOK||!['washer','popsicle'].includes(x.id))&&(!g.current.peppers||pepper(x.id))
  return !g.ess.some(e=>e.k===x.id)
 })
 const size=symbol?Math.max(1,3-quantity(g,'mirror')-Number(!!active(g,'mirror'))-Number(g.prints.includes('fewer'))+17*ticks(g,'credit',7)+(g.creditBonus||0)):3
 for(let i=0;i<size&&all.length;i++){
  let min=bonus?(g.paid>=10||i<(g.paid===9?2:g.paid>=6?1:0)?2:1):0
  if(symbol&&(g.allRare||i<Number(g.lucky||0)))min=2
  if(symbol&&i===0&&g.legend)min=3
  if(item&&i===0)min=g.current.min||0
  const r=g.current.tier??(kind==='ess'?4:symbol&&i>=size-Number(g.common||0)&&!min?0:rarity(g,min,item))
  const dist=x=>{
   const t=symbol?rank(g,x.id):x.r
   return Math.abs(t-r)+(t<min?10:0)+(item&&g.items.includes(x.id)?0.5:0)
  }
  const d=Math.min(...all.map(dist)),x=pick(g,all.filter(a=>dist(a)===d))
  g.offers.push(x.id);all=all.filter(a=>a!==x)
 }
 if(!g.offers.length)next(g)
}
function missed(g,k){g.missed=[...new Set([...(g.missed||[]),...g.offers.filter(x=>x!==k)])]}
function next(g){
 g.offers=[];g.current=g.queue.shift()||null
 if(!g.current){g.phase=g.cash<1?'lost':'spin';if(g.phase==='lost')g.reason='다음 스핀 비용이 없습니다.';return}
 if(g.current.kind==='symbol'&&g.skip){g.skip=g.must=g.lucky=g.common=g.legend=false;g.creditBonus=0;return next(g)}
 offer(g)
}
export function reroll(g){if(g.phase==='symbol'&&g.reroll>=tokenCost(g,'reroll')){missed(g);g.reroll-=tokenCost(g,'reroll');spent(g,'reroll');offer(g)}}
export function choose(g,k){
 if(!['symbol','item','ess'].includes(g.phase)|| (k?!g.offers.includes(k):g.phase==='symbol'&&g.must))return
 if(g.phase==='symbol'){
  missed(g,k)
  if(k){
   add(g,k)
   for(const [id,n,v] of [['bomb1',2,1],['bomb2',4,2],['bomb3',8,4]])if(hit(g,id,1,n))g.remove+=v
   if(hit(g,'mirror',1,7))credit(g,77,'거울 정수')
   if(hit(g,'quantum',1,3))grant(g,randomItem(g))
   hit(g,'frozen',1,5)
  }else{
   if(has(g,'pepperPink'))g.cash+=(2-Number(g.prints.includes('pepperPink')))*quantity(g,'pepperPink')
   if(fire(g,'pepperPink'))g.cash+=20
  }
  g.must=g.lucky=g.common=g.allRare=g.legend=false;g.creditBonus=0
 }else if(k){
  if(g.phase==='item')grant(g,k)
  else g.ess.push({k,age:0})
 }else if(g.phase==='item'&&fire(g,'ramen'))g.queue.unshift({kind:'item'},{kind:'item'})
 next(g)
}
export function usable(g,k){
 if(!I[k]?.active||!has(g,k))return false
 if(['map','redSuits','blackSuits'].includes(k)&&g.turn-g.since[k]<(k==='map'?20:7))return false
 if(k==='quantum'&&(!g.missed?.length||g.phase!=='spin'))return false
 if(k==='deal'||k==='coffee')return g.phase==='rent'&&(k==='deal'||g.cash<due(g))
 return g.phase==='spin'||g.phase==='rent'&&!['bomb1','bomb2','bomb3','papers','lunchbox','oreBox','pack'].includes(k)
}
export function use(g,k){
 if(!usable(g,k))return
 const count={bomb1:2,bomb2:4,bomb3:8,papers:3,lunchbox:3,oreBox:3,quantum:9}[k]
 if(count&&g.phase!=='spin')return
 const saved=spendItem(g,k)
 if(k==='jar')g.cash+=3*saved
 if(k==='map'){add(g,'chest');add(g,'key')}
 if(k==='redSuits'){add(g,'heart');add(g,'diamondSuit')}
 if(k==='blackSuits'){add(g,'club');add(g,'spade')}
 if(k==='bank')g.cash+=Math.floor(2.5*saved)
 if(k==='coffee'){g.left=1;g.phase='spin'}
 if(k==='deal'){for(let j=0;j<6;j++)add(g,'dud');g.cash+=due(g);pay(g)}
 if(k==='bears')for(let j=0;j<3;j++)add(g,'bear')
 if(k==='pack'){g.queue=[0,0,0,0,1,1,1,2].map(tier=>({kind:'symbol',tier}));next(g)}
 if(k==='ticket')g.reroll+=3
 if(k==='eraser')g.remove+=3
 if(k==='milkBottle'||k==='barrel')for(let i=0;i<(k==='barrel'?7:3);i++)add(g,k==='barrel'?'dwarf':'milk')
 if(count){for(let i=0;i<count;i++)g.queue.push({kind:'symbol',history:k==='quantum',group:{papers:'animals',lunchbox:'food',oreBox:'gems'}[k]});next(g)}
}
export function rest(g,ess=false){
 const n=ess?2:1
 if(g.phase!=='spin'||g.left!==n||freeRent(g)||!(ess?active(g,'pillow'):has(g,'pillow')))return
 if(ess)fire(g,'pillow')
 g.itemMin=ess?3:2;g.left=0;g.phase='rent'
}
function clause(g){
 const batch=[]
 for(let i=0;i<(g.floor>=20?3:g.floor>=17?2:1);i++){
  const choices=eligiblePrints(g)
  if(!choices.length)break
  const k=pick(g,pick(g,choices))
  g.prints.push(k);batch.push(fine[k])
  if(k==='dud'||k==='hex')add(g,k==='hex'?'destroy':k)
 }
 if(batch.length){
  const msg='집주인 특약 · '+batch.join(' / ')
  g.mail.push(msg);g.log.push(msg)
 }
}
// The nine nonlethal damage thresholds are inferred from observed play.
// Compare by multiplication so a hit landing exactly on a threshold counts.
export function damageBoss(g,total){
 const b=g.boss
 b.hp=Math.max(0,b.hp-Math.max(0,total))
 const steps=b.steps||4
 while(b.hp>0&&b.threshold>0&&b.hp*steps<=b.max*b.threshold){
  clause(g);b.threshold--
 }
}
function win(g){g.won=true;g.phase='won'}
export function spin(g){
 if(g.phase!=='spin'||g.left<=0)return
 if(g.cash<1){g.phase='lost';g.reason='스핀 비용이 없습니다.';return}
 g.spinCash=g.cash;g.film=null;g.turn++;g.left--;g.log=[];g.cash--;g.resolving=true;g.side=0;g.pre=0;g.doubled=[];g.doubleRows=[]
 for(const k of new Set(g.items))if(g.off.includes(k)){for(const x of reserves(g,k))x.since++;g.since[k]++}
 for(const e of g.ess)if(active(g,e.k))e.age++
 const take=(list)=>g.bag.filter(s=>is(s.k,list)&&!locked(g,s.k))
 for(const [id,list,rate,limit] of [['barrel','dwarf',17,7],['carton','egg',12,12],['tank','fish',10,10],['coinString','coin',10,10],['lint','fluff',20,6],['flush','suits',20,5]]){
  if(!active(g,id))continue
  const taken=take(list)
  for(const s of taken)forget(g,s,true)
  credit(g,rate*taken.length,E[id].name)
  hit(g,id,taken.length,limit)
 }
 for(const [id,list,rate] of [['coinString','coin',3],['lint','fluff',12],['flush','suits',12],['carton','egg',0],['tank','fish',0]]){
  if(!has(g,id))continue
  const taken=take(list)
  if(!taken.length)continue
  for(const s of taken)forget(g,s,true)
  g[id+'Count']=(g[id+'Count']||0)+taken.length
  const value=rate*taken.length*quantity(g,id)
  g.pre+=value;g.log.push(I[id].name+' · '+taken.length+'개 보관 또는 제거 +'+value)
 }
 if(has(g,'quigley')||power(g,'quigley'))for(const s of take('dog'))s.k='wolf'
 const pool=[...g.bag];while(pool.length<20)pool.push(null)
 const slots=shuffle(g,pool).slice(0,20)
 g.canSwap=!!(has(g,'swap')||active(g,'swap'))
 g.oilLeft=Math.max(Number(!!active(g,'oilCan')),ticks(g,'oilCan',5))
 g.canOil=g.oilLeft>0
 if(g.canSwap||g.canOil){
  g.phase='swap';g.selected=null;g.board=slots.map(s=>s&&({...s,notes:[]}));return
 }
 settle(g,slots)
}
function finishBoard(g){
 g.selected=null
 settle(g,g.board.map(x=>x?g.bag.find(s=>s.id===x.id):null))
}
export function respin(g,col){
 if(g.phase!=='swap'||!g.canOil||!Number.isInteger(col)||col<0||col>4)return
 const keep=new Set(g.board.filter((s,i)=>s&&i%5!==col).map(s=>s.id))
 const pool=g.bag.filter(s=>!keep.has(s.id))
 const blanks=Math.max(0,20-g.bag.length)-g.board.filter((s,i)=>!s&&i%5!==col).length
 for(let i=0;i<blanks;i++)pool.push(null)
 const next=shuffle(g,pool)
 for(let i=0;i<4;i++){
  const s=next[i];g.board[col+5*i]=s&&{...s,notes:[]}
  if(s)g.doubled.push(s.id)
 }
 hit(g,'oilCan',1,7);g.oilLeft=(g.oilLeft||1)-1;g.canOil=g.oilLeft>0;g.selected=null
 if(!g.canSwap&&!g.canOil)finishBoard(g)
}
export function swap(g,i=null){
 if(g.phase!=='swap')return
 if(i===null)return finishBoard(g)
 if(g.canSwap===false||!Number.isInteger(i)||i<0||i>=20)return
 if(g.selected===null){g.selected=i;return}
 if(i===g.selected){g.selected=null;return}
 if(active(g,'swap')){
  g.doubled??=[]
  for(const s of [g.board[i],g.board[g.selected]])if(s)g.doubled.push(s.id)
  hit(g,'swap',1,7)
 }
 ;[g.board[i],g.board[g.selected]]=[g.board[g.selected],g.board[i]]
 g.selected=null;g.canSwap=false
 if(!g.canOil)finishBoard(g)
}
function settle(g,slots){
 const total=resolve(g,slots)
 g.resolving=false;g.side=0;g.cash+=total;g.earned+=total;g.best=Math.max(g.best,total);g.last=total
 if(g.floor>=10&&g.paid<12&&g.turn%(g.floor>=19?15:g.floor>=14?20:25)===0){add(g,'dud');g.log.push('층 규칙 · 꽝 추가')}
 if(active(g,'guillotine')&&g.cash>=1e9){g.phase='lost';g.reason='단두대 정수 발동 · 10억 코인에 도달했습니다.';return}
 if(g.boss){
  const b=g.boss;damageBoss(g,total)
  if(!b.hp){g.boss=null;g.defeated=true;g.prints=[];g.mail.push('집주인 격퇴 · 무한 모드에서 월세가 면제됩니다.');g.queue.push({kind:'symbol'});return win(g)}
 }
 if(active(g,'frozen'))g.queue.push({kind:'symbol'})
 for(let i=ticks(g,'frozen',2);i>0;i--)g.queue.push({kind:'symbol'})
 if(!g.left&&fire(g,'coffee'))g.left=2
 if(!g.left&&freeRent(g))return payCycle(g,0)
 if(!g.left){if(g.cash<due(g)&&fire(g,'deal'))g.cash+=33;g.phase='rent';return}
 g.queue.push({kind:'symbol'});next(g)
}
export function pay(g){
 if(g.phase!=='rent')return
 const cost=due(g)
 if(g.cash<cost){
  if(!has(g,'insurance')){g.phase='lost';return}
  g.items.splice(g.items.indexOf('insurance'),1);g.cash=cost
 }
 payCycle(g,cost)
}
function payCycle(g,cost){
 g.cash=Math.max(1,g.cash-cost)+(has(g,'tax')?10:0);g.paid++
 g.mail.push(cost?g.paid+'회 월세 '+cost+' 납부 완료.':'무한 모드 · 월세 없이 보상을 받습니다.')
 g.left=turns(g.paid+1)+(has(g,'clock')?1:0)
 while(g.tokens>0){g.queue.push({kind:'ess'});g.tokens--}
 if(g.paid>=3&&g.paid%2===1){
  const a=g.floor>=4?1:2,b=g.floor>=9?1:2,c=g.essOK?(g.floor>=16?1:2):0
  g.remove+=a;g.reroll+=b;g.tokens+=c
  g.mail.push('세입자 연대 · 제거 +'+a+' / 다시 뽑기 +'+b+(c?' / 다음 납부에 쓸 정수 토큰 +'+c:''))
 }
 g.queue.push({kind:'symbol',bonus:true},{kind:'item',min:g.itemMin||0});g.itemMin=0
 if(fire(g,'chili'))g.queue.push({kind:'item',peppers:true})
 for(let i=quantity(g,'ramen');i>0;i--)g.queue.push({kind:'item'})
 if(g.paid===12){
  if(!g.bossOK)return win(g)
  const max=g.floor>=13?1500:g.floor>=11?1000:750
  g.boss={max,hp:max,steps:10,threshold:9};g.mail.push('집주인전 · 월세를 계속 내면서 스핀 수익으로 집주인의 체력을 모두 깎으세요. 체력이 10%씩 줄 때마다 특약이 추가됩니다.')
 }
 next(g)
}
export function endless(g,classic=false){if(g.phase==='won'){g.endless=true;g.classic=classic;if(!g.left&&freeRent(g))payCycle(g,0);else if(!g.left)g.phase='rent';else next(g)}}
