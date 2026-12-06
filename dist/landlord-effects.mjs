import {E,is} from './landlord-data.mjs'
export const active=(g,k)=>!g.off.includes('e:'+k)&&g.ess.find(e=>e.k===k)
export const power=(g,k)=>g.perks.filter(x=>x===k).length
export const on=(g,k)=>g.items.includes(k)&&!g.off.includes(k)
// The first copy retains the old save fields. Later copies keep their own
// acquisition turn and deposits. Missing per-copy history uses the oldest age.
export const quantity=(g,k)=>g.off.includes(k)?0:g.items.reduce((n,x)=>n+Number(x===k),0)
export function reserves(g,k){
 const extra=((g.copies??={})[k]??=[])
 const n=g.items.filter(x=>x===k).length
 while(extra.length<n-1)extra.push({since:g.since[k],saved:0})
 return extra
}
export function ages(g,k){
 if(!g.items.includes(k))return []
 return [g.since[k],...reserves(g,k).map(x=>x.since)].map(t=>g.turn-t)
}
export const ticks=(g,k,p)=>on(g,k)?ages(g,k).filter(n=>n>0&&n%p===0).length:0
export function deposit(g,k,n){
 if(!on(g,k))return 0
 g[k]=(g[k]||0)+n
 const extra=reserves(g,k)
 for(const x of extra)x.saved+=n
 return n*(1+extra.length)
}
export function spendItem(g,k){
 const i=g.items.indexOf(k)
 if(i<0)return 0
 const saved=g[k]||0,next=reserves(g,k).shift()
 g.items.splice(i,1)
 if(next)g.since[k]=next.since
 if(k==='bank'||k==='jar')g[k]=next?.saved||0
 return saved
}
export const countLost=g=>Object.values(g.lost).reduce((a,b)=>a+b,0)
export const locked=(g,k)=>g.prints.includes(({coin:'lock',egg:'eggLock',voidGem:'voidLock',voidFruit:'voidFruitLock',voidBeast:'voidBeastLock'})[k])
export const tokenCost=(g,k)=>1+Number(g.prints.includes(k+'Cost'))
export const timed='coal fossil gift golem doll doll2 doll3 doll4'
export const periodic='owl magpie snail sloth turtle robin'
export const living=k=>k!=='rich'&&is(k,'animals people golem eldritch')
export const duplicateKinds=g=>new Set(g.bag.filter((s,i,a)=>a.findIndex(t=>t.k===s.k)!==i).map(s=>s.k)).size
// All triggers, including actions between spins, share the same charge accounting.
export function fire(g,k,permanent=false){
 const e=active(g,k)
 if(!e)return false
 if(permanent)g.perks.push(k)
 g.log.push(E[k].name+' 발동')
 const ice=k!=='popsicle'&&active(g,'popsicle')
 const limit=1+quantity(g,'popsicle')+Number(e.bonusLife||0)+Number(!!ice)
 if((e.uses||0)+1<limit){
  e.uses=(e.uses||0)+1;e.n=0;e.age=0
  if(ice){g.log.push(E.popsicle.name+' 발동');g.ess=g.ess.filter(t=>t!==ice);e.bonusLife=Number(e.bonusLife||0)+1}
 }else g.ess=g.ess.filter(t=>t!==e)
 return true
}
export function hit(g,k,n,limit,permanent=false){
 const e=active(g,k);if(!e)return false
 e.n=(e.n||0)+n
 return e.n>=limit&&fire(g,k,permanent)
}
export function credit(g,n,label){
 if(!n)return
 if(g.resolving)g.side=(g.side||0)+n
 else g.cash+=n
 g.log.push(label+' '+(n>0?'+':'')+n)
}
export function added(g,k){
 if(on(g,'brown'))credit(g,Number(!g.prints.includes('brown'))*quantity(g,'brown'),'갈색 후추')
 if(fire(g,'brown'))credit(g,10,'갈색 후추 정수')
 if(is(k,'animals')&&hit(g,'papers',1,7))credit(g,77,'입양 서류 정수')
 if(is(k,'food')&&hit(g,'lunchbox',1,7))credit(g,33,'도시락 정수')
}
export function spent(g,k){
 const id=k==='remove'?'gray':'lime'
 if(on(g,id))credit(g,(6-Number(g.prints.includes(id)))*quantity(g,id),'토큰 사용')
 if(fire(g,id))credit(g,30,'토큰 사용 정수')
}
export const boardPerks=[
 ['ace','suits',4,1],['blackSuits','black',4,1],['redSuits','red',4,1],
 ['kyle','ore bigOre pebble',3,2],['nori','rabbit fluff',4,0,1.5],
 ['blackCat','cat',13,0,13],['cloth','gems',5,0,2],['katana','ninja',2,3],
 ['fruitBasket','fruit',5,0,2],['bears','bear',3,1],['ritual','cult hex witch',6,0,2],
 ['triple','coin',3,2],['anthro','people',9,0,1.5],['holy','hex',6,0,2],
 ['undertaker','spirit',4,2],['ricky','banana peel',3,2],['luckyCat','cat',3,0]
]
export const otherPerks=[
 ['bird','birds',2],['anvil','dwarf',0,1.5],['pan','omelet',0,3],['happy','beer wine martini',0,1.5],
 ['jack','candy kid',0,1.5],['maxwell','bear',0,1.5],['ninjaMouse','ninja mouse',2],
 ['oswald','monkey',0,2],['pizzaCat','cat',0,1.5],['quigley','wolf',2],['rainCloud','rain flower',1],
 ['race','rabbit turtle',2],['humor','banana peel dog monkey kid joker',2],
 ['coop','egg chick chicken goldEgg',4],['clear','sun moon',0,2],['catCopy','cat',0,1.5],
 ['mobius','loop',0,1.5],['voidParty','voidGem voidFruit voidBeast',0,1.5]
]
export const flatItems=[
 ['bird','birds',1],['kyle','ore bigOre pebble',1],['nori','rabbit fluff',1],
 ['pizzaCat','cat',1],['quigley','wolf',1],['rainCloud','rain',1],['watering','seed',12],
 ['cloth','gems',1],['fruitBasket','fruit',1],['ritual','cult hex witch',1],['anthro','people',1],['holy','hex',1]
]
