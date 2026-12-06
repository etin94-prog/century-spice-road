import {lateFoes,rosterFoes,latePools,lateDeck,latePath,lateOptions,rollShop,retired,newRecords,questions,recordTake,recordWin} from './dng-late.mjs'
import {launch,stepBall,labels,bundles} from './dng-arcade.mjs'
import {card,pack,plain,specials,tarots,chips,charms,identity,catalog,flipCard} from './dng-cards.mjs'
import {random,pick,shuffle,log,startBattle,battleAction,chipOn} from './dng-battle.mjs'
export const levels=['안전하게','더블 다운','트리플 다운','쿼드러플 다운','올인']
const signature={
 sigH:[[2,4,7,8,9,10,11,12,13,21],'lovers sword three blood'],
 sigC:[[2,3,6,7,8,9,10,'-A'],'wand four hammer killer mana'],
 sigS:[[2,3,6,8,9,10],'cup five print bean chess throw cardio'],
 sigD:[[2,3,-4,7,8,9],'coin six dance gold hole calamari ecu']
}
export const decks={
 H:['하트','♥ 회복',''],D:['다이아','♦ 칩','하트로 시작'],C:['클럽','♣ 추가 피해','하트로 시작'],S:['스페이드','♠ 실드','하트로 시작'],
 N:['무문양','문양 보너스 없이 도전','기본 덱 승리'],red:['빨간 덱','♥ ♦ + 조커 27장','하트와 다이아 승리'],black:['검은 덱','♣ ♠ + 조커 27장','클럽과 스페이드 승리'],
 full:['풀 덱','52장과 조커 2장, 규칙, 빈 카드','빨간 덱과 검은 덱 승리'],glitch:['글리치','무문양 2~10과 글리치 4장','무문양 승리'],random:['무작위','매번 다른 13장','글리치 승리'],
 birthday:['생일','초 두 개가 꽂힌 생일 카드 한 장','점술가 승리'],sigGlitch:['시그니처 글리치','글리치만 있는 덱','글리치 승리'],
 rat:['쥐','큐 카드와 작은 숫자','절망 경로 승리'],wizard:['마법사','메모리 카드와 무문양 1 두 장','희망 경로 승리'],fortune:['점술가','세계 정방향·역방향 두 장','쥐와 마법사 승리']
}
for(const k of Object.keys(signature))decks[k]=['시그니처 '+decks[k.at(-1)][0],'전용 특수 카드 조합',decks[k.at(-1)][0]+' 승리']
export const profile=()=>({version:1,rules:3,records:newRecords(),starts:0,wins:{},routes:[],seen:[],defeated:0,sound:true,run:null})
// Version 1 saved full card descriptions in every pile. Upgrade in place
// without dealing again, advancing the RNG or replacing modified values.
export function upgradeProfile(m){
 m.records??=newRecords()
 m.records.removed??={}
 if(m.run?.phase==='fight')m.run.options=m.run.options.map(k=>retired[k]||k)
 if(m.run?.visited)m.run.visited=m.run.visited.map(k=>retired[k]||k)
 if(m.run?.phase==='pachinko'&&!m.run.game.slots)machine(m.run,true)
 if(m.rules>=3)return m
 const old={heartDeck:0,goldCard:0,rail:0,steam:0,vault:0,...(m.rules===2?{}:{ace:0,magic:0,hall:0,vaccine:0,sword:5,rstrength:0,rdeath:13,rlovers:6,strength:11,death:13})}
 function visit(c){
  if(!c||typeof c!=='object')return
  if(c.id&&Object.hasOwn(catalog,c.id)&&typeof c.v==='number'){
   const t=catalog[c.id]
   c.name=t.name;c.desc=t.desc;c.active=t.active;c.handy=t.handy;c.lock=t.lock
   if(t.ace&&!c.flipped)c.ace=t.ace
   if(c.id==='wild'&&c.s==='N')c.s='X'
   if(['emperor','pope','temper','remperor','rpope','rtemper','quad'].includes(c.id)&&c.s==='N')c.s=t.s
   if(c.id==='stone'&&c.s==='S'||c.id==='vaccine'&&c.s==='N')c.s=t.s
   if(!c.modified&&c.permanentValue==null&&c.v===old[c.id])c.v=t.v
   if(c.base!=null&&c.base===old[c.id])c.base=t.v
  }
  for(const v of Object.values(c))visit(v)
 }
 const g=m.run
 if(g){
  visit(g)
  g.bankAP??=0
  if(g.b){
   g.b.queue??=[]
   const q=g.b.sides[1]
   g.b.enemyDeck??=[...q.draw,...q.table,...q.bin,...q.ashes,...q.hand].map(c=>({...c}))
  }
  observe(m)
 }
 m.rules=3
 return m
}
export function unlocked(m,k){
 const w=m.wins
 if(signature[k])return !!w[k.at(-1)]
 return !!({H:true,D:m.starts,C:m.starts,S:m.starts,N:w.H||w.D||w.C||w.S,red:w.H&&w.D,black:w.C&&w.S,full:w.red&&w.black,glitch:w.N,random:w.glitch,birthday:w.fortune,sigGlitch:w.glitch,rat:m.routes.some(x=>['despair','anxiety'].includes(x)),wizard:m.routes.some(x=>['hope','apathy'].includes(x)),fortune:w.rat&&w.wizard})[k]
}
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i))
// Only the normal encounter foil rate is published. Keep estimates separate
// from documented rates so balancing them never changes other rolls.
export const rates={foil:0.0121,coinHeads:0.5,estimated:{ordinary:0.39,tarot:0.25,wakeStart:0.1,wakeStep:0.1}}
export const wakeChance=g=>Math.min(1,rates.estimated.wakeStart+rates.estimated.wakeStep*(g.count||0))
export const rollsFoil=g=>random(g)<rates.foil
function loot(g,special=false){
 const s=pick(g,'HDCS')
 if(!special&&random(g)<rates.estimated.ordinary)return plain(pick(g,['A',...(g.depth===1?[]:['-A',-11,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1]),0,1,2,3,4,5,6,7,8,9,10,11,12,13,21]),s)
 const c=card(pick(g,specials));if(['pi','half'].includes(c.id))c.s=s;if(c.id==='gift')c.gift=pick(g,specials.filter(k=>k!=='gift'))
 return c
}
const ratDeck=()=>[...many(4,()=>card('cue')),plain(9),plain(9),...[2,3,4,5,7].map(n=>plain(n,'C'))]
function starter(g,k){
 if(signature[k]){const [nums,ids]=signature[k];return [...nums.map(n=>plain(n,k.at(-1))),...ids.split(' ').map(card)]}
 switch(k){
 case 'red':return [...pack('H'),...pack('D'),card('joker')]
 case 'black':return [...pack('C'),...pack('S'),card('joker')]
 case 'full':return [...'HDCS'].flatMap(pack).concat(['joker','joker','rules','blank'].map(card))
 case 'glitch':return [...pack('N').slice(1,10),...many(4,()=>card('glitch'))]
 case 'random':return [plain('A',pick(g,'HDCS')),...shuffle(g,[2,3,4,5,6,7,8,9,10]).map((n,i)=>plain(i<2?-n:n,pick(g,'HDCS'))),...many(3,()=>loot(g,true))]
 case 'rat':return [...'HDCS'].flatMap(s=>[plain(1,s),plain(2,s)]).concat(card('cue'),card('cue'))
 case 'wizard':return [card('memory'),plain(1),plain(1)]
 case 'fortune':return [card('world'),card('rworld')]
 case 'birthday':return [{...card('birthday'),candles:2,v:2,permanentValue:2}]
 case 'sigGlitch':return many(13,()=>card('glitch'))
 default:return pack(k)
 }
}
// Name, portrait, HP, chips, stand, base suits, notable cards. The non-signature
// cards and the two newer side paths are approximations pending deck transcripts.
export const foes={
 teacher:['교사',9,40,50,17,'D','library picklock'],dj:['DJ',2,40,50,17,'D','music dance'],psych:['심리학자',9,45,50,17,'S','ink blank reverse'],regular:['도박꾼',6,50,50,17,'CD','scratchoff scratchoff'],dCollector:['던전 수집가',4,52,50,15,'D','joker sleeve'],
 bar:['바텐더',3,5,50,17,'N'],bard:['음유시인',2,21,49,17,'HD','gerald'],drunk:['주정뱅이',0,21,50,13,'H','rules'],gambler:['도박꾼',6,21,50,17,'CD','scratchoff'],squire:['종자',27,21,50,17,'S'],janitor:['청소부',0,30,50,17,'H','key'],poker:['포커 선수',7,30,70,17,'HDCS'],manager:['지배인',11,30,100,17,'DS','business'],
 luck:['승부사',2,40,50,18,'C','discard'],shark:['카드 고수',29,40,70,17,'CS','all'],thief:['도둑',7,40,50,15,'D','business'],wizard:['마법사',9,35,50,20,'S'],photo:['파파라치',1,45,0,17,'D','business'],bouncer:['경비원',3,52,100,17,'S'],
 president:['대통령',14,39,50,17,'S','transit'],actor:['배우',2,50,50,17,'H','drag'],actress:['여배우',1,35,50,15,'H','wonder'],racer:['레이서',7,33,50,21,'C','blank'],rapper:['래퍼',4,37,7,16,'C','killer dance dance'],celeb:['유명 인사',30,43,100,17,'HS','jump chess'],
 reception:['안내 직원',1,40,50,17,'D','hall'],dev:['개발자',9,30,50,19,'S','business'],hr:['인사팀',3,33,50,16,'C','stone'],legal:['법무팀',10,39,50,17,'S','tower'],marketing:['마케팅팀',2,47,50,17,'H','business'],ceo:['최고경영자',11,70,100,17,'DS','hill insurance calamari finger time rough'],
 angel:['카드 수호천사',20,77,77,15,'HS','sweep'],hope:['희망의 신',21,77,77,15,'H','judgment judgment rhermit rhermit'],
 rat:['거대 쥐',5,25,50,17,'C'],necro:['덱술사',6,52,50,17,'S','rdeath'],knight:['카르도니아 기사',10,30,70,17,'S','hammer'],slime:['슬라임',18,45,50,17,'H','wild'],witch:['마녀',28,45,50,13,'C','green radiation'],collector:['수집가',4,30,50,17,'D','joker'],alucard:['알루카드',8,52,100,17,'H','bat bat valentine'],
 dog:['개',16,99,50,2,'C'],floor:['플로어 매니저',10,45,50,17,'D'],hangover:['숙취에 시달리는 손님',0,54,50,17,'H','rules jump'],pro:['프로 포커 선수',6,50,70,17,'CS','yellow business gift'],rain:['레인 맨',9,65,50,19,'S'],fan:['열성 팬',15,50,70,17,'N'],pit:['피트 보스',3,121,100,17,'CS','emperor'],
 zombie:['좀비',17,50,50,17,'H','judgment'],cult:['광신도',31,52,50,16,'C','rdevil'],executioner:['집행자',10,50,50,17,'C','killer wonder gerald'],scientist:['미친 과학자',25,50,50,17,'S','devil'],runner:['스피드러너',2,35,50,17,'C','lucky'],dracon:['드라콘',19,60,100,17,'C','trump judgment'],
 greed:['대죄 · 탐욕',11,66,66,17,'D','bat'],despair:['절망의 신',22,66,166,17,'C','sweep rules business gerald judgment yellow'],
 ...Object.fromEntries(Object.entries({...lateFoes,...rosterFoes}).map(([k,v])=>[k,v.slice(0,5)])),
 apathy:['무관심의 신',24,77,177,17,'S','rhermit remperor discard'],anxiety:['불안의 신',23,66,166,17,'C','jump rules devil scratch'],
 billionaire:['억만장자',11,52,210,17,'X','sweep yellow business judgment'],landlord:['건물주',26,121,2100,17,'X','emperor sweep yellow business judgment key key key whale big2 lightning']
}
// 2.0 gives every older floor four easy and four hard foes. Labels follow the
// floor pages, 2.0 (Paparazza to hard) and 2.0.6 (Chef hard, Accountant easy).
// Foes listed only on the wiki's Encounters page fill the remaining slots in
// that table's order. Gamblers and Collectors that the floor pages mark as
// events stay as event-slot battles. See GAMBLERS-LATE.md.
const rosterPools={
 tavern:[['drunk','gambler','bard','sofaSleeper'],['janitor','poker','squire','dwarf'],[]],
 lounge:[['wizard','teacher','investigator','cardographer'],['shark','thief','photo','minotaur'],['regular']],
 basement:[['necro','witch','goblin','skeleton'],['slime','regular','knight','gremlin'],['collector']],
 vip:[['regular','rapper','actress','fighter'],['dj','racer','actor','rocker'],[]],
 casino:[['regular','hangover','pro','accountant'],['fan','floor','rain','chef'],[]],
 office:[['regular','dev','legal','investors'],['hr','marketing','psych','cleaner'],[]],
 dungeon:[['zombie','regular','executioner','treasure'],['cult','scientist','debtor','mimic'],['dCollector']]
}
const roster=region=>rosterPools[region].flat().join(' ')
// Region, introduction, encounter pool, boss, exits, event pool.
export const floors={
 tavern:['잭의 주점','bar',roster('tavern'),'manager',['lounge','basement'],'forge inn drink'],
 lounge:['라운지','luck',roster('lounge'),'bouncer',['vip'],'flip memory sofa'],
 basement:['지하실','rat',roster('basement'),'alucard',['casino'],'exchange crypto boxes'],
 vip:['VIP 구역','president',roster('vip'),'celeb',['office','lab'],'trade fish corner'],
 casino:['카지노','dog',roster('casino'),'pit',['dungeon','watch'],'monte crown roulette'],
 office:['본사','reception',roster('office'),'ceo',['hope'],'printshop layoffs taxes'],
 dungeon:['던전','runner',roster('dungeon'),'dracon',['despair'],'duplicate cart surrender'],
 lab:['실험실','lab',[...latePools.lab.easy,...latePools.lab.hard].join(' '),'director',['apathy'],latePools.lab.events.join(' ')],
 watch:['감시실','camera',[...latePools.watch.easy,...latePools.watch.hard].join(' '),'chief',['anxiety'],latePools.watch.events.join(' ')],
 hope:['희망','angel','','hope',[],''],despair:['절망','greed','','despair',[],''],
 apathy:['무관심','sloth','','apathy',[],''],anxiety:['불안','pulse','','anxiety',[],''],
 landlord:['건물주의 사무실','billionaire','','landlord',[],'']
}
export const encounterPools={...latePools}
for(const [region,[easy,hard,extra]] of Object.entries(rosterPools))
 encounterPools[region]={easy,hard,events:[...floors[region][5].split(' '),...extra]}
const extraEvents={
 "duplicate": [
  "던전 위조자",
  "한 장을 복제할 때마다 소형 아르카나 5도 한 장 받습니다. 최대 네 번."
 ],
 "cart": [
  "폭주하는 수레",
  "아래 두 장을 제거하거나 떠나며 체력 10을 회복합니다."
 ],
 "surrender": [
  "수집가의 제안",
  "지정된 한 장을 넘기면 이후 던전 수집가의 덱에 들어갑니다."
 ],
 "exchange": [
  "지하실 교환소",
  "제안받은 카드와 내 카드를 한 장씩 교환합니다. 최대 세 번."
 ],
 "boxes": [
  "전리품 상자",
  "99칩으로 작은 회복 물약 두 개와 무작위 카드 한 장을 얻습니다."
 ],
 "crypto": [
  "칩코인",
  "150칩에 구입하세요. 기다리면 시세가 바뀝니다. 0이 되면 전부 잃습니다."
 ],
 "fish": [
  "고 피시",
  "맞히면 선택한 카드를, 틀리면 다른 무작위 카드를 받습니다."
 ],
 "corner": [
  "궁지에 몰리다",
  "벗어날 때까지 대가를 고릅니다."
 ],
 "monte": [
  "세 장 몬테",
  "85칩을 내고 섞이는 카드를 따라가 한 장을 가져갑니다. 시작 전에 떠나면 체력 8을 회복합니다."
 ],
 "crown": [
  "왕관과 닻",
  "21칩을 걸고 주사위 세 개를 굴립니다. 고른 문양이 나온 횟수만큼 보상을 받습니다."
 ],
 "roulette": [
  "룰렛",
  "일반 숫자 카드를 모두 같은 무작위 숫자와 문양으로 바꿉니다. 매번 비용이 두 배가 됩니다."
 ],
 "labFlip": [
  "실험실 위조자",
  "100칩으로 기본 점수 부호를 뒤집습니다. 효과는 유지됩니다."
 ],
 "sticker": [
  "감시실 위조자",
  "50칩으로 뒷면에 스티커를 붙입니다. 뽑을 더미 맨 위에 오면 표시가 보입니다."
 ],
 interrogation:['심문','정답은 체력 5 회복, 오답은 체력 5 감소입니다. 두 보기의 횟수가 같으면 둘 다 정답입니다.'],
 teleport:['순간이동 실험','장치 하나를 고르면 실험자가 다른 장치 하나를 공개합니다. 처음 선택을 유지하거나 바꿀 수 있습니다.'],
 labRats:['실험실 쥐','카드로 쥐의 능력을 정하세요. 치즈에 먼저 도착하면 숙성 몬터레이 잭을 얻습니다. 선택한 카드는 덱에 남습니다.'],
 pachinko:['파친코','공 묶음을 한 번 고르세요. 발사 후에는 기계를 흔들어 궤도를 바꿀 수 있습니다.']
}
export const events={
 ...extraEvents,
 printshop:['카드 인쇄기','인쇄 오류와 무작위 카드 3장 또는 투척 카드 한 장을 얻습니다.'],
 layoffs:['구조 조정','두 묶음 중 남길 세 장을 고르세요. 다른 묶음은 영구 제거됩니다.'],
 taxes:['밀린 세금','비용을 고르고 대상 카드를 선택하세요.'],
 forge:['위조자','숫자 카드 값을 1씩 조정 · 45칩'],inn:['하룻밤 묵기','체력을 회복합니다.'],drink:['한잔하기','체력을 내고 덱에서 한 장을 뺍니다.'],
 flip:['동전 던지기','반반 확률로 한 장을 두 장 더 얻거나 잃습니다.'],memory:['기억력 시험','네 번 안에 같은 그림을 찾아 가져가세요.'],sofa:['소파에서 자는 손님','들키면 체력 5를 잃습니다.'],trade:['교환 제안','카드를 최대 세 장 넘기고 회복합니다.'],passage:['비밀 통로','VIP 구역과 카지노 사이를 이동합니다.'],copy:['카드 인쇄기','한 장을 골라 복제합니다.'],
 eight:['카드 가게','8장 중 원하는 만큼 구입'],four:['특수 카드 가게','4장 · 장당 95칩'],found:['분실물 보관소','8장 · 장당 55칩'],slots:['슬롯머신','세 장 묶음 구매 또는 다시 돌리기'],remove:['카드 제거','최대 세 장을 영구 제거']
}
export function begin(m,k,level,seed){
 if(!unlocked(m,k)||!Number.isInteger(level)||level<0||level>Math.min(4,m.wins[k]||0))return
 const g=m.run={key:k,level,seed:seed>>>0,serial:0,cat:0,log:[],hp:100,max:100,money:250,charms:[],won:0,region:'tavern',depth:1,phase:'chip'}
 g.deck=starter(g,k)
 g.chip='blue';g.bankAP=0;g.tarotPool=shuffle(g,tarots.filter(k=>!k.startsWith('r'))).slice(0,3)
 charm(g);m.starts++;observe(m)
}
function observe(m){
 const g=m.run
 for(const c of g.deck)if(c.id!=='plain'&&!m.seen.includes(c.id))m.seen.push(c.id)
 m.seenChips??=[];m.seenCharms??=[];m.foils??=[]
 for(const k of [g.chip,...(g.b?.rolled||[])])if(k&&!m.seenChips.includes(k))m.seenChips.push(k)
 for(const k of g.charms)if(!m.seenCharms.includes(k))m.seenCharms.push(k)
 for(const c of g.deck)if(c.foil&&!m.foils.includes(identity(c)))m.foils.push(identity(c))
}
function pay(g,n){
 if(g.money<n)return false
 g.money-=n
 if(n&&g.charms.includes('six')){g.money+=6;if(g.charms.includes('well'))g.well=(g.well||0)+3}
 if(n&&g.chip==='bottle')g.bankAP=(g.bankAP||0)+(g.level?1:2)
 if(n&&g.charms.includes('neko')&&['eight','four','found','slots','remove'].includes(g.phase))recover(g,1)
 return true
}
function acquire(g,...cs){
 for(const c of cs){
  if(c.id==='rail')pay(g,Math.min(g.money,250))
  g.deck.push(c)
 }
}
const recover=(g,n)=>{const before=g.hp;if(!g.lostIdentity)g.hp=Math.min(g.max,g.hp+n);return g.hp-before}
function rollChips(g){
 const eligible=Object.keys(chips).filter(k=>k!==g.chip),prev=g.options||[]
 const next=[]
 while(next.length<3){
  if(!g.chipBag?.length)g.chipBag=shuffle(g,eligible)
  const i=g.chipBag.findIndex(k=>!prev.includes(k)&&!next.includes(k))
  if(i<0){g.chipBag=shuffle(g,eligible);continue}
  next.push(g.chipBag.splice(i,1)[0])
 }
 g.options=next
}
function available(g){
 if(g.charms.includes('chain'))return ['chain']
 const owned=g.charms.map(k=>({closed:'umbrella',brokenAnkh:'ankh',deadBird:'albatross'})[k]||k)
 return Object.keys(charms).filter(k=>!owned.includes(k))
}
function charm(g){
 if(g.charms.includes('mirror'))return advance(g)
 g.phase='charm';g.options=shuffle(g,available(g)).slice(0,3)
}
function grant(g,k){
 g.charms.push(k);log(g,'부적 획득 · '+charms[k][0])
 if(k==='lamp')g.wishes=3
 if(k==='mirror')acquire(g,...many(7,()=>card('trump')))
 if(['spot','elephant'].includes(k))(g.picks??=[]).push(k)
 if(k==='cereal')for(let i=0;i<2&&!g.charms.includes('mirror');i++)grant(g,pick(g,available(g)))
}
function afterCharm(g){
 if(g.picks?.length){g.phase='mark';return}
 if(!g.path)enter(g,'tavern')
 else advance(g)
}
function tarotOffer(g){
 const n=g.depth===1?3:g.depth===3?2:1
 g.tarotPool??=shuffle(g,tarots.filter(k=>!k.startsWith('r'))).slice(0,n)
 g.phase='tarot';g.revealed=[]
 g.offers=g.tarotPool.map(k=>card(random(g)<.5?k:'r'+k))
}
export function enemy(g,id){
 const [name,face,hp,money,stop,ss,extra='']=foes[id]
 let deck=lateFoes[id]||rosterFoes[id]?lateDeck(id,g.level):pack('N').map((c,i)=>plain(['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][i],ss[i%ss.length]))
 if(id==='rat')deck=[...ratDeck(),card('sword')]
 if(id==='wizard')deck=starter(g,'wizard')
 if(id==='dog')deck=[...many(9,()=>plain(2,'N')),...[...'HDCS'].map(s=>plain(21,s))]
 if(id==='bouncer')deck=[plain(21,'S'),plain(10),plain('K',g.level>=3?'C':'H')]
 if(id==='hope')deck=[...('HDCSNHDCSN')].map(s=>plain(7,s))
 if(id==='despair')deck=[plain('A'),plain('A','S'),plain(11,'C'),...deck.slice(1,10)]
 if(id==='floor'){
  deck[0]=plain('A','S')
  deck.push(card('vaccine'),card('five'),card('throw'))
 }
 if(id==='rain')deck[11]=plain('Q','C')
 if(id==='shark')deck[1]=plain(2,'D')
 if(id==='slime')deck.push(...(g.level>=3?[card('victim'),card('thistle')]:[plain(8,'S'),plain(8,'S')]))
 if(id==='regular'&&latePools[g.region])deck=[...pack('S').slice(0,10),card('wild'),card('lucky'),card('trump')]
 else if(id==='regular'&&g.depth>=4)deck.push(card('trump'),card('judgment'))
 if(id==='dj')deck.push(...shuffle(g,g.deck).slice(0,3).map(c=>({...c})))
 if(['collector','dCollector'].includes(id))deck.push(...(g.traded||[]).map(c=>({...c})))
 if(id==='hr')deck=[...many(8,()=>plain(3,'C')),...many(4,()=>plain(7,'S'))]
 if(id==='dev')deck.push(...[5,5,9,9].map(n=>plain(n)))
 if(id==='legal')deck.push(...[6,7,8].map(n=>plain(n)))
 if(id==='knight')deck.push(card('throw'),card('fightClub'))
 if(id==='cult')deck.push(plain(6,'D'))
 if(id==='marketing'||id==='cult')deck.push(card('thistle'))
 if(id==='runner')deck.push(card('mana'))
 if(id==='ceo')deck=deck.filter(c=>!['J','Q','K'].includes(c.face))
 if(id==='fan')deck=g.deck.map(c=>({...c}))
 if(extra)deck.push(...extra.split(' ').map(card))
 const foil=k=>({...card(k),foil:true})
 if(id==='bard')deck[9]=plain('J','D')
 if(id==='gambler')deck[10]=plain('J','D')
 if(id==='janitor')deck.push(card('finger'))
 if(id==='alucard'&&g.level<3)deck[0]=plain(1,'H')
 if(id==='thief')deck.push(card('library'))
 if(id==='necro')deck.push(card('finger'))
 if(id==='psych')deck.push(...[...'HDCS'].flatMap(s=>[plain(0,s),plain(0,s)]))
 if(id==='despair')deck.find(c=>c.id==='rules').foil=true
 if(id==='landlord'&&g.stolen){
  // The stolen arcana determines three supporting cards. These groupings
  // approximate the unpublished mapping.
  const key=g.stolen.startsWith('r')?g.stolen.slice(1):g.stolen
  const support=({death:'judgment killer hammer',judgment:'death killer sweep',tower:'key chess picklock',sun:'hall lightning priest',moon:'ink jail party',emperor:'bean strength rules',pope:'bean strength rules',mage:'magic ace print',star:'three valentine blood',temper:'goldCard licence vault',wheel:'scratchoff loyal gift',strength:'bean member rules',world:'fool priest justice'})[key]||'finger hall magic'
  deck.push(card(g.stolen),...support.split(' ').map(card))
 }
 if(g.level>=3){
  if(id==='wizard')deck[0].foil=true
  if(id==='dracon')deck.push(card('scratch'))
  if(id==='greed')deck.push(card('cue'))
  if(id==='pit')deck.push(card('thistle'))
  if(id==='celeb')deck.push(plain(10,'D'))
  if(id==='despair'){deck.find(c=>c.id==='sweep').foil=true;deck.push(card('sweep'))}
  if(id==='hope'){
   let lucky=false
   deck=deck.map(c=>c.s==='D'&&c.v===7?card('licence'):c.s==='N'&&c.v===7&&!lucky?(lucky=true,card('lucky')):c)
  }
  if(id==='dev')deck.push(card('picklock'))
  if(id==='scientist')deck.push(card('finger'))
  if(id==='thief'){deck=deck.filter(c=>c.id!=='library');deck.push(card('rsun'),card('finger'))}
  if(id==='witch')deck.push(card('reverse'))
  if(id==='shark')deck[1]=card('number52')
  if(id==='president')deck.push(plain(6,'D'),plain(10,'H'),card('blood'))
  if(id==='executioner')deck.push(foil('pot'))
  if(id==='necro')deck.push(foil('loyal'))
  if(id==='dCollector')deck.push(foil('knife'),card('finger'))
  if(id==='floor'){deck[deck.findIndex(c=>c.id==='throw')]=card('chess');deck[0]=card('throw');deck.find(c=>c.id==='vaccine').foil=true}
  if(id==='rain')deck[11]=card('stone')
  if(id==='ceo'){deck.find(c=>c.id==='time').foil=true;deck.push(card('temper'),card('goldCard'),card('licence'),card('finger'))}
  if(id==='landlord')deck.push(card('finger'),card('finger'),foil('breaker'),card('rpriest'),card('goldCard'))
  if(id==='zombie')deck.push(card('hammer'))
 }
 const boss=id===floors[g.region][3]
 const perks=g.level>=1&&boss?[pick(g,['medal','ankh','shoe','bamboo'])]:[]
 return {id,name,face,hp:id==='fan'?g.hp:hp,money:id==='regular'&&g.region==='lounge'?85:money,stop,deck,fixed:g.depth>=5&&boss||g.depth===6,charms:perks}
}
function enter(g,region){
 g.region=region;g.step=-1
 const [,intro,pool,boss]=floors[region]
 if(encounterPools[region]){
  g.visited=[]
  g.path=latePath(intro,boss,region==='tavern'?6:rollShop(g,!!latePools[region]))
  if(region==='tavern')g.path[4]='chip'
  if(region==='vip'||region==='casino')g.path.splice(5,0,'passage')
 }else g.path=[intro,'shop',...(g.depth===6?[]:['charm']),boss]
 if(g.depth>1&&g.charms.includes('spot'))(g.picks??=[]).push('spot')
 g.pool=shuffle(g,pool.split(' '));afterCharm(g)
}
function advance(g){
 const node=g.path[++g.step]
 if(node==='early'||node==='late'){g.phase='fight';g.options=lateOptions(g,node,encounterPools[g.region]);return}
 if(node==='chip'){g.phase='chip';rollChips(g);return}
 if(node==='passage'){event(g,'passage');return}
 // Older saves keep their original route and outstanding choices.
 if(node==='easy'||node==='hard'){
  const hard=new Set(['janitor','poker','photo','wizard','necro','witch','dj','actress','pro','fan','psych','hr','zombie','dCollector','scientist','chief','director'])
  const pool=g.pool.filter(k=>hard.has(k)===(node==='hard'))
  g.phase='fight';g.options=[...pool,...g.pool.filter(k=>!pool.includes(k))].slice(0,2)
  g.pool=g.pool.filter(k=>!g.options.includes(k));return
 }
 if(node==='charm')return charm(g)
 if(node==='fight'){g.phase='fight';g.options=g.pool.splice(0,2)}
 else if(node==='event'){g.phase='event';g.options=shuffle(g,floors[g.region][5].split(' ')).slice(0,2)}
 else if(node==='shop'){g.phase='shop';g.options=g.depth===1&&!g.path.includes('early')?['eight','four']:shuffle(g,['eight','four','found','slots','remove']).slice(0,2)}
 else if(node)startBattle(g,enemy(g,node))
 else if([1,3].includes(g.depth)||g.depth===5&&g.level===4)tarotOffer(g)
 else route(g)
}
function route(g){
 g.options=floors[g.region][4]
 if(!g.options.length&&g.level===4&&g.depth===5){g.last=g.region;g.options=['landlord']}
 g.phase=g.options.length?'route':'won'
}
function endBattle(m){
 const g=m.run,[p,q]=g.b.sides
 if(chipOn(g,'squirrel')||chipOn(g,'bottle'))g.bankAP=p.ap
 else g.bankAP=0
 g.hp=Math.max(0,p.hp);g.money=p.money;g.charms=[...p.charms]
 if(p.hp<=0){g.phase='lost';return}
 if(q.hp>0)return
 if(g.depth===5&&q.id===floors[g.region][3]&&!m.routes.includes(g.region))m.routes.push(g.region)
 g.won++;m.defeated++;g.payout=q.money+100*p.table.filter(c=>c.id==='calamari').length;g.money+=g.payout;if(g.payout&&g.charms.includes('well'))g.well=(g.well||0)+3;g.lastFoe=q.name
 if(g.charms.includes('dice'))g.max+=q.id==='gambler'?3:1
 for(const c of g.deck)if(c.shredded)recordTake(m.records,c,'removed')
 g.deck=g.deck.filter(c=>!c.shredded)
 log(g,q.name+' 격파 · 칩 +'+g.payout)
 const foil=['bouncer','alucard','ceo','dracon','director','chief'].includes(q.id)
 const owned=new Set(g.deck.map(identity)),allowed=c=>!g.charms.includes('raven')||!owned.has(identity(c))
 const enemyCards=(g.b.enemyDeck||[]).filter(allowed)
 const tarot=g.charms.includes('deadBird')?[...tarots,'wand','cup','coin','sword']:g.charms.includes('albatross')?tarots:[]
 function reward(){
  if(g.charms.includes('sticks'))return enemyCards.length?{...pick(g,enemyCards),foil:false}:null
  for(let n=0;n<128;n++){
   const c=tarot.length&&random(g)<rates.estimated.tarot?card(pick(g,tarot)):loot(g,foil)
   if(allowed(c))return {...c,foil:foil||rollsFoil(g)}
  }
  return null
 }
 g.offers=many(4,reward).filter(Boolean)
 if(g.key==='sigGlitch'&&g.offers.length===4&&!g.charms.includes('sticks')&&allowed(card('glitch')))g.offers[3]=card('glitch')
 g.history=g.b.history||[]
 g.phase='reward';g.open=false;delete g.b
}
export const revealPrice=g=>g.charms.includes('bird')?9:21
export const removalPrice=g=>[75,150,300][g.count]
export function event(g,id,records){
 g.phase=id;g.count=0;g.note='';g.selected=0;initExtra(g,id)
 if(id==='interrogation')g.game={questions:questions(g,records),index:0,correct:0}
 if(id==='sofa')g.sofaCard=loot(g)
 if(id==='layoffs')g.groups=shuffle(g,g.deck.map((_,i)=>i)).slice(0,6)
 const size={eight:8,four:4,found:8,slots:3}[id]
 if(size){g.price={eight:g.depth===1?45:65,four:95,found:55,slots:99}[id];g.offers=many(size,()=>loot(g,id==='four'))}
 if(id==='memory'){
  const a=many(4,()=>loot(g));g.offers=shuffle(g,[0,1,2,3,0,1,2,3]).map(i=>({...a[i],pair:i}))
  g.shown=[];g.matched=[]
 }
}
export const numeric=c=>c.id==='plain'&&/^-?\d+$/.test(c.face)&&c.v<=13
// Extra floor events keep all hidden choices in the save. Only entry rolls
// an offer. Opening the deck, inspecting a card and reloading never reroll it.
export const wagerNames=['♥ 회복','♛ 그림 카드','♦ 칩','♠ 스페이드','⚓ 제거','♣ 클럽']
export const duplicatePrice=g=>250*2**g.count
export const roulettePrice=g=>21*2**g.count
const ordinary=c=>c.id==='plain'&&/^-?\d+$/.test(c.face)
const minor=()=>['wand','cup','coin','sword']
function gain(g,n){g.money+=n;if(n>0&&g.charms.includes('well'))g.well=(g.well||0)+3}
function initExtra(g,id){
 const x=g.game={}
 if(id==='cart'||id==='surrender')x.indices=shuffle(g,g.deck.map((_,i)=>i)).slice(0,id==='cart'?2:1)
 if(id==='exchange')x.cards=many(3,()=>loot(g))
 if(id==='monte'){x.cards=many(3,()=>loot(g));x.step=-1}
 if(id==='fish'){x.cards=many(3,()=>loot(g));x.answer=Math.floor(random(g)*3);x.fallback=loot(g)}
 if(id==='pachinko')machine(g,false)
 if(id==='teleport')x.pods=shuffle(g,[0,10,30])
 if(id==='labRats')Object.assign(x,{parts:[],distance:[0,0],turn:0})
 if(id==='crypto')x.quote=150
}
function machine(g,legacy){
 const x=g.game
 if(!legacy)Object.assign(x,{balls:0,power:50,limbs:0})
 x.chosen=legacy
 x.slots=legacy?Object.keys(labels):shuffle(g,Object.keys(labels))
 x.gift=card(pick(legacy?{seed:g.seed}:g,specials))
}
export const limbChips=250
function land(g,slot){
 const x=g.game,k=x.slots[slot]
 g.note='빗나갔습니다.'
 if(k==='gift'){acquire(g,{...x.gift});g.note=x.gift.name+' 한 장을 덱에 추가했습니다.'}
 if(k==='limb'){
  const loss=Math.min(10,g.max-1)
  x.limbs++;g.max-=loss;g.hp=Math.min(g.hp,g.max)
  // 2.0 paid 150. The 2.0.7 clip counts the balance from 1.6k up to 1.8k,
  // which bounds the buffed payout to 151-299. 250 is an estimate inside it.
  gain(g,limbChips);g.note='팔다리 상실 · 최대 체력 −'+loss+' · '+limbChips+'칩 획득'
 }
 if(k==='identity'){
  const n=recover(g,g.max)
  g.lostIdentity=true;g.note='정체성 상실 · 체력 +'+n+' · 이번 모험에서는 더 이상 회복할 수 없습니다.'
 }
 if(k==='star'){x.gift.foil=true;g.note='선물 주머니의 '+x.gift.name+' 카드가 포일입니다.'}
 if(k==='mystery'){
  if(g.deck.length<2)g.note='마지막 한 장은 남겨 둡니다.'
  else{x.forget=shuffle(g,g.deck.map((_,j)=>j)).slice(0,5);g.note='기억 상실 · 영구 제거할 카드를 고르세요.'}
 }
 log(g,'파친코 · '+g.note)
}
function prize(g,i){
 const x=g.game
 if(i===0)g.note='체력 +'+recover(g,10)
 if(i===2){gain(g,100);g.note='100칩 획득'}
 if(i===4){x.remove=g.deck.length>1;if(!x.remove)g.note='마지막 한 장은 남겨 둡니다.'}
 if([1,3,5].includes(i)){
  const suit=i===3?'S':'C'
  const cards=Object.values(catalog).filter(c=>!c.tarot&&c.id!=='myFake')
  const faces=[...'HDCS'].flatMap(s=>['J','Q','K'].map(r=>plain(r,s)))
  const pool=i===1?[...faces,...cards.filter(c=>['J','Q','K'].includes(c.face))]:
   [...pack(suit),...cards.filter(c=>c.s===suit)]
  x.prizes=shuffle(g,pool).slice(0,5).map(c=>({...c}))
 }
}
function extraAction(g,a,i){
 const id=g.phase,x=g.game,c=g.deck[i]
 if(!x)return
 if(x.forget){
  if(a==='forget'&&x.forget.includes(i)&&c&&g.deck.length>1){
   g.deck.splice(i,1);delete x.forget;g.note=c.name+' 영구 제거';log(g,g.note)
  }
  return
 }
 if(x.prizes||x.remove){
  if(a==='claim'&&x.prizes?.[i]){acquire(g,x.prizes[i]);delete x.prizes}
  else if(a==='select'&&x.remove&&c&&g.deck.length>1){g.deck.splice(i,1);delete x.remove}
  else if(a==='passPrize'){delete x.prizes;delete x.remove}
  else return
  if(x.remaining>0){x.remaining--;prize(g,x.bet)}
  return
 }
 switch(id){
 case 'duplicate':
  if(a==='select'&&c&&g.count<4&&pay(g,duplicatePrice(g))){
   const curse=card(pick(g,minor()))
   acquire(g,{...c},curse);g.count++;g.note=c.name+' 복제 · '+curse.name+' 추가'
  }
  break
 case 'cart':case 'surrender':
  if(a==='accept'&&g.deck.length>x.indices.length){
   if(id==='surrender')(g.traded??=[]).push({...g.deck[x.indices[0]]})
   g.deck=g.deck.filter((_,j)=>!x.indices.includes(j));advance(g)
  }
  break
 case 'exchange':
  if(a==='offer'&&x.cards[i])x.choice=i
  if(a==='select'&&c&&x.cards[x.choice]){
   const t=x.cards[x.choice];(g.traded??=[]).push({...c})
   g.deck.splice(i,1);acquire(g,t);x.cards[x.choice]=null;delete x.choice
   g.note=c.name+' 교환 · '+t.name+' 획득'
  }
  break
 case 'boxes':
  if(a==='buyBox'&&pay(g,99)){
   const t=loot(g);recover(g,5);recover(g,5);acquire(g,t);g.count++
   g.note='작은 회복 물약 두 개 · '+t.name+' 획득'
  }
  break
 case 'crypto':
  if(a==='invest'&&!x.held&&pay(g,150))x.held=true
  else if(a==='wait'&&x.held){
   x.quote=Math.floor(x.quote*pick(g,[0,.55,.85,1.2,1.45,2]))
   if(!x.quote){log(g,'칩코인 가치가 0이 됐습니다.');advance(g)}
  }else if(a==='sell'&&x.held){gain(g,x.quote);log(g,'칩코인 매각 · '+x.quote+'칩');advance(g)}
  break
 case 'fish':
  if(a==='guess'&&x.cards[i]){
   const t=i===x.answer?x.cards[i]:x.fallback
   acquire(g,t);log(g,(i===x.answer?'적중':'다른 카드')+' · '+t.name);advance(g)
  }
  break
 case 'corner':
  if(a==='escape'&&[0,1,2].includes(i)){
   if(i===0&&!pay(g,150))return
   if(i===1){if(g.deck.length<2)return;g.deck.splice(Math.floor(random(g)*g.deck.length),1)}
   if(i===2)g.hp-=8
   g.count++
   if(g.hp<=0)g.phase='lost'
   else if(random(g)<.5)advance(g)
   else g.note='아직 포위되어 있습니다.'
  }
  break
 case 'roulette':
  if(a==='roll'&&g.deck.some(ordinary)&&pay(g,roulettePrice(g))){
   const n=1+Math.floor(random(g)*10),s=pick(g,'HDCS')
   g.deck=g.deck.map(t=>ordinary(t)?{...plain(n,s),foil:t.foil,sticker:t.sticker,elephant:t.elephant}:t)
   g.count++;g.note=plain(n,s).name+'으로 변경'
  }
  break
 case 'monte':
  if(a==='deal'&&x.step===-1&&pay(g,85)){x.step=0;return}
  if(a==='shuffle'&&x.step>=0&&x.step<5){
   const [u,v]=shuffle(g,[0,1,2]);[x.cards[u],x.cards[v]]=[x.cards[v],x.cards[u]]
   x.step++;x.swap=[u,v];g.note=(u+1)+'번과 '+(v+1)+'번을 바꿨습니다.'
  }
  if(a==='guess'&&x.step===5&&x.cards[i]){acquire(g,x.cards[i]);log(g,'몬테 · '+x.cards[i].name);advance(g)}
  break
 case 'crown':
  if(a==='bet'&&wagerNames[i]&&pay(g,21)){
   x.bet=i;x.dice=many(3,()=>Math.floor(random(g)*6))
   const hits=x.dice.filter(n=>n===i).length
   g.note=hits?hits+'개 적중':'빗나갔습니다.'
   if([0,2].includes(i)){for(let j=0;j<hits;j++)prize(g,i)}
   else if(hits){x.remaining=hits-1;prize(g,i)}
  }
  break
 case 'labFlip':
  if(a==='select'&&c&&pay(g,100)){flipCard(c);g.note=c.name+' · '+c.v+'점'}
  break
 case 'sticker':
  if(a==='select'&&c&&!c.sticker&&pay(g,50)){
   c.sticker=pick(g,['☀','☂','★','♜','♫','☘','☾','✿']);g.note=c.sticker+' · '+c.name
  }
  break
 case 'interrogation':{
  const q=x.questions[x.index]
  if(a==='answer'&&q.answer==null&&(i===0||i===1)){
   q.answer=i;q.correct=q.options[i].count>=q.options[1-i].count
   if(q.correct){x.correct++;q.delta=recover(g,5)}
   else{q.delta=-5;g.hp-=5}
   g.note=(q.correct?'정답':'오답')+' · 체력 '+(q.delta>=0?'+':'')+q.delta
   log(g,'심문 '+(x.index+1)+' · '+g.note)
   if(g.hp<=0&&!g.charms.includes('ankh'))g.phase='lost'
  }else if(a==='continueQuiz'&&q.answer!=null){
   if(x.index===2){log(g,'심문 종료 · '+x.correct+' / 3');advance(g)}
   else{x.index++;g.note=''}
  }
  break
 }
 case 'teleport':
  if(x.finished){if(a==='retryPod'&&pay(g,99))event(g,'teleport');return}
  if(a!=='pod'||!Number.isInteger(i)||x.pods[i]==null||i===x.open)return
  if(x.first==null){
   x.first=i;x.open=pick(g,[0,1,2].filter(j=>j!==i&&x.pods[j]!==30))
  }else{x.finished=true;g.note='순간이동 실험 · 체력 +'+recover(g,x.pods[i]);log(g,g.note)}
  break
 case 'labRats':
  if(x.done)break
  if(a==='part'&&c&&Number.isInteger(i)&&x.parts.length<3&&(!x.parts.includes(i)||g.deck.length<3)){
   x.parts.push(i)
  }else if(a==='race'&&x.parts.length===3){
   // The footage shows suit and value inputs, but not the maze algorithm.
   const [brain,body,legs]=x.parts.map(j=>g.deck[j])
   const sense=brain.s==='X'?1:brain.s==='N'?0:.65
   const stamina=1-Math.min(21,Math.max(0,body.v))/21
   const speed=Math.min(21,Math.max(0,legs.v))/21
   x.turn++
   const steps=[1+sense+stamina+speed*2+random(g)*3,2.8+random(g)*3]
   const times=x.distance.map((d,j)=>(30-d)/steps[j])
   x.distance=x.distance.map((d,j)=>Math.min(30,d+steps[j]*Math.min(1,...times)))
   if(Math.min(...times)<=1){
    x.done=true;x.win=times[0]<=times[1];x.distance[x.win?0:1]=30
    if(x.win)acquire(g,{...card('cheese'),name:'숙성 몬터레이 잭',power:11})
    g.note=x.win?'먼저 도착해 숙성 몬터레이 잭을 얻었습니다.':'상대 쥐가 먼저 도착했습니다.'
    log(g,g.note)
   }
  }
  break
 case 'pachinko':
  if(x.ball){
   if(a==='shake'){x.ball.vx+=(random(g)<.5?-1:1)*.8;return}
   if(a!=='tick')return
   const slot=stepBall(x.ball)
   if(slot==null)return
   delete x.ball;land(g,slot)
  }else if(a==='bundle'&&!x.chosen&&Number.isInteger(i)&&bundles[i]){
   const [n,cost]=bundles[i]
   if(!cost||pay(g,cost)){x.chosen=true;x.balls=n}
  }else if(a==='power'&&Number.isInteger(i)&&i>=0&&i<=100)x.power=i
  else if(a==='launch'&&x.chosen&&x.balls>0){x.balls--;x.ball=launch(x.power,random(g)-.5);g.note=''}
  break
 }
}
function eventAction(g,a,i){
 const c=g.deck[i],id=g.phase
 if(a==='leave'){
  if(id==='pachinko'&&(g.game?.ball||g.game?.forget)||id==='interrogation'&&g.game.questions[0].answer!=null)return
  if(id==='cart')recover(g,10)
  if(id==='monte'&&g.game.step<0)recover(g,8)
  advance(g);return
 }
 if(Object.hasOwn(extraEvents,id)){extraAction(g,a,i);return}
 if(a==='buy'&&g.offers?.[i]&&['eight','four','found'].includes(id)&&pay(g,g.price)){acquire(g,g.offers[i]);g.offers[i]=null}
 if(id==='slots'){
  if(a==='spin'&&pay(g,33))event(g,id)
  if(a==='bundle'&&pay(g,99)){acquire(g,...g.offers);advance(g)}
 }
 if(id==='inn'&&a==='rest'&&[0,1,2].includes(i)&&(!i||i!==1||g.deck.length>1)&&pay(g,[0,45,65][i])){
  if(i===1){const t=pick(g,g.deck);g.deck.splice(g.deck.indexOf(t),1);log(g,t.name+' 제거')}
  recover(g,[3,8,15][i]);advance(g)
 }
 if(['drink','taxes'].includes(id)&&a==='plan'&&[0,1,2].includes(i))g.selected=i
 if(id==='printshop'&&a==='print'){
  if(i===0)acquire(g,card('print'),...many(3,()=>loot(g)))
  else{acquire(g,card('throw'));g.hp-=11}
  if(g.hp<=0)g.phase='lost';else advance(g)
 }
 if(id==='layoffs'&&a==='keep'&&[0,1,2].includes(i)&&(i!==2||g.deck.length>6)&&g.groups.length===6){
  const gone=i===2?g.groups:g.groups.slice(i?0:3,i?3:6);g.deck=g.deck.filter((_,j)=>!gone.includes(j));advance(g)
 }
 if(id==='passage'&&a==='cross'){g.region=g.region==='vip'?'casino':'vip';g.path[g.path.length-1]=floors[g.region][3];g.pool=shuffle(g,floors[g.region][2].split(' '));advance(g)}
 if(id==='memory'&&a==='turn'&&g.offers[i]&&g.count<4&&!g.matched.includes(i)){
  if(g.shown.length===2)g.shown=[]
  if(g.shown.includes(i))return
  g.shown.push(i)
  if(g.shown.length===2){
   g.count++
   if(g.offers[g.shown[0]].pair===g.offers[i].pair){g.matched.push(...g.shown);acquire(g,{...g.offers[i]});g.note='짝을 찾아 덱에 추가했습니다.'}
   else g.note='서로 다른 카드입니다.'
  }
 }
 if(id==='sofa'&&(a==='steal'||a==='take'||a==='drop'&&c&&g.deck.length>1)){
  if(random(g)<wakeChance(g)){g.hp-=5;log(g,'들켰습니다. 체력 −5');if(g.hp<=0)g.phase='lost';else advance(g)}
  else if(a==='steal'){g.money+=30;if(g.charms.includes('well'))g.well=(g.well||0)+3;g.note='칩 30개를 챙겼습니다.'}
  else if(a==='take'){const t=g.sofaCard||loot(g);acquire(g,t);g.sofaCard=loot(g);g.note=t.name+' 획득'}
  else{g.deck.splice(i,1);g.note=c.name+' 제거'}
  g.count++
  return
 }
 if(!c)return
 if(id==='forge'&&numeric(c)&&['up','down'].includes(a)&&pay(g,45)){
  const v=c.v+(a==='up'?1:-1)
  const next=c.s==='N'&&v===0?card('blank'):v< -11||v>(c.s==='N'?11:13)?card('glitch'):plain(v,c.s)
  g.deck[i]={...next,foil:c.foil,elephant:c.elephant,modified:true}
 }
 if(a!=='select')return
 if(id==='copy'){acquire(g,{...c});advance(g);return}
 if(g.deck.length<2)return
 if(id==='remove'&&g.count<3&&pay(g,removalPrice(g))){g.deck.splice(i,1);g.count++}
 if(id==='trade'&&g.count<3){g.deck.splice(i,1);recover(g,[8,13,18][g.count++])}
 if(id==='drink'&&pay(g,[0,40,65][g.selected])){
  g.deck.splice(i,1);g.hp-=[3,8,6][g.selected]
  if(g.selected)acquire(g,{...card('loyal'),stamps:g.selected===2?3:0})
  if(g.hp<=0)g.phase='lost';else advance(g)
 }
 if(id==='taxes'&&pay(g,[1000,0,g.money][g.selected])){
  if(g.selected)g.hp-=10
  if(g.selected===1)g.deck[i]=card(pick(g,['wand','cup','coin','sword']))
  else g.deck.splice(i,1)
  if(g.hp<=0)g.phase='lost';else advance(g)
 }
 if(id==='flip'){
  if(random(g)<rates.coinHeads){acquire(g,{...c},{...c});log(g,'앞면 · '+c.name+' 두 장 추가')}
  else{g.deck.splice(i,1);log(g,'뒷면 · '+c.name+' 제거')}
  advance(g)
 }
}
export function act(m,a,i){
 const g=m.run
 if(!g||['won','lost'].includes(g.phase))return
 m.records??=newRecords()
 m.records.removed??={}
 // Only count actual removals. Value/suit edits, temporary burns and deck
 // copies during a battle are not removals. Keep object identity for duplicates.
 const before=['inn','trade','taxes','drink','remove','flip','cart','surrender','layoffs','sofa','exchange','corner','crown','pachinko'].includes(g.phase)&&a!=='tick'?[...g.deck]:null
 switch(g.phase){
 case 'mark':
  if(a==='select'&&g.deck[i]){
   const k=g.picks.shift()
   if(k==='spot')g.deck[i]={...plain(1),elephant:g.deck[i].elephant}
   else g.deck[i].elephant=true
   afterCharm(g)
  }
  break
 case 'chip':
  if(a==='reroll'&&pay(g,100))rollChips(g)
  if(a==='pick'&&g.options[i]){g.chip=g.options[i];g.bankAP=0;if(g.path)advance(g);else charm(g)}
  break
 case 'swap':
  if(a==='pick'&&g.options[i]){g.chip=g.options[i];g.bankAP=0;g.options=g.waiting;delete g.waiting;g.phase='charm'}
  break
 case 'charm':
  if(a==='swap'&&g.depth>1&&!g.swapped&&pay(g,500)){
   g.swapped=true;g.waiting=g.options;g.phase='swap';g.options=shuffle(g,Object.keys(chips).filter(k=>k!==g.chip)).slice(0,3)
  }
  if(a==='pick'&&g.options[i]){grant(g,g.options[i]);afterCharm(g)}
  break
 case 'battle':battleAction(g,a,i);endBattle(m);break
 case 'reward':
  if(a==='reveal'&&!g.open&&pay(g,revealPrice(g)))g.open=true
  if(a==='skip')advance(g)
  else if(a==='pick'&&g.offers[i]&&(i<3||g.open)){if(g.offers[i].tarot&&g.charms.includes('albatross'))g.charms[g.charms.indexOf('albatross')]='deadBird';recordTake(m.records,g.offers[i]);acquire(g,g.offers[i]);if(g.charms.includes('acorn'))g.max++;advance(g)}
  break
 case 'tarot':
  if(a==='turn'&&g.offers[i]&&!g.revealed.includes(i)){g.revealed.push(i);recover(g,10)}
  if(a==='pick'&&g.revealed.includes(i)){
   const c=g.offers[i],base=k=>k.startsWith('r')?k.slice(1):k
   g.tarotPool=g.offers.filter((_,j)=>i!==j).map(t=>base(t.id))
   if(g.depth===5)g.stolen=c.id
   else acquire(g,c)
   route(g)
  }
  break
 case 'fight':
  if(a==='pick'&&g.options[i]){
   const k=g.options[i]
   if(g.visited)g.visited.push(k)
   if(events[k])event(g,k,m.records);else startBattle(g,enemy(g,k))
  }
  break
 case 'route':if(a==='pick'&&g.options[i]){g.depth++;enter(g,g.options[i])}break
 case 'event':case 'shop':if(a==='pick'&&g.options[i])event(g,g.options[i],m.records);break
 default:eventAction(g,a,i)
 }
 if(g.phase==='battle'&&g.b.sides.some(p=>p.hp<=0))endBattle(m)
 if(before)for(const c of before)if(!g.deck.includes(c))recordTake(m.records,c,'removed')
 if(g.hp<=0&&g.charms.includes('ankh')){g.charms[g.charms.indexOf('ankh')]='brokenAnkh';g.hp=21;if(g.phase==='lost'&&!g.b)advance(g)}
 if(g.hp<0)g.hp=0
 if(g.phase==='won'){
  recordWin(m.records,g)
  m.wins[g.key]=Math.max(m.wins[g.key]||0,g.level+1)
  const path=g.last||g.region;if(!m.routes.includes(path))m.routes.push(path)
 }
 observe(m)
}
