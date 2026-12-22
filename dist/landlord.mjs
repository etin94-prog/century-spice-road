import {S,I,E,tiers} from './landlord-data.mjs'
import {active,tokenCost,ages,reserves} from './landlord-effects.mjs'
import {fresh,distribution,freeRent,rest,respin,rank,spin,pay,due,turns,choose,reroll,remove,removable,use,usable,swap,endless,floors,fine,has} from './landlord-run.mjs'
import {choiceCards,guideFor,guideHTML,collectionGuide,ownership,rich,kindName} from './landlord-links.mjs'
import {felt,playback,describe,formula} from './landlord-show.mjs'
felt()
let control=null,previewCash=null,peek=false,armedAt=0,shownOffers='',touch=false,focus=null,tipCell=-1
const root=document.documentElement
const phone=()=>matchMedia('(max-width:800px)').matches&&!root.classList.contains('land')
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const app=document.querySelector('main'),modal=document.querySelector('dialog'),notice=document.querySelector('output')
const key='landlord-run-v1',defaults={max:1,wins:0,best:0,fast:false,mute:false,seen:[],run:null}
const storage=location.protocol==='file:'?null:(await import('./landlord-save.mjs')).openSave({notify:syncNotice})
let data={...defaults},bad=false
try{Object.assign(data,storage?structuredClone(storage.data):JSON.parse(localStorage.getItem(key))||{})}catch{bad=true}
if(data.run){const r=data.run;for(let i=r.items.filter(k=>k==='luckySeven').length;i<r.sevens;i++)r.items.push('luckySeven')}
let g=data.run,home=true,busy=false,floor=data.max,tab='symbol',audio,timer
const db={symbol:S,item:I,ess:E},labels={symbol:'심볼',item:'아이템',ess:'정수'}
const fmt=n=>n.toLocaleString('ko-KR'),sign=n=>(n>=0?'+':'')+fmt(n)
const icon=i=>(Number.isInteger(i)&&(i>=0&&i<=8||i===11)&&window.RogueStage?.stamp?.(i===11?19:10+i,'sprite',0))||`<i class="sprite" aria-hidden="true" style="background-position:${i%8*100/7}% ${Math.floor(i/8)*100/23}%"></i>`
const coin=icon(0)
const btn=(a,t,v='',cls='',disabled=false)=>`<button data-a="${a}" data-v="${v}" class="${cls}" ${disabled?'disabled':''}>${t}</button>`
const row=(a,b)=>`<div class="row"><span>${a}</span><strong>${b}</strong></div>`
const tag=t=>`<small>${t}</small>`
function tell(t){notice.textContent=t;clearTimeout(timer);timer=setTimeout(()=>notice.textContent='',2600)}
function save(){
 data.run=g
 if(g){
  data.best=Math.max(data.best,g.best)
  data.seen=[...new Set([...data.seen,...g.bag.map(s=>s.k),...g.items.map(k=>'i'+k),...g.ess.map(e=>'e'+e.k)])]
 }
 try{if(storage)storage.save(data);else localStorage.setItem(key,JSON.stringify(data))}catch{tell('저장 공간을 확인해 주세요. 이번 변경을 저장하지 못했습니다.')}
}
function syncNotice(){
 if(!storage)return
 for(const el of document.querySelectorAll('[data-sync]'))el.textContent=[storage.owner,storage.status].filter(Boolean).join(' · ')
 if(storage.conflict&&!modal.querySelector('.saveConflict'))accountPanel()
}
function saveSummary(entry){
 const d=entry.data,r=d.run
 return new Date(entry.at).toLocaleString('ko-KR')+' · '+(r?r.floor+'층 / 월세 '+r.paid+'회 / '+r.cash+'코인':'진행 중인 계약 없음')+' · 승리 '+(d.wins||0)+'회 · 도감 '+(d.seen?.length||0)+'개'
}
function accountPanel(){
 const conflict=storage.conflict
 const choices=conflict?'<div class="saveConflict"><h3>두 곳의 진행이 다릅니다</h3><p>이어갈 기록을 선택하세요. 다른 기록은 이 기기에 백업됩니다.</p>'+
  ['local','remote'].map(k=>'<p>'+saveSummary(conflict[k])+'</p>'+btn('resolveSave',k==='local'?'이 기기 기록 사용':'서버 기록 사용',k,'full')).join('')+'</div>':''
 const history=(storage.backups||[]).map(x=>'<p>'+saveSummary(x)+'</p>'+btn('restoreSave','백업 복원',x.rev,'full')).join('')
 dialog('계정과 저장','<p data-sync role="status"></p>'+choices+btn('account',storage.owner?'계정 관리 · 로그아웃':'로그인 · 계정 만들기','','full')+
  (storage.owner?btn('syncNow','지금 동기화','','mint full'):'<p>로그인하면 같은 계정으로 다른 기기에서도 이어갈 수 있습니다.</p>')+
  (!conflict&&history?'<h3>이 기기의 백업</h3>'+history:''))
 syncNotice()
}
function tone(freq,length=.08,delay=0,type='square'){
 if(data.mute||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay
 o.type=type;o.frequency.value=freq;v.gain.setValueAtTime(.035,t);v.gain.exponentialRampToValueAtTime(.0001,t+length)
 o.connect(v).connect(audio.destination);o.start(t);o.stop(t+length)
}
function buzz(ms=8){if(data.haptic!==false&&!reduced())navigator.vibrate?.(ms)}
function chime(win=false){[392,523,659,...win?[784,1047]:[]].forEach((f,i)=>tone(f,.19,.07*i,'triangle'))}
const letters={L:'4444447',U:'5555557',C:'7444447',K:'5564655',B:'6556556',E:'7446447',A:'2575555',N:'5577755',D:'6555556',O:'7555557',R:'6556655'}
function pixel(word){
 let path=''
 ;[...word].forEach((c,i)=>[...(letters[c]||'')].forEach((n,y)=>{for(let x=0;x<3;x++)if(n&(4>>x))path+=`M${4*i+x} ${y}h1v1h-1z`}))
 return `<svg aria-hidden="true" viewBox="-1 -1 ${word.length*4+1} 10" preserveAspectRatio="none"><path d="${path}" stroke="#190d2c" stroke-width="1.25" transform="translate(0 .65)"/><path d="${path}" stroke="#190d2c" stroke-width="1.1"/><path d="${path}" fill="#ce483e" transform="translate(0 .52)"/><path d="${path}" fill="currentColor"/></svg>`
}
const logo=`<h1 aria-label="Luck be a Landlord">${pixel('LUCK BE A')}${pixel('LANDLORD')}</h1>`
// Screen modes. Full screen hides the browser bars where the browser allows it.
// Landscape mode turns the game sideways: the browser's orientation lock where
// it exists, otherwise the page itself is drawn rotated so a phone with the
// rotation lock on still plays across. One layout serves both.
let turnMode=false,locked=false,screenBusy=false
const nativeFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
const canFull=()=>!!(root.requestFullscreen||root.webkitRequestFullscreen)&&document.fullscreenEnabled!==false&&document.webkitFullscreenEnabled!==false
const handheld=()=>matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<=500
function screenButtons(){
 const full=nativeFull()
 return (canFull()?`<button data-a="full" class="scr" aria-pressed="${full}" aria-label="${full?'전체화면 종료':'전체화면'}">${full?'⤡':'⛶'}<span class="long"> ${full?'창 모드':'전체화면'}</span></button>`:'')+
  (handheld()?`<button data-a="turn" class="scr" aria-pressed="${turnMode}" aria-label="${turnMode?'가로 모드 끄기':'가로 모드'}">⟲<span class="long"> ${turnMode?'세로로':'가로'}</span></button>`:'')
}
function fit(){
 const turned=turnMode&&!home&&innerHeight>innerWidth
 const w=turned?innerHeight:innerWidth,h=turned?innerWidth:innerHeight
 root.classList.toggle('turned',turned)
 root.classList.toggle('land',!home&&w>=560&&h<=500&&w>h)
 root.classList.toggle('fullscreen',nativeFull())
 root.style.setProperty('--vw',w+'px');root.style.setProperty('--vh',h+'px')
 document.body.dataset.screen=turned?'turned':''
}
async function enterFull(){
 const request=root.requestFullscreen||root.webkitRequestFullscreen
 try{await request.call(root,{navigationUI:'hide'})}catch{}
}
async function leaveFull(){
 const exit=document.exitFullscreen||document.webkitExitFullscreen
 if(nativeFull())try{await exit.call(document)}catch{}
}
async function screenMode(a){
 if(screenBusy)return
 screenBusy=true
 try{
  if(a==='full'){
   if(nativeFull()){if(locked)turnMode=locked=false;await leaveFull()}
   else if(canFull())await enterFull()
  }else if(turnMode){
   turnMode=false
   if(locked){locked=false;try{screen.orientation.unlock()}catch{}}
  }else{
   turnMode=true
   if(canFull()&&!nativeFull())await enterFull()
   try{await screen.orientation.lock('landscape');locked=true}catch{/* Drawn rotated instead */}
  }
 }finally{screenBusy=false;fit();render();buzz(10)}
}
function nav(){
 return `<header>${home?'<a href="index.html#roguelike">‹ 카드 로그라이크</a>':btn('home','‹ 메뉴')}<div class="tools">${screenButtons()}${btn('guide','<span class="long">게임 </span>방법')}${btn('book','도감')}${btn('settings','설정')}</div></header>`
}
function title(){
 return `<section class="title"><div class="titleBox">${logo}<h2>집주인이 너무해</h2>
 <div class="menu">${g?btn('resume',g.phase==='lost'?'지난 결과 보기':`이어하기 <span>${g.floor}층 · ${g.paid+1}회차</span>`,'','mint'):''}
 ${btn('new','새 게임 <b>▶</b>','',g?'purple':'coral')}
 ${btn('records','기록 및 층별 규칙','','flat')}
 ${storage?btn('accountPanel','<span data-sync role="status"></span> · '+(storage.owner?'계정':'로그인'),'','cloudButton'):'<small>오프라인 파일 · 이 기기에 저장</small>'}</div></div></section>`
}
function card(d,kind){
 return `<span class="grade r${d.r}">${kind==='ess'?'정수':tiers[d.r]}</span><b>${d.name}</b>${kind==='symbol'?`<em>${coin}${['die','five','wild'].includes(d.id)?'?':d.v}</em>`:''}<span class="desc">${d.desc||'등장할 때 기본 금액을 지급합니다.'}</span>`
}
function tile(x,i){
 if(g.phase==='swap')return btn('swap',x?icon(S[x.k].icon):'<span aria-label="빈칸">◇</span>',i,'cell '+(g.selected===i?'selected':''))
 if(!x&&g.emptyPay?.[i])return `<span class="cell blank" aria-label="빈칸 수익"><b>+${g.emptyPay[i]}</b></span>`
 if(!x)return `<span class="cell blank" style="--col:${i%5}" aria-hidden="true"></span>`
 return `<button class="cell ${x.gone?'gone':''}" style="--col:${i%5}" data-a="cell" data-v="${i}" aria-label="${S[x.k].name} ${x.pay??''} 상세" title="${S[x.k].name} · ${S[x.k].desc||S[x.k].v+'코인'}">${icon(S[x.k].icon)}${x.arrow?'<strong>'+x.arrow+'</strong>':''}${x.pay!=null?`<b class="${x.pay<0?'negative':''}">${sign(x.pay)}</b>`:''}</button>`
}
function ledger(){
 const cash=previewCash??g.cash,rent=due(g),pct=Math.min(100,Math.max(0,cash/rent*100))
 return `<aside class="ledger panel"><div class="floor">${g.floor}층 <small>${g.endless?'ENDLESS':g.boss?'BOSS':'RENT '+(g.paid+1)+' / 12'}</small></div>
 <div class="cash">${tag('보유 코인')}<strong>${coin}${fmt(cash)}</strong></div>
 <div class="due">${row(freeRent(g)?'월세 면제':'다음 월세',freeRent(g)?'∞':fmt(rent))}<div class="meter"><i style="width:${pct}%"></i></div><span>${freeRent(g)?'집주인 격퇴':cash>=rent?'납부 가능':fmt(rent-cash)+'코인 부족'}</span></div>
 <div class="left">${tag(freeRent(g)?'보상까지':'남은 스핀')}<strong>${g.left}</strong></div>
 <div class="ledgerButtons">${btn('bag',`보관함 <b>${g.bag.length}</b>`)}${btn('mail','우편<span class="long"> · 월세표</span>') }${btn('log','<span class="long">정산 </span>내역')}</div>
 <div class="tokens">${row('다시 뽑기',g.reroll)}${row('제거',g.remove)}${g.essOK?row('정수',g.tokens):''}</div></aside>`
}
function action(){
 const p=g.phase
 if(busy)return `<div class="stageStep"></div><h2 class="stageTitle"></h2><div class="stageArt"></div><p class="stageCaption"></p><div class="track"><i></i></div><div class="transport">${btn('backFrame','◀ 이전')}${btn('nextFrame','다음 ▶')}</div><small>Space · 연출 건너뛰기</small>`
 if(p==='swap')return `<h2>정산 전 배치</h2>${g.canOil?'<p>기름통으로 다시 돌릴 열을 고르세요. 남은 횟수 '+(g.oilLeft||1)+'회. 새 심볼의 지급액이 두 배가 됩니다.</p><div class="columns">'+[0,1,2,3,4].map(i=>btn('respin',(i+1)+'열',i)).join('')+'</div>':''}${g.canSwap!==false?'<p>교환할 두 칸을 차례로 누르세요. 같은 칸을 다시 누르면 선택을 취소합니다.</p>':''}${btn('settle','현재 배치로 정산','','mint')}`
 if(p==='spin')return `<div class="ready">${tag('SPIN  /  '+String(g.turn+1).padStart(3,'0'))}<h2>${g.turn?'다음 스핀':'첫 월세 계약'}</h2><p>${g.turn?(!freeRent(g)&&g.left>0&&due(g)>g.cash?(g.left===1?'마지막 스핀 · ':'')+'월세까지 스핀당 평균 '+fmt(Math.ceil((due(g)-g.cash)/g.left))+'코인 순수익이 필요합니다.':'심볼을 누르면 효과와 지난 지급액을 볼 수 있습니다.'):'5스핀 안에 25코인을 모으세요. 스핀마다 심볼 하나를 추가하거나 건너뛸 수 있습니다.'}</p></div>${btn('spin','돌리기 <em>−1 '+coin+'</em>','','coral spin')}<div class="hint">Space · 스핀</div>${!freeRent(g)&&g.left===1&&has(g,'pillow')?btn('rest','마지막 스핀 생략 · 희귀 보장'):''}${!freeRent(g)&&g.left===2&&active(g,'pillow')?btn('rest','2스핀 생략 · 전설 보장','ess'):''}`
 if(p==='rent'){
  const short=due(g)-g.cash
  return `${icon(117)}<h2>월세 납부일</h2><p>${fmt(due(g))}코인을 내세요. ${short>0?(has(g,'insurance')?'임대 보험으로 차액을 냅니다.':fmt(short)+'코인이 모자랍니다. 보관함에서 쓸 수 있는 아이템을 확인하세요.'):'남은 코인은 다음 회차로 이월됩니다.'}</p>${['bank','jar','coffee','deal'].filter(k=>usable(g,k)).map(k=>btn('item',I[k].name+' 사용',k)).join('')}${btn('pay',short>0&&!has(g,'insurance')?'퇴거 확인':'월세 내기','','coral')}`
 }
 if(p==='won'||p==='lost')return `${window.RogueStage?.art(p==='won')||icon(p==='won'?126:117)}<h2>${p==='won'?'계약 완료!':g.endless?'무한 모드 종료':'퇴거 통지'}</h2><p>${g.floor}층 · 월세 ${g.paid}회 납부<br>최고 스핀 ${fmt(g.best)}코인<br>${p==='won'?'도전 가능 층 · '+data.max+'층까지':g.reason||'미납액 '+fmt(Math.max(0,due(g)-g.cash))+'코인'}</p>${p==='won'?btn('endless',g.defeated?'무한 모드 · 월세 면제':'무한 모드 계속','','mint')+(g.defeated?btn('endless','월세를 계속 내며 도전','classic'):''):''}${btn('new','새 게임','','coral')}${btn('home','메뉴로')}`
 const kind=labels[p]
 return `<div class="pickhead"><h2>${kind} 선택</h2><small>보관함 ${g.bag.length}개</small>${peek&&focus?'<span class="focusNote" role="status"></span>':''}${btn('peek',peek?(focus?'선택지 ▴':'선택지 열기 ▴'):'슬롯 보기 ▾','','flat peekBtn')}</div>
 <div class="pickHint">위쪽을 누르면 선택 · 아래쪽을 누르면 조합 상세</div><div class="touchHint">카드를 누르면 추가 · ⓘ 줄을 누르면 조합 상세</div>
 ${g.current.bonus?'<small>월세 납부 보상 · 등급 보장</small>':''}
 <div class="choices">${choiceCards(g,icon)}</div>
 <div class="picktools">${p==='symbol'?btn('reroll','다시 뽑기 '+g.reroll+(tokenCost(g,'reroll')>1?' (−2)':''),'','',g.reroll<tokenCost(g,'reroll')):''}${btn('skip','건너뛰기','','',p==='symbol'&&g.must)}</div>`
}
function offerPlan(){
 if(g.phase!=='symbol'||freeRent(g))return ''
 const gap=due(g)-g.cash
 const pressure=gap<=0?'현재 월세 확보':!g.left?'납부까지 '+fmt(gap)+'코인 부족':
  '남은 '+g.left+'스핀 · 비용 포함 스핀당 평균 '+fmt(Math.ceil(gap/g.left)+1)+'코인 지급 필요'
 const next=g.paid+2,spins=turns(next)+(has(g,'clock')?1:0)
 const target=due(g,next)
 const average=Math.max(0,Math.ceil((target-Math.max(0,-gap))/spins)+1)
 const plan=next>12?'':' · 다음 월세 '+fmt(target)+'코인 / '+spins+'스핀'+
  (next>=6&&next<=9&&gap<=0?' · 지금 납부 가정 시 비용 포함 평균 '+fmt(average)+'코인/스핀 필요. 성장 심볼도 비교하세요.':'')
 return '<p class="guideStatus" data-offer-plan>'+pressure+plan+'</p><p>'+
  (g.left===1?'마지막 스핀입니다. 성장에 여러 번의 발동이 필요한지 확인하세요. ':'')+
  (g.prints.includes('vertical')?'바로 위아래는 인접에서 제외됩니다.':'인접 효과는 대각선을 포함합니다.')+
  ' 보유 조합도 실제 배치에 따라 달라집니다. 생성은 새 심볼 추가, 변신은 기존 심볼 교체입니다. 파괴와 토큰 제거는 구분됩니다.</p>'
}
function summaryLine(){
 const f=g.film,e=f.events.find(x=>x.from!==x.i&&x.value)||f.events.find(x=>x.from!==x.i)||f.events[0]
 return (e?describe(e):'스핀 비용 −1')+'　·　순수익 '+sign(f.total-1)
}
function game(){
 return `<section class="game" data-rent="${g.paid>=9?'late':g.paid>=5?'middle':'early'}">${ledger()}<div class="machine">
 ${g.boss?btn('mail','집주인 HP '+g.boss.hp+' / '+g.boss.max+' · 특약 '+g.prints.length,'','boss'):''}
 <div class="cabinet"><div class="marquee"><span>★</span><div aria-label="Luck be a Landlord">${pixel('LUCK BE A LANDLORD')}</div><span>★</span></div><div class="reelLights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
 <div class="grid">${busy?'':g.board.map(tile).join('')}</div>
 <div class="ticker" role="status">${busy?'':g.phase==='swap'?'정산 전 배치':g.film?summaryLine():g.turn?'정산 내역에서 지난 스핀을 확인하세요':'첫 월세까지 5스핀 · 목표 25코인'}</div>
 <div class="payout">${tag('이번 지급')}<strong>${coin}${busy||g.phase==='swap'?'…':sign(g.last||0)}</strong>${busy?btn('hold','Ⅱ 멈춤')+btn('finishFX','건너뛰기 ›'):g.film?btn('replay','↻ 다시 보기','','flat'):btn('log','내역 ›','','flat')}</div></div>
 <div class="rack">${btn('bag','아이템 '+g.items.length,'items','flat')}${[...new Set(g.items)].slice(0,8).map(k=>btn('item',icon(I[k].icon),k,'mini '+(has(g,k)?'':'off'))).join('')}${!g.items.length?'<small>월세를 내면 아이템을 고를 수 있습니다.</small>':''}${g.ess.length||g.perks.length?btn('bag','정수 '+(g.ess.length+g.perks.length),'items','flat'):''}</div></div>
 <aside class="action panel ${busy?'playing':''}" aria-live="polite">${action()}${!busy&&g.turn&&g.log.length?`<div class="events">${g.log.slice(-3).join('<br>')}</div>`:''}</aside></section>`
}
function render(){
 if(home||!g)window.RogueStage?.scene?.()
 else window.RogueStage?.scene?.(Math.min(4,Math.floor(g.paid/3)),g.boss?g.boss.hp<=g.boss.max/2:g.left<=1&&g.cash<due(g),!!g.boss||g.paid>=9&&!g.won,g.phase==='lost'?-1:g.phase==='won'?1:0)
 document.body.classList.toggle('home',home)
 fit()
 const offers=!home&&!busy&&g?.offers.length?g.phase+g.turn+g.paid+g.offers.join():''
 // A finger that lands twice on the spin button must not take the card that
 // appears under it. New choices accept taps only after a short pause.
 if(offers!==shownOffers){armedAt=performance.now();peek=false;focus=null}
 shownOffers=offers
 document.body.classList.toggle('picking',!!offers)
 document.body.classList.toggle('peeking',!!offers&&peek)
 document.body.dataset.phase=!home&&!busy&&g?g.phase:''
 closeTip()
 app.innerHTML=nav()+(home?title():game())
 syncNotice()
 if(focus)showPartners()
 if(busy)for(const el of app.querySelectorAll('header,.ledger,.rack,.boss'))el.inert=true
}
function dialog(title,html,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML=`<div class="bar"><h2 id="heading">${title}</h2>${btn('close','닫기 ×','','flat')}</div><div class="content">${html}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 if(storage)for(const el of modal.querySelectorAll('[data-sync]'))el.textContent=[storage.owner,storage.status].filter(Boolean).join(' · ')
}
function setup(){
 dialog('새 계약',`<div class="floorpick">${btn('down','−','','',floor===1)}<strong>${floor}층</strong>${btn('up','+','','',floor>=data.max)}</div><p>${floors.slice(0,floor).join(' · ')}</p>
 <p>12번 월세를 내면 다음 층이 열립니다. ${floor>=10||data.wins>=10||data.max>=11?'이번 계약에는 집주인전이 있습니다.':''}</p>
 ${g&&!['won','lost'].includes(g.phase)?'<p class="warn">시작하면 진행 중인 계약을 덮어씁니다.</p>':''}
 ${btn('start','계약 시작 ▶','','coral full')}`)
}
// Keep browsing local to the dialog. Following a link must never grant an
// offer, consume a token or mark an entry as acquired.
let trail=[],view=null
const emptyRun={...fresh(1,1),bag:[]}
const inventory=()=>g||emptyRun
const groupNames={all:'전체',...labels}
function remember(){
 if(!view||!modal.querySelector('.library'))return
 view.scroll=modal.scrollTop
 view.open=[...modal.querySelectorAll('details[open]')].map(el=>el.dataset.group)
 const el=document.activeElement
 view.focus=el?.dataset.a?[el.dataset.a,el.dataset.v]:null
}
function visit(next,push=false){
 if(push&&view&&modal.querySelector('.library')){remember();trail.push(view)}
 else trail=[]
 view=next
 paintLibrary()
}
function paintLibrary(){
 const title=view.page==='book'?'도감':view.page==='bag'?'보관함':'효과와 조합'
 const html=view.page==='book'?catalog():view.page==='bag'?shelves():profile()
 dialog(title,'<div class="library">'+html+'</div>',true)
 const bar=modal.querySelector('.bar')
 if(trail.length)bar.insertAdjacentHTML('afterbegin',btn('backLink','‹ 이전','','flat'))
 if(view.page==='book'){
  const input=modal.querySelector('#search')
  input.value=view.query||''
  input.oninput=()=>{view.query=input.value;fillCatalog()}
  fillCatalog()
 }
 for(const el of modal.querySelectorAll('details'))if(view.open?.includes(el.dataset.group))el.open=true
 const focus=[...modal.querySelectorAll('button')].find(b=>b.dataset.a===view.focus?.[0]&&b.dataset.v===view.focus?.[1])
 ;(focus||bar.querySelector('button')).focus({preventScroll:true})
 modal.scrollTop=view.scroll||0
}
function badge(state){
 return '<span class="stock '+(state.owned?'have':'lack')+(state.off?' disabledEffect':'')+'">'+state.label+'</span>'
}
function libraryTile(a,v,kind,k,sub='',state=ownership(inventory(),kind,k),extra=''){
 const d=db[kind][k]
 return btn(a,icon(d.icon)+'<span class="tileBody"><small>'+labels[kind]+' · '+(kind==='ess'?'소모 효과':tiers[d.r])+'</small><b>'+d.name+'</b>'+badge(state)+(sub?'<span class="tileNote">'+sub+'</span>':'')+'</span><span aria-hidden="true" class="chev">›</span>',v,'detail atlasTile r'+d.r+(state.owned?' owned':' missing')+' '+extra)
}
function bag(items=false){visit({page:'bag',items})}
function shelves(){
 const items=view.items
 const tabs='<div class="tabs">'+btn('bag','심볼 '+g.bag.length,'',items?'':'purple')+btn('bag','아이템 · 정수 '+(g.items.length+g.ess.length),'items',items?'purple':'')+'</div>'
 const grid=(html,empty)=>html?'<div class="atlasGrid">'+html+'</div>':'<p class="emptyShelf">'+empty+'</p>'
 const hint='<p class="shelfHint">아이콘을 눌러 보유 조합과 더 모을 대상을 확인하세요.</p>'
 const history=t=>Object.entries(t).map(([k,n])=>btn('related',icon(S[k].icon)+S[k].name+' '+n+'개','symbol/'+k,'past')).join('')||'없음'
 if(!items)return tabs+hint+row('제거 토큰',g.remove+'개')+grid([...g.bag].sort((a,b)=>S[b.k].r-S[a.k].r||a.k.localeCompare(b.k)).map(s=>libraryTile('detail',s.id,'symbol',s.k,'등장 '+s.age+'회'+(s.plus?' · 영구 '+sign(s.plus):'')+(s.mult?' · ×'+s.mult:''))).join(''),'보유 심볼이 없습니다.')+'<details data-group="past"><summary>파괴·제거 기록</summary><h3>파괴됨</h3>'+history(g.lost)+'<h3>제거됨</h3>'+history(g.removed)+'</details>'
 const equipment=[...new Set(g.items)].map(k=>libraryTile('item',k,'item',k,I[k].active?'직접 사용':'지속 효과')).join('')
 const ess=[...new Set([...g.ess.map(e=>e.k),...g.perks])].map(k=>{
  const live=g.ess.some(e=>e.k===k)
  return '<div class="essSlot">'+libraryTile('essInfo',k,'ess',k,E[k].desc)+(live?btn('toggleEss',active(g,k)?'효과 끄기':'효과 켜기',k,'quickSwitch',g.prints.includes('toggle')):'')+'</div>'
 }).join('')
 return tabs+hint+'<h3>아이템</h3>'+grid(equipment,'보유 아이템이 없습니다.')+'<h3>정수와 영구 효과</h3>'+row('다음 납부 시 정수 선택',g.tokens+'회')+grid(ess,'보유 정수와 영구 효과가 없습니다.')+'<p>행운의 7 · '+g.sevens+'/3</p>'
}
function book(){visit({page:'book',tab,filter:'all',query:''})}
function catalog(){
 return '<div class="tabs">'+Object.keys(db).map(k=>btn('tab',labels[k]+' '+Object.keys(db[k]).length,k,k===view.tab?'purple':'')).join('')+'</div>'+
 '<input id="search" type="search" placeholder="이름, 영문명, 등급 또는 효과 검색" aria-label="도감 검색">'+
 '<div class="tabs filters">'+Object.entries({all:'전체',held:'보유',missing:'미보유'}).map(([id,name])=>btn('stockFilter',name,id,view.filter===id?'mint':'')).join('')+'</div>'+
 '<p class="shelfHint">'+(g?'현재 계약의 보유 상태입니다. 지난 계약의 획득 기록은 별도로 표시됩니다.':'진행 중인 계약이 없어 모두 미보유로 표시합니다.')+'</p><div id="entries"></div>'
}
function fillCatalog(){
 const t=view.tab,q=(view.query||'').trim().toLowerCase(),run=inventory()
 const rows=Object.values(db[t]).filter(d=>(d.name+' '+d.en+' '+d.desc+' '+tiers[d.r]).toLowerCase().includes(q)).sort((a,b)=>a.r-b.r||a.name.localeCompare(b.name,'ko')).flatMap(d=>{
  const state=ownership(run,t,d.id)
  if(view.filter!=='all'&&state.owned!==(view.filter==='held'))return []
  const seen=data.seen.includes(({symbol:'',item:'i',ess:'e'}[t])+d.id)
  const note=(seen&&!state.owned?'획득 기록 있음 · ':'')+(t==='symbol'?'기본 '+(['die','five','wild'].includes(d.id)?'변동':d.v+'코인')+' · ':'')+(d.desc||'관련 조합 보기')
  return [libraryTile('related',t+'/'+d.id,t,d.id,note,state)]
 })
 modal.querySelector('#entries').innerHTML='<div class="resultCount">'+labels[t]+' '+rows.length+'종</div><div class="atlasGrid">'+rows.join('')+'</div>'+(rows.length?'':'<p>조건에 맞는 항목이 없습니다.</p>')
}
function removalPreview(g,s){
 if(s.k==='dud')return '<p>이 심볼은 토큰으로 제거할 수 없습니다.</p>'
 const cost=tokenCost(g,'remove'),left=g.remove-cost
 if(!removable(g,s))return '<p data-removal>제거 토큰 '+g.remove+'개 · '+(left<0?(-left)+'개 부족':'현재 제거 불가')+'</p>'
 const {counts,held}=guideFor(g,'symbol',s.k)
 const partners=held.filter(t=>t.k!==s.k).map(t=>S[t.k].name)
 const copies=counts[s.k]-1
 return '<p data-removal>제거 후 토큰 '+left+'개 · 보관함 '+(g.bag.length-1)+'개<br>'+
  (copies?'같은 심볼 '+copies+'개 남음':'마지막 1개 제거')+
  (partners.length?' · 관련 심볼 '+partners.slice(0,3).join(', ')+(partners.length>3?' 외 '+(partners.length-3)+'종':''):'')+'</p>'
}
function details(x,board=false){visit({page:'profile',kind:'symbol',k:x.k,id:x.id,board:board?g.board.indexOf(x):-1},!board)}
function itemInfo(k){visit({page:'profile',kind:'item',k,manage:true},true)}
function controls(){
 const {kind,k,id,board,manage}=view
 if(kind==='symbol'&&id!=null){
  const s=g.bag.find(b=>b.id===id),x=g.board[board]
  return '<details data-group="stats" '+(board>=0?'open':'')+'><summary>개별 기록과 지급 내역</summary>'+
   (s?row('등장 횟수',s.age)+row('영구 추가',sign(s.plus))+(s.mult?row('영구 배율','×'+s.mult):'')+(s.k==='dud'?row('소멸까지',33-s.hits+'스핀'):'')+(s.k==='bulb'?row('강화 횟수',s.hits):''):'<p>보관함에서 사라진 심볼입니다.</p>')+
   (x?.pay!=null?row('지난 지급액',sign(x.pay))+(g.film?.paid.filter(t=>t.i===board&&t.k===k).slice(-1).map(t=>'<p class="equation">'+formula(t)+'</p>').join('')||'')+'<p>'+x.notes.join('<br>')+'</p>':'')+'</details>'+
   (s?removalPreview(g,s)+btn('remove','이 심볼 제거 · 토큰 '+tokenCost(g,'remove')+'개',s.id,'coral full',!removable(g,s)):'')
 }
 if(!manage)return ''
 if(kind==='ess'){
  const live=g.ess.filter(e=>e.k===k)
  return live.map(e=>row('보유 '+e.age+'스핀','누적 '+(e.n||0)+'회 · 발동 '+(e.uses||0)+'회')).join('')+(live.length?btn('toggleEss',active(g,k)?'효과 끄기':'효과 켜기',k,'full',g.prints.includes('toggle')):'')
 }
 return (['bank','jar'].includes(k)?row('먼저 얻은 순서로 출금',[g[k]||0,...reserves(g,k).map(x=>x.saved)].map(n=>Math.floor(n*(k==='bank'?2.5:3))).join(' / ')):'')+(['carton','tank'].includes(k)?row('보관 수',g[k+'Count']||0):'')+row('활성 스핀',ages(g,k).join(' / '))+itemClock(k)+
  (I[k].active?btn('use','사용하고 소모',k,'coral full',!usable(g,k)):'')+btn('toggle',has(g,k)?'효과 끄기':'효과 켜기',k,'full',g.prints.includes('toggle'))
}
function profile(){
 const {kind,k,filter='all'}=view,m=collectionGuide(inventory(),kind,k)
 const pay=kind==='symbol'?' · 기본 '+(['die','five','wild'].includes(k)?'지급 변동':m.d.v+'코인'):''
 const hero='<div class="guideHero r'+m.r+'"><span class="portrait">'+icon(m.d.icon)+'</span><div><small>'+kindName(m)+pay+'</small><b>'+m.d.name+'</b><small>'+m.d.en+'</small>'+badge(m.state)+'</div></div>'
 const status=g&&m.status?'<p class="guideStatus">'+m.status+'</p>':''
 const meter=g&&m.progress&&!(m.state.perk&&!m.state.n)?'<span class="needBar"><i style="width:'+Math.min(100,100*m.progress.n/m.progress.need)+'%"></i></span>':''
 const warning=g&&m.warning?'<p class="caution">'+m.warning+'</p>':''
 const modes=Object.keys(groupNames).filter(t=>t==='all'||m.entries.some(x=>x.kind===t))
 const tabs=modes.length>2?'<div class="tabs filters">'+modes.map(t=>btn('linkFilter',groupNames[t],t,filter===t?'mint':'')).join('')+'</div>':''
 const visible=m.entries.filter(x=>filter==='all'||x.kind===filter)
 function section(owned){
  const rows=visible.filter(x=>x.owned===owned)
  const cards=rows.map(x=>libraryTile('related',x.kind+'/'+x.k,x.kind,x.k,rich(x.why.join(' / ')),x,x.warning?'risk':''))
  const key=owned?'held':'missing'
  return '<section class="relatedGroup '+key+'"><h3>'+(owned?'보유 중':'미보유')+' <small>'+rows.length+'종</small></h3>'+
   (cards.length?'<div class="atlasGrid">'+cards.slice(0,6).join('')+'</div>':owned?'<p class="emptyShelf">현재 보유한 관련 대상이 없습니다.</p>':'<p class="emptyShelf">추가로 표시할 대상이 없습니다.</p>')+
   (cards.length>6?'<details data-group="'+key+'"><summary>나머지 '+(cards.length-6)+'종 보기</summary><div class="atlasGrid">'+cards.slice(6).join('')+'</div></details>':'')+'</section>'
 }
 const help='<p class="shelfHint">아이콘을 눌러 조합을 이어서 살펴보세요. 보유 수량은 보관함 전체 기준이며 실제 발동은 배치와 조건에 따라 달라집니다.</p>'
 const links=m.entries.length?'<h3 class="linkTitle">관련 조합</h3>'+help+tabs+section(true)+section(false):'<p class="emptyShelf">따로 표시할 관련 대상이 없습니다. 위의 효과와 발동 조건을 확인하세요.</p>'
 return hero+'<p class="guideRule">'+rich(m.desc)+'</p>'+warning+status+meter+controls()+links+
  (g&&!home&&!trail.length?btn('bag','보관함 열기',kind==='symbol'?'':'items','full'):'')
}
function refreshLibrary(){
 remember()
 save();render();paintLibrary()
}
function itemClock(k){
 const clocks=ages(g,k)
 const wait={map:20,blackSuits:7,redSuits:7}[k]
 const cycle={oilCan:5,telescope:3,protractor:3,washer:12,boxToken:10,recycler:4,lefty:10,credit:7,mirror:7,frozen:2}[k]
 if(!has(g,k))return row('효과','꺼짐')
 if(wait)return row('먼저 얻은 순서로 사용',clocks.map(age=>age>=wait?'지금':(wait-age)+'스핀 후').join(' / '))
 if(cycle)return row('다음 발동',(['telescope','protractor'].includes(k)?clocks.slice(0,1):clocks).map(age=>(cycle-age%cycle)+'스핀 후').join(' / '))
 return ''
}
function oddsView(){
 if(!g)return ''
 const odds=item=>distribution(g,0,item).map((p,i)=>row(tiers[i],Number(p.toFixed(4))+'%')).join('')
 return '<h3>이번 등급 추첨</h3><p>마지막 정산의 행운과 현재 납부 횟수를 적용한 기본 분포입니다. 등급 보장, 지정 후보와 남은 종류에 따라 실제 선택지는 달라집니다.</p><h4>심볼</h4>'+odds(false)+'<h4>아이템</h4>'+odds(true)
}
function receipt(){
 const f=g.film
 if(!f)return null
 const leader=window.rogueReview?.('landlord',{paid:f.paid,names:S})
 const entries=f.events.map(e=>'<div class="effectRow">'+icon(S[e.source].icon)+(e.source!==e.k||e.from!==e.i?' → '+icon(S[e.k].icon):'')+'<span>'+describe(e)+'</span></div>').join('')
 const rows=f.paid.map(x=>'<div class="receiptRow">'+icon(S[x.k].icon)+'<div><b>'+S[x.k].name+(x.gone?' · 사라짐':'')+'</b><small>'+(x.i%5+1)+'열 '+(Math.floor(x.i/5)+1)+'행</small></div><strong>'+formula(x)+'</strong></div>').join('')
 const empty=f.empty.reduce((a,b)=>a+b,0),remaining=f.misc-f.other.reduce((n,x)=>n+x.n,0)
 return '<div class="balance">'+row('총 지급',sign(f.total))+row('스핀 비용','−1')+row('순수익',sign(f.total-1))+'</div>'+btn('replay','↻ 한 단계씩 다시 보기','','mint full')+
  (leader?'<p>'+leader+'</p>':'')+(entries?'<h3>발동 순서</h3>'+entries:'')+'<h3>심볼별 계산</h3><p>같은 칸이 교체되면 교체 전 심볼의 지급액도 포함합니다.</p>'+rows+
  (empty?row('빈칸',sign(empty)):'')+f.other.map(x=>row(x.name,sign(x.n))).join('')+(remaining?row('기타 효과',sign(remaining)):'')+
  (g.log.length?'<details><summary>전체 기록</summary><p>'+g.log.join('<br>')+'</p></details>':'')
}
function show(a,v){
 switch(a){
 case 'accountPanel':accountPanel();break
 case 'account':modal.close();Wallet.open();break
 case 'syncNow':storage.sync();break
 case 'resolveSave':storage.resolve(v==='local');break
 case 'restoreSave':dialog('백업 복원','<p>현재 기록을 백업하고 선택한 기록을 서버와 동기화합니다.</p>'+btn('restoreConfirmed','이 기록 복원',v,'coral full'));break
 case 'restoreConfirmed':storage.restore(v);break
 case 'close':modal.close();break
 case 'new':floor=g?.floor||data.max;setup();break
 case 'down':floor=Math.max(1,floor-1);setup();break
 case 'up':floor=Math.min(data.max,floor+1);setup();break
 case 'bag':bag(v==='items');break
 case 'cell':details(g.board[+v],true);break
 case 'detail':details(g.bag.find(x=>x.id===+v));break
 case 'item':itemInfo(v);break
 case 'inspect':if(g.offers.includes(v))dialog('효과와 조합',offerPlan()+guideHTML(g,g.phase,v,icon),true);break
 case 'essInfo':visit({page:'profile',kind:'ess',k:v,manage:true},true);break
 case 'related':{const [kind,k]=v.split('/');visit({page:'profile',kind,k},true);break}
 case 'backLink':if(trail.length){view=trail.pop();paintLibrary()}break
 case 'stockFilter':view.filter=v;view.scroll=0;paintLibrary();break
 case 'linkFilter':{
  const top=modal.querySelector('.linkTitle').getBoundingClientRect().top
  view.filter=v;view.open=[];view.focus=[a,v];view.scroll=0;paintLibrary()
  modal.scrollTop+=modal.querySelector('.linkTitle').getBoundingClientRect().top-top
  break
 }
 case 'tab':tab=v;view={page:'book',tab,filter:view.filter,query:''};paintLibrary();break
 case 'book':book();break
 case 'settings':dialog('설정',(storage?btn('accountPanel','계정과 저장 · <span data-sync></span>','','full'):'')+btn('mute','효과음 · '+(data.mute?'꺼짐':'켜짐'),'','full')+btn('speed','이 게임 연출 · '+({1:'기본',2:'2배 빠르게','0.5':'2배 느리게'}[data.speed||1]||(data.speed+'배')),'','full')+btn('fast','빠른 진행 · '+(data.fast?'켜짐':'꺼짐'),'','full')+(navigator.vibrate?btn('haptic','진동 · '+(data.haptic===false?'꺼짐':'켜짐'),'','full'):'')+'<p>매 선택 직후 자동 저장됩니다. 빠른 진행에서는 연출을 생략합니다. 기기의 동작 줄이기 설정도 따릅니다. 정산 내역에서 언제든 한 단계씩 다시 볼 수 있습니다.</p><p>Space로 스핀 또는 연출 건너뛰기 · 좌우 화살표로 정산 단계 이동 · 숫자 1~3으로 선택 · Esc로 창 닫기</p>')
  globalThis.GameSpeed?.mount(modal.querySelector('.content'),{label:'게임 속도',note:'모든 게임에 함께 적용되고 아이디에 저장됩니다. 위의 「이 게임 연출」은 이 게임에서만 그 위에 더해 적용됩니다.',before:modal.querySelector('.content>p')});break
 case 'guide':dialog('게임 방법',`<rogue-lesson data-game="landlord"></rogue-lesson><h3>월세를 12번 내세요</h3><p>1코인으로 슬롯을 돌립니다. 화면에 나온 모든 심볼이 수익을 냅니다. 첫 월세는 5스핀 뒤 25코인입니다. 기한에 돈이 모자라면 퇴거합니다.</p>
 <h3>조합을 만드세요</h3><p>매 스핀 뒤 셋 중 하나를 추가하거나 건너뛰세요. 인접은 대각선을 포함한 주변 8칸입니다. 고양이 옆의 우유는 사라지며 9코인을 더 줍니다. 꽃 옆에 벌과 태양이 있으면 2 × 5배가 됩니다.</p>
 <h3>20칸을 관리하세요</h3><p>보관함에서 무작위로 최대 20개가 등장합니다. 스핀 중 새로 생긴 심볼은 빈칸에 들어가 같은 스핀에 다시 조합될 수 있습니다. 넘치면 일부가 쉬고, 부족하면 빈칸이 생깁니다. 심볼을 눌러 지급 내역과 성장치를 보세요. 파괴와 토큰 제거는 서로 다른 효과를 냅니다.</p>
 <h3>납부 보상과 우편</h3><p>납부 직후 등급 보장 심볼과 아이템을 고릅니다. 세 번째 납부부터 한 번 걸러 토큰을 받습니다. 보유한 정수 토큰은 다음 납부 때 하나당 정수 선택 1회로 교환됩니다. 다시 뽑기는 심볼 후보를 바꾸며, 제거는 보관함에서 씁니다. 소모품은 보관함의 아이템 탭에서 사용하세요.</p>
 <h3>정산 전 조작</h3><p>기름통은 한 열을 다시 돌리고, 교환 장치는 두 칸의 위치를 바꿉니다. 둘 다 있으면 순서를 고를 수 있습니다. 현재 배치로 정산을 누르면 남은 조작을 건너뜁니다. 보관함의 아이템 · 정수 탭에서 효과를 끄거나 진행 상황을 확인하세요.</p>
 <h3>다음 층</h3><p>6층 승리 또는 누적 7승으로 정수가 열립니다. 10층 도전 또는 누적 10승부터는 마지막 월세 뒤 집주인과 대결합니다. 집주인을 이기면 월세가 면제되는 무한 모드와 기존 월세 방식 중 선택할 수 있습니다. 정수는 보관함에서 끄거나 다시 켤 수 있습니다.</p>`);break
 case 'records':dialog('기록 및 층별 규칙',row('승리',data.wins)+row('최고 스핀',fmt(data.best))+row('열린 층',data.max+' / 20')+row('획득한 도감 항목',data.seen.length)+'<p>층별 규칙은 누적되며 같은 항목은 높은 층의 수치를 따릅니다.</p>'+floors.map((s,i)=>row((i+1)+'층',s)).join(''));break
 case 'mail':dialog('우편 · 월세표',(g.boss?'<h3>집주인 특약</h3>'+row('다음 특약',g.boss.threshold>0?'체력 '+Math.floor(g.boss.max*g.boss.threshold/(g.boss.steps||4))+' 이하':'없음')+g.prints.map(k=>'<p>'+fine[k]+'</p>').join(''):'')+g.mail.slice(-8).reverse().map(s=>'<p>'+s+'</p>').join('')+oddsView()+'<h3>월세 일정</h3>'+Array.from({length:Math.max(12,g.paid+1)},(_,i)=>row((i<g.paid?'✓ ':i===g.paid?'▶ ':'')+(i+1)+'회',turns(i+1)+' 기본 스핀 · '+(freeRent(g)&&i>=g.paid?'면제':fmt(due(g,i+1))+'코인'))).join(''));break
 case 'log':if(g.phase==='swap'){tell('위치를 정하면 수익을 계산합니다.');break}if(g.film){dialog('스핀 정산',receipt(),true);break}dialog('스핀 정산',g.turn?row('스핀 비용','−1')+g.board.filter(Boolean).map(x=>row(S[x.k].name+(x.gone?' (사라짐)':''),sign(x.pay))).join('')+(g.replaced||[]).map(x=>row(S[x.k].name+' (교체 전)',sign(x.pay))).join('')+row('그 외 효과',sign(g.extra-(g.replaced||[]).reduce((n,x)=>n+x.pay,0)))+row('총 지급',sign(g.last))+row('순수익',sign(g.last-1))+'<p>'+g.log.join('<br>')+'</p>':'아직 돌리지 않았습니다.');break
 default:return false
 }
 return true
}
function present(columns=[],manual=false){
 buzz(12)
 const settle=g.phase!=='swap',film=g.film
 if(settle&&!film)return
 const landing=settle?film.start:g.board.map(x=>x?.k||null)
 busy=true;previewCash=(film?.cash??g.spinCash??g.cash+1)-1
 modal.close();render()
 control=playback({root:app,film,landing,columns,settle,icon,sign,fmt,tone,manual,reduced:reduced(),speed:data.speed||1,rent:freeRent(g)?0:due(g),finish(){
  busy=false;previewCash=null;control=null;render()
  if(!manual&&g.phase==='won'){chime(true);window.RogueStage?.cue('win','계약 완료','.payout')}
  else if(!manual&&settle&&g.last>=Math.max(25,due(g)/2))window.RogueStage?.cue('combo','+'+fmt(g.last)+' 코인','.payout')
 }})
}
function act(a,v=''){
 if(storage?.conflict&&!['resolveSave','account','syncNow','accountPanel','close'].includes(a)){accountPanel();return}
 if(a==='full'||a==='turn')return screenMode(a)
 if(busy){control?.(a);return}
 if(a==='peek'){peek=!peek;if(!peek)focus=null;render();return}
 if(a==='seeBoard'){
  const same=focus===v&&(peek||!phone())
  focus=same?null:v;peek=!same&&phone();render();return
 }
 if(touch&&['choose','skip','reroll','inspect'].includes(a)&&performance.now()-armedAt<380)return
 if(a==='replay'&&g.film)return present([],true)
 if(show(a,v)){tone(330,.04);return}
 const won=g?.won,wasSwap=g?.phase==='swap',turn=g?.turn
 switch(a){
 case 'home':home=true;break
 case 'resume':home=false;break
 case 'start':g=fresh(floor,crypto.getRandomValues(new Uint32Array(1))[0],data);window.RogueStage?.intro?.();home=false;break
 case 'speed':data.speed=data.speed===2?.5:data.speed===.5?1:2;save();show('settings');return
 case 'mute':case 'fast':data[a]=!data[a];save();show('settings');return
 case 'haptic':data.haptic=data.haptic===false;save();show('settings');buzz(20);return
 case 'spin':if(g.phase!=='spin')return;spin(g);break
 case 'rest':rest(g,v==='ess');break
 case 'respin':respin(g,+v);break
 case 'swap':swap(g,+v);break
 case 'settle':swap(g);break
 case 'choose':choose(g,v);break
 case 'skip':choose(g,null);break
 case 'reroll':reroll(g);break
 case 'pay':pay(g);if(g.phase!=='lost')tell(g.mail.at(-1));break
 case 'endless':endless(g,v==='classic');break
 case 'remove':remove(g,+v);save();render();bag();return
 case 'toggleEss':if(g.prints.includes('toggle'))return;g.off=active(g,v)?[...g.off,'e:'+v]:g.off.filter(k=>k!=='e:'+v);refreshLibrary();return
 case 'toggle':if(g.prints.includes('toggle'))return;g.off=has(g,v)?[...g.off,v]:g.off.filter(k=>k!==v);refreshLibrary();return
 case 'use':use(g,v);break
 default:return
 }
 if(g?.won&&!won){data.wins++;data.max=Math.min(20,Math.max(data.max,g.floor+1));if(data.fast||reduced()||a==='pay'||a==='use')chime(true)}
 else if(a==='pay'&&g.phase!=='lost')chime()
 else tone(a==='spin'?110:440)
 if(['spin','choose','pay'].includes(a))buzz(a==='pay'?[10,40,16]:8)
 modal.close();save()
 const rolled=a==='spin'&&g.turn!==turn,oil=wasSwap&&a==='respin',settled=wasSwap&&g.phase!=='swap'&&['respin','swap','settle'].includes(a)
 if(!data.fast&&!reduced()&&(rolled||oil||settled))return present(rolled?[0,1,2,3,4]:oil?[+v]:[])
 render()
 if(!home&&a==='pay'){
  const failed=g.phase==='lost'
  window.RogueStage?.cue(failed?'loss':g.won?'win':'coin',failed?'월세 미납':g.won?'계약 완료':'월세 납부','.due')
 }else if(!home&&a==='choose')window.RogueStage?.cue('place','','.machine')
 if(!home&&phone())window.scrollTo(0,0)
}
// The last reel layout is a visual reference. Only live inventory IDs count.
function showPartners(){
 const offer=app.querySelector('.offer:has([data-v="'+focus+'"])')
 if(!offer){focus=null;return}
 highlight(offer)
 const n=app.querySelectorAll('.partnerGlow').length,d=db[g.phase]?.[focus]
 for(const el of app.querySelectorAll('.offer'))el.classList.toggle('focused',el===offer)
 const note=app.querySelector('.focusNote')
 if(note)note.innerHTML=icon(d.icon)+(n?'<b>'+n+'칸</b> 조합':'판에 짝 없음')
}
// Phones: a tap on a symbol opens a small note first, a second tap the record.
function closeTip(){
 document.querySelector('.tip')?.remove()
 app.querySelector('.tipped')?.classList.remove('tipped')
 tipCell=-1
}
function showTip(el,i){
 const x=g.board[i]
 closeTip()
 if(!x)return
 const d=S[x.k],tip=document.createElement('div')
 tip.className='tip r'+d.r;tip.setAttribute('role','dialog');tip.setAttribute('aria-label',d.name)
 tip.innerHTML='<span class="portrait">'+icon(d.icon)+'</span><div><small>'+tiers[d.r]+' · 기본 '+(['die','five','wild'].includes(x.k)?'변동':d.v+'코인')+'</small><b>'+d.name+'</b>'+
  '<p>'+rich(d.desc||'등장할 때 기본 금액을 지급합니다.')+'</p>'+(x.pay!=null?'<p class="tipPay">지난 지급 <strong class="'+(x.pay<0?'negative':'')+'">'+sign(x.pay)+'</strong></p>':'')+
  btn('cell','상세 · 성장 기록 ›',i,'tipMore')+'</div>'
 // Inside the game frame: when the page is drawn rotated, the frame is the
 // containing block and its own axes are the ones the player reads.
 app.append(tip)
 const s=el.getBoundingClientRect(),turned=root.classList.contains('turned')
 const r=turned?{left:s.top,right:s.bottom,top:innerWidth-s.right,bottom:innerWidth-s.left,width:s.height}:s
 const W=turned?innerHeight:innerWidth,H=turned?innerWidth:innerHeight,w=tip.offsetWidth,h=tip.offsetHeight
 tip.style.left=Math.max(8,Math.min(W-w-8,r.left+r.width/2-w/2))+'px'
 tip.style.top=(r.bottom+h+8<H?r.bottom+6:Math.max(8,r.top-h-6))+'px'
 el.classList.add('tipped');tipCell=i
}
function highlight(offer){
 const keys=new Set(offer?.dataset.links.split(' ')||[])
 if(!offer&&focus)return showPartners()
 const live=new Set(g?.bag.filter(s=>keys.has(s.k)).map(s=>s.id))
 for(const el of app.querySelectorAll('.grid [data-a=cell]')){
  el.classList.toggle('partnerGlow',live.has(g.board[+el.dataset.v]?.id))
 }
}
for(const [name,enter] of [['pointerover',true],['pointerout',false],['focusin',true],['focusout',false]]){
 app.addEventListener(name,e=>{
  const offer=e.target.closest('.offer')
  if(offer&&!offer.contains(e.relatedTarget))highlight(enter?offer:null)
 })
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]')
 touch=e.pointerType==='touch'
 const quick=b?.dataset.a==='cell'&&b.closest('.grid')&&!busy&&(phone()||matchMedia('(pointer:coarse)').matches)
 if(quick&&tipCell!==+b.dataset.v){showTip(b,+b.dataset.v);touch=false;return}
 if(!e.target.closest('.tip'))closeTip()
 if(b&&!b.disabled)act(b.dataset.a,b.dataset.v)
 else if(busy&&e.target.closest('.grid'))control?.('finishFX')
 // Touching the dimmed slot above the draft sheet folds the sheet away.
 else if(!b&&!busy&&!peek&&document.body.classList.contains('picking')&&e.target.closest('.cabinet,.rack,.ledger'))act('peek')
 touch=false
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&tipCell>=0){closeTip();return}
 if(home||modal.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(busy){
  if(e.code==='Space'||e.key==='Escape'){e.preventDefault();control?.('finishFX')}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();control?.(e.key==='ArrowRight'?'nextFrame':'backFrame')}
  return
 }
 if(e.code==='Space'&&g.phase==='spin'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();act('spin')}
 if(/^[123]$/.test(e.key)&&g.offers[+e.key-1])act('choose',g.offers[+e.key-1])
})
for(const name of ['scroll','resize'])addEventListener(name,()=>{if(tipCell>=0)closeTip()},{passive:true})
let fitted=''
addEventListener('resize',()=>{const was=fitted;fit();fitted=root.className;if(was!==fitted&&!busy)render()},{passive:true})
for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,()=>{
 // Leaving full screen with the browser's own gesture also ends the turned view
 // when the turned view needed full screen for its orientation lock.
 if(!nativeFull()&&locked)turnMode=locked=false
 fit();if(!busy)render()
})
screen.orientation?.addEventListener?.('change',()=>{fit();if(!busy)render()})
fit();fitted=root.className
// Give a returning account its first read before showing the new game button.
// Offline play can continue against the last acknowledged revision.
if(storage?.owner){
 app.textContent='계정 기록을 불러오는 중입니다…'
 await Promise.race([storage.start(),new Promise(done=>setTimeout(done,3500))])
}else storage?.start()
render()
if(bad)tell('저장 데이터를 읽지 못했습니다.')

if(typeof window!=="undefined") window.deskVolume=()=>Number(!data.mute);
