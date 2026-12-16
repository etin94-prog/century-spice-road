import {hands,jokers,rank,suits} from './balatro-data.mjs?v=chain-1'
import {rules} from './balatro-progress.mjs?v=chain-1'
export const active=s=>s.blind===2&&!s.disabled&&!has(s,'chicot')?s.boss:'',has=(s,k)=>s.j.some((j,i)=>j.k===k&&!j.expired&&i!==s.off)
export const slots=s=>s.challenge===20?0:(s.typecast?0:rules(s).slots??5)+(s.deck==='black')-(s.deck==='painted')+s.j.filter(j=>j.ed==='negative').length+Number(s.v.includes('blank2'))
export const face=c=>c.e!=='stone'&&c.r>=11&&c.r<=13
export const picture=(s,c)=>face(c)||has(s,'pareidolia')
export const odds=s=>2**s.j.filter((j,i)=>j.k==='oops'&&!j.expired&&i!==s.off).length
export const value=c=>c.e==='stone'?50:c.r===14?11:Math.min(10,c.r)
const printed=(s,c,i)=>c.s===i||(has(s,'smeared')&&c.s%2===i%2)
// A suit boss debuffs Wild cards of every printed suit. Once debuffed
// they keep only their printed suit for hand detection.
export const matches=(s,c,i)=>c.e!=='stone'&&(printed(s,c,i)||c.e==='wild'&&!dead(s,c))
export function dead(s,c){
 const b=active(s),suit=['goad','head','club','window'].indexOf(b)
 return !!c.spent||(suit>=0&&c.e!=='stone'&&(c.e==='wild'||printed(s,c,suit)))||(b==='plant'&&picture(s,c))||(b==='pillar'&&s.used.includes(c.id))||(b==='verdant'&&!s.sold)
}
export function base(s,i){
 const [,c,m,dc,dm]=hands[i],l=s.level[i]-1
 return [c+l*dc,m+l*dm]
}

// Only score fields can overflow. Keep them reversible through JSON without
// interpreting strings in seeds, labels, or unrelated table saves as numbers.
export const storedScore=n=>n===Infinity?'Infinity':Number.isNaN(n)?'NaN':n
export const loadedScore=n=>n==='Infinity'?Infinity:n==='NaN'?NaN:n
export function mapScores(run,convert){
 if(!run)return run
 const out={...run}
 for(const k of ['score','best'])if(k in out)out[k]=convert(out[k])
 if(run.last)out.last={...run.last,total:convert(run.last.total),
  steps:run.last.steps.map(step=>({...step,c:convert(step.c),m:convert(step.m)}))}
 return out
}
export function detect(s,cards){
 const normal=cards.filter(c=>c.e!=='stone'),n=has(s,'four')?4:5
 const groups=Array.from(new Set(normal.map(c=>c.r))).map(r=>normal.filter(c=>c.r===r)).sort((a,b)=>b.length-a.length||b[0].r-a[0].r)
 const [a=[],b=[]]=groups,pair=a.length>=2,trips=a.length>=3,two=b.length>=2,quad=a.length>=4,five=a.length===5
 const flush=[0,1,2,3].map(i=>normal.filter(c=>matches(s,c,i))).find(g=>g.length>=n)
 const gap=has(s,'shortcut')?2:1
 let straight=[]
 for(const low of [false,true]){
  const r=c=>low&&c.r===14?1:c.r
  let seq=[]
  for(const c of groups.map(g=>g[0]).sort((a,b)=>r(b)-r(a))){
   if(seq.length&&r(seq.at(-1))-r(c)>gap)seq=[]
   seq.push(c)
   if(seq.length>=n&&seq.length>straight.length)straight=[...seq]
  }
 }
 if(straight.length)straight=normal.filter(c=>straight.some(a=>a.r===c.r))
 const st=!!straight.length,fl=!!flush,full=trips&&two
 const i=five&&fl?11:full&&fl?10:five?9:st&&fl?8:quad?7:full?6:fl?5:st?4:trips?3:two?2:pair?1:0
 const part=i===8?[...straight,...flush]:i===5?flush:i===4?straight:two?[...a,...b]:a
 const scoring=cards.filter(c=>has(s,'splash')||c.e==='stone'||part.includes(c))
 const royal=i===8&&new Set(straight.map(c=>c.r)).size===5&&straight.every(c=>c.r>=10)
 const name=royal?'로열 플러시':hands[i][0],boss=active(s)
 const blocked=(boss==='eye'&&s.seen.includes(i))||(boss==='mouth'&&s.seen.length&&s.seen[0]!==i)||(boss==='psychic'&&cards.length!==5)
 return {i,name,scoring,blocked:!!blocked,flags:[pair,trips,two,st,fl],quad}
}
// Copy effects only, never editions. Cycles (e.g. Blueprint next to Brainstorm) do nothing.
const incompatible=new Set('lucha four shortcut smeared pareidolia splash showman oops astronomer chaos credit moon juggler drunk troubadour andy bean delay egg sixth cloud rocket midas gift gold trading bones invisible satellite chicot'.split(' '))
export function effects(s){
 return s.j.map((card,idx)=>{
  let p=idx
  const seen=new Set()
  while(s.j[p]&&p!==s.off&&!s.j[p].expired&&!seen.has(p)){
   seen.add(p)
   const j=s.j[p]
   if(!['blueprint','brain'].includes(j.k))return {card,j,k:card!==j&&incompatible.has(j.k)?'':j.k,idx}
   p=j.k==='brain'?0:p+1
  }
  return {card,j:card,k:'',idx}
 }).filter(x=>x.idx!==s.off&&!x.card.expired)
}
// Flower Pot needs four separate cards. Seeing Double counts both
// black suits of a single Smeared card. A Wild fills only one gap.
function suitCoverage(s,cards,flower){
 const found=new Set(),order=flower?[1,3,0,2]:[2,3,0,1]
 for(const wild of [false,true])for(const c of cards){
  if((c.e==='wild')!==wild||((wild||!flower)&&dead(s,c)))continue
  for(const suit of order)if(!found.has(suit)&&matches(s,c,suit)){
   found.add(suit)
   if(flower||wild)break
  }
 }
 return flower?found.size===4:found.has(2)&&found.size>=2
}
// E1: the first scoring step where the two orders stop agreeing, named by what that step does.
export function firstSplit(a,b){
 for(let i=0;i<Math.max(a.length,b.length);i++){
  const x=a[i],y=b[i]
  if(x&&y&&x.c===y.c&&x.m===y.m)continue
  const kind=z=>!z?'':z.again?'재발동':z.x&&z.x!==1?'곱연산':z.dm?'배수':z.dc?'칩':'기본'
  // One order fires a joker where the other is still on a card: an extra (or copied) trigger.
  const extra=!x||!y||(x.joker==null)!==(y.joker==null),fired=y&&(y.joker!=null||!x)?y:x
  return {i,now:x||null,best:y||null,kind:extra?'발동 추가 · '+kind(fired):kind(y)}
 }
 return null
}
export function score(s,cards,held,random,create=()=>{},sale=()=>0){
 const fx=effects(s),count=k=>fx.filter(x=>x.k===k).length,last=s.left===1
 const chance=(key,p)=>random(key)<p*odds(s),isFace=c=>picture(s,c)
 const h=detect(s,cards),{i,name,scoring,flags,quad}=h,b=active(s),steps=[],broken=[]
 const repeat=s.seen.includes(i),favorite=s.played[i]===Math.max(...s.played)

 const ox=b==='ox'&&s.ox===i,arm=b==='arm'&&s.level[i]>1
 if(ox)s.money=0
 // Vagabond reads the bank before this hand's payouts land (the original checks G.GAME.dollars, not the buffer).
 const bank=s.money
 if(b&&(h.blocked||b==='flint'||arm||ox||scoring.some(c=>dead(s,c))))s.money+=8*count('matador')
 s.seen.push(i);s.played[i]++
 // Loyalty Card counts every played hand since it arrived, debuffed or blocked included (G.GAME.hands_played).
 for(const j of s.j)if(j.k==='loyal')j.n++
 if(h.blocked)return {name,i,steps,broken,total:0,reason:'보스 조건 위반'}
 // Blind penalties precede "before" Jokers. Walk physical slots once:
 // copies can create cards and roll Space, but never grow their target twice.
 if(arm)s.level[i]--
 const drained=new Set(),before=[]
 for(const {k,j,card,idx} of fx){
  if(k==='space'&&chance('space',.25)){s.level[i]++;before.push({joker:idx,label:'우주 조커 · 레벨 +1'})}
  if(k==='todo'&&i===(j.todo??s.todo))s.money+=4
  if(card!==j)continue
  if(k==='obelisk')j.n=favorite?0:j.n+1
  if(k==='midas')for(const a of scoring)if(isFace(a)&&!dead(s,a))a.e='gold'
  if(k==='vampire')for(const a of scoring)if(a.e&&!dead(s,a)&&!drained.has(a)){
   drained.add(a);delete a.e;j.n++;before.push({joker:idx,id:a.id,label:'뱀파이어 · 강화 흡수'})
  }
  if(j.k==='green')j.n++
  if(j.k==='ride')j.n=scoring.some(a=>isFace(a)&&!dead(s,a))?0:j.n+1
  if(j.k==='square'&&cards.length===4)j.n+=4
  if(j.k==='runner'&&flags[3])j.n+=15
  if(j.k==='pants'&&flags[2])j.n+=2
 }
 let [c,m]=base(s,i)
 if(b==='flint'){c=Math.max(0,Math.round(c/2));m=Math.max(1,Math.round(m/2))}
 const cap=n=>s.challenge===3?Math.min(n,Math.max(0,s.money)):n
 c=cap(c)
 steps.push({c,m,label:name},...before.map(x=>({c,m,...x})))
 const again=(id,source)=>steps.push({c,m,id,joker:source?.idx,again:true,label:(source?jokers[source.card.k][0]:'빨강 봉인')+' · 다시!'})
 const passes=(card,heldCard)=>{
  const list=[null]
  if(card.seal==='red')list.push(null)
  for(const f of fx){
   if(heldCard){if(f.k==='mime')list.push(f);continue}
   if(f.k==='chad'&&card===scoring[0])list.push(f,f)
   if(f.k==='sock'&&isFace(card)||f.k==='hack'&&card.r<=5&&card.e!=='stone'||f.k==='dusk'&&last||f.k==='seltzer')list.push(f)
  }
  return list
 }

 const add=(label,dc=0,dm=0,x=1,cash=0,id,joker)=>{
  if(!dc&&!dm&&x===1&&!cash)return
  if(dc)c=cap(c+dc)
  m=(m+dm)*x;s.money+=cash
  steps.push({c,m,id,joker,dc,dm,x,cash,label:label+' '+[dc&&'+'+dc+' 칩',dm&&'+'+dm+' 배수',x!==1&&'×'+x,cash&&'+$'+cash].filter(Boolean).join(' ')})
 }
 const firstFace=scoring.find(a=>isFace(a)&&!dead(s,a)),lowest=held.reduce((low,a)=>a.e!=='stone'&&(!low||a.r<=low.r)?a:low,null)
 for(const card of scoring){
  if(dead(s,card))continue
  const {r,e,ed,id}=card,f=isFace(card),label=e==='stone'?'돌':rank(r)+suits[card.s]
  for(const [t,source] of passes(card,false).entries()){
   if(t)again(id,source)
   const lucky=e==='lucky'&&chance('lucky_mult',.2),rich=e==='lucky'&&chance('lucky_money',1/15)
   if(lucky||rich)for(const {card,j,k} of fx)if(card===j&&k==='cat')j.n++
   add(label,value(card)+(card.extra||0)+(e==='bonus'?30:0),e==='mult'?4:lucky?20:0,e==='glass'?2:1,(card.seal==='gold'?3:0)+(rich?20:0),id)
   add('에디션',ed==='foil'?50:0,ed==='holo'?10:0,ed==='poly'?1.5:1,0,id)
   for(const {k,idx} of fx){
    const hit=(a,b,x,d)=>add(jokers[k][0],a,b,x,d,id,idx)
    const suit=['spade','heart','club','diamond'].indexOf(k)
    if(suit>=0&&matches(s,card,suit))hit(0,3)
    if(k==='hiker')card.extra=(card.extra||0)+5
    if(k==='ticket'&&e==='gold')hit(0,0,1,4)
    if(k==='ancient'&&matches(s,card,s.ancient))hit(0,0,1.5)
    if(k==='idol'&&r===s.idol.r&&matches(s,card,s.idol.s))hit(0,0,2)
    if(k==='face'&&f)hit(30)
    if(k==='smile'&&f)hit(0,5)
    if(k==='photo'&&card===firstFace)hit(0,0,2)
    if(k==='business'&&f&&chance('business',.5))hit(0,0,1,2)
    if(e==='stone')continue
    if(k==='eight'&&r===8&&chance('8_ball',.25))create('tarot','8ba')
    if(k==='walkie'&&[10,4].includes(r))hit(10,4)
    if(k==='triboulet'&&[12,13].includes(r))hit(0,0,2)
    if(k==='wee'&&r===2&&s.j[idx].k==='wee')s.j[idx].n+=8
    if(k==='even'&&r<=10&&!(r%2))hit(0,4)
    if(k==='odd'&&(r===14||r<=9&&r%2))hit(31)
    if(k==='scholar'&&r===14)hit(20,4)
    if(k==='fib'&&[14,2,3,5,8].includes(r))hit(0,8)
    if(k==='blood'&&matches(s,card,1)&&chance('bloodstone',.5))hit(0,0,1.5)
    if(k==='arrow'&&matches(s,card,0))hit(50)
    if(k==='onyx'&&matches(s,card,2))hit(0,7)
    if(k==='rough'&&matches(s,card,3))hit(0,0,1,1)
   }
  }
 }
 for(const card of held){
  if(dead(s,card))continue
  const initial=steps.length
  for(const [t,source] of passes(card,true).entries()){
   // A failed first Reserved Parking roll alone gives Mime nothing to repeat.
   if(t&&steps.length===initial)break
   if(t)again(card.id,source)
   if(card.e==='steel')add('강철',0,0,1.5,0,card.id)
   for(const {k,idx} of fx){
    if(k==='fist'&&card===lowest)add('치켜든 주먹',0,value(card)*2,1,0,card.id,idx)
    if(k==='parking'&&isFace(card)&&chance('parking',.5))add('지정 주차',0,0,1,1,card.id,idx)
    if(k==='baron'&&card.e!=='stone'&&card.r===13)add('남작',0,0,1.5,0,card.id,idx)
    if(k==='queen'&&card.e!=='stone'&&card.r===12)add('달 쏘기',0,13,1,0,card.id,idx)
   }
  }
 }
 for(const {k,j,card,idx} of fx){
  // Main Joker effects compete for slots after played and held cards resolve.
  if(k==='superposition'&&flags[3]&&scoring.some(c=>c.r===14&&c.e!=='stone'))create('tarot','sup')
  if(k==='seance'&&i===8)create('spectral','sea')
  if(k==='vagabond'&&bank<=4)create('tarot','vag')
  const hit=(a,b,x)=>add(jokers[card.k][0],a,b,x,0,null,idx)
  if(card.ed==='foil')hit(50)
  if(card.ed==='holo')hit(0,10)
  const mult={joker:4,half:cards.length<=3?20:0,summit:s.dis?0:15,abstract:s.j.length*3,popcorn:20-j.n,green:j.n,ride:j.n,pants:j.n,supernova:s.played[i],fortune:s.tarots,banana:15}
  const chips={banner:s.dis*30,blue:s.pile.length*2,ice:100-j.n,square:j.n,runner:j.n}
  const x={ramen:(200-j.n)/100,holo:1+j.n*.25,stencil:Math.max(1,slots(s)-s.j.length+s.j.filter(a=>a.k==='stencil').length),acrobat:last?3:1,cardsharp:repeat?3:1,blackboard:held.every(a=>matches(s,a,0)||matches(s,a,2))?3:1,loyal:j.n%6?1:4,driver:s.cards.filter(a=>a.e).length>=16?3:1,cav:3}
  hit(chips[k]||0,mult[k]||0,x[k]||1)
  if(['dagger','redcard','flash'].includes(k))hit(0,j.n)
  if(['castle','wee'].includes(k))hit(j.n)
  if(['constellation','vampire'].includes(k))hit(0,0,1+j.n*.1)
  if(['madness','road'].includes(k))hit(0,0,1+j.n*.5)
  if(['fire','cat'].includes(k))hit(0,0,1+j.n*.25)
  if(k==='obelisk')hit(0,0,1+j.n*.2)
  if(k==='glass')hit(0,0,1+j.n*.75)
  if(k==='canio')hit(0,0,1+j.n)
  if(k==='yorick')hit(0,0,1+Math.floor(j.n/23))
  if(k==='steel')hit(0,0,1+s.cards.filter(a=>a.e==='steel').length*.2)
  if(k==='stone')hit(25*s.cards.filter(a=>a.e==='stone').length)
  if(k==='erosion')hit(0,4*Math.max(0,(s.initialSize??(s.deck==='abandoned'?40:52))-s.cards.length))
  if(k==='bull')hit(2*Math.max(0,s.money))
  if(k==='boots')hit(0,2*Math.max(0,Math.floor(s.money/5)))
  if(k==='swash')hit(0,s.j.reduce((n,a)=>n+(a===j?0:sale(s,a)),0))
  if(k==='throwback')hit(0,0,1+s.skips*.25)
  if(k==='flower'&&suitCoverage(s,scoring,true))hit(0,0,3)
  if(k==='seeing'&&suitCoverage(s,scoring,false))hit(0,0,2)
  if(k==='stunt')hit(250)
  if(k==='misprint')hit(0,Math.floor(random('misprint')*24))
  const p=Number(k[1])
  if(k[0]==='m'&&flags[p])hit(0,[8,12,10,12,10][p])
  if(k[0]==='c'&&flags[p])hit([50,100,80,100,80][p])
  if(k[0]==='x'&&(p===2?quad:flags[p]))hit(0,0,[2,3,4,3,2][p])
  if((jokers[card.k][4]||0)===1)for(const f of fx)if(f.k==='baseball')add(jokers[f.card.k][0]+' · '+jokers[card.k][0],0,0,1.5,0,null,f.idx)
  if(card.ed==='poly')hit(0,0,1.5)
 }
 if(s.v.includes('scope2'))for(const a of s.items)if(a.t==='planet'&&a.k===i)add('천문대',0,0,1.5)
 for(const a of scoring)if(a.e==='glass'&&!dead(s,a)&&!(s.seen.length===1&&cards.length===1&&a.r===6&&has(s,'sixth'))&&chance('glass',.25))broken.push(a.id)
 if(s.deck==='plasma'){c=m=Math.floor((c+m)/2);steps.push({c,m,label:'플라즈마 균형'})}
 return {name,i,steps,broken,scoring:scoring.map(a=>a.id),total:Math.floor(c*m)}
}
