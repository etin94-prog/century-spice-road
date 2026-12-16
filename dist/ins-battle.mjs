import {cards,list,paintTargets,gems,costKind,marks,randomMarks,lootPool,capacity,belongs,factoryPool,active,tribes} from './ins-cards.mjs'
import {scripts,waves,rating,drawEncounter} from './ins-encounters.mjs'
import {modBeasts,beasts} from './ins-cards.mjs'
export const clone=structuredClone
export function rand(g,n){
 g.seed=(Math.imul(1664525,g.seed)+1013904223)>>>0
 return Math.floor(g.seed/4294967296*n)
}
export const pick=(g,a)=>a[rand(g,a.length)]
export function shuffle(g,a){
 const out=[...a]
 for(let i=out.length-1;i>0;i--){let j=rand(g,i+1);[out[i],out[j]]=[out[j],out[i]]}
 return out
}
export const has=(c,s)=>!!c?.s.includes(s)
export const giant=c=>c?.id==='moon'||c?.id==='limoncello'
export const add=(c,s)=>{if(!has(c,s))c.s.push(s)}
export const card=id=>clone(cards[id])
export const blank=n=>Array(n).fill(null)
export const pelts=list('hide pelt gold')
const other=t=>t==='me'?'foe':'me'
export const log=(b,msg)=>{b.log.push(msg);if(b.log.length>60)b.log.shift()}
function unit(g,base,ours=false){
 let c=typeof base==='string'?card(base):clone(base)
 if(c.id==='curious'&&[1,2,3,4,5].every(n=>g.deck.some(x=>x.p===n)&&g.deck.some(x=>x.h===n))&&tribes.every(t=>g.deck.some(x=>belongs(x,t)))){
  const h=card('hydra')
  c={...c,...h,p:h.p+c.p,h:h.h+c.h-1,s:[...new Set([...h.s,...c.s.filter(s=>s!=='hatch')])]}
 }
 if(c.overclock)add(c,'overclock')
 if(has(c,'evolve')){c.p+=g.meta.ouro;c.h+=g.meta.ouro}
 if(!ours&&g.b.boss&&g.b.elite&&g.enemySig&&!giant(c)&&!has(c,'fixed')&&(g.b.tribe==='전체'||belongs(c,g.b.tribe)))add(c,g.enemySig)
 if(ours&&belongs(c,g.totem?.[0])){add(c,g.totem[1]);c.totemMark=g.totem[1]}
 if(has(c,'amorph')){c.s=c.s.filter(s=>s!=='amorph');add(c,pick(g,randomMarks))}
 if(has(c,'armor'))c.shield=true
 return {...c,hp:c.h,uid:++g.serial}
}
function give(g,id){g.b.hand.push(unit(g,id,true))}
const count=(c,s)=>c?.s.filter(x=>x===s).length||0
export const hasGem=c=>gems.some(s=>has(c,s))
const wires=list('conduit nullWire energyWire factoryWire healWire gemWire')
const wire=c=>wires.some(s=>has(c,s))
export function circuit(a,i){
 const left=a.slice(0,i).filter(wire),right=a.slice(i+1).filter(wire)
 return left.length&&right.length?[...left,...right]:[]
}
const freeEnergy=a=>a.filter(wire).length>1&&a.some(c=>has(c,'energyWire'))
const spend=(b,n)=>{if(!freeEnergy(b.me))b.energy-=n}
export const gemBonus=(b,c,s)=>!!c?.gemified&&b.me.some(x=>has(x,s))
export const energyCost=(b,c)=>Math.max(0,+c.cost.slice(1)-Number(gemBonus(b,c,'blue')))
const inherited=(parent,id,trigger)=>{
 const child=card(id)
 for(const s of marks(parent))if(s!==trigger)add(child,s)
 return child
}
function flood(g){
 for(const t of ['me','foe'])for(let i=0;i<g.b[t].length;i++)if(!g.b[t][i])enter(g,t,i,unit(g,'bomb'))
}
function stabilize(g){
 const b=g.b
 for(const t of ['me','foe']){
  const a=b[t]
  for(let i=0;i<a.length;i++){
   const c=a[i];if(!c)continue
   if(c.gemified){
    const bonus=a.some(x=>has(x,'green'))?2:0
    c.hp+=bonus-(c.greenBonus||0);c.greenBonus=bonus
   }
   if(c.hp<=0||has(c,'dependent')&&!a.some(hasGem))die(g,t,i)
  }
 }
}
// All prompts and snapshots are plain data so an interrupted turn can resume.
const files=[['메모.txt · 20 B · 6일',0,1],['일지.txt · 8 KB · 810일',1,3],['사진.png · 3 MB · 520일',2,2],['여행.mov · 2 GB · 44일',4,1],['백업.img · 1 TB · 1440일',8,5]]
export const triggers={turn:'내 턴 시작',play:'내 카드 배치',death:'카드 사망',hit:'내 직접 공격'}
export const effects={leap:'상대 도약봇 배치',random:'상대 무작위 봇 배치',pulse:'전 카드 피해 1',gift:'빈 용기 획득',battery:'전력 +1',bomb:'상대 폭탄봇 배치'}
function trigger(g,event){
 const b=g.b
 for(const rule of b.custom||[]){
  if(rule.when!==event||b.breakLoop)continue
  if((b.fires=(b.fires||0)+1)>30){
   b.custom.pop();b.breakLoop=true;log(b,'반복 한도 초과 · 마지막 규칙 삭제');return
  }
  const what=rule.what
  if(what==='pulse'){
   const targets=['me','foe'].flatMap(t=>b[t].map((c,i)=>[t,i,c]))
   for(const [t,i,c] of targets)if(c&&b[t][i]===c)hurt(g,t,i,1)
  }else if(what==='gift')give(g,'bot')
  else if(what==='battery')b.energy=Math.min(6,b.energy+1)
  else{
   const i=b.foe.indexOf(null)
   if(i>=0)enter(g,'foe',i,unit(g,what==='random'?pick(g,factoryPool):what==='leap'?'leapBot':'bomb'))
  }
 }
}
export function setRule(g,when,what){
 const b=g.b
 if(!b.ruleChoice||!triggers[when]||!effects[what])return false
 ;(b.custom??=[]).push({when,what});delete b.when;b.ruleChoice=false
 log(b,triggers[when]+' → '+effects[what]);return true
}
export function choices(b,k=pending(b)){
 if(k==='size'||k==='age')return files.map(([name,d,p])=>name+' · '+(k==='size'?'피해 '+d:p+'/'+p))
 if(k==='camera')return ['그대로 진행','현재 판 촬영',...(b.photo?['이전 사진으로 복원']:[])]
 if(k==='sendPower')return ['저비용 · 전력 2, 공격 1, 체력 2','균형 · 전력 4, 공격 2, 체력 2','고출력 · 전력 6, 공격 4, 체력 1']
 if(k==='sendMark')return ['비행','높은 도약','가시','감시']
 return []
}
function chooseBoss(g,k,i){
 const b=g.b
 if(k==='size'){b.scale+=files[i][1];log(b,'가상 파일 · 피해 '+files[i][1])}
 if(k==='age'){
  const p=files[i][2]
  give(g,{...card('bot'),name:'인질 · '+files[i][0].split(' ')[0],p,h:p,captive:true})
 }
 if(k==='camera'){
  if(i===1)b.photo=clone({me:b.me,foe:b.foe,q:b.q})
  if(i===2){Object.assign(b,clone(b.photo));delete b.photo}
 }
 if(k==='sendPower'){b.design=i;schedule(g,'sendMark')}
 if(k==='sendMark'){
  const j=b.design,c={...card('bot'),name:'전송봇',cost:'e'+(2+j*2),p:[1,2,4][j],h:j===2?1:2,s:[['fly','leap','prick','sentry'][i]]}
  b.sent=c;give(g,g.mailBot||c);g.mailBot=clone(c)
  log(b,'로컬 교환함에서 봇이 도착했다.')
 }
}
function schedule(g,kind){(g.b.pending??=[]).push(kind)}
export function pending(b){
 if(b.result)return null
 while(b.pending?.length){
  const k=b.pending[0]
  if(choices(b,k).length)return k
  if(k==='search'?b.deck.length:[...b.me,...b.foe].some(Boolean))return k
  b.pending.shift()
 }
 return b.aiming?'aim':null
}
export function resolve(g,t,i){
 const b=g.b,k=pending(b)
 if(!k)return false
 if(choices(b,k).length){
  if(t!=='choice'||!choices(b,k)[i])return false
  b.pending.shift();chooseBoss(g,k,i)
  if(k==='size'&&b.stage!=='attack')verdict(g)
  return true
 }
 if(k==='aim'){
  if(t!=='foe'||!(i in b.foe))return false
  const a=b.aiming,c=b.me[a.i]
  if(c?.uid===a.uid)strike(g,'me',a.i,i)
  stabilize(g)
  if(!--a.left||!c||b.me[a.i]!==c){
   delete b.aiming
   if(c&&b.me[a.i]===c&&has(c,'brittle'))die(g,'me',a.i)
  }
  return true
 }
 if(k==='search'){if(t!=='deck'||!draw(g,'deck',true,i))return false}
 else{
  if(!['me','foe'].includes(t)||!b[t][i])return false
  add(b[t][i],k)
  if(k==='armor')b[t][i].shield=true
 }
 b.pending.shift();return true
}
export function activate(g,i,s){
 const b=g.b,c=b.me[i]
 if(b.stage!=='play'||pending(b)||b.trade||b.ruleChoice||!active.includes(s)||!has(c,s))return false
 const bones={enlarge:2,rob:1}[s]||0,energy={stim:3,horn:1,dice:1,zap:1}[s]||0
 if(b.bones<bones||b.energy<energy||s==='zap'&&!b.foe[i]||s==='scholar'&&!b.me.some(x=>has(x,'blue')))return false
 b.bones-=bones;spend(b,energy)
 if(s==='enlarge'||s==='stim'){c.p++;c.h++;c.hp++}
 if(s==='rob')give(g,'sk')
 if(s==='horn')b.bones+=3
 if(s==='dice')c.p=1+rand(g,6)
 if(s==='zap')hurt(g,'foe',i,1,has(c,'lethal'))
 if(s==='scholar'){die(g,'me',i);for(let j=0;j<3;j++)draw(g,'deck',true)}
 stabilize(g);return true
}
// A row is a themed encounter. Empty entries deliberately leave a turn quiet.
function encounter(g){
 const id=drawEncounter(g,pick),{tribe,name}=scripts[id]
 Object.assign(g.b,{tribe,encounter:name,script:id})
 if(g.b.elite)g.enemySig=pick(g,list('prick fly leap grow stink move guard burrow').filter(s=>!(id==='dive'&&['prick','burrow'].includes(s)||id==='prong'&&s==='burrow')))
 return plan(g,id)
}
function plan(g,id){
 const pool=scripts[id].alts.filter(x=>g.mod||!modBeasts.includes(x))
 return waves(id,g.b.rating??rating(g,g.b.boss),n=>rand(g,n),pool)
}
function royalWaves(g){
 const b=g.b
 b.foe[0]=unit(g,'seaman');b.foe[3]=unit(g,'seaman')
 b.targets=[]
 if(b.phase===1)return waves('royal',20)
 for(let i=0;i<4;i++)give(g,pick(g,list('sq rabbit mole man beaver bones mice rat stoat')))
 log(b,'로열이 잡동사니 자루를 건넸다. 손에 네 장을 받았다.')
 return waves('rats',20)
}
function volley(g){
 const b=g.b
 for(const [t,i] of b.targets||[]){
  log(b,(t==='me'?'내 ':'상대 ')+(i+1)+'열에 10 피해')
  hurt(g,t,i,10)
 }
 b.targets=['me','foe'].map(t=>[t,rand(g,4)])
}
function mutiny(g,c){
 const b=g.b
 if(c.hp>=70)return
 // Resolve only at Royal's turn end. Full lanes forfeit this wave.
 const n=Math.min(15,Math.floor((80-c.hp)/5))
 let due=n-(c.accounted??c.rebels??0)
 c.accounted=n
 while(due-->0&&b.me.includes(null)){
  c.rebels=(c.rebels||0)+1
  const i=pick(g,b.me.flatMap((x,j)=>x?[]:[j]))
  enter(g,'me',i,unit(g,'sailor',true))
  log(b,'반란 · 해골 선원이 '+(i+1)+'열에 합류했다.')
 }
}
export const area=g=>g.mod?(g.order?.[g.zone]??g.zone):g.zone
// GetFairHand checks the natural draws before choosing only the final card.
// Count the true, free Ijiraq even when the player sees a costly disguise.
export function fairIndex(deck,hand){
 const free=hand.filter(c=>c.disguise||c.cost==='-')
 const sacrifices=free.filter(c=>c.disguise||blood(c)>0).length
 const bones=free.filter(c=>!c.disguise&&has(c,'brittle')).length
 const playable=c=>{
  if(c.disguise||c.cost==='-'||pelts.includes(c.id))return false
  const n=Number(c.cost.slice(1))
  switch(costKind(c.cost)){
   case 'b':return n<=sacrifices
   case 'n':return n<=bones
   case 'e':return n<=2
   case 'gem':return c.cost.split('+').every(s=>hand.some(x=>!x.disguise&&has(x,s)))
   default:return false
  }
 }
 // Deck is already uniformly shuffled. First matching position is uniform
 // among eligible copies, and removing it preserves the remaining draw order.
 return hand.some(playable)?0:Math.max(0,deck.findIndex(playable))
}
export function fight(g,boss=false,elite=false){
 const n=g.act===3?5:4,z=area(g)
 const b=g.b={me:blank(n),foe:blank(n),q:blank(n),hand:[],deck:shuffle(g,g.deck),side:g.act===2?0:10,
  boss,elite,phase:1,turn:1,scale:0,bones:g.bone||0,max:1,energy:1,log:[],stage:'play',starve:0,remaining:[],
  lives:boss?(g.act===1&&z===3?3:2):1}
 g.screen='battle'
 b.royal=!!(boss&&g.mod&&z===3&&g.challenges.includes('royal'))
 b.difficulty=['hard','hard2'].filter(k=>g.challenges?.includes(k)).length
 if(boss&&g.challenges?.includes('bossTotems')){
  b.elite=true;b.tribe=['개','조류','파충류','곤충'][z]
  g.enemySig=pick(g,[list('guard burrow prick grow'),list('move push grow stink'),list('prick grow stink move'),list('prick fly leap grow')][z])
 }
 if(g.challenges?.includes('tip'))b.scale=-1
 if(g.act===1&&boss)while(g.lives>1){give(g,g.meta.smoke>=3?'greatSmoke':'smoke');g.lives--}
 if(g.act===3&&g.vessels)b.vessels=shuffle(g,Array.from({length:10},(_,i)=>({...g.vessel,s:[...g.vessel.s,gems[i%3]]})))
 const start=b.hand.length // Smoke is outside the opening-hand check.
 if(g.act!==2)draw(g,'side',true)
 for(let i=0;i<(g.act===2?3:2);i++)draw(g,'deck',true)
 draw(g,'deck',true,fairIndex(b.deck,b.hand.slice(start)))
 // Deal after the fair-hand draw to preserve the normal opening selection.
 if(g.act===1&&!g.mod&&g.squirrelAid)give(g,'sq')
 if(g.boons?.includes('forest'))b.me=b.me.map(()=>unit(g,'fir'))
 if(g.boons?.includes('goat'))b.me[1]=unit(g,'goat',true)
 if(g.boons?.includes('bone'))b.bones+=8
 if(g.boons?.includes('scale'))b.scale++
 if(g.comeback&&!g.mod&&g.act===1)b.scale++
 let w
 if(g.act===1){
  b.rating=rating(g,boss)
  if(!boss)w=!g.mod&&g.meta.runs===1&&g.zone===0&&g.step<=2?[['pup'],['coyote'],['wolf']]:encounter(g)
  else if(b.royal)w=royalWaves(g)
  else{
   b.script=['miner','angler','trapper','leshy'][z]
   w=plan(g,b.script)
   if(z===1&&g.mod&&g.zone===2){b.foe[0]=unit(g,'bait');b.foe[3]=unit(g,'bait')}
   if(z===3)b.foe[1]=unit(g,'man')
   if(z===2)b.foe=[unit(g,'frog'),null,unit(g,'frog'),unit(g,'trap')]
  }
  if(!boss&&rand(g,3)===0)b.foe[3]=unit(g,'fir')
 }else if(g.act===2){
  w=[['pup','bull','wolf','raven'],['dig','sk','bones','king'],['gun','drone','tank','double'],['green','mage','seer','knight']][z].map(list)
  if(boss&&z===1)w=list('boneDog sarc banshee sarc').map(id=>[id])
  if(!boss){
   const encounters=[
    ['pup dog wolf','fish fish shark','frog trap wolf'],
    ['sk dig zombie','bones sk ghost','dig king mummy'],
    ['gun cell tank','bomb drone flybot','wire gun double'],
    ['green mage mage','orange knight knight','blue seer raven']
   ]
   w=list(encounters[z][g.progress[z]]).map(id=>[id])
  }
 }else if(g.act===3){
  w=[['gun','cell','flybot','heavy'],['drone','bomb','tank','double'],['cell','wire gun','drone','heavy'],['gun','flybot','bomb','double']][z].map(list)
  if(boss&&z===0){w=[['gun'],Array(5).fill('shutter'),[],['heavy']];schedule(g,'camera')}
  if(boss&&z===1){w=[['librarian','librarian'],['gun'],['librarian'],['drone','librarian']];b.foe[2]=unit(g,'librarian')}
  if(boss&&z===2)b.ruleChoice=true
  if(boss&&z===3)w=[[{...card('gun'),name:'방문자 01'}],[{...card('flybot'),name:'방문자 02'}],['bomb','double']]
  if(!boss&&g.progress[z]===1)w.unshift(['bomb','gun'])
  if(!boss&&g.streak>=3)b.q[n-1]=unit(g,{...card('tank'),name:'현상금 사냥꾼',p:2+Math.floor(g.streak/4)})
 }else w=[['sk','ship','banshee','king'],['pup','wolf','bear','raven'],['green','mage','knight','seer']][z].map(list)
 b.remaining=w
 queue(g)
 log(b,'첫 손패를 받았다. 카드를 놓고 종을 울리자.')
}
function queue(g){
 const b=g.b
 while(b.remaining[0]?.length&&b.q.includes(null)){
  const free=b.q.flatMap((c,i)=>c?[]:[i])
  const unblocked=free.filter(j=>!b.foe[j])
  const i=pick(g,unblocked.length?unblocked:free)
  const next=b.remaining[0].shift()
  const c=next?.uid!=null?next:unit(g,next)
  if(b.elite&&!b.boss&&(!b.tribe||belongs(c,b.tribe)))add(c,g.enemySig)
  b.q[i]=c
 }
 if(!b.remaining[0]?.length)b.remaining.shift()
}
export function draw(g,from,initial=false,index=0){
 const b=g.b
 if(!initial&&(b.stage!=='draw'||pending(b)||b.trade||b.ruleChoice))return false
 if(from==='side'&&b.side){b.side--;give(g,g.act===3?(b.vessels?.pop()||g.vessel):g.act===4?['sk','sq',['green','blue','orange'][b.side%3]][g.zone]:g.challenges?.includes('aqua')?'aqua':!g.mod&&g.meta.paint>=3?'bee':'sq')}
 else if(from==='deck'&&b.deck[index]){
  const drawn=b.deck.splice(index,1)[0]
  if(drawn.id==='ijiraq')give(g,{...pick(g,g.deck.filter(x=>x.id!=='ijiraq'))||card('wolf'),disguise:true})
  else give(g,drawn)
  if(g.act===2&&g.zone===3&&b.boss&&!hasGem(b.hand.at(-1)))b.hand.at(-1).s=[pick(g,list('fly prick split dig'))]
 }
 else return false
 if(!initial){
  b.draws=Math.max(0,(b.draws||1)-1)
  if(!b.draws||!(b.side||b.deck.length))b.stage='play'
 }
 return true
}
export function power(b,t,i){
 const a=b[t],c=a[i],opposing=b[other(t)],opp=giant(opposing[0])?opposing[0]:opposing[i]
 if(!c)return 0
 let p=c.p
 if(has(c,'bonePower'))p+=Math.floor(b.bones/2)
 if(has(c,'sacrifices'))p+=b.sacrifices||0
 if(has(c,'swarm'))p+=Math.min(4,a.filter(x=>has(x,'swarm')).length)
 if(has(c,'hand'))p+=t==='me'?b.hand.length:1
 if(has(c,'bell'))p+=a.length-i
 if(has(c,'mirror')&&opp&&!has(opp,'mirror'))p+=power(b,other(t),i)
 if(has(c,'gems'))p+=a.filter(hasGem).length
 if(hasGem(c))p+=a.filter(x=>has(x,'animate')).length
 if(c.gemified&&a.some(x=>has(x,'orange')))p++
 if(has(opp,'annoy'))p++
 if(has(c,'bell'))p+=[a[i-1],a[i+1]].filter(x=>x?.id==='chime').length
 for(const j of [i-1,i+1])if(has(a[j],'lead'))p++
 const links=circuit(a,i)
 p+=links.filter(x=>has(x,'conduit')).length
 if(links.length&&has(c,'powered'))p+=2
 const stinky=giant(c)?b[other(t)].some(x=>has(x,'stink')):has(opp,'stink')
 return Math.max(0,p-Number(stinky&&!has(c,'stone')))
}
function consume(c,s){
 if(has(c,s)){(c.spent??=[]).push(s);c.s=c.s.filter(x=>x!==s)}
}
function returned(g,c){
 const x={...clone(c),greenBonus:0,hp:c.h,uid:++g.serial}
 for(const s of x.spent||[])add(x,s)
 delete x.spent;delete x.dir;delete x.surfaceTurn
 x.shield=has(x,'armor')
 return x
}
function hurt(g,t,i,n,deadly=false){
 if(t==='foe'&&i>=0&&i<g.b.foe.length&&giant(g.b.foe[0]))i=0
 const c=g.b[t][i]
 if(!c||n<=0)return
 if(c.shield){consume(c,'armor');delete c.shield;return}
 if(t==='me'&&has(c,'bees'))give(g,inherited(c,'bee','bees'))
 if(t==='me'&&has(c,'printer'))give(g,g.vessel||'bot')
 c.hp-=n
 if(c.hp<=0||(deadly&&!has(c,'stone')))die(g,t,i)
 else if(has(c,'swap')){[c.hp,c.p]=[c.p,c.hp];if(c.hp<=0)die(g,t,i)}
}
// Retaliation follows the original participants, never a creature replacing
// one of them. A lethal hit can still return one last quill. Armor ends a chain.
function hitPair(g,from,i,to,j,damage){
 let a=g.b[from],d=g.b[to],source=a[i],target=d[j]
 while(source&&target&&d[j]===target){
  const retaliate=!target.shield&&has(target,'prick')
  hurt(g,to,j,damage,has(source,'lethal'))
  if(!retaliate||a[i]!==source)break
  ;[a,d]=[d,a];[i,j]=[j,i];[source,target]=[target,source]
  to=other(to);damage=1
 }
}
function die(g,t,i,sac=false){
 const b=g.b,c=b[t][i],enemy=other(t)
 if(!c)return
 if(sac)b.sacrifices=(b.sacrifices||0)+1
 if(sac&&has(c,'many')){
  c.uses=(c.uses||0)+1
  if(c.id==='child'){
   const awake=c.uses%2===1;c.p+=awake?2:-2
   if(awake)add(c,'fly');else c.s=c.s.filter(s=>s!=='fly')
   c.name=awake?'깨어난 아이':'아이13'
   if(c.uses>=13)Object.assign(c,{name:'굶주린 아이',p:0,h:1,hp:1,s:[]})
  }else if(c.id==='cat'&&c.uses>=9){c.s=c.s.filter(x=>x!=='many');c.name='불사의 고양이';c.p+=3;c.hp+=5;c.h+=5}
  return
 }
 const repeats=1+b[t].reduce((n,x)=>n+(x===c?0:count(x,'necro')),0)
 if(t==='foe')b.bones+=repeats*b.me.reduce((n,x)=>n+count(x,'scav'),0)
 const powered=circuit(b[t],i).length>0,gemBomb=hasGem(c)&&b[t].some(x=>has(x,'gemBomb'))
 b[t][i]=null
 if(b.dummy&&c.paintClue&&g.travel?.done.lens){
  g.travel.done['dummy'+c.clueIndex]=c.paintClue
  log(b,'단안경 · '+(c.clueIndex+1)+'번째 흔적은 '+c.paintClue)
 }
 if(c.overclock&&g.deck.some(x=>x.overclock===c.overclock)){
  g.deck=g.deck.filter(x=>x.overclock!==c.overclock)
  log(b,c.name+' · 과부하로 덱에서 영구히 사라졌다.')
 }
 if(g.act===2&&g.zone===1&&b.boss&&t==='foe'){
  ;(b.graves??=[]).push({due:b.turn+2,i,id:c.id})
  log(b,c.name+' · 두 턴 뒤 부활')
 }
 if(has(c,'archive'))for(let j=0;j<repeats;j++)schedule(g,'size')
 if(c.captive)log(b,'인질 카드가 사라졌다. 가상 기록만 남았다.')
 log(b,c.name+(sac?' 희생':' 소멸'))
 if(t==='me'){
  b.bones+=repeats*(has(c,'bones')?4:1)
  if(c.id==='cage'){
   g.meta.free=true
   g.deck=g.deck.map(x=>x.id==='cage'?card('wolf'):x)
   if(!sac)b[t][i]=unit(g,'wolf',true)
  }
  if(has(c,'evolve')){g.meta.ouro+=repeats;c.p+=repeats;c.h+=repeats}
  if(has(c,'undying'))for(let j=0;j<repeats;j++)b.hand.push(returned(g,c))
  if(has(c,'gift')||powered&&has(c,'poweredGift'))for(let j=0;j<repeats;j++)give(g,pick(g,factoryPool))
 }
 for(const [s,k] of [['latchShield','armor'],['latchBomb','bomb'],['latchBrittle','brittle']])if(has(c,s))for(let j=0;j<repeats;j++)schedule(g,k)
 if(!sac&&has(c,'frozen'))b[t][i]=unit(g,c.id==='draugr'?'sk':'bones',t==='me')
 if(!sac&&has(c,'ruby'))b[t][i]=unit(g,'orange',t==='me')
 if(has(c,'bait'))b[t][i]={...unit(g,'shark'),surfaceTurn:b.turn}
 if(has(c,'frog'))b[t][i]=unit(g,'trap')
 if(has(c,'trap'))for(let j=0;j<repeats;j++){give(g,'pelt');die(g,enemy,i)}
 if(has(c,'pack')){
  give(g,'sq')
  for(const cost of ['b1','b2','n'])give(g,pick(g,beasts.filter(id=>cards[id].cost.startsWith(cost))))
 }
 if(g.act===2&&g.zone===0&&b.boss&&t==='me'&&b.phase===1)(b.photos??=[]).push(clone(c))
 if(has(c,'bomb')||gemBomb)for(let j=0;j<repeats;j++){hurt(g,t,i-1,10);hurt(g,t,i+1,10);hurt(g,enemy,i,10)}
 trigger(g,'death')
 if(t==='me'&&!sac&&!b.me[i]){
  const k=b.hand.findIndex(x=>has(x,'corpseEat'))
  if(k>=0&&!b.replacing?.includes(i)){
   const x=b.hand.splice(k,1)[0]
   ;(b.replacing??=[]).push(i)
   enter(g,t,i,x);onPlay(g,x,i);b.replacing.pop()
  }
 }
}
function enter(g,t,i,c){
 const b=g.b,a=b[t],o=b[other(t)]
 a[i]=c
 for(const x of [...a])if(x!==c&&has(x,'cling')){
  const j=a.indexOf(x),k=i+Math.sign(j-i)
  if(a[k]===null){a[j]=null;a[k]=x}
 }
 const guard=o.findIndex(x=>has(x,'guard'))
 if(!o[i]&&guard>=0&&!giant(a[0])){o[i]=o[guard];o[guard]=null}
 sentries(g,t,i)
}
function sentries(g,t,i){
 const a=g.b[t],o=g.b[other(t)],c=a[i]
 if(!c)return
 const defender=o[i]
 for(let k=count(defender,'sentry');k>0&&a[i]===c&&o[i]===defender;k--)hitPair(g,other(t),i,t,i,1)
 for(let k=count(c,'sentry');k>0&&a[i]===c&&o[i]===defender;k--)hitPair(g,t,i,other(t),i,1)
}
export const blood=c=>!c?0:has(c,'blood')?3:has(c,'fixed')?0:1
export function reason(b,c,sacs=[],lane){
 if(!c)return '손에서 카드를 고르세요.'
 if(b.stage!=='play')return '먼저 카드를 뽑으세요.'
 const n=+c.cost.slice(1),kind=costKind(c.cost)
 if(new Set(sacs).size!==sacs.length||sacs.some(i=>!blood(b.me[i]))||sacs.length&&kind!=='b')return '희생할 수 없습니다.'
 if(kind==='b'&&sacs.reduce((v,i)=>v+blood(b.me[i]),0)<n)return '희생할 아군을 고르세요. 피 '+n+' 필요'
 if(kind==='n'&&b.bones<n)return '뼈가 부족합니다.'
 if(kind==='e'&&b.energy<energyCost(b,c))return '전력이 부족합니다.'
 if(kind==='gem'&&!c.cost.split('+').every(s=>b.me.some(x=>has(x,s))))return '같은 색 목스가 필요합니다.'
 if(lane===undefined)return ''
 if(!(lane in b.me)||b.me[lane]&&(!sacs.includes(lane)||has(b.me[lane],'many')))return '비워질 칸을 고르세요.'
 return ''
}
export function play(g,k,sacs,i){
 const b=g.b,c=b.hand[k]
 if(pending(b)||b.trade||b.ruleChoice||reason(b,c,sacs,i))return false
 b.hand.splice(k,1)
 for(const j of sacs){
  const x=b.me[j]
  if(has(x,'morsel')){c.p+=power(b,'me',j);c.h+=x.hp;c.hp+=x.hp}
  die(g,'me',j,true)
 }
 if(c.disguise)Object.assign(c,card('ijiraq'),{hp:1,disguise:false})
 if(c.cost[0]==='n')b.bones-=+c.cost.slice(1)
 if(c.cost[0]==='e')spend(b,energyCost(b,c))
 enter(g,'me',i,c)
 onPlay(g,c,i)
 trigger(g,'play')
 stabilize(g)
 log(b,c.name+' 배치 · '+(i+1)+'열')
 if(g.act===1){
  const pair=paintTargets[g.meta.paint||0]
  if(pair&&b.me[0]?.id===pair[0]&&b.me[2]?.id===pair[1]&&!g.meta.paintReady){
   g.meta.paintReady=true;log(b,'오두막의 그림이 달라졌다.')
  }
 }
 return true
}
function onPlay(g,c,i){
 const b=g.b
 b.last=c.uid
 c.playOrder=b.playOrder=(b.playOrder||0)+1
 if(b.me[i]!==c)return
 if(has(c,'brood')&&!giant(b.foe[0])&&!b.foe[i])enter(g,'foe',i,unit(g,rand(g,10)?'broken':'egg'))
 if(pelts.includes(c.id))for(const j of [i+1,i-1]){
  if(b.me[j]!==null)continue
  const a=b.hand.some(x=>x.id==='lice')?b.hand:b.deck,k=a.findIndex(x=>x.id==='lice')
  if(k>=0){const base=a.splice(k,1)[0],x=a===b.hand?base:unit(g,base,true);enter(g,'me',j,x);onPlay(g,x,j)}
 }
 if(g.act===2&&b.me.some((x,j)=>x?.id==='obolL'&&b.me[j+1]?.id==='obolR'))g.obol=true
 for(let n=count(c,'rabbit');n>0;n--)give(g,inherited(c,'rabbit','rabbit'))
 for(let n=count(c,'ants');n>0;n--)give(g,inherited(c,'ant','ants'))
 for(let k=count(c,'copy');k>0;k--){
  const copy=returned(g,c)
  if(g.mod&&c.totemMark!=='copy')copy.s=copy.s.filter(s=>s!=='copy')
  b.hand.push(copy)
 }
 if(has(c,'draw'))draw(g,'deck',true)
 if(has(c,'handy')){b.hand=[];for(let j=0;j<4;j++)draw(g,'deck',true)}
 for(let j=count(c,'gemDraw')*b.me.filter(hasGem).length;j>0;j--)draw(g,'deck',true)
 for(let n=count(c,'search');n>0;n--)schedule(g,'search')
 if(has(c,'battery')){b.max=Math.min(6,b.max+1);b.energy=Math.min(b.max,b.energy+1)}
 if(has(c,'gemGuard'))for(const x of b.me)if(hasGem(x))x.shield=true
 if(has(c,'flood'))flood(g)
 for(const [trigger,id] of [['dam','dam'],['chimes','chime']])if(has(c,trigger))
  for(const j of [i-1,i+1])if(b.me[j]===null){
   const x=unit(g,inherited(c,id,trigger),true)
   enter(g,'me',j,x);onPlay(g,x,j);b.last=c.uid
  }
 if((has(c,'treasure')||c.id==='rat')&&g.items.length<capacity(g))g.items.push(pick(g,lootPool(g)))
}
function strike(g,t,i,j){
 const b=g.b,a=b[t],e=other(t),o=b[e],c=a[i],p=power(b,t,i)
 if(!c||!p||j<0||j>=o.length)return
 const flying=has(c,'fly')||t==='me'&&(b.fan===true||Array.isArray(b.fan)&&b.fan.includes(c.uid))
 if(!o[j]&&!giant(o[0])){
  const m=o.findIndex(x=>has(x,'burrow')&&(!flying||has(x,'leap')))
  if(m>=0){o[j]=o[m];o[m]=null;sentries(g,e,j);if(a[i]!==c)return}
 }
 let d=o[j]
 if(e==='foe'&&giant(o[0])){j=0;d=o[0]}
 if(!d||has(d,'dive')&&d.surfaceTurn!==b.turn||flying&&!has(d,'leap')){
  if(t==='me'&&has(c,'loot'))for(let k=0;k<p;k++)draw(g,'deck',true)
  if(b.life)b.life[t==='me'?1:0]=Math.max(0,b.life[t==='me'?1:0]-p)
  else b.scale+=t==='me'?p:-p
  if(t==='me')trigger(g,'hit')
  log(b,c.name+(b.life?' → 생명점 ':' → 저울 ')+(t==='me'?'+':'−')+p)
  if((b.rules||[b.rule]).includes('bones')&&t==='me')b.bones++
  return
 }
 if(has(d,'repel'))return
 if(has(d,'tail')){
  const k=[j+1,j-1].find(x=>o[x]===null)
  if(k!==undefined){consume(d,'tail');o[k]=d;d=o[j]=unit(g,inherited(d,'tail','tail'),e==='me');sentries(g,e,k);if(a[i]!==c||o[j]!==d)return}
 }
 const extra=d.shield?0:p-d.hp
 log(b,c.name+' → '+d.name+' '+p+' 피해')
 hitPair(g,t,i,e,j,p)
 if(has(c,'lust')&&o[j]!==d){c.p++;if(c.id==='hodag'&&t==='me'){const base=g.deck.find(x=>x.id==='hodag');if(base)base.p++}}
 if(d.id==='chime')for(const x of o)if(x?.id==='daus'&&a[i]===c)hurt(g,t,i,power(b,e,o.indexOf(x)),has(x,'lethal'))
 if(extra>0&&e==='foe'&&b.q[j]){
  const q=b.q[j]
  if(q.shield){delete q.shield;consume(q,'armor')}
  else {q.hp-=extra;if(q.hp<=0||has(c,'lethal')&&!has(q,'stone'))b.q[j]=null}
 }
}
function attack(g,t,i){
 const b=g.b,a=b[t],c=a[i]
 if(!c)return
 if(has(c,'tide'))for(let j=0;j<b.me.length;j++)if(['sq','aqua','bee','rabbit'].includes(b.me[j]?.id))die(g,'me',j)
 const triple=has(c,'tri')||has(c,'poweredTri')&&circuit(a,i).length
 let targets=has(c,'split')?[i-1,i+1]:[]
 if(triple)targets.push(i-1,i,i+1)
 if(!targets.length)targets.push(i)
 if(has(c,'twice'))targets.push(i)
 targets.sort((a,b)=>a-b)
 if(has(c,'moon')){
  // Every occupied lane, submerged cards included. A submerged card lets the
  // blow through to the scale, so diving cannot shelter the owner forever.
  targets=b.me.flatMap((x,j)=>x?[j]:[])
  if(!targets.length)targets=[0]
 }
 if(has(c,'sniper')&&t==='me'&&power(b,t,i)>0){
  if(!Number.isInteger(c.aim)){
   b.aiming={i,uid:c.uid,left:targets.length}
   return
  }
  targets.fill(c.aim)
 }
 b.strikes={t,i,uid:c.uid,targets}
 finishStrikes(g)
}
function finishStrikes(g){
 const b=g.b,{t,i,uid,targets}=b.strikes,a=b[t],c=a[i]
 if(!c||c.uid!==uid){delete b.strikes;return}
 while(targets.length&&a[i]===c){
  strike(g,t,i,targets.shift())
  if(pending(b))return
 }
 delete b.strikes
 if(a[i]===c&&has(c,'brittle')&&power(b,t,i)>0)die(g,t,i)
}
function move(g,t){
 const b=g.b,a=b[t]
 for(let i=0;i<a.length;i++){
  const links=circuit(a,i)
  if(!a[i]&&links.some(x=>has(x,'factoryWire')))enter(g,t,i,unit(g,'bot',t==='me'))
  if(!a[i]&&links.some(x=>has(x,'gemWire')))enter(g,t,i,unit(g,{...card('bot'),s:[pick(g,gems)]},t==='me'))
  if(a[i]&&links.some(x=>has(x,'healWire')))a[i].hp=Math.min(a[i].h+(a[i].greenBonus||0),a[i].hp+1)
 }
 for(const c of [...a]){
  if(!c||!a.includes(c))continue
  if(t==='me')b.bones+=count(c,'dig')
  if(!(has(c,'move')||has(c,'push')||has(c,'shed')||has(c,'crew')||has(c,'rampage')))continue
  const i=a.indexOf(c)
  c.dir||=1
  for(let k=0;k<2;k++){
   let j=i+c.dir
   if(has(c,'rampage')&&a[j]){[a[i],a[j]]=[a[j],a[i]];sentries(g,t,i);sentries(g,t,j);break}
   if(has(c,'push'))while(a[j])j+=c.dir
   if(a[j]===null){const end=j;for(;j!==i;j-=c.dir)a[j]=a[j-c.dir];a[i]=null
    for(let k=end;k!==i;k-=c.dir)sentries(g,t,k)
    const id=c.id==='long'?'spine':has(c,'shed')?'sq':has(c,'crew')?'sk':null
    if(id)enter(g,t,i,unit(g,inherited(c,id,has(c,'shed')?'shed':'crew'),t==='me'))
    break}
   c.dir*=-1
  }
 }
}
function grow(g,t){
 const b=g.b
 for(const c of b[t])if(c?.id==='kraken'){Object.assign(c,card(pick(g,['bell','hand','mirror'])));c.hp=c.h}
 for(const c of b[t])if(has(c,'transform')){
  c.alt=!c.alt
  c.p+=(c.alt?1:-1)*({sonia:1,grizz:4,quill:-1}[c.id]||0)
  const s={sonia:'fly',quill:'prick'}[c.id]
  if(s){if(c.alt)add(c,s);else c.s=c.s.filter(x=>x!==s)}
 }
 for(const c of b[t])if(has(c,'grow')){
  const next=cards[{pup:'wolf',egg:'raven',fawn:'elk',larva:'pupa',pupa:'moth',sarc:'mummy',mantis:'god',mole:'man',direPup:'dire',tad:'bull'}[c.id]]
  const dp=next?next.p-cards[c.id].p:1,dh=next?next.h-cards[c.id].h:2
  c.p+=dp;c.h+=dh;c.hp+=dh;c.s=c.s.filter(s=>s!=='grow')
  if(next){if(c.id==='direPup'||c.id==='tad')c.s=c.s.filter(s=>!['dig','dive'].includes(s));if(c.id==='mantis')c.s=c.s.filter(s=>s!=='split');for(const s of next.s)add(c,s);Object.assign(c,{name:next.name,id:next.id,art:next.art})}
  else c.name='장로 '+c.name
 }
}

function gold(g){
 const b=g.b
 for(let i=0;i<b.me.length;i++)if(b.me[i]){die(g,'me',i);b.me[i]=unit(g,'nugget')}
 log(b,'광부가 내 생물을 금덩이로 바꿨다.')
}
export function hookLane(b){
 if(b.hookTarget!==undefined)return b.me.findIndex(x=>x&&x.uid===b.hookTarget)
 const i=b.me.findIndex(x=>x&&x.uid===b.last)
 return i<0?b.me.reduce((best,x,j)=>x&&(best<0||(x.playOrder||0)>(b.me[best].playOrder||0))?j:best,-1):i
}
// Count opportunities the opponent actually receives. Old saves only have turn.
export function bossAction(g){
 const b=g.b
 if(g.act!==1||!b.boss||b.royal||b.phase>=3||b.skip)return ''
 const n=b.opponentTurns??(b.turn-1)
 if(n%2===0)return ''
 if(g.zone===3)return ['gold','hook','trade'][Math.floor(n/2)%3]
 return area(g)===1&&b.phase===1?'hook':''
}
function hook(g,target){
 const b=g.b
 const i=target===undefined?hookLane(b):b.me.findIndex(c=>c&&c.uid===target)
 if(i<0)return
 if(b.foe[i]){
  if(b.q[i])b.remaining.unshift([b.q[i]])
  b.q[i]=b.foe[i]
 }
 log(b,'낚시꾼이 '+b.me[i].name+'을 데려갔다.')
 b.foe[i]=b.me[i];b.me[i]=null
}
function merchantMask(g){
 const b=g.b
 give(g,'pelt')
 for(const id of shuffle(g,list('wolf mantis adder elk dog raven')).slice(0,2)){
  const row=b.foe.includes(null)?b.foe:b.q,i=row.indexOf(null)
  if(i<0)break
  const c=unit(g,id);add(c,pick(g,list('prick leap fly split').filter(s=>!has(c,s))))
  row[i]=c
 }
 b.trade=true;b.oneTrade=true
 log(b,'상인의 가면 · 가죽 한 장으로 카드를 가져가라.')
}
function phase(g){
 const b=g.b,z=area(g),previous=b.foe.slice()
 b.phase++;b.lives--;b.scale=0;b.q.fill(null);b.foe.fill(null);b.remaining=[]
 log(b,'촛불이 꺼졌다. '+b.phase+'단계')
 if(g.act===1){
  if(b.royal){
   b.targets=[]
   if(b.phase===2){b.remaining=royalWaves(g);queue(g)}
   else {b.foe[0]=unit(g,'limoncello');log(b,'리몬첼로가 나타났다. 체력 70 미만부터 로열의 턴 끝에 선원이 넘어온다.')}
   return
  }
  if(g.mod?z<3&&g.challenges.includes('bears'):(z===1&&g.meta.runs===1)||(z===2&&g.meta.runs<3)){
   for(const row of [b.foe,b.q])for(let i=0;i<4;i++)row[i]=unit(g,{...card('bear'),s:['leap']})
   log(b,'너무 빨리 왔군. 회색곰 여덟 마리가 길을 막았다.')
   return
  }
  if(z===0){gold(g);b.remaining=plan(g,'gold');queue(g)}
  if(z===1){
   b.me.forEach((c,i)=>{if(c)b.foe[i]=unit(g,'bait')})
   b.remaining=plan(g,'bait')
   if(g.mod&&g.zone===2)b.remaining=b.remaining.map(row=>row.map(id=>id==='bait'?'shark':id))
   queue(g)
  }
  if(z===2){
   give(g,'pelt')
   const stock=shuffle(g,list('wolf mantis adder bear raven dog elk shark snap prong hive')).slice(0,8).map(id=>{
    const c=unit(g,id);add(c,pick(g,list('prick leap fly split stink grow').filter(s=>!has(c,s))));return c
   })
   b.foe=stock.slice(0,4);b.q=stock.slice(4)
   b.trade=true
  }
  if(z===3&&b.phase===2){
   b.me.forEach((x,i)=>{if(x&&power(b,'me',i)>0)b.foe[i]=unit(g,has(x,'fly')?'fir':'stump')})
   b.q[1]=unit(g,g.meta.dead.at(-1)||'wolf');b.q[2]=unit(g,g.meta.dead.at(-2)||'mantis')
   b.remaining=[['raven'],['bear']]
  }
  if(z===3&&b.phase===3){b.foe[0]=unit(g,'moon');if(g.mod)add(b.foe[0],'stone')}
 }else if(g.act===2){
  if(z===0){
   const [cost,stats=cost,marks=stats]=[...(b.photos||[]),...b.me.filter(Boolean),card('wolf')]
   for(let j=0;j<5;j++)give(g,{...card('stoat'),name:'합성 사진',cost:cost.cost,p:stats.p,h:stats.h,s:[...marks.s]})
  }
  if(z===1)for(let i=0;i<4;i++)if(b.me[i]){
   const c=b.me[i];die(g,'me',i);give(g,{...c,name:'망령',cost:'-',p:0,h:1})
  }
  if(z===2){
   const best=b.me.reduce((v,c,i)=>c&&(!v||power(b,'me',i)>v.p)?{c,p:power(b,'me',i)}:v,null)?.c||card('gun')
   b.foe=previous.map(c=>c||unit(g,best))
   log(b,'P03 스캔 · '+best.name)
  }
  if(z===3)for(const c of b.hand)c.s=[pick(g,list('fly prick split'))]
  b.remaining=[[[ 'wolf','pup'],['bear']],[['king','sk'],['ghost']],[['tank','gun'],['heavy']],[['mage','seer'],['knight']]][z]
  queue(g)
 }else if(b.myco){
  const samples=b.me.filter(Boolean)
  const merged={...card('bot'),name:'균사봇',cost:'e2',p:0,h:0,s:[]}
  for(const c of samples){merged.p+=c.p;merged.h+=c.h;for(const s of marks(c))add(merged,s)}
  if(!samples.length){merged.p=1;merged.h=2}
  b.me.fill(null);b.me[2]=unit(g,merged,true);b.specimen=merged
  b.foe[2]=unit(g,{...card('tank'),name:'융합 실험체',p:2,h:5,s:['prick','leap']})
  b.remaining=[['gun','gun'],['double']];queue(g)
 }else{
  b.remaining=[['tank','drone'],['heavy'],['double']];queue(g)
  if(z===0)b.remaining=[Array(5).fill('shutter'),['heavy']]
  if(z===1){b.foe[1]=unit(g,'houndBot');b.foe[3]=unit(g,'houndBot');schedule(g,'age')}
  if(z===2){b.ruleChoice=true;b.thirdTurn=b.turn+3}
  if(z===3){b.me.fill(null);schedule(g,'sendPower')}
 }
}
function verdict(g){
 const b=g.b
 if(b.takeover){
  if(b.turn>=2&&b.sideTurn==='foe'){b.result='corrupt';b.stage='done';return true}
  return false
 }
 if(b.deleting){
  if(b.turn>=5||b.life?.includes(0)){b.result='deleted';b.stage='done';return true}
  return false
 }
 if(b.scale<=-5)b.result='loss'
 if(b.scale>=5){
  if(b.lives>1)phase(g)
  else b.result='win'
 }
 if(b.result)b.stage='done'
 return !!b.result
}
function next(g){
 const b=g.b
 b.turn++;b.max=Math.min(6,b.max+1);b.energy=b.max
 b.fires=0;b.breakLoop=false
 if(b.turn===b.thirdTurn)b.ruleChoice=true
 if(g.act===3&&b.boss&&!b.myco&&g.zone===0)schedule(g,'camera')
 trigger(g,'turn')
 b.sacrifices=0;grow(g,'me');stabilize(g)
 if((b.rules||[b.rule]).includes('battery'))b.energy=Math.min(6,b.energy+1)
 if(b.rules?.includes('gift'))give(g,'bot')
 if(b.rules?.includes('bomb')){const i=b.foe.indexOf(null);if(i>=0)enter(g,'foe',i,unit(g,'bomb'))}
 if(!b.takeover&&!b.deleting&&!b.dummy&&!b.boss&&!b.declined&&!b.remaining.length&&![...b.q,...b.foe].some(Boolean)&&b.me.some((c,i)=>c&&power(b,'me',i)>0))b.surrender=true
 if(b.deleting&&verdict(g))return
 if(b.deck.length||b.side){b.stage='draw';b.draws=g.boons?.includes('draw')?2:1}
 else {
  const i=b.foe.indexOf(null)
  b.starve++
  if(giant(b.foe[0])){b.foe[0].p++;log(b,'거대 카드의 공격력이 올랐다.')}
  else if(g.act===1){
   const occupied=b.foe.flatMap((c,j)=>c&&c.id!=='star'?[j]:[])
   const lane=i>=0?i:pick(g,occupied.length?occupied:[0,1,2,3])
   const c=unit(g,{...card('star'),p:b.starve,h:b.starve})
   if(b.starve>=5)add(c,'fly')
   if(b.starve>=9)b.scale--
   b.foe[lane]=c
  }
  else if(i>=0)b.foe[i]=unit(g,{...card('star'),p:b.starve,h:b.starve})
  else b.scale-=b.starve
  b.stage='play';log(b,'두 덱이 비었다. 기아 '+b.starve)
  verdict(g)
 }
}
export function surrender(g,accept){
 const b=g.b
 if(!b.surrender||b.result)return
 b.surrender=false;b.declined=true
 if(accept){b.result='win';b.stage='done';b.scale=5}
}
export function bell(g){
 const b=g.b
 if(b.stage!=='play'||b.trade||b.ruleChoice||pending(b))return false
 if(b.surrender)surrender(g,false)
 // The board the player committed to this turn (E6 loss cause): attackers and foes in play.
 b.rung=[b.me.filter((c,i)=>c&&power(b,'me',i)>0).length,b.foe.filter(Boolean).length]
 b.stage='attack';b.sideTurn='me';b.lane=0
 return true
}
// One lane per tick. A saved game can resume between any two attacks.
export function tick(g){
 const b=g.b
 if(b.stage!=='attack'||b.trade||b.ruleChoice||pending(b))return
 const t=b.sideTurn
 if(b.strikes){finishStrikes(g);stabilize(g);return}
 if(b.lane<b.me.length){attack(g,t,b.lane++);stabilize(g);return}
 move(g,t);stabilize(g)
 const old=b.phase
 if(verdict(g))return
 if(t==='me'){
  b.fan=false
  b.opponentTurns??=b.turn-1
  if(old!==b.phase||b.skip){b.skip=false;next(g);return}
  if(b.royal&&b.phase<3)volley(g)
  const action=bossAction(g)
  if(action==='hook'){
   if(g.zone===3)hook(g)
   else b.hookTarget=b.me[hookLane(b)]?.uid??null
  }
  if(action==='gold')gold(g)
  if(action==='trade')merchantMask(g)
  grow(g,'foe')
  if(g.act===1){advanceQueue(g);b.advanced=true;stabilize(g)}
  b.sideTurn='foe';b.lane=0;return
 }
 if(b.hookTarget!=null)hook(g,b.hookTarget)
 delete b.hookTarget
 b.opponentTurns=(b.opponentTurns??(b.turn-1))+1
 if(b.royal&&has(b.foe[0],'mutiny'))mutiny(g,b.foe[0])
 // Older mid-attack saves still have a pending advance.
 if(!b.advanced)advanceQueue(g)
 delete b.advanced
 if(g.act===2&&g.zone===2&&b.boss&&!b.takeover){
  let line=[...b.foe,...b.me.slice().reverse()];line.unshift(line.pop())
  b.foe=line.slice(0,4);b.me=line.slice(4).reverse()
 }
 next(g)
}
function advanceQueue(g){
 const b=g.b
 b.q.forEach((c,i)=>{if(c&&!b.foe[i]){b.q[i]=null;enter(g,'foe',i,c)}})
 if(b.graves)b.graves=b.graves.filter(x=>{
  const i=b.q[x.i]?b.q.indexOf(null):x.i
  if(x.due>b.turn+1||i<0)return true
  b.q[i]=unit(g,x.id);log(b,b.q[i].name+' 부활');return false
 })
 queue(g)
}
export function tradeBattle(g,t,i){
 const b=g.b,k=b.hand.findIndex(c=>pelts.includes(c.id))
 if(!b.trade||!['q','foe'].includes(t)||!b[t][i]||k<0)return
 b.hand.splice(k,1);b.hand.push(b[t][i]);b[t][i]=null
 if(b.oneTrade||!b.hand.some(c=>pelts.includes(c.id))||![...b.q,...b.foe].some(Boolean))b.trade=false
}
export function item(g,k,i){
 const b=g.b,id=g.items[k]
 if(!id||b.stage!=='play'||b.trade||b.ruleChoice||pending(b))return false
 if(['sq','goat','rock','ice'].includes(id))give(g,id)
 if(id==='goo'){g.meta.goo=true;log(b,'병 속의 화가가 오두막으로 돌아갔다.')}
 if(id==='bones')b.bones+=4
 if(id==='tooth')b.scale++
 if(id==='fan')b.fan=b.me.filter(Boolean).map(c=>c.uid)
 if(id==='skip')b.skip=true
 if(id==='bleach')for(const c of b.foe)if(c){delete c.spent;c.s=c.s.filter(s=>['fixed','swarm','hand','bell','mirror','gems','bonePower','sacrifices'].includes(s));delete c.shield}
 if(id==='clock'){
  const line=[...b.foe,...b.me.slice().reverse()]
  if(line.some(x=>giant(x)))return false
  line.unshift(line.pop());b.foe=line.slice(0,b.me.length);b.me=line.slice(b.me.length).reverse()
 }
 if(id==='cut'||id==='skin'||id==='hook'){
  if(!b.foe[i]||giant(b.foe[i])||id==='hook'&&b.me[i])return false
  if(id==='cut'||id==='skin'){
   const victim=b.foe[i].id
   if(victim==='mule')return false
   die(g,'foe',i);if(id==='skin')give(g,victim==='wolf'?'pelt':'hide')
  }
  else {const c=b.foe[i];b.foe[i]=null;enter(g,'me',i,c)}
 }
 if(id==='glass'&&!draw(g,'deck',true,i))return false
 if(id==='charge')b.energy=b.max
 if(id==='wipe')for(const c of b.me)if(c)c.shield=true
 if(id==='remote')flood(g)
 stabilize(g)
 g.items.splice(k,1);verdict(g);return true
}
export function special(g,action){
 const b=g.b
 if(g.act===3&&b.boss&&g.zone===2&&b.ruleChoice&&['battery','bones','gift','bomb'].includes(action)){
  b.rule=action;(b.rules??=[]).push(action);b.ruleChoice=false;return
 }
 if(b.stage!=='play'||b.trade||pending(b))return
 if(action==='eye'&&g.act===1&&g.meta.relic&&!g.usedRelic){g.usedRelic=true;b.scale+=4;g.pendingEye=true;verdict(g)}
}
export function hammer(g,i){if(g.act>=2&&g.b.stage==='play'&&!pending(g.b)){die(g,'me',i);stabilize(g)}}
