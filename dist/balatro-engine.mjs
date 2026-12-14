import {hands,decks,bosses,tags,jokers,tarot,spectral,vouchers,packs,enhancements} from './balatro-data.mjs?v=chain-1'
import {active,has,slots,dead,picture,score,detect,matches,odds,effects} from './balatro-score.mjs?v=chain-1'
import {ordinary,rules,allowed,setupChallenge,challengeLimit,deckLock,maxStake,inspectRun,recordWin,discover,count,unlock,award} from './balatro-progress.mjs?v=chain-1'
const keys=Object.keys,range=n=>Array.from({length:n},(_,i)=>i)
import {rand,stream} from './balatro-rng.mjs?v=replay-1'
import {fronts,poolOrder,sample} from './balatro-pools.mjs?v=replay-1'
export {rand}
const pick=(s,a,key)=>a[Math.floor(rand(s,key)*a.length)],shuffle=(s,a,key='shuffle')=>{
 const next=s.streams?stream(s,key):()=>rand(s)
 a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
const v=(s,k)=>+s.v.includes(k),tier=(s,k)=>v(s,k)+v(s,k+'2')
const copies=(s,k)=>effects(s).filter(a=>a.k===k).length
const amount=(s,k)=>live(s).filter(j=>j.k===k).length
function replaceJokers(s,next){
 const disabled=s.j[s.off]
 s.j=next;s.off=next.indexOf(disabled)
}
function crimson(s){
 const choices=s.j.map((j,i)=>j.expired?-1:i).filter(i=>i>=0)
 s.off=pick(s,choices.length>1?choices.filter(i=>i!==s.off):choices,'crimson_heart')??-1
}
const live=s=>s.j.filter((a,i)=>i!==s.off&&!a.expired)
// Hands and discards a blind starts with, before boss effects.
export const perRound=s=>[Math.max(1,(rules(s).hands??4)-amount(s,'troubadour')+(s.deck==='blue')-(s.deck==='black')+tier(s,'hand')-v(s,'down')),Math.max(0,(rules(s).dis??3)+(s.deck==='red'&&!s.challenge)+tier(s,'discard')-v(s,'down2')-(s.stake>=4)+amount(s,'drunk')+3*amount(s,'andy'))]
export const capacity=s=>2+s.items.filter(a=>a.ed==='negative').length+v(s,'crystal')-(s.deck==='nebula')
export const size=s=>Math.max(0,(rules(s).size??8)-(s.challenge===7?Math.floor(Math.max(0,s.money)/5):0)+2*(s.deck==='painted')+tier(s,'size')+amount(s,'juggler')+2*amount(s,'troubadour')-amount(s,'andy')-2*amount(s,'stunt')+live(s).reduce((n,j)=>n+(j.k==='bean'?5-j.n:0),0)+s.extra-s.shrink-(s.phase==='play'&&active(s)==='manacle'))
export const cards=(s,ids)=>ids.map(id=>s.cards.find(c=>c.id===id)).filter(Boolean)
export const most=s=>Math.max(...s.played)?s.played.lastIndexOf(Math.max(...s.played)):0
function usage(s,group,key){
 if(!s.profile||!ordinary(s))return
 const all=s.profile.usage??={},counts=all[group]??={}
 counts[key]=(counts[key]||0)+1
}
export const stakes=['白 화이트','赤 레드','綠 그린','黑 블랙','靑 블루','紫 퍼플','橙 오렌지','金 골드']
export const difficulty=['기본 규칙','스몰 블라인드 보상 없음','목표 점수 증가','영구 조커 등장','버리기 −1','목표 점수 추가 증가','소멸 조커 등장','임대 조커 등장']
const goals=[[300,800,2000,5000,11000,20000,35000,50000],[300,900,2600,8000,20000,36000,60000,100000],[300,1000,3200,9000,25000,60000,110000,200000]]
export function target(s,b=s.blind){
 const g=goals[s.stake>=5?2:s.stake>=2?1:0],d=s.ante-8
 let n=d<=0?(g[Math.max(0,s.ante-1)]||100):g[7]*Math.pow(1.6+(.75*d)**(1+.2*d),d)
 if(s.ante<=0)n=100
 if(d>0){const unit=10**(Math.floor(Math.log10(n))-1);n=Math.floor(n/unit)*unit}
 return Math.round(n*[1,1.5,s.boss==='needle'?1:s.disabled||has(s,'chicot')?2:bosses[s.boss][3]||2][b]*(s.deck==='plasma'?2:1))
}
export const reward=(s,b=s.blind)=>s.challenge===1||s.challenge===19&&b<2||b===0&&s.stake?0:[3,4,s.ante>0&&s.ante%8===0?8:5][b]
const bossKey=k=>['amber','cerulean','crimson','verdant','violet'].includes(k)?'final_'+k:k
function chooseBoss(s){
 const final=s.ante>0&&s.ante%8===0
 // Count offers, including bosses replaced by a tag or voucher. Older
 // saves recorded only completed bosses and the currently visible one.
 s.bossUses??=Object.fromEntries([...(s.past||[]),s.boss].filter(Boolean).map(k=>[k,1]))
 const pool=keys(bosses).filter(k=>allowed(s,'boss',k)&&((bosses[k][2]===8)===final)&&(bosses[k][2]||1)<=Math.max(1,s.ante))
 const least=Math.min(...pool.map(k=>s.bossUses[k]||0))
 s.boss=pick(s,pool.filter(k=>(s.bossUses[k]||0)===least).sort((a,b)=>bossKey(a).localeCompare(bossKey(b))),'boss')
 s.bossUses[s.boss]=least+1
}
function ante(s){
 // The Ox freezes the previous boss result. On ties the last Lua table
 // entry wins, unlike Telescope's ranking order. Rerolls keep the snapshot.
 const best=Math.max(...s.played)
 s.ox=best?handOrder.findLast(i=>s.played[i]===best):0
 s.disabled=false;s.blind=0;s.skipped=[];s.used=[];s.rerolled=false;chooseBoss(s)
 const discovered=k=>!s.profile||s.challenge||!['foil','holo','poly','negative'].includes(k)||s.profile.seen.includes('edition/'+k)
 const tagPool=keys(tags).filter(k=>allowed(s,'tag',k)&&discovered(k)&&(s.ante>1||!['negative','planet','money','discard','standard','celestial','buffoon','spectral','top'].includes(k)))
 // The tutorial forces Handy then Garbage without polling (tutorial_progress.forced_tags).
 s.tags=s.tutorial&&s.ante===1&&s.round===0?['money','discard']:s.streams?range(2).map(()=>sample(s,poolOrder.tag,tagPool,'Tag'+s.ante)):shuffle(s,tagPool).slice(0,2)
 // Returning to an Ante via Hieroglyph or Petroglyph reuses its three
 // choices, even if a secret hand has become visible since the first visit.
 const history=s.orbitalChoices??={}
 const visible=handOrder.filter(i=>i<9||s.played[i])
 s.orbits=history[s.ante]??=range(3).map(()=>pick(s,visible,'orbital'))
 // Lua table traversal can assign different hands across builds. For the
 // guided run, follow the recorded PC route on its first orbital reward.
 if(s.tutorial&&s.ante===2&&s.tags[0]==='planet')s.orbits[0]=5
 s.orbit=s.orbits[0]
 s.voucher=s.tutorial&&s.ante===1&&s.round===0?'hand':sample(s,poolOrder.voucher,keys(vouchers).filter(k=>allowed(s,'voucher',k)&&!v(s,k)&&(!k.endsWith('2')||v(s,k.slice(0,-1)))),'Voucher'+s.ante)||null
}
export function start(deck='red',seed='',stake=0,profile=null,challenge=0,tutorial=false){
 if(challenge){
  if(!Number.isInteger(challenge)||challenge<1||challenge>20||profile&&challenge>challengeLimit(profile))throw Error('locked challenge')
  deck='red';stake=0
 }else if(profile&&(deckLock(profile,deck)||!Number.isInteger(stake)||stake<0||stake>maxStake(profile,deck)))throw Error('locked deck or stake')
 tutorial=!!tutorial&&!challenge&&!seed&&deck==='red'&&!stake
 const seeded=!!seed
 if(tutorial)seed='TUTORIAL'
 if(!decks[deck])throw Error('deck')
 seed=seed?seed.trim().toUpperCase().replaceAll('0','O'):range(8).map(()=>'123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random()*35)]).join('')
 const s={deck,seed,seeded,stake,profile,challenge,inflation:0,redeemed:0,streams:{},replayVersion:1,tutorial,
 phase:'blind',planets:[],throws:0,ante:1,round:0,money:deck==='yellow'?14:4,cards:[],uid:0,hand:[],pile:[],j:[],items:[],v:({magic:['crystal'],nebula:['scope'],zodiac:['stock','tarot','planet']})[deck]||[],
 level:hands.map(()=>1),played:hands.map(()=>0),seen:[],past:[],pending:[],invest:0,extra:0,shrink:0,ecto:0,doubles:0,tarots:0,best:0,skips:0,discards:0,shops:0,sort:'rank',off:-1,hidden:[],forced:null,pack:null,won:false}
 if(deck==='magic')s.items=[{t:'tarot',k:'fool'},{t:'tarot',k:'fool'}]
 if(deck==='ghost')s.items=[{t:'spectral',k:'hex'}]
 // Creation IDs follow the original sorted card keys, even when Checkered
 // changes a suit. Subsequent rounds shuffle these IDs and draw from the end.
 const baseDeck=deck==='erratic'?fronts.map(()=>pick(s,fronts,'erratic')).sort((a,b)=>fronts.indexOf(a)-fronts.indexOf(b)):fronts
 for(const {s:suit,r} of baseDeck){
  if(deck==='abandoned'&&r>10&&r<14)continue
  s.cards.push({id:++s.uid,r,s:deck==='check'?suit%2:suit})
 }
 if(challenge)setupChallenge(s)
 s.initialSize=s.cards.length;targets(s);ante(s);inspectRun(s,size(s));return s
}
function targets(s){
 // Older saves have already advanced the shared keys. Keep those positions.
 const legacy=!s.streams||Object.hasOwn(s.streams,'idol')
 const key=(name,old=name)=>legacy?old:name+s.ante
 const ranked=s.cards.filter(a=>a.e!=='stone').sort((a,b)=>a.id-b.id)
 const fromDeck=name=>ranked.length?pick(s,ranked,name):null
 const c=fromDeck(key('idol'))||{r:14,s:0}
 s.idol={r:c.r,s:c.s}
 s.mail=fromDeck(key('mail'))?.r??14
 s.castle=fromDeck(key('cas','castle'))?.s??0
 s.ancient=pick(s,[0,1,2,3].filter(i=>i!==s.ancient),key('anc','ancient'))
}
// Lua pairs(G.GAME.hands) order, including secret hands only once visible.
const handOrder=[10,6,5,1,0,8,4,2,11,9,3,7]
function todoHand(s,old){
 return pick(s,handOrder.filter(i=>i!==old&&(i<9||s.played[i])),'to_do')
}
function common(s,source='rif'){for(let i=0;i<2&&s.j.length<slots(s);i++)s.j.push(joker(s,0,[],false,source))}
function do_leaveShop(s){
 if(s.phase!=='shop')return
 revealVouchers(s)
 for(let i=copies(s,'perkeo');i>0&&s.items.length;i--)s.items.push({...pick(s,s.items,'perkeo'),ed:'negative'})
 s.goods=[];s.packs=[];s.extraV=[]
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
  const hidden=(b==='house'&&!s.seen.length&&!s.thrown)||(b==='fish'&&after)||(b==='wheel'&&rand(s,'wheel')<odds(s)/7)||(b==='mark'&&picture(s,c))
  // The challenge rolls separately even if the blind already hid this card.
  if((s.challenge===5&&rand(s,'flipped_card')<.25)||hidden)s.hidden.push(id)
 }
 if(b==='cerulean'&&!s.hand.includes(s.forced))s.forced=pick(s,s.hand,'cerulean_bell')??null
 sort(s)
 if(!s.hand.length||size(s)===0)s.phase='lost'
}
function do_begin(s){
 if(s.phase!=='blind')return
 usage(s,'decks',s.deck)
 for(const j of s.j)usage(s,'jokers',j.k)
 discover(s,'boss',s.blind===2?s.boss:['small','big'][s.blind])
 Object.assign(s,{roundPlayed:[],phase:'play',disabled:false,round:s.round+1,score:0,seen:[],hand:[],hidden:[],forced:null,sold:false,thrown:0,last:null,pile:[]})
 const b=active(s)
 s.off=-1
 if(s.blind===2&&has(s,'chicot'))s.disabled=true
 let certificates=0
 for(const {j,card,k} of effects(s)){
  if(!s.j.includes(j)||!s.j.includes(card)||!k)continue
  if(card!==j&&!['marble','certificate','cartomancer','riff'].includes(k))continue
  if(j.k==='marble')addCard(s,{...pick(s,fronts,'marb_fr'),e:'stone'})
  if(j.k==='certificate')certificates++
  if(j.k==='cartomancer')generate(s,'tarot','car')
  if(j.k==='riff')common(s)
  if(j.k==='road')j.n=0
  if(j.k==='dagger'){
   const next=s.j[s.j.indexOf(j)+1]
   if(next&&!next.eternal){j.n+=2*sellPrice(s,next);replaceJokers(s,s.j.filter(a=>a!==next))}
  }
  if(j.k==='madness'&&s.blind!==2){
   j.n++;const victim=pick(s,s.j.filter(a=>a!==j&&!a.eternal),'madness')
   if(victim)replaceJokers(s,s.j.filter(a=>a!==victim))
  }
 }
 if(b==='amber')s.j=[...s.j.filter(j=>j.pinned),...shuffle(s,s.j.filter(j=>!j.pinned),'aajk')]
 ;[s.left,s.dis]=perRound(s)
 s.removedHands=b==='needle'?s.left-1:0;s.removedDis=b==='water'?s.dis:0
 s.left-=s.removedHands;s.dis-=s.removedDis
 if(copies(s,'burglar')){s.left+=3*copies(s,'burglar');s.dis=0}
 // Marble joins the one round shuffle. Certificate arrives after the opening deal.
 s.pile=shuffle(s,s.cards.map(c=>c.id),'nr'+s.ante)
 draw(s)
 for(let i=0;i<certificates;i++){
  const front=pick(s,fronts,'cert_fr'),r=rand(s,'certsl')
  addCard(s,{...front,seal:r>.75?'red':r>.5?'blue':r>.25?'gold':'purple'})
  s.hand.push(s.uid)
 }
 if(certificates)sort(s)
 // Crimson Heart disables a Joker once the opening hand is drawn, after setting-blind effects (Blind:drawn_to_hand).
 if(active(s)==='crimson')crimson(s)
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
 for(const j of live(s))if(j.k==='holo')j.n++
}
function give(s,item){if(s.items.length<capacity(s)&&item)s.items.push(item)}
function generate(s,t,source){
 if(s.items.length<capacity(s))give(s,consumable(s,t,[],source))
}
function toss(s,ids){
 if(!ids.length)return
 // Rank, suit and face triggers ignore disabled cards. Quantity effects count the whole discard.
 const discarded=cards(s,ids).filter(c=>!dead(s,c))
 s.money+=5*copies(s,'mail')*discarded.filter(c=>c.r===s.mail&&c.e!=='stone').length
 if(discarded.filter(c=>picture(s,c)).length>=3)s.money+=5*copies(s,'faceless')
 for(const j of live(s)){
  if(j.k==='castle')j.n+=3*discarded.filter(c=>matches(s,c,s.castle)).length
  if(j.k==='road')j.n+=discarded.filter(c=>c.r===11&&c.e!=='stone').length
  if(j.k==='yorick')j.n+=ids.length
 }
 for(const c of discarded)if(c.seal==='purple')generate(s,'tarot','8ba')
 // Trading Card checks the discarded group, including a lone Hook victim.
 // Each real copy pays, but destruction and its listeners happen only once.
 const trades=!s.thrown&&ids.length===1?amount(s,'trading'):0
 if(trades){s.money+=3*trades;remove(s,ids)}
 s.hand=s.hand.filter(id=>!ids.includes(id));s.discards+=ids.length
 // Every discard, including The Hook's, costs Green Joker 1 Mult.
 for(const j of live(s))if(j.k==='green')j.n=Math.max(0,j.n-1)
 for(const j of live(s))if(j.k==='ramen')j.n+=ids.length
 replaceJokers(s,s.j.filter(j=>j.k!=='ramen'||j.n<100))
}
function do_act(s,ids,discard=false){
 if(s.phase!=='play'||!ids.length||ids.length>5||new Set(ids).size!==ids.length||ids.some(id=>!s.hand.includes(id))||(s.forced!=null&&!ids.includes(s.forced)))return
 if(discard){
  if(!s.dis)return
  const discarded=cards(s,ids)
  count(s,'discarded',ids.length)
  if(ids.length===5&&discarded.every(c=>c.r===11&&c.e!=='stone'))unlock(s,'road')
  if(detect(s,discarded).name==='로열 플러시')unlock(s,'brain')
  if(s.challenge===18)s.money--
  s.dis--;s.throws++
  if(!s.thrown&&copies(s,'burnt'))s.level[detect(s,cards(s,ids)).i]+=copies(s,'burnt')
  toss(s,ids)
  s.thrown++
  draw(s,false,true);rescue(s);return
 }
 const played=cards(s,s.hand.filter(id=>ids.includes(id)))
 count(s,'hands');count(s,'played',ids.length);count(s,'faces',played.filter(c=>picture(s,c)).length)
 if(played.length===5&&played.every(c=>c.e==='gold'))unlock(s,'ticket')
 if(played.filter(c=>c.r===7&&matches(s,c,2)).length>=4)unlock(s,'seeing')
 s.roundPlayed??=[];s.roundPlayed.push(...ids)
 const hearts=s.cards.filter(c=>c.s===1&&c.e!=='stone')
 if(hearts.length&&hearts.every(c=>s.roundPlayed.includes(c.id)))unlock(s,'queen')
 s.hand=s.hand.filter(id=>!ids.includes(id))
 if(active(s)==='hook'){
  // Two distinct selections in creation order. Reordering the visible hand
  // must not change the cards taken by the Hook.
  const pool=[...s.hand].sort((a,b)=>a-b),discarded=[]
  while(pool.length&&discarded.length<2)discarded.push(...pool.splice(Math.floor(rand(s,'hook')*pool.length),1))
  toss(s,discarded)
 }
 if(active(s)==='tooth')s.money-=ids.length
 const single=!s.seen.length&&played.length===1&&!detect(s,played).blocked
 if(single)for(let n=copies(s,'dna');n>0;n--){addCard(s,played[0]);s.hand.push(s.uid)}
 const result=score(s,played,cards(s,s.hand),key=>rand(s,key),(t,source)=>generate(s,t,source),sellPrice)
 usage(s,'hands',result.i)
 if(single&&!dead(s,played[0])&&played[0].r===6&&played[0].e!=='stone'&&has(s,'sixth')){result.broken.push(played[0].id);generate(s,'spectral','sixth')}
 if(result.name==='로열 플러시')award(s,14)
 if(result.i===5&&played.length===5&&played.every(c=>c.e==='wild'))award(s,10)
 if(cards(s,result.broken).filter(c=>c.e==='glass').length>=2)award(s,13)
 if(s.challenge===10)for(const c of cards(s,result.scoring||[]))c.spent=true
 s.used.push(...ids);remove(s,result.broken);s.last=result;s.left--;s.score+=result.total;s.best=Math.max(s.best,result.total)
 replaceJokers(s,s.j.filter((j,i)=>i===s.off||j.expired||(j.k!=='ice'||(j.n+=5)<100)&&(j.k!=='seltzer'||++j.n<10)))
 if(s.score>=target(s))settle(s)
 else if(!s.left)s.phase='lost'
 else{if(active(s)==='crimson')crimson(s);draw(s,true,true)}
 rescue(s)
 return result
}
function rescue(s){
 if(s.phase!=='lost'||s.score<target(s)/4||!s.last)return
 const bones=live(s).find(j=>j.k==='bones')
 if(bones){replaceJokers(s,s.j.filter(j=>j!==bones));settle(s,true)}
}
const interestCap=s=>[5,10,20][tier(s,'interest')]
export function baseInterest(s,balance=s.money){
 return s.deck==='green'||[1,6].includes(s.challenge)?0:Math.min(interestCap(s),Math.floor(Math.max(0,balance)/5))
}
function settle(s,rescued=false){
 const green=s.deck==='green',boss=s.blind===2,noIncome=[1,6].includes(s.challenge)
 const cap=interestCap(s)
 count(s,'single',s.seen.length===1?1:0,s.seen.length!==1)
 if(boss&&s.last.i===0)unlock(s,'chad')
 if(boss&&s.seen.length===1&&!s.thrown)unlock(s,'matador')
 if(boss&&s.ante===4&&s.challenge===11&&!s.typecast){
  s.typecast=true
  for(const j of s.j)j.eternal=true
 }
 let gold=0,rent=0
 const payouts=[]
 for(const c of cards(s,s.hand))if(!dead(s,c)){
  for(let i=0;i<1+(c.seal==='red')+copies(s,'mime');i++){
   if(c.e==='gold')gold+=3
   if(c.seal==='blue')give(s,{t:'planet',k:s.last.i})
  }
 }
 const moons=amount(s,'moon')
 replaceJokers(s,s.j.filter((j,i)=>{
  if(j.rental)rent+=3
  // Income is counted after the Perishable countdown, so a Joker that perishes this round pays nothing (calculate_dollar_bonus checks debuff).
  const income=[],pay=n=>{if(n)income.push([jokers[j.k][0],n])}
  if(i!==s.off&&!j.expired){
   if(j.k==='todo')j.todo=todoHand(s,j.todo??s.todo)
   if(j.k==='gold')pay(4)
   if(j.k==='delay'&&!s.thrown)pay(2*s.dis)
   if(j.k==='cloud')pay(s.cards.filter(c=>c.r===9&&c.e!=='stone').length)
   if(j.k==='satellite')pay(s.planets.length)
   if(j.k==='gift')for(const a of [...s.j,...s.items])a.bonus=(a.bonus||0)+1
   if(j.k==='egg')j.bonus=(j.bonus||0)+3
   if(j.k==='invisible')j.n++
   if(j.k==='bean'&&++j.n>=5)return false
   if(j.k==='fire'&&boss)j.n=0
   if(j.k==='rocket'){if(boss)j.n+=2;pay(1+j.n)}
  }
  const active=i!==s.off&&!j.expired
  if(j.life&&!--j.life)j.expired=true
  if(active&&!j.expired)payouts.push(...income)
  if(!active)return true
  if(j.k==='banana'&&rand(s,'gros_michel')<odds(s)/6){s.banana=true;return false}
  return !(j.k==='popcorn'&&(j.n+=4)>=20||j.k==='cav'&&rand(s,'cavendish')<odds(s)*.001)
 }))
 // Gold and rental charges resolve before interest. The remaining receipt
 // is paid once by cash(), including when a saved cash-out is resumed.
 s.money+=gold-rent;s.adjustments=[['금 카드',gold],['임대료',-rent]].filter(([,n])=>n)
 const interest=baseInterest(s)
 count(s,'interest',interest===cap?1:0,interest!==cap)
 s.pay=[[rescued?'미스터 본즈 · 구조':'블라인드 보상',rescued?0:reward(s)],['남은 핸드 × '+s.left,noIncome?0:s.left*(green?2:1)],['남은 버리기',green?s.dis:0],['이자',(1+moons)*interest],...payouts,['투자 태그',boss?s.invest:0]]
 if(boss){s.invest=0;if(s.deck==='anaglyph')s.doubles++}
 s.unusedDiscards=(s.unusedDiscards||0)+s.dis
 s.phase='cash';s.extra=0;s.off=-1;s.forced=null
}
function do_cash(s){
 if(s.phase!=='cash')return
 s.money+=s.pay.reduce((a,p)=>a+p[1],0)
 s.hand=[];s.pile=[];s.hidden=[]
 if(s.blind===2&&s.ante===8&&!s.won){s.won=true;s.phase='won';recordWin(s);return}
 nextShop(s)
}
function do_nextShop(s){
 if(!['cash','won'].includes(s.phase)||s.challenge&&s.phase==='won')return
 if(s.blind===2){s.past.push(s.boss);s.ante++;ante(s)}else s.blind++
 // Tarot and Spectral packs draw from the deck shuffled at cash-out.
 // Keep that order across purchases, saves and a subsequent skip tag.
 s.packPile=shuffle(s,s.cards.map(c=>c.id),'cashout'+s.ante)
 targets(s);s.phase='shop';s.shops++;s.free=s.pending.includes('free');s.roll=s.pending.includes('reroll')?0:5-2*tier(s,'roll');s.chaos=amount(s,'chaos')
 s.offerTags=[...(s.offerTags||[]),...s.pending.filter(k=>['rare','uncommon','foil','holo','poly','negative'].includes(k))]
 if(s.tutorial&&s.shops===1)s.goods=[{t:'tarot',k:'empress'},{t:'joker',k:'joker',n:0}]
 else stock(s)
 s.extraV=[]
 // The base voucher can be redeemed while the tag is arriving. Persist
 // this choice so touch input and resumed games get the same opportunity.
 s.voucherTags=s.pending.filter(k=>k==='voucher').length
 if(!s.voucher||!afford(s,price(s,{t:'voucher',k:s.voucher})))revealVouchers(s)
 s.pending=[]
 // Original pack weights in hundredths, with banned packs removed before the roll.
 const packPool=poolOrder.pack.filter(k=>allowed(s,'pack',k)).flatMap(k=>
  (k==='buffoon'?[120,60,15]:k==='spectral'?[60,30,7]:[400,200,50]).map((weight,big)=>({k,big,weight})))
 s.packs=range(2).map(i=>{
  const first=s.shops===1&&!i&&allowed(s,'pack','buffoon')
  if(first)return {t:'pack',k:'buffoon',big:0}
  let r=rand(s,'shop_pack'+s.ante)*packPool.reduce((n,p)=>n+p.weight,0)
  const {k,big}=packPool.find(p=>(r-=p.weight)<0)
  return {t:'pack',k,big}
 })
 if(s.free)for(const a of [...s.goods,...s.packs])a.free=true
}
export function revealVouchers(s){
 if(s.phase!=='shop')return
 while(s.voucherTags>0){
  s.voucherTags--
  const key=sample(s,poolOrder.voucher,keys(vouchers).filter(a=>allowed(s,'voucher',a)&&!v(s,a)&&a!==s.voucher&&!s.extraV.some(x=>x.k===a)&&(!a.endsWith('2')||v(s,a.slice(0,-1)))),'Voucher_fromtag')
  if(key)s.extraV.push({t:'voucher',k:key})
 }
}
function do_skip(s){
 if(s.phase!=='blind'||s.blind===2||s.tutorial&&s.round===0)return
 s.skipped??=[];s.skipped.push(s.blind)
 const k=s.tags[s.blind++],n=1+s.doubles;s.skips++
 discover(s,'tag',k)
 if(k==='twice'){s.doubles++;return}
 s.doubles=0
 for(let t=0;t<n;t++){
  if(k==='boss')chooseBoss(s)
  else if(k==='speed')s.money+=s.skips*5
  else if(k==='discard')s.money+=s.unusedDiscards||0
  else if(k==='top')common(s,'top')
  else if(k==='cash')s.invest+=25
  else if(k==='money')s.money+=s.played.reduce((a,b)=>a+b,0)
  else if(k==='double')s.money+=Math.min(40,Math.max(0,s.money))
  else if(k==='hand')s.extra+=3
  else if(k==='planet')s.level[s.orbits?.[s.blind-1]??s.orbit]+=3
  else if(packs[k]){if(!t)openPack(s,{k,big:k==='spectral'?0:2},n)}
  else s.pending.push(k)
 }
}
function do_rerollBoss(s){
 if(s.phase==='blind'&&v(s,'boss')&&(!s.rerolled||v(s,'boss2'))&&afford(s,10)){s.money-=10;s.rerolled=true;chooseBoss(s)}
}
const planets=s=>range(12).filter(i=>i<9||s.played[i])
function edition(s,key='aura'){
 const r=rand(s,key)
 return r<.5?'foil':r<.85?'holo':'poly'
}
// One roll, with a fixed Negative threshold even after Hone and Glow Up.
export function jokerEdition(r,rate=1){
 return r<.003?'negative':r<.006*rate?'poly':r<.02*rate?'holo':r<.04*rate?'foil':null
}
function joker(s,rare,exclude=[],store=false,source=store?'sho':'gen'){
 const key=source+s.ante
 const roll=rare==null?rand(s,'rarity'+s.ante+source):0,rarity=rare??(roll<.7?0:roll<.95?1:2)
 const eligible=keys(jokers).filter(k=>allowed(s,'joker',k)&&(!['stone','steel','glass','cat','ticket'].includes(k)||s.cards.some(c=>c.e===({cat:'lucky',ticket:'gold'}[k]||k))))
 const onDisplay=[...(s.goods||[]),...(s.pack?.choices||[])]
 const all=eligible.filter(k=>(k==='cav'?s.banana:k!=='banana'||!s.banana)&&(has(s,'showman')||!s.j.some(j=>j.k===k)&&!onDisplay.some(a=>a.t==='joker'&&a.k===k)&&!exclude.includes(k)))
 const pool=all.filter(k=>(jokers[k][4]||0)===rarity)
 const fallback=eligible.filter(k=>(jokers[k][4]||0)===rarity&&k!=='cav')
 const unstamped=rarity===3&&s.stake===7&&!s.legendOffered&&!s.seeded?pool.filter(k=>s.profile?.stickers[k]!==7):[]
 if(rarity===3)s.legendOffered=true
 const candidates=unstamped.length?unstamped:pool.length?pool:fallback
 const k=sample(s,poolOrder.joker[rarity],candidates,rarity===3?'Joker4':'Joker'+(rarity+1)+key)||'joker',a={t:'joker',k,n:0}
 if(k==='todo')a.todo=todoHand(s)
 const ed=jokerEdition(1-rand(s,'edi'+key),2**tier(s,'shine'))
 if(ed)a.ed=ed
 if(s.challenge===8)a.eternal=true
 if(!store)return a
 const pack=source==='buf',sticker=1-rand(s,(pack?'packetper':'etperpoll')+s.ante)
 if(s.stake>=3&&sticker<.3&&!['ice','popcorn','banana','cav','ramen','bean','bones','seltzer','cola','lucha','invisible'].includes(k))a.eternal=true
 if(s.stake>=6&&sticker>=.3&&sticker<.6&&!['dagger','ride','runner','constellation','green','redcard','madness','square','vampire','rocket','obelisk','cat','flash','pants','castle','wee','holo','glass'].includes(k))a.life=5
 if(s.stake>=7&&rand(s,(pack?'packssjr':'ssjr')+s.ante)>.7)a.rental=true
 return a
}
function standardCard(s){
 const a={t:'card',...pick(s,fronts,'frontsta'+s.ante)}
 if(rand(s,'stdset'+s.ante)>.6)a.e=pick(s,['bonus','mult','wild','glass','steel','stone','gold','lucky'],'Enhancedsta'+s.ante)
 if(rand(s,'stdseal'+s.ante)>.8)a.seal=pick(s,['purple','gold','blue','red'],'stdsealtype'+s.ante)
 const r=rand(s,'standard_edition'+s.ante)
 // Standard packs double the normal edition thresholds and exclude Negative.
 const rate=2**tier(s,'shine')
 if(r>1-.08*rate)a.ed=r>1-.012*rate?'poly':r>1-.04*rate?'holo':'foil'
 return a
}
function shopCard(s,enhance){
 const a={t:'card',...pick(s,fronts,'frontsho'+s.ante)}
 if(v(s,'card2')){
  if(enhance)a.e=pick(s,['bonus','mult','wild','glass','steel','stone','gold','lucky'],'Enhancedsho'+s.ante)
  if(rand(s,'illusion')>.8)a.ed=edition(s,'illusion')
 }
 return a
}
function stock(s,append=false){
 const weight=k=>[4,9.6,32][tier(s,k)],pool={joker:rules(s).noShop?0:20,tarot:weight('tarot'),planet:weight('planet'),card:v(s,'card')*4,spectral:s.deck==='ghost'?2:0}
 if(!append)s.goods=[]
 const amount=append?1:2+tier(s,'stock')
 for(let i=0;i<amount;i++){
  const used=s.goods.map(a=>a.k)
  s.offerTags??=[]
  const rarity=s.offerTags.findIndex(k=>k==='rare'||k==='uncommon')
  const specialSource=s.offerTags[rarity]==='rare'?'rta':'uta'
  let a
  if(rarity>=0){
   // A rarity tag supplies this slot before the ordinary shop rolls.
   a={...joker(s,s.offerTags.splice(rarity,1)[0]==='rare'?2:1,used,true,specialSource),free:true}
  }else{
   let r=rand(s,'cdt'+s.ante)*Object.values(pool).reduce((a,b)=>a+b,0)
   // Illusion rolls while constructing the weighted pool, even for a non-card slot.
   const enhanced=!!v(s,'card2')&&rand(s,'illusion')>.6
   const t=keys(pool).find(k=>(r-=pool[k])<0)
   a=t==='joker'?joker(s,null,used,true):t==='card'?shopCard(s,enhanced):consumable(s,t,used,'sho')
  }
  const ed=s.offerTags.findIndex(k=>['foil','holo','poly','negative'].includes(k))
  if(a.t==='joker'&&!a.ed&&ed>=0){a.ed=s.offerTags.splice(ed,1)[0];a.free=true}
  s.goods.push(a)
 }
}
function consumable(s,t,used=[],source='gen'){
 const pool=(t==='planet'?planets(s):t==='tarot'?keys(tarot):keys(spectral).filter(k=>k!=='blackhole'&&k!=='soul')).filter(k=>allowed(s,t,k))
 const existing=[...s.items,...(s.goods||[]),...(s.pack?.choices||[])]
 const choices=has(s,'showman')?pool:pool.filter(k=>!used.includes(k)&&!existing.some(a=>a.t===t&&a.k===k))
 return {t,k:sample(s,poolOrder[t],choices.length?choices:pool,t[0].toUpperCase()+t.slice(1)+source+s.ante)}
}
export const price=(s,a)=>a.free||has(s,'astronomer')&&(a.t==='planet'||a.t==='pack'&&a.k==='celestial')?0:a.rental?1:Math.max(1,Math.floor(((a.t==='joker'?jokers[a.k][2]:a.t==='voucher'?10:a.t==='pack'?[4,6,8][a.big]+(s.tutorial&&s.shops===1?3:0):a.t==='spectral'?4:a.t==='card'?1:3)+({foil:2,holo:3,poly:5,negative:5}[a.ed]||0)+(s.inflation||0)+.5)*[1,.75,.5][tier(s,'sale')]))
export const sellPrice=(s,a)=>(a.bonus||0)+Math.max(1,Math.floor(price(s,{...a,free:false})/2))
export const afford=(s,p)=>p===0||s.money-p>=(has(s,'credit')?-20:0)
function do_reroll(s){
 const p=s.chaos?0:s.roll
 if(s.phase!=='shop'||!afford(s,p))return
 revealVouchers(s)
 for(const j of live(s))if(j.k==='flash')j.n+=2
 s.shopRolls=(s.shopRolls||0)+1;count(s,'rerolls');count(s,'spent',p)
 s.money-=p;if(s.chaos)s.chaos--;else s.roll++
 stock(s)
}
export function room(s,a){
 return a.t==='joker'?s.j.length<slots(s)||a.ed==='negative':['tarot','planet','spectral'].includes(a.t)?s.items.length<capacity(s):true
}
function do_buy(s,group,i,use=false,ids=[]){
 if(s.phase!=='shop'||!['voucher','extraV','goods','packs'].includes(group))return
 const a=group==='voucher'?(s.voucher&&{t:'voucher',k:s.voucher}):s[group]?.[i]
 if(!a||!afford(s,price(s,a))||(use?!usable(s,a,ids):!room(s,a)))return
 const paid=price(s,a);s.money-=paid;count(s,'spent',paid)
 if(s.challenge===12)s.inflation++
 discover(s,a.t,a.t==='pack'?a.k+a.big:a.k)
 if(['planet','tarot','card'].includes(a.t))count(s,a.t)
 if(a.t==='voucher'){
  usage(s,'voucher',a.k);s.redeemed=(s.redeemed||0)+1;if(a.k==='blank')count(s,'blank')
  s.v.push(a.k);if(group==='voucher')s.voucher=null;else s.extraV.splice(i,1)
  if(a.k.startsWith('down')){
   // Preserve the current choices when resuming a pre-history save.
   if(s.orbits)(s.orbitalChoices??={})[s.ante]??=s.orbits
   s.ante--
  }
  if(a.k.startsWith('roll'))s.roll=Math.max(0,s.roll-2)
  if(a.k.startsWith('stock'))stock(s,true)
  revealVouchers(s)
 }else{
  revealVouchers(s)
  s[group].splice(i,1)
  if(a.t==='pack')openPack(s,a)
  else if(use)apply(s,a,ids)
  else collect(s,a)
 }
}
function collect(s,a){
 if(a.t==='joker'){s.j.push(a);if(a.k==='chaos')s.chaos=(+s.chaos||0)+1}
 else if(a.t==='card')addCard(s,a)
 else give(s,a)
}
function do_sell(s,group,i){
 if(!['j','items'].includes(group)||['cash','won','lost'].includes(s.phase))return
 const a=s[group][i];if(!a||a.eternal)return
 revealVouchers(s)
 const soldEffect=group==='j'?effects(s).find(x=>x.card===a)?.k:null
 const previousSize=size(s)
 count(s,'sold');if(group==='j')count(s,'soldJ')
 s.money+=sellPrice(s,a)
 if(group==='j'){replaceJokers(s,s.j.filter(j=>j!==a));s.sold=true}
 else s.items.splice(i,1)
 for(const j of live(s))if(j.k==='fire')j.n++
 if(group==='j'&&soldEffect){
  if(soldEffect==='cola')s.doubles++
  if(a.k==='invisible'&&a.n>=2&&s.j.length){const copy=pick(s,s.j,'invisible');s.j.push({...copy,ed:copy.ed==='negative'?null:copy.ed,n:copy.k==='invisible'?0:copy.n})}
  if(soldEffect==='lucha'&&s.phase==='play'&&s.blind===2&&!s.disabled){
   s.disabled=true;s.off=-1;s.forced=null;s.hidden=[]
   s.left+=s.removedHands||0;s.dis+=s.removedDis||0
   if(s.score>=target(s))settle(s)
  }
 }
 if(group==='j'&&a.k==='chaos'&&s.chaos)s.chaos--
 if(s.phase==='play'&&size(s)>previousSize)draw(s)
 if(s.phase==='play'&&s.forced!=null&&!s.hand.includes(s.forced))s.forced=null
}
function openPack(s,{k,big},times=1){
 discover(s,'pack',k+big)
 for(let n=copies(s,'hallucination');n>0;n--)if(rand(s,'hallucination')<odds(s)/2)give(s,consumable(s,'tarot'))
 const choices=[],n=(['buffoon','spectral'].includes(k)?2:3)+(big?2:0)
 for(let i=0;i<n;i++){
  const used=choices.map(a=>a.k)
  const t=k==='celestial'?'planet':k==='arcana'&&!(v(s,'crystal2')&&rand(s,'omen'+s.ante)<.2)?'tarot':'spectral'
  const special=key=>allowed(s,'spectral',key)&&(has(s,'showman')||!used.includes(key)&&!s.items.some(a=>a.k===key))&&rand(s,'soul_'+t[0].toUpperCase()+t.slice(1)+s.ante)>.997
  if(k==='buffoon')choices.push(joker(s,null,used,true,'buf'))
  else if(k==='standard')choices.push(standardCard(s))
  else if(!i&&k==='celestial'&&v(s,'scope'))choices.push({t,k:most(s)})
  else{
   const soul=t!=='planet'&&special('soul'),hole=t!=='tarot'&&special('blackhole')
   choices.push(hole||soul?{t:'spectral',k:hole?'blackhole':'soul'}:consumable(s,t,used,({arcana:'ar1',celestial:'pl1',spectral:'spe'})[k]))
  }
 }
 s.pack={k,big,times,choices,count:big===2?2:1,back:s.phase};s.phase='pack'
 s.hand=[]
 if(['arcana','spectral'].includes(k)){
  const ids=s.cards.map(c=>c.id),alive=new Set(ids)
  s.packPile??=shuffle(s,ids,'shuffle')
  const present=new Set(s.packPile)
  s.packPile=s.packPile.filter(id=>alive.has(id)).concat(ids.filter(id=>!present.has(id)))
  s.hand=s.packPile.splice(Math.max(0,s.packPile.length-size(s))).reverse()
 }
 sort(s)
}
function do_take(s,i,ids=[]){
 if(s.phase!=='pack')return
 const p=s.pack,a=p.choices[i]
 if(i!==-1){

  if(!a||(['card','joker'].includes(a.t)?!room(s,a):!usable(s,a,ids)))return
  if(['card','joker'].includes(a.t))collect(s,a);else apply(s,a,ids)
  p.choices.splice(i,1)
  if(--p.count&&p.choices.length)return
 }
 if(i===-1)for(const j of live(s))if(j.k==='redcard')j.n+=3
 if(s.hand.length)s.packPile=[...s.hand,...(s.packPile||[])]
 s.phase=p.back;s.pack=null;s.hand=[]
 if(p.times>1)openPack(s,p,p.times-1)
}
export function usable(s,a,ids=[],owned=false){
 if(!a||!['planet','tarot','spectral'].includes(a.t)||!allowed(s,a.t,a.k))return false
 if(a.t==='planet')return true
 const k=a.k,n=(a.t==='tarot'?tarot:spectral)[k][2],space=s.items.length-Number(owned)<capacity(s)-Number(owned&&a.ed==='negative')
 if(n&&(!ids.length||ids.length>n||new Set(ids).size!==ids.length||ids.some(id=>!s.hand.includes(id))))return false
 if(k==='death')return ids.length===2
 if(k==='aura')return !cards(s,ids)[0]?.ed
 if(k==='fool')return !!s.previous&&s.previous.k!=='fool'&&space
 if(['priest','emperor'].includes(k))return space
 if(['judge','wraith','soul'].includes(k))return s.j.length<slots(s)
 if(['hex','wheel','ectoplasm'].includes(k))return s.j.some(j=>!j.ed)
 // Like the original, Ankh only needs a Joker and more than one slot; with Eternal
 // Jokers kept, the copy may go past the slot limit.
 if(k==='ankh')return !!s.j.length&&slots(s)>1
 if(['sigil','ouija','familiar','grim','incant','immolate'].includes(k))return !!s.hand.length
 return true
}
function do_useItem(s,i,ids){
 if(['cash','won','lost'].includes(s.phase))return
 const a=s.items[i];if(!usable(s,a,ids,true))return
 revealVouchers(s)
 s.items.splice(i,1);apply(s,a,ids)
}
function apply(s,a,ids){
 const {t,k}=a,chosen=cards(s,s.hand.filter(id=>ids.includes(id))),plain=s.j.filter(j=>!j.ed)
 note(s,{t,k,n:chosen.length})
 discover(s,t,k)
 usage(s,t,k)
 if(s.phase==='pack'&&s.pack.k==='arcana'&&t==='tarot')count(s,'arcana')
 if(s.phase==='pack'&&s.pack.k==='celestial'&&t==='planet')count(s,'celestial')
 s.notice=''
 if(t==='planet'){s.level[k]++;if(!s.planets.includes(k))s.planets.push(k);for(const j of live(s))if(j.k==='constellation')j.n++}
 if(t==='tarot')s.tarots++
 if(k==='fool')give(s,{...s.previous})
 if(t!=='spectral')s.previous={t,k}
 if(k==='blackhole')s.level=s.level.map(l=>l+1)
 if(k==='hermit')s.money+=Math.min(20,Math.max(0,s.money))
 if(k==='temper')s.money+=Math.min(50,s.j.reduce((n,j)=>n+sellPrice(s,j),0))
 if(k==='priest'||k==='emperor')for(let i=0;i<2;i++)generate(s,k==='priest'?'planet':'tarot',k==='priest'?'pri':'emp')
 if(k==='judge'||k==='wraith'||k==='soul'){const made=joker(s,k==='soul'?3:k==='wraith'?2:null,[],false,({judge:'jud',wraith:'wra',soul:'sou'})[k]);collect(s,made);if(k==='wraith')s.money=0}
 if(k==='wheel'){if(rand(s,'wheel_of_fortune')<odds(s)*.25)pick(s,plain,'wheel_of_fortune').ed=edition(s,'wheel_of_fortune');else s.notice='운명의 수레바퀴 · 실패'}
 if(k==='hang')remove(s,ids)
 if(k==='death'){const id=chosen[0].id;s.cards[s.cards.indexOf(chosen[0])]={...chosen[1],id}}
 for(const c of chosen){
  const e={lucky:'lucky',empress:'mult',hier:'bonus',lovers:'wild',chariot:'steel',justice:'glass',devil:'gold',tower:'stone'}[k]
  if(e)c.e=e
  if(k==='strength')c.r=c.r===14?2:c.r+1
  const suit=['world','sun','moon','star'].indexOf(k);if(suit>=0)c.s=suit
  const seal={talisman:'gold',deja:'red',medium:'purple',trance:'blue'}[k];if(seal)c.seal=seal
  if(k==='aura')c.ed=edition(s)
  if(k==='crypt'){for(let i=0;i<2;i++){addCard(s,c);s.hand.push(s.uid)}}
 }
 if(k==='immolate'){remove(s,shuffle(s,[...s.hand].sort((a,b)=>a-b),'immolate').slice(0,5));s.money+=20}
 if(['familiar','grim','incant'].includes(k)){
  remove(s,[pick(s,s.hand,'random_destroy')])
  const key=(k==='incant'?'incantation':k)+'_create'
  const pool=['bonus','mult','wild','glass','steel','gold','lucky']
  for(let i=0;i<({familiar:3,grim:2,incant:4}[k]);i++){
   const r=k==='grim'?14:k==='familiar'?pick(s,[11,12,13],key):2+Math.floor(rand(s,key)*9)
   addCard(s,{r,s:pick(s,[0,1,3,2],key),e:pick(s,pool,'spe_card')})
   s.hand.push(s.uid)
  }
 }
 if(k==='sigil'||k==='ouija'){
  const r=k==='ouija'?2+Math.floor(rand(s,'ouija')*13):null,suit=k==='sigil'?pick(s,[0,1,3,2],'sigil'):null
  for(const c of cards(s,s.hand))if(k==='sigil')c.s=suit;else c.r=r
  if(k==='ouija')s.shrink++
 }
 if(k==='ectoplasm'){pick(s,plain,'ectoplasm').ed='negative';s.shrink+=++s.ecto}
 if(k==='ankh'||k==='hex'){
  const j=pick(s,k==='hex'?plain:s.j,k);replaceJokers(s,s.j.filter(a=>a===j||a.eternal))
  if(k==='hex')j.ed='poly';else s.j.push({...j,pinned:false,ed:j.ed==='negative'?null:j.ed})
 }
 if(s.phase==='play'){
  if(active(s)==='cerulean'&&!s.hand.includes(s.forced))s.forced=pick(s,s.hand,'cerulean_bell')??null
  if(!s.hand.length)draw(s)
  rescue(s)
 }
}
// Evaluate collection and run milestones at action boundaries, including direct pack uses.
// Run history: each Tarot, Planet and Spectral used, and every hand level
// change with what caused it. Kept short so saves stay small.
function note(s,entry){
 s.history??=[]
 s.history.push({ante:s.ante,round:s.round,...entry})
 if(s.history.length>120)s.history.splice(0,s.history.length-120)
}
function tracked(action,source){
 return (s,...args)=>{
  const before=s.level?[...s.level]:null,count=s.history?.length??0
  const result=action(s,...args)
  const changes=before?s.level.map((l,i)=>[i,before[i],l]).filter(([,a,b])=>a!==b):[]
  if(changes.length){
   const last=s.history?.length>count?s.history.at(-1):null
   if(last&&['planet','spectral'].includes(last.t))last.levels=changes
   else note(s,{src:typeof source==='function'?source(s,args):source,levels:changes})
  }
  inspectRun(s,size(s))
  return result
 }
}
export const begin=tracked(do_begin)
export const act=tracked(do_act,(s,[,discard])=>discard?'burnt':'play')
export const cash=tracked(do_cash)
export const nextShop=tracked(do_nextShop)
export const skip=tracked(do_skip,'tag')
export const rerollBoss=tracked(do_rerollBoss)
export const reroll=tracked(do_reroll)
export const buy=tracked(do_buy)
export const sell=tracked(do_sell)
export const take=tracked(do_take)
export const useItem=tracked(do_useItem)
export const leaveShop=tracked(do_leaveShop)
