import {months,types,month,kind,label,seasons,floors,relics,upgrades,has,combos,score,weight,tier,tiers,odds,rainHalf,sets,house,opening} from './rh-data.mjs'
import {visibleRaise,canUseCoupon,embargo,goldPreview,rewardChance,profile,upgrade,start,rent,targets,choices,canShake,swap,play,advance,decide,rewards,reward,rollPrice,reroll,buy,next,shopOdds,shake,shakeMonths,bomb,bombMonths,peek,known,moveCup,riders,contract,achievements,syncProgress,lockReason,goGold,upgradePrice} from './rh-game.mjs'
import {unlock,sound,prepareStrike} from './rh-sound.mjs'
import {hwatuPreference,setHwatuPreference} from './hwatu-theme.mjs'
const artMode=()=>p.hwatuArt==='original'?'original':'korean'
const art=n=>n<48&&artMode()==='korean'?'rh-hwatu-korean/'+n+'.webp?v=sheet-1':'art/worldwide/hwatu-classic/'+n+'.webp?v=vivid-1'
const $=s=>document.querySelector(s),app=$('#app'),panel=$('#panel'),key='roguehanafuda-v1'
let p=profile(),failed=false
let account
const saveStatus=document.getElementById('save-status')
let saveFade
function showSaveStatus(){
 if(!account||!saveStatus)return
 saveStatus.hidden=false
 saveStatus.querySelector('span').textContent=account.status
 saveStatus.querySelector('div').hidden=!account.conflict
 // A routine notice (guest, saved, connected) fades after a moment so it does not sit on the
 // hand or the yaku list. Failures, damage and conflicts stay until they change.
 clearTimeout(saveFade)
 if(!account.conflict&&/^(게스트 · 이 기기에 저장|서버 저장 완료|이 파일을 연 기기에 저장|서버 연결됨)/.test(account.status))
  saveFade=setTimeout(()=>{if(!account.conflict)saveStatus.hidden=true},4000)
}
if(location.protocol!=='file:'&&typeof Wallet!=='undefined'){
 const {openSave}=await import('./rh-save.mjs')
 account=openSave(showSaveStatus)
 saveStatus?.querySelectorAll('button').forEach(button=>{
  button.onclick=()=>account.resolve(button.dataset.save==='local')
 })
 showSaveStatus()
}
try{Object.assign(p,account?account.data:JSON.parse(localStorage.getItem(key)||'{}'))}catch{failed=true}
// The common settings gear (account-settings.js) resets this game's record; sound and display settings stay.
globalThis.AccountGameReset={title:'로그 화투',reset:()=>!!account?.reset({...profile(),...Object.fromEntries(['haptic','punch','volume','tone','speed','labels','landscape','hwatuArt'].map(n=>[n,p[n]]))})}
let r=p.run,home=!r,tab='족보',floor=p.floor,guide=p.guide,modal='',busy=false,selected=[],timer,drag,ignore=false
const save=()=>{const before=p.awards.length;syncProgress(p);if(p.awards.length>before)toast('업적 · '+achievements[p.awards.at(-1)]);try{if(account)account.save(p);else localStorage.setItem(key,JSON.stringify(p))}catch{failed=true}}
const btn=(a,t,cl='',off=false)=>`<button data-a="${a}" class="${cl}" ${off?'disabled':''}>${t}</button>`
const fmt=n=>n.toLocaleString('ko-KR')
const gold=n=>`<b class="gold">◉ ${n}냥</b>`
const petal=n=>`<b class="pink">✿ ${n}</b>`
const fx=k=>k&&sound(k,p.tone)
function toast(t,ms=1600){clearTimeout(timer);$('#notice').textContent=t;timer=setTimeout(()=>$('#notice').textContent='',ms)}
// 전체 화면: 지원 브라우저는 Fullscreen API, 터치 기기는 들어갈 때 가로로 고정(설정에서 끔). 홈 화면 앱으로 연 경우엔 버튼 없음.
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement
const fsOk=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
const fullBtn=()=>standalone?'':`<button data-a="full" class="fullBtn${fsEl()?' active':''}" title="전체 화면" aria-label="전체 화면" aria-pressed="${!!fsEl()}">⛶</button>`
async function fullscreen(){
 if(fsEl()){try{screen.orientation?.unlock?.()}catch{}try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}return}
 if(!fsOk)return toast('이 브라우저는 전체 화면을 지원하지 않습니다. 공유 → 홈 화면에 추가로 열면 주소창 없이 가로로 즐길 수 있습니다.',5200)
 const el=document.documentElement
 try{await (el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):el.webkitRequestFullscreen())}catch{return toast('전체 화면을 열지 못했습니다.')}
 if(p.landscape!==false&&matchMedia('(pointer:coarse)').matches)try{await screen.orientation.lock('landscape')}catch{}
}
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>document.querySelectorAll('[data-a=full]').forEach(b=>{b.classList.toggle('active',!!fsEl());b.setAttribute('aria-pressed',!!fsEl())}))
const wait=ms=>new Promise(done=>setTimeout(done,ms))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
// The shared site speed (game-speed.js) multiplies this game's own 진행 속도 (p.speed divides).
const slow=ms=>(globalThis.GameSpeed?GameSpeed.ms(ms):ms)
const duration=ms=>reduced.matches?0:slow(ms)/p.speed
let speedBox
function face(c,mini=false){
 const k=kind(c),m=month(c)
 return `<span class="face k${k}" role="img" aria-label="${label(c)}" title="${label(c)}"><img draggable="false" src="${art(c.n)}" alt="">${!mini&&p.labels&&m?`<b class="num">${m}</b><b class="type">${k===1?'열':types[k]}</b>`:''}${c.seal?`<i class="seal ${c.seal}">${c.seal}</i>`:''}${weight(c,r)>1?`<i class="weight">${types[k]} ×${weight(c,r)}</i>`:''}</span>`
}
const strip=cs=>'<span class="strip">'+cs.map(c=>face(c,true)).join('')+'</span>'
const tile=(c,a,cl='',off=false,tag='')=>`<button class="tile ${cl}" data-id="${c.id}" data-a="${a}" aria-label="${label(c)}" ${off?'disabled':''}>${face(c)}${tag?'<b style="position:absolute;bottom:0;left:0;background:#211c15;color:white;font-size:12px;padding:2px 4px">'+tag+'</b>':''}</button>`
function relicImage(id){
 const index=['basket','vault','rainPlain','eye','purse','light','early','cup','band','month1'].indexOf(id)
 return index>=0&&window.RogueStage?.stamp?.(10+index,'',34)||face({n:relics[id][2]},true)
}
const rel=id=>`<span class="relic">${relicImage(id)}<span><strong>${relics[id][0]}</strong><small>${relics[id][1]}</small></span></span>`
const back=()=>'<a href="index.html#roguelike">← 카드 로그라이크</a>'
function lobby(){
 return `<div class="lobby"><header>${back()}<span class="spacer"></span>${petal(p.petals)}${fullBtn()}${btn('settings','설정')}</header>
 <section class="hero"><div><small>ROGUE HANAFUDA　 /　 花 札</small><h1>로그 화투</h1><p>한 달에 한 판, 열두 달의 집세.<br>같은 월을 맞추고 족보를 키워 큰 판을 노리세요.</p>
 ${r&&!r.end?btn('resume',r.round+'월 이어하기　→','primary wide'):''}
 ${r?.end?btn('resume','직전 계약 결산 보기','wide'):''}
 ${btn('setup','새 계약 시작','wide '+(r&&!r.end?'':'primary'))}
 <div class="line">${btn('petals','꽃잎 강화')}${btn('book','화투 도감')}${btn('help','치는 법')}</div>${btn('lesson:0','화투 입문 · 세 판 연습','wide')}${btn('collection','유물 도감 · 업적 '+p.awards.length+' / 21','wide')}</div></section>
 <footer>최고 ${fmt(p.best)}점　·　완주 ${p.wins}회　·　도전 ${p.floor}층 개방 ${btn('about','제작 정보','quiet')}</footer></div>`
}
const banName=id=>sets.find(x=>x[0]===id)?.[1]||id
const banText=m=>embargo(r,m).map(banName).join(' · ')
const planning=()=>['reward','boss','shop'].includes(r.phase)
const nextMonth=()=>Math.min(r.floor===10?13:12,r.round+Number(planning()))
const shownRows=()=>planning()?combos({...r,won:[],bans:nextMonth()%3===0||nextMonth()===13?embargo(r,nextMonth()):[]}):combos(r)
function forecast(m){
 const end=Math.min(12,Math.ceil(m/3)*3)
 return '<div class="forecast"><b>'+seasons[end/3-1]+' 청구 일정</b>'+[end-2,end-1,end].map(n=>'<div class="spread '+(m===n?'current':'')+'"><span>'+n+'월　'+months[n-1]+'</span><b>'+fmt(rent(r,n))+'점</b></div>').join('')+
 '<strong>'+end+'월 봉쇄　'+banText(m)+'</strong>'+(end===3?'<p>'+(r.springAid?'3월 지원 4점 · ':'')+'봉쇄 달은 면제 불가. 다른 족보를 준비하세요.</p>':'')+(end===12&&r.floor===10?'<p>12월과 같은 조건으로 한 번 더 징수합니다.</p>':'')+'</div>'
}
function incomeView(a){
 const g=a.payout
 if(!g)return ''
 if(a.nagari)return '<p>이번 달 수입은 없습니다.'+(a.forfeited?' 진행 중 받은 '+a.forfeited+'냥도 잃었습니다.':'')+'</p>'
 if(!a.paid)return ''
 return '<section class="ledger"><div class="spread">기본 금액<b>+'+g.base+'냥</b></div><div class="spread">'+r.go+'고 보너스<b>+'+g.bonus+'냥</b></div>'+
 (g.extra?'<div class="spread">유물<b>+'+g.extra+'냥</b></div>':'')+'<div class="spread">이자 · 상한 '+g.cap+'냥<b>+'+g.interest+'냥</b></div><progress max="'+g.cap+'" value="'+Math.min(g.cap,g.balance/5)+'"></progress><small>정산 전 이자 기준액 '+g.balance+'냥 · 5냥마다 1냥</small><div class="spread gold">이번 달 수입<strong>+'+a.income+'냥</strong></div></section>'
}
function displayScore(){
 if(planning()||!r.turn&&r.phase==='hand')return {rows:[],base:0,mult:1,total:0}
 const s=score(r)
 if(r.go&&['hand','resolve','choose'].includes(r.phase)&&s.base===r.prevBase){
  s.total=r.prev;s.mult=r.prev/s.base
 }
 return s
}
function header(){
 const s=displayScore(),m=nextMonth(),season=seasons[Math.min(3,Math.floor((m-1)/3))]
 return `<header class="bar">${btn('home','‹ 홈','quiet')}<b>${season}　${Math.min(12,m)}월${m===13?' 재징수':planning()?' 준비':''}</b><span class="dim desktop" title="${floors.slice(0,r.floor+1).join(' · ')}">${r.floor}층 · ${Math.min(12,m)} / 12</span>
 ${btn('bill','집세 '+fmt(rent(r,m))+'점','bill')}<b class="mobile">${r.go}고 · ${fmt(s.total)}점</b><span class="spacer"></span>${gold(r.gold)}${btn('owned','유물 '+r.relics.length,'desktop')}${btn('help','도움','desktop')}${fullBtn()}${btn('settings','설정')}</header>`
}
function yaku(x){
 const got=x.cards.map(c=>c.n)
 const samples=x.k==null?x.done?x.cards.slice(-6):x.ids.map(n=>({n,dim:!got.includes(n)})):x.cards.length?x.cards.slice(-6):x.ids.slice(0,5).map(n=>({n,dim:true}))
 return btn('yaku:'+x.id,`<span class="spread"><strong>${x.title}</strong><b>${x.ban?'봉쇄':x.locked?'잠김':(!x.done&&x.need-x.count>0&&x.need-x.count<=1?'한 장 더 · ':'')+x.points+'점'}</b></span><span class="spread"><span class="mini">${samples.map(c=>'<span class="'+(c.dim?'dimcard':'')+'">'+face(c,true)+'</span>').join('')}</span><small>${x.redSeals?'적 +'+x.redSeals+' ':''}${x.monthSeals?'월 +'+x.monthSeals+' ':''}Lv.${x.level}<br>${x.count} / ${x.done&&x.nextNeed?x.nextNeed:x.need}</small></span>`,'yaku '+(x.done?'done':x.ban||x.locked?'muted':''))
}
function deck(cs,action='inspect',sel=[]){
 return '<div class="gridcards">'+[...cs].sort((a,b)=>a.n-b.n).map(c=>tile(c,action+':'+c.id,sel.includes(c.id)?'selected':'')).join('')+'</div>'
}
function railContent(t){
 if(t==='족보')return shownRows().sort((a,b)=>Number(b.done)-Number(a.done)||Number(a.locked)-Number(b.locked)).map(yaku).join('')
 if(t==='덱')return '<h3>전체 덱 · '+r.deck.length+'장</h3>'+[...months,'특수패'].map((name,i)=>{const group=r.deck.filter(c=>month(c)===(i+1)%13);return '<section class="deckMonth"><div class="spread"><b>'+(i<12?(i+1)+'월 ':'')+name+'</b><small>'+group.length+'장'+(planning()?'':' · 더미 '+r.stock.filter(c=>month(c)===(i+1)%13).length+'장')+'</small></div>'+deck(group)+'</section>'}).join('')
 return r.relics.map(rel).join('')||'<p>상점에서 유물을 사거나 계절을 마치고 보상을 고르세요.</p>'
}
function rail(){
 const due=rent(r,nextMonth()),s=displayScore(),v=r.phase==='report'?r.report.total:s.total
 return `<aside><div class="meter"><div class="spread">${planning()?'다음 집세':'이번 달 집세'} <strong>${fmt(due)}점</strong></div><progress value="${Math.min(v,due)}" max="${due}"></progress>${btn('bill',Math.min(12,Math.ceil(nextMonth()/3)*3)+'월 봉쇄 · '+banText(nextMonth()),'forecastLink')}${r.go&&['hand','resolve','choose'].includes(r.phase)?'<small>다음 득점 ×'+score(r).mult+' · 나가리 주의</small>':''}<div class="spread"><b>${planning()?0:r.go}고　${s.base} × ${s.mult}</b><strong class="gold">${fmt(v)}점</strong></div></div><div class="tabs">${['족보','덱','유물'].map(t=>btn('tab:'+t,t,t===tab?'active':'')).join('')}</div><div class="scroll">${railContent(tab)}</div></aside>`
}
function handClass(c){
 const a=targets(r,c)
 if(!a.length)return ''
 if(known(r)&&r.floor>=1&&a.length===1&&r.stock[0]&&month(r.stock[0])===month(c)&&!(r.up.guard&&r.hand.length===1))return 'match risk'
 const sets=choices(r,c).length?a.map(t=>[t]):[a]
 const ready=sets.some(t=>score({...r,won:[...r.won,c,...t]}).base>score(r).base)
 return ready?'match ready':'match'
}
const fieldBays=12
let placeCard=null
function syncFieldSlots(played,requested){
 const cards=[...r.field,...r.held],ids=new Set(cards.map(c=>c.id))
 const slots=r.fieldSlotRound===r.round?(r.fieldSlots?.slice()||[]):[]
 for(const c of cards){
  if(slots.includes(c.id))continue
  const vacant=slots.indexOf(null)
  const slot=c.id===played&&requested!=null&&slots[requested]==null
   ?requested:vacant<0?slots.length:vacant
  while(slots.length<slot)slots.push(null)
  slots[slot]=c.id
 }
 r.fieldSlotRound=r.round
 r.fieldSlots=slots.map(id=>ids.has(id)?id:null)
 while(r.fieldSlots.at(-1)===null)r.fieldSlots.pop()
}
const canPlace=c=>month(c)>0&&!targets(r,c).length
function fieldSides(valid,choosing){
 const visible=[...r.field,...r.held],byId=new Map(visible.map(c=>[c.id,c]))
 const available=r.phase==='hand'&&r.hand.some(c=>c.id===placeCard&&canPlace(c))
 const vacancy=available&&!Array.from({length:fieldBays},(_,i)=>r.fieldSlots[i]).some(id=>id==null)
  ?(r.fieldSlots.indexOf(null)<0?r.fieldSlots.length:r.fieldSlots.indexOf(null)):null
 return [0,1].map(side=>'<div class="side">'+Array.from({length:fieldBays/2},(_,i)=>{
  const bay=i*2+side
  const pieces=[]
  for(let slot=bay;slot<r.fieldSlots.length;slot+=fieldBays){
   const c=byId.get(r.fieldSlots[slot]);if(!c)continue
   const sameMonth=visible.filter(t=>month(t)===month(c))
   const green=sameMonth.length>=4&&sameMonth.some(t=>t.seal==='녹')
   const chosen=valid.includes(c),held=r.held.includes(c)
   pieces.push('<div class="field-piece '+(green?'green':'')+'" style="--layer:'+Math.floor(slot/fieldBays)+'">'+tile(c,choosing?'fieldPick:'+c.id:'inspect:'+c.id,chosen?'target':held?'held':'',held||choosing&&!chosen)+'</div>')
  }
  const slot=vacancy!=null&&vacancy%fieldBays===bay?vacancy:bay
  const blank=r.fieldSlots[slot]==null
   ?available?'<button class="field-empty open" data-slot="'+slot+'" data-a="drop:'+slot+'" aria-label="빈자리 '+(slot+1)+'에 내기"></button>':'<span class="field-empty" data-slot="'+slot+'" aria-hidden="true"></span>'
   :''
  return '<div class="pile">'+pieces.join('')+blank+'</div>'
 }).join('')+'</div>')
}
function board(){
 const choosing=r.phase==='choose',valid=choosing?choices(r,r.pending.c):[]
 const [left,right]=fieldSides(valid,choosing)
 const guidance=r.guide&&r.floor===0&&r.round===1&&r.phase==='hand'?['','3월 꽃막을 내면 삼광입니다. 첫 득점 뒤 고 또는 스톱을 고르세요.','고를 했다면 다음 족보가 필요합니다. 8월 보름달을 노려 보세요.','낙장으로 빠진 패는 내 점수에 들어가지 않습니다.'][r.turn]:''
 const placing=r.phase==='hand'&&r.hand.some(c=>c.id===placeCard)
 const hint=(placing?'짝이 없어요. 빛나는 빈자리에 패를 놓으세요.':guidance)|| (choosing?label(r.pending.c)+' · '+valid.map(t=>types[kind(t)]).join(' / ')+' 중 선택':r.guide&&r.floor===0&&r.round===1&&r.turn===0?'금색 밑줄은 짝이 있는 패입니다. 1월 학을 눌러 보세요.':r.log.at(-1))
 const stock=choosing?r.pending.c:known(r)?r.stock[0]:null
 return `<section class="table season${Math.min(3,Math.floor((r.round-1)/3))}">
 <div class="status"><span aria-live="polite" data-hand-hint>${hint}</span><div class="charms">${r.relics.slice(-6).map(id=>btn('owned',face({n:relics[id][2]},true),'charm')).join('')}</div>${r.bans.length?btn('bill',r.bans.map(b=>sets.find(x=>x[0]===b)?.[1]||b).join('·')+' 봉쇄','danger'):''}</div>
 <div class="field">${left}
 <button class="stock" data-a="stock" aria-label="더미 ${r.stock.length}장">${stock?face(stock):'<span class="back">花</span>'}<small>${choosing?'선택 중':'더미 '+r.stock.length}</small></button>
 ${right}</div>
 <div class="captures">${[...types,'낙장'].map((t,i)=>{
 const cs=i===4?r.fallen:r.won.filter(c=>kind(c)===i),x=combos(r).find(x=>x.k===i)
 return btn('pile:'+i,strip(cs.slice(-8))+'<span class="spread">'+t+' <b>'+(x?x.count+' / '+x.need:cs.length)+'</b></span>','tray')
 }).join('')}</div>
 <div class="handbar"><b>${choosing?"가져갈 패 선택 · "+valid.length+"장 중 하나":"내 손패 "+r.hand.length+"장"}</b>${canShake(r)?btn('shake',r.shakeMonth?r.shakeMonth+'월 대기':'흔들기','gold',r.phase!=='hand'):''}${bombMonths(r).length?btn('bomb','폭탄','danger',r.phase!=='hand'):''}${has(r,'eye')||has(r,'scry')?btn('stock','예지'):''}${has(r,'swap')&&!r.turn&&!r.swapped?btn('swap','교환'):''}<span class="spacer"></span>${btn('log','기록','quiet')}${btn('rail:족보','족보','mobile')}${btn('rail:덱','덱','mobile')}${btn('owned','유물','mobile')}</div>
 <div class="hand${choosing?' choosing':''}">${choosing?valid.map(c=>tile(c,'pick:'+c.id,'target',false,types[kind(c)])).join(''):r.hand.map(c=>tile(c,'play:'+c.id,(c.id===placeCard?'selected ':'')+handClass(c),r.phase!=='hand')).join('')}</div></section>`
}
const breakdown=()=>score(r).rows.map(x=>`<div class="spread row">${x.title} ${x.redSeals?'적 +'+x.redSeals:''} ${x.monthSeals?'월 +'+x.monthSeals:''}<b>${x.points}점</b></div>`).join('')+`<p>${score(r).base}점 × ${score(r).mult}배　${r.go}고 ${r.shake?'· 흔들기':''} ${r.doubled?'· 일곱 장':''}</p>`
function decision(){
 const s=score(r),due=rent(r),safe=has(r,'safe')?Math.floor(s.total/2):0
 const outcome=n=>n>=due?'납부 가능':fmt(due-n)+'점 부족 · '+(canUseCoupon(r)?'면제권 사용':'퇴거')
 const atRisk=Math.max(0,r.gold-(r.monthGold??r.gold))
 return `<small>족보 완성　·　손패 ${r.hand.length}장</small>${s.rows.filter(x=>r.newRows.includes(x.id)).map(x=>'<h2>'+x.title+'</h2>'+strip(x.cards)).join('')}${breakdown()}<h2 class="gold">${fmt(s.total)}점 / 집세 ${rent(r)}점</h2>
 <progress max="${rent(r)}" value="${Math.min(s.total,rent(r))}"></progress>
 <div class="goCompare"><span>지금 스톱<b>${s.total>=rent(r)||canUseCoupon(r)?goldPreview(r).total:0}냥</b><small>추가 유물 ${Math.round(100*rewardChance(r.go))}%</small></span>${r.hand.length?'<span>다음 고 성공 시<b>'+goldPreview(r,r.go+1).total+'냥</b><small>추가 유물 '+Math.round(100*rewardChance(r.go+1))+'%</small></span>':''}</div><small>현재 보유금과 납부 성공 기준 · 유물 확률은 자체 조정 · 나가리 시 이번 달 골드 몰수</small>
 <p data-stop-preview>스톱 확정 ${fmt(s.total)}점 · ${outcome(s.total)}</p>
 ${r.hand.length?'<small>공개 패 기준 · '+(visibleRaise(r)?label(visibleRaise(r))+' 조합에서 기본점 상승 가능':'확인된 추가 득점 조합 없음')+' · 뒤집기 결과에 따라 달라집니다.</small>':''}
 ${r.hand.length?'<p>다음 고 보너스 합계 '+goGold(r.go+1)+'냥 · 고를 하면 다음 득점의 배수가 ×'+(s.mult*2*(has(r,'go')&&!r.go?2:1))+'입니다.</p><p data-go-risk>추가 득점 실패 시 '+(has(r,'safe')?'보험 적용 ':'')+fmt(safe)+'점 · '+outcome(safe)+'<br>이번 달 골드 몰수 · 현재 '+fmt(atRisk)+'냥</p>':''}
 <div class="line">${btn('stop',r.hand.length?'스톱 · 정산':'마지막 패 정산','stop')}${r.hand.length?btn('go','고!　×'+(s.mult*2*(has(r,'go')&&!r.go?2:1)),'primary'):''}</div>${btn('look','판 살펴보기','quiet')}`
}
function receipt(){
 const hits={}
 for(const h of r.history)for(const t of h.sets||[])hits[t]=(hits[t]||0)+1
 const top=Object.entries(hits).sort((a,b)=>b[1]-a[1])[0]
 const sum=k=>r.history.reduce((s,h)=>s+(h[k]||0),0)
 return '<section class="receipt"><h3>임대 계약 결산</h3>'+(window.RogueStage?.art(r.report?.win)||'')+(window.rogueReview?.('roguehanafuda',r)||'')+'<div class="stamps">'+Array.from({length:r.floor===10?13:12},(_,i)=>r.history[i]).map((h,i)=>!h?'<b>'+(i===12?'재징수':(i+1)+'월')+'</b>':'<b class="'+(h.coupon?'used':h.paid?'paid':'unpaid')+'">'+(h.coupon?'면제':h.paid?'납부':'미납')+'</b>').join('')+'</div>'+
 [['월 최고 점수',fmt(Math.max(0,...r.history.map(h=>h.total)))+'점'],['최다 족보',top?top[0]+' ×'+top[1]:'없음'],['고 선언',sum('go')+'회'],['획득한 패',sum('captured')+'장'],['상점 구매', (r.buys||0)+'회'],['상점 삭제', (r.removedCards||0)+'장'],['쓴 돈',(r.spentGold||0)+'냥'],['남은 돈',r.gold+'냥'],['경험치',sum('xp')],['꽃잎',r.earned]].map(([k,v])=>'<div class="spread">'+k+'<b>'+v+'</b></div>').join('')+'</section>'
}
// E8: separate a Go with no real choice (stopping meant eviction) from an optional Go, and show its net result.
function goReview(a){
 const f=a.first
 if(!f||!r.go)return ''
 if(!f.pay)return '<p class="goReview forced">강제 고 · 첫 득점 '+fmt(f.total)+'점이 집세 '+rent(r)+'점에 모자라 스톱하면 퇴거였습니다.'+(a.paid&&!a.coupon?' 고 '+r.go+'회로 집세를 채웠습니다.':'')+'</p>'
 const d=a.total-f.total,g=a.income-f.gold
 return '<p class="goReview optional">자발 고 · 첫 득점에서 스톱했다면 '+fmt(f.total)+'점·'+f.gold+'냥 → 실제 '+fmt(a.total)+'점·'+a.income+'냥 <b class="'+(g<0||d<0?'pink':'gold')+'">('+(d>=0?'+':'')+fmt(d)+'점 · '+(g>=0?'+':'')+g+'냥)</b></p>'
}
function report(){
 const a=r.report
 return `<small>${Math.min(12,r.round)}월 정산　·　${r.floor}층</small><h1 class="${a.paid?'gold':'pink'}">${a.win?'열두 달 완주':a.paid?'납부 완료':'퇴거'}</h1>
 ${a.coupon?'<p>집세 면제권을 사용했습니다.</p>':''}<p>경험치 +${a.xp||0} · 다음 꽃잎 ${p.xp}/35</p><progress max="35" value="${p.xp}"></progress>${a.nagari?'<h2>나가리</h2><p>'+(r.go?'마지막 고 직전 '+fmt(r.prev)+'점에서 추가 득점에 실패했습니다.':'손패를 다 쓸 때까지 새 득점이 없었습니다.')+'</p>':''}
 ${goReview(a)}${breakdown()}<h2>${fmt(a.total)}점 / 집세 ${rent(r)}점</h2><p>${gold(a.income)} 획득　·　꽃잎 ${petal(a.petals)} 획득</p>
 ${incomeView(a)}
 ${r.end?receipt():''}${btn(r.end?'home':'reward',r.end?'홈으로':'보상 선택　→','primary wide')}${btn('log','이번 계약 기록','quiet')}`
}
const fortuneNames={copy:'복사',change:'변환',remove:'삭제',적:'적색 인장',금:'금 인장',녹:'녹색 인장',sell:'인장 환금'}
const fortuneCards=i=>r.deck.filter(c=>!r.offers[i].ids||r.offers[i].ids.includes(c.id))
function packHint(o){
 if(o.type==='fortune')return '<small>'+(o.actions||['copy','change','remove']).map(a=>fortuneNames[a]).join(' · ')+'</small>'
 if(['levelPack','openPack'].includes(o.type))return '<small>'+o.ids.map(id=>sets.find(x=>x[0]===id)[1]).join(' · ')+'</small>'
 if(o.type==='pack')return strip(o.cards.map(n=>({n})))
 return ''
}
function shop(){
 const rows=combos(r)
 return `<div class="shop"><small>이번 달 장터　 /　${gold(r.gold)}</small><h2>상점</h2><small>다음 달 ${nextMonth()===13?'재징수':nextMonth()+'월'} · ${Math.min(12,Math.ceil(nextMonth()/3)*3)}월 봉쇄 ${banText(nextMonth())}</small>${btn('odds',tiers.slice(0,3).map((t,i)=>t+' '+shopOdds(r)[i]+'%').join('　'),'quiet')}<div class="products">${r.offers.map((o,i)=>{
 const x=rows.find(x=>x.id===o.id)
 const t=o.type==='relic'?'<small>'+tiers[tier(o.id)]+'</small>'+rel(o.id):o.type==='level'?'<strong>'+x.title+' 강화</strong><small>Lv.'+x.level+' → '+(x.level+(has(r,'level2')?2:1))+' · 기본 점수 상승</small>':({openPack:'새 족보 팩',levelPack:'족보 강화 팩',open:'새 족보 · '+(x?.title||''),pack:'화투 팩 · '+(o.cards?.length||0)+'장 중 선택',fortune:'점괘 팩',녹:'녹색 인장 · 같은 월 네 장까지 낙장 방지',월:'월 인장 · 해당 월 족보 +5점',copy:'패 복제 · 인장도 복사',remove:r.floor>=7?'한 장 제거':'최대 두 장 제거',적:'적색 인장 · 해당 족보 +'+(2+(r.up.red||0))+'점',금:'금 인장 · 획득 시 +'+(2+(r.up.gold||0))+'냥',bonus:'보너스 쌍피 추가'})[o.type]
 return '<div class="offer '+o.type+'">'+btn('buy:'+i,t+packHint(o)+'<div>'+(o.sold?'판매 완료':(o.was?'<del>'+o.was+'냥</del> ':'')+gold(o.price))+'</div>','product',o.sold||r.gold<o.price)+(o.type==='relic'&&!o.sold?btn('pin:'+i,o.pinned?'고정 해제':'다음 상점까지 고정','pin'):'')+'</div>'
 }).join('')}</div><div class="line">${btn('reroll','새로고침 · '+rollPrice(r)+'냥','',r.gold<rollPrice(r))}${btn('next','다음 집세 '+rent(r,r.round+1)+'점　→','primary')}</div></div>`
}
function overlay(){
 if(r.rider==='pending')return '<h2>계약 특약</h2>'+(r.riderOptions||['seed','wayfarer','risk']).map(id=>btn('contract:'+id,riders[id][0]+'<small>'+riders[id][1]+'</small>','wide')).join('')+btn('contract:skip','표준 계약','quiet')
 switch(r.phase){
 case 'cup':return '<h2>국화 술잔</h2><p>피로 옮기면 열끗과 술 족보에 사용할 수 없습니다.</p>'+btn('cup:yes','피로 옮기기','wide')+btn('cup:no','열끗으로 유지','wide primary')+btn('look','판 살펴보기','quiet')
 case 'decision':return decision()
 case 'report':return report()
 case 'reward':return '<h2>이번 달 보상</h2>'+(r.monthly?'<div class="gift"><b>추가 유물 · 패 선택을 마치면 '+(r.passGift?'받지 않음':'자동 획득')+'</b>'+rel(r.monthly)+btn('passGift',r.passGift?'다시 받기':'유물만 사양','quiet')+'</div>':'')+'<p>원하는 패 한 장을 덱에 추가합니다.</p><div class="picks">'+r.options.map(n=>btn('reward:'+n,face({n})+'<small>'+label({n})+'</small>')).join('')+'</div>'+(r.extraReward===false?'':btn('reward:bonus','보너스 '+(r.go>=2?'삼피':'쌍피')+' 추가','wide'))+btn('reward:skip','건너뛰기','quiet')
 case 'boss':return '<h2>계절을 넘긴 보상 · '+(r.bossLeft||1)+'개 선택</h2>'+r.prizes.map(id=>btn('reward:'+id,rel(id),'wide')).join('')+btn('reward:skip','받지 않기','quiet')
 case 'shop':return shop()
 default:return ''
 }
}
let looking=false,throwFrom=null,guardUntil=0
function render(){
 const pos=$('.scroll')?.scrollTop||0
 r=p.run
 if(home||!r)window.RogueStage?.scene?.()
 else window.RogueStage?.scene?.(Math.min(4,Math.floor((r.round-1)/3)),r.go>=3||r.end&&!r.report?.win,r.round%3===0,r.end?(r.report?.win?1:-1):0)
 if(!home)syncFieldSlots()
 const box=!home&&overlay()
 app.innerHTML=(failed?'<div class="warning">저장 공간을 사용할 수 없습니다. 창을 닫으면 기록이 사라질 수 있습니다.</div>':'')+(home?lobby():header()+'<div class="game">'+board()+rail()+'</div>'+(box&&!looking?'<div class="shade"><section class="paper '+r.phase+'">'+box+(planning()?'<div class="mobile planTabs">'+btn('rail:족보','족보')+btn('rail:덱','덱')+btn('owned','유물')+btn('bill','집세표')+'</div>':'')+'</section></div>':looking?btn('return','선택으로 돌아가기','floating primary'):''))
 if($('.scroll'))$('.scroll').scrollTop=pos
}
const allCards=()=>[...(r?.won||[]),...(r?.fallen||[]),...(r?.hand||[]),...(r?.field||[]),...(r?.deck||[]),...Array.from({length:48},(_,n)=>({id:-1-n,n}))]
// Practice runs are isolated from both the active contract and permanent progress.
let lesson=null
function lessonStart(stage){
 const demo=profile(),s=start(demo,0,99)
 const cards=ns=>ns.map(n=>({n,id:n+1}))
 const [hand,field,stock,won]=[
  [[0,4],[2,6],[12,16,20],[]],
  [[0,24],[2,1],[12,16,20],[5,9]],
  [[28,44],[30,46],[14,16,20,25],[0,8]]
 ][stage]
 // In lesson two the player selects the ribbon from two same-month targets.
 Object.assign(s,{hand:cards(hand),field:cards(field),stock:cards(stock),won:cards(won),bans:[],round:stage===2?5:1})
 lesson={demo,stage,done:false,error:''}
}
function lessonPanel(){
 const {demo,stage,done,error}=lesson,s=demo.run,choice=s.phase==='choose',decision=s.phase==='decision'
 const prompt=done?['학과 1월 피를 함께 가져왔습니다. 뒤집은 패와 낙장도 기록에 남습니다.','홍단 세 장을 모았습니다. 스톱으로 집세를 냈습니다.','삼광에서 고를 부른 뒤 사광을 만들어 10점 × 2배로 집세 20점을 냈습니다.'][stage]:
 choice?'1월 두 장 중 홍단을 고르세요.':decision?(stage===1?'홍단이 완성됐습니다. 스톱으로 점수를 확정하세요.':s.go?'사광 완성! 스톱으로 20점을 확정하세요.':'삼광 6점으로는 집세 20점이 부족합니다. 고를 눌러 다음 득점을 두 배로 올리세요.'):
 ['1월 학을 눌러 바닥의 1월 피를 가져오세요.','2월과 3월의 홍단을 이미 모았습니다. 1월 학을 내세요.',s.go?'12월 봉황을 내서 사광을 만드세요.':'광 두 장이 있습니다. 8월 보름달을 내세요.'][stage]
 const row=(a,action)=>'<div class="practice">'+a.map(c=>action?btn(action+':'+c.id,face(c)):face(c)).join('')+'</div>'
 return '<h2>연습 '+(stage+1)+' / 3</h2><small>계약과 기록에 영향을 주지 않습니다.</small><p>'+prompt+'</p>'+(error?'<p class="pink">'+error+'</p>':'')+
 '<h3>획득 · '+score(s).total+'점</h3>'+strip(s.won)+(done?btn(stage<2?'lesson:'+(stage+1):'close',stage<2?'다음 연습':'연습 마치기','wide primary'):
 decision?'<div class="line">'+btn('train:stop','스톱','stop')+btn('train:go','고','primary',!s.hand.length)+'</div>':
 '<h3>바닥</h3>'+row(s.field,choice?'trainPick':'')+'<h3>손패</h3>'+row(s.hand,choice?'':'trainPlay'))+btn('lesson:'+stage,'이 판 다시 연습','quiet')
}
function train(k,v){
 const {demo,stage}=lesson,s=demo.run
 const ok=k==='trainPlay'?+v===(stage===2?(s.go?45:29):1):k==='trainPick'?+v===2:v===(stage===2&&!s.go?'go':'stop')
 if(!ok){lesson.error='위 안내에 맞는 선택을 다시 해 보세요.';show('practice');return}
 lesson.error=''
 if(k==='trainPlay'){play(s,+v);fx('pair')}
 else if(k==='trainPick'){advance(demo,+v);fx('pair')}
 else{decide(demo,v==='go');fx(v==='go'?'go':'win')}
 while(s.phase==='resolve')advance(demo)
 lesson.done=stage===0||s.phase==='report'
 if(s.phase==='decision')fx('combo')
 show('practice')
}
function hwatuSettings(){
 const artChoices=[['korean','한국화투'],['original','Original']].map(([mode,name])=>`<button data-a="hwatu:art:${mode}" class="${artMode()===mode?'active':''}" aria-pressed="${artMode()===mode}">${name}</button>`).join('')
 const sounds=[['classic','찰싹'],['original','기존 타격음']].map(([mode,name])=>btn('hwatu:sound:'+mode,name,hwatuPreference('sound')===mode?'active':'')).join('')
 return `<h3>화투 그림</h3><div class="line" role="group" aria-label="화투 그림">${artChoices}</div><h3>타격음</h3><div class="line">${sounds}</div>`
}
function detail(a){
 const [k,v,w]=a.split(':')
 switch(k){
 case 'practice':return lessonPanel()
 case 'collection':return '<h2>업적 '+p.awards.length+' / 21</h2>'+Object.entries(achievements).map(([id,t])=>'<div class="row '+(p.awards.includes(id)?'gold':'')+'">'+(p.awards.includes(id)?'◆ ':'◇ ')+t+'</div>').join('')+'<h2>유물·족보 개방 '+p.seen.length+' / '+Object.keys(relics).length+'</h2>'+tiers.map((t,i)=>'<h3>'+t+'</h3>'+Object.keys(relics).filter(id=>tier(id)===i).map(id=>'<div class="row">'+(house.includes(id)?'자체 추가 · ':opening.includes(id)?'족보 개방 · ':'')+(p.seen.includes(id)?'획득 기록 있음':'미획득')+rel(id)+'</div>').join('')).join('')
 case 'odds':return '<h2>계절별 상점 확률</h2><p>다음 달 기준으로 유물 등급을 먼저 뽑습니다. 해당 등급이 소진되면 남은 목록에서 고릅니다.</p>'+odds.map((a,i)=>'<p class="'+(a===shopOdds(r)?'gold':'')+'">'+seasons[i]+'　'+a.map((n,j)=>tiers[j]+' '+n+'%').join(' · ')+'</p>').join('')
 case 'shake':return '<h2>흔들 월 선택</h2><p>선택한 월을 실제로 내면 배수가 두 배가 되고 1냥을 받습니다.</p>'+shakeMonths(r).map(m=>btn('arm:'+m,m+'월 흔들기','wide')).join('')
 case 'bomb':return '<h2>폭탄</h2><p>세 장을 한꺼번에 내고 빈 자리에 뒤집기용 보충패 두 장을 받습니다.</p>'+bombMonths(r).map(m=>btn('explode:'+m,m+'월 폭탄','wide')).join('')
 case 'brightPick':return '<h2>길잡이 광</h2><div class="picks">'+r.brightOptions.map(n=>btn('brightPrize:'+v+':'+n,face({n})+'<small>'+label({n})+'</small>')).join('')+'</div>'
 case 'monthPick':return '<h2>월 팩 선택</h2>'+r.monthOptions.map(m=>btn('monthPrize:'+m,m+'월 '+months[m-1]+strip(Array.from({length:4},(_,i)=>({n:(m-1)*4+i}))),'wide')).join('')
 case 'contractCards':{
  const n=['debt','heavyChange'].includes(v)?4:2
  return '<h2>'+riders[v][0]+'</h2>'+btn('sign:'+v,'선택 확정 · '+selected.length+' / '+n,'wide primary',selected.length!==n)+deck(r.deck,'contractMark:'+v,selected)
 }
 case 'prizes':return '<h2>큰 보너스 선택</h2>'+['greaterA','greaterR','greaterP'].map(id=>btn('prize:'+id,rel(id),'wide')).join('')
 case 'short':return '<h2>집세가 부족합니다</h2><p>'+(canUseCoupon(r)?'이번 계약의 면제권 한 장을 사용합니다.':r.coupon?'이번 달에는 면제권을 쓸 수 없습니다. 멈추면 퇴거합니다.':'여기서 멈추면 퇴거합니다.')+'</p>'+btn('confirmStop','그대로 정산','wide stop')+btn('close','다시 생각하기','wide')
 case 'levelPack':case 'openPack':return '<h2>'+(k==='levelPack'?'강화할 족보':'새로 열 족보')+'</h2>'+r.offers[+v].ids.map(id=>{
  const x=shownRows().find(t=>t.id===id),delta=has(r,'level2')?2:1
  return btn('selectPack:'+v+':'+id,x.title+strip(x.ids.slice(0,5).map(n=>({n})))+(k==='levelPack'?'Lv.'+x.level+' → '+(x.level+delta)+'　'+x.points+' → '+(x.points+x.step*delta)+'점':x.need+'장 · '+x.points+'점'),'wide')
 }).join('')
 case 'pack':return '<h2>화투 팩</h2><div class="picks">'+r.offers[+v].cards.map(n=>btn('purchase:'+v+':'+n,face({n})+'<small>'+label({n})+'</small>')).join('')+'</div>'
 case 'fortune':return '<h2>점괘 팩</h2><p>아래 후보 중에서 한 가지 효과만 적용합니다.</p>'+strip(fortuneCards(+v))+(r.offers[+v].actions||['copy','change','remove']).map(mode=>{
  const cs=fortuneCards(+v),why=mode==='sell'&&!cs.some(c=>c.seal)?'인장이 찍힌 후보가 없습니다.':mode==='remove'&&r.deck.length<=32?'최소 32장을 남겨야 합니다.':mode==='copy'&&cs.length<2?'후보가 두 장 필요합니다.':['적','금','녹'].includes(mode)&&!cs.some(c=>!c.seal&&month(c))?'인장을 찍을 월패가 없습니다.':''
  const d={copy:'원본 한 장으로 다른 패를 교체',change:'최대 두 장을 무작위 월패로 교체',remove:'최대 두 장 제거',적:'참여 족보마다 +'+(2+(r.up.red||0))+'점',금:'획득할 때 +'+(2+(r.up.gold||0))+'냥',녹:'낙장을 막아 같은 월 네 장을 모읍니다.',sell:'인장 하나를 지우고 2냥 획득'}[mode]
  return btn('fortunePick:'+v+':'+mode,fortuneNames[mode]+'<small>'+(why||d)+'</small>','wide',!!why)
 }).join('')
 case 'fortunePick':return '<h2>'+fortuneNames[w]+'</h2><p>'+(w==='copy'?'복사할 원본을 고르세요.':['change','remove'].includes(w)?'한 장 또는 두 장을 고르세요.':'한 장을 고르세요.')+'</p>'+deck(fortuneCards(+v).filter(c=>w==='sell'?c.seal:['적','금','녹'].includes(w)?!c.seal&&month(c):true),'fortuneTarget:'+v+':'+w,selected)+(['change','remove'].includes(w)?btn('applyMany:'+v+':'+w,selected.length+'장 적용','wide primary',!selected.length):'')
 case 'replace':return '<h2>교체할 패</h2><p>선택한 패가 '+label(r.deck.find(c=>c.id===+w))+' 패로 바뀝니다.</p>'+deck(fortuneCards(+v).filter(c=>c.id!==+w),'preview:'+v+':'+w)
 case 'preview':return '<h2>교체 미리보기</h2><div class="picks">'+[+a.split(':')[3],+w].map((id,i)=>'<div style="width:32%">'+face(r.deck.find(c=>c.id===id))+'<p>'+(i?'교체 후':'교체 전')+'</p></div>').join('')+'</div>'+btn('applyCopy:'+a.slice(8),'교체 확정','wide primary')
 case 'setup':return '<h2>새 계약</h2><label>도전 층 <select id="floor">'+floors.slice(0,p.floor+1).map((t,i)=>'<option value="'+i+'" '+(floor===i?'selected':'')+'>'+i+'층 · '+t+'</option>').join('')+'</select></label><p>완주하면 다음 층이 열립니다. 높은 층에는 이전 층의 조건도 적용됩니다.</p><label><input id="guide" type="checkbox" '+(guide?'checked':'')+'> 입문 안내 사용 · 기본 층 첫 달은 연습 배치</label>'+(p.up.coupon?'':'<label><input id="trialCoupon" type="checkbox"'+(floor?' disabled':'')+'> 입문 지원 · 0층 1~2월에만 집세 면제권 1장 (3월 소멸)</label>')+'<label><input type="checkbox" id="springAid"'+(floor?' disabled':'')+'> 0층 첫 봉쇄 지원 · 3월 집세만 6점 → 4점</label><label><input id="house" type="checkbox" '+(p.house?'checked':'')+'> 자체 추가 유물 '+house.length+'종도 등장</label><p>첫 달부터 꽃잎과 기록이 쌓입니다.</p>'+(r&&!r.end?'<p class="pink">시작하면 진행 중인 계약을 교체합니다. 이미 얻은 꽃잎은 남습니다.</p>':'')+btn('start','패 돌리기','primary wide')
 case 'settings':return `<h2>소리와 조작</h2><label>효과음 <input type="range" id="volume" min="0" max="100" value="${p.volume}"></label><div class="line">${btn('mute',p.volume?'음소거':'소리 켜기')}${btn('test','타격음 듣기','primary')}</div>${hwatuSettings()}<h3>패 소리</h3><div class="line">${[[.78,'묵직하게'],[1,'표준'],[1.24,'경쾌하게']].map(([n,t])=>btn('tone:'+n,t,p.tone===n?'active':'')).join('')}</div><h3>진행 속도</h3><div class="line">${[.65,1,2].map(n=>btn('speed:'+n,n+'배',p.speed===n?'active':'')).join('')}</div><div id="rhGameSpeed"></div>${btn('punch','타격 흔들림 '+(p.punch?'켜짐':'꺼짐'),'wide')}${btn('haptic','진동 '+(p.haptic?'켜짐':'꺼짐')+' · 지원 기기','wide')}${btn('labels','월·종류 표시 '+(p.labels?'켜짐':'꺼짐'),'wide')}${standalone?'':btn('landscape','전체 화면에서 가로 고정 '+(p.landscape!==false?'켜짐':'꺼짐')+' · 휴대폰','wide')}${btn('help','치는 법','wide')}${btn('book','화투 도감','wide')}${btn('about','제작 정보','quiet')}`
 case 'about':return '<h2>로그 화투</h2><p>WildBerry의 RogueHanafuda 공개 자료를 참고해 독립적으로 구현한 한국어판입니다. 원작과 점수, 경제, 유물 구성과 연출에 차이가 있습니다.</p><p>화투 그림은 Louie Mantia 원화의 Hanafuda-Louie-Recolor 판입니다. 원본 SVG를 사용하고 표지에 재배치와 색 보정을 적용했습니다. 그림과 표지는 <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>입니다.</p><p>공개 패치와 플레이 장면으로 확인한 효과를 바탕으로 제작했습니다. 확인되지 않은 확률과 수치는 별도로 조정했습니다. 자체 추가 유물은 새 계약에서 선택할 수 있습니다.</p><p>패 소리는 실시간 합성입니다. 설정과 진행은 이 브라우저에 자동 저장됩니다.</p>'
 case 'help':return '<h2>한 판 치는 법</h2><rogue-lesson data-game="roguehanafuda"></rogue-lesson><h3>① 같은 월 맞추기</h3><p>금색 밑줄이 있는 손패를 누르면 같은 월을 먹습니다. 바닥에 두 장이면 하나를 고르고 세 장이면 모두 가져옵니다. 짝이 없으면 바닥에 놓습니다. 손패를 바닥으로 끌거나 위로 빠르게 튕겨도 됩니다. 득점 표시는 그 패로 점수를 올릴 수 있다는 뜻입니다.</p><h3>② 뒤집기와 낙장</h3><p>더미에서 한 장을 뒤집어 같은 방식으로 먹습니다. 이어 더미가 두 장을 냅니다. 이때 맞은 패는 낙장으로 빠져 내 점수에 들어가지 않습니다. 순풍 유물은 이 순서를 두 장과 한 장으로 바꿉니다.</p><h3>③ 고 또는 스톱</h3><p>족보가 생기거나 점수가 늘면 멈춰 집세를 내거나 고로 다음 배수를 두 배로 올립니다. 고 뒤 다시 득점하지 못하면 나가리입니다. 마지막 패로 득점하면 정산만 가능합니다.</p><p>흔들기 유물을 얻어 같은 월 세 장을 흔들고 그 월을 실제로 내면 두 배와 1냥을 받습니다. 바닥에 같은 월이 있으면 폭탄으로 한꺼번에 먹고 보충패를 받습니다. 열끗 두 배는 해당 유물이 필요합니다. 1층부터 손패로 맞춘 월이 바로 뒤집히면 뻑으로 바닥에 남습니다.</p><h3>④ 열두 달 버티기</h3><p>집세는 매달 새 점수로 냅니다. 기본 수입과 고, 이자로 받은 돈으로 덱을 고치세요. 3개월마다 일부 족보가 봉쇄됩니다. 실패해도 꽃잎은 남습니다.</p><p>패를 길게 누르거나 우클릭하면 확대됩니다. 숫자 1~9로 손패를 낼 수 있습니다.</p>'+btn('book','48장 살펴보기','wide')
 case 'book':return '<h2>화투 48장</h2><p>코이코이 월 순서로 11월은 비, 12월은 오동입니다. 패를 누르면 확대됩니다.</p>'+months.map((m,i)=>'<h3>'+(i+1)+'월 · '+m+'</h3>'+deck(Array.from({length:4},(_,j)=>({n:i*4+j,id:-1-i*4-j})))).join('')
 case 'petals':return '<h2>꽃잎 강화　'+petal(p.petals)+'</h2><progress value="'+p.xp+'" max="35"></progress><p>다음 꽃잎까지 '+(35-p.xp)+' 경험치 · 누적 '+fmt(p.stats?.xp||0)+'</p><p>'+(r&&!r.end?'현재 계약이 끝나면 강화할 수 있습니다.':'새 계약부터 적용됩니다. 초기화하면 사용한 꽃잎을 모두 돌려받습니다.')+'</p>'+
 [['계약 시작',['coupon','rider']],['골드와 상점',['cash','cap','free','shelf']],['인장',['red','gold']],['뻑 대비',['guard','recover','twice','thrice']],['족보 개방',opening],['족보 레벨업',['bright',...Object.keys(upgrades).filter(id=>id.endsWith('Master'))]]].map(([name,ids])=>'<h3>'+name+'</h3>'+ids.map(id=>{
  const [t,d,,max]=upgrades[id],n=p.up[id]||0,cost=upgradePrice(p,id),why=lockReason(p,id)
  return btn('up:'+id,'<span class="spread">'+t+'　'+n+'/'+max+'<b>'+(n>=max?'완료':petal(cost))+'</b></span><small>'+d+(why&&n<max?' · '+why:'')+'</small>','wide left',!!why||!!(r&&!r.end)||n>=max||cost>p.petals)
 }).join('')).join('')+btn('up:reset','배분 초기화 · '+p.spent+' 반환','wide',!p.spent||!!(r&&!r.end))
 case 'invoice':return '<section class="invoice"><small>제 '+r.floor+'층　 /　임대 계약서</small><h2>집세 고지서</h2>'+forecast(r.round)+'<h3>'+Math.min(12,r.round)+'월　'+months[Math.min(11,r.round-1)]+'</h3><div class="spread">이번 달 납부액 <strong>'+rent(r)+'점</strong></div><p>'+(r.bans.length?r.bans.map(b=>sets.find(x=>x[0]===b)?.[1]||b).join(' · ')+' 계열 족보가 봉쇄됩니다.':'족보를 완성해 이번 달 집세를 마련하세요.')+'</p><p>'+(r.guide&&r.floor===0&&r.round===1?'금색 밑줄이 있는 손패를 내세요. 손에서 한 장, 더미에서 한 장을 뒤집은 뒤 낙장 차례가 옵니다.':r.guide&&r.round===2?'상점에서 바꾼 덱으로 진행합니다. 손패의 득점 표시와 오른쪽 족보를 확인하세요.':r.guide&&r.round===3?'첫 계절 결산입니다. 봉쇄된 족보는 득점하지 못합니다. 집세를 내면 계절 유물을 고릅니다.':r.coupon&&!canUseCoupon(r)?'이번 달은 면제권을 쓸 수 없습니다.':r.coupon?'집세가 부족하면 면제권을 한 번 사용합니다.':'납부액에 못 미치면 계약이 끝납니다.')+'</p>'+btn('close','확인 · '+Math.min(12,r.round)+'월 시작','wide')+'</section>'
 case 'bill':return '<h2>집세 고지서</h2>'+forecast(nextMonth())+'<p>'+ (r.coupon?(r.trialCoupon?'입문 면제권 1장 · 2월까지 · ':'면제권 1장 · '):'')+(r.rider&&riders[r.rider]?riders[r.rider][0]:'표준 계약')+'</p>'+Array.from({length:r.floor===10?13:12},(_,i)=>'<div class="row spread '+(i+1===r.round?'gold':'')+'">'+(i===12?'재징수':(i+1)+'월')+((i+1)%3?'':' · 족보 봉쇄')+'<b>'+rent(r,i+1)+'점</b></div>').join('')+'<p>'+floors.slice(0,r.floor+1).join(' · ')+'</p>'
 case 'log':return '<h2>계약 기록</h2><p>시드 '+r.initial+' · 이번 계약 꽃잎 '+r.earned+'</p>'+r.history.map(x=>'<p>'+x.round+'월　'+x.go+'고　'+x.total+' / '+x.rent+'점　'+(x.paid?'납부':'퇴거')+'</p>').join('')+'<h3>이번 달</h3>'+r.log.slice().reverse().map(t=>'<div class="row">'+t+'</div>').join('')
 case 'rail':return '<div class="line">'+btn('rail:족보','족보')+btn('rail:덱','덱')+btn('rail:유물','유물')+'</div><h2>'+v+'</h2>'+railContent(v)
 case 'owned':return '<h2>보유 유물</h2>'+railContent('유물')
 case 'stock':return '<h2>남은 더미 · '+r.stock.length+'장</h2><p>월순으로 정리한 패입니다.</p>'+(r.phase==='hand'&&(has(r,'eye')||has(r,'scry'))&&!known(r)?btn('peek','다음 패 보기 · '+(r.omen??3)+'회 남음','wide',!(r.omen??3)):'')+(known(r)&&r.stock.length?'<p>다음 패 · '+label(r.stock[0])+'</p>'+btn('bottom','맨 아래로 보내기','',r.phase!=='hand'):'')+deck(r.stock)
 case 'pile':return '<h2>'+([...types,'낙장'][+v])+'</h2>'+deck(+v===4?r.fallen:r.won.filter(c=>kind(c)===+v))
 case 'inspect':{
  const c=allCards().find(c=>c.id===+v);if(!c)return ''
  return '<div class="zoom">'+face(c)+'</div><h2>'+label(c)+'</h2><p>'+(c.n===32?'술잔은 열끗입니다. 국화 술잔 유물로 피로 옮길 수 있습니다. ':c.n===51?'손에서 내면 원하는 바닥 한 장을 가져갑니다. ':'')+(weight(c,r)>1?types[kind(c)]+' '+weight(c,r)+'장으로 셉니다.':'')+'</p>'+(r?combos({...r,won:[c]}).filter(x=>x.cards.length).map(x=>x.title).join(' · '):'')+(w?btn('backpanel','돌아가기','wide'):'')
 }
 case 'yaku':{
  const x=shownRows().find(x=>x.id===v)
  return '<h2>'+x.title+' · '+x.points+'점</h2><div class="examples">'+strip(x.ids.map(n=>({n})))+'</div>'+'<p>'+(x.k==null?''+(['moon','flower'].includes(x.id)?'두 그림을 한 장씩 모으세요.':'해당 그림을 중복 포함 '+x.need+'장 모으세요.')+'':x.k===0?'더 높은 광 족보로 교체됩니다. 비광은 '+(rainHalf(r)?'반 장':'한 장')+'입니다.':types[x.k]+' '+x.need+'장부터 한 장당 1점씩 늘어납니다.')+'</p><p>진행 '+x.count+' / '+x.need+' · Lv.'+x.level+(x.done&&x.nextNeed?' · 다음 '+x.nextNeed+'장':'')+' · 적색 +'+x.redSeals+' · 월 +'+x.monthSeals+'</p>'+(x.ban?'이번 달 봉쇄':x.locked?'유물이나 꽃잎 강화로 해금':x.done?'완성':'수집 중')+deck(x.cards)
 }
 case 'swap':return '<h2>바꿀 손패 선택</h2>'+deck(r.hand,'toggle',selected)+btn('exchange','선택한 패 교환','wide primary',!selected.length)
 case 'remove':return '<h2>제거할 패 선택</h2><p>'+(r.floor>=7?'한 장을 고르세요.':'한 번에 두 장까지 고르세요.')+' 덱에 32장 이상, 월이 있는 패가 20장 이상 남아야 합니다.</p>'+btn('drop:'+v,'선택한 '+selected.length+'장 제거 · '+r.offers[+v].price+'냥','wide primary',!selected.length)+deck(r.deck,'mark:'+v,selected)
 case 'chooseBuy':return '<h2>대상 패 선택</h2><p>인장은 한 장에 하나만 찍습니다. 덱은 최소 32장입니다.</p>'+deck(r.deck,'purchase:'+v)
 }
 return ''
}
let previousPanel=''
function show(a,keep=false){
 const y=keep?panel.scrollTop:0
 if(a.startsWith('inspect:')&&panel.open&&!modal.startsWith('inspect:')){previousPanel=modal;a+=':back'}
 modal=a;panel.innerHTML='<div class="close">'+btn('close','닫기 ×')+'</div>'+detail(a)
 const slot=panel.querySelector('#rhGameSpeed')
 if(slot&&globalThis.GameSpeed)slot.append(speedBox??=GameSpeed.mount(document.createElement('div'),{label:'게임 속도',note:'모든 게임에 함께 적용되고 아이디에 저장됩니다. 위 진행 속도와 함께 곱해집니다.'}))
 if(!panel.open)panel.showModal()
 panel.scrollTop=y
}
function close(){panel.close();modal=''}
const rect=e=>e?.getBoundingClientRect()
// The same element moves, lands and stays on its target until collection.
function floating(c,b,mini=false){
 const el=document.createElement('div');el.className='fly';el.dataset.moving=c.id
 el.innerHTML=face(c,mini)
 el.style.cssText='left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px;transform-origin:center'
 document.body.append(el)
 return el
}
const shift=(b,x,y)=>new DOMRect(b.left+x,b.top+y,b.width,b.height)
const between=(a,b)=>[a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2]
async function throwTile(c,from,to,ms,flip,flick,heavy,start){
 if(!from||!to||reduced.matches)return
 const el=floating(c,to),[dx,dy]=between(from,to),side=dx>0?-1:1
 const rise=Math.min(58,to.height*.48),size=Math.min(2.04,innerHeight*.38/to.height,innerWidth*.38/to.width)
 const time=duration(ms),frame=(x,y,s,angle,tilt,offset,shadow)=>({
  offset,transform:'translate('+x+'px,'+y+'px) rotate('+angle+'deg) rotateX('+tilt+'deg) scale('+s+')',
  filter:'drop-shadow(0 '+shadow+'px '+shadow*.6+'px #10070466)'})
 if(flip){
  el.insertAdjacentHTML('beforeend','<span class="back">花</span>')
  el.lastChild.style.cssText='position:absolute;inset:0;box-shadow:none'
  const turn=(node,back)=>{
   const anim=node.animate([{transform:'rotateY('+(back?0:-180)+'deg)'},{transform:'rotateY('+(back?180:0)+'deg)'}],{duration:time*.68,fill:'forwards'})
   anim.startTime=start
  }
  for(const node of el.children)node.style.backfaceVisibility='hidden'
  turn(el.firstChild,false);turn(el.lastChild,true)
 }
 const flight=el.animate([
  frame(dx,dy,from.width/to.width,0,0,0,2),
  frame(dx*.42+side*9,dy*.39-rise,size*.93,side*(6+4*flick),-12,.39,15),
  frame(dx*.08,dy*.06-rise*.58,size,side*2,-5,.69,19),
  frame(0,0,1,0,0,1,1)
 ],{duration:time})
 flight.startTime=start
 await flight.finished
 if(flip)el.lastChild.remove()
 el.classList.add('stuck')
 el.animate([{transform:'scale(1.035,.95)'},{transform:'translateY(-'+(heavy?2:1)+'px) rotate('+side+'deg)',offset:.43},{transform:'none'}],{duration:duration(66)})
}
const onTable=c=>$('.fly.stuck[data-moving="'+c.id+'"]')||$('.field [data-id="'+c.id+'"]')
function clearStacks(){document.querySelectorAll('.fly.stuck').forEach(el=>el.remove())}
// Measure the final slots with the actual responsive tray CSS, including overlap.
function traySlots(){
 const slots=new Map()
 document.querySelectorAll('.tray .strip').forEach((strip,i)=>{
  const cards=(i===4?r.fallen:r.won.filter(c=>kind(c)===i)).slice(-8)
  const old=[...strip.childNodes]
  strip.innerHTML=cards.map(c=>face(c,true)).join('')
  cards.forEach((c,j)=>slots.set(c.id,rect(strip.children[j])))
  strip.replaceChildren(...old)
 })
 return slots
}
async function collect(cards,dest){
 if(reduced.matches)return
 const slots=traySlots(),arrivals=[]
 await Promise.all(cards.map(async(c,i)=>{
  const tile=onTable(c),from=rect(tile)||dest,to=slots.get(c.id)||rect(document.querySelectorAll('.tray')[r.fallen.includes(c)?4:kind(c)])
  if(!from||!to||!to.width)return
  await wait(duration(Math.min(i,5)*12))
  const el=floating(c,to,true),[dx,dy]=between(from,to),s=from.width/to.width
  arrivals.push(el)
  if(tile)tile.style.visibility='hidden'
  await el.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+s+')'},
   {transform:'translate('+dx*.74+'px,'+(dy*.74-6)+'px) scale('+(.72*s+.28)+')',offset:.31},
   {transform:'none'}],{duration:duration(146),easing:'cubic-bezier(.35,0,.18,1)'}).finished
 }))
 arrivals.forEach(el=>el.remove())
}
function celebrate(n){
 const el=document.createElement('div');el.className='goStamp';el.textContent=n+' 고!'
 document.body.append(el)
 if(!reduced.matches)el.animate([{opacity:0,transform:'scale(2.4) rotate(-13deg)'},{opacity:1,transform:'scale(.9) rotate(-6deg)',offset:.18},{opacity:1,offset:.68},{opacity:0,transform:'scale(1.15)'}],{duration:slow(850)})
 setTimeout(()=>el.remove(),slow(850))
}
function landing(c){
 if(!r.field.includes(c))return null
 const field=$('.field'),box=rect(field),tmp=document.createElement('div')
 tmp.className=$('.table').className
 tmp.style.cssText='position:fixed;visibility:hidden;pointer-events:none;display:block;left:'+box.x+'px;top:'+box.y+'px;width:'+box.width+'px;height:'+box.height+'px'
 tmp.innerHTML=board().match(/<div class="field"[\s\S]*?(?=<div class="captures">)/)?.[0]||''
 if(tmp.firstElementChild)tmp.firstElementChild.style.height='100%'
 document.body.append(tmp)
 const b=rect(tmp.querySelector('[data-id="'+c.id+'"]'));tmp.remove();return b
}
function impact(ev,b){
 if(!b||reduced.matches||ev.src==='fall')return
 const burst=document.createElement('div')
 burst.className='impact'
 burst.style.left=(b.left+b.width/2)+'px';burst.style.top=(b.top+b.height/2)+'px'
 const special=({bomb:['폭탄!'],doubleTap:['따닥!'],kiss:['쪽!'],clear:['싹쓸이!'],four:['한꺼번에!']})[ev.event]||ev.msg.match(/^(뻑|따닥|쪽|싹쓸이|한꺼번에)!/)
 const provisional=r.held.includes(ev.c)&&r.floor>=1
 const bright=ev.capture&&[ev.c,...ev.taken].some(c=>kind(c)===0)
 burst.innerHTML='<i></i><strong>'+(provisional?'':special?special[0]:bright?'광!':ev.capture?'+'+(1+ev.taken.length)+'장':'')+'</strong>'
 document.body.append(burst)
 burst.firstChild.animate([{opacity:.95,transform:'scale(.35)'},{opacity:0,transform:'scale(1.6)'}],{duration:duration(260)})
 burst.lastChild.animate([{opacity:0,transform:'translateY(0) scale(1.4)'},{opacity:1,offset:.18,transform:'translateY(-14px)'},{opacity:1,offset:.6},{opacity:0,transform:'translateY(-42px)'}],{duration:duration(570)})
 setTimeout(()=>burst.remove(),duration(580))
}
async function resolve(target){
 if(busy)return
 busy=true
 try{
  while(['resolve','choose'].includes(r.phase)){
   const held=[...r.held],pending=r.pending,choosing=r.phase==='choose'
   const stock=$('.stock .face,.stock .back')
   const source=throwFrom||rect(!choosing&&pending?.src==='hand'?$('.hand [data-id="'+pending.c.id+'"]')||stock:stock)
   const flick=throwFrom?.speed||0;throwFrom=null
   const ev=advance(p,target);target=undefined;syncFieldSlots(ev?.c?.id,pending?.fieldSlot);save();if(r.phase==='decision')guardUntil=performance.now()+170
   if(r.phase==='choose'){clearStacks();render();fx('lift');break}
   if(ev?.c){
    const hitId=ev.event==='bust'?held[0]?.id:ev.taken[0]?.id
    const targetTile=hitId==null?null:onTable({id:hitId}),base=rect(targetTile)||landing(ev.c)||rect(stock)
    // Leave a corner of the matched card visible. The pile stays here through the draw.
    const dest=(ev.event==='bust'?landing(ev.c):null)||(targetTile&&!reduced.matches?shift(base,base.width*.21,-base.height*.07):base)
    const ms=ev.src==='hand'?Math.round(155-57*flick):ev.src==='flip'?146:103
    const pan=dest?(dest.left+dest.width/2)/innerWidth-.5:0
    const cue=ev.src==='flip'&&!ev.capture&&r.field.includes(ev.c)&&!ev.event?'miss':
     ev.event==='pair'&&ev.src==='flip'?'flip':ev.event||ev.sound
    const heavy=['bomb','four','clear','bright','doubleTap','bust'].includes(cue)
    if(ev.src==='hand')sound('lift',p.tone,pan)
    const throws=[...(pending?.bomb||[]),ev.c].map((c,i,all)=>{
     const hand=$('.hand [data-id="'+c.id+'"]'),from=c===ev.c?source:rect(hand)||source
     if(hand)hand.style.visibility='hidden'
     return {c,from,to:i===all.length-1?dest:shift(dest,-(i+1)*dest.width*.16,4*i)}
    })
    const strike=prepareStrike(cue,p.tone,pan)
    // An idle tab's last animation frame can predate this input by many ms.
    // Use the document time origin shared with performance.now() for every tile.
    const start=performance.now()
    strike(duration(ms)/1000)
    await Promise.all(throws.map(({c,from,to})=>throwTile(c,from,to,ms,ev.src!=='hand'&&!choosing,flick,heavy,start)))
    impact(ev,dest)
    if(heavy&&ev.src!=='fall')window.RogueStage?.cue(cue==='bust'?'break':cue==='bomb'?'hit':'combo','',targetTile,pan)
    if(ev.src!=='fall'&&(ev.capture||cue==='bust')){
     if(p.haptic)navigator.vibrate?.(heavy?[18,27,12]:11)
     if(p.punch&&!reduced.matches){
      const d=heavy?4:1.8
      onTable(ev.c)?.animate([{transform:'translateY('+d+'px)'},{transform:'translate('+(-d/2)+'px,'+(-d*.45)+'px)'},{transform:'none'}],{duration:slow(105)})
     }
    }
    const hit=targetTile
    hit?.animate([{filter:'brightness(1.9)',transform:'scale(.92)'},{filter:'none',transform:'none'}],{duration:duration(170)})
    $('.status span').textContent=ev.msg
    const swept=[...(ev.capture&&!r.held.includes(ev.c)?[ev.c,...ev.taken]:[]),...held.filter(c=>r.won.includes(c))]
    if(r.held.includes(ev.c)&&r.queue[0]==='flip'){
     await wait(reduced.matches?slow(105):duration(118))
     continue
    }
    if(swept.length){
     await wait(reduced.matches?slow(55):duration(heavy?136:104))
     if(ev.src!=='fall')sound('sweep',p.tone,pan)
     await collect(swept,dest)
    }else await wait(reduced.matches?slow(65):duration(cue==='bust'?205:86))
    clearStacks()
    render();await wait(duration(ev.src==='fall'?42:swept.length?55:36))
   }else{render();fx(ev?.sound);if(r.phase==='hand'&&r.bans.length&&r.hand.length<=2&&displayScore().total<rent(r))fx('heart');if(r.phase==='hand'&&r.go&&$('.hand .ready'))fx('near')}
  }
 }finally{document.querySelectorAll('.fly').forEach(el=>el.remove());busy=false;render()}
 if(r.phase==='decision'){
  const set=score(r).rows.find(x=>/광$|단$|고도리/.test(x.title))
  if(set)window.RogueStage?.cue(/광$/.test(set.title)?'rare':'combo',set.title,'.paper.decision')
 }else if(r.phase==='report'&&r.report.nagari)window.RogueStage?.cue('loss','나가리','.paper.report')
}
function act(a){
 if(a==='full')return fullscreen() // 패가 날아가는 중에도 바로 반응
 if(account?.conflict)return
 if(!a||busy||(!home&&r?.rider==='pending'&&!['contract','prize','monthPrize','brightPrize','contractMark','sign','close','home','settings','help','book','about','test','hwatu','mute','tone','speed','labels','punch','haptic','landscape','full'].includes(a.split(':')[0])))return
 unlock(p.volume)
 const [k,v,w]=a.split(':')
 switch(k){
 case 'lesson':lessonStart(+v);show('practice');return
 case 'train':case 'trainPlay':case 'trainPick':train(k,v);return
 case 'close':close();return
 case 'punch':p.punch=!p.punch;break
 case 'haptic':p.haptic=!p.haptic;if(p.haptic)navigator.vibrate?.(22);break
 case 'contract':
  if(v==='risk'){show('prizes');return}
  if(v==='monthPack'){show('monthPick');return}
  if(['heavyLight','curseLight'].includes(v)){show('brightPick:'+v);return}
  if(['clean','reweave','debt','heavyChange'].includes(v)){selected=[];show('contractCards:'+v);return}
  contract(r,v);break
 case 'brightPrize':contract(r,v,+w);break
 case 'monthPrize':contract(r,'monthPack',+v);break
 case 'contractMark':selected=selected.includes(+w)?selected.filter(id=>id!==+w):[...selected.slice(['debt','heavyChange'].includes(v)?-3:-1),+w];show('contractCards:'+v,true);return
 case 'sign':contract(r,v,selected);break
 case 'prize':contract(r,'risk',v);break
 case 'cup':{const ev=moveCup(p,v==='yes');save();render();fx(ev?.sound);if(r.phase==='resolve')resolve();return}
 case 'selectPack':if(buy(r,+v,w))fx('coin');break
 case 'fortunePick':selected=[];show(a);return
 case 'fortuneTarget':case 'applyCopy':case 'applyMany':{
  const target=+a.split(':')[3]
  if(k==='fortuneTarget'&&['change','remove'].includes(w)){selected=selected.includes(target)?selected.filter(id=>id!==target):[...selected.slice(-1),target];show('fortunePick:'+v+':'+w,true);return}
  if(k==='fortuneTarget'&&w==='copy'){show('replace:'+v+':'+target);return}
  if(!buy(r,+v,{mode:k==='applyCopy'?'copy':w,source:+w,target:k==='applyMany'?selected:target})){show('fortune:'+v);panel.insertAdjacentHTML('afterbegin','<p>덱에 월패 20장 이상을 남겨야 합니다.</p>');return}
  fx('coin');break
 }
 case 'backpanel':show(previousPanel);return
 case 'home':placeCard=null;home=true;looking=false;floor=p.floor;break
 case 'resume':home=false;break
 case 'start':placeCard=null;floor=+$('#floor').value;guide=$('#guide').checked;p.house=$('#house').checked;r=start(p,floor,Date.now(),guide,!!$('#trialCoupon')?.checked,!!$('#springAid')?.checked);p.guide=false;guide=false;home=false;tab='족보';fx('deal');window.RogueStage?.intro?.();break
 case 'tab':tab=v;break
 case 'look':looking=true;break
 case 'return':looking=false;break
 case 'up':upgrade(p,v);save();render();show('petals',true);return
 case 'mute':p.volume=p.volume?0:78;unlock(p.volume);break
 case 'hwatu':
  if(v==='art'&&(w==='korean'||w==='original')){p.hwatuArt=w;save()}
  if(v==='sound'){setHwatuPreference(v,w);fx('pair')}
  render();show('settings',true);return
 case 'tone':p.tone=+v;fx('hit');break
 case 'speed':p.speed=+v;break
 case 'labels':p.labels=!p.labels;break
 case 'landscape':p.landscape=p.landscape===false;break
 case 'test':sound('lift',p.tone);sound('pair',p.tone,-.2,.13);sound('doubleTap',p.tone,.2,.41);sound('sweep',p.tone,0,.55);return
 case 'shake':case 'bomb':show(k);return
 case 'arm':shake(r,+v);toast(v+'월을 내면 ×2 · 1냥');break
 case 'explode':close();if(bomb(r,+v)){save();resolve()}return
 case 'peek':peek(r);save();render();show('stock');return
 case 'bottom':peek(r,true);save();render();show('stock');return
 case 'swap':selected=[];show(a);return
 case 'toggle':selected=selected.includes(+v)?selected.filter(i=>i!==+v):[...selected,+v];show('swap',true);return
 case 'exchange':swap(r,selected);fx('sweep');break
 case 'drop':case 'play':{
  if(r.rider==='pending'||r.phase!=='hand')return
  const c=r.hand.find(c=>c.id===(k==='drop'?placeCard:+v));if(!c)return
  const unpaired=canPlace(c)
  const slot=k==='drop'?+v:unpaired&&w?.startsWith('s')?+w.slice(1):undefined
  if(slot!==undefined&&(!unpaired||!Number.isInteger(slot)||slot<0||slot>Math.max(fieldBays-1,r.fieldSlots.length)||r.fieldSlots[slot]!=null))return
  if(unpaired&&slot===undefined&&!throwFrom&&placeCard!==c.id){placeCard=c.id;render();return}
  placeCard=null
  if(c&&r.floor>=1&&known(r)&&r.stock.length&&month(c)===month(r.stock[0])&&targets(r,c).length===1&&!(r.up.guard&&r.hand.length===1)){
   modal='risk';panel.innerHTML='<h2>뻑이 예상됩니다</h2><p>예지로 보이는 다음 패가 같은 월입니다. 맞춘 패가 바닥에 남습니다.</p><div class="line">'+btn('close','다시 선택')+btn('risk:'+v,'그대로 치기','stop')+'</div>';panel.showModal();return
  }
  play(r,c.id);if(slot!==undefined)r.pending.fieldSlot=slot;save();resolve(w&&!w.startsWith('s')?+w:undefined);return
 }
 case 'risk':close();play(r,+v);save();resolve();return
 case 'fieldPick':case 'pick':resolve(+v);return
 case 'go':case 'stop':case 'confirmStop':
 if(r.phase!=='decision')return
 if(k==='stop'&&score(r).total<rent(r)){show('short');return}
 close();decide(p,k==='go');fx(k==='go'?(r.go>=5?'go5':r.go>=3?'go3':'go'):r.report.paid?'win':'lose');if(k==='go'){save();render();window.RogueStage?.cue(r.go>=3?'rare':'combo','','.stock');if(r.go===3||r.go===5)celebrate(r.go);toast(r.go+'고!　다음 득점 ×'+score(r).mult);resolve();return}break
 case 'passGift':r.passGift=!r.passGift;break
 case 'reward':if(v)reward(r,v);else rewards(r);fx('coin');break
 case 'pin':{const o=r.offers[+v];o.pinned=!o.pinned;break}
 case 'mark':selected=selected.includes(+w)?selected.filter(i=>i!==+w):[...(r.floor>=7?[]:selected.slice(-1)),+w];show('remove:'+v,true);return
 case 'drop':if(!buy(r,+v,selected)){show('remove:'+v);panel.insertAdjacentHTML('afterbegin','<p class="pink">남길 패 수를 확인하세요.</p>');return}fx('sweep');break
 case 'buy':if(['pack','fortune','levelPack','openPack'].includes(r.offers[+v].type)){show(r.offers[+v].type+':'+v);return}if(r.offers[+v].type==='remove'){selected=[];show('remove:'+v);return}if(['copy','remove','적','금','녹','월'].includes(r.offers[+v].type)){show('chooseBuy:'+v);return}
 if(buy(r,+v))fx('coin');break
 case 'purchase':if(!buy(r,+v,+w)){show('chooseBuy:'+v);panel.insertAdjacentHTML('afterbegin','<p class="pink">이 패에는 적용할 수 없습니다.</p>');return}fx('coin');break
 case 'reroll':reroll(r);fx('sweep');break
 case 'next':next(r);fx('deal');break
 default:show(a);return
 }
 save();render()
 if(k==='stop'||k==='confirmStop'){
  const report=r.report
  if(report)window.RogueStage?.cue(report.win?'win':report.paid?'coin':'loss',report.win?'계약 완료':report.paid?'집세 납부':'미납','.paper.report')
 }
 if(['start','next'].includes(k))window.RogueStage?.theme(r.round%3===0)
 if(['start','next','contract','prize','monthPrize','brightPrize','sign'].includes(k)&&r.rider!=='pending')show('invoice')
 else if(['mute','tone','speed','labels','punch','haptic','landscape'].includes(k))show('settings',true)
 else close()
}
document.addEventListener('click',e=>{
 if(ignore){ignore=false;return}
 if(e.target===panel){const b=rect(panel);if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}
 const a=e.target.closest('[data-a]')?.dataset.a
 if(e.detail>1&&performance.now()<guardUntil)return
 if(a?.startsWith('reward:'))guardUntil=performance.now()+300
 act(a)
})
document.addEventListener('change',e=>{
 if(e.target.id!=='floor')return
 for(const trial of [$('#trialCoupon'),$('#springAid')].filter(Boolean)){
  trial.disabled=+e.target.value!==0
  if(trial.disabled)trial.checked=false
 }
})
document.addEventListener('input',e=>{if(e.target.id==='volume'){p.volume=+e.target.value;unlock(p.volume);save()}})
function highlight(el){
 document.querySelectorAll('.lit').forEach(e=>e.classList.remove('lit'))
 const c=r?.hand.find(c=>c.id===+el?.dataset.id)
 const hint=$('[data-hand-hint]')
 if(hint&&r.phase==='hand'){
  hint.dataset.original??=hint.textContent
  const matches=c?targets(r,c):[]
  hint.textContent=c&&month(c)?month(c)+'월 '+types[kind(c)]+' · '+(matches.length?matches.map(t=>types[kind(t)]).join(' / ')+(matches.length===2?' 중 한 장 선택':' 함께 획득'):'짝 없음 · 바닥에 놓기'):hint.dataset.original
 }
 if(c)for(const t of targets(r,c))$('.field [data-id="'+t.id+'"]')?.classList.add('lit')
}
for(const name of ['pointerover','focusin'])document.addEventListener(name,e=>{if(!drag)highlight(e.target.closest('.hand .tile'))})
document.addEventListener('contextmenu',e=>{const t=e.target.closest('.tile');if(t){e.preventDefault();act('inspect:'+t.dataset.id)}})
document.addEventListener('pointerdown',e=>{
 ignore=false
 const t=e.target.closest('.tile');if(!t||busy||e.button!==0)return
 drag={t,x:e.clientX,y:e.clientY,start:performance.now(),timer:setTimeout(()=>{if(drag){ignore=true;drag=null;act('inspect:'+t.dataset.id)}},530)}
})
document.addEventListener('pointermove',e=>{
 if(!drag)return
 const {x,y,t}=drag,dx=e.clientX-x,dy=e.clientY-y
 if(Math.hypot(dx,dy)<10&&!drag.moved)return
 clearTimeout(drag.timer)
 if(!t.closest('.hand')||r?.phase!=='hand')return
 drag.moved=true;t.style.transform='translate('+dx+'px,'+dy+'px) rotate(-5deg)';t.style.zIndex=8;t.style.pointerEvents='none'
})
function release(e){
 if(!drag)return
 const {t,moved,timer,x,y,start}=drag;clearTimeout(timer);drag=null
 const b=rect(t),speed=Math.min(1,Math.hypot(e.clientX-x,e.clientY-y)/Math.max(1,performance.now()-start)/1.6)
 t.removeAttribute('style')
 if(moved){
  ignore=true
  const dest=document.elementFromPoint(e.clientX,e.clientY)
  if(e.type==='pointerup'&&(dest?.closest('.field')||(y-e.clientY>54&&speed>.47))){
   const slot=dest?.closest('.field-empty')?.dataset.slot
   const target=dest?.closest('.tile')?.dataset.id
   throwFrom={...b.toJSON(),speed};act(t.dataset.a+':'+(slot!==undefined?'s'+slot:target||''));throwFrom=null
  }
 }
}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release)
document.addEventListener('keydown',e=>{
 if(e.repeat||panel.open||home||busy)return
 if(/^[1-9]$/.test(e.key)&&['hand','choose'].includes(r.phase)&&r.rider!=='pending')act($('.hand')?.children[+e.key-1]?.dataset.a)
 if(e.key==='Escape'&&looking)act('return')
 else if(e.key==='Escape'&&placeCard!==null){placeCard=null;render()}
})
if(account?.owner)await Promise.race([account.start(),new Promise(done=>setTimeout(done,2000))])
render()
if(!home&&r.phase==='resolve'&&!account?.conflict)resolve()

if(typeof window!=="undefined") window.deskVolume=()=>p.volume/100;
