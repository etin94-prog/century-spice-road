// 구슬비 공방 · 화면. 규칙과 물리는 guseulbi-engine.mjs에 있다.
import * as G from './guseulbi-engine.mjs?v=3'
import {GADGETS,RELICS,TAGS,linksTo} from './guseulbi-data.mjs'
import {sprite,icon,frameProfile,deviceArt} from './guseulbi-art.mjs?v=6'

const KEY='guseulbi-v1',STEP=1/240
const $=s=>document.querySelector(s)
const app=$('#app'),dialog=$('dialog'),status=$('output')
const root=document.documentElement
const upright=matchMedia('(orientation: portrait)')
const won=n=>Math.round(n).toLocaleString('ko-KR')
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
// 받침에 맞는 조사: josa('방울','을','를') → '방울을'
const josa=(word,closed,open)=>word+((word.charCodeAt(word.length-1)-0xAC00)%28>0?closed:open)
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')

function load(){
 let data={}
 try{data=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 return{run:data.run?.v===1&&G.BOARDS[data.run.board]?data.run:null,
  best:{stage:0,total:0,wins:0,runs:0,...data.best},opt:{speed:1,sound:true,...data.opt,
   layout:data.opt?.layout==='portrait'?'portrait':'landscape',fullscreen:data.opt?.fullscreen!==false,
   level:Object.hasOwn(G.DIFFICULTIES,data.opt?.level)?data.opt.level:'normal',
   starter:Object.hasOwn(G.STARTERS,data.opt?.starter)?data.opt.starter:'basic'},taught:!!data.taught}
}
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(store))}
 catch{say('저장하지 못했습니다. 기기 저장 공간을 확인하세요.')}
}

const store=load()
root.dataset.layout=store.opt.layout
let run=null,sim=null,canvas=null,ctx=null,scaleX=1,scaleY=1,carry=0,dragging=false,inspectCandidate=null,sayTimer=0,audio=null,lastBeep=0,combo=0
let fullscreenTried=false
const ui={aim:G.W/2,board:store.run?.board||'yard',moving:null,replace:null,hover:null,touchSlot:null,
 fx:[],flash:{},paused:false}
const practice=()=>run.mode==='practice'
const isRotated=()=>store.opt.layout==='landscape'&&upright.matches

async function lockOrientation(){
 if(!document.fullscreenElement)return
 try{await screen.orientation?.lock?.(store.opt.layout)}catch{}
}

async function enterFullscreen(){
 if(!store.opt.fullscreen||fullscreenTried||!root.requestFullscreen)return
 fullscreenTried=true
 try{
  if(!document.fullscreenElement)await root.requestFullscreen({navigationUI:'hide'})
  await lockOrientation()
 }catch{}
}

function displayOptions(){
 open(`<h2>화면 설정</h2><div class="row">
 <button type="button" data-act="landscape" aria-pressed="${store.opt.layout==='landscape'}">가로 모드</button>
 <button type="button" data-act="portrait" aria-pressed="${store.opt.layout==='portrait'}">세로 모드</button></div>
 <button type="button" data-act="fullscreen" aria-pressed="${store.opt.fullscreen}">${store.opt.fullscreen?'전체화면 해제':'전체화면으로 전환'}</button>${closeRow}`)
}

function say(text){
 status.textContent=text;status.classList.add('show')
 clearTimeout(sayTimer);sayTimer=setTimeout(()=>status.classList.remove('show'),2600)
}
function beep(freq,length=.09,type='triangle',volume=.05,x=G.W/2){
 if(!store.opt.sound||document.hidden)return
 const now=performance.now()
 if(now-lastBeep<28)return
 // While the target bell rings, pins, wheels and chain notes wait (E9-P4b).
 if(now<(ui.duck||0)&&!ui.bell)return
 lastBeep=now
 try{
  audio??=new AudioContext()
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.type=type;o.frequency.value=freq
  g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.connect(g)
  if(audio.createStereoPanner){
   const pan=audio.createStereoPanner()
   pan.pan.value=Math.max(-.85,Math.min(.85,x*2/G.W-1))
   g.connect(pan).connect(audio.destination)
  }else g.connect(audio.destination)
  o.start(t);o.stop(t+length)
 }catch{}
}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24]
const note=i=>392*2**(SCALE[i%SCALE.length]/12)
function fanfare(notes){notes.forEach((n,i)=>setTimeout(()=>{lastBeep=0;beep(note(n),.22,'triangle',.07)},i*110))}

// ---------- 처음 화면 ----------
function boardSvg(id){
 const dots=G.layout(id).slots.map(s=>`<circle cx="${s.x}" cy="${s.y}" r="9"/>`).join('')
 return`<svg viewBox="20 80 320 420" aria-hidden="true">${dots}</svg>`
}
function setting(id,label,choices){
 const selected=store.opt[id]
 return `<div class="level"><label for="${id}">${label}</label><select id="${id}" aria-describedby="${id}Note">${Object.entries(choices).map(([key,item])=>`<option value="${key}" ${selected===key?'selected':''}>${item.name}</option>`).join('')}</select>
 <small id="${id}Note">${choices[selected].desc}</small></div>`
}
function title(){
 window.RogueStage?.scene?.()
 if(run?.mode==='practice'&&location.hash.startsWith('#lab='))history.replaceState(null,'',location.pathname+location.search)
 run=null;sim=null;canvas=null
 const b=store.best
 app.innerHTML=`<section class="title">
 <div class="title-intro"><a class="back" href="index.html#roguelike">‹ 게임 선택</a>
 <p class="eyebrow">구슬 낙하 로그라이크</p>
 <h1>구슬비 공방</h1>
 <p class="lead">장치를 엮고 구슬을 떨어뜨려 여덟 번의 장날을 넘기세요.</p></div>
 <section class="title-config">
 <h2>판 고르기</h2>
 <div class="boards">${Object.entries(G.BOARDS).map(([id,board])=>`<button type="button" data-board="${id}" aria-pressed="${ui.board===id}">${boardSvg(id)}<b>${board.name}</b><small>${({canal:'입문 추천 · ',hill:'빠른 낙하 · ',glass:'중앙 집중 · ',yard:'기본 판 · '})[id]}${board.desc}</small></button>`).join('')}</div>
 <div class="settings">${setting('level','장날 난이도',G.DIFFICULTIES)}${setting('starter','시작 꾸러미',G.STARTERS)}</div>
 <div class="actions">
  ${store.run?`<button type="button" class="primary" data-act="resume">이어 하기 · ${store.run.stage}번째 장날</button>`:''}
  <button type="button" class="${store.run?'':'primary'}" data-act="new">새 판 시작</button>
  <button type="button" data-act="practice">연습 공방</button>
  <button type="button" data-act="help">놀이 방법</button>
  <button type="button" data-act="codex">장치 도감</button>
  <button type="button" data-act="display">화면 설정</button>
 </div>
 <footer>${b.runs?`최고 ${b.stage}번째 장날 통과 · 최고 수익 ${won(b.total)}냥 · 완주 ${b.wins}번 / ${b.runs}판`:'첫 판을 시작해 보세요.'}</footer>
 </section>
 </section>`
}

// ---------- 놀이 화면 ----------
function play(){
 app.innerHTML=`<section class="play">
 <header class="hud${practice()?' practice':''}">
  <div class="hud-plaque hud-ledger">
   <button type="button" data-act="menu" aria-label="메뉴">${icon('ui-menu')}</button>
   <div class="stage"><small>장날</small><b id="hStage"></b></div>
   <div class="goal">${icon('ui-coin')}<span id="hGoal"></span><div class="bar"><i id="hBar"></i></div></div>
  </div>
  <div class="relics hud-relics" id="hudRelics" aria-label="보유 부적"></div>
  <div class="hud-plaque hud-tools">
   <div class="stat">${icon('ui-ball')}<small>낙하</small><b id="hDrops"></b></div>
   <div class="stat">${icon('ui-spring')}<small>태엽</small><b id="hSprings"></b></div>
   <button type="button" data-act="mute" aria-label="음소거" aria-pressed="${!store.opt.sound}">${icon(store.opt.sound?'ui-sound':'ui-mute')}</button>
  </div>
 </header>
 <div class="board"><canvas tabindex="0" aria-label="못 판. 배치 중에는 방향키와 Enter로 칸을 고릅니다." aria-describedby="boardhint"></canvas><span class="sr-only" id="boardhint"></span></div>
 <aside class="side"><div class="panel" id="panel"></div></aside>
 <aside class="journal" aria-label="공방 장부"><div id="route"></div><div class="relics" id="relics"></div><div id="history"></div></aside>
 </section>`
 canvas=$('canvas');ctx=canvas.getContext('2d')
 canvas.addEventListener('pointerdown',down)
 canvas.addEventListener('pointermove',e=>{
  const p=point(e)
  if(dragging)aimAt(p.x)
  if(e.pointerType!=='touch'&&!sim&&(run.phase==='place'||ui.moving!=null))preview(slotAt(p,25))
 })
 canvas.addEventListener('pointerup',()=>{dragging=false})
 canvas.addEventListener('pointercancel',()=>{dragging=false;inspectCandidate=null})
 canvas.addEventListener('click',e=>{
  if(inspectCandidate!=null&&deviceAt(point(e))?.i===inspectCandidate)inspect(inspectCandidate)
  inspectCandidate=null
 })
 canvas.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&document.activeElement!==canvas)preview(null)})
 watcher.disconnect();watcher.observe(canvas.parentElement)
 refresh();fit()
}
function fit(){
 if(!canvas)return
 const box=canvas.parentElement
 if(!box.clientWidth||!box.clientHeight)return
 const wide=store.opt.layout==='landscape'
 const height=(wide?box.clientHeight:Math.min(box.clientHeight,box.clientWidth/(G.W/G.H)))-4
 const width=wide?Math.min(box.clientWidth-4,height*2.9):height*G.W/G.H
 const dpr=Math.min(2,devicePixelRatio||1)
 canvas.style.width=width+'px';canvas.style.height=height+'px'
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
 scaleX=canvas.width/G.W;scaleY=canvas.height/G.H
}
addEventListener('resize',fit)
const watcher=new ResizeObserver(fit)

const tagChip=tag=>`<em class="tag" style="--c:${TAGS[tag].color}">${TAGS[tag].name}</em>`
const stars=n=>'<i class="rare" aria-label="희귀도 '+n+'">'+'◆'.repeat(n)+'</i>'
function gadgetCard(id,i){
 const d=GADGETS[id]
 return`<button type="button" class="card r${d.rare}" data-pick="${i}">${icon(id)}<b>${d.name}</b><span class="meta">${tagChip(d.tag)}${stars(d.rare)}</span><p>${d.desc}</p></button>`
}
function relicCard(id,i){
 const d=RELICS[id]
 return`<button type="button" class="card relic" data-pick="${i}"><span class="ico">${relicPicture(id,34)}</span><b>${d.name}</b><p>${d.desc}</p></button>`
}
function scoreRows(ledger,limit){
 return Object.entries(ledger??{}).sort((a,b)=>b[1]-a[1]).slice(0,limit)
  .map(([id,n])=>`<li><span>${GADGETS[id]?.name??(id==='pin'?'빈 못':id==='bin'?'출구 보너스':'부적')}</span><b>${won(n)}냥</b></li>`).join('')
}

function relicPicture(id,size){
 const i=['twin','heavy','feather','pouch','smith','shepherd','ember','tide','wizard','pins'].indexOf(id)
 return i>=0&&window.RogueStage?.stamp?.(10+i,'',size)||RELICS[id].icon
}
function refresh(){
 if(!run||!canvas)return
 const need=G.quota(run),have=run.earned+(sim?sim.gain:0),total=G.drops(run)
 $('#hStage').textContent=practice()?'연습':run.stage+' / '+G.STAGES
 $('#hBar').style.width=clamp(have/need*100,0,100)+'%'
 $('#hBar').parentElement.classList.toggle('full',have>=need)
 $('#hGoal').textContent=practice()?'실험 수익 '+won(have)+'냥':won(have)+' / '+won(need)+'냥'
 const left=total-run.drop-(sim?1:0)
 const area=run.stage===G.STAGES?4:({yard:0,canal:1,hill:2,glass:3})[run.board]
 window.RogueStage?.scene?.(area,!practice()&&left<=1&&have<need,!practice()&&run.stage===G.STAGES,run.phase==='over'?-1:run.phase==='won'?1:0,run.stage-1)
 $('#hDrops').textContent=practice()?'∞':left+' / '+total
 $('#hSprings').textContent=practice()?'∞':run.springs
 const next=run.stage<G.STAGES?G.quota(run,run.stage+1):null
 const rule=G.activeCondition(run)
 const upcoming=run.pendingCondition&&G.CONDITIONS[run.pendingCondition.id]
 $('#route').innerHTML=practice()?'<h2>연습 공방</h2><p class="muted">장치와 부적을 자유롭게 조합해 보세요.</p>':`<h2>${G.BOARDS[run.board].name}</h2>
  <div class="route" aria-label="장날 진행">${Array.from({length:G.STAGES},(_,i)=>`<span class="${i+1<run.stage?'past':i+1===run.stage?'current':''}">${i+1}</span>`).join('')}</div>
  <p class="muted">${G.difficulty(run).name} · ${next?'다음 목표 '+won(next)+'냥':'마지막 장날'}</p>
  ${run.starter?`<p class="muted starter-note">${G.STARTERS[run.starter].name}</p>`:''}
  ${upcoming?`<p class="condition">다음 장날 제약 · <b>${upcoming.name}</b><br>${upcoming.desc}</p>`:rule?`<p class="condition"><b>${rule.name}</b> · ${run.condition.until}번째 장날까지<br>${rule.desc}</p>`:''}`
 const history=run.history??[]
 $('#history').innerHTML=`<h2>낙하 장부</h2>${history.length?`<ul class="ledger">${[...history].reverse().map(item=>`<li><span>${practice()?'':item.stage+'장 · '}${item.drop}번째 낙하</span><b>+${won(item.gain)}냥</b></li>`).join('')}</ul>`:'<p class="muted">첫 낙하를 기다리는 중</p>'}`
 $('#relics').setAttribute('aria-label','보유 부적')
 const relics=run.relics.map(id=>`<button type="button" class="chip" data-relic="${id}" aria-label="${RELICS[id].name}" title="${RELICS[id].name} · ${RELICS[id].desc}">${relicPicture(id,23)}</button>`).join('')
 $('#relics').innerHTML=relics;$('#hudRelics').innerHTML=relics
 const panel=$('#panel')
 panel.dataset.phase=sim?'drop':ui.moving!=null?'move':run.phase
 panel.parentElement.dataset.phase=panel.dataset.phase
 let html
 if(sim){
  html=`<div class="live"><small>이번 낙하</small><b id="live">+0냥</b></div>
  <p id="liveChain" class="muted"></p>
  <div class="row playback"><button type="button" data-act="pause">일시 정지</button><button type="button" data-act="speed">빠르기 ×${store.opt.speed}</button><button type="button" data-act="finish">바로 정산</button></div>`
 }else if(ui.moving!=null){
  const d=GADGETS[run.grid[ui.moving].id]
  html=`<p class="guide"><b>${icon(run.grid[ui.moving].id)} ${josa(d.name,'을','를')}</b> 옮길 빈 칸을 누르세요.</p><p class="muted" id="placementInfo"></p><div class="row"><button class="primary" type="button" data-act="confirmPlace" hidden>여기로 옮기기</button><button type="button" data-act="cancelMove">그만두기</button></div>`
 }else if(run.phase==='draft'){
  html=`<h3>장치 하나를 고르세요</h3><div class="cards n${run.offer.length}">${run.offer.map(gadgetCard).join('')}</div>
  <div class="row"><button type="button" data-act="reroll" ${run.springs<1?'disabled':''}>다시 뽑기 <small>태엽 −1</small></button><button type="button" data-act="skip">건너뛰기 <small>태엽 +1</small></button></div>`
 }else if(run.phase==='place'){
  const d=GADGETS[run.hand]
  html=`<p class="guide"><b>${icon(run.hand)} ${josa(d.name,'을','를')}</b> 놓을 칸을 판에서 누르세요.</p><p class="muted">${d.desc}</p>${G.launchX(run)!=null?`<p class="muted" data-next-lane>다음 구슬은 투입구 ${Math.round(G.launchX(run)/G.W*100)}% 지점에서 떨어집니다. 판 위 점선을 참고하세요.</p>`:''}<p class="muted" id="placementInfo"></p><div class="row"><button class="primary" type="button" data-act="confirmPlace" hidden>여기에 놓기</button><button type="button" data-act="unpick">다시 고르기</button></div>`
 }else if(run.phase==='aim'){
  html=G.launchX(run)!=null?`<p class="guide">투입구에서 구슬이 자동으로 떨어집니다.</p><button type="button" class="primary big" data-act="drop">구슬 떨어뜨리기</button>`:`<p class="guide">판을 눌러 떨어뜨릴 자리를 정하세요.</p>
  <div class="row controls"><button type="button" data-act="left" aria-label="왼쪽으로 조준">‹</button><button type="button" class="primary big" data-act="drop">구슬 떨어뜨리기</button><button type="button" data-act="right" aria-label="오른쪽으로 조준">›</button></div>
  <p class="muted">장치를 누르면 설명을 보고 옮기거나 치울 수 있습니다.</p>
  ${practice()?'<div class="row lab-actions"><button type="button" data-act="catalog">장치·부적 고르기</button><button type="button" data-act="share">배치 링크</button></div>':''}`
  if(!practice()&&left>0&&need>have)html+='<p class="muted" data-drop-goal>목표까지 '+won(need-have)+'냥 · 남은 '+left+'회 평균 '+won(Math.ceil((need-have)/left))+'냥 필요</p>'
 }else if(run.phase==='bank'){
  const remaining=G.drops(run)-run.drop
  html=`<div class="bank-stamp"><h3>장날 목표 달성</h3><b>${won(have)}냥</b></div>
  <p class="muted" data-bank-plan>지금 정산하면 태엽 ${run.springs} → ${run.springs+remaining}개. 더 진행하면 장치를 한 번 더 고르고 정산용 낙하는 ${remaining-1}회 남습니다.</p>
  <div class="row"><button type="button" class="primary" data-act="bank">장날 정산 <small>태엽 +${remaining}</small></button><button type="button" data-act="extend">한 번 더 낙하</button></div>`
 }else if(run.phase==='condition'){
  html=`<h3>다음 두 장날의 제약</h3><p class="muted">조건 하나를 고른 뒤 보상 부적을 받습니다.</p><div class="cards conditions">${run.offer.map((id,i)=>`<button type="button" class="card" data-pick="${i}"><b>${G.CONDITIONS[id].name}</b><p>${G.CONDITIONS[id].desc}</p></button>`).join('')}</div>`
 }else if(run.phase==='relic'){
  const spare=run.last?.spare||0
  html=`<h3>장날 통과! 부적 하나를 고르세요</h3>${spare?`<p class="muted">남은 낙하 ${spare}번을 태엽 ${spare}개로 바꿨습니다.</p>`:''}<div class="cards n${run.offer.length}">${run.offer.map(relicCard).join('')}</div>`
 }else{
  const win=run.phase==='won'
  html=`${window.RogueStage?.art(win)||''}<h3>${win?'여덟 장날을 모두 치렀습니다!':'공방 문을 닫았습니다'}</h3>
  <p class="muted">${win?'공방을 지켜 냈습니다.':run.stage+'번째 장날의 목표 '+won(need)+'냥에 '+won(Math.max(0,need-run.earned))+'냥이 모자랐습니다.'}</p>
  <ul class="ledger"><li><span>총수익</span><b>${won(run.total)}냥</b></li><li><span>가장 큰 낙하</span><b>${won(run.best)}냥</b></li>${scoreRows(run.ledger,3)}</ul>
  <div class="row"><button type="button" class="primary" data-act="again">다시 하기</button><button type="button" data-act="title">처음 화면</button></div>`
 }
 const last=run.last
 const placements=G.layout(run.board).slots.flatMap(slot=>{
  const cell=run.grid[slot.i]
  return cell?.hits!=null?[{slot,cell}]:[]
 }).sort((a,b)=>b.cell.earned-a.cell.earned)
 const ledger=placements.map(({slot,cell})=>
  `<li><span>${slot.row+1}행 ${slot.col+1}열 · ${GADGETS[cell.id].name} ×${won(cell.hits)}<br><small>${window.rogueReview?.('guseulbi',cell)||''}</small></span><b>${won(cell.earned??0)}냥</b></li>`).join('')
 panel.innerHTML=html+(!sim&&last?`<details class="receipt"><summary>직전 낙하 <b>+${won(last.gain)}냥</b></summary>
  <p class="muted">${last.hits==null?'':`장치 발동 ${won(last.hits)}회 · 구슬 ${won(last.balls)}개`}${last.spare?` · 태엽 +${last.spare}`:''}</p>
  ${last.sources?`<ul class="ledger" aria-label="직전 낙하 수익 내역">${scoreRows(last.sources)}</ul>`:''}</details>`:'')+
  (ledger&&!sim?`<details class="receipt"><summary>현재 장치별 누적 수익</summary><ul class="ledger">${ledger}</ul></details>`:'')
 ui.touchSlot=null
 preview(null)
 if(run.phase==='aim'&&ui.moving==null)aimAt(ui.aim)
}

// ---------- 입력 ----------
function point(e){
 const r=canvas.getBoundingClientRect()
 if(isRotated())return{x:(e.clientY-r.top)*G.W/r.height,y:(r.right-e.clientX)*G.H/r.width}
 return{x:(e.clientX-r.left)*G.W/r.width,y:(e.clientY-r.top)*G.H/r.height}
}
function slotAt(p,reach){
 let best=null
 for(const s of G.layout(run.board).slots){const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<reach){reach=d;best=s}}
 return best
}
function deviceAt(p){
 const aspect=scaleX/scaleY
 let nearest=null,reach=Infinity
 for(const s of G.layout(run.board).slots){
  if(!run.grid[s.i])continue
  const {size,y}=deviceArt(s,aspect,G.BIN_Y)
  const distance=Math.hypot((s.x-p.x)*aspect,y-p.y)
  if(distance<=size*.48+3&&distance<reach){nearest=s;reach=distance}
 }
 return nearest
}
function aimAt(x){
 const launch=G.launchX(run)
 if(launch!=null){ui.aim=launch;$('#boardhint').textContent='자동 투입구. 스페이스로 구슬을 떨어뜨립니다.';return}
 ui.aim=clamp(x,G.RB+2,G.W-G.RB-2)
 $('#boardhint').textContent='조준 위치 '+Math.round(ui.aim/G.W*100)+'%.'
}
function placementLinks(slot,id=run.hand??run.grid[ui.moving]?.id){
 const neighbors=G.layout(run.board).near[slot.i]
 return neighbors.filter(i=>{
  const neighbor=run.grid[i]?.id
  return id&&neighbor&&i!==ui.moving&&(linksTo(id,neighbor)||linksTo(neighbor,id))
 })
}
function preview(slot){
 ui.hover=slot?.i??null
 const info=$('#placementInfo')
 if(!info)return
 const near=slot?G.layout(run.board).near[slot.i]:[]
 const names=near.filter(i=>i!==ui.moving&&run.grid[i]).map(i=>GADGETS[run.grid[i].id].name)
 const links=slot?placementLinks(slot):[]
 const old=slot&&run.grid[slot.i]
 const confirm=$('[data-act="confirmPlace"]')
 confirm.hidden=!slot||ui.touchSlot!==slot.i
 confirm.disabled=ui.moving!=null&&!!old
 confirm.textContent=ui.moving!=null?'여기로 옮기기':old?'이 장치 교체':'여기에 놓기'
 info.textContent=slot?`${slot.row+1}행 ${slot.col+1}열 · ${old?GADGETS[old.id].name+' (발동 '+won(old.hits||0)+'회 · 누적 '+won(old.earned||0)+'냥)':'빈 못'} · 인접 장치 ${names.join(', ')||'없음'}${links.length?' · 연계 '+links.map(i=>GADGETS[run.grid[i].id].name).join(', '):''}`:'판에서 칸을 가리키면 인접 장치를 볼 수 있습니다.'
 $('#boardhint').textContent=info.textContent
}
function selectSlot(s,confirmed=false){
 if(ui.moving!=null){
  if(s&&G.move(run,ui.moving,s.i)){ui.moving=null;beep(520);save();refresh()}
  else say('빈 칸을 눌러 주세요.')
  return
 }
 if(!s)return
 const old=run.grid[s.i]
 if(old&&ui.replace!==s.i&&!confirmed){ui.replace=s.i;say('한 번 더 선택하면 '+josa(GADGETS[old.id].name,'을','를')+' 치우고 놓습니다.');return}
 ui.replace=null
 if(G.place(run,s.i)){ui.flash[s.i]=performance.now();beep(660,.12);save();refresh();window.RogueStage?.cue('place','','.board canvas')}
}
function down(e){
 inspectCandidate=null
 if(!run||sim)return
 const p=point(e),s=slotAt(p,24)
 if(ui.moving!=null||run.phase==='place'){
  const touch=e.pointerType==='touch',confirmed=touch&&s&&ui.touchSlot===s.i
  ui.touchSlot=touch?s?.i??null:null
  preview(s)
  if(!touch||confirmed)selectSlot(s,confirmed)
  return
 }
 if(run.phase==='aim'||run.phase==='draft'){
  const target=deviceAt(p)
  if(target){inspectCandidate=target.i;return}
 }
 if(run.phase==='aim'){
  if(G.launchX(run)!=null){if(p.y<68&&Math.abs(p.x-ui.aim)<33)act('drop');return}
  dragging=true;aimAt(p.x)
  canvas.setPointerCapture?.(e.pointerId)
 }
}
addEventListener('keydown',e=>{
 if(!run||sim||dialog.open)return
 if((run.phase==='place'||ui.moving!=null)&&e.target===canvas){
  const {slots}=G.layout(run.board),current=slots.find(s=>s.i===ui.hover)
  const dx=({ArrowLeft:-1,ArrowRight:1})[e.key]??0,dy=({ArrowUp:-1,ArrowDown:1})[e.key]??0
  if(dx||dy){
   const next=current?slots.filter(s=>dx?s.row===current.row&&Math.sign(s.x-current.x)===dx:s.row===current.row+dy)
    .sort((a,b)=>Math.abs(a.x-current.x)-Math.abs(b.x-current.x))[0]:slots[0]
   if(next)preview(next)
   e.preventDefault()
  }
  if(e.key==='Enter'||e.key===' '){selectSlot(current??slots[0]);e.preventDefault()}
  return
 }
 if(run.phase!=='aim'||ui.moving!=null||e.target.closest?.('summary'))return
 if(G.launchX(run)==null&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){aimAt(ui.aim+(e.key==='ArrowLeft'?-6:6));e.preventDefault()}
 if(e.key===' '&&!e.target.closest?.('button')){act('drop');e.preventDefault()}
})

function open(html){dialog.innerHTML=html;if(!dialog.open)dialog.showModal()}
const closeRow='<div class="row"><button type="button" class="primary" data-act="close">닫기</button></div>'
function inspect(slot){
 const cell=run.grid[slot],d=GADGETS[cell.id]
 const position=G.layout(run.board).slots.find(x=>x.i===slot)
 const partners=placementLinks(position,cell.id).map(i=>GADGETS[run.grid[i].id].name)
 open(`<h2>${icon(cell.id)} ${d.name}</h2><p class="meta">${tagChip(d.tag)}${stars(d.rare)}</p><p>${d.desc}</p>
 ${cell.hits!=null?`<p class="muted">이 장치의 기록 · 발동 ${won(cell.hits)}회 · 수익 ${won(cell.earned)}냥</p>`:''}
 <p data-links>인접 연계 · ${partners.join(', ')||'없음'}<br>${practice()?'연습 중 무료 이동':run.springs?'이동 후 태엽 '+(run.springs-1)+'개':'태엽 1개가 있어야 이동할 수 있습니다.'}</p>
 ${cell.hits===0?'<p>아직 발동하지 않았습니다. 구슬이 이 위치를 지나는지, 위 발동 조건을 만족하는지 확인하세요.</p>':''}
 <p class="muted">${d.name} 종류 전체 수익 · ${won(run.ledger[cell.id]||0)}냥</p>
 <div class="row"><button type="button" data-act="move" data-slot="${slot}" ${!practice()&&run.springs<1?'disabled':''}>옮기기${practice()?'':' · 태엽 1'}</button><button type="button" data-act="scrap" data-slot="${slot}">치우기</button><button type="button" class="primary" data-act="close">닫기</button></div>`)
}
function help(){
 open(`<h2>놀이 방법</h2><rogue-lesson data-game="guseulbi"></rogue-lesson><ol class="help">
 <li><b>목표</b> 장날마다 제한된 낙하 횟수 안에 정해진 금액을 벌어야 합니다. 여덟 번째 장날까지 넘기면 승리합니다.</li>
 <li><b>장치 놓기</b> 낙하 전마다 장치 하나를 골라 판에 놓습니다. 터치 화면에서는 칸을 먼저 눌러 연계를 살핀 뒤 배치를 확정합니다.</li>
 <li><b>낙하</b> 새 장날에서는 구슬이 투입구에서 자동으로 떨어집니다. 연습 공방에서는 직접 조준할 수 있습니다. 빈 못에 맞으면 1냥, 장치에 맞으면 그 장치가 울립니다.</li>
 <li><b>출구</b> 바닥의 출구마다 배수가 있습니다. 구슬이 빠져나갈 때 그 구슬이 번 돈에 덤이 붙습니다.</li>
 <li><b>태엽</b> 새 판에서 목표를 일찍 채우면 한 번 더 떨어뜨리거나, 장날을 정산해 남은 낙하만큼 태엽을 받습니다. 태엽으로 장치를 다시 뽑거나 옮깁니다.</li>
 <li><b>부적</b> 장날을 넘길 때마다 판 전체에 듣는 부적 하나를 고릅니다.</li>
 <li><b>장터 제약</b> 새 판에서 두 번째, 네 번째, 여섯 번째 장날을 넘기면 다음 두 장날에 적용할 제약을 고릅니다.</li>
 </ol>${closeRow}`)
 store.taught=true;save()
}
function codex(){
 const row=([id,d])=>`<li>${d.rare?icon(id):`<span class="ico">${d.icon}</span>`}<div><b>${d.name}</b> ${d.tag?tagChip(d.tag):''}${d.rare?stars(d.rare):''}<p>${d.desc}</p></div></li>`
 const gadgets=Object.entries(GADGETS).sort((a,b)=>a[1].rare-b[1].rare)
 open(`<h2>장치 도감</h2><ul class="codex">${gadgets.map(row).join('')}</ul><h2>부적</h2><ul class="codex">${Object.entries(RELICS).map(row).join('')}</ul>${closeRow}`)
}
function menu(){
 open(`<h2>${practice()?'연습 공방':run.stage+'번째 장날'}</h2>
 <ul class="ledger"><li><span>총수익</span><b>${won(run.total)}냥</b></li>${scoreRows(run.ledger,8)}</ul>
 <div class="stack">
  <button type="button" data-act="journal">낙하 장부와 부적</button>
  <button type="button" data-act="help">놀이 방법</button>
  <button type="button" data-act="codex">장치 도감</button>
  <button type="button" data-act="sound">소리 ${store.opt.sound?'끄기':'켜기'}</button>
  <button type="button" data-act="display">화면 설정</button>
  <button type="button" data-act="title">${practice()?'연습 끝내기':'처음 화면으로 · 판은 저장됩니다'}</button>
  <button type="button" data-act="quit">이번 판 포기</button>
  <button type="button" class="primary" data-act="close">닫기</button>
 </div>`)
}

function record(){
 const b=store.best
 b.stage=Math.max(b.stage,run.phase==='won'?G.STAGES:run.stage-1)
 b.total=Math.max(b.total,run.total)
 if(run.phase==='won')b.wins++
 store.run=null;save()
}
function begin(mode='market',shared=null){
 sim=null;dragging=false;inspectCandidate=null
 if(dialog.open)dialog.close()
 run=shared?.run??G.newRun((Math.random()*2**31)|0,ui.board,mode,store.opt.level,store.opt.starter)
 if(!practice()){store.run=run;store.best.runs++}
 ui.aim=shared?.x??G.W/2;ui.board=run.board;ui.moving=ui.replace=ui.hover=null;ui.fx=[];ui.flash={}
 save();play()
 if(!practice()&&!store.taught)help()
 else if(!shared)window.RogueStage?.intro?.()
}

function catalog(){
 const items=Object.entries({...GADGETS,...RELICS}).map(([id,d])=>`<button type="button" data-lab="${id}" title="${d.desc}" ${d.rare?'':`aria-pressed="${G.has(run,id)}"`}>${d.rare?icon(id):d.icon} ${d.name}</button>`).join('')
 open(`<h2>연습 공방 · 장치와 부적</h2><p class="muted">장치를 고르면 배치할 수 있습니다. 부적을 고르면 효과가 켜지거나 꺼집니다.</p><div class="catalog">${items}</div>${closeRow}`)
}

function share(){
 const url=new URL(location.href)
 url.hash=new URLSearchParams({lab:G.practiceBlueprint(run,ui.aim)}).toString()
 open(`<h2>연습 공방 배치 링크</h2><p class="muted">판, 장치, 부적, 조준 위치를 담습니다. 링크를 열면 장치 상태와 수익이 초기화된 연습판이 시작됩니다.</p>
 <label for="shareUrl">배치 링크</label><input id="shareUrl" type="url" readonly><p id="shareResult" class="muted" role="status"></p>
 <div class="row"><button class="primary" type="button" data-act="copyShare">링크 복사</button><button type="button" data-act="close">닫기</button></div>`)
 $('#shareUrl').value=url.href
}

async function copyShare(){
 const input=$('#shareUrl'),message=$('#shareResult')
 try{await navigator.clipboard.writeText(input.value);message.textContent='링크를 복사했습니다.'}
 catch{input.focus();input.select();message.textContent='선택된 링크를 직접 복사하세요.'}
}

function act(name,el){
 if(name==='close'){dialog.close();return}
 if(name==='display'){displayOptions();return}
 if(name==='landscape'||name==='portrait'){
  store.opt.layout=name;root.dataset.layout=name;save();fit()
  void lockOrientation();displayOptions();return
 }
 if(name==='fullscreen'){
  store.opt.fullscreen=!store.opt.fullscreen;save()
  if(store.opt.fullscreen){fullscreenTried=false;dialog.close();void enterFullscreen()}
  else{
   try{screen.orientation?.unlock?.()}catch{}
   if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{})
   displayOptions()
  }
  return
 }
 if(name==='help'){help();return}
 if(name==='codex'){codex();return}
 if(name==='new'){void enterFullscreen();begin();return}
 if(name==='practice'){void enterFullscreen();begin('practice');return}
 if(name==='resume'){void enterFullscreen();run=store.run;ui.board=run.board;ui.aim=G.W/2;ui.moving=ui.replace=null;ui.fx=[];ui.flash={};play();return}
 if(name==='mute'){store.opt.sound=!store.opt.sound;el.setAttribute('aria-pressed',!store.opt.sound);el.innerHTML=icon(store.opt.sound?'ui-sound':'ui-mute');save();return}
 if(name==='sound'){act('mute',$('[data-act="mute"]'));menu();return}
 if(!run)return
 if(name==='menu'){menu();return}
 if(name==='journal'){
  open(`<section class="journal-detail">${$('#route').innerHTML}<h2>보유 부적</h2><div class="relics">${$('#relics').innerHTML||'<p class="muted">아직 없습니다.</p>'}</div>${$('#history').innerHTML}</section>${closeRow}`)
  return
 }
 if(name==='title'){dialog.close();title();return}
 if(name==='again'){
  ui.board=run.board;store.opt.level=run.difficulty??'normal';store.opt.starter=run.starter??'basic'
  begin();return
 }
 if(name==='quit'){
  if(el.dataset.sure){dialog.close();sim=null;if(practice()){title();return}run.phase='over';record();refresh()}
  else{el.dataset.sure=1;el.textContent='정말 포기하려면 한 번 더 누르세요'}
  return
 }
 if(name==='speed'){
  const speeds=[1,2,4,.5]
  store.opt.speed=speeds[(speeds.indexOf(store.opt.speed)+1)%speeds.length]
  save();el.textContent='빠르기 ×'+store.opt.speed;return
 }
 if(name==='pause'&&sim){ui.paused=!ui.paused;el.textContent=ui.paused?'계속 재생':'일시 정지';return}
 if(name==='finish'){if(sim){sim.quiet=true;sim.events.length=0;while(!sim.done)G.stepDrop(sim);settle()}return}
 if(sim)return
 if(name==='catalog'&&practice()){catalog();return}
 if(name==='share'&&practice()){share();return}
 if(name==='copyShare'&&practice()){void copyShare();return}
 if(name==='confirmPlace'){
  if(ui.touchSlot!=null)selectSlot(G.SLOTS[ui.touchSlot],true)
  return
 }
 if(name==='bank'||name==='extend'){
  if(G.bank(run,name==='extend')){
   if(run.phase==='won'){fanfare([0,2,4,5,7,9,10]);record()}
   else if(name==='bank'){fanfare([2,4,7]);say(run.stage+'번째 장날 통과!')}
   save();refresh()
  }
  return
 }
 if(name==='left'||name==='right'){aimAt(ui.aim+(name==='left'?-6:6));return}
 if(name==='move'){dialog.close();ui.moving=Number(el.dataset.slot);refresh();canvas.focus();return}
 if(name==='cancelMove'){ui.moving=null;refresh();return}
 if(name==='scrap'){
  if(el.dataset.sure){dialog.close();G.scrap(run,Number(el.dataset.slot));save();refresh()}
  else{el.dataset.sure=1;el.textContent='한 번 더 누르면 치웁니다'}
  return
 }
 if(name==='unpick'){ui.replace=null;G.unpick(run);save();refresh();return}
 if(name==='reroll'){if(G.reroll(run)){beep(440);save();refresh()}return}
 if(name==='skip'){if(G.skip(run)){save();refresh()}return}
 if(name==='drop'){
  if(run.phase!=='aim'||ui.moving!=null)return
  void enterFullscreen()
  sim=G.startDrop(run,ui.aim);carry=0;combo=0;ui.paused=false;ui.goalRung=false;ui.duck=0
  consume();refresh()
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act],[data-pick],[data-board],[data-relic],[data-lab]')
 if(!el||el.disabled)return
 if(el.dataset.act)act(el.dataset.act,el)
 else if(el.dataset.board){
  ui.board=el.dataset.board
  for(const button of app.querySelectorAll('[data-board]'))button.setAttribute('aria-pressed',button===el)
 }
 else if(el.dataset.relic){const d=RELICS[el.dataset.relic];open(`<h2>${relicPicture(el.dataset.relic,36)} ${d.name}</h2><p>${d.desc}</p>${closeRow}`)}
 else if(el.dataset.lab&&G.practicePick(run,el.dataset.lab)){
  refresh()
  if(run.phase==='place'){dialog.close();canvas.focus()}
  else el.setAttribute('aria-pressed',G.has(run,el.dataset.lab))
 }
 else if(run&&!sim&&G.pick(run,Number(el.dataset.pick))){
  beep(587,.12);save();refresh()
  if(run.phase==='place')window.RogueStage?.cue(GADGETS[run.hand]?.rare>1?'rare':'place','','.board canvas')
  if(run.phase==='place'&&e.detail===0)canvas.focus()
 }
})
app.addEventListener('change',e=>{
 const id=e.target.id,choices=id==='level'?G.DIFFICULTIES:id==='starter'?G.STARTERS:null
 if(!choices)return
 store.opt[id]=e.target.value
 $('#'+id+'Note').textContent=choices[e.target.value].desc
 save()
})
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})

// ---------- 낙하 진행 ----------
function text(x,y,s,color='#ffe08a',size=12){
 if(reducedMotion.matches)return
 ui.fx.push({k:'text',x:clamp(x,14,G.W-14),y,s,color,size,born:performance.now()})
 if(ui.fx.length>140)ui.fx.splice(0,ui.fx.length-140)
}
function consume(){
 if(!sim||!sim.events.length)return
 const now=performance.now(),sums=new Map()
 for(const e of sim.events){
  if(e.k==='earn'){
   const key=e.slot??Math.round(e.x/12)+'/'+Math.round(e.y/12),sum=sums.get(key)
   if(sum){sum.a+=e.a;if(sum.m!==e.m)sum.m=1}
   else sums.set(key,{x:e.x,y:e.y,a:e.a,gadget:e.slot!=null,m:e.m})
  }else if(e.k==='hit'){
   ui.flash[e.slot]=now;beep(note(combo++),.1,e.depth?'sine':'triangle',.05,e.x)
   if(combo===5||combo===10||combo%25===0)window.RogueStage?.cue('combo','장치 '+combo+'회',null,e.x*2/G.W-1)
   if(e.depth){
    ring(e,'#ff8cac',28)
    if(e.from&&!reducedMotion.matches&&ui.fx.length<140)ui.fx.push({k:'link',x:e.x,y:e.y,from:e.from,born:now})
   }
  }else if(e.k==='pin'){ring(e,'#f7ecd2',9);beep((run.board==='glass'?2050:run.board==='hill'?920:1500)+Math.random()*180,.03,'sine',.018,e.x)}
  else if(e.k==='exit'){ring(e,'#8fe3c2',30);if(e.a)text(e.x,e.y,'+'+won(e.a),'#8fe3c2',14);beep(196,.16,'sine',.06)}
  else if(e.k==='blast')ring(e,'#ff9660',90)
  else if(e.k==='wall')ring(e,'#ffe08a',12)
  else if(e.k==='wheel'){ring(e,'#8fe3c2',34);beep(280,.12,'triangle',.05,e.x)}
  else if(e.k==='spawn'||e.k==='warp')ring(e,'#ae91ff',24)
 }
 // E9-P4b: the target used to be announced only after the drop, right on top of the last
 // chain notes and in the same triangle voice. Ring it once, the moment it is crossed,
 // in a higher bell voice, and hold the chain notes back while it sounds.
 if(!ui.goalRung&&run.mode!=='practice'&&run.earned<G.quota(run)&&run.earned+sim.gain>=G.quota(run)){
  ui.goalRung=true;ui.duck=now+480
  const bell=(f,d)=>{ui.bell=true;lastBeep=0;beep(f,d,'sine',.08);ui.bell=false}
  bell(1319,.2);setTimeout(()=>bell(1760,.26),130)
  text(G.W/2,G.TOP_Y+80,'목표 달성','#8ff0d5',17)
  window.RogueStage?.cue('coin','목표 달성','.board canvas')
 }
 for(const s of sums.values())if(s.gadget||s.a>=3){
  text(s.x,s.y-16,'+'+won(s.a),s.gadget?'#ffe08a':'#f7ecd2',s.a>=50?16:s.a>=10?13:11)
  if(s.gadget&&s.m>1)text(s.x,s.y-31,'×'+Number(s.m.toFixed(2)),'#8ff0d5',9)
 }
 sim.events.length=0
}
function ring(event,color,size){
 if(!reducedMotion.matches&&ui.fx.length<140)ui.fx.push({k:'ring',x:event.x,y:event.y,color,born:performance.now(),size})
}
function settle(){
 const before=run.stage,result=G.endDrop(run,sim)
 consume();sim=null
 text(G.W/2,G.H/2,'+'+won(result.gain)+'냥','#ffe08a',26)
 if(run.phase==='won'){fanfare([0,2,4,5,7,9,10]);record()}
 else if(run.phase==='over'){beep(147,.5,'sawtooth',.05);record()}
 else{
  if(result.cleared){window.RogueStage?.cue('win','장날 통과');fanfare([2,4,7]);say(before+'번째 장날 통과!')}
  else if(result.targetReached&&!ui.goalRung)fanfare([2,4])
  save()
 }
 refresh()
}

// ---------- 그리기 ----------
function gadgetsNow(){
 if(sim)return sim.gs
 const list=[]
 for(const s of G.layout(run.board).slots){const cell=run.grid[s.i];if(cell)list.push({slot:s.i,x:s.x,y:s.y,id:cell.id,def:GADGETS[cell.id],st:cell.st,d:{hits:0,used:0}})}
 return list
}
// 게임 좌표는 유지하고 가로판에서 구슬, 삽화, 글자의 비율을 보정한다.
function roundMark(c,x,y,paint){
 c.save();c.translate(x,y);c.scale(scaleY/scaleX,1);paint();c.restore()
}
function paintedPlate(c,x,y,w,h,r,fill,line,width=1.5){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
function paintBoard(c){
 const timber=c.createLinearGradient(0,0,G.W,G.H)
 timber.addColorStop(0,'#f4c78c');timber.addColorStop(.48,'#b36e4a');timber.addColorStop(1,'#e6a56a')
 const cloth=c.createLinearGradient(0,0,0,G.H)
 const [light,dark]=({yard:['#604035','#3c2632'],canal:['#144e5d','#142743'],hill:['#305341','#172d30'],glass:['#56426b','#292143']})[run.board]
 cloth.addColorStop(0,light);cloth.addColorStop(1,dark)
 c.fillStyle='#472630';c.fillRect(0,0,G.W,G.H)
 paintedPlate(c,2,4,G.W-4,G.H-8,13,timber,'#69382e',2)
 paintedPlate(c,5,8,G.W-10,G.H-16,11,timber,'#ffe1a6',1)
 paintedPlate(c,12,39,G.W-24,G.BIN_Y-27,8,cloth,'#4a282c',3)
 if(landscapes.naturalWidth){
  const area=run.stage===G.STAGES?4:({yard:0,canal:1,hill:2,glass:3})[run.board]
  c.save()
  c.globalAlpha=.17
  c.drawImage(landscapes,184*area,736,184,184,15,42,G.W-30,G.BIN_Y-33)
  c.restore()
 }
 // Inlaid waves, ridges, cut glass and garden rosettes are cached once per board.
 c.save()
 c.strokeStyle='#ffe8ba20';c.lineWidth=1.1
 for(let y=62;y<G.BIN_Y-28;y+=54)for(let x=36;x<G.W-18;x+=48){
  c.beginPath()
  if(run.board==='canal'){
   for(const radius of [8,13,18]){c.moveTo(x-radius,y);c.arc(x,y,radius,Math.PI,Math.PI*2)}
  }else if(run.board==='hill'){
   c.moveTo(x-19,y+8);c.lineTo(x-2,y-12);c.lineTo(x+12,y+8);c.lineTo(x+19,y-3)
  }else if(run.board==='glass'){
   c.moveTo(x,y-16);c.lineTo(x+10,y);c.lineTo(x,y+16);c.lineTo(x-10,y);c.closePath()
   c.moveTo(x,y-16);c.lineTo(x,y+16)
  }else for(let j=0;j<4;j++){c.moveTo(x,y);c.ellipse(x+Math.cos(j*Math.PI/2)*6,y+Math.sin(j*Math.PI/2)*6,6,3,j*Math.PI/2,0,Math.PI*2)}
  c.stroke()
 }
 c.restore()
 c.fillStyle='#ffcc8826'
 for(let i=0;i<170;i++)c.fillRect(16+(i*97)%(G.W-32),49+(i*211)%(G.BIN_Y-55),i%3+1,1)
 const center=G.W/2,profile=frameProfile(run.board,G.layout(run.board).slots,G.W,G.BIN_Y)
 c.beginPath()
 profile.forEach(({y,half},i)=>i?c.lineTo(center-half,y):c.moveTo(center-half,y))
 for(const {y,half} of profile.slice().reverse())c.lineTo(center+half,y)
 c.closePath();c.fillStyle='#c98d5422';c.fill()
 c.lineJoin='round'
 for(const [width,color] of [[10,'#40262b'],[7,'#d39a62'],[2,'#f7d495']]){
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 c.strokeStyle='#704132';c.lineWidth=1
 for(const x of [8,G.W-8])for(let y=66,i=0;y<G.BIN_Y-5;y+=45,i++){
  c.beginPath();c.moveTo(x-3,y);c.quadraticCurveTo(x+2,y-9*Math.cos(i),x+3,y+6);c.stroke()
 }
 // 옥빛 기와와 단청을 얹은 투입 레일.
 paintedPlate(c,9,10,G.W-18,36,10,'#225c58','#51303a',2)
 paintedPlate(c,15,13,G.W-30,20,7,'#429984','#a3d2ac',1)
 paintedPlate(c,22,20,G.W-44,22,8,'#34232b','#794b40',1.4)
 c.strokeStyle='#dda878';c.lineWidth=1
 for(let x=31;x<G.W-29;x+=14){c.beginPath();c.moveTo(x,24);c.lineTo(x,34);c.stroke()}
 for(const x of [8,G.W-8])for(const y of [53,G.BIN_Y-9]){
  c.fillStyle='#684235';c.beginPath();c.ellipse(x,y,3,7,0,0,7);c.fill()
  c.fillStyle='#ffe0a0';c.beginPath();c.ellipse(x,y-1,1.6,3.8,0,0,7);c.fill()
 }
 paintedPlate(c,5,G.BIN_Y-4,G.W-10,G.H-G.BIN_Y+1,8,'#a96b48','#52313a',2)
}
const boardBackdrops=new Map(),landscapes=new Image()
landscapes.onload=()=>boardBackdrops.clear()
landscapes.src='folio-guseulbi.webp'
function boardBackdrop(){
 const key=run.board+(run.stage===G.STAGES?'-last':'')
 if(!boardBackdrops.has(key)){
  const background=document.createElement('canvas')
  background.width=G.W*2;background.height=G.H*2
  const art=background.getContext('2d')
  art.scale(2,2);paintBoard(art)
  boardBackdrops.set(key,background)
 }
 return boardBackdrops.get(key)
}
function draw(now){
 const c=ctx,{slots,near}=G.layout(run.board),bins=G.BOARDS[run.board].bins,t=reducedMotion.matches?0:now/1000
 c.setTransform(scaleX,0,0,scaleY,0,0)
 c.drawImage(boardBackdrop(),0,0,G.W,G.H)
 // 출구
 const bw=G.W/bins.length
 c.textAlign='center';c.textBaseline='middle'
 bins.forEach((m,i)=>{
  const bonus=m>1,x=i*bw
  paintedPlate(c,x+5,G.BIN_Y+5,bw-10,G.H-G.BIN_Y-14,6,bonus?'#295d55':'#623e3d','#4c2d32',2)
  paintedPlate(c,x+9,G.H-38,bw-18,29,6,bonus?'#d3e5a7':'#f5d399',bonus?'#78a682':'#bb8657',1.3)
  roundMark(c,x+bw/2,G.H-23,()=>{
   c.fillStyle=bonus?'#284838':'#512c30';c.font='900 20px system-ui,sans-serif';c.fillText('×'+m.toFixed(1),0,0)
  })
 })
 c.strokeStyle='#d9b56a';c.lineWidth=3;c.lineCap='round'
 for(let i=1;i<bins.length;i++){c.beginPath();c.moveTo(i*bw,G.BIN_Y+4);c.lineTo(i*bw,G.H);c.stroke()}
 // 못과 장치
 const placing=!sim&&(run.phase==='place'||ui.moving!=null),pulse=.5+.5*Math.sin(t*5)
 const hovered=placing&&slots.find(s=>s.i===ui.hover)
 const neighbors=hovered?near[hovered.i]:[]
 if(hovered){
  const links=placementLinks(hovered)
  for(const s of slots)if(neighbors.includes(s.i)){
   c.strokeStyle=links.includes(s.i)?'#96f4bb':'#f6bd6e66';c.lineWidth=links.includes(s.i)?3:1.5
   c.beginPath();c.moveTo(hovered.x,hovered.y);c.lineTo(s.x,s.y);c.stroke()
  }
  const previewId=run.hand??run.grid[ui.moving]?.id
  if(GADGETS[previewId]?.pull){
   c.strokeStyle='#f6bd6e77';c.setLineDash([4,3])
   c.beginPath();c.arc(hovered.x,hovered.y,92,0,7);c.stroke();c.setLineDash([])
  }
 }
 const live=Object.fromEntries(gadgetsNow().map(g=>[g.slot,g]))
 for(const wheel of G.BOARDS[run.board].wheels??[]){
  c.save();c.translate(wheel.x,wheel.y);c.scale(scaleY/scaleX,1);c.rotate(sim?t*2*wheel.direction:0)
  c.fillStyle='#305b63';c.strokeStyle='#81cdd0';c.lineWidth=3
  c.beginPath();c.arc(0,0,wheel.r,0,7);c.fill();c.stroke()
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.fillStyle='#aad8bf';c.fillRect(-3,4,6,14)}
  c.fillStyle='#e6af6b';c.beginPath();c.arc(0,0,5,0,7);c.fill()
  c.restore()
 }
 for(const s of slots){
  const g=live[s.i]
  if(!g){
   roundMark(c,s.x,s.y,()=>{
    c.fillStyle='#312033';c.beginPath();c.arc(0,2,6,0,7);c.fill()
    c.fillStyle='#efbc86';c.beginPath();c.arc(0,0,4.7,0,7);c.fill()
    c.fillStyle='#fff1bf';c.beginPath();c.arc(-1.3,-1.3,1.6,0,7);c.fill()
   })
   if(placing){c.strokeStyle=neighbors.includes(s.i)?'#ffc778':`rgba(143,227,194,${.32+.2*pulse})`;c.lineWidth=1.6;c.beginPath();c.arc(s.x,s.y,11+pulse*2,0,7);c.stroke()}
   continue
  }
  const age=(now-(ui.flash[s.i]||-1e9))/1000,pop=age<.22&&!reducedMotion.matches?1-age/.22:0,gone=g.def.solid&&!g.def.solid(g)
  const r=G.RG*(1+pop*.22),color=TAGS[g.def.tag].color
  c.globalAlpha=gone?.25:1
  if(pop){c.fillStyle=color;c.globalAlpha=pop*.35;c.beginPath();c.arc(s.x,s.y,r+7,0,7);c.fill();c.globalAlpha=gone?.25:1}
  const id=g.id==='egg'&&g.st.hatched?'chick':g.id==='sprout'&&g.st.n>=8?'shrub':g.id
  const {size,y}=deviceArt(s,scaleX/scaleY,G.BIN_Y,pop)
  roundMark(c,s.x,y,()=>{
   c.fillStyle='#27181c66'
   c.beginPath();c.ellipse(0,size*.33,size*.23,size*.071,0,0,7);c.fill()
   c.drawImage(sprite(id),-size/2,-size/2,size,size)
  })
  const badge=g.def.badge?.(g)
  if(badge){
   roundMark(c,s.x,y,()=>{
    c.font='900 14px system-ui,sans-serif'
    const w=c.measureText(badge).width+10,bx=size*.19,by=size*.36
    paintedPlate(c,bx-w/2,by-8,w,16,6,'#fff0c7','#55333a',1.4)
    c.fillStyle='#4c2931';c.fillText(badge,bx,by)
   })
  }
  c.globalAlpha=1
  if(ui.moving===s.i||(run.phase==='place'&&ui.replace===s.i)){c.strokeStyle='#f29a9a';c.lineWidth=2;c.setLineDash([4,3]);c.beginPath();c.arc(s.x,s.y,G.RG+5,0,7);c.stroke();c.setLineDash([])}
  else if(!sim&&run.phase==='place'){c.strokeStyle='#f29a9a55';c.lineWidth=1;c.beginPath();c.arc(s.x,s.y,G.RG+4,0,7);c.stroke()}
 }
 if(hovered){
  c.strokeStyle='#ffcf83';c.lineWidth=2.5;c.beginPath();c.arc(hovered.x,hovered.y,19,0,7);c.stroke()
 }
 for(let i=1;i<bins.length;i++)for(let j=0;j<3;j++){c.fillStyle='#f0d48f';c.beginPath();c.arc(i*bw,G.BIN_Y+4+j*14,4,0,7);c.fill()}
 // 자석이 당기는 범위
 if(sim)for(const m of sim.magnets){c.strokeStyle='#d9b25f22';c.lineWidth=1;c.beginPath();c.arc(m.x,m.y,92,0,7);c.stroke()}
 // 겨냥
 if(!sim&&run.phase==='aim'&&ui.moving==null){
  c.strokeStyle='#f7ecd255';c.lineWidth=1;c.setLineDash([3,5])
  c.beginPath();c.moveTo(ui.aim,G.TOP_Y+10);c.lineTo(ui.aim,G.launchX(run)==null?G.BIN_Y:85);c.stroke();c.setLineDash([])
  roundMark(c,ui.aim,G.TOP_Y,()=>{
   paintedPlate(c,-23,-19,46,39,11,'#e89473','#582f36',3)
   paintedPlate(c,-17,-15,34,30,9,'#583638','#ffdb98',2)
  })
  ball(c,ui.aim,G.TOP_Y+Math.sin(t*4)*2,{})
  if(G.has(run,'twin'))ball(c,ui.aim+(ui.aim<G.W/2?22:-22),G.TOP_Y+Math.cos(t*4)*2,{})
 }
 // E9: while placing, show where the next auto drop enters so the device can be put under it.
 const nextLane=!sim&&(run.phase==='place'||ui.moving!=null)?G.launchX(run):null
 if(nextLane!=null){
  c.save();c.strokeStyle='#ffd98a99';c.lineWidth=1.5;c.setLineDash([4,5])
  c.beginPath();c.moveTo(nextLane,G.TOP_Y+4);c.lineTo(nextLane,G.BIN_Y-30);c.stroke();c.setLineDash([])
  c.fillStyle='#ffd98a';c.beginPath();c.moveTo(nextLane-7,G.TOP_Y);c.lineTo(nextLane+7,G.TOP_Y);c.lineTo(nextLane,G.TOP_Y+10);c.closePath();c.fill()
  const lx=Math.max(34,Math.min(G.W-34,nextLane)),ly=G.TOP_Y+50
  c.fillStyle='#2b1d26e6';c.beginPath();c.roundRect?c.roundRect(lx-29,ly-10,58,19,9):c.rect(lx-29,ly-10,58,19);c.fill()
  c.fillStyle='#ffd98a';c.font='600 11px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('다음 낙하',lx,ly);c.restore()
 }
 if(sim)for(const b of sim.balls){
  const speed=Math.hypot(b.vx,b.vy)
  if(speed>120&&!reducedMotion.matches){
   const x=b.x-b.vx*.045,y=b.y-b.vy*.045,trail=c.createLinearGradient(x,y,b.x,b.y)
   trail.addColorStop(0,'transparent');trail.addColorStop(1,b.heat?'#ff8249c9':b.gold?'#ffdc72c9':'#87f8e2af')
   c.strokeStyle=trail;c.lineWidth=b.r*1.3;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(x,y);c.stroke()
  }
  ball(c,b.x,b.y,b)
 }
 // 떠오르는 숫자와 고리
 ui.fx=ui.fx.filter(f=>now-f.born<(f.k==='text'?900:340))
 for(const f of ui.fx){
  // 느린 화면에서는 효과가 프레임 기준 시각보다 늦게 생긴다. 음수가 되면 고리의 반지름 오류로 그리기가 멈춘다.
  const p=Math.max(0,now-f.born)/(f.k==='text'?900:340)
  if(f.k==='ring'){
   c.globalAlpha=1-p;c.strokeStyle=f.color;c.fillStyle=f.color;c.lineWidth=1.8
   c.beginPath();c.arc(f.x,f.y,4+f.size*p,0,7);c.stroke()
   if(f.size>17)roundMark(c,f.x,f.y,()=>{
    for(let n=0;n<6;n++){c.rotate(Math.PI/3);c.fillRect(8+f.size*p,-1.5,4,3)}
   })
  }
  else if(f.k==='link'){
   c.globalAlpha=1-p;c.strokeStyle='#ffacd2';c.lineWidth=4-p*3
   c.setLineDash([8,4]);c.lineDashOffset=-p*22
   c.beginPath();c.moveTo(f.from.x,f.from.y);c.lineTo(f.x,f.y);c.stroke()
   c.setLineDash([]);c.lineDashOffset=0
  }
  else{
   c.globalAlpha=p<.7?1:(1-p)/.3
   roundMark(c,f.x,f.y-p*26,()=>{
    c.font=`900 ${Math.round(f.size*1.48)}px system-ui,sans-serif`
    c.lineWidth=5;c.strokeStyle='#3b2238';c.strokeText(f.s,0,0);c.fillStyle=f.color;c.fillText(f.s,0,0)
   })
  }
 }
 c.globalAlpha=1
}
function ball(c,x,y,b){
 roundMark(c,x,y,()=>{
 const radius=scaleX>scaleY*1.3?14:10.5
 const fill=c.createRadialGradient(-3,-4,1,0,0,radius)
  fill.addColorStop(0,'#fffdf0');fill.addColorStop(.42,b.heat?'#ffdf9a':'#b9ffec')
  fill.addColorStop(1,b.gold?'#f0ad3f':b.heat?'#ec7661':'#39c4b0')
 c.fillStyle=fill;c.beginPath();c.arc(0,0,radius,0,7);c.fill()
  c.strokeStyle=b.lens?'#fff':b.frost?'#9ad8ff':'#4a394b';c.lineWidth=1.5;c.stroke()
 })
}

function frame(now){
 if(run&&canvas){
  if(sim&&!ui.paused){
   const elapsed=Math.min(.05,(now-frame.last)/1000)
   carry+=elapsed*store.opt.speed
   let steps=0
   while(carry>=STEP&&!sim.done&&steps++<96){G.stepDrop(sim);carry-=STEP}
   if(steps>=96)carry=0
   consume()
   const live=$('#live')
   if(live){
    live.textContent='+'+won(sim.gain)+'냥'
    $('#liveChain').textContent=`장치 발동 ${won(sim.hits)}회 · 구슬 ${won(sim.spawned)}개`
   }
   const need=G.quota(run),have=run.earned+sim.gain
   $('#hBar').style.width=clamp(have/need*100,0,100)+'%'
   $('#hGoal').textContent=practice()?'실험 수익 '+won(have)+'냥':won(have)+' / '+won(need)+'냥'
   if(sim.done)settle()
  }
  draw(now)
 }
 frame.last=now
 requestAnimationFrame(frame)
}
frame.last=performance.now()
requestAnimationFrame(frame)
function openSharedPractice(){
 const code=new URLSearchParams(location.hash.slice(1)).get('lab')
 if(code==null)return false
 const shared=G.restorePractice(code)
 if(shared){begin('practice',shared);return true}
 say('이 배치 링크를 열 수 없습니다.')
 return false
}
if(!openSharedPractice())title()
addEventListener('hashchange',openSharedPractice)

// 브라우저 검사에서 상태를 들여다보는 손잡이.
window.guseulbi={get run(){return run},get sim(){return sim},ui,store}

if(typeof window!=="undefined") window.deskVolume=()=>Number(store.opt.sound);
