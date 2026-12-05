import {hands,decks,bosses,tags,jokers,tarot,spectral,vouchers,packs,enhancements,seals} from './balatro-data.mjs'
import {active,has,slots,dead,picture,score,detect,matches,odds} from './balatro-score.mjs'
const keys=Object.keys,range=n=>Array.from({length:n},(_,i)=>i)
export function rand(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
const pick=(s,a)=>a[Math.floor(rand(s)*a.length)],shuffle=(s,a)=>{
 a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand(s)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
const v=(s,k)=>+s.v.includes(k),tier=(s,k)=>v(s,k)+v(s,k+'2')
const live=s=>s.j.filter((a,i)=>i!==s.off&&!a.expired)
export const capacity=s=>2+s.items.filter(a=>a.ed==='negative').length+v(s,'crystal')-(s.deck==='nebula')
export const size=s=>Math.max(1,8+2*(s.deck==='painted')+tier(s,'size')+has(s,'juggler')+2*has(s,'troubadour')-has(s,'andy')-2*has(s,'stunt')+live(s).reduce((n,j)=>n+(j.k==='bean'?5-j.n:0),0)+s.extra-s.shrink-(active(s)==='manacle'))
export const cards=(s,ids)=>ids.map(id=>s.cards.find(c=>c.id===id)).filter(Boolean)
export const most=s=>s.played.lastIndexOf(Math.max(...s.played))
export const stakes=['白 화이트','赤 레드','綠 그린','黑 블랙','靑 블루','紫 퍼플','橙 오렌지','金 골드']
export const difficulty=['기본 규칙','스몰 블라인드 보상 없음','목표 점수 증가','영구 조커 등장','버리기 −1','목표 점수 추가 증가','소멸 조커 등장','임대 조커 등장']
const goals=[[300,800,2000,5000,11000,20000,35000,50000],[300,900,2600,8000,20000,36000,60000,100000],[300,1000,3200,9000,25000,60000,110000,200000]]
export function target(s,b=s.blind){
 const g=goals[s.stake>=5?2:s.stake>=2?1:0],d=s.ante-8
 let n=d<=0?(g[Math.max(0,s.ante-1)]||100):g[7]*Math.pow(1.6+(.75*d)**(1+.2*d),d)
 if(s.ante===0)n=100
 if(d>0){const unit=10**(Math.floor(Math.log10(n))-1);n=Math.floor(n/unit)*unit}
 return Math.round(n*[1,1.5,s.disabled||has(s,'chicot')?2:bosses[s.boss][3]||2][b]*(s.deck==='plasma'?2:1))
}
export const reward=(s,b=s.blind)=>b===0&&s.stake?0:[3,4,s.ante>0&&s.ante%8===0?8:5][b]
function chooseBoss(s){
 const final=s.ante>0&&s.ante%8===0
 let pool=keys(bosses).filter(k=>((bosses[k][2]===8)===final)&&(bosses[k][2]||1)<=Math.max(1,s.ante)&&k!==s.boss)
 if(pool.every(k=>s.past.includes(k)))s.past=s.past.filter(k=>!pool.includes(k))
 s.boss=pick(s,pool.filter(k=>!s.past.includes(k)));s.ox=most(s)
}
function ante(s){
 s.disabled=false;s.blind=0;s.used=[];s.rerolled=false;chooseBoss(s)
 s.tags=shuffle(s,keys(tags).filter(k=>s.ante>1||!['negative','planet','double','money'].includes(k))).slice(0,2)
 s.orbit=pick(s,planets(s));s.voucher=pick(s,keys(vouchers).filter(k=>!v(s,k)&&(!k.endsWith('2')||v(s,k.slice(0,-1)))))||null
}
export function start(deck='red',seed='',stake=0){
 if(!decks[deck])throw Error('deck')
 seed=seed||Math.random().toString(36).slice(2,10).toUpperCase()
 const s={deck,seed,stake,rng:[...seed].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261)>>>0,
 phase:'blind',planets:[],throws:0,ante:1,round:0,money:deck==='yellow'?14:4,cards:[],uid:0,hand:[],pile:[],j:[],items:[],v:({magic:['crystal'],nebula:['scope'],zodiac:['stock','tarot','planet']})[deck]||[],
 level:hands.map(()=>1),played:hands.map(()=>0),seen:[],past:[],pending:[],invest:0,extra:0,shrink:0,ecto:0,doubles:0,tarots:0,best:0,skips:0,discards:0,shops:0,sort:'rank',off:-1,hidden:[],forced:null,pack:null,won:false}
 if(deck==='magic')s.items=[{t:'tarot',k:'fool'},{t:'tarot',k:'fool'}]
 if(deck==='ghost')s.items=[{t:'spectral',k:'hex'}]
 for(let suit=0;suit<4;suit++)for(let r=2;r<=14;r++){
  if(deck==='abandoned'&&r>10&&r<14)continue
  s.cards.push({id:++s.uid,r:deck==='erratic'?2+Math.floor(rand(s)*13):r,s:deck==='erratic'?pick(s,[0,1,2,3]):deck==='check'?suit%2:suit})
 }
 targets(s);ante(s);return s
}
function targets(s){
 const c=pick(s,s.cards.filter(a=>a.e!=='stone'))||{r:14,s:0}
 s.idol={r:c.r,s:c.s};s.mail=pick(s,s.cards)?.r||14;s.castle=pick(s,s.cards)?.s||0
 s.ancient=pick(s,[0,1,2,3].filter(i=>i!==s.ancient));s.todo=pick(s,planets(s))
}
function common(s){for(let i=0;i<2&&s.j.length<slots(s);i++)s.j.push(joker(s,0))}
export function leaveShop(s){
 if(s.phase!=='shop')return
 if(has(s,'perkeo')&&s.items.length)s.items.push({...pick(s,s.items),ed:'negative'})
 s.phase='blind'
}
export function sort(s,mode=s.sort){
 s.sort=mode;s.hand=cards(s,s.hand).sort((a,b)=>mode==='rank'?b.r-a.r||a.s-b.s:a.s-b.s||b.r-a.r).map(c=>c.id)
}
function draw(s,after=false,refill=false){
 const b=active(s)
 const limit=b==='serpent'&&refill?s.hand.length+3:size(s)
 while(s.hand.length<limit&&s.pile.length){
  const id=s.pile.pop(),c=cards(s,[id])[0];s.hand.push(id)
  if((b==='house'&&!s.seen.length&&!s.thrown)||(b==='fish'&&after)||(b==='wheel'&&rand(s)<odds(s)/7)||(b==='mark'&&picture(s,c)))s.hidden.push(id)
 }
 if(b==='cerulean'&&!s.hand.includes(s.forced))s.forced=pick(s,s.hand)??null
 sort(s)
 if(!s.hand.length)s.phase='lost'
}
export function begin(s){
 if(s.phase!=='blind')return
 Object.assign(s,{phase:'play',disabled:false,round:s.round+1,score:0,seen:[],hand:[],hidden:[],forced:null,sold:false,thrown:0,last:null,pile:shuffle(s,s.cards.map(c=>c.id))})
 const b=active(s)
 s.off=b==='crimson'?Math.floor(rand(s)*s.j.length):-1
 for(const j of live(s)){
  if(!s.j.includes(j))continue
  if(j.k==='marble'){addCard(s,{...playing(s,false),e:'stone'});s.pile.push(s.uid);s.pile=shuffle(s,s.pile)}
  if(j.k==='certificate'){addCard(s,{...playing(s,false),seal:pick(s,keys(seals))});s.hand.push(s.uid)}
  if(j.k==='cartomancer')give(s,consumable(s,'tarot'))
  if(j.k==='riff')common(s)
  if(j.k==='road')j.n=0
  if(j.k==='dagger'){
   const next=s.j[s.j.indexOf(j)+1]
   if(next&&!next.eternal){j.n+=2*sellPrice(s,next);s.j.splice(s.j.indexOf(next),1)}
  }
  if(j.k==='madness'&&s.blind!==2){
   j.n++;const victim=pick(s,s.j.filter(a=>a!==j&&!a.eternal))
   if(victim)s.j.splice(s.j.indexOf(victim),1)
  }
 }
 if(b==='amber')s.j=shuffle(s,s.j)
 s.left=b==='needle'?1:Math.max(1,4-has(s,'troubadour')+(s.deck==='blue')-(s.deck==='black')+tier(s,'hand')-v(s,'down'))
 s.dis=b==='water'?0:Math.max(0,3+(s.deck==='red')+tier(s,'discard')-v(s,'down2')-(s.stake>=4)+has(s,'drunk')+3*has(s,'andy'))
 if(has(s,'burglar')){s.left+=3;s.dis=0}
 draw(s)
}
function remove(s,ids){
 for(const c of cards(s,ids))for(const j of live(s)){
  if(j.k==='glass'&&c.e==='glass')j.n++
  if(j.k==='canio'&&picture(s,c))j.n++
 }
 for(const k of ['pile','hand','hidden'])s[k]=s[k].filter(id=>!ids.includes(id))
 s.cards=s.cards.filter(c=>!ids.includes(c.id))
}
function addCard(s,c){
 s.cards.push({...c,id:++s.uid})
 for(const j of s.j)if(j.k==='holo')j.n++
}
function give(s,item){if(s.items.length<capacity(s)&&item)s.items.push(item)}
function toss(s,ids){
 const discarded=cards(s,ids)
 for(const j of live(s)){
  if(j.k==='faceless'&&discarded.filter(c=>picture(s,c)).length>=3)s.money+=5
  if(j.k==='mail')s.money+=5*discarded.filter(c=>c.r===s.mail&&c.e!=='stone').length
  if(j.k==='castle')j.n+=3*discarded.filter(c=>matches(s,c,s.castle)).length
  if(j.k==='road')j.n+=discarded.filter(c=>c.r===11&&c.e!=='stone').length
  if(j.k==='yorick')j.n+=ids.length
 }
 for(const c of cards(s,ids))if(c.seal==='purple'&&!dead(s,c))give(s,{t:'tarot',k:pick(s,keys(tarot))})
 s.hand=s.hand.filter(id=>!ids.includes(id));s.discards+=ids.length
 for(const j of s.j)if(j.k==='ramen')j.n+=ids.length
 s.j=s.j.filter(j=>j.k!=='ramen'||j.n<100)
}
export function act(s,ids,discard=false){
 if(s.phase!=='play'||!ids.length||ids.length>5||new Set(ids).size!==ids.length||ids.some(id=>!s.hand.includes(id))||(s.forced!=null&&!ids.includes(s.forced)))return
 if(discard){
  if(!s.dis)return
  s.dis--;s.throws++
  if(!s.thrown&&has(s,'burnt'))s.level[detect(s,cards(s,ids)).i]++
  toss(s,ids)
  if(!s.thrown&&ids.length===1&&has(s,'trading')){remove(s,ids);s.money+=3}
  s.thrown++
  for(const j of s.j)if(j.k==='green')j.n=Math.max(0,j.n-1)
  draw(s,false,true);return
 }
 const played=cards(s,s.hand.filter(id=>ids.includes(id)))
 s.hand=s.hand.filter(id=>!ids.includes(id))
 if(active(s)==='hook')toss(s,shuffle(s,s.hand).slice(0,2))
 if(active(s)==='tooth')s.money-=ids.length
 const single=!s.seen.length&&played.length===1
 if(single&&has(s,'dna')){addCard(s,played[0]);s.hand.push(s.uid)}
 const result=score(s,played,cards(s,s.hand),()=>rand(s),t=>give(s,consumable(s,t)),sellPrice)
 if(single&&played[0].r===6&&played[0].e!=='stone'&&has(s,'sixth')){result.broken.push(played[0].id);give(s,consumable(s,'spectral'))}
 s.used.push(...ids);remove(s,result.broken);s.last=result;s.left--;s.score+=result.total;s.best=Math.max(s.best,result.total)
 s.j=s.j.filter(j=>(j.k!=='ice'||(j.n+=5)<100)&&(j.k!=='seltzer'||++j.n<10))
 if(s.score>=target(s))settle(s)
 else if(!s.left)s.phase='lost'
 else{if(active(s)==='crimson')s.off=Math.floor(rand(s)*s.j.length);draw(s,true,true)}
 if(s.phase==='lost'&&has(s,'bones')&&s.score>=target(s)/4){s.j.splice(s.j.findIndex(j=>j.k==='bones'),1);settle(s)}
 return result
}
function settle(s){
 const green=s.deck==='green',boss=s.blind===2
 let income=0
 for(const c of cards(s,s.hand))if(!dead(s,c)){
  for(let i=0;i<1+(c.seal==='red')+has(s,'mime');i++){
   if(c.e==='gold')income+=3
   if(c.seal==='blue')give(s,{t:'planet',k:s.last.i})
  }
 }
 s.j=s.j.filter((j,i)=>{
  if(j.rental)income-=3
  if(i!==s.off&&!j.expired){
   if(j.k==='gold')income+=4
   if(j.k==='delay'&&!s.thrown)income+=2*s.dis
   if(j.k==='cloud')income+=s.cards.filter(c=>c.r===9&&c.e!=='stone').length
   if(j.k==='satellite')income+=s.planets.length
   if(j.k==='gift')for(const a of [...s.j,...s.items])a.bonus=(a.bonus||0)+1
   if(j.k==='egg')j.bonus=(j.bonus||0)+3
   if(j.k==='invisible')j.n++
   if(j.k==='bean'&&++j.n>=5)return false
   if(j.k==='fire'&&boss)j.n=0
   if(j.k==='rocket'){income+=1+j.n;if(boss)j.n+=2}
  }
  if(j.life&&!--j.life)j.expired=true
  if(j.k==='banana'&&rand(s)<odds(s)/6){s.banana=true;return false}
  return !(j.k==='popcorn'&&(j.n+=4)>=20||j.k==='cav'&&rand(s)<odds(s)*.001)
 })
 s.pay=[['블라인드 보상',reward(s)],['남은 핸드 × '+s.left,s.left*(green?2:1)],['남은 버리기',green?s.dis:0],['이자',green?0:(1+Number(has(s,'moon')))*Math.min([5,10,20][tier(s,'interest')],Math.floor(Math.max(0,s.money)/5))],['카드 수입',income],['투자 태그',boss?s.invest:0]]
 if(boss){s.invest=0;if(s.deck==='anaglyph')s.doubles++}
 s.phase='cash';s.extra=0;s.off=-1;s.forced=null
}
export function cash(s){
 if(s.phase!=='cash')return
 s.money+=s.pay.reduce((a,p)=>a+p[1],0)
 s.hand=[];s.pile=[];s.hidden=[]
 if(s.blind===2&&s.ante===8&&!s.won){s.won=true;s.phase='won';return}
 nextShop(s)
}
export function nextShop(s){
 if(!['cash','won'].includes(s.phase))return
 if(s.blind===2){s.past.push(s.boss);s.ante++;ante(s)}else s.blind++
 targets(s);s.phase='shop';s.shops++;s.free=s.pending.includes('free');s.roll=s.pending.includes('reroll')?0:5-2*tier(s,'roll');s.chaos=has(s,'chaos')
 stock(s)
 s.extraV=[]
 for(const k of s.pending){
  if(k==='rare'||k==='uncommon')s.goods.push({...joker(s,k==='rare'?2:1),free:true})
  if(k==='voucher'){
   const key=pick(s,keys(vouchers).filter(a=>!v(s,a)&&a!==s.voucher&&!s.extraV.some(x=>x.k===a)&&(!a.endsWith('2')||v(s,a.slice(0,-1)))))
   if(key)s.extraV.push({t:'voucher',k:key})
  }
 }
 for(const k of s.pending)if(['foil','holo','poly','negative'].includes(k))s.goods.push({...joker(s),ed:k,free:true})
 s.pending=[]
 s.packs=range(2).map(i=>({t:'pack',k:s.shops===1&&!i?'buffoon':pick(s,['standard','arcana','arcana','celestial','celestial','buffoon','spectral']),big:s.shops===1&&!i?0:pick(s,[0,0,0,1,1,2])}))
 if(s.free)for(const a of [...s.goods,...s.packs])a.free=true
}
export function skip(s){
 if(s.phase!=='blind'||s.blind===2)return
 const k=s.tags[s.blind++],n=1+s.doubles;s.skips++
 if(k==='twice'){s.doubles++;return}
 s.doubles=0
 for(let t=0;t<n;t++){
  if(k==='boss')chooseBoss(s)
  else if(k==='speed')s.money+=s.skips*5
  else if(k==='discard')s.money+=s.throws
  else if(k==='top')common(s)
  else if(k==='cash')s.invest+=25
  else if(k==='money')s.money+=s.played.reduce((a,b)=>a+b,0)
  else if(k==='double')s.money+=Math.min(40,Math.max(0,s.money))
  else if(k==='hand')s.extra+=3
  else if(k==='planet')s.level[s.orbit]+=3
  else if(packs[k]){if(!t)openPack(s,{k,big:2},n)}
  else s.pending.push(k)
 }
}
export function rerollBoss(s){
 if(s.phase==='blind'&&v(s,'boss')&&(!s.rerolled||v(s,'boss2'))&&afford(s,10)){s.money-=10;s.rerolled=true;chooseBoss(s)}
}
const planets=s=>range(12).filter(i=>i<9||s.played[i])
const edition=(s,neg=false)=>pick(s,neg?['negative','foil','foil','holo','holo','poly']:['foil','holo','poly'])
function joker(s,rare,exclude=[]){
 const roll=rand(s),rarity=rare??(roll<.7?0:roll<.95?1:2)
 const all=keys(jokers).filter(k=>(k==='cav'?s.banana:k!=='banana'||!s.banana)&&(has(s,'showman')||!s.j.some(j=>j.k===k)&&!exclude.includes(k)))
 const pool=all.filter(k=>(jokers[k][4]||0)===rarity)
 const k=pick(s,pool.length?pool:keys(jokers).filter(k=>(jokers[k][4]||0)===rarity)),a={t:'joker',k,n:0}
 if(rand(s)<.04*2**tier(s,'shine'))a.ed=edition(s,true)
 const sticker=rand(s)
 if(s.stake>=3&&sticker<.3&&!['ice','popcorn','banana','cav','ramen','bean','bones','seltzer','cola','lucha','invisible'].includes(k))a.eternal=true
 if(s.stake>=6&&sticker>=.3&&sticker<.6)a.life=5
 if(s.stake>=7&&rand(s)<.3)a.rental=true
 return a
}
function playing(s,enhance=true){
 const a={t:'card',r:2+Math.floor(rand(s)*13),s:pick(s,[0,1,2,3])}
 if(enhance){
  if(rand(s)<.4)a.e=pick(s,keys(enhancements))
  if(rand(s)<.2)a.seal=pick(s,keys(seals))
  if(rand(s)<.1)a.ed=edition(s)
 }
 return a
}
function stock(s){
 const weight=k=>[4,9.5,128][tier(s,k)],pool={joker:20,planet:weight('planet'),tarot:weight('tarot'),spectral:s.deck==='ghost'?2:0,card:v(s,'card')*4}
 s.goods=[]
 for(let i=0;i<2+tier(s,'stock');i++){
  let r=rand(s)*Object.values(pool).reduce((a,b)=>a+b,0)
  const t=keys(pool).find(k=>(r-=pool[k])<0),used=s.goods.map(a=>a.k)
  s.goods.push(t==='joker'?joker(s,null,used):t==='card'?playing(s,v(s,'card')):consumable(s,t,used))
 }
}
function consumable(s,t,used=[]){
 const pool=t==='planet'?planets(s):t==='tarot'?keys(tarot):keys(spectral).filter(k=>k!=='blackhole'&&k!=='soul')
 const choices=has(s,'showman')?pool:pool.filter(k=>!used.includes(k)&&!s.items.some(a=>a.t===t&&a.k===k))
 return {t,k:pick(s,choices.length?choices:pool)}
}
export const price=(s,a)=>a.free||has(s,'astronomer')&&(a.t==='planet'||a.t==='pack'&&a.k==='celestial')?0:a.rental?1:Math.max(1,Math.floor(((a.t==='joker'?jokers[a.k][2]:a.t==='voucher'?10:a.t==='pack'?[4,6,8][a.big]:a.t==='spectral'?4:3)+({foil:2,holo:3,poly:5,negative:5}[a.ed]||0))*[1,.75,.5][tier(s,'sale')]))
export const sellPrice=(s,a)=>(a.bonus||0)+Math.max(1,Math.floor(price(s,{...a,free:false})/2))
export const afford=(s,p)=>s.money-p>=(has(s,'credit')?-20:0)
export function reroll(s){
 const p=s.chaos?0:s.roll
 if(s.phase!=='shop'||!afford(s,p))return
 for(const j of live(s))if(j.k==='flash')j.n+=2
 s.money-=p;if(s.chaos)s.chaos=false;else s.roll++
 stock(s)
}
export function room(s,a){
 return a.t==='joker'?s.j.length<slots(s)||a.ed==='negative':['tarot','planet','spectral'].includes(a.t)?s.items.length<capacity(s):true
}
export function buy(s,group,i,use=false,ids=[]){
 if(s.phase!=='shop')return
 const a=group==='voucher'?(s.voucher&&{t:'voucher',k:s.voucher}):s[group]?.[i]
 if(!a||!afford(s,price(s,a))||(use?!usable(s,a,ids):!room(s,a)))return
 s.money-=price(s,a)
 if(a.t==='voucher'){
  s.v.push(a.k);if(group==='voucher')s.voucher=null;else s.extraV.splice(i,1)
  if(a.k.startsWith('down'))s.ante=Math.max(0,s.ante-1)
  if(a.k.startsWith('roll'))s.roll=Math.max(0,s.roll-2)
  if(a.k.startsWith('stock')){const old=s.goods;stock(s);s.goods=[...old,s.goods[0]]}
 }else{
  s[group].splice(i,1)
  if(a.t==='pack')openPack(s,a)
  else if(use)apply(s,a,ids)
  else collect(s,a)
 }
}
function collect(s,a){
 if(a.t==='joker')s.j.push(a)
 else if(a.t==='card')addCard(s,a)
 else give(s,a)
}
export function sell(s,group,i){
 const a=s[group][i];if(!a||a.eternal)return
 s.money+=sellPrice(s,a);s[group].splice(i,1)
 for(const j of live(s))if(j.k==='fire')j.n++
 if(group==='j'&&!a.expired){
  if(a.k==='cola')s.doubles++
  if(a.k==='invisible'&&a.n>=2&&s.j.length){const copy=pick(s,s.j);s.j.push({...copy,ed:copy.ed==='negative'?null:copy.ed,n:copy.k==='invisible'?0:copy.n})}
  if(a.k==='lucha'&&s.phase==='play'&&s.blind===2){s.disabled=true;s.off=-1;s.forced=null;s.hidden=[]}
 }
 if(group==='j'){s.sold=true;if(i===s.off)s.off=-1;else if(i<s.off)s.off--}
 if(s.phase==='play')draw(s)
}
function openPack(s,{k,big},times=1){
 if(has(s,'hallucination')&&rand(s)<odds(s)/2)give(s,consumable(s,'tarot'))
 const choices=[],n=(['buffoon','spectral'].includes(k)?2:3)+(big?2:0)
 for(let i=0;i<n;i++){
  const used=choices.map(a=>a.k)
  const t=k==='celestial'?'planet':k==='arcana'&&!(v(s,'crystal2')&&rand(s)<.2)?'tarot':'spectral'
  choices.push(k==='buffoon'?joker(s,null,used):k==='standard'?playing(s):!i&&k==='celestial'&&v(s,'scope')?{t,k:most(s)}:k!=='celestial'&&rand(s)<.003?{t:'spectral',k:'soul'}:t!=='tarot'&&rand(s)<.003?{t:'spectral',k:'blackhole'}:consumable(s,t,used))
 }
 s.pack={k,big,times,choices,count:big===2?2:1,back:s.phase};s.phase='pack'
 s.hand=['arcana','spectral'].includes(k)?shuffle(s,s.cards.map(c=>c.id)).slice(0,size(s)):[]
 sort(s)
}
export function take(s,i,ids=[]){
 if(s.phase!=='pack')return
 const p=s.pack,a=p.choices[i]
 if(i!==-1){

  if(!a||(['card','joker'].includes(a.t)?!room(s,a):!usable(s,a,ids)))return
  if(['card','joker'].includes(a.t))collect(s,a);else apply(s,a,ids)
  p.choices.splice(i,1)
  if(--p.count&&p.choices.length)return
 }
 if(i===-1)for(const j of live(s))if(j.k==='redcard')j.n+=3
 s.phase=p.back;s.pack=null;s.hand=[]
 if(p.times>1)openPack(s,p,p.times-1)
}
export function usable(s,a,ids=[],owned=false){
 if(!a||!['planet','tarot','spectral'].includes(a.t))return false
 if(a.t==='planet')return true
 const k=a.k,n=(a.t==='tarot'?tarot:spectral)[k][2],space=s.items.length-Number(owned)<capacity(s)
 if(n&&(!ids.length||ids.length>n||ids.some(id=>!s.hand.includes(id))))return false
 if(k==='death')return ids.length===2
 if(k==='aura')return !cards(s,ids)[0].ed
 if(k==='fool')return !!s.previous&&s.previous.k!=='fool'&&space
 if(['priest','emperor'].includes(k))return space
 if(['judge','wraith'].includes(k))return s.j.length<slots(s)
 if(['hex','wheel','ectoplasm'].includes(k))return s.j.some(j=>!j.ed)
 if(k==='ankh')return !!s.j.length
 if(['sigil','ouija','familiar','grim','incant','immolate'].includes(k))return !!s.hand.length
 return true
}
export function useItem(s,i,ids){
 const a=s.items[i];if(!usable(s,a,ids,true))return
 s.items.splice(i,1);apply(s,a,ids)
}
function apply(s,a,ids){
 const {t,k}=a,chosen=cards(s,s.hand.filter(id=>ids.includes(id))),plain=s.j.filter(j=>!j.ed)
 s.notice=''
 if(t==='planet'){s.level[k]++;if(!s.planets.includes(k))s.planets.push(k);for(const j of live(s))if(j.k==='constellation')j.n++}
 if(t==='tarot')s.tarots++
 if(k==='fool')give(s,{...s.previous})
 if(t!=='spectral')s.previous={t,k}
 if(k==='blackhole')s.level=s.level.map(l=>l+1)
 if(k==='hermit')s.money+=Math.min(20,Math.max(0,s.money))
 if(k==='temper')s.money+=Math.min(50,s.j.reduce((n,j)=>n+sellPrice(s,j),0))
 if(k==='priest'||k==='emperor')for(let i=0;i<2;i++)give(s,consumable(s,k==='priest'?'planet':'tarot'))
 if(k==='judge'||k==='wraith'||k==='soul'){s.j.push(joker(s,k==='soul'?3:k==='wraith'?2:null));if(k==='wraith')s.money=0}
 if(k==='wheel'){if(rand(s)<odds(s)*.25)pick(s,plain).ed=edition(s);else s.notice='운명의 수레바퀴 · 실패'}
 if(k==='hang')remove(s,ids)
 if(k==='death')Object.assign(chosen[0],{...chosen[1],id:chosen[0].id,e:chosen[1].e,ed:chosen[1].ed,seal:chosen[1].seal})
 for(const c of chosen){
  const e={lucky:'lucky',empress:'mult',hier:'bonus',lovers:'wild',chariot:'steel',justice:'glass',devil:'gold',tower:'stone'}[k]
  if(e)c.e=e
  if(k==='strength')c.r=c.r===14?2:c.r+1
  const suit=['world','sun','moon','star'].indexOf(k);if(suit>=0)c.s=suit
  const seal={talisman:'gold',deja:'red',medium:'purple',trance:'blue'}[k];if(seal)c.seal=seal
  if(k==='aura')c.ed=edition(s)
  if(k==='crypt'){addCard(s,c);addCard(s,c)}
 }
 if(k==='immolate'){remove(s,shuffle(s,s.hand).slice(0,5));s.money+=20}
 if(['familiar','grim','incant'].includes(k)){
  remove(s,[pick(s,s.hand)])
  for(let i=0;i<({familiar:3,grim:2,incant:4}[k]);i++)addCard(s,{...playing(s,false),r:k==='grim'?14:k==='familiar'?pick(s,[11,12,13]):2+Math.floor(rand(s)*9),e:pick(s,keys(enhancements).filter(e=>e!=='stone'))})
 }
 if(k==='sigil'||k==='ouija'){
  const r=2+Math.floor(rand(s)*13),suit=pick(s,[0,1,2,3])
  for(const c of cards(s,s.hand))if(k==='sigil')c.s=suit;else c.r=r
  if(k==='ouija')s.shrink++
 }
 if(k==='ectoplasm'){pick(s,plain).ed='negative';s.shrink+=++s.ecto}
 if(k==='ankh'||k==='hex'){
  const j=pick(s,k==='hex'?plain:s.j);s.j=s.j.filter(a=>a===j||a.eternal)
  if(k==='hex')j.ed='poly';else if(s.j.length<slots(s))s.j.push({...j,ed:j.ed==='negative'?null:j.ed})
 }
 if(s.phase==='play')draw(s)
}
