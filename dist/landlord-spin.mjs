import {S,I,E,is} from './landlord-data.mjs'
import {rand,pick,has,add,grant,forget,randomItem,rarity} from './landlord-run.mjs'
const corners=[0,4,15,19],period={owl:[3,1],magpie:[4,9],crow:[4,-3],snail:[4,5],sloth:[2,4],turtle:[3,4],robin:[4,25]}
const life={gift:12,bubble:3,soap:3,spirit:4,golem:5,mine:4,doll:3,doll2:5,doll3:7,doll4:9,fossil:20}
const breaks={box:15,safe:30,chest:50,mega:100,gift:10,rich:39,target:10,voidGem:8,voidFruit:8,voidBeast:8}
const children={banana:['peel'],peach:['seed'],coconut:['half',2],pinata:['candy',7],urn:['spirit'],bigUrn:['spirit',2],tomb:['spirit',4],moon:['cheese',3],golem:['ore',5],fossil:['eldritch'],doll:['doll2'],doll2:['doll3'],doll3:['doll4'],doll4:['doll5']}
const aura={bee:['flower hive',2],rain:['flower',2],sun:['flower',5],moon:['wolf rabbit owl',3],farmer:['farm',2],king:['coin',3],joker:['suits',2],rich:['wine cheese',2],bulb:['gems',2],beast:['animals',2],chef:['food',2],dame:['gems',2],witch:['hex cat apple owl crow spirit moon voidBeast voidFruit voidGem eldritch',2],comic:['banana peel dog monkey kid joker',3]}
const eats={cat:['milk',9],mouse:['cheese',20],bear:['honey',40],fish:['bubble',15],kid:['candy gift pinata bubble',6],miner:['ore bigOre',20],hunter:['thief',20],punk:['urn bigUrn tomb',6],dame:['martini',40],general:['people',25],robin:['rich target apple',15],geo:['ore bigOre pearl pebble sapphire','grow'],fruitLady:['banana coconut half peach cherry orange','grow'],pirate:['coin anchor orange beer boxes','grow'],diver:['sea','grow'],monkey:['banana coconut half',-6],dwarf:['beer wine',-10],peel:['thief',0],key:['boxes',0],magic:['boxes',0],eldritch:['hex cult witch',0]}
export {aura,eats,children,breaks}
const cursed=g=>[g.lost,g.removed].reduce((n,t)=>n+Object.keys(t).reduce((a,k)=>a+(is(k,'cult hex witch')?t[k]:0),0),0)

import {active,fire,hit,power,boardPerks,otherPerks,flatItems,countLost,duplicateKinds,locked,living,periodic,timed,ticks,deposit,spendItem} from './landlord-effects.mjs'
import {pepper} from './landlord-items.mjs'
const ordered=(a,b)=>a.i%5-b.i%5||a.i-b.i
const voids='voidGem voidFruit voidBeast'
export function resolve(g,slots){
 const on=k=>has(g,k),rule=k=>g.prints.includes(k),perk=k=>power(g,k),ess=k=>active(g,k),log=s=>g.log.push(s)
 const copies=new Map()
 for(const k of g.items)if(on(k))copies.set(k,(copies.get(k)||0)+1)
 const qty=k=>copies.get(k)||0
 // A compact, serializable record drives playback without rerunning effects or RNG.
 const film=g.film={turn:g.turn,start:slots.map(s=>s?.k||null),events:[],other:[],paid:[],cash:g.spinCash??g.cash}
 const mark=(type,a,label,source=null,value='')=>film.events.push({type,i:a.i,k:a.k,from:source?.i??a.i,source:source?.k||a.k,label,value})
 g.resolving=true;g.side??=0
 let extras=g.pre||0,spawned=0,broken=0,returns={mobius:0,voidParty:0},grew=false,hatched=false,matured=false
 const extra=(name,n)=>{if(n){extras+=n;if(name!=='교체 전 심볼'&&name!=='빈칸')film.other.push({name,n});log(name+' '+(n>0?'+':'')+n)}}
 const global=!!ess('telescope')||on('telescope')&&(g.turn-g.since.telescope)%3===0
 const corner=!!ess('protractor')||on('protractor')&&(g.turn-g.since.protractor)%3===0
 const pan=!!ess('pan'),xray=!!ess('xray'),fertile=!!ess('fertile'),flag=!!ess('oil'),quiver=!!ess('quiver')
 const cap=!!ess('capsule'),iceDice=!!ess('dice')
 const times=2**qty('capsule')*(cap?3:1)
 const close=(a,i)=>{
  if(a.i===i)return false
  if(global||corner&&(corners.includes(i)||corners.includes(a.i)))return true
  const dx=Math.abs(a.i%5-i%5),dy=Math.abs(Math.floor(a.i/5)-Math.floor(i/5))
  if(rule('vertical')&&!dx&&dy===1)return false
  return (dx<=1||on('wrap')&&dx===4)&&(dy<=1||on('wrap')&&dy===3)
 }
 const cell=(s,i)=>({s,i,k:s.k,v:S[s.k].v+s.plus,m:(s.mult||1)*2**(g.doubled||[]).filter(id=>id===s.id).length,bonus:0,notes:[],seen:new Set(),tried:new Set()})
 const each=slots.map((s,i)=>s&&cell(s,i)).filter(Boolean).sort(ordered)
 const count=list=>each.filter(x=>is(x.k,list)).length
 const near=a=>each.filter(b=>close(a,b.i))
 const adjacent=(u,v)=>each.some(a=>is(a.k,u)&&near(a).some(b=>is(b.k,v)))
 function cluster(a,list=a.k){
  const set=new Set([a])
  for(const b of set)for(const c of near(b))if(is(c.k,list))set.add(c)
  return set
 }
 const chain=(list,n)=>each.some(a=>is(a.k,list)&&cluster(a,list).size>=n)
 // Patch 6718716: finish every pending effect before placing generated symbols.
 // A destroyed slot can host another symbol. Keep the old payout separately.
 const pending=[],receipts=[],empty=Array(20).fill(null)
 g.emptyPay=Array(20).fill(0);g.replaced=[]
 function give(k,n=1,source=null){
  if(!k||n<=0)return
  for(let j=0;j<n;j++)pending.push({k,source})
 }
 function place(){
  let placed=false
  for(const {k,source} of pending.splice(0)){
   const s=add(g,k);if(!s)continue
   if(source&&is(source.k,'cow hive chicken goose oyster bar tomb rabbit'))spawned++
   const free=slots.flatMap((x,i)=>x?[]:[i]),local=source?free.filter(i=>close(source,i)):[]
   if(free.length){
    const i=pick(g,local.length?local:free)
    slots[i]=s;empty[i]=null;each.push(cell(s,i));placed=true
    mark('spawn',{i,k},'생성',source)
   }
   log(S[k].name+' 생성'+(free.length?'':' · 보관함'))
  }
  return placed
 }
 function payEmpty(){
  const bonus=ess('lemon')?4:0
  let blanks=0
  for(let i=0;i<20;i++)if(!slots[i]){
   blanks++
   if(!empty[i]){empty[i]=new Set();g.emptyPay[i]+=qty('lemon')+bonus}
   for(const a of each)if(!a.gone&&is(a.k,voids)&&close(a,i)&&!empty[i].has(a)){
    empty[i].add(a);g.emptyPay[i]++
   }
  }
  if(blanks>=4&&bonus)fire(g,'lemon')
 }
 const change=(a,n,label,mul=false,source=null)=>{
  if(mul)a.m*=n;else a.v+=n
  if(n!==(mul?1:0)){
   const value=(mul?'×':n>=0?'+':'')+n
   a.notes.push(label+' '+value)
   mark(mul?'multiply':n<0?'loss':'boost',a,source?'시너지':label,source,value)
  }
 }
 const grow=(a,n)=>{a.s.plus+=n;change(a,n,'영구 성장')}
 const boost=(a,b,n,mul=true)=>{
  if(is(b.k,'amethyst pear'))grow(b,1)
  change(b,n,S[a.k].name,mul,a)
 }
 // Copy the best non-wild payout first, then apply the copier's own
 // additions and multiplier. Negative totals never receive multipliers.
 const amount=a=>{
  if(a.zero)return 0
  const v=a.v+a.bonus+(a.wild?(a.copied||0)-S[a.k].v:0)
  return Math.round(v>0?v*a.m:v)
 }
 const transform=(a,k)=>{
  const old=a.k;a.s.k=a.k=k;a.s.age=a.s.plus=a.s.hits=0;a.v=S[k].v
  mark('transform',a,'변신',{i:a.i,k:old})
  a.notes.push(S[old].name+' → '+S[k].name);log(a.notes.at(-1))
 }
 const age=k=>ess(k)?.age||0
 const timedOut=(k,n)=>age(k)>=n&&fire(g,k)
 // Retired custom essences can finish in saves made before the catalog update.
 for(const {k} of [...g.ess]){
  const d=E[k]
  if(!d?.legacy)continue
  if(d.list&&count(d.list)>=3||k==='sunflower'&&count('flower')>=3)fire(g,k,true)
  if(k==='luck'&&fire(g,k))g.allRare=true
  if(k==='recycler'&&fire(g,k))g.reroll+=5
 }
 if(perk('ball'))extra('이전 당구공 정수',3*perk('ball'))
 const startLost=countLost(g)
 for(const [k,n,v] of [['ball',60,1],['horseshoe',30,2],['bowling',20,3],['clover',15,4]]){
  if(ess(k))extra(E[k].name,v)
  timedOut(k,n)
 }
 if(ess('bank'))extra('정수 저축',-2)
 if(timedOut('bank',25))extra('저금통 정수',152)
 if(timedOut('boxToken',12))g.remove+=3
 if(timedOut('washer',18))g.tokens+=3
 if(fire(g,'recycling'))g.reroll+=5
 if(fire(g,'credit'))g.creditBonus=27
 if(fire(g,'blade'))extra(E.blade.name,Math.max(0,40-8*duplicateKinds(g)))
 if(timedOut('carrots',7)||timedOut('luckyCarrot',15))g.legend=true
 if(age('luckySeven')>=7)fire(g,'luckySeven',true)
 if(timedOut('pack',12))for(const tier of [1,1,3])g.queue.push({kind:'symbol',tier})
 if(timedOut('map',33)){give('mega');give('key')}
 timedOut('telescope',3);timedOut('protractor',4)
 give('fluff',ticks(g,'lefty',10))
 const activated=new Set()
 let holy,sky
 function checkBoard(){
  const once=k=>{if(!activated.has(k)&&fire(g,k,true))activated.add(k)}
  for(const [k,list,n] of boardPerks)if(ess(k)&&count(list)>=n)once(k)
  for(const [k,a,b] of [['ninjaMouse','ninja','mouse'],['race','rabbit','turtle'],['rainCloud','rain','flower'],['clear','sun','moon']])if(ess(k)&&adjacent(a,b))once(k)
  if(ess('bird')&&chain('birds',3))once('bird')
  if(ess('quigley')&&chain('dog wolf',3))once('quigley')
  if(ess('catCopy')&&chain('cat',5))once('catCopy')
  holy=on('holy')||perk('holy')||on('ritualBook')
  sky=on('clear')||perk('clear')
  const seen=[...receipts,...each]
  const shown=k=>seen.filter(a=>a.k===k).length
  g.luck=(on('luck')?1.3:1)*5**qty('carrots')*3**qty('luckyCarrot')*2.5**perk('luckyCat')*(rule('luck')?.4:1)
  g.luck*=1.2**shown('fluff')*1.1**shown('pebble')*(holy?1:1.3**-shown('dull'))*1.3**(shown('cat')*qty('luckyCat'))
 }
 const waterEss=!!ess('watering'),gearEss=!!ess('gear'),leftEss=!!ess('lefty')
 if(count('rabbit fluff')>=6)fire(g,'lefty')
 if(on('race')&&each.some(a=>a.k==='rabbit'&&a.i%5===0)&&each.some(a=>a.k==='turtle'&&a.i%5===4)){
  for(let i=qty('race');i>0;i--){extra(I.race.name,77);spendItem(g,'race')}
 }
 const rollFrom=(pools,min=0)=>pick(g,pools[rarity(g,min)])
 function destroy(a,removed=false,actor=null){
  if(a.gone||locked(g,a.k)||!removed&&(a.k==='spirit'&&on('undertaker')||is(a.k,'boxes')&&rule(a.k+'Lock')))return false
  if(!removed){
   const guard=near(a).find(b=>b.k==='dove'&&!b.gone)
   if(guard){mark('protect',a,'보호',guard);grow(guard,1);a.notes.push('비둘기가 보호');return false}
  }
  const k=a.k;a.gone=true;mark(removed?'remove':'break',a,removed?'제거':'파괴',actor);a.notes.push(removed?'제거':'파괴');forget(g,a.s,removed)
  if(removed)return true
  broken++
  if(on('pepperBlack'))extra('검은 후추',qty('pepperBlack')*Number(!rule('pepperBlack')))
  if(on('compost')){
   g.compost=(g.compost||0)+1
   if(g.compost>=3){g.compost-=3;give('seed',qty('compost'),a)}
  }
  if(broken===3&&fire(g,'compost'))give('seed',2,a)
  if(living(k)){
   if(on('grave'))give('spirit',qty('grave'),a)
   }
  if(k==='spirit'&&ess('grave')){
   give(pick(g,Object.keys(S).filter(living)),1,a);hit(g,'grave',1,4)
  }
  if(k==='egg'&&(on('pan')||pan)){give('omelet',Math.max(1,qty('pan')),a);fire(g,'pan',true)}
  if(k==='comic')fire(g,'humor',true)
  if(is(k,'beer wine martini'))hit(g,'happy',1,3,true)
  if(is(k,'boxes'))hit(g,'lockpick',1,3)
  if(is(k,timed))hit(g,'machine',1,2)
  if(is(k,'urn bigUrn tomb'))fire(g,'robber',true)
  if(on('bananaTree')&&k==='peel')give('banana',1,a)
  const reward=Math.max(0,(breaks[k]||0)+(k==='gambler'?a.s.age*2:k==='thief'?a.s.age*4:k==='seven'?7:0)-(rule('loot-'+k)||is(k,'gambler rich mega')&&rule('penalty-'+k)?10:0))
  const loot=Object.hasOwn(breaks,k)||is(k,'gambler thief seven')
  if(loot){
   const glove=1.5**qty('glove')*(ess('glove')?3.5:1)
   if(glove!==1)change(a,glove,'약탈 장갑',true)
   fire(g,'glove')
  }
  a.bonus+=reward*(on('treasure')&&is(k,'boxes')?2:1)
  if(children[k]){
   const [child,n=1]=children[k]
   give(child,n*(child==='spirit'?2**perk('robber'):1)-Number(is(k,'urn bigUrn tomb')&&rule('penalty-'+k)),a)
  }
  if(k==='mine')grant(g,'pick')
  if(is(k,'ore bigOre')){
   if(on('pick'))extra('곡괭이',10*g.items.filter(x=>x==='pick').length)
   if(hit(g,'pick',1,5))extra(E.pick.name,50)
   if(!rule(k+'Stop')){
    for(let i=0;i<(k==='ore'?1:2);i++)give(xray?'gem':rollFrom([['pebble','pearl'],['sapphire','voidGem'],['amethyst','ruby','emerald'],['gem']],on('xray')?2:0),1,a)
    fire(g,'xray')
   }
  }
  if(k==='seven')grant(g,'luckySeven')
  for(const loop of ['mobius','voidParty']){
   if(!is(k,loop==='mobius'?'loop':voids))continue
   hit(g,loop,1,loop==='mobius'?7:5,true)
   for(let j=0;j<qty(loop);j++)if(returns[loop]<7*qty(loop)&&rand(g)<.5){returns[loop]++;give(k,1,a)}
  }
  if(is(k,'caps')&&!rule(k+'Stop')){
   fire(g,'capsule')
   for(let i=0;i<times;i++){
    if(k==='money')a.bonus+=10
    if(k==='tedium'){a.bonus+=5;g.common=Number(g.common||0)+1}
    if(k==='lucky')g.lucky=Number(g.lucky||0)+1
    if(k==='remove'||k==='reroll'&&!rule('rerollStop'))g[k]++
    if(k==='essence')g.tokens++
    if(k==='time')give(pick(g,g.dead.filter(t=>t!=='highlander'||!g.bag.some(s=>s.k===t))),1,a)
    if(k==='hustle')grant(g,'ball')
    if(k==='item'){const it=randomItem(g);grant(g,it);log(I[it].name+' 획득')}
   }
  }
  return true
 }

 const addPerks=[...boardPerks.map(([id,list,,v,m])=>[id,list,v,m]),...otherPerks]
 function applyPerks(a){
  a.applied??={}
  for(const [id,list,v,m] of addPerks){
   const n=perk(id)-(a.applied[id]||0)
   if(n<=0||!is(a.k,list))continue
   a.applied[id]=perk(id)
   if(v)change(a,v*n,E[id].name)
   if(m)change(a,m**n,E[id].name,true)
  }
  if(a.k==='cat'&&perk('catCopy'))a.wild=true
 }
 const sameSuit=(a,b)=>is(b,on('suit')||on('ace')?'suits':is(a,'red')?'red':'black')
 const belt=2**(qty('belt')+perk('belt'))
 function prepare(a){
  const s=a.s;s.age++
  const producerChance=p=>!rule(a.k+'Stop')&&rand(g)<Math.min(1,p*belt)
  if(a.k==='dog'&&(on('quigley')||perk('quigley')))transform(a,'wolf')
  if(a.k==='seed'){
   const helpers=near(a).filter(b=>is(b.k,'rain farmer')||b.k==='sun'&&!sky).length+(sky?count('sun'):0)
   if(waterEss)a.bonus+=20
   if(!rule('penalty-seed')&&rand(g)<.25+.5*(helpers+qty('fertile'))+Number(on('watering'))){
    if(!grew)fire(g,'watering')
    a.bonus+=12*qty('watering')
    transform(a,fertile?'melon':rollFrom([['flower','cherry','banana'],['orange','peach','coconut','voidFruit'],['pear','apple','berry'],['melon']],on('fertile')?2:on('compost')?1:0))
    grew=true
   }
  }
  if(a.k==='egg'&&!rule('eggStop')&&!((on('pan')||pan)&&near(a).some(b=>is(b.k,'egg goldEgg cheese milk omelet')))&&rand(g)<(.1*3**qty('coop'))){transform(a,'chick');hatched=true}
  if(a.k==='chick'&&!rule('chickStop')&&rand(g)<(.1*3**qty('coop'))){transform(a,'chicken');matured=true}
  if(a.k==='coal'&&(s.age>=Math.max(1,20-5*qty('machine'))||ess('machine'))){transform(a,'gem');hit(g,'machine',1,2)}
  if(a.k==='beer'&&on('wineCellar'))transform(a,'wine')
  const k=a.k,i=a.i,plus=(n,label='조건')=>change(a,n,label),mult=(n,label)=>change(a,n,label,true)
  for(const [id,list,v] of flatItems)if(qty(id)&&is(k,list))plus(v*qty(id),I[id].name)
  applyPerks(a)
  for(const id of g.items){const d=I[id];if(d?.legacy&&on(id)&&d.list&&is(k,d.list))plus(d.amount,d.name)}
  for(const id of g.perks)if(E[id]?.legacy&&E[id].list&&is(k,E[id].list))mult(2,E[id].name)
  for(const [id,list,m] of [['triple','coin',3],['blackCat','cat',2],['oswald','monkey',2],['anvil','dwarf',2],['jack','kid candy',2],['maxwell','bear',1.5],['luckyCarrot','rabbit',3],['carrots','rabbit',5],['sunflower','flower',5],['golden','coin',5],['bearKing','bear',3]])
   if(qty(id)&&is(k,list))mult(m**qty(id),I[id].name)
  if(k==='flower'&&perk('sunflower'))mult(3,'이전 해바라기 정수')
  if(is(k,'die five')&&perk('dice'))mult(3,'이전 주사위 정수')
  if(k==='thief'&&qty('poster'))mult(3.5**qty('poster'),'현상 수배')
  if(k==='hunter'&&perk('poster'))mult(2.5**perk('poster'),'현상 수배 정수')
  if(is(k,'rabbit fluff')&&i%5===0){if(on('lefty'))mult(2**qty('lefty'),'맨 왼쪽');if(leftEss)mult(3,'맨 왼쪽 정수')}
  if(on('coop')&&is(k,'chicken chick egg goldEgg'))plus(2*qty('coop'),'닭장')
  if(on('happy')&&is(k,'beer wine martini'))plus(qty('happy'),'해피 아워')
  if(on('ricky')&&is(k,'banana peel'))plus(2*qty('ricky'),'리키')
  if(rule('penalty-'+k)){
   if(is(k,'die ninja heart spade club diamondSuit gem melon eldritch five'))plus(k==='five'?-2:-1,'특약')
   if(is(k,'dwarf monkey dove diver fruitLady geo pirate amethyst pear'))mult(.5,'특약')
  }
  if(period[k]){
   const [p,n]=period[k],fast=is(k,periodic)
   if(fast&&flag||s.age%Math.max(1,p+Number(rule('penalty-'+k))-(fast?qty('oil'):0))===0)plus(n,'주기')
   if(fast)hit(g,'oil',1,7)
  }
  if(is(k,'die five')){
   const max=k==='die'?3:5,roll=()=>1+Math.floor(rand(g)*max)
   a.roll=on('dice')||iceDice?max:roll()
   if(a.roll<(max+1)/2&&(on('rerollDice')||ess('rerollDice'))){a.roll=ess('rerollDice')?max:roll();hit(g,'rerollDice',1,2)}
   plus(a.roll,'눈')
   if(iceDice){plus(1,'주사위 정수');hit(g,'dice',1,10)}
   if(on('two')&&a.roll%2)plus(2,'홀수')
  }
  if(k==='anchor'&&corners.includes(i))plus(4)
  if(k==='wild'||k==='cat'&&(on('catCopy')||perk('catCopy')))a.wild=true
  if(rule('legend')&&S[k].r===3||rule('common')&&!S[k].r||rule('rare')&&S[k].r===2)plus(-1,'특약')
  if(k==='mine'||k==='soap'||k==='king')give(({mine:'ore',soap:'bubble',king:'coin'})[k],1,a)
  if(k==='goose'&&producerChance(.01))give('goldEgg',1,a)
  if(k==='chicken'){
   if(producerChance(.05*3**qty('coop')))give('egg',1,a)
   if(producerChance(.01*3**qty('coop')))give('goldEgg',1,a)
  }
  if(k==='cow'&&producerChance(.15))give('milk',1,a)
  if(k==='hive'&&producerChance(.1))give('honey',1,a)
  if(k==='tomb'&&producerChance(.06))give('spirit',1,a)
  if(k==='oyster'&&!rule('oysterStop')&&producerChance(.2))give('pearl',1,a)
  if(k==='bar'&&producerChance(.1))give(pick(g,['beer','wine','martini']),1,a)
  if(k==='rabbit'){
   if(on('comfy')&&producerChance(.15*qty('comfy')))give('fluff',1,a)
   if(fire(g,'comfy'))give('fluff',5,a)
  }
  if(is(k,'arrows')){
   const d=Math.floor(rand(g)*8)
   a.dirs=[d]
   if(on('quiver')||quiver)a.dirs.push((d+1+Math.floor(rand(g)*7))%8)
   a.arrow=a.dirs.map(i=>'↑↗→↘↓↙←↖'[i]).join('')
  }
  if(is(k,'hex')&&k!=='dull'&&!holy&&rand(g)<(rule(k+'Twice')?.6:.3)){
   const b=pick(g,near(a).filter(x=>!x.gone))
   if(k==='destroy'&&b)a.victim=b
   if(k==='drain'&&b){b.zero=true;mark('loss',b,'지급 무효',a,'0')}
   if(k==='empty')g.skip=true
   if(k==='hoard')g.must=true
   if(k==='midas')give('coin',1,a)
   if(k==='steal')plus(-6,'저주')
  }
  if(a.v<0){
   if(on('taxFree'))plus(qty('taxFree'),'절세')
   if(rule('debit'))plus(-1,'특약')
   if(fire(g,'taxFree'))plus(25,'절세 정수')
  }
  if(k==='wine'&&s.age===8)s.plus++
  if(k==='rabbit'&&s.age===10)s.plus+=2
  a.ready=true
 }
 function link(a,b){
  if(a===b||a.seen.has(b))return
  a.seen.add(b)
  const k=a.k,adj=close(a,b.i)
  if(a.dirs){
   const x=b.i%5-a.i%5,y=Math.floor(b.i/5)-Math.floor(a.i/5)
   const d=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]].findIndex(([u,v])=>u===Math.sign(x)&&v===Math.sign(y))
   if(a.dirs.includes(d)&&(!x||!y||Math.abs(x)===Math.abs(y))){
    a.pointed=true;boost(a,b,{bronze:2,silver:3,gold:4}[k]);if(b.k==='target')b.hit=true
   }
  }
  if(!adj&&!(sky&&is(k,'sun moon')))return
  if(k==='magic'&&is(b.k,'boxes')){change(b,3,'마법 열쇠',true)}
  if(aura[k]&&is(b.k,aura[k][0])){
   boost(a,b,aura[k][1]);if(k==='bee')change(a,1,'수분');if(k==='bulb')a.s.hits++
  }
  if(k==='comic'&&on('humor')&&is(b.k,'beer wine urn bigUrn bar tomb spirit'))boost(a,b,3**qty('humor'))
  if(k==='buff'&&!rule('buffStop'))boost(a,b,2**times)
  if(k==='cat'&&b.k==='cat'&&on('pizza'))boost(a,b,2)
  if(is(k,'suits')&&sameSuit(k,b.k))boost(a,b,1,false)
  if(k==='shark'&&is(b.k,'suits'))b.wild=true
  if(k==='robin'&&is(b.k,'arrows thief'))boost(a,b,3,false)
  if(k==='bomb')boost(a,b,7)
 }
 function intrinsic(a){
  const k=a.k,i=a.i
  let n=0
  if(k==='crab')n=3*each.filter(b=>b!==a&&b.k===k&&Math.floor(b.i/5)===Math.floor(i/5)).length
  if(k==='dog'&&near(a).some(b=>is(b.k,'people')))n=2
  if(k==='cult')n=count(k)-1+Number(count(k)>=3)
  if(k==='ninja')n=(count(k)-1)*(2*qty('katana')-1)
  if(is(k,'gem melon'))n=count(k)-1
  if(is(k,'berry ruby emerald')&&count(k)>=2)n=1
  if(is(k,'suits')&&count(is(k,'red')?'red':'black')>=3)n=1
  if(k==='omelet')n=2*new Set(near(a).filter(b=>is(b.k,'egg goldEgg milk cheese omelet')).map(b=>b.k)).size
  if(on('pool')&&is(k,'gems')&&count(k)>1)n+=2
  const delta=n-(a.condition||0);if(delta&&(!a.scored||Math.abs(n)>Math.abs(a.condition))){change(a,delta,'조합');a.condition=n}a.scored=true
  if(on('ninjaMouse')&&!a.pair&&is(k,'ninja mouse')&&near(a).some(b=>b.k===(k==='mouse'?'ninja':'mouse'))){change(a,6**qty('ninjaMouse'),'닌자와 생쥐',true);a.pair=true}
  if(!a.linked&&cluster(a).size>=3){
   a.linked=true
   if(on('gear'))change(a,2**qty('gear'),'녹슨 톱니',true)
   if(gearEss){a.s.mult=(a.s.mult||1)*1.5;change(a,1.5,'톱니 정수',true)}
  }
 }
 function consume(a){
  const k=a.k
  if(a.gone)return
  if(a.victim){destroy(a.victim,false,a);a.victim=null}
  let meal=eats[k]
  if(k==='hunter'&&on('contract'))meal=['people',25]
  if(k==='dwarf'&&on('anvil'))meal=['beer wine ore bigOre',-10]
  if(k==='bomb')meal=['*',0]
  if(meal){
   const [list,value]=meal
   const targets=on('rust')&&is(k,'key magic')?each:near(a)
   let hitAny=false
   for(const b of targets)if(a!==b&&b.ready&&!b.gone&&!a.tried.has(b)&&(list==='*'||is(b.k,list))){
    a.tried.add(b)
    const before=a.bonus
    if(!destroy(b,k==='diver',a))continue
    hitAny=true
    if(value==='grow')grow(a,1)
    else if(!(k==='dwarf'&&is(b.k,'ore bigOre')))a.bonus+=value<0?-value*amount(b):value
    if(a.bonus!==before)mark('eat',a,'소비 보상',b,'+'+(a.bonus-before))
    a.notes.push(S[b.k].name+' 소비')
    if(k==='cat')fire(g,'pizzaCat',true)
    if(k==='dwarf'&&is(b.k,'beer wine'))fire(g,'anvil',true)
    if(k==='kid'&&b.k==='candy')fire(g,'jack',true)
    if(k==='bear')fire(g,'maxwell',true)
    if(k==='monkey')fire(g,'oswald',true)
    if(k==='hunter'&&b.k==='thief')fire(g,'poster',true)
    if(is(k,'hunter general')&&fire(g,'contract'))extra(E.contract.name,50)
   }
   if(hitAny&&is(k,'key magic peel'))destroy(a)
  }
  if(k==='egg'&&(on('pan')||pan)&&near(a).some(b=>is(b.k,'egg goldEgg cheese milk omelet')))destroy(a)
  if(k==='comic'&&ess('humor')&&near(a).some(b=>b.k==='peel'))destroy(a)
  if(k==='rich'&&on('guillotine')&&!rule('guillotine'))destroy(a)
  if(k==='target'&&a.hit)destroy(a)
  if(k==='gambler'&&each.some(b=>b.roll===1||b.roll===5))destroy(a)
  if(!a.checked){
   a.checked=true
   if(is(k,'urn bigUrn tomb')&&on('robber')&&rand(g)<Math.min(1,.66*qty('robber')))destroy(a)
   if(is(k,'boxes')&&(ess('lockpick')||on('lockpick')&&rand(g)<Math.min(1,.35*qty('lockpick'))))destroy(a)
  }
  const speed=on('machine')&&is(k,timed)?qty('machine')*(is(k,'gift fossil')?5:2):0
  const limit=life[k]+(on('snow')?2:0)-speed-(k==='fossil'?5*cursed(g):0)
  if(!a.expired&&(is(k,'caps seven bomb')||k==='bulb'&&a.s.hits>=5||life[k]&&(a.s.age>=limit||is(k,timed)&&ess('machine')))){a.expired=true;destroy(a)}
 }
 // Snapshot each wave. A new occupant gets its own effects, but surviving
 // dice, directed buffs and already attempted meals do not trigger twice.
 let linked=false,same=false,unique=true,missedArrow=false
 g.board=Array(20).fill(null)
 function record(a){
  const notes=[...a.notes]
  if(a.bonus)notes.push('배율 적용 전 추가 보상 +'+a.bonus)
  if(a.zero)notes.push('지급 무효')
  if(a.wild)notes.push('최고 금액 복사 '+(a.copied||0))
  const base=a.v+(a.wild?(a.copied||0)-S[a.k].v:0)
  film.paid.push({i:a.i,k:a.k,base,bonus:a.bonus,m:base+a.bonus>0?a.m:1,zero:!!a.zero,pay:amount(a),gone:!!a.gone,notes})
  const prev=g.board[a.i]
  if(prev&&prev.id!==a.s.id)g.replaced.push(prev)
  g.board[a.i]={...a.s,k:a.k,gone:!!a.gone,notes,arrow:a.arrow||'',pay:amount(a)}
 }
 do{
  each.sort(ordered)
  checkBoard()
  for(const a of each)if(!a.ready){if(a.m!==1)mark('multiply',a,'시작 배율',null,'×'+a.m);prepare(a);if(a.arrow)mark('arrow',a,'방향',null,a.arrow)}
  checkBoard()
  for(const a of each)applyPerks(a)
  for(const a of each){
   intrinsic(a)
   for(const b of each)link(a,b)
  }
  linked||=each.some(a=>a.linked)
  same||=each.some(a=>count(a.k)>=3)
  unique&&=new Set(each.map(a=>a.k)).size===each.length
  payEmpty()
  for(const a of each)consume(a)
  for(const a of each)applyPerks(a)
  for(const a of each)if(!a.gone&&is(a.k,voids)&&!slots.some((x,i)=>!x&&close(a,i)))destroy(a)
  for(const a of each)if(a.k==='eldritch'){
   const n=cursed(g);if(n!==a.absorbed)change(a,n-(a.absorbed||0),'흡수');a.absorbed=n
  }
  for(const a of each)if(a.wild){
   const best=near(a).filter(b=>!b.wild).sort((u,v)=>amount(v)-amount(u))[0]
   if(best&&amount(best)>(a.copied||0)){a.copied=amount(best);mark('copy',a,'복사',best,String(a.copied))}
  }
  for(let i=each.length-1;i>=0;i--){
   const a=each[i]
   if(!a.gone)continue
   slots[a.i]=null;record(a);receipts.push(a);each.splice(i,1)
  }
  payEmpty()
 }while(place())
 missedArrow=[...receipts,...each].some(a=>a.dirs&&!a.pointed)
 if(grew)fire(g,'fertile')
 if(hatched&&matured)fire(g,'coop',true)
 if(spawned)hit(g,'belt',spawned,5,true)
 if(missedArrow)fire(g,'quiver')
 if(linked)fire(g,'gear')
 for(const s of [...g.bag])if(s.k==='dud'&&++s.hits>=33){
  forget(g,s,false);const a=each.find(b=>b.s===s);if(a)a.gone=true;log('꽝 소멸')
 }
 for(const a of each)record(a)
 const blanks=20-each.length
 extra('빈칸',g.emptyPay.reduce((a,b)=>a+b,0))
 extra('교체 전 심볼',g.replaced.reduce((n,x)=>n+x.pay,0))
 const values=g.board.filter(Boolean).map(x=>x.pay),high=Math.max(0,...values,...g.replaced.map(x=>x.pay))
 const fixed={clover:4,bowling:3,blade:Math.max(0,9-duplicateKinds(g)),portal:Math.floor(countLost(g)/8),chili:2*g.items.filter(pepper).length,carton:Math.min(6,g.cartonCount||0),tank:g.tankCount||0,ball:1,coinString:1,penny:(g.cash+1)%3===0?1:0,horseshoe:2,copy:high}
 extra(I.mirror.name,24*ticks(g,'mirror',7))
 for(const [k,v] of Object.entries(fixed))if(on(k))extra(I[k].name,v*g.items.filter(x=>x===k).length)
 for(const [k,ok,v,ev] of [['pepperBlue',blanks>=3,3,30],['pepperGreen',same,3,30],['pepperRed',unique,5,50],['pepperYellow',!blanks,2,20],['pepperPurple',linked,5,50],['cyan',!same,3,30]]){
  if(!ok)continue
  if(on(k))extra(I[k].name,(v-Number(rule(k)))*qty(k))
  if(fire(g,k))extra(E[k].name,ev)
 }
 if(countLost(g)>startLost){
  if(fire(g,'pepperBlack'))extra(E.pepperBlack.name,10)
  if(fire(g,'portal'))extra(E.portal.name,countLost(g))
 }
 while(on('luckySeven')&&g.items.filter(k=>k==='luckySeven').length>=3){
  for(let i=0;i<3;i++)spendItem(g,'luckySeven')
  g.sevens-=3;extra(I.luckySeven.name,77)
 }
 extra('저축',-deposit(g,'bank',2))
 g.reroll+=qty('recycling')
 for(const [k,p,t] of [['boxToken',10,'remove'],['recycler',4,'reroll'],['washer',12,'tokens']]){
  const n=ticks(g,k,p)
  if(n){g[t]+=n;log(I[k].name+' · 토큰 +'+n)}
 }
 if(g.remove>=3){g.remove+=qty('glasses');if(fire(g,'glasses'))g.remove+=5}
 extras+=g.side||0;g.side=0;g.resolving=false
 const subtotal=values.reduce((a,b)=>a+b,extras)
 if(subtotal%3===0){
  if(on('pepperWhite'))extra('흰 후추',(3-Number(rule('pepperWhite')))*qty('pepperWhite'))
  if(fire(g,'pepperWhite'))extra(E.pepperWhite.name,30)
 }
 if(on('blackCat')&&subtotal%13===0)extra('검은 고양이',9*qty('blackCat'))
 if(subtotal<=35)extra('항아리 저축',-deposit(g,'jar',1))
 if(subtotal<=25&&fire(g,'jar'))extra(E.jar.name,50)
 g.extra=extras
 film.empty=[...g.emptyPay]
 film.total=values.reduce((a,b)=>a+b,extras)
 film.misc=film.total-film.paid.reduce((n,x)=>n+x.pay,0)-film.empty.reduce((a,b)=>a+b,0)
 return film.total
}
