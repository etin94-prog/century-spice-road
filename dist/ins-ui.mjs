import * as X from './ins-explore.mjs'
import * as G from './ins-game.mjs'
import * as B from './ins-battle.mjs'
import {cards,sig,items,itemHelp,groups,zones,bosses,scribes,bots,events,costText,paintTargets,costKind,marks as transfer,active,boons,trials,actPools,factoryPool,rare,beasts,modBeasts,modRare,modDecks,challenges,skulls,deckLevels,unlocks,capacity} from './ins-cards.mjs'
const $=id=>document.getElementById(id),table=$('table'),book=$('book'),key='board.inscryption.v1'
let practiceMode=false
// The shared site speed (game-speed.js) stretches the combat pacing; it multiplies the ×1/×3 combat button.
const slow=ms=>(globalThis.GameSpeed?GameSpeed.ms(ms):ms)
let speedBox
function mountSpeed(){
 const slot=$('insSpeed')
 if(!slot||!globalThis.GameSpeed)return
 speedBox??=GameSpeed.mount(document.createElement('div'),{label:'게임 속도',note:'모든 게임에 함께 적용되고 아이디에 저장됩니다. 전투 중 속도 버튼(×1·×3)과 함께 곱해집니다.'})
 slot.append(speedBox)
}
let g,story,modSave,mode='story',flags=[],title=true,panel='',selected=-1,sacs=[],tool=-1,notice='',timer,audio,quiet=false,fast=false,landscape=false,storageError=false
const storage=typeof Wallet==='undefined'?null:(await import('./ins-save.mjs')).openSave(refreshAccount)
try{
 const data=storage?storage.data:JSON.parse(localStorage.getItem(key))||{}
 if(data.g?.version===1)g=data.g
 story=data.story;modSave=data.modSave;mode=g?.mod?'mod':'story';quiet=!!data.quiet;fast=!!data.fast;landscape=!!data.landscape
}catch{storageError=true}
function save(){
 const data={g,quiet,fast,landscape,story:mode==='mod'?story:undefined,modSave:mode==='story'?modSave:undefined}
 try{if(storage)storage.save(data);else localStorage.setItem(key,JSON.stringify(data))}catch{storageError=true}
}
// Wide screens (landscape tablets, desktops, phones turned sideways) get a three-column
// battle that fits one screen: tools left, board and hand centre, commands right.
const wideQuery=matchMedia('(orientation:landscape) and (min-width:640px) and (min-aspect-ratio:13/10)')
const shortQuery=matchMedia('(max-height:560px)')
// Fullscreen and orientation lock both need a tap each time the page opens. iPhone
// Safari supports neither, so the landscape choice falls back to a rotate prompt.
const root=document.documentElement
const fullscreenSupported=()=>!!(root.requestFullscreen||root.webkitRequestFullscreen)
const fullscreenOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
async function enterFullscreen(){
 if(fullscreenOn()||!fullscreenSupported())return fullscreenOn()
 try{await (root.requestFullscreen?root.requestFullscreen({navigationUI:'hide'}):root.webkitRequestFullscreen());return true}catch{return false}
}
function exitFullscreen(){if(fullscreenOn())(document.exitFullscreen||document.webkitExitFullscreen).call(document)?.catch?.(()=>{})}
async function lockLandscape(){
 const full=await enterFullscreen()
 try{await screen.orientation.lock('landscape');return true}catch{return full?'full':false}
}
function tone(f=180,d=.12,bell=false){
 if(quiet||!window.AudioContext)return
 audio??=new AudioContext()
 const now=audio.currentTime
 for(const ratio of bell?[1,2.02,3.9]:[1]){
  const o=audio.createOscillator(),v=audio.createGain()
  o.type=bell?'sine':'triangle';o.frequency.value=f*ratio
  v.gain.setValueAtTime(.09/ratio,now);v.gain.exponentialRampToValueAtTime(.0001,now+d)
  o.connect(v).connect(audio.destination);o.start();o.stop(now+d)
 }
}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// E6: one line naming how the last act 1 battle was lost (kept on the lost screen, see 5.21).
const lostCause=g=>({noAttacker:'지난 패배: 공격할 카드 없이 끝났습니다. 피 비용은 필요한 만큼만 치르고 공격 카드 하나는 남겨 두세요. ',
 outnumbered:'지난 패배: 적이 더 많은 열을 차지했습니다. 저울이 밀리면 적 앞을 먼저 막아 보세요. '})[g.meta?.lastCause]||''
const btn=(a,label,cls='',disabled=false,hint='')=>`<button data-a="${a}" class="${cls}" ${disabled?'disabled':''} ${hint?'title="'+esc(hint)+'"':''}>${label}</button>`
const primary=(a,l,d)=>btn(a,l,'primary',d)
const row=html=>'<div class="row">'+html+'</div>'
const eyebrow=s=>'<div class="eyebrow">'+s+'</div>'
const head=(k,t,p='')=>eyebrow(k)+'<h2>'+t+'</h2>'+(p?'<p>'+p+'</p>':'')
const gMark=c=>c.infused?'이미 정수를 받은 카드':transfer(c).map(s=>sig[s][0]).join(' · ')
const desc=c=>c.s.map(s=>(c.totemMark===s?'[토템] ':c.extra?.includes(s)?'[정수] ':'')+sig[s].join(' · ')).join(' / ')
const more='bot drone cell gun flybot tank double heavy bomb wire sk dig zombie mummy ghost king green blue orange mage seer knight ant mole hand'.split(' ')
function portrait(c){
 if(c.id==='limoncello')return '<svg class="portrait ship" viewBox="0 0 100 80" aria-hidden="true"><path fill="currentColor" d="M7 48L27 56H80L98 38L82 66L31 70L18 63ZM49 5H52V58H49ZM72 17H74V58H72ZM29 22H31V56H29ZM33 23L46 13L45 42L32 47ZM55 11L70 20L68 43L54 42ZM76 25L90 43L76 45ZM14 45L27 27V47ZM52 5L72 6L65 10L71 14L52 11Z"/><path stroke="currentColor" stroke-width="2" fill="none" d="M2 72Q10 69 17 73T33 73T49 73T65 73T81 73T98 73"/></svg>'
 const creature=['sq','wolf','cat','raven','bear','adder','bull','rabbit','elk','mole'].indexOf(c.id)
 if(creature>=0){
  const image=window.RogueStage?.stamp?.(10+creature,'portrait',0)
  if(image)return image
 }
 const extra=more.indexOf(({man:'mole',bell:'hand',mirror:'hand'})[c.id]||c.id)
 const n=extra<0?6:5,i=extra<0?c.art:extra
 return '<i class="portrait'+(extra<0?'':' more')+'" style="--x:'+i%n*100/(n-1)+'%;--y:'+Math.floor(i/n)*100/(n-1)+'%"></i>'
}
function face(c,a='',cls='',p=c.p){
 const hp=c.hp??c.h,visible=c.s.filter(s=>s!=='fixed')
 const marks=visible.map(s=>'<span class="'+(c.totemMark===s?'totemMark':c.extra?.includes(s)?'extraMark':'')+'">'+sig[s][0]+'</span>').join(' · ')
 const cost=a.startsWith('hand ')&&c.gemified?'e'+B.energyCost(g.b,c):c.cost
 const html=`<b>${esc(c.name)}</b><small class="cost">${c.gemified?'◆ ':''}${costText(cost)}</small>${portrait(c)}<span class="marks">${c.shield?'방패 ':''}${marks||(c.s.includes('fixed')?'희생 불가':'<i class="nosig" title="인장 없음">—</i>')}</span><span class="stats"><strong>${p}</strong><em class="${hp<c.h?'hurt':''}">${hp}</em></span>`
 const css='card '+cls+(rare.includes(c.id)||modRare.includes(c.id)?' prized':'')+(String(c.id).startsWith('death')?' memorial':'')+(c.infused?' infused':'')+(B.giant(c)?' moon':'')
 const hint=esc(c.name+' · 공격 '+p+' · 체력 '+hp+' · '+costText(cost)+' '+desc(c))
 return a?`<button data-a="${a}" class="${css}" title="${hint}" aria-label="${hint}">${html}</button>`:`<div class="${css}" title="${hint}">${html}</div>`
}
const spread=(a,action='')=>'<div class="spread">'+a.map((c,i)=>face(c,action?action+' '+i:'')).join('')+'</div>'
const actName=()=>g.mod?'케이시 도전':['','Ⅰ  오두막','Ⅱ  네 필경자','Ⅲ  보토피아','종막  마지막 대국'][g.act]
const coin=()=>['','금니','포일','로보벅스',''][g.act]
const finalNames=['그리모라','레쉬','매그니피쿠스']
const bossName=()=>g.zone===3&&g.challenges?.includes('royal')?'로열 도밍게즈':bosses[B.area(g)]
const foeName=()=>g.b.royal?'로열 도밍게즈':g.b.dummy?'연습 인형':g.b.myco?'균류학자':g.act===1?g.b.boss?(B.area(g)===2&&g.b.trade?'상인':bossName()):g.b.elite?(g.b.tribe||'전체')+' 토템 · '+sig[g.enemySig][0]:g.b.encounter||zones[B.area(g)]:g.act===2?g.b.boss?scribes[g.zone]:G.rivals[g.zone][g.progress[g.zone]]:g.act===3?g.b.boss?bots[g.zone]:'보토피아 · 경비봇':finalNames[g.zone]
function bar(){
 const home='<a href="index.html#roguelike">‹ 게임 목록</a>'
 $('bar').innerHTML=home+(title?'':btn('home','메뉴')+'<b>'+actName()+'</b>'+btn('deck','덱 '+g.deck.length)+(g.act===1&&g.screen==='map'?btn('cabin','오두막'):''))
  +btn('display',fullscreenOn()?'화면 · 전체':'화면')+btn('catalog','도감')+btn('help','규칙서')+btn('sound',quiet?'소리 켜기':'소리 끄기')+(title?'':btn('speed',fast?'속도 ×3':'속도 ×1'))
}
function summary(entry){
 const d=entry.data,s=d.g?.mod?d.story:d.g,m=d.g?.mod?d.g:d.modSave
 return esc(new Date(entry.at).toLocaleString('ko-KR')+' · '+(s?'본편 '+s.act+'막 '+s.meta.runs+'번째':'본편 미시작')+' · 케이시 '+(m?.profile?.best||0)+'점 '+(m?.profile?.wins||0)+'승')
}
function account(){
 if(!storage)return '이 기기에 자동 저장됩니다.'
 const c=storage.conflict
 return '<p role="status">'+(storage.owner?esc(storage.owner)+' · ':'')+esc(storage.status)+'</p>'+
  (storage.owner?row(btn('account','계정 관리')+btn('sync','지금 동기화')):row(btn('account','로그인')+btn('register','아이디 만들기')))+
  (c?'<p>두 기기에서 진행했습니다. 이어갈 기록을 고르세요. 다른 기록은 이 기기에 백업됩니다.</p><p>'+summary(c.local)+'</p>'+btn('localSave','이 기기 기록 사용')+'<p>'+summary(c.remote)+'</p>'+btn('remoteSave','서버 기록 사용'):'')+
  (!c&&storage.backups.length?'<details><summary>이전 기록 복원</summary>'+storage.backups.map(x=>'<p>'+summary(x)+'</p>'+btn('restore '+x.rev,'이 기록 복원')).join('')+'</details>':'')
}
function refreshAccount(){
 if(storage?.conflict&&!title){title=true;panel='';render();return}
 if($('insAccount'))$('insAccount').innerHTML=account()
}
const aidChoice='<label><input type="checkbox" id="squirrelAid" style="width:20px;height:20px;min-height:0;vertical-align:middle"> 입문 지원 · 본편 1막 매 전투 첫 손패에 다람쥐 1장 추가</label>'
function cover(){
 return '<section class="cover">'+eyebrow('A   C A R D   O D Y S S E Y')+'<h1>INSCRYPTION</h1><h2>인스크립션</h2>'+row((g?primary('resume','이어하기'):'')+(g?.mod?btn('story','본편으로'):g?btn('new','새 게임'):primary('start','새 게임'))+btn('challenges','케이시 도전')+btn('scope','구현 범위'))+(g?'':aidChoice)+'<p>'+(g?actName()+' · '+g.meta.runs+'번째 여정':'촛불 두 개. 저울 하나. 당신의 첫 패를 받으세요.')+'</p><div id="insSpeed"></div><div id="insAccount">'+account()+'</div><small>비공식 한국어 웹 재현판</small></section>'
}
const symbols={paint:'✎',tribe:'♧',prospect:'◆',pick:'♧',fight:'×',elite:'✶',fire:'♨',altar:'△',bag:'⊞',wood:'♜',shop:'◇',trade:'⇄',merge:'⊕',bone:'☠',trial:'?',boss:'♛',bless:'☆',cost:'◈'}
let fullMap=false
function trail(){
 const R=wideQuery.matches&&shortQuery.matches?50:72
 const start=fullMap?0:Math.max(0,g.step-1),end=fullMap?g.rows.length:Math.min(g.rows.length,g.step+5)
 let paths='',nodes=''
 for(let r=start;r<end;r++){
  const a=g.rows[r],next=g.rows[r+1],y=(end-1-r)*R+R/2
  a.forEach((kind,i)=>{
   const x=(i+.5)*100/a.length,active=r===g.step&&G.accessible(g,i)
   if(r+1<end)next.forEach((_,j)=>{if(G.connected(g,r,i,j))paths+='<line x1="'+x+'%" y1="'+y+'" x2="'+(j+.5)*100/next.length+'%" y2="'+(y-R)+'"/>'})
   const label=kind==='fight'&&g.challenges?.includes('totems')?'elite':kind
   nodes+='<div class="node" style="left:'+x+'%;top:'+y+'px">'+btn('visit '+i,'<strong>'+(g.path[r]===i?'✓':symbols[label])+'</strong>'+(kind==='boss'?bossName():events[label]),active?'current':'',!active)+'</div>'
  })
 }
 return '<div class="trail"><div class="trail-head">'+head('숲의 지도　 /　 '+(g.step+1)+' of '+g.rows.length,zones[B.area(g)], '촛불 '+ '◆'.repeat(g.lives)+'　·　금니 '+g.money+'　·　길 끝에서 '+bossName()+' 대기')+
 row(btn('fullMap',fullMap?'주변만 보기':'전체 지도 보기'))+'</div><div class="map" style="height:'+(end-start)*R+'px"><svg width="100%" height="100%">'+paths+'</svg>'+nodes+'</div><div class="trail-foot"><p>빛나는 장소를 골라 위로 이동하세요.</p>'+row(btn('cabin','탁자에서 일어나기')+btn('deck','카드와 짐 살피기'))+'</div></div>'
}
const boon=boons
function event(){
 const e=g.event,o=e.options,k=e.kind
 let body='',p='',skip=G.canLeave(g)
 if(k==='pick'||k==='rare'){p=k==='rare'&&g.challenges?.includes('noRare')?'도전 조건으로 일반 카드 중 한 장을 고릅니다.':'한 장을 골라 덱에 넣으세요.';body=spread(o,'choose')}
 if(k==='tribe')body=row(o.map((t,i)=>btn('choose '+i,t)).join(''))
 if(k==='prospect'){p='세 바위 중 하나를 고르세요. 황금 가죽 또는 인장이 추가된 곤충을 얻습니다.';body=row(o.map((_,i)=>btn('choose '+i,'바위 '+(i+1))).join(''))}
 if(k==='cost')body=row(o.map((c,i)=>btn('choose '+i,c==='n'?'뼈':costText(c))).join(''))
 if(['pick','cost','tribe'].includes(k)&&g.clover&&!e.redrawn)body+=btn('redraw','클로버 · 다시 뽑기')
 if(k==='paint'){p='복제할 카드를 고르세요. 화가가 수치나 추가 인장을 바꿀 수 있습니다.';body=row(G.candidates(g).map(i=>face(g.deck[i],'choose '+i)).join(''))}
 if(k==='bag')body=row(o.map((x,i)=>btn('choose '+i,items[x]+'<small>'+itemHelp[x]+'</small>')).join(''))
 if(k==='wood'){
  p=e.assembled?'보관한 머리와 몸통으로 이번 여정의 토템을 조립하세요.':'조각 하나를 골라 보관하세요. 머리는 부족, 몸통은 인장을 정합니다.'
  body=row(o.map((x,i)=>btn('choose '+i,Array.isArray(x)?x[0]+' · '+sig[x[1]][0]:sig[x]?'몸통 · '+sig[x].join(' — '):'머리 · '+x)).join(''))
 }
 if(k==='shop'){p='토끼 가죽 한 장을 받았습니다. 금니 '+g.money+'개 보유';body=row(B.pelts.map((id,i)=>btn('choose '+i,cards[id].name+' · '+G.price(g,i), '',g.money<G.price(g,i))).join(''))}
 if(k==='shop'&&g.mod&&!g.boughtSkin)body+=btn('skin','무두질 도구 · 7','',g.money<7||g.items.length>=capacity(g))
 if(k==='trade'){
  const c=g.deck.find(x=>x.id===B.pelts[G.tradeTier(g)])
  p=c?c.name+' 한 장과 교환합니다.'+(c.id==='pelt'?' 추가 인장이 붙은 카드입니다.':''):'교환할 가죽이 없습니다.'
  if(c)body=spread(G.trading(g),'choose')
 }
 if(['fire','altar','merge','bone'].includes(k)){
  const ids=G.candidates(g).filter(i=>k!=='fire'||e.source===undefined||i===e.source)
  p=({fire:(e.stat==='p'?'공격 +1':'체력 +2')+(e.source===undefined?' 강화할 카드를 고르세요.':g.safeFire?' 한 번 더 안전하게 강화할 수 있습니다.':' 다음 강화 시 잃을 확률 '+(g.mod?50:22.5*(e.heats||1))+'%.'),altar:e.source===undefined?'인장을 남기고 사라질 카드를 고르세요.':esc(g.deck[e.source].name)+'의 인장을 받을 카드를 고르세요.',merge:'같은 생물 두 장을 합쳐 능력치와 인장을 모읍니다.',bone:'카드 한 장을 영구히 바치면 매 전투를 뼈와 함께 시작합니다.'})[k]
  body=ids.length?'<div class="spread">'+ids.map(i=>face(g.deck[i],'choose '+i)).join('')+'</div>':'<p>조건에 맞는 카드가 없습니다.</p>'
 }
 if(['trial','bless','boon'].includes(k)){
  p=k==='boon'?'레쉬와의 대국에서 받을 축복을 고르세요.':'무작위 세 장의 합을 시험합니다. 반지 시험은 소지한 반지 또는 뽑힌 고리 생물로 통과합니다.'
  body=row(o.map((x,i)=>btn('choose '+i,boon[x]||trials[x])).join(''))
 }
 return head(zones[B.area(g)],events[k]||({rare:g.challenges?.includes('noRare')?'일반 카드':'희귀 카드',boon:'축복'})[k],p)+body+(skip?row(btn('leave','길로 돌아가기')):'')
}
function scale(b){
 if(b.life)return '<b>생명점</b><p>나 '+b.life[0]+' / 상대 '+b.life[1]+'</p>'
 if(b.deleting&&b.turn>=3)return '<p>저울이 삭제됐다.</p>'
 return '<div class="scale" aria-label="저울 '+b.scale+'"><svg viewBox="0 0 160 90" aria-hidden="true"><path d="M80 16V79M51 82H109M71 77L80 50L89 77"/><g transform="rotate('+(-Math.max(-5,Math.min(5,b.scale))*4)+' 80 27)"><path d="M18 27Q48 15 80 27Q112 15 142 27"/>'+[20,140].map(x=>'<g transform="rotate('+(Math.max(-5,Math.min(5,b.scale))*4)+' '+x+' 27)"><path d="M'+x+' 27l-17 30h34z"/><path class="pan" d="M'+(x-18)+' 57q18 24 36 0Z"/></g>').join('')+'</g></svg><b>저울　'+(b.scale>0?'+':'')+b.scale+'</b><div class="meter">'+Array.from({length:11},(_,i)=>'<i class="'+(i-5===Math.max(-5,Math.min(5,b.scale))?'on':'')+'"></i>').join('')+'</div><small>'+(b.result?'−5 패배　 /　 +5 승리':'패배까지 '+(5+b.scale)+'점 · '+(b.lives>1?'다음 단계':'승리')+'까지 '+(5-b.scale)+'점')+'</small></div>'
}
function lane(t){
 const b=g.b,c=b.hand[selected],ready=c&&!B.reason(b,c,sacs)
 if(t==='foe'&&B.giant(b.foe[0]))return '<div class="lane foe giant">'+face(b.foe[0],'slot foe 0','',B.power(b,'foe',0))+'</div>'
 return '<div class="lane '+t+'">'+b[t].map((x,i)=>{
  const a='slot '+t+' '+i,mark=t==='me'&&sacs.includes(i),target=t==='me'&&ready&&!B.reason(b,c,sacs,i),hit=b.stage==='attack'&&t===b.sideTurn&&b.lane===i
  const aimed=B.pending(b)==='aim'&&t==='foe'
  const danger=b.targets?.some(([r,j])=>r===t&&j===i)
  const cls=(danger?'danger ':'')+(aimed?'target ':'')+(mark?'marked ':'')+(target?'target ':'')+(hit?'hit ':'')+(t==='me'&&B.bossAction(g)==='hook'&&i===B.hookLane(b)?'hooked ':'')
  return x?face(x,a,cls,t==='q'?x.p:B.power(b,t,i)):btn(a,(danger?'◎ 10':target?'놓기':t==='q'?'↓':i+1),'slot '+cls,!target&&!aimed)
 }).join('')+'</div>'
}
function sacrificeHint(b,c){
 const need=Number(c.cost.slice(1))
 const paid=sacs.reduce((n,i)=>n+B.blood(b.me[i]),0)
 const options=b.me.flatMap((x,i)=>x&&!sacs.includes(i)&&B.blood(x)?[(i+1)+'열 +'+B.blood(x)]:[])
 const prefix='피 '+paid+'/'+need+' · '
 if(paid<need&&!options.length){
  const next=b.hand.find(h=>B.blood(h)>0&&b.me.some((_,i)=>!B.reason(b,h,[],i)))
  if(next)return prefix+'희생할 아군이 부족합니다. 손에서 '+esc(next.name)+' 카드를 골라 빈칸에 먼저 놓으세요.'
 }
 if(paid<need)return prefix+(options.length?'희생 선택 '+options.join(', '):'희생할 아군이 부족합니다. 취소 후 다른 카드를 고르세요.')
 const open=b.me.some((_,i)=>!B.reason(b,c,sacs,i))
 return prefix+(open?'놓을 칸을 누르면 소환됩니다.':'빈칸이 필요합니다. 희생 대상을 바꾸세요.')
}
function prompt(){
 const b=g.b,c=b.hand[selected]
 const waiting=B.pending(b)
 if(B.choices(b).length)return {size:'사서의 기록 · 가상 파일 크기로 피해를 줍니다.',age:'가상 파일의 나이로 인질 카드가 만들어집니다.',camera:'판과 대기열을 촬영하거나 복원합니다. 손패와 저울은 유지됩니다.',sendPower:'골리 · 로컬 교환함에 보낼 봇의 사양을 고르세요.',sendMark:'전송할 봇의 인장을 고르세요. 첫 교환에서는 내 봇이 돌아옵니다.'}[waiting]
 if(waiting==='aim')return (b.aiming.i+1)+'열 저격 · 상대 전열을 고르세요. 남은 공격 '+b.aiming.left+'회'
 if(waiting)return waiting==='search'?'주 덱에서 가져올 카드를 고르세요.':sig[waiting][0]+' 인장을 붙일 아군 또는 적을 선택하세요.'
 if(b.result==='corrupt')return '데이터가 판을 덮었습니다. P03의 공장으로 이동합니다.'
 if(b.result==='deleted')return '대국이 삭제되었습니다.'
 if(b.result)return b.result==='win'?'승리 · 초과 피해 '+Math.max(0,b.scale-5):'패배 · 저울이 기울었다.'
 if(b.trade)return '가죽을 내고 상대 전열이나 대기열에서 카드를 가져오세요.'
 if(b.ruleChoice)return '이 대국의 규칙을 고르세요.'
 if(b.stage==='attack')return (b.sideTurn==='me'?'내':'상대')+' 공격 중'
 if(b.stage==='draw')return '뽑을 덱을 고르세요. 남은 횟수 '+(b.draws||1)
 if(tool==='hammer')return '제거할 아군을 고르세요.'
 if(tool>=0)return '도구를 쓸 상대 카드를 고르세요.'
 if(c&&costKind(c.cost)==='b'&&Number(c.cost.slice(1))>0)return esc(c.name)+' · '+sacrificeHint(b,c)+' '+esc(desc(c))
 if(c)return esc(c.name)+' · '+(B.reason(b,c,sacs)||'빛나는 칸에 놓으세요.')+' '+esc(desc(c))
 const action=B.bossAction(g)
 if(action==='gold')return '광부 가면 · 아군을 금으로 바꿉니다.'
 if(action==='trade')return '상인 가면 · 가죽 한 장으로 카드를 교환합니다.'
 if(action==='hook')return g.zone===3?'낚시꾼 가면 · 상대 공격 전에 표시된 생물을 낚아챕니다.':'상대 공격이 끝나면 표시된 생물을 낚아챕니다.'
 if(!b.life&&!(b.deleting&&b.turn>=3)&&g.act===1){
  const open=b.me.findIndex((x,i)=>x&&B.power(b,'me',i)>0&&!b.foe[i]&&!B.giant(b.foe[0])&&!['split','sniper','tri'].some(s=>B.has(x,s)))
  if(open>=0)return (open+1)+'열 정면이 비었습니다. 직접 피해 1당 저울 +1 · 인장에 따라 대상이 바뀔 수 있습니다.'
 }
 return '손패를 골라 배치하세요. 종을 울리면 왼쪽부터 공격합니다.'
}
function battle(){
 const b=g.b,waiting=B.pending(b),play=!waiting&&b.stage==='play'&&!b.trade&&!b.ruleChoice,draw=!waiting&&b.stage==='draw'&&!b.trade&&!b.ruleChoice
 let extra=b.targets?.length?'<p>◎ 다음 포격 · 피해 10<br>'+b.targets.map(([t,i])=>(t==='me'?'내':'상대')+' '+(i+1)+'열').join(' / ')+'</p>':''
 if(b.graves?.length)extra+='<p>'+b.graves.map(x=>cards[x.id].name+' · '+Math.max(0,x.due-b.turn)+'턴 뒤 부활').join('<br>')+'</p>'
 if(b.takeover)extra+='<p>알 수 없는 데이터가 대기열에서 판으로 넘어옵니다.</p>'
 if(b.deleting)extra+='<p>삭제 진행 '+Math.min(100,(b.turn-1)*25)+'%</p>'
 if(play)for(const [i,c] of b.me.entries())if(c){for(const s of active)if(B.has(c,s))extra+=btn('activate '+i+' '+s,(i+1)+'열 · '+sig[s][0],'',false,sig[s][1])}
 if(g.act===1&&g.meta.relic&&!g.usedRelic)extra+=btn('special eye','특별한 단검 · 저울 +4','',!play)
 if(g.act>=2)extra+=btn('hammer','망치 · 아군 제거',tool==='hammer'?'active':'',!play)
 for(const r of b.custom||[])extra+='<p>'+B.triggers[r.when]+' → '+B.effects[r.what]+'</p>'
 if(b.surrender&&!b.result)extra+=btn('accept','항복 수락 · 초과 보상 없음')+btn('decline','계속 대국')
 const colors=['green','blue','orange'].filter(s=>b.me.some(x=>B.has(x,s))).map(s=>sig[s][0].slice(0,2))
 const resources=(g.act===3&&!b.bones?'':'뼈 '+b.bones)+(g.act>=2?'　전력 '+b.energy+'/'+b.max:'')+(colors.length?'　◆ '+colors.join(' · '):'')
 const side=g.act===3?'빈 용기':g.act===4?'보조':g.challenges?.includes('aqua')?'물다람쥐':!g.mod&&g.meta.paint>=3?'꿀벌':'다람쥐'
 const draws=btn('draw deck','주 덱 '+b.deck.length,draw?'active':'',!draw||!b.deck.length)+(g.act===2?'':btn('draw side',side+' '+b.side,draw?'active':'',!draw||!b.side))
 const rule=b.when?btn('when','조건 다시 선택')+Object.entries(B.effects).map(([k,l])=>btn('effect '+k,B.triggers[b.when]+' → '+l)).join(''):Object.entries(B.triggers).map(([k,l])=>btn('when '+k,l)).join('')
 const act=B.choices(b).length?B.choices(b).map((s,i)=>btn('bossChoice '+i,s)).join(''):waiting?(waiting==='search'?primary('search','주 덱 펼치기'):'대상 선택'):b.result?primary('settle','계속'):b.trade?btn('stopTrade','교환 종료'):b.ruleChoice?rule:draw?draws:primary('bell','♢　종 울리기',!play)
 const foeTag=eyebrow(foeName()+(b.boss&&b.elite?' · '+b.tribe+' '+sig[g.enemySig][0]:'')+'　·　'+b.turn+'턴'+(b.boss?'　'+b.phase+'단계　'+'◆'.repeat(b.lives):''))
 const left='<aside>'+scale(b)+'<p>'+resources+'</p>'+btn('log','전투 기록')+'</aside>'
 const board='<div class="board" data-act-number="'+g.act+'">'+lane('q')+lane('foe')+lane('me')+'</div>'
 const tools='<aside class="tools">'+eyebrow('소지품')+g.items.map((id,i)=>btn('item '+i,items[id],tool===i?'active':'',!play,itemHelp[id])).join('')+extra+(!draw?'<div class="stacks">'+draws+'</div>':'')+'</aside>'
 const commands='<div class="commands"><div>'+act+((selected>=0||tool!==-1)?btn('cancel','취소'):'')+'</div><span aria-live="polite">'+prompt()+'</span></div>'
 const hand='<div class="hand">'+b.hand.map((c,i)=>face(c,'hand '+i,selected===i?'selected':'')).join('')+'</div>',last='<div class="last">'+esc(b.log.at(-1))+'</div>'
 if(wideQuery.matches)return '<section class="battle wide" style="--n:'+b.me.length+'"><div class="side left"><div class="opponent'+(b.boss?' boss phase'+b.phase:'')+'">'+foeTag+'</div>'+left+'</div><div class="mid">'+board+hand+'</div><div class="side right">'+tools+commands+last+'</div></section>'
 return '<section class="battle" style="--n:'+b.me.length+'"><div class="opponent'+(b.boss?' boss phase'+b.phase:'')+'">'+foeTag+'</div><div class="arena">'+left+board+tools+'</div>'+commands+hand+last+'</section>'
}

function drawer(id,label){
 const columns=X.box(g,id)
 const cells=[0,1,2,3].map(y=>columns.map((col,x)=>{
  if(col[y]==='.')return '<div>·</div>'
  const arrows=x===3?'고정':[-1,1].map(dir=>btn('slide '+id+' '+[x,y,dir].join(','),dir<0?'↑':'↓','',col[y+dir]!=='.')).join('')
  return '<div><b>'+X.tileNames[col[y]]+'</b><br>'+arrows+'</div>'
 }).join('')).join('')
 return '<section class="lock"><h3>'+label+'</h3><p>가운데 두 줄만 대결합니다. 위가 상대, 아래가 내 줄입니다. 왼쪽부터 공격해 직접 피해 5를 만드세요.</p><p>'+(id==='remote'?'폭탄이 깨지면 양옆과 정면에 피해를 줍니다. 방패는 한 번 막습니다.':'같은 줄에 기폭 장치가 있으면 목스가 폭발합니다.')+'</p><div class="slider">'+cells+'</div>'+btn('task '+id+' check','종 울리기')+btn('resetTask '+id,'처음 배치')+'</section>'
}
function world(){
 const second=g.act===2,m=X.state(g),at=m.at,d=m.done,map=X.rooms(g),names=second?scribes:bots,z=X.opponent(g)
 const clues=second?[
  at==='cabin'&&'금고 번호는 273. 개밥 그릇부터 조사하자.',
  d.note&&'단안경으로 읽은 문서 · 루비 심장, 비행, 루비 심장',
  ...[0,1,2].map(i=>d['dummy'+i]&&'인형 '+(i+1)+' · '+d['dummy'+i]),
  d.lining&&'상자 바닥 · 비행',d.wall&&'벽 너머 · 루비 심장',d.audio&&'소리 설정 · 발굴',
  d.wellstone&&'소여 · 가운데 · 개에게 당했다. 원한은 없다.',
  d.coffinstone&&'로열 · 오른쪽 · 괴혈병. 치료법이 없었다.',
  d.icestone&&'케이시 · 왼쪽 · 얼음이 떨어졌다. 소생에 실패했다.',
  at==='tomb'&&!d.graves&&'우물, 석관, 얼음방의 비문을 모으세요.'
 ]:[
  '경유지 · '+map[m.checkpoint][0]+'　가죽 '+m.pelts+'　타로 '+m.tarot.length+'/5',
  !d.power&&'중앙에서 공장 실내로 들어가 전원 단말을 켜세요.',
  d.wing&&'시계 위칸 · 날개',d.flash&&'벽에 비친 그림 · 해골',d.print&&'인쇄물 · 갈래 공격',
  d.pillar&&'기둥 뒤에서 녹색 물감으로 남긴 화가의 흔적을 발견했다.',
  g.dropped?.room&&'분실 화폐 · '+map[g.dropped.room][0]+' '+g.dropped.n,
  ...m.tarot.map(i=>X.tarot[i])
 ]
 let actions=X.tasks(g).map(([id,label])=>{
  if(id==='remote'||id==='wizard')return drawer(id,label)
  if(id==='power'){
   const a=X.terminals[m.auth||0]
   return '<section class="lock"><b>전원 인증 '+((m.auth||0)+1)+' / 3 · '+a.title+'</b><div class="tiles">'+a.tiles.map((s,i)=>btn('task power '+i,(m.mask>>i&1?'✓ ':'')+s,m.mask>>i&1?'active':'')).join('')+'</div>'+btn('task power check','인증')+'</section>'
  }
  const p=X.puzzles[id]
  return p?'<section class="lock"><b>'+p[0]+'</b>'+row(p[1].map((s,i)=>btn('task '+id+' '+i,s,'',id==='graves'&&(m.steps[id]||'').includes(String(i)))).join(''))+'<small>'+[...(m.steps[id]||'')].map(i=>p[1][i]).join(' → ')+' '+('◇ '.repeat(p[2].length-(m.steps[id]||'').length))+'</small>'+btn('resetTask '+id,'초기화')+'</section>':btn('task '+id,label)
 }).join('')
 if(z>=0){
  const n=g.progress[z],need=X.requirement(g),boss=n===G.target(g)-1
  if(second&&z===2&&!boss&&!d['wire'+at]){
   const a=X.circuitTiles(g)
   actions+='<p>위쪽 숫자의 합 '+a.reduce((x,y)=>x+y[0],0)+' / '+X.circuitTarget(g)+' · 눌러서 회전</p>'+row(a.map(([n,r,b,l],i)=>btn('rotate '+i,'<b>'+n+'</b><br>'+l+' ↻ '+r+'<br>'+b)).join(''))
  }
  actions+='<p>'+need+'</p>'+primary('contest','대국 · '+(boss?names[z]:second?G.rivals[z][n]:'경비봇 '+(n+1)),!!need||second&&g.deck.length<20)
 }
 if(second){
  if(at==='dummy')actions+=btn('practice','연습 인형 · 포일 획득','',g.deck.length<20)
  if(at==='well')actions+=btn('well',g.well?'빈 우물':'우물 조사','',g.well)
  if(at==='spores')actions+=btn('experiment','균류학자 · '+(g.spores||0)+' / 4')
  if(at==='basement')actions+=btn('boneLord',g.boneKey?'뼈의 열쇠 보유':'고대 은화 바치기','',!g.obol||g.boneKey)
  if(at==='hub'&&G.cleared(g))actions+='<h3>교체할 필경자</h3>'+row(scribes.map((s,i)=>btn('replace '+i,s)).join(''))
 }else{
  if(at==='clock')actions+='<h3>공장 시계</h3><input id="hour" type="number" min="1" max="12" aria-label="정각 시각">'+btn('factoryClock','시각 맞추기')
  if(at==='canvas'&&!d.overclock)actions+='<details><summary>과부하 · 한 장에 공격 +1, 사망하면 영구 제거</summary>'+spread(g.deck,'overclock')+'</details>'
  if(at==='fungus'&&!g.mycoDone)actions+=btn('secret','균류학자에게 도전')
  if(at==='vault')actions+=btn('crypt','뼈의 군주 기록')
  if(at==='terminal'&&d.upload&&G.cleared(g))actions+=primary('finale','대전송 시작')
 }
 const shop=second?['hub','cabin','crypt','mill','tower'].includes(at):at==='hub'
 return head((second?'필경자의 섬':'보토피아')+' · 탐사 '+m.seen.length+'/'+Object.keys(map).length,map[at][0],G.cleared(g)?second?'중앙 제단에서 교체할 필경자를 선택하세요.':'공장 실내의 전송 단말로 가세요.':second&&g.deck.length<20?'덱에 20장 이상 넣어야 합니다.':'')+
 (second&&at==='hub'?'<img class="island" src="ins-island.webp" alt="서쪽의 숲과 묘지, 동쪽의 공장과 탑">':'')+
 '<nav class="paths" aria-label="이동">'+X.exits(g).map(x=>btn('walk '+x.id,(x.warp?'◇ ':m.seen.includes(x.id)?'↩ ':'→ ')+x.name+(x.lock?'<small>'+x.lock+'</small>':''),'',!!x.lock)).join('')+'</nav>'+
 '<div class="explore">'+actions+'</div>'+row(btn('edit',second?'덱 편집 · '+g.deck.length+'장':'정비소')+(shop?btn('shop','상점 · '+coin()+' '+g.money):'')+(!second&&at==='hub'?btn('recycle','봇 제작 · 3','',g.money<3):''))+
 '<details class="journal" open><summary>여정 기록</summary>'+names.map((s,i)=>'<small>'+s+' '+g.progress[i]+'/'+G.target(g)+' · '+(map[X.destination(g,i)]?.[0]||'완료')+'</small>').join('')+clues.filter(Boolean).map(x=>'<p>'+x+'</p>').join('')+'</details>'
}
function screen(){
 switch(g.screen){
 case 'challengeWon':case 'challengeLost':return head('케이시 도전',g.screen==='challengeWon'?(g.challenges.includes('royal')?'로열':'레쉬')+' 격파':'촛불이 꺼졌다',G.score(g.challenges)+'점 · '+(g.ranked?'Lv.'+g.startLevel+' → '+g.profile.level+(g.profile.storm?' · 해골 폭풍':''):'연습')+' · '+g.challenges.map(x=>challenges[x]).join(' · '))+row(primary('challenges','다시 도전')+btn('story','본편으로'))
 case 'map':return trail()
 case 'event':return event()
 case 'death':return g.parts.length<3?head('죽음 카드', ['비용','공격과 체력','인장'][g.parts.length]+'을 물려줄 카드', '당신이 남긴 카드는 다음 여정에 다시 나타날 수 있습니다.')+spread(g.options,'part'):
 head('죽음 카드','이름을 남기세요.')+'<input id="name" maxlength="12" placeholder="여행자" aria-label="죽음 카드 이름">'+primary('part','초상 남기기')
 case 'lost':return (window.RogueStage?.art(false)||'')+head('불이 꺼졌다','다음 여행자에게',(g.squirrelAid?'입문 지원이 유지됩니다. ':'')+lostCause(g)+(g.meta.runs<3?'새 여정에서 다람쥐를 놓고 피 비용을 채우세요. 상대 앞이 빈 열로 공격해 저울 +5를 노리세요.':'여정 '+g.meta.runs+'회 · '+(g.meta.film?'필름 확보. 적의 다음 배치를 보고 빈 열을 먼저 막아 보세요.':g.meta.eye?'오두막 시계의 빛나는 자국을 따라 필름을 찾아보세요.':g.meta.lastCause==='noAttacker'||g.meta.lastCause==='outnumbered'?'오두막의 단서도 살펴보세요.':'저울이 불리하면 공격보다 적 앞을 먼저 막아 보세요. 오두막의 단서도 살펴보세요.')))+spread(g.meta.dead.slice(-1))+primary('restart','새 여정 시작')+(g.meta.runs>=3&&!g.mod?btn('comeback','이번 여정만 지원 · 1막 전투 시작 시 저울 +1'):'')
 case 'eye':return head('유물','어떤 눈을 고르겠습니까?')+row(btn('eye plain','평범한 눈')+btn('eye magic','빛나는 눈'))
 case 'camera':return head('달이 졌다','탁자 위의 카메라',g.meta.film?'필름이 들어 있다.':'필름이 없다. 오두막의 시계에 비밀이 남아 있다.')+primary('photo',g.meta.film?'레쉬 촬영':'다음 여정에 흔적 남기기')
 case 'starter':return head('ACT II','첫 덱을 고르세요.','야수는 피, 망자는 뼈, 기계는 전력, 마법은 목스를 사용합니다. 이제 보조 덱이 없습니다.')+row(groups.map(([n],i)=>btn('starter '+i,n+' 덱')).join(''))
 case 'world':return world()
 case 'takeover':return head('ACT II',scribes[g.replacement]+'의 자리를 선택했다.','P03가 손상된 데이터를 꺼낸다. 판 전체가 공장으로 바뀐다.')+primary('takeover','P03와 대국')
 case 'farewell':return head('삭제 중',finalNames[g.zone],['해적의 차례가 오기 전에 묘지가 사라진다.','저울은 사라졌지만 레쉬는 마지막까지 패를 바라본다.','결투판이 사라진다. 화가가 손을 뻗는다.'][g.zone])+primary('handshake',g.zone===2?'손을 뻗는다':'악수한다')
 case 'oldData':return head('OLD_DATA','마지막 기록','남은 데이터가 드러난다. 화면이 꺼진다.')+primary('finish','기록 닫기')
 case 'puzzle':{
  const [name,hint,labels]=G.locks[g.zone][g.puzzle.level]
  return head(scribes[g.zone],name,hint)+row(labels.map((x,i)=>btn('unlock '+i,x)).join(''))+'<p>'+g.puzzle.input.map(i=>labels[i]).join(' → ')+'　'+('◇ '.repeat(3-g.puzzle.input.length))+'</p>'+row(btn('resetLock','다시 맞추기')+btn('world','섬으로'))
 }
 case 'pack':return head('카드 팩','보관함에 다섯 장 추가')+spread(g.pack)+row(btn('edit','덱 편집')+primary('world','섬으로'))
 case 'module':return head('전투 보상','봇 한 장을 설치하세요.')+spread(g.options,'module')
 case 'finale':return head('FINALE','사라지는 세계',finalNames[g.zone]+'와 마지막 대국을 두세요. 승패와 관계없이 작별할 시간입니다.')+primary('goodbye','마지막 대국')
 case 'end':return (window.RogueStage?.art(true)||'')+head('THE END','탁자에 정적이 내려앉았다.','세 막과 마지막 대국을 마쳤습니다. 여정 '+g.meta.runs+'회 · 남긴 죽음 카드 '+g.meta.dead.length+'장')+row(btn('home','메뉴')+primary('restart','기록을 간직하고 다시 시작'))
 default:return ''
 }
}
function room(){
 if(g.mod){
  const n=g.meta.paint||0,pair=paintTargets[n]
  return head('케이시 도전','그림 보상',g.challenges.map(x=>challenges[x]).join(' · '))+(pair?'<p>1열 '+cards[pair[0]].name+' · 3열 '+cards[pair[1]].name+'</p>'+btn('claim',['마법 표백제','현자의 시계','까치의 돋보기'][n]+' 해금','',!g.meta.paintReady):'세 보상을 모두 열었습니다.')
 }
 const m=g.meta
 let body=head('탁자 밖','오두막',esc(g.note))+'<h3>금고</h3>'
 body+=m.safe?'열쇠를 얻었다.':'<input id="code" inputmode="numeric" maxlength="3" placeholder="세 자리" aria-label="금고 번호">'+btn('safe','열기')+'<p>규칙서의 높은 도약을 살펴보자.</p>'
 if(m.safe&&m.drawer<4){
  const tiles=G.drawers[m.drawer],pos=m.pos||tiles.map(t=>t[2])
  body+='<h3>서랍 '+(m.drawer+1)+' / 4</h3><p>타일을 눌러 아군 → 적 → 대기 순으로 옮기세요. 아군만 공격합니다. 갈래는 양 대각선의 비어 있는 적 칸을 칩니다.</p>'+row(tiles.map(([p,,,s],i)=>btn('tile '+i,(i+1)+'열 · '+['아군','적','대기'][pos[i]]+'<small>공격 '+p+(s?' 갈래':'')+'</small>')).join(''))+btn('check','서랍 열기 · '+G.drawerScore(m)+' / 5')
 }
 if(m.drawer>=3)body+='<h3>늑대 조각상</h3>'+(m.relic?'전투에서 유물을 쓰면 새로운 눈을 고를 수 있다.':m.free?btn('statue','조각상을 옮겨 유물 얻기'):'갇힌 늑대가 전투에서 사라지면 문이 열린다.')
 body+='<h3>해골의 촛불</h3>'+((m.smoke||0)>=3?'보스전에서 짙은 연기를 얻습니다.':btn('smoke','촛불 끄기 · '+(m.smoke||0)+' / 3','',g.smokeZone===g.zone))
 if(m.goo)body+='<p>병 속 화가가 벽에 남긴 글씨가 보인다. “시계는 눈에 보이는 것보다 많은 걸 감추지.”</p>'
 const pair=paintTargets[m.paint||0]
 body+='<h3>벽에 걸린 그림</h3>'+(pair?'<p>전투 중 내 1열에 '+cards[pair[0]].name+', 3열에 '+cards[pair[1]].name+' 카드를 동시에 놓으세요.</p>'+btn('claim',['클로버','세 번째 촛불','다람쥐를 꿀벌로 교체'][m.paint||0]+' 받기','',!m.paintReady):'그림 속 보상을 모두 찾았다.')
 return body+'<h3>뻐꾸기시계</h3><p>'+(m.eye?'빛나는 자국이 짧은 순서로 4, 5, 1을 가리킨다.':'열한 시에 위쪽 문이 열린다는 낙서가 있다.')+'</p>'+row(m.arms.map((x,i)=>btn('arm '+i,['짧은 바늘','중간 바늘','긴 바늘'][i]+' '+x)).join('')+btn('clock','확인'))+'<p>'+(m.ring?'반지 보유　':'')+(m.film?'필름 보유':'')+'</p>'
}
const modRecord=()=> (mode==='mod'?g:modSave)?.profile||G.profile()
function challengeMenu(){
 const p=modRecord(),level=practiceMode?13:p.level,n=G.score(flags)
 const journal=[
  '야간 테스트 중 낚시꾼이 물속에서 정체를 알 수 없는 것을 건졌다.',
  '오류를 다시 확인하던 중 게임의 모습과 진행 방식이 바뀌었다.',
  '오두막의 주인은 스스로 대국을 꾸민다. 케이시는 이 판에 빠져든다.',
  '디스크에 남은 카민스키의 기록이 개발 목적에 의문을 남긴다.',
  '케이시는 되풀이해 즐길 수 있도록 오두막의 균형을 손보기로 한다.',
  '자기 이름을 쓴 묘비를 보고 레쉬가 가져온 소재를 되짚는다.',
  '나무 조각가의 이야기와 오래된 기록이 연결된다.',
  '오랜만에 나간 카드 대회에서 낯선 상대와 만난다.',
  '담비의 정체를 알아낸다. 다른 필경자들도 카드 속에 갇혔다.',
  '디스크를 버리려다가 그 안에 남은 코드 때문에 망설인다.',
  p.royal?'누군가 이 모드를 즐기고 저마다 다른 이유로 기억하는 모습을 상상한다.':'손상된 기록 · 로열을 기록 모드에서 이기면 복원된다.',
  '자료를 돌려달라는 전화를 받은 뒤 디스크를 숨기기로 한다.'
 ]
 const unlocked=l=>[...Object.keys(unlocks).filter(id=>unlocks[id]===l).map(id=>cards[id].name),...Object.values(skulls).filter(x=>x[0]===l).map(x=>x[2]),...deckLevels.flatMap((v,i)=>v===l?[cards[modDecks[i][0]].name+' 덱']:[])]
 return head('KAYCEE · '+(p.storm?'해골 폭풍 달성':'최고 '+p.best+'점')+' · '+p.wins+'승','케이시 도전',practiceMode?'연습에서는 모든 도전과 덱을 쓸 수 있습니다. 승리 기록과 레벨은 변하지 않습니다.':'레벨 '+p.level+' · '+(p.level===13?'모든 도전 해금. 250점으로 승리하면 해골 폭풍입니다.':G.goal(p.level)+'점 이상으로 승리하면 다음 레벨이 열립니다.'))+
 row((mode==='story'&&modSave?primary('resumeMod','기존 도전 이어하기'):'')+btn('training',practiceMode?'기록 모드로':'자유 연습 · 전체 해금'))+
 '<h3>선택 '+n+'점 / 250점</h3>'+row(Object.entries(skulls).map(([k,[l,v,label]])=>btn('flag '+k,(flags.includes(k)?'✓ ':'')+label+' +'+v+(l>level?' · Lv.'+l:p.cleared.includes(k)?' ★':''),flags.includes(k)?'active':'',l>level)).join('')+btn('allFlags','가능한 도전 모두 선택')+btn('noFlags','선택 해제'))+
 '<p>덱을 누르면 현재 도전이 교체됩니다. 첫 지역에서 기록 도전을 중단하면 다음 기록 도전의 시작 가죽이 줄어듭니다. 본편은 따로 저장됩니다.</p>'+
 modDecks.map((ids,i)=>row(btn('beginMod '+i,(deckLevels[i]>level?'Lv.'+deckLevels[i]:practiceMode?'연습 시작':'시작')+' · '+ids.map(x=>cards[x].name).join(' / ')+(p.decks.includes(i)?' ★':''),'',deckLevels[i]>level))).join('')+
 '<details><summary>해금 기록 · '+(p.level-1)+' / 12</summary>'+Array.from({length:12},(_,i)=>'<p>Lv.'+(i+1)+' '+(p.level>i+1?'✓ ':'')+unlocked(i+2).join(' · ')+'</p>').join('')+'</details>'+
 '<details><summary>케이시의 개발 일지 · 한국어 요약</summary>'+journal.slice(0,p.level-1).map((s,i)=>'<p>#'+(i+1)+'　'+s+'</p>').join('')+(p.level===1?'레벨을 올리면 기록이 열립니다.':'')+'</details>'
}
function popup(){
 if(!panel){if(book.open)book.close();return}
 const scroll=book.open?book.scrollTop:0
 let html=''
 switch(panel){
 case 'new':html=head('새 게임','본편을 처음부터 시작할까요?','본편 진행과 해금이 초기화됩니다. 로그인 중이면 서버에도 반영됩니다. 케이시 기록은 유지됩니다.')+aidChoice+primary('start','본편 초기화 후 시작');break
 case 'challenges':html=challengeMenu();break
 case 'catalog':html=head('FIELD GUIDE','카드와 정수','카드를 누르면 비용, 인장 효과와 제단에서 옮길 수 있는 정수를 확인할 수 있습니다.')+
  '<input type="search" id="filter" placeholder="카드명 또는 인장" aria-label="도감 검색">'+
  Object.entries({'야수와 희귀 카드':[...beasts,...rare],'케이시 도전':[...modBeasts,...modRare],'망자':actPools[1],'기계':actPools[2],'마법':actPools[3],'보토피아':factoryPool,'이야기·적·생성 카드':Object.keys(cards).filter(id=>![...actPools.flat(),...factoryPool,...modBeasts,...modRare].includes(id))}).map(([name,ids])=>'<section class="collection"><h3>'+name+'</h3><div class="spread">'+ids.map(id=>face(cards[id],'entry '+id)).join('')+'</div></section>').join('');break
 case 'entry':html=spread([detail])+'<p>'+esc(desc(detail)||'인장 없음')+'</p><p>제단에서 옮길 수 있는 정수 · '+(gMark(detail)||'없음')+'</p>'+btn('catalog','도감으로');break
 case 'scope':html=head('비공식 재현판','플레이 범위','오두막의 네 보스와 필름, 네 필경자, 보토피아와 종막을 순서대로 진행합니다. 원작을 바탕으로 새 그림과 한국어 문장을 사용했습니다.')+'<p>지도와 카드 풀, 퍼즐, 적 배치와 후반 보스 규칙은 축약했습니다. 케이시 도전은 15개 선택 칸, 8개 시작 덱과 로열전을 별도 저장으로 제공합니다. 실사 영상, 자유 이동, 실제 파일·온라인 연동은 포함하지 않습니다.</p>';break
 case 'help':html=head('RULE BOOK','탁자 위의 규칙','왼쪽 숫자는 공격, 오른쪽은 체력입니다. 손패를 누르면 능력이 표시됩니다. 놓인 카드를 누르면 자세히 읽을 수 있습니다.')+
 '<rogue-lesson data-game="inscryption"></rogue-lesson><ol><li>첫 턴에는 바로 놓습니다. 다음 턴부터 주 덱이나 보조 덱에서 한 장을 뽑습니다.</li><li>다람쥐를 골라 빈칸에 놓으세요. 피가 필요한 카드를 고르고 아군을 눌러 희생 표시를 한 뒤 빛나는 칸을 누르면 확정됩니다. 취소하면 희생하지 않습니다.</li><li>아군이 죽으면 뼈가 남습니다. 2막부터 전력은 매 턴 최대 6까지 한 칸씩 늘고 다시 찹니다. 목스는 같은 색 보석이 판에 있어야 합니다.</li><li>종을 울리면 내 왼쪽부터 공격하고 1막과 케이시에서는 상대 대기열이 빈 전열로 내려와 함께 반격합니다. 정면이 비면 저울에 직접 피해를 줍니다.</li><li>한쪽 공격이 끝날 때 차이가 5 이상이면 촛불이 꺼집니다. 초과 피해는 화폐가 됩니다. 보스전에서는 내 촛불이 하나만 남습니다.</li><li>지도에서 오두막을 조사하세요. 레쉬를 이긴 뒤에는 필름이 필요합니다. 죽음 카드와 퍼즐 진척은 다음 여정에 남습니다.</li></ol><h3>정수와 토템</h3><p>제단에서 원본 카드 한 장을 잃고 다른 카드에 인장을 옮깁니다. 이미 정수를 받은 카드는 다시 사용할 수 없습니다. 파란 표시는 이식된 정수, 보라 표시는 토템 효과입니다. 손패 크기나 개미 수로 정하는 공격력은 옮겨지지 않습니다.</p><h3>보석과 회로</h3><p>복합 목스는 두 색이 모두 필요합니다. 보석은 지불해도 남습니다. 보석 의존 카드만 마지막 보석을 잃을 때 사라집니다. 회로 두 개 사이의 칸에는 연결 효과가 적용됩니다. 직접 발동 능력은 전투 도구 옆에서 선택합니다. 저격 차례에는 상대 전열에서 공격마다 한 칸씩 고릅니다. 같은 곳을 다시 고를 수 있습니다.</p><h3>마지막 시련의 축복</h3>'+Object.entries(boon).filter(([k])=>k!=='scale').map(([,v])=>'<p>'+v+'</p>').join('')+'<h3>도구</h3>'+Object.keys(items).map(k=>'<p>'+items[k]+' · '+itemHelp[k]+(['skin','bleach','clock'].includes(k)?' (케이시 도전)':'')+'</p>').join('')+'<h3>인장</h3>'+Object.entries(sig).map(([k,[n,d]])=>'<p><b>'+n+'</b>　'+d+(k==='leap'?'　✎ 273':'')+'</p>').join('');break
 case 'deck':html=head('소지품','내 덱 · '+g.deck.length+'장',coin()+' '+g.money+'　'+g.items.map(x=>items[x]).join(' · '))+(g.totem?'<p>토템 · '+g.totem[0]+' '+sig[g.totem[1]][0]+'</p>':'')+(g.boons||[]).map(x=>boon[x]).join(' · ')+spread(g.deck,'inspectDeck');break
 case 'display':html=head('SCREEN','화면','휴대폰은 가로로 돌리면 저울·판·명령이 한 화면에 들어갑니다. 전체 화면과 방향 고정은 페이지를 열 때마다 첫 터치에서 다시 적용됩니다.')+
  row(btn('fullscreen','전체 화면　'+(fullscreenOn()?'켜짐':fullscreenSupported()?'꺼짐':'미지원'),fullscreenOn()?'active':'')+btn('landscape','가로 모드 고정　'+(landscape?'켜짐':'꺼짐'),landscape?'active':''))+
  (fullscreenSupported()?'':'<p>이 브라우저는 전체 화면을 지원하지 않습니다. 공유 메뉴에서 홈 화면에 추가하면 주소창 없이 열 수 있습니다.</p>');break
 case 'log':html=head('최근 60건','전투 기록')+
   (g.b.life||g.b.deleting&&g.b.turn>=3?'':'<p>정면에 생물이 있으면 보통 그 생물을 공격합니다. 직접 피해는 내 공격이면 저울 +1씩, 상대 공격이면 −1씩 움직입니다. 비행은 높은 도약이 없는 생물을 넘고, 빈 열도 굴 파기 생물이 막을 수 있습니다.</p>')+'<p>'+(window.rogueReview?.('inscryption',g.b)||'')+'</p>'+g.b.log.slice().reverse().map(x=>'<p>'+esc(x)+'</p>').join('');break
 case 'cabin':html=room();break
 case 'recycle':html=head('봇 제작','분해할 봇 선택','선택한 봇은 제작 확정 시 새 봇으로 교체됩니다. 전력 비용을 높이면 설계 점수가 늘어납니다.')+spread(g.deck,'design');break
 case 'design':{
  const d=design,left=G.budget(g,d)
  html=head('봇 설계','남은 점수 '+left,esc(g.deck[d.source].name)+' 교체 · 공격 2점, 체력 1점')+
   ['energy','p','h'].map((k,i)=>row(btn('minus '+k,'−')+['전력','공격','체력'][i]+' '+d[k]+btn('plus '+k,'+'))).join('')+
   ['mark','second'].map((field,i)=>'<p>'+(i+1)+'번째 인장</p>'+row(Object.keys(G.botMarks).map(k=>btn('sig '+k+' '+field,(sig[k]?.[0]||'없음')+' '+G.botMarks[k],k===(d[field]||'none')?'active':'')).join(''))).join('')+
   '<input id="botName" maxlength="12" aria-label="봇 이름" value="'+esc(d.name)+'">'+primary('build','제작 확정 · 3',left<0)
  break
 }
 case 'eyeDraw':html=head('카드 선택','주 덱에서 한 장 선택')+spread(g.b.deck,'pickDraw');break
 case 'glass':html=head('돋보기','가져올 카드를 고르세요.')+spread(g.b.deck,'use');break
 case 'inspect':html=spread([detail])+'<p>제단 정수 · '+(gMark(detail)||'없음')+'</p>'+'<p>'+esc(desc(detail)||'인장 없음')+'</p>';break
 case 'edit':
  if(g.act===2)html=head('덱 편집','사용 중 '+g.deck.length+' / 최소 20','누르면 보관함으로 이동합니다.')+spread(g.deck,'remove')+'<h3>보관함 · 눌러서 덱에 추가</h3>'+spread(g.reserve,'include')
  else html=head('정비소','로보벅스 '+g.money,g.vessels?'보석화한 카드는 청색으로 비용 −1, 녹색으로 체력 +2, 주황으로 공격 +1을 받습니다.':'공장 전원을 켜고 보석 지대에서 모듈을 연결하세요.')+btn('vessel','빈 용기에 전지 추가 · 6','',g.money<6||g.vessel.s.includes('battery'))+g.deck.map((c,i)=>row(face(c)+btn('power '+i,'공격 +1 · 4','',g.money<4)+btn('mark '+i,'비행 · 5','',g.money<5||c.s.includes('fly'))+(g.vessels?btn('gemify '+i,c.gemified?'보석화 완료':'보석화 · 5','',g.money<5||c.gemified):''))).join('')
  break
 case 'shop':html=head('상점',coin()+' '+g.money,g.act===2?'구입한 카드는 보관함에 들어갑니다.':'구입한 봇은 덱에 들어갑니다.')+(g.act===3&&g.devices&&!g.devices.includes('wipe')?btn('armor','나노 갑옷 생성기 · 10','',g.money<10):'')+'<p>한 장에 2</p>'+spread(storeIds().map(B.card),'buy');break
 }
 book.innerHTML='<div class="close">'+btn('close','닫기 ×')+'</div>'+html
 if(!book.open)book.showModal()
 book.scrollTop=scroll
}
const storeIds=()=>g.act===2?[...new Set(actPools.flat())]:factoryPool
let detail,design
function render(){
 clearTimeout(timer)
 const combat=!title&&g.screen==='battle'
 if(title)window.RogueStage?.scene?.()
 else{
  const area=g.act===1?Math.min(2,B.area(g)||0):g.act===2?3:4
  window.RogueStage?.scene?.(area,combat&&(g.b.phase>1||g.b.scale<=-3),combat&&g.b.boss,g.screen==='end'?1:g.screen==='lost'?-1:0,g.act===1&&g.zone>=3?4:g.act===3?3:area)
 }
 document.body.className=(title?'title':('act'+g.act+(combat?' combat':'')+(combat&&wideQuery.matches?' wide':'')))+(landscape?' want-landscape':'')
 bar()
 root.style.setProperty('--bar',$('bar').offsetHeight+'px')
 table.innerHTML=title?cover():combat?battle():'<section class="sheet">'+(g.note?'<p class="note">'+esc(g.note)+'</p>':'')+screen()+'</section>'
 $('notice').textContent=storageError?'저장 공간을 사용할 수 없습니다.':notice
 popup()
 mountSpeed()
 if(combat&&!panel&&!B.pending(g.b)&&!g.b.trade&&!g.b.ruleChoice&&g.b.stage==='attack'){
  const b=g.b,hit=b[b.sideTurn][b.lane]
  if(hit&&!b.strikes&&!fast&&B.power(b,b.sideTurn,b.lane)>0){
   const dir=b.sideTurn==='me'?-1:1
   window.RogueStage?.accent('[data-a="slot '+b.sideTurn+' '+b.lane+'"]',[
    {translate:'0 0'},{translate:'0 '+(-dir*4)+'px',offset:.27},
    {translate:'0 '+(dir*18)+'px',scale:'1.06',offset:.6},{translate:'0 0'}
   ],slow(290))
  }
  timer=setTimeout(()=>{
   const from=b.sideTurn,lane=b.lane,start=b.scale
   B.tick(g);if(hit)tone(90,.17);save();render()
   if(!hit)return
   const delta=b.scale-start,stage=window.RogueStage
   if(delta){
    stage?.accent('.scale svg > g',[{rotate:(Math.max(-18,Math.min(18,delta*4)))+'deg',transformOrigin:'50% 30%'},{rotate:'0deg',transformOrigin:'50% 30%'}],300)
    stage?.cue(delta>0?'combo':'hit','저울 '+(delta>0?'+':'')+delta,'.scale')
   }
   else stage?.cue('hit','','[data-a="slot '+(from==='me'?'foe':'me')+' '+lane+'"]')
  },slow(hit?(fast?85:320):45))
 }
}
function clear(){selected=-1;sacs=[];tool=-1}
function slot(t,i){
 const b=g.b,c=b[t][i],h=b.hand[selected]
 if(B.pending(b)){B.resolve(g,t,i);clear();return}
 if(b.trade&&t!=='me'){B.tradeBattle(g,t,i);return}
 if(tool==='hammer'&&t==='me'){B.hammer(g,i);clear();return}
 if(tool>=0&&t==='foe'){if(B.item(g,tool,i))clear();else notice='이 대상에는 쓸 수 없습니다.';return}
 if(t==='me'&&h){
  if(!B.reason(b,h,sacs,i)){B.play(g,selected,sacs,i);clear();return}
  if(c&&costKind(h.cost)==='b'&&B.blood(c)){
   sacs=sacs.includes(i)?sacs.filter(j=>j!==i):[...sacs,i];return
  }
  notice=B.reason(b,h,sacs,i);return
 }
 if(c){detail=c;panel='inspect'}
}
book.addEventListener('cancel',e=>{e.preventDefault();panel='';render()})
book.addEventListener('input',e=>{
 if(e.target.id!=='filter')return
 const q=e.target.value.trim().toLowerCase()
 for(const section of book.querySelectorAll('.collection')){
  let shown=0
  for(const el of section.querySelectorAll('.card')){
   const match=el.title.toLowerCase().includes(q)
   el.style.display=match?'':'none';if(match)shown++
  }
  section.hidden=!shown
 }
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]')
 if(!el||el.disabled)return
 const [a,v,w]=el.dataset.a.split(' '),i=Number(v),old=g?.screen,candles=g?.lives
 if(a==='account'||a==='register')return Wallet.open(a==='register'?'register':'login')
 if(a==='sync')return storage.sync()
 if(a==='localSave'||a==='remoteSave')return storage.resolve(a==='localSave')
 if(a==='restore')return storage.restore(v)
 if(storage?.conflict){title=true;panel='';render();return}
 if(panel==='design')design.name=$('botName').value
 notice=''
 const placed=a==='slot'&&v==='me'?g.b.me[+w]:null,offered=sacs.length
 if(a!=='sound')tone(a==='bell'?430:160,a==='bell'?.95:.07,a==='bell')
 switch(a){
 case 'challenges':panel=a;break
 case 'training':practiceMode=!practiceMode;flags=[];break
 case 'allFlags':flags=Object.keys(skulls).filter(k=>practiceMode||skulls[k][0]<=modRecord().level);break
 case 'noFlags':flags=[];break
 case 'flag':flags=flags.includes(v)?flags.filter(x=>x!==v):[...flags,v];break
 case 'beginMod':case 'resumeMod':{
  if(mode==='story')story=g
  g=a==='resumeMod'?modSave:G.nextChallenge(Date.now(),i,flags,mode==='mod'?g:modSave,!practiceMode)
  mode='mod';panel='';title=false;clear();break
 }
 case 'story':modSave=g;g=story;mode='story';panel='';title=true;clear();break
 case 'skin':G.buySkin(g);break
 case 'start':g=G.fresh();window.RogueStage?.intro?.();if(document.getElementById('squirrelAid')?.checked)g.squirrelAid=true;title=false;panel='';clear();break
 case 'resume':title=false;break
 case 'home':title=true;clear();break
 case 'close':panel='';if(tool>=0&&g?.items[tool]==='glass')clear();break
 case 'sound':quiet=!quiet;if(g?.act===2&&X.state(g).done.lens){g.travel.done.audio=true;notice='단안경에 발굴 인장이 보인다.'}break
 case 'speed':fast=!fast;break
 case 'display':panel=a;break
 case 'fullscreen':
  if(fullscreenOn()){if(landscape){landscape=false;try{screen.orientation.unlock()}catch{}}exitFullscreen()}
  else if(!fullscreenSupported())notice='이 브라우저는 전체 화면을 지원하지 않습니다.'
  else enterFullscreen().then(ok=>{if(!ok){notice='전체 화면을 켜지 못했습니다.';render()}})
  break
 case 'landscape':
  landscape=!landscape;if(landscape)panel=''
  if(landscape)lockLandscape().then(r=>{if(r!==true&&matchMedia('(orientation:portrait)').matches){notice='이 기기는 화면 방향 고정을 지원하지 않습니다. 기기를 가로로 돌려 주세요.';render()}})
  else{try{screen.orientation.unlock()}catch{};exitFullscreen()}
  break
 case 'catalog':case 'new':case 'scope':case 'help':case 'deck':case 'log':case 'cabin':case 'edit':case 'shop':panel=a;break
 case 'entry':detail=cards[v];panel='entry';break
 case 'inspectDeck':detail=g.deck[i];panel='inspect';break
 case 'visit':G.visit(g,i);break
 case 'choose':G.choose(g,i);break
 case 'claim':G.claimPainting(g);break
 case 'redraw':G.redraw(g);break
 case 'recycle':panel=a;break
 case 'design':design={source:i,energy:3,p:1,h:1,mark:'none',name:'조립봇'};panel=a;break
 case 'plus':case 'minus':design[v]=Math.max(v==='p'?0:1,Math.min(v==='h'?8:6,design[v]+(a==='plus'?1:-1)));break
 case 'sig':design[w||'mark']=v;break
 case 'build':if(G.buildBot(g,design))panel='';break
 case 'leave':G.leave(g);break
 case 'fullMap':fullMap=!fullMap;break
 case 'hand':
  if(g.b.stage!=='play'||g.b.trade||B.pending(g.b)){detail=g.b.hand[i];panel='inspect';break}
  {const prev=selected;clear();selected=prev===i?-1:i}break
 case 'slot':slot(v,+w);break
 case 'draw':if(v==='deck'&&g.boons?.includes('eye'))panel='eyeDraw';else B.draw(g,v);clear();break
 case 'pickDraw':if(B.pending(g.b))B.resolve(g,'deck',i);else B.draw(g,'deck',false,i);panel='';clear();break
 case 'activate':if(!B.activate(g,i,w))notice=sig[w][1]+' 비용이나 대상을 확인하세요.';clear();break
 case 'search':panel='eyeDraw';break
 case 'cancel':clear();break
 case 'accept':case 'decline':B.surrender(g,a==='accept');clear();break
 case 'bell':B.bell(g);clear();break
 case 'item':
  clear()
  if(['hook','cut','skin','glass'].includes(g.items[i])){tool=i;if(g.items[i]==='glass')panel='glass'}
  else B.item(g,i)
  break
 case 'use':B.item(g,tool,i);panel='';clear();break
 case 'when':g.b.when=v;break
 case 'effect':B.setRule(g,g.b.when,v);clear();break
 case 'bossChoice':B.resolve(g,'choice',i);clear();break
 case 'special':B.special(g,v);clear();break
 case 'hammer':clear();tool='hammer';break
 case 'stopTrade':g.b.trade=false;break
 case 'settle':G.settle(g);break
 case 'eye':if(v==='magic')g.meta.eye=true;G.settle(g);break
 case 'part':G.memorial(g,i,$('name')?.value);break
 case 'comeback':if(g.screen==='lost'&&!g.mod&&g.meta.runs>=3)G.restart(g,true);break
 case 'restart':G.restart(g);break
 case 'smoke':case 'safe':case 'tile':case 'check':case 'statue':case 'arm':case 'clock':G.cabin(g,a,a==='safe'?$('code').value:i);break
 case 'photo':G.photograph(g);break
 case 'starter':G.starter(g,i);break
 case 'practice':G.practice(g);break
 case 'secret':G.secret(g);break
 case 'crypt':g.note='기록이 끊겼다. 뼈의 군주가 오래된 데이터에 관해 이야기했다.';break
 case 'well':if(!g.well){g.well=true;g.reserve.push(B.card('soul'));g.note='우물에서 익사한 영혼을 얻었다.'}break
 case 'experiment':{
  const x=G.experiments[g.spores||0]
  g.note=G.experiment(g)?'두 장을 합쳐 포자 카드를 보관함에 넣었다.':x?cards[x[0]].name+' 두 장이 필요하다.':'균류학자의 열쇠를 얻었다.'
  break
 }
 case 'boneLord':G.boneLord(g);break
 case 'walk':X.walk(g,v);break
 case 'task':X.task(g,v,w);break
 case 'slide':X.slide(g,v,...w.split(',').map(Number));break
 case 'resetTask':X.state(g).steps[v]='';delete X.state(g).dials[v];break
 case 'rotate':X.rotate(g,i);break
 case 'contest':G.contest(g);break
 case 'replace':G.replaceScribe(g,i);break
 case 'handshake':G.handshake(g);break
 case 'finish':G.finish(g);break
 case 'unlock':G.unlock(g,i);break
 case 'resetLock':g.puzzle.input=[];break
 case 'world':g.screen='world';break
 case 'module':g.deck.push(g.options[i]);g.screen='world';break
 case 'include':g.deck.push(...g.reserve.splice(i,1));break
 case 'remove':g.reserve.push(...g.deck.splice(i,1));break
 case 'buy':if(g.money>=2){g.money-=2;(g.act===2?g.reserve:g.deck).push(B.card(storeIds()[i]))}break
 case 'overclock':case 'armor':case 'gemify':case 'vessel':case 'power':case 'mark':G.upgrade(g,a,i);break
 case 'factoryClock':if(+$('hour').value===4){G.upgrade(g,'clock');g.note='아래칸 · 우로봇'}else if(+$('hour').value===11){X.state(g).done.wing=true;g.note='위칸에 날개가 그려져 있다.'}else notice='시계 문이 닫혀 있다.';break
 case 'takeover':G.takeover(g);break
 case 'finale':G.finale(g);break
 case 'goodbye':G.goodbye(g);break
 }
 if(old!==g?.screen){clear();panel='';window.scrollTo(0,0)}
 save();render()
 const stage=window.RogueStage
 stage?.theme(g?.screen==='battle'&&g.b.boss)
 if(old!==g?.screen){
  if(g?.screen==='battle'&&g.b.boss)stage?.cue('boss','보스전','.opponent')
  if(g?.screen==='lost')stage?.cue('loss','촛불 소멸','h2')
  // E6-P4b: one candle going out had no sound of its own, only the 160 Hz click.
  else if(g?.act===1&&old==='battle'&&g.lives<candles&&g.screen!=='death'){
   stage?.cue('danger','촛불 하나 꺼짐','.note')
   if(!quiet&&window.AudioContext){audio??=new AudioContext();const t=audio.currentTime
    for(const [f,at] of [[523,0],[392,.16],[262,.34]]){const o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value=f
     v.gain.setValueAtTime(.07,t+at);v.gain.exponentialRampToValueAtTime(.0001,t+at+.32);o.connect(v).connect(audio.destination);o.start(t+at);o.stop(t+at+.32)}}
  }
  if(g?.screen==='end')stage?.cue('win','여정 완료','h2')
  if(g?.screen==='starter'||g?.screen==='factory')stage?.cue('rare',g.act+'막','h2')
 }else if(a==='slot'&&v==='me'){
  const target='[data-a="slot me '+w+'"]'
  if(g.b.me[+w]&&g.b.me[+w]!==placed)stage?.cue(offered?'sacrifice':'place',offered?'희생 ×'+offered:'',target)
  else if(offered!==sacs.length)stage?.cue('move','','.marked')
 }else if(a==='bell')stage?.cue('stand','','.opponent')
})
// Re-apply the landscape lock on the first tap after a reload; redraw when the screen
// shape or fullscreen state changes.
document.addEventListener('click',e=>{if(landscape&&!fullscreenOn()&&!e.target.closest('[data-a="landscape"],[data-a="fullscreen"]'))lockLandscape()},true)
for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,()=>render())
for(const q of [wideQuery,shortQuery])q.addEventListener('change',()=>render())
addEventListener('resize',()=>root.style.setProperty('--bar',$('bar').offsetHeight+'px'))
if(storage?.owner){
 table.textContent='계정의 저장 기록을 확인하고 있습니다.'
 await Promise.race([storage.start(),new Promise(resolve=>setTimeout(resolve,9000))])
}else storage?.start()
render()

if(typeof window!=="undefined") window.deskVolume=()=>Number(!quiet);
