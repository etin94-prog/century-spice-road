// E1-P4f: the "planner" bot. The older bots never use Tarots or vouchers, stop looking for jokers once the row
// is full and cannot answer Verdant Leaf, so a low ante 8 rate says little about the game. This one does what a
// player who knows the game does. It reads only what the player can see: hand, jokers, shelf, bank and the
// list of cards left (never their order, a later shop, or the run's dice).
import * as E from '../dist/balatro-engine.mjs?v=e1-1'
import * as S from '../dist/balatro-score.mjs?v=e1-1'

const dice=n=>{let x=n%2147483646+1;return ()=>(x=x*16807%2147483647)/2147483647}
const draw=(list,n,rnd)=>{const out=[];while(out.length<n&&list.length)out.push(list.splice(Math.floor(rnd()*list.length),1)[0]);return out}
// One hand's total on a throwaway copy. Chance effects are taken at their middle, not their best.
function total(s,played,held){
 const t={...s,j:s.j.map(a=>({...a})),seen:[...s.seen],played:[...s.played],level:[...s.level]}
 const n=S.score(t,played.map(c=>({...c})),held.map(c=>({...c})),()=>.5,()=>{},E.sellPrice).total
 return Number.isFinite(n)?n:1e300
}
// Skip sets with a card that adds nothing to the hand; the full rules are slow and judge the rest.
// Hands where any card can count (Splash, stone cards, The Psychic, face-down cards) are never skipped.
function matter(a,all,four,wide,loose){
 if(all||a.length<2)return true
 let twins=true
 for(const x of a){let n=0;for(const y of a)if(y.r===x.r)n++;if(n<2){twins=false;break}}
 if(twins)return true
 if(a.length<(four?4:5))return false
 if(four)return true
 let same=true;const plain=a.find(c=>c.e!=='wild')
 for(const x of a)if(x.e!=='wild'&&(loose?x.s%2!==plain.s%2:x.s!==plain.s)){same=false;break}
 if(same)return true
 const rs=a.map(c=>c.r).sort((x,y)=>x-y),gap=wide?2:1,run=q=>q.every((r,i)=>!i||r-q[i-1]>0&&r-q[i-1]<=gap)
 return run(rs)||rs[4]===14&&run([1,...rs.slice(0,4)])
}
// Best few plays by hand chips x mult, at least one per hand type.
export const FULL={on:false}
export function plays(s,cards,keep=6){
 const best=new Map(),a=[],all=S.has(s,'splash')||S.active(s)==='psychic'||s.forced!=null||cards.some(c=>c.e==='stone'),four=S.has(s,'four'),wide=S.has(s,'shortcut'),loose=S.has(s,'smeared')
 ;(function walk(i){
  if(a.length&&(FULL.on||matter(a,all,four,wide,loose))&&(!s.forced||a.some(c=>c.id===s.forced))){
   const h=S.detect(s,a)
   if(!h.blocked){
    const [c,m]=S.base(s,h.i),est=(c+h.scoring.reduce((n,b)=>n+(S.dead(s,b)?0:S.value(b)+(b.e==='bonus'?30:0)),0))*(m+h.scoring.reduce((n,b)=>n+(b.e==='mult'?4:0),0))*h.scoring.reduce((n,b)=>n*(b.e==='glass'?2:1)*(b.ed==='poly'?1.5:1),1)
    if(!(best.get(h.i)?.est>=est))best.set(h.i,{a:[...a],i:h.i,scoring:h.scoring.map(c=>c.id),est})
   }
  }
  if(a.length<5)for(let k=i;k<cards.length;k++){a.push(cards[k]);walk(k+1);a.pop()}
 })(0)
 return [...best.values()].sort((x,y)=>y.est-x.est).slice(0,keep)
}
function bestPlay(s,cards,keep){
 let top=null
 for(const x of plays(s,cards,keep)){const n=total(s,x.a,cards.filter(c=>!x.a.includes(c)));if(!top||n>top.total)top={...x,total:n}}
 return top
}
const seenCards=s=>E.cards(s,s.hand).map(c=>s.hidden.includes(c.id)?{id:c.id,r:0,s:-1}:c)
const groups=cards=>{const m={};for(const c of cards)if(c.e!=='stone'&&c.r)(m[c.r]??=[]).push(c);return Object.values(m).sort((a,b)=>b.length-a.length||b[0].r-a[0].r)}
const suited=(s,cards,k)=>cards.filter(c=>S.matches(s,c,k)&&!S.dead(s,c))
const mainSuit=s=>[0,1,2,3].map(k=>({k,n:suited({...s,blind:0},s.cards,k).length})).sort((a,b)=>b.n-a.n)[0].k
// What to hold on to for each way of building a hand.
function holds(s,cards){
 const out=[],g=groups(cards).filter(x=>x.length>1).flat()
 for(const k of [0,1,2,3]){const f=suited(s,cards,k);if(f.length>=3)out.push(f.slice(0,5))}
 out.push(g.length?g:[[...cards].sort((a,b)=>b.r-a.r)[0]])
 for(let lo=2;lo<=10;lo++){const w=[];for(const c of cards)if(c.r>=lo&&c.r<=lo+4&&!w.some(x=>x.r===c.r))w.push(c);if(w.length>=4){out.push(w);break}}
 return out
}
export function plan(s,m){
 if(S.active(s)==='verdant'&&!s.sold&&s.j.some(a=>!a.eternal)){
  // Every card is dead until a joker goes: give up the one that matters least.
  const hands=futures(s),k=s.j.map((a,k)=>({k,v:a.eternal?-1:power(s,hands,s.j.filter(x=>x!==a))})).sort((a,b)=>b.v-a.v)[0].k
  E.sell(s,'j',k)
 }
 spend(s,m)
 if(s.phase!=='play')return
 const cards=seenCards(s),need=E.target(s)-s.score,best=bestPlay(s,cards,8)
 if(!best){E.act(s,[s.forced||s.hand[0]]);return}
 if(s.dis>0&&best.total<need){
  const rnd=dice(s.round*7919+s.left*31+s.dis*97+s.hand.length),left=E.cards(s,s.pile),worth=n=>Math.min(n,need)
  let top={v:worth(best.total)*1.04,out:null}
  for(const keep of holds(s,cards)){
   const out=cards.filter(c=>!keep.includes(c)&&c.id!==s.forced).sort((a,b)=>(a.e||a.ed||a.seal?1:0)-(b.e||b.ed||b.seal?1:0)||a.r-b.r).slice(0,5)
   if(!out.length)continue
   const stay=cards.filter(c=>!out.includes(c)),t={...s,dis:s.dis-1}
   let v=0;for(let n=0;n<8;n++)v+=worth(bestPlay(t,[...stay,...draw([...left],E.size(s)-stay.length,rnd)],3)?.total||0)
   if(v/8>top.v)top={v:v/8,out}
  }
  if(top.out){const dis=s.dis;E.act(s,top.out.map(c=>c.id),true);if(s.dis<dis){m.discards++;return}}
 }
 const ids=best.a.map(c=>c.id),kept=holds(s,cards.filter(c=>!ids.includes(c.id))).sort((a,b)=>b.length-a.length)[0]||[]
 // Spare cards ride along with a short hand when they cost nothing: more new cards next time.
 if(best.total<need&&s.left>1)for(const c of cards.filter(c=>!ids.includes(c.id)&&!kept.includes(c)).sort((a,b)=>a.r-b.r)){
  if(ids.length>=5)break
  const a=cards.filter(x=>ids.includes(x.id)||x===c);if(S.detect(s,a).i===best.i&&total(s,a,cards.filter(x=>!a.includes(x)))>=best.total)ids.push(c.id)
 }
 if(!s.j.some(a=>a.pinned||a.k==='amber')&&S.active(s)!=='amber'&&!(s.off>=0)){
  const a=cards.filter(c=>ids.includes(c.id)),held=cards.filter(c=>!ids.includes(c.id));s.j=climb(s.j,j=>total({...s,j},a,held))
 }
 E.act(s,ids)
}
function climb(j,f){
 let best=j,top=f(j)
 for(let pass=0;pass<3;pass++){
  let moved=false
  for(let a=0;a<j.length;a++)for(let b=0;b<j.length;b++)if(a!==b){const t=[...best];t.splice(b,0,t.splice(a,1)[0]);const n=f(t);if(n>top*(1+1e-9)){top=n;best=t;moved=true}}
  if(!moved)break
 }
 return best
}
// Hands the deck tends to give after two discards, built for a flush and for matching ranks.
function futures(s,n=12){
 const rnd=dice(s.round*104729+s.ante*17+5),size=Math.max(5,E.size({...s,phase:'shop',extra:0})),t={...s,blind:0,off:-1,forced:null,hidden:[]},main=mainSuit(s)
 return ['flush','group'].map(fam=>Array.from({length:n},()=>{
  const deck=[...s.cards];let hand=draw(deck,size,rnd)
  for(let d=0;d<2;d++){
   const g=groups(hand),keep=fam==='flush'?suited(t,hand,main):g[0]?.length>1?g.filter(x=>x.length>1).flat():g[0]||[]
   if(fam==='flush'?keep.length>=5:keep.length>=5||g[0]?.length>=4)break
   const out=hand.filter(c=>!keep.includes(c)).sort((a,b)=>a.r-b.r).slice(0,5);hand=[...hand.filter(c=>!out.includes(c)),...draw(deck,out.length,rnd)]
  }
  return plays(t,hand,3).map(x=>({a:x.a,i:x.i,held:hand.filter(c=>!x.a.includes(c))}))
 }))
}
// The same deck gives the same sample hands all shop long, so offers are compared on equal terms.
function outlook(s,m){
 const key=s.round+'|'+E.size(s)+'|'+s.j.filter(j=>['four','shortcut','smeared','splash'].includes(j.k)).map(j=>j.k)+'|'+s.level+'|'+s.cards.map(c=>c.r+'.'+c.s+(c.e||'')+(c.ed||'')+(c.seal||'')).join()
 if(m.cache?.key!==key)m.cache={key,hands:futures(s)}
 return m.cache.hands
}
const ALL=Array.from({length:12},(_,i)=>i)
function families(s,hands,j=s.j,level=s.level){
 const t={...s,j,level,blind:0,off:-1,forced:null,hidden:[],left:2,dis:1,seen:ALL,pile:Array(36).fill(0)}
 return hands.map(list=>list.reduce((n,x)=>n+Math.log(1+Math.max(0,...x.map(h=>total(t,h.a,h.held)))),0)/list.length)
}
const power=(...a)=>Math.max(...families(...a))
// What a joker that grows or fades will be worth over the next few rounds.
const GROW={constellation:3,square:12,runner:15,pants:6,green:6,ride:2,holo:1,fortune:3,cat:1,castle:20,wee:16,flash:4,redcard:3,vampire:2,fire:1,obelisk:1,popcorn:8,ice:45,ramen:40,road:1}
// Jokers that multiply (or can come to multiply) the mult.
export const XMULT=new Set('stencil acrobat cardsharp blackboard loyal driver cav ramen holo constellation vampire madness road fire cat obelisk glass canio triboulet yorick baron photo blood ancient idol baseball x0 x1 x2 x3 x4 flower seeing steel throwback'.split(' '))
const EARN={gold:.3,rocket:.35,cloud:.2,moon:.2,gift:.1,todo:.15,business:.15,rough:.15,faceless:.12,mail:.15,satellite:.15,parking:.1,delay:.05,trading:.1}
const grown=a=>GROW[a.k]?{...a,n:Math.max(a.n||0,(a.n||0)+GROW[a.k])}:a
function fit(s,hands,row,a){
 const spots=['blueprint','brain'].includes(a.k)?[...row.keys(),row.length]:[row.length]
 return Math.max(...spots.map(p=>power(s,hands,[...row.slice(0,p),grown(a),...row.slice(p)])))
}
const earns=(s,a)=>s.ante<=4&&!s.j.some(x=>EARN[x.k])?EARN[a.k]||0:0
// Gain from taking a joker, alone or in place of the weakest one.
function offer(s,hands,now,a,m){
 if(m.opt.plain&&XMULT.has(a.k))return {gain:-1}
 if(E.room(s,a))return {gain:fit(s,hands,s.j,a)-now+earns(s,a)+(a.ed==='negative'?.1:0),k:null}
 return s.j.map((x,k)=>x.eternal?null:{k,gain:fit(s,hands,s.j.filter(y=>y!==x),a)-now-(s.ante<=4?EARN[x.k]||0:0)}).filter(Boolean).sort((x,y)=>y.gain-x.gain)[0]||{gain:-1}
}
const family=(s,hands)=>{const [f,g]=families(s,hands);return f>=g?'flush':'group'}
// Which cards a Tarot or Spectral should touch, and how much it is wanted (0 = leave it).
function aim(s,a,fam){
 const hand=E.cards(s,s.hand),main=mainSuit(s),rank=groups(s.cards)[0]?.[0]?.r
 const good=hand.filter(c=>c.e!=='stone'&&(fam==='flush'?S.matches({...s,blind:0},c,main):c.r===rank)).sort((x,y)=>(x.e?1:0)-(y.e?1:0)||y.r-x.r)
 const off=hand.filter(c=>!good.includes(c)&&!c.e&&!c.seal&&!c.ed).sort((x,y)=>x.r-y.r),plain=good.filter(c=>!c.e)
 const on=(list,n,v)=>list.length?{ids:list.slice(0,n).map(c=>c.id),v:v*Math.min(1,list.length/n)}:{ids:[],v:0},free=v=>({ids:[],v})
 const space=s.items.length<E.capacity(s),seat=s.j.length<S.slots(s)
 const suit=['world','sun','moon','star'].indexOf(a.k)
 if(suit>=0)return fam==='flush'&&suit===main?on(off,3,1):free(0)
 switch(a.k){
  case 'justice':return on(plain,1,.9)
  case 'chariot':return on(off.filter(c=>c.r>=11).reverse().concat(off),1,.6)
  case 'empress':return on(plain,2,.7)
  case 'lucky':return on(plain,2,.5)
  case 'hier':return on(plain,2,.45)
  case 'lovers':return fam==='flush'?on(off,1,.35):free(0)
  case 'hang':return off.length>=2&&s.cards.length>36?on(off,2,.6):free(0)
  case 'death':return off.length&&good.length?{ids:[off[0].id,(good.find(c=>c.e||c.ed||c.seal)||good[0]).id],v:.8}:free(0)
  case 'strength':{if(fam!=='group')return free(0);const near=hand.filter(c=>c.r===rank-1);return on(near,2,.8)}
  case 'devil':return s.ante<=5?on(off,1,.3):free(0)
  case 'hermit':return free(s.money>=8?.8:0)
  case 'temper':return free(s.j.length>=2?.6:0)
  case 'judge':return free(seat?1:0)
  case 'soul':return free(seat?3:0)
  case 'emperor':case 'priest':return free(space?.65:0)
  case 'wheel':return free(s.j.some(j=>!j.ed)?.4:0)
  case 'blackhole':return free(3)
  case 'deja':return on(good,1,.9)
  case 'crypt':return on(good,1,1)
  case 'aura':return on(good.filter(c=>!c.ed),1,.8)
  case 'trance':case 'talisman':case 'medium':return on(good.filter(c=>!c.seal),1,.4)
  case 'sigil':return free(fam==='flush'&&s.cards.length?.3:0)
 }
 return free(0)
}
function put(s,ids,fn){
 // Death copies the right card over the left one; the player may drag cards into that order first.
 if(ids.length===2)s.hand=[ids[0],...s.hand.filter(id=>!ids.includes(id)),ids[1]]
 fn(ids)
}
// Use what is held as soon as it does some good.
function spend(s,m){
 for(let guard=0;guard<8&&s.items.length&&['play','shop','blind'].includes(s.phase);guard++){
  const fam=m.fam||'flush'
  const i=s.items.findIndex(a=>a.t==='planet'||aim(s,a,fam).v>0&&E.usable(s,a,aim(s,a,fam).ids,true));if(i<0)break
  const a=s.items[i],n=s.items.length;put(s,a.t==='planet'?[]:aim(s,a,fam).ids,ids=>E.useItem(s,i,ids));if(a.t==='tarot')m.tarots++
  if(s.items.includes(a)&&s.items.length===n)break
 }
}
const VOUCHERS=new Set(['hand','hand2','size','size2','blank2','discard','stock','sale'])
export function market(s,m){
 const levelGain=(hands,now,k)=>power(s,hands,s.j,s.level.map((l,i)=>i===k?l+1:l))-now
 for(let guard=0,rolls=0;guard<40&&s.phase==='shop';guard++){
  spend(s,m)
  const hands=outlook(s,m),now=power(s,hands);m.fam=family(s,hands)
  // Strong enough for this ante's boss: save up to $25 for interest. Otherwise spend.
  const ready=Math.exp(now)*2.2/E.target({...s,blind:2}),floor=s.ante>=8?0:ready>=2?25:ready>=1?10:0
  const can=(a,extra=floor)=>E.afford(s,E.price(s,a))&&s.money-E.price(s,a)>=(E.price(s,a)?extra:0)
  const jokers=s.goods.map((a,i)=>({a,i})).filter(({a})=>a.t==='joker'&&can(a,0)).map(({a,i})=>({a,i,...offer(s,hands,now,a,m)})).filter(x=>x.gain>(x.k==null?.03:.1)&&(can(x.a)||x.gain>.35)).sort((x,y)=>y.gain-x.gain)
  if(jokers.length){
   const {a,k}=jokers[0];if(k!=null)E.sell(s,'j',k)
   E.buy(s,'goods',s.goods.indexOf(a));if(!s.goods.includes(a)){m.bought++;tidy(s,hands);continue}
  }
  if(VOUCHERS.has(s.voucher)&&s.j.length>=3&&s.ante<8&&can({t:'voucher',k:s.voucher},Math.min(floor,6))){const k=s.voucher;E.buy(s,'voucher',0);if(s.voucher!==k){m.vouchers++;continue}}
  const planet=s.goods.map((a,i)=>({a,i,g:a.t==='planet'?levelGain(hands,now,a.k)+(s.j.some(j=>j.k==='constellation')?.1:0):0})).filter(x=>x.g>.03&&can(x.a,Math.min(floor,15))).sort((x,y)=>y.g-x.g)[0]
  if(planet){E.buy(s,'goods',planet.i,true);continue}
  const WANT={justice:1,death:1,hermit:s.money>=12,judge:s.j.length<S.slots(s),temper:s.j.length>=4,emperor:1,priest:1,chariot:1,empress:1,hang:1,[['world','sun','moon','star'][mainSuit(s)]]:m.fam==='flush'}
  const card=s.goods.findIndex(a=>a.t==='tarot'&&WANT[a.k]&&E.room(s,a)&&can(a,Math.min(floor,15)))
  if(card>=0&&s.j.length>=2){const n=s.items.length;E.buy(s,'goods',card);if(s.items.length>n)continue}
  const pack=['buffoon','celestial'].map(k=>s.packs.findIndex(a=>a.k===k&&can(a,Math.min(floor,k==='buffoon'?10:15)))).find(i=>i>=0)
  if(pack!=null&&pack>=0){E.buy(s,'packs',pack);open(s,m);continue}
  const cost=s.chaos?0:s.roll
  if(rolls<12&&(s.j.length<S.slots(s)||ready<4)&&s.money-cost>=Math.max(floor,cost?5:0)){const x=s.money;E.reroll(s);if(s.money===x&&cost)break;rolls++;m.rerolls++;continue}
  break
 }
 if(s.phase!=='shop')return
 m.left[s.ante]??=[0,0];m.left[s.ante][0]+=s.money;m.left[s.ante][1]++
 E.leaveShop(s)
}
function tidy(s,hands){if(s.j.length>1&&!s.j.some(a=>a.pinned))s.j=climb(s.j,j=>power(s,hands,j))}
export function open(s,m){
 for(let guard=0;guard<6&&s.pack;guard++){
  const hands=outlook(s,m),now=power(s,hands),p=s.pack,before=p.choices.length,fam=m.fam=family(s,hands)
  const list=p.choices.map((a,i)=>{
   if(a.t==='planet')return {i,ids:[],v:.02+power(s,hands,s.j,s.level.map((l,q)=>q===a.k?l+1:l))-now}
   if(a.t==='joker'){const o=offer(s,hands,now,a,m);return {i,ids:[],sell:o.k,v:o.gain>(o.k==null?0:.1)?o.gain:0}}
   if(a.t==='card')return {i,ids:[],v:0}
   const g=aim(s,a,fam);return {i,ids:g.ids,v:E.usable(s,a,g.ids)?g.v:0}
  }).sort((x,y)=>y.v-x.v)
  const x=list[0];if(!x||x.v<=0){E.take(s,-1);break}
  const kind=p.choices[x.i].t
  if(x.sell!=null)E.sell(s,'j',x.sell)
  put(s,x.ids,ids=>E.take(s,x.i,ids));if(kind==='tarot')m.tarots++;if(kind==='joker')m.bought++
  if(s.pack===p&&p.choices.length===before){E.take(s,-1);break}
  if(kind==='joker')tidy(s,hands)
 }
}
