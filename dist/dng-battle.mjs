import {card,plain,tarots,specials,total,score,bust,bonus,values,chips,identity,catalog,ranks,flipCard} from './dng-cards.mjs'
export function random(g){
 g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0
 return g.seed/4294967296
}
export const pick=(g,a)=>a[Math.floor(random(g)*a.length)]
export function shuffle(g,a){
 const b=a.slice()
 for(let i=b.length-1;i>0;i--){let j=Math.floor(random(g)*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
export function log(g,msg){g.log.push(msg);if(g.log.length>70)g.log.shift()}
const has=(p,k)=>p.charms.includes(k),on=(p,k)=>p.table.some(c=>c.id===k)
const all=p=>[...p.table,...p.draw,...p.bin,...p.hand]
export const chipOn=(g,k)=>g.chip===k||g.chip==='block'&&!!g.b?.rolled?.includes(k)
const fresh=(g,c)=>({...c,uid:++g.serial,locked:false,marked:false,origin:null,created:true})
const faceCard=c=>['J','Q','K'].includes(c.face)
const boost=p=>has(p,'lemon')?2:1
const original=(g,c)=>c.origin==null?null:g.deck[c.origin]
function permanent(g,c,fields){Object.assign(c,fields);const root=original(g,c);if(root&&!c.proxyAs)Object.assign(root,fields)}
function clean(c){
 const t=c.id==='plain'?plain(/^-?\d+$/.test(c.face)?Number(c.face):c.face,c.s):card(c.id)
 for(const k of ['foil','power','candles','stamps','gift','permanentValue',...(c.id==='vault'?['tokens']:[])])if(c[k]!=null)t[k]=c[k]
 if(c.flipped&&c.id!=='plain')flipCard(t)
 if(c.flipped)t.flipped=true
 if(c.permanentValue!=null)t.v=t.permanentValue=c.permanentValue
 return t
}
function changeCharm(p,from,to){const i=p.charms.indexOf(from);if(i>=0)p.charms[i]=to}
// Children of a forced play finish before its next sibling. Keep only the
// remaining work in the save, including when the child asks for another target.
function enqueue(g,task){
 const b=g.b,q=b.queue??=[]
 if(b.insertAt==null)q.push(task)
 else q.splice(b.insertAt++,0,task)
}
const towerSet=['expel','double','scratch','sweep']
const proxyPool=specials.filter(k=>k!=='proxy')
function asProxy(c,id){
 transform(c,card(id));c.base=c.v;c.proxyAs=id
}
function ask(g,kind,title,options,extra={}){
 if(options.length)g.b.pending={kind,title,options,...extra}
}
export const wishChance=n=>n>0?Math.min(1,Math.max(1/3,2/n)):0
function wish(g,p,t){
 // Published minimum is 33%. The exact curve for small piles is unknown.
 if(random(g)<wishChance(p.draw.length)){remove(p.draw,t);p.draw.push(t)}
 p.peek=Math.max(1,p.peek)
 log(g,'소원 · 다음 카드 '+p.draw.at(-1).name)
}
function shield(g,p,n){
 const was=p.shield
 p.shield+=n
 if(has(p,'shell')&&p.shield>21){const excess=p.shield-21;p.shield=21;hurt(g,other(g,p),excess,true)}
 const tally=g.b?.tally?.[p.side];if(tally)tally.guard=(tally.guard||0)+p.shield-was
}
const remove=(a,c)=>{const i=a.indexOf(c);if(i>=0)a.splice(i,1)}
const suit=g=>pick(g,'HDCS')
const other=(g,p)=>g.b.sides[1-p.side]
function flipID(g,c,id){
 const root=original(g,c)
 if(root&&!c.proxyAs)transform(root,card(id))
 transform(c,card(id))
}
function jackpot(g,p){mix(g,p,card(pick(g,['all','box','hammer','jump','cheese','bean','pot'])))}
function coins(g,p,n){
 const actual=Math.max(-p.money,n)
 if(!actual)return
 p.money+=actual
 if(has(p,'scarab'))shield(g,p,2)
 if(actual>0&&has(p,'well'))g.well=(g.well||0)+3
 for(const c of p.table){
  if(c.id==='vault'&&actual>=10)permanent(g,c,{tokens:(c.tokens||0)+Math.floor(actual/10)*boost(p)})
  if(c.id==='licence'&&actual>0)hurt(g,other(g,p),3,true)
  if(c.id==='number52'&&actual<0)hurt(g,other(g,p),5,true)
 }
 if(actual<0&&has(p,'six'))coins(g,p,6)
}
function pierces(attacker,p,q){
 return has(attacker,'umbrella')||has(attacker,'macbeth')&&[...p.ashes,...q.ashes].some(c=>c.face==='K')
}
export function baseLoss(b){
 const [p,q]=b.sides
 const deficit=b.tie?0:Math.max(0,score(q)-score(p))
 const piercing=!!pierces(q,p,q)
 const blocked=piercing?0:Math.min(deficit,p.shield)
 return {deficit,blocked,exposed:deficit-blocked,piercing}
}
function hurt(g,p,n,quick=false,self=false){
 if(n<=0)return
 const q=other(g,p),attacker=self?p:q
 const psychic=!self&&pierces(attacker,p,q)
 if(!self&&has(attacker,'umbrella'))changeCharm(attacker,'umbrella','closed')
 const id=p.table.find(t=>t.id==='myFake')
 if(id){flipID(g,id,'fake');burn(g,p,id);shield(g,p,n)}
 const blocked=psychic?0:Math.min(n,p.shield)
 // E7: during settlement every hit is tallied, so the record can show damage → shield → health.
 const tally=g.b?.tally?.[p.side];if(tally){tally.dmg+=n;tally.absorbed+=blocked;if(psychic)tally.pierced=true}
 p.shield-=blocked;p.hp-=n-blocked
 log(g,p.name+' 피해 '+n+(psychic?' · 실드 관통':blocked?' · 실드 흡수 '+blocked:''))
 if(n>blocked&&has(p,'closed'))changeCharm(p,'closed','umbrella')
 if(p.hp<=0&&has(p,'ankh')){changeCharm(p,'ankh','brokenAnkh');p.hp=21;log(g,'앙크가 부서지고 체력 21로 부활했습니다.')}
 if(quick&&!p.side&&p.hp<=0&&q.hp<=0)p.hp=1
 if(!self&&has(attacker,'crane')&&!g.craneUsed){
  g.crane=(g.crane||0)+n
  if(g.crane>=1000){g.craneUsed=true;heal(g,attacker,attacker.max)}
 }
 if(!p.side&&chipOn(g,'damage')&&n>=(g.level?3:1))p.ap++
 if(has(p,'horn'))shield(g,p,p.ashes.length>=3?5:1)
 if(quick)return
 if(has(q,'chain'))hurt(g,p,q.charms.filter(k=>k==='chain').length,true)
 if(n>blocked&&has(p,'doll')){g.pins=(g.pins||0)+1;hurt(g,q,g.pins,true)}
 for(const c of [...p.table]){
  if(c.id==='thistle'||c.id==='trap')hurt(g,q,c.id==='trap'?n:c.v,true)
  if(c.id==='vaccine'||c.id==='getwell')c.tokens=(c.tokens||0)+boost(p)
  if(c.id==='getwell'&&c.tokens>=3){heal(g,p,10);c.locked=false;c.tokens=0}
  if(c.id==='victim')for(const t of q.table)t.v++
  if(c.id==='rail')for(const t of all(p))if(t.id==='rail')coins(g,p,10)
 }
 if(on(p,'rstar'))heal(g,p,3)
}
function heal(g,p,n){
 if(!p.side&&g.lostIdentity)return
 const gain=Math.max(0,Math.min(n,p.max-p.hp))
 p.hp+=gain
 const tally=g.b?.tally?.[p.side];if(tally)tally.heal=(tally.heal||0)+gain
 if(gain)log(g,p.name+' 체력 +'+gain)
 if(gain>=13&&has(p,'friday'))hurt(g,other(g,p),5,true)
 if(gain&&on(p,'star'))hurt(g,other(g,p),gain,true)
}
function quickDiscard(g,p,c){
 for(const a of [p.table,p.draw,p.hand,p.bin])remove(a,c)
 c.locked=false;p.bin.push(c)
 if(has(p,'fishbowl')){p.draw=shuffle(g,[...p.draw,...p.bin]);p.bin=[]}
}
function burn(g,p,c,shred=false){
 if(!shred&&has(p,'barn')&&random(g)<.5){quickDiscard(g,p,c);return}
 if(shred||c.id==='trump'){const root=original(g,c);if(root)root.shredded=true}
 for(const a of [p.table,p.draw,p.bin,p.hand])remove(a,c)
 p.ashes.push(c)
 if(chipOn(g,'hot'))g.b.sides[0].ap++
 log(g,c.name+' 소각')
}
function fill(g,p){
 if(p.draw.length||!p.bin.length)return
 p.draw=shuffle(g,p.bin);p.bin=[]
 if(has(p,'cat'))hurt(g,other(g,p),++g.cat,true)
 if(has(p,'dragon')&&p.draw.length&&!p.side)p.dragonTop=p.draw.at(-1).uid
 if(has(p,'dream')&&p.draw.length&&!p.dragonTop)p.hand.push(p.draw.pop())
}
function mix(g,p,...cs){p.draw=shuffle(g,[...p.draw,...cs.map(c=>fresh(g,c))])}
function give(g,p,c){(p.side?p.draw:p.hand).push(fresh(g,c))}
export function startBattle(g,foe){
 if(g.charms.includes('raven')){
  const unique=deck=>deck.filter((c,i)=>deck.findIndex(t=>identity(t)===identity(c))===i)
  g.deck=unique(g.deck);foe={...foe,deck:unique(foe.deck)}
 }
 const sides=[{name:'나',hp:g.hp,max:g.max,money:g.money,charms:[...g.charms],deck:g.deck},foe].map((x,side)=>{
  const cards=x.deck.map((c,i)=>({...fresh(g,c),created:false,base:c.v,initial:{...c},origin:side?null:i}))
  const {deck,...info}=x
  return {max:x.hp,charms:[],...info,side,table:[],bin:[],ashes:[],hand:cards.filter(c=>c.foil&&!side),opening:side?cards.filter(c=>c.foil):[],draw:shuffle(g,cards.filter(c=>!c.foil)),limit:21,shield:0,ap:0,stood:false,scratch:3,extra:x.charms?.includes('medal')?1:0,peek:0}
 })
 const [p,q]=sides
 const first=g.level===4?0:1
 g.phase='battle';g.b={sides,round:1,first,turn:first,result:null,pending:null,queue:[],enemyDeck:foe.deck.map(c=>({...c}))}
 if(g.chip==='block')g.b.rolled=shuffle(g,Object.keys(chips).filter(k=>k!=='block')).slice(0,2)
 p.ap=(g.bankAP||0)-(g.chip==='block'&&g.level?1:0)
 for(const k of ['chair','hot','broken','blue','micro','bag'])if(chipOn(g,k)&&(k==='chair'||!g.level))p.ap++
 if(chipOn(g,'squirrel'))p.ap+=g.level?2:3
 for(const c of all(p).filter(t=>t.elephant)){remove(p.draw,c);remove(p.hand,c);q.draw=shuffle(g,[...q.draw,c])}
 if(g.level>=2){
  if(!g.minors?.length)g.minors=shuffle(g,['wand','coin','cup','sword'])
  if(foe.id==='bar'&&g.minors.at(-1)==='cup')g.minors.unshift(g.minors.pop())
  mix(g,p,card(g.minors.pop()))
 }
 if(has(p,'rock'))p.shield+=10
 if(has(p,'cookie'))p.peek=5
 if(has(p,'penny')){if(random(g)<.51)p.ap++;else coins(g,p,1)}
 if(has(p,'salt'))q.stop++
 if(has(p,'clock'))mix(g,q,card('wand'))
 if(has(p,'knife'))mix(g,q,card('sword'))
 log(g,q.name+' 대전 시작 · '+q.stop+'점부터 스탠드')
 for(const a of sides)for(const c of [...all(a),...a.opening])if(c.id==='proxy'){
  if(a.side)asProxy(c,pick(g,proxyPool))
  else enqueue(g,{op:'proxy',uid:c.uid})
 }
 for(const c of q.opening.splice(0))enqueue(g,{op:'play',side:1,c})
 drain(g);check(g)
}
function blackjack(g,p,won=false,tie=false){
 // Snapshot both scores before resolving the first effect. Taijitu pays each
 // suit for both sides, including diamonds before a potentially lethal club.
 const rows=(tie?[p,other(g,p)]:[p]).map(a=>{
  const b=bonus(a),vaults=won?a.table.filter(c=>c.id==='vault'&&c.tokens>=5):[]
  for(const k in b)b[k]*=2**vaults.length
  return {a,b,vaults}
 })
 for(const {a,b} of rows)heal(g,a,b.H)
 for(const {a,b} of rows)shield(g,a,b.S)
 for(const {a,b} of rows)coins(g,a,b.D)
 for(const {a,b} of rows)hurt(g,other(g,a),b.C)
 for(const {a,b,vaults} of rows){
  for(const c of vaults)permanent(g,c,{tokens:0})
  log(g,a.name+' 문양 · 회복 '+b.H+' / 실드 '+b.S+' / 피해 '+b.C+' / 칩 '+b.D)
 }
}
function stand(g,p){
 if(p.stood)return
 p.stood=true
 if(has(p,'four')){g.fours=(g.fours||0)+1;if(g.fours%4===0){hurt(g,p,1,false,true);hurt(g,other(g,p),2,true);hurt(g,p,3,false,true);hurt(g,other(g,p),4,true)}}
 if(has(p,'thirteen')){g.stands=(g.stands||0)+1;if(g.stands%13===0)for(let i=0;i<13;i++)hurt(g,other(g,p),1,true)}
 for(const [i,c] of p.table.entries()){
  const up=(c.id==='bean'?2:Number(['pi','half','print','thistle','snail'].includes(c.id)))+Number(!i&&has(p,'bamboo'))
  c.rounded=Math.min(up,Math.max(0,p.limit-total(p)));c.v+=c.rounded
  if(c.id==='trump')instant(p,c)
  if(c.id==='fightClub'){hurt(g,p,1,false,true);hurt(g,other(g,p),1)}
  if(c.id==='breaker'){c.locked=true;c.pass=true;c.tokens=(c.tokens||0)+boost(p)}
  if(c.id==='memory'&&c.memory)mix(g,p,c.memory)
  if(c.id==='birthday'&&c.v>=21){c.burn=true;for(let j=0;j<5;j++)give(g,p,card('booster'))}
  if(c.id==='library')coins(g,p,-5)
  if(c.id==='picklock')c.locked=false
  if(c.id==='rsup'&&!other(g,p).stood)hurt(g,other(g,p),8)
  if(c.id==='rain')shield(g,p,p.table.length)
  if(c.id==='nft')coins(g,p,c.v)
  if(c.id==='snail')shield(g,p,Math.max(0,c.v))
  if(c.id==='jimbo')for(let j=0;j<p.table.length;j++)coins(g,p,4)
  if(c.id==='finger')finger(g,p)
  if(c.id==='cheese'){c.power=(c.power||1)+2;if(c.origin!=null&&!c.proxyAs)g.deck[c.origin].power=c.power}
  if(c.id==='pot')jackpot(g,p)
  if(['world','rworld'].includes(c.id))mix(g,p,card(pick(g,tarots.filter(k=>k.startsWith('r')===(c.id==='rworld')))))
  if(c.id==='vaccine'){shield(g,p,3*(c.tokens||0));c.tokens=0}
 }
 enqueue(g,{op:'finishStand',side:p.side,ink:on(p,'ink')})
}
function finishStand(g,p,ink){
 if(ink)enqueue(g,{op:'stand',side:1-p.side})
 if(has(p,'sock')&&p.table.length===2&&total(p)>=20)blackjack(g,p)
 if(has(p,'shoe')&&p.limit-total(p)>0&&p.limit-total(p)<=3)play(g,p,fresh(g,plain(1)))
 if(has(p,'key')&&p.table[0])p.table[0].locked=!p.table[0].locked
 if(has(p,'medal')&&total(p)===p.limit)p.extra++
 for(const c of p.hand)if(c.id==='hole')hurt(g,p,1,false,true)
 if(!p.side&&chipOn(g,'dealer')&&total(p)>=(g.level?18:17))p.ap++
 if(!p.side&&chipOn(g,'bag'))p.ap+=Math.floor(random(g)*4)-1
 log(g,p.name+' 스탠드 · '+total(p))
}
function settle(g){
 const b=g.b,[p,q]=b.sides,d=b.tie?0:score(p)-score(q)
 const start=b.sides.map(a=>({hp:a.hp,shield:a.shield}));b.tally=b.sides.map(()=>({dmg:0,absorbed:0,pierced:false,heal:0}))
 const winner=d>0?p:q,loser=d>0?q:p
 const bj=d!==0&&score(winner)===winner.limit
 const msg=(d?winner.name+(bj?' 블랙잭':'')+' 승리':'무승부')+' · '+score(p)+' 대 '+score(q)
 log(g,msg)
 b.lost=d<0
 if(chipOn(g,'fish')&&total(p)===p.limit&&(!g.level||d>0))p.ap+=p.table.length
 if(d){
  if(bj&&has(winner,'well')){const n=g.well||0;g.well=0;coins(g,winner,n)}
  if(bj){blackjack(g,winner,true);if(has(winner,'rainbow')&&winner.draw.length)winner.draw.at(-1).s='X'}
  const moon=winner.table.some(c=>['moon','rmoon'].includes(c.id)&&!c.inactive)
  const extra=winner.extra+(has(winner,'teeth')&&loser.shield?3:0)+(has(winner,'ladder')?1+Math.floor((winner.max-winner.hp)/21):0)
  hurt(g,loser,Math.abs(d)*(on(p,'expel')||on(q,'expel')?2:1)*(bj&&on(winner,'devil')?6:1)*(moon?2:1)+extra)
  if(d>0&&chipOn(g,'blue'))p.ap++
 }else{
  if(has(p,'yin'))blackjack(g,p,false,true)
  for(const a of b.sides)if(on(a,'rdevil'))hurt(g,other(g,a),6)
 }
 if(d<=0&&has(p,'milk'))p.extra++
 for(const a of b.sides)if(on(a,'lucky')&&values(a).filter(v=>v===7).length>=3){coins(g,a,77);hurt(g,other(g,a),7)}
 for(const a of b.sides)if(on(a,'devil')&&!(score(a)===a.limit&&(!d||winner===a)))hurt(g,a,6,false,true)
 b.history??=[]
 const hits=b.tally;delete b.tally
 b.history.push({round:b.round,msg,sides:b.sides.map((a,i)=>({name:a.name,score:total(a),limit:a.limit,cards:a.table.map((c,i)=>c.name+' '+values(a)[i]),
  hit:{...hits[i],hp:[start[i].hp,a.hp],shield:[start[i].shield,a.shield]}}))})
 if(b.history.length>12)b.history.shift()
 b.result=msg
}
function nextRound(g){
 const b=g.b;b.round++;b.result=null;b.tie=false;b.turn=b.first??(g.level===4?0:1);b.shoulder=false;b.cpuHits=0
 const forced=[],transfer=[],passing=[]
 for(const p of b.sides){
  p.stood=false;p.lockNext=false;p.wasBust=false;p.wasBJ=false
  for(const c of [...p.table]){
   if(c.id==='breaker'&&c.pass){
    c.pass=false;c.locked=false;hurt(g,p,c.tokens||0,false,true)
    remove(p.table,c);passing.push([other(g,p),c]);continue
   }
   if(c.id==='trump'&&(!c.locked||b.round>52)){burn(g,p,c,true);continue}
   if(c.rounded){c.v-=c.rounded;delete c.rounded}
   if(c.locked&&['chariot','rchariot'].includes(c.id)){forced.push(c.id==='chariot'?other(g,p):p);burn(g,p,c);continue}
   c.inactive=false
   if(c.glitched){transform(c,card('glitch'));delete c.glitched;c.locked=false}
   if(c.locked&&b.round<=52){if(['chess','snail'].includes(c.id))c.locked=false;continue}
   c.locked=false
   if(c.id==='gift'&&c.v<=0){coins(g,p,-10);c.v=10;permanent(g,c,{gift:pick(g,specials.filter(k=>k!=='gift'))})}
   if(c.id==='baseball'){
    permanent(g,c,{v:c.v-1,permanentValue:c.v-1})
    if(c.v<=0){
     burn(g,p,c,!p.side)
     for(const id of ['sleeve','oldball']){
      const t=fresh(g,card(id))
      if(!p.side){t.origin=g.deck.push(card(id))-1;t.created=false}
      p.bin.push(t)
     }
     continue
    }
   }
   if(c.id==='credit')enqueue(g,{op:'play',side:p.side,c:fresh(g,plain(-11,'D'))})
   if(c.id==='steam'&&other(g,p).money>0){coins(g,other(g,p),-1);coins(g,p,1)}
   if(['plus','party','steam'].includes(c.id)){remove(p.table,c);transfer.push([other(g,p),c]);continue}
   if(c.burn)burn(g,p,c)
   else quickDiscard(g,p,c)
  }
  if(has(p,'fishbowl')){p.draw=shuffle(g,[...p.draw,...p.bin]);p.bin=[]}
  if(g.level<3&&b.round>52)p.bin.push(fresh(g,card('scratch')))
 }
 for(const [p,c] of passing)p.table.push(c)
 if(g.level>=3&&b.round>52)for(const p of b.sides)p.table.push(fresh(g,card('breaker')))
 for(const [p,c] of transfer)p.bin.push(c)
 for(const p of forced)stand(g,p)
 if(b.lost&&has(b.sides[0],'shooting'))enqueue(g,{op:'wish'})
 log(g,b.round+' 라운드')
 drain(g);check(g)
 if(!b.pending&&!b.result&&!b.freeChoice&&b.sides.every(a=>a.hp>0))startTurn(g)
 if(!b.pending)delete b.freeChoice
}
function startTurn(g){
 const a=g.b.sides[g.b.turn]
 if(on(a,'mana')&&!bust(a)&&!a.stood){
  play(g,a,fresh(g,plain(4,'C')));play(g,other(g,a),fresh(g,plain(7,'C')))
  check(g)
 }
}
function check(g,intermediate=false){
 const b=g.b,[p,q]=b.sides
 if(b.result||p.hp<=0||q.hp<=0)return
 for(const a of b.sides){
  if(bust(a)&&!a.wasBust&&has(a,'eye')&&!a.eyeUsed&&a.table.length){
   a.eyeUsed=true;const v=values(a),t=a.table[v.indexOf(Math.max(...v))]
   remove(a.table,t);t.locked=false;a.draw.unshift(t)
  }
  if(bust(a)&&!a.wasBust)for(const c of a.table.filter(c=>c.id==='bean')){hurt(g,a,5,false,true);c.v=Math.floor(c.v/2)}
  const over=total(a)-a.limit
  if(over>0&&!a.wasBust){
   log(g,a.name+' 버스트 · '+total(a)+'점')
   if(has(a,'upside'))for(const side of b.sides)mix(g,side,plain(1))
   if(chipOn(g,'broken'))p.ap++
   if(on(a,'remperor'))shield(g,a,over)
   if(on(a,'rpope'))coins(g,a,over)
   if(on(a,'emperor'))hurt(g,other(g,a),over)
   if(on(a,'pope'))heal(g,a,over)
  }
  a.wasBust=over>0;a.wasBJ=over===0
 }
 if(intermediate||b.pending||p.hp<=0||q.hp<=0)return
 const done=a=>a.stood||bust(a)
 if(b.tie||done(p)&&done(q)){settle(g);return}
 if(b.turn===1&&done(q))b.turn=0
 if(b.turn===0&&(p.stood||bust(p)&&!canIntervene(g)))b.turn=1
}
function move(p,q,c){remove(p.table,c);q.table.push(c)}
function changeLimit(p,n){if(!p.fixed)p.limit=n}
function dance(c){c.step=((c.step||0)+1)%4;c.v=[10,11,10,9][c.step]}
function transform(c,d){
 const keep=['uid','origin','initial','base','created','foil','locked','marked','last','glitched','elephant']
 for(const k of Object.keys(c))if(!keep.includes(k)&&!['proxyAs','sticker','flipped'].includes(k))delete c[k]
 Object.assign(c,d)
}
const option=(key,label)=>({key,label})
const targets=(a,except)=>a.filter(x=>x!==except).map(x=>option(x.uid,x.name+' ('+x.v+')'))
function choose(g,p,c,kind=c.id){
 const opts=choices(g,p,{...c,id:kind})
 if(!opts.length)return false
 if(!p.side){g.b.pending={uid:c.uid,kind,options:opts,title:c.name+' · '+c.desc};return true}
 let preferred=kind==='blank'?Math.max(1,Math.min(11,p.limit-total(p))):kind==='rules'?22:kind==='wheel'?2:null
 resolve(g,p,c,opts.find(o=>o.key===preferred)?.key??opts.at(-1).key,kind)
 return true
}
function choices(g,p,c){
 const q=other(g,p)
 switch(c.id){
 case 'terminate':return towerSet.filter(id=>!p.towerUsed?.includes(id)).map(id=>option(id,catalog[id].name+' · '+catalog[id].v+'점 · '+catalog[id].desc))
 case 'rules':return [p,q].flatMap((a,i)=>a.fixed?[]:[20,22].filter(n=>n!==a.limit).map(n=>option(i*100+n,(i?'상대':'내')+' 한계 '+n)))
 case 'official':return Array.from({length:Math.min(11,Math.floor(p.money/5))},(_,i)=>option(i+1,(i+1)+'점 · '+5*(i+1)+'칩'))
 case 'memory':return c.memory?[]:targets([...p.table,...p.draw,...p.bin].filter(t=>t.uid!==c.uid))
 case 'kanban':return targets(p.draw.slice(0,3))
 case 'heartDeck':return targets(p.draw)
 case 'library':return targets(q.draw)
 case 'green':return targets([...p.table,...p.bin])
 case 'lizard':return [option(0,'그대로 두기'),option(1,'10칩에 판매')]
 case 'maker':return targets(p.table.filter(t=>t.uid!==c.uid))
 case 'dark':return targets(p.table.filter((t,i)=>values(p)[i]>=7&&t.uid!==c.uid))
 case 'strengthUse':case 'sleeve':return targets(p.table.filter(t=>t.uid!==c.uid))
 case 'transitUse':case 'suitUse':return targets(p.draw)
 case 'flowerUse':return ['♥','♦','♣','♠'].map((label,i)=>option(i,label))
 case 'returnDiscard':return targets(p.bin)
 case 'blank':return c.set?[]:Array.from({length:11},(_,i)=>option(i+1,String(i+1)))
 case 'scratchoff':return [1,2,3].map(n=>option(n,n+'번 긁기'))
 case 'magic':return [option(10,'♦ Q'),option(7,'♠ 7')]
 case 'wheel':return ['칩 +10','실드 +10','피해 10','덱에 복사'].map((x,i)=>option(i,x))
 case 'lovers':return ['발렌타인','하트 A','연인'].map((x,i)=>option(i,x))
 case 'hanged':return targets(p.draw.slice(-2))
 case 'rhanged':return targets(p.bin)
 case 'death':return shuffle(g,targets(all(p).filter(x=>x.uid!==c.uid&&(!p.side?x.origin!=null:true)))).slice(0,3)
 case 'rwheel':return targets(p.draw)
 case 'gerald':return targets(q.table)
 case 'cue':return targets([...p.table,...p.bin].filter(t=>t.uid!==c.uid))
 case 'joker':return targets(p.bin)
 case 'rsun':return targets(q.draw)
 case 'sun':return targets(p.draw)
 case 'judgment':return targets(p.side?p.ashes.filter(t=>t.id!=='judgment'):p.ashes)
 case 'key':case 'business':case 'yellow':return targets(q.table)
 case 'double':case 'tower':case 'killer':case 'wonder':case 'discard':
  return [p,q].flatMap((a,i)=>targets(a.table.filter(t=>c.id==='wonder'?Math.abs(t.v)>1:t.uid!==c.uid&&(c.id!=='double'||Math.abs(t.v)<999))).map(o=>({...o,label:(i?'상대 · ':'내 · ')+o.label})))
 default:return []
 }
}
function resolve(g,p,c,k,kind=c.id){
 const q=other(g,p),t=[...all(p),...all(q),...p.ashes].find(x=>x.uid===k),owner=q.table.includes(t)?q:p
 switch(kind){
 case 'terminate':{
  const used=p.towerUsed??=[]
  used.push(k);if(used.length===towerSet.length)p.towerUsed=[]
  const child=fresh(g,card(k))
  if(c.flipped)flipCard(child)
  enqueue(g,{op:'play',side:p.side,c:child})
  break
 }
 case 'official':c.v=k;coins(g,p,-5*k);break
 case 'memory':c.memory=clean(t);break
 case 'kanban':remove(p.draw,t);(p.side?p.draw:p.hand).push(t);break
 case 'heartDeck':remove(p.draw,t);p.draw.push(t);p.peek=Math.max(1,p.peek);break
 case 'library':remove(q.draw,t);p.draw=shuffle(g,[...p.draw,t]);break
 case 'transitUse':remove(p.draw,t);q.draw=shuffle(g,[...q.draw,t]);break
 case 'suitUse':if(p.side){t.s=suit(g);break}ask(g,'suitPick','새 문양 선택',['♥','♦','♣','♠'].map((label,i)=>option(i,label)),{uid:t.uid});break
 case 'flowerUse':for(let i=0;i<3;i++)enqueue(g,{op:'play',side:p.side,c:fresh(g,{...card('half'),s:'HDCS'[k],burn:true})});quickDiscard(g,p,c);break
 case 'green':remove(p.bin,t);remove(p.table,t);t.locked=false;q.draw.push(t);break
 case 'lizard':if(k){remove(p.table,c);q.bin.push(c);coins(g,p,10)}break
 case 'maker':transform(t,card(pick(g,['gold','hill','kings','cobra','worldKing'].filter(k=>k!==t.id))));break
 case 'dark':burn(g,p,t);break
 case 'strengthUse':quickDiscard(g,p,t);hit(g,p);break
 case 'returnDiscard':remove(p.bin,t);p.draw=shuffle(g,[...p.draw,t]);break
 case 'rules':changeLimit(k>=100?q:p,k%100);break
 case 'blank':c.v=k;c.set=true;break
 case 'scratchoff':{let n=0;while(k--)n+=1+Math.floor(random(g)*9);coins(g,p,n);c.v+=n;break}
 case 'magic':transform(c,k===10?plain('Q','D'):plain(7,'S'));break
 case 'wheel':if(!k)coins(g,p,10);else if(k===1)shield(g,p,10);else if(k===2)hurt(g,q,10);else mix(g,p,c);break
 case 'joker':c.v=t.v+(t.ace===1?10:0);c.s=t.s;c.ace=0;break
 case 'rsun':remove(q.draw,t);p.draw.push(t);break
 case 'lovers':mix(g,p,{...[card('valentine'),plain('A','H'),card('lovers')][k],burn:true});break
 case 'hanged':remove(p.draw,t);p.bin.push(t);p.peek=1;break
 case 'rhanged':burn(g,p,t);choose(g,p,c,'returnDiscard');break
 case 'death':burn(g,p,t,true);break
 case 'rwheel':remove(p.draw,t);play(g,p,t);break
 case 'gerald':burn(g,q,t);break
 case 'double':t.v=Math.max(-999,Math.min(999,t.v*2));t.ace=0;t.flex=false;break
 case 'cue':remove(p.table,t);remove(p.bin,t);t.locked=false;p.draw.unshift(t);break
 case 'sun':wish(g,p,t);hurt(g,q,p.draw.at(-1).v);break
 case 'judgment':p.bin.push(fresh(g,t));break
 case 'key':case 'tower':t.locked=!t.locked;break
 case 'business':move(p,q,c);move(q,p,t);break
 case 'yellow':t.marked=true;mix(g,p,card('red'));break
 case 'sleeve':t.locked=true;burn(g,p,c);break
 case 'killer':burn(g,owner,t);c.v+=2;break
 case 'wonder':t.v=Math.sign(t.v)*Math.ceil(Math.abs(t.v)/2);t.ace=0;t.flex=false;break
 case 'discard':quickDiscard(g,owner,t);break
 }
}
function instant(p,c,target=p.limit){
 c.ace=0;c.flex=false;c.v=0
 // Use the lowest flexible total so adding a point cannot turn a soft ace into a miss.
 c.v=target-p.table.reduce((sum,t)=>sum+t.v-(t.ace===-1||t.flex?10:0),0)
}
function finger(g,p){
 for(const t of p.table)if(t.id!=='finger'&&useOK({...p,ap:1},t))enqueue(g,{op:'use',side:p.side,uid:t.uid})
}
function wheel(g,p,c){
 const t=pick(g,[...p.table,...other(g,p).table].filter(x=>x!==c))
 if(t)burn(g,p.table.includes(t)?p:other(g,p),t)
}
function resetCards(g){
 for(const a of g.b.sides){
  a.limit=21;a.scratch=3
  for(const t of all(a)){
   if(t.created||t.base==null){burn(g,a,t);continue}
   const init=t.proxyAs?{...card(t.proxyAs),proxyAs:t.proxyAs,foil:t.foil}:original(g,t)||t.initial||clean(t),keep={uid:t.uid,origin:t.origin,initial:t.initial,base:init.v,locked:t.locked,created:false}
   for(const k of Object.keys(t))delete t[k]
   Object.assign(t,init,keep)
  }
 }
}
function play(g,p,c,fromHand=false){
 const q=other(g,p),before=total(p)
 if(!p.side&&chipOn(g,'micro')&&c.created)p.ap++
 for(const t of p.table){
  if(t.id==='gold'){c.v++;if(c.s!=='X')c.s='D'}
  if(t.id==='sd'&&t.held===c.uid)t.locked=false
 }
 if(['D','X'].includes(c.s))for(const t of p.table)if(t.id==='goldCard'){
  const n=Math.min(10,q.money);coins(g,q,-n);coins(g,p,n);hurt(g,q,3)
 }
 if(has(p,'loaded')&&!p.usedDie&&faceCard(c)){p.usedDie=true;c.v=10;c.flex=true}
 c.last=g.b.round
 if(c.id==='glitch'||(c.glitched&&fromHand)){transform(c,card(pick(g,[...specials.filter(k=>k!=='glitch'),'myFake'])));c.glitched=true}
 if(c.id==='rjudgment')enqueue(g,{op:'play',side:p.side,c:fresh(g,card(pick(g,Object.keys(catalog).filter(k=>catalog[k].burn))))})
 p.table.push(c);c.locked=!!(c.lock||p.lockNext);p.lockNext=false
 log(g,p.name+' · '+c.name)
 const played=values(p).at(-1)
 if(!p.side&&chipOn(g,'big')&&played>=(g.level?11:10))p.ap++
 for(const a of [p,q])for(const t of a.table){
  if(t.id==='stone'&&[3,7].includes(played))hurt(g,other(g,a),3)
  if(t.id==='blood'&&['H','X'].includes(c.s)&&values(p).at(-1)>0){c.v--;heal(g,a,1)}
 }
 switch(c.id){
 case 'agile':if(c.v>=21)permanent(g,c,{v:1,permanentValue:1});break
 case 'pot':jackpot(g,p);break
 case 'big2':c.v=12;c.flex=true;break
 case 'booster':for(let i=0;i<5;i++)enqueue(g,{op:'packCard',uid:c.uid,foil:i===0});break
 case 'birthday':{const n=(c.candles??c.v)+boost(p);permanent(g,c,{candles:n,v:n,permanentValue:n});break}
 case 'steam':c.tokens=(c.tokens||0)+boost(p);if(c.tokens>=5){burn(g,p,c);give(g,p,{...card('booster'),foil:true})}break
 case 'gift':c.v-=3;if(!c.gift)permanent(g,c,{gift:pick(g,specials.filter(k=>k!=='gift'))});mix(g,p,card(c.gift));break
 case 'reverse':g.b.first=1-(g.b.first??1);break
 case 'plus':for(let i=0;i<2;i++)enqueue(g,{op:'hit',side:q.side});break
 case 'oldball':p.ap+=10;break
 case 'whale':coins(g,p,-21);hurt(g,q,5);break
 case 'lightning':fill(g,p);p.peek=1;if(p.draw.at(-1)?.v<6)hurt(g,q,5);break
 case 'rain':hurt(g,q,p.table.length);quickDiscard(g,p,c);break
 case 'sd':fill(g,p);if(p.draw.length&&!p.side){const t=p.draw.pop();c.held=t.uid;c.locked=true;p.hand.push(t)}break
 case 'social':mix(g,p,...q.table.map(clean));burn(g,p,c);break
 case 'flash':c.number=1+Math.floor(random(g)*10);break
 case 'leaving':replaceHand(g,p);break
 case 'member':c.v=12;give(g,p,plain(12,suit(g)));break
 case 'party':instant(p,c,total(q));break
 case 'report':shield(g,p,5);if(p.shield>=11)give(g,p,{...plain('A','S'),foil:p.shield>=21});break
 case 'finger':finger(g,p);break
 case 'radiation':{hurt(g,p,2,false,true);const t=pick(g,all(q));if(t){transform(t,card('radiation'));t.locked=false}break}
 case 'bounce':bounce(g,p,c,fromHand);break
 case 'quad':{const n=1+Math.floor(random(g)*3);for(const s of 'HDCS')enqueue(g,{op:'play',side:p.side,c:fresh(g,plain(n,s))});break}
 case 'grave':c.v=6+Math.floor(random(g)*5);break
 case 'nft':c.v=Math.max(1,c.v-1-Math.floor(random(g)*3));break
 case 'rough':{let n=0;for(const a of [p,q]){const v=Math.min(a.shield,10);a.shield-=v;n+=v}coins(g,p,n*2);break}
 case 'kings':halveKings(g,c);break
 case 'cobra':hurt(g,p,3,false,true);hurt(g,q,2*all(p).filter(t=>t.face==='K').length);break
 case 'space':for(const t of p.table.filter(t=>t!==c))move(p,q,t);stand(g,p);break
 case 'worldKing':for(const a of [p,q])for(const t of a.table.filter(x=>x!==c&&faceCard(x)))burn(g,a,t);break
 case 'master':{const s=suit(g);for(const a of [p,q])enqueue(g,{op:'play',side:a.side,c:fresh(g,plain(1,s))});break}
 case 'ai':transformValue(c,pick(g,ranks),suit(g));break
 case 'lucky':c.v=7;break
 case 'three':if(before>=18)heal(g,p,3);break
 case 'four':if(before>=17)hurt(g,q,4);break
 case 'five':if(before>=16)shield(g,p,5);break
 case 'six':if(before>=15)coins(g,p,6);break
 case 'valentine':heal(g,p,14);heal(g,q,14);break
 case 'throw':c.ace=1;hurt(g,q,p.shield);move(p,q,c);break
 case 'cardio':hurt(g,p,2,false,true);shield(g,p,5);break
 case 'calamari':hurt(g,p,3,false,true);hurt(g,q,3);break
 case 'ecu':coins(g,p,c.v);break
 case 'rlovers':resetCards(g);break
 case 'rchariot':shield(g,p,21);g.b.tie=true;break
 case 'hanged':fill(g,p);break
 case 'rwheel':wheel(g,p,c);break
 case 'wild':c.v=p.bin.at(-1)?.v||0;break
 case 'ace':give(g,p,plain('A',suit(g)));break
 case 'hole':c.v=p.limit-before;break
 case 'jump':move(p,q,c);break
 case 'dance':dance(c);break
 case 'drag':give(g,p,{...card(pick(g,['wonder','killer','stone','dance','chess'])),v:11});break
 case 'hill':if(!all(p).some(x=>x!==c&&['J','Q','K'].includes(x.face)))instant(p,c);break
 case 'print':give(g,p,plain(7,'S'));break
 case 'scratch':hurt(g,q,p.scratch);p.scratch+=2;break
 case 'sweep':changeLimit(p,22);changeLimit(q,20);break
 case 'jail':g.b.tie=true;break
 case 'hall':fill(g,p);p.peek=Math.max(1,p.peek);break
 case 'loyal':c.stamps=(c.stamps||0)+boost(p);if(c.origin!=null&&!c.proxyAs)g.deck[c.origin].stamps=c.stamps;if(c.stamps%10<boost(p))instant(p,c);else c.v=0;break
 case 'red':for(const t of q.table.filter(t=>t.marked))burn(g,q,t);break
 case 'bat':if(q.money>=10){coins(g,q,-10);coins(g,p,10)}else hurt(g,q,5);break
 case 'wand':hurt(g,p,5,false,true);break
 case 'cup':shield(g,q,5);break
 case 'coin':coins(g,p,-5);break
 case 'sword':c.v+=5;break
 case 'fool':for(const k of ['table','bin'])[p[k],q[k]]=[q[k],p[k]];break
 case 'rfool':{const t=pick(g,[...p.bin,...q.bin]);if(t)mix(g,p,t);break}
 case 'mage':mix(g,p,card('magic'),card('magic'),card('ace'));break
 case 'rmage':mix(g,p,card('killer'),card('killer'),card('print'));break
 case 'priest':fill(g,p);break
 case 'rpriest':break
 case 'empress':case 'rempress':p.table.push({...fresh(g,plain(c.id==='empress'?'A':'-A','H')),locked:true});break
 case 'hermit':coins(g,p,1);heal(g,p,1);shield(g,p,1);hurt(g,q,1);p.ap++;break
 case 'rhermit':for(const a of [p,q])for(const t of [...a.table])if(t!==c)burn(g,a,t);stand(g,p);break
 case 'rstrength':hurt(g,q,11);stand(g,p);break
 case 'rdeath':mix(g,p,...p.draw.slice(0,512));break
 case 'rtemper':coins(g,p,-14);if(p.money<140)hurt(g,q,14);break
 case 'rtower':p.lockNext=true;break
 case 'temper':coins(g,p,all(p).length*2);break
 case 'justice':case 'rjustice':for(const t of all(p))if(t.face==='J')transform(t,c.id==='justice'?card('pot'):t.id==='plain'?plain('K',suit(g)):card(pick(g,['gold','hill','kings','cobra','worldKing'])));if(c.id==='justice')mix(g,p,card('pot'));break
 case 'time':if(values(p).some(v=>v===5||v===9))coins(g,p,10);break
 }
 if(p.table.includes(c))choose(g,p,c)
}
function transformValue(c,rank,s){const t=plain(rank,s);c.v=t.v;c.s=s;c.ace=t.ace}
function halveKings(g,c){for(const a of g.b.sides)for(const t of a.table)if(t!==c&&t.face==='K')t.v=Math.sign(t.v)*Math.ceil(Math.abs(t.v)/2)}
function bounce(g,p,c,fromHand=false){const t=pick(g,fromHand?p.table.filter(x=>x!==c):p.table);if(t){remove(p.table,t);t.locked=false;(p.side?p.draw:p.hand).push(t)}}
function replaceHand(g,p){
 const n=p.hand.length
 for(const t of [...p.hand])quickDiscard(g,p,t)
 for(let i=0;i<n;i++){fill(g,p);if(p.draw.length)p.hand.push(p.draw.pop())}
}
function hit(g,p){
 if(has(p,'seven')){g.hits=(g.hits||0)+1;if(g.hits%7===0)mix(g,p,plain(7,suit(g)))}
 if(!p.side&&chipOn(g,'shoulder')&&total(p)>=12&&(!g.level||!g.b.shoulder)){p.ap++;g.b.shoulder=true}
 fill(g,p)
 if(p.dragonTop&&p.draw.at(-1)?.uid===p.dragonTop){
  const t=p.draw.at(-1);p.dragonTop=null
  ask(g,'dragon','용 · '+t.name+'을 소각할까요?',[option(0,'남기기'),option(1,'소각')])
  return
 }
 finishHit(g,p)
}
function finishHit(g,p){
 const c=p.draw.pop()
 if(!c){stand(g,p);return}
 p.peek=Math.max(0,p.peek-1)
 if(!p.side&&(c.handy||c.foil)){p.hand.push(c);log(g,c.name+' → 손패')}
 else play(g,p,c)
 if(on(p,'priest'))fill(g,p)
}
export const room=p=>!on(p,'jimbo')||p.table.length<5
export const handOK=(p,c)=>!!c&&room(p)&&(c.id!=='official'||p.money>=5)&&(c.id!=='space'||p.table.some(t=>t.face==='J'))&&(c.foil||p.ap>0)&&(c.id!=='hole'||Math.abs(total(p)-p.limit)===1)
export const useOK=(p,c)=>!!c?.active&&!c.inactive&&p.ap>0&&validUse(p,c)&&(c.id!=='strength'||bust(p)&&p.table.length>1)&&(c.id!=='insurance'||p.money>=21)&&(c.id!=='time'||values(p).some(v=>v===5||v===9))
function validUse(p,c){
 switch(c.id){
 case 'fake':return p.money>=21
 case 'agile':return p.money>=c.v*c.v
 case 'knife':return p.money>=(c.cost||10)
 case 'suit':case 'transit':return p.draw.length>0
 case 'rhanged':case 'rpriest':return p.bin.length>0
 case 'hall':return !!(p.draw.length||p.bin.length)
 case 'moon':case 'rmoon':return !c.inactive
 case 'finger':return p.table.some(t=>t.id!=='finger'&&useOK({...p,ap:1},t))
 default:return true
 }
}
const canIntervene=g=>{
 const p=g.b.sides[0]
 return p.hand.some(c=>handOK(p,c))||p.table.some(c=>useOK(p,c))||
 ((chipOn(g,'pepper')||chipOn(g,'bargain')&&p.money>=(g.level?21:10))&&(p.hand.length||p.table.some(c=>c.active)))
}
function spend(g,p){if(!(chipOn(g,'chair')&&p.hp<=(g.level?21:30)))p.ap--}
function exploit(g,p,c){
 const q=other(g,p)
 switch(c.id){
 case 'hall':fill(g,p);p.peek=Math.max(1,p.peek);break
 case 'rpriest':p.draw=shuffle(g,[...p.draw,...p.bin]);p.bin=[];break
 case 'finger':finger(g,p);break
 case 'pot':jackpot(g,p);break
 case 'fake':coins(g,p,-21);flipID(g,c,'myFake');break
 case 'agile':{
  coins(g,p,-c.v*c.v);hurt(g,q,c.v)
  let a=1,n=2;while(n<=c.v)[a,n]=[n,a+n]
  permanent(g,c,{v:n,permanentValue:n});break
 }
 case 'knife':coins(g,p,-(c.cost||10));c.cost=(c.cost||10)+10;hurt(g,q,5);break
 case 'picklock':for(const a of [p,q])for(const t of [...a.table])quickDiscard(g,a,t);break
 case 'flash':c.v=c.number||1;break
 case 'transit':case 'flower':case 'suit':choose(g,p,c,c.id+'Use');break
 case 'member':c.v-=3;break
 case 'grave':c.v=1+Math.floor(random(g)*5);break
 case 'snail':c.locked=true;break
 case 'ai':q.table.push(fresh(g,c));break
 case 'music':c.tokens=(c.tokens||0)+boost(p);if(c.tokens>=3){c.tokens=0;instant(p,c)}break
 case 'kings':halveKings(g,c);break
 case 'leaving':replaceHand(g,p);break
 case 'party':instant(p,c,total(q));break
 case 'bounce':bounce(g,p,c);break
 case 'big2':c.v=12;c.flex=true;break
 case 'calamari':hurt(g,p,3,false,true);hurt(g,q,3);break
 case 'bat':if(q.money>=10){coins(g,q,-10);coins(g,p,10)}else hurt(g,q,5);break
 case 'rwheel':wheel(g,p,c);choose(g,p,c);break
 case 'rhanged':choose(g,p,c);break
 case 'moon':case 'rmoon':c.inactive=true;c.locked=false;break
 case 'strength':choose(g,p,c,'strengthUse');break
 case 'box':c.v=c.v?0:10;c.s=c.v?suit(g):'N';break
 case 'hammer':hurt(g,q,5);burn(g,p,c);break
 case 'cheese':heal(g,p,c.power||1);burn(g,p,c,true);break
 case 'jump':case 'chess':move(p,q,c);c.locked=c.id==='chess';break
 case 'dance':dance(c);break
 case 'insurance':{coins(g,p,-21);const t=p.table.filter(x=>x!==c).at(-1);if(t)burn(g,p,t);burn(g,p,c);break}
 case 'time':coins(g,p,10);break
 }
}
// A human choice pauses the serializable queue of follow-up effects.
function drain(g){
 const b=g.b
 while(!b.pending&&b.queue?.length&&b.sides.every(a=>a.hp>0)){
  const task=b.queue.shift(),p=b.sides[task.side||0]
  b.insertAt=0
  switch(task.op){
  case 'packCard':{
   const owner=b.sides.find(a=>a.table.some(t=>t.uid===task.uid))
   if(!owner)break
   const t=fresh(g,{...card(pick(g,specials)),foil:task.foil})
   if(owner.side)play(g,owner,t)
   else owner.hand.push(t)
   break
  }
  case 'proxy':ask(g,'proxy','대리 카드 · 이번 대전에서 사용할 카드',shuffle(g,proxyPool).slice(0,3).map(k=>option(k,catalog[k].name+' · '+catalog[k].v+'점 · '+catalog[k].desc)),{uid:task.uid});break
  case 'play':play(g,p,task.c);break
  case 'finishStand':finishStand(g,p,task.ink);break
  case 'stand':stand(g,p);break
  case 'hit':hit(g,p);break
  case 'wish':ask(g,'wish','별똥별 · 원하는 카드',targets(p.draw));break
  case 'use':{
   const t=p.table.find(x=>x.uid===task.uid)
   if(t&&useOK({...p,ap:1},t))exploit(g,p,t)
   break
  }
  }
  delete b.insertAt
  if(b.pending||b.queue.length)check(g,true)
 }
}
function answer(g,k){
 const b=g.b,p=b.sides[0],{kind,uid}=b.pending
 b.pending=null
 if(kind==='proxy'){const c=all(p).find(t=>t.uid===uid);if(c)asProxy(c,k);return}
 if(kind==='wish'){const t=p.draw.find(x=>x.uid===k);if(t)wish(g,p,t);return}
 if(kind==='suitPick'){const t=p.draw.find(x=>x.uid===uid);if(t){t.s='HDCS'[k];if(t.id==='plain')t.name=plain(t.face,t.s).name};return}
 if(kind==='dragon'){
  if(k&&p.draw.length)burn(g,p,p.draw.at(-1))
  if(has(p,'dream')&&p.draw.length)p.hand.push(p.draw.pop())
  fill(g,p);finishHit(g,p);return
 }
 const source=p.table.find(c=>c.uid===uid)
 if(source)resolve(g,p,source,k,kind||source.id)
}
// One call advances at most one actor. Target selection and the opponent timer can
// both be interrupted by saving without replaying the hit or charging twice.
export function battleAction(g,action,k){
 const b=g.b,[p,q]=b.sides
 if(b.result){if(action==='next')nextRound(g);return}
 if(b.pending){
  if(action!=='target'||!b.pending.options.some(o=>o.key===k))return
  b.insertAt=0;answer(g,k);delete b.insertAt
  if(!b.pending&&b.queue?.length)check(g,true)
 }else if(b.turn){
  if(action!=='cpu')return
  b.cpuHits=(b.cpuHits||0)+1
  if(b.cpuHits>104||!room(q)||total(q)>=Math.min(q.stop,q.limit)||(!q.draw.length&&!q.bin.length))stand(g,q)
  else hit(g,q)
  // Surveillance footage shows the Agenda growing across turns. Estimate
  // timing as one affordable activation per hit, before the score check.
  if(q.id==='planner'&&!q.stood&&q.hp>0&&p.hp>0){
   const agenda=q.table.find(c=>c.id==='agile'&&useOK({...q,ap:1},c))
   if(agenda)exploit(g,q,agenda)
  }
  b.turn=0
 }else if(action==='wish'){
  if(!has(p,'lamp')||!(g.wishes>0)||!p.draw.length)return
  b.freeChoice=true;g.wishes--;ask(g,'wish','요술 램프 · 원하는 카드',targets(p.draw));return
 }else if(action==='charge'){
  if(chipOn(g,'pepper')&&k!==1)hurt(g,p,g.level?5:3,false,true)
  else if(chipOn(g,'bargain')&&p.money>=(g.level?21:10))coins(g,p,g.level?-21:-10)
  else return
  p.ap++;check(g);return
 }else if(action==='use'){
  const c=p.table[k];if(!useOK(p,c))return
  spend(g,p);exploit(g,p,c);drain(g);check(g);if(b.pending)b.freeChoice=true;return
 }else{
  b.turn=1
  if(action==='hit'&&room(p)&&!bust(p))hit(g,p)
  else if(action==='stand')stand(g,p)
  else if(action==='hand'&&handOK(p,p.hand[k])){
   const c=p.hand.splice(k,1)[0];if(!c.foil)spend(g,p);play(g,p,c,true)
  }else{b.turn=0;return}
 }
 drain(g);check(g)
 if(!b.pending&&!b.result&&!b.freeChoice&&b.sides.every(a=>a.hp>0))startTurn(g)
 if(!b.pending)delete b.freeChoice
}
