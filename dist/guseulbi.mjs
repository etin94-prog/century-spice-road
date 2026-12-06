// 구슬비 공방 · 화면. 규칙과 물리는 guseulbi-engine.mjs에 있다.
import * as G from './guseulbi-engine.mjs'
import {GADGETS,RELICS,TAGS} from './guseulbi-data.mjs'

const KEY='guseulbi-v1',STEP=1/240
const $=s=>document.querySelector(s)
const app=$('#app'),dialog=$('dialog'),status=$('output')
const won=n=>Math.round(n).toLocaleString('ko-KR')
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
// 받침에 맞는 조사: josa('방울','을','를') → '방울을'
const josa=(word,closed,open)=>word+((word.charCodeAt(word.length-1)-0xAC00)%28>0?closed:open)
const EMOJI='"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'

function load(){
 let data={}
 try{data=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 return{run:data.run?.v===1&&G.BOARDS[data.run.board]?data.run:null,
  best:{stage:0,total:0,wins:0,runs:0,...data.best},opt:{speed:1,sound:true,...data.opt},taught:!!data.taught}
}
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(store))}
 catch{say('저장하지 못했습니다. 기기 저장 공간을 확인하세요.')}
}

const store=load()
let run=null,sim=null,canvas=null,ctx=null,scale=1,carry=0,dragging=false,sayTimer=0,audio=null,lastBeep=0,combo=0
const ui={aim:G.W/2,board:store.run?.board||'yard',moving:null,replace:null,fx:[],flash:{},banner:null}

function say(text){
 status.textContent=text;status.classList.add('show')
 clearTimeout(sayTimer);sayTimer=setTimeout(()=>status.classList.remove('show'),2600)
}
function beep(freq,length=.09,type='triangle',volume=.05){
 if(!store.opt.sound)return
 const now=performance.now()
 if(now-lastBeep<28)return
 lastBeep=now
 try{
  audio??=new AudioContext()
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.type=type;o.frequency.value=freq
  g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+length)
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
function title(){
 run=null;sim=null;canvas=null
 const b=store.best
 app.innerHTML=`<section class="title">
 <a class="back" href="index.html#roguelike">‹ 게임 선택</a>
 <p class="eyebrow">구슬 낙하 로그라이크</p>
 <h1>구슬비 공방</h1>
 <p class="lead">못 판에 장치를 놓고 구슬을 떨어뜨리세요. 여덟 번의 장날마다 목표 금액을 벌어야 공방을 지킬 수 있습니다.</p>
 <h2>판 고르기</h2>
 <div class="boards">${Object.entries(G.BOARDS).map(([id,board])=>`<button type="button" data-board="${id}" aria-pressed="${ui.board===id}">${boardSvg(id)}<b>${board.name}</b><small>${board.desc}</small></button>`).join('')}</div>
 <div class="actions">
  ${store.run?`<button type="button" class="primary" data-act="resume">이어 하기 · ${store.run.stage}번째 장날</button>`:''}
  <button type="button" class="${store.run?'':'primary'}" data-act="new">새 판 시작</button>
  <button type="button" data-act="help">놀이 방법</button>
  <button type="button" data-act="codex">장치 도감</button>
 </div>
 <footer>${b.runs?`최고 ${b.stage}번째 장날 통과 · 최고 수익 ${won(b.total)}냥 · 완주 ${b.wins}번 / ${b.runs}판`:'첫 판을 시작해 보세요.'}</footer>
 </section>`
}

// ---------- 놀이 화면 ----------
function play(){
 app.innerHTML=`<section class="play">
 <header class="hud">
  <button type="button" data-act="menu" aria-label="메뉴">☰</button>
  <div class="stage"><small>장날</small><b id="hStage"></b></div>
  <div class="goal"><div class="bar"><i id="hBar"></i></div><span id="hGoal"></span></div>
  <div class="stat"><small>낙하</small><b id="hDrops"></b></div>
  <div class="stat"><small>태엽</small><b id="hSprings"></b></div>
 </header>
 <div class="board"><canvas aria-label="못 판"></canvas></div>
 <aside class="side"><div class="relics" id="relics"></div><div class="panel" id="panel"></div></aside>
 </section>`
 canvas=$('canvas');ctx=canvas.getContext('2d')
 canvas.addEventListener('pointerdown',down)
 canvas.addEventListener('pointermove',e=>{if(dragging)ui.aim=clamp(point(e).x,G.RB+2,G.W-G.RB-2)})
 canvas.addEventListener('pointerup',()=>{dragging=false})
 canvas.addEventListener('pointercancel',()=>{dragging=false})
 watcher.disconnect();watcher.observe(canvas.parentElement)
 refresh();fit()
}
function fit(){
 if(!canvas)return
 const box=canvas.parentElement,ratio=G.W/G.H
 const height=Math.min(box.clientHeight,box.clientWidth/ratio),width=height*ratio,dpr=Math.min(3,devicePixelRatio||1)
 canvas.style.width=width+'px';canvas.style.height=height+'px'
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
 scale=canvas.width/G.W
}
addEventListener('resize',fit)
const watcher=new ResizeObserver(fit)

const tagChip=tag=>`<em class="tag" style="--c:${TAGS[tag].color}">${TAGS[tag].name}</em>`
const stars=n=>'<i class="rare" aria-label="희귀도 '+n+'">'+'◆'.repeat(n)+'</i>'
function gadgetCard(id,i){
 const d=GADGETS[id]
 return`<button type="button" class="card r${d.rare}" data-pick="${i}"><span class="ico">${d.icon}</span><b>${d.name}</b><span class="meta">${tagChip(d.tag)}${stars(d.rare)}</span><p>${d.desc}</p></button>`
}
function relicCard(id,i){
 const d=RELICS[id]
 return`<button type="button" class="card relic" data-pick="${i}"><span class="ico">${d.icon}</span><b>${d.name}</b><p>${d.desc}</p></button>`
}
function topEarners(limit){
 return Object.entries(run.ledger).sort((a,b)=>b[1]-a[1]).slice(0,limit)
  .map(([id,n])=>`<li><span>${GADGETS[id]?GADGETS[id].icon+' '+GADGETS[id].name:id==='pin'?'📍 빈 못':id==='bin'?'🕳️ 출구 보너스':'✨ 부적'}</span><b>${won(n)}냥</b></li>`).join('')
}

function refresh(){
 if(!run||!canvas)return
 const need=G.quota(run),have=run.earned+(sim?sim.gain:0),total=G.drops(run)
 $('#hStage').textContent=run.stage+' / '+G.STAGES
 $('#hBar').style.width=clamp(have/need*100,0,100)+'%'
 $('#hBar').parentElement.classList.toggle('full',have>=need)
 $('#hGoal').textContent=won(have)+' / '+won(need)+'냥'
 $('#hDrops').textContent=(total-run.drop-(sim?1:0))+' / '+total
 $('#hSprings').textContent=run.springs
 $('#relics').innerHTML=run.relics.map(id=>`<button type="button" class="chip" data-relic="${id}" title="${RELICS[id].name} · ${RELICS[id].desc}">${RELICS[id].icon}</button>`).join('')
 const panel=$('#panel')
 let html
 if(sim){
  html=`<div class="live"><small>이번 낙하</small><b id="live">+0냥</b></div>
  <div class="row"><button type="button" data-act="speed">빠르기 ×${store.opt.speed}</button><button type="button" data-act="finish">결과 바로 보기</button></div>`
 }else if(ui.moving!=null){
  const d=GADGETS[run.grid[ui.moving].id]
  html=`<p class="guide"><b>${d.icon} ${josa(d.name,'을','를')}</b> 옮길 빈 칸을 누르세요.</p><div class="row"><button type="button" data-act="cancelMove">그만두기</button></div>`
 }else if(run.phase==='draft'){
  html=`<h3>장치 하나를 고르세요</h3><div class="cards n${run.offer.length}">${run.offer.map(gadgetCard).join('')}</div>
  <div class="row"><button type="button" data-act="reroll" ${run.springs<1?'disabled':''}>다시 뽑기 · 태엽 1</button><button type="button" data-act="skip">건너뛰기 · 태엽 +1</button></div>`
 }else if(run.phase==='place'){
  const d=GADGETS[run.hand]
  html=`<p class="guide"><b>${d.icon} ${josa(d.name,'을','를')}</b> 놓을 칸을 판에서 누르세요.</p><p class="muted">${d.desc}</p><div class="row"><button type="button" data-act="unpick">다시 고르기</button></div>`
 }else if(run.phase==='aim'){
  html=`<p class="guide">판을 눌러 떨어뜨릴 자리를 정하세요.</p>
  <div class="row"><button type="button" class="primary big" data-act="drop">구슬 떨어뜨리기</button></div>
  <p class="muted">장치를 누르면 설명을 보고 옮기거나 치울 수 있습니다.${ui.banner?` 직전 낙하 <b>+${won(ui.banner)}냥</b>.`:''}</p>`
 }else if(run.phase==='relic'){
  const spare=run.last?.spare||0
  html=`<h3>장날 통과! 부적 하나를 고르세요</h3>${spare?`<p class="muted">남은 낙하 ${spare}번을 태엽 ${spare}개로 바꿨습니다.</p>`:''}<div class="cards n${run.offer.length}">${run.offer.map(relicCard).join('')}</div>`
 }else{
  const win=run.phase==='won'
  html=`<h3>${win?'여덟 장날을 모두 치렀습니다!':'공방 문을 닫았습니다'}</h3>
  <p class="muted">${win?'공방을 지켜 냈습니다.':run.stage+'번째 장날의 목표 '+won(need)+'냥에 '+won(Math.max(0,need-run.earned))+'냥이 모자랐습니다.'}</p>
  <ul class="ledger"><li><span>총수익</span><b>${won(run.total)}냥</b></li><li><span>가장 큰 낙하</span><b>${won(run.best)}냥</b></li>${topEarners(3)}</ul>
  <div class="row"><button type="button" class="primary" data-act="again">다시 하기</button><button type="button" data-act="title">처음 화면</button></div>`
 }
 panel.innerHTML=html
}

// ---------- 입력 ----------
function point(e){
 const r=canvas.getBoundingClientRect()
 return{x:(e.clientX-r.left)*G.W/r.width,y:(e.clientY-r.top)*G.H/r.height}
}
function slotAt(p,reach){
 let best=null
 for(const s of G.layout(run.board).slots){const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<reach){reach=d;best=s}}
 return best
}
function down(e){
 if(!run||sim)return
 const p=point(e),s=slotAt(p,24)
 if(ui.moving!=null){
  if(s&&G.move(run,ui.moving,s.i)){ui.moving=null;beep(520);save();refresh()}
  else say('빈 칸을 눌러 주세요.')
  return
 }
 if(run.phase==='place'){
  if(!s)return
  const old=run.grid[s.i]
  if(old&&ui.replace!==s.i){ui.replace=s.i;say('한 번 더 누르면 '+josa(GADGETS[old.id].name,'을','를')+' 치우고 놓습니다.');return}
  ui.replace=null
  if(G.place(run,s.i)){ui.flash[s.i]=performance.now();beep(660,.12);save();refresh()}
  return
 }
 if((run.phase==='aim'||run.phase==='draft')&&s&&run.grid[s.i]&&Math.hypot(s.x-p.x,s.y-p.y)<G.RG+5){inspect(s.i);return}
 if(run.phase==='aim'){
  dragging=true;ui.aim=clamp(p.x,G.RB+2,G.W-G.RB-2)
  canvas.setPointerCapture?.(e.pointerId)
 }
}
addEventListener('keydown',e=>{
 if(!run||sim||dialog.open||run.phase!=='aim')return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ui.aim=clamp(ui.aim+(e.key==='ArrowLeft'?-6:6),G.RB+2,G.W-G.RB-2);e.preventDefault()}
 if(e.key===' '&&!e.target.closest?.('button')){act('drop');e.preventDefault()}
})

function open(html){dialog.innerHTML=html;if(!dialog.open)dialog.showModal()}
const closeRow='<div class="row"><button type="button" class="primary" data-act="close">닫기</button></div>'
function inspect(slot){
 const cell=run.grid[slot],d=GADGETS[cell.id],face=d.face?d.face({st:cell.st,d:{}}):d.icon
 open(`<h2>${face} ${d.name}</h2><p class="meta">${tagChip(d.tag)}${stars(d.rare)}</p><p>${d.desc}</p>
 <p class="muted">이 판에서 ${josa(d.name,'이','가')} 번 돈: ${won(run.ledger[cell.id]||0)}냥</p>
 <div class="row"><button type="button" data-act="move" data-slot="${slot}" ${run.springs<1?'disabled':''}>옮기기 · 태엽 1</button><button type="button" data-act="scrap" data-slot="${slot}">치우기</button><button type="button" class="primary" data-act="close">닫기</button></div>`)
}
function help(){
 open(`<h2>놀이 방법</h2><ol class="help">
 <li><b>목표</b> 장날마다 정해진 금액을 낙하 ${G.BASE_DROPS}번 안에 벌어야 합니다. 여덟 번째 장날까지 넘기면 승리합니다.</li>
 <li><b>장치 놓기</b> 낙하 전마다 장치 셋 중 하나를 골라 판의 칸에 놓습니다. 이미 놓인 장치 위에 놓으면 바뀝니다.</li>
 <li><b>낙하</b> 판을 눌러 자리를 정하고 구슬을 떨어뜨립니다. 빈 못에 맞으면 1냥, 장치에 맞으면 그 장치가 울립니다.</li>
 <li><b>출구</b> 바닥의 출구마다 배수가 있습니다. 구슬이 빠져나갈 때 그 구슬이 번 돈에 덤이 붙습니다.</li>
 <li><b>태엽</b> 목표를 일찍 채우면 남은 낙하만큼 태엽을 받습니다. 태엽으로 장치를 다시 뽑거나 옮깁니다.</li>
 <li><b>부적</b> 장날을 넘길 때마다 판 전체에 듣는 부적 하나를 고릅니다.</li>
 </ol>${closeRow}`)
 store.taught=true;save()
}
function codex(){
 const row=([id,d])=>`<li><span class="ico">${d.icon}</span><div><b>${d.name}</b> ${d.tag?tagChip(d.tag):''}${d.rare?stars(d.rare):''}<p>${d.desc}</p></div></li>`
 const gadgets=Object.entries(GADGETS).sort((a,b)=>a[1].rare-b[1].rare)
 open(`<h2>장치 도감</h2><ul class="codex">${gadgets.map(row).join('')}</ul><h2>부적</h2><ul class="codex">${Object.entries(RELICS).map(row).join('')}</ul>${closeRow}`)
}
function menu(){
 open(`<h2>${run.stage}번째 장날</h2>
 <ul class="ledger"><li><span>총수익</span><b>${won(run.total)}냥</b></li>${topEarners(8)}</ul>
 <div class="stack">
  <button type="button" data-act="help">놀이 방법</button>
  <button type="button" data-act="codex">장치 도감</button>
  <button type="button" data-act="sound">소리 ${store.opt.sound?'끄기':'켜기'}</button>
  <button type="button" data-act="title">처음 화면으로 · 판은 저장됩니다</button>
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
function begin(){
 run=G.newRun((Math.random()*2**31)|0,ui.board)
 store.run=run;store.best.runs++;ui.aim=G.W/2;ui.banner=null;ui.moving=ui.replace=null;ui.fx=[]
 save();play()
 if(!store.taught)help()
}

function act(name,el){
 if(name==='close'){dialog.close();return}
 if(name==='help'){help();return}
 if(name==='codex'){codex();return}
 if(name==='new'){begin();return}
 if(name==='resume'){run=store.run;ui.board=run.board;play();return}
 if(name==='sound'){store.opt.sound=!store.opt.sound;save();menu();return}
 if(!run)return
 if(name==='menu'){menu();return}
 if(name==='title'){dialog.close();title();return}
 if(name==='again'){ui.board=run.board;begin();return}
 if(name==='quit'){
  if(el.dataset.sure){dialog.close();sim=null;run.phase='over';record();refresh()}
  else{el.dataset.sure=1;el.textContent='정말 포기하려면 한 번 더 누르세요'}
  return
 }
 if(name==='speed'){store.opt.speed=store.opt.speed===1?2:store.opt.speed===2?4:1;save();el.textContent='빠르기 ×'+store.opt.speed;return}
 if(name==='finish'){if(sim){sim.quiet=true;sim.events.length=0;while(!sim.done)G.stepDrop(sim);settle()}return}
 if(sim)return
 if(name==='move'){dialog.close();ui.moving=Number(el.dataset.slot);refresh();return}
 if(name==='cancelMove'){ui.moving=null;refresh();return}
 if(name==='scrap'){
  if(el.dataset.sure){dialog.close();G.scrap(run,Number(el.dataset.slot));save();refresh()}
  else{el.dataset.sure=1;el.textContent='한 번 더 누르면 치웁니다'}
  return
 }
 if(name==='unpick'){ui.replace=null;G.unpick(run);refresh();return}
 if(name==='reroll'){if(G.reroll(run)){beep(440);save();refresh()}return}
 if(name==='skip'){if(G.skip(run)){save();refresh()}return}
 if(name==='drop'){
  if(run.phase!=='aim')return
  sim=G.startDrop(run,ui.aim);carry=0;combo=0;ui.banner=null
  consume();refresh()
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act],[data-pick],[data-board],[data-relic]')
 if(!el||el.disabled)return
 if(el.dataset.act)act(el.dataset.act,el)
 else if(el.dataset.board){ui.board=el.dataset.board;title()}
 else if(el.dataset.relic){const d=RELICS[el.dataset.relic];open(`<h2>${d.icon} ${d.name}</h2><p>${d.desc}</p>${closeRow}`)}
 else if(run&&!sim&&G.pick(run,Number(el.dataset.pick))){beep(587,.12);save();refresh()}
})
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})

// ---------- 낙하 진행 ----------
function text(x,y,s,color='#ffe08a',size=12){
 ui.fx.push({k:'text',x:clamp(x,14,G.W-14),y,s,color,size,born:performance.now()})
 if(ui.fx.length>140)ui.fx.splice(0,ui.fx.length-140)
}
function consume(){
 if(!sim||!sim.events.length)return
 const now=performance.now(),sums=new Map()
 for(const e of sim.events){
  if(e.k==='earn'){
   const key=e.slot??Math.round(e.x/12)+'/'+Math.round(e.y/12),sum=sums.get(key)
   if(sum)sum.a+=e.a;else sums.set(key,{x:e.x,y:e.y,a:e.a,gadget:e.slot!=null})
  }else if(e.k==='hit'){ui.flash[e.slot]=now;beep(note(combo++),.1,e.depth?'sine':'triangle')}
  else if(e.k==='pin'){ui.fx.push({k:'ring',x:e.x,y:e.y,color:'#f7ecd2',born:now,size:9});beep(1500+Math.random()*300,.03,'sine',.018)}
  else if(e.k==='exit'){if(e.a)text(e.x,e.y,'+'+won(e.a),'#8fe3c2',14);beep(196,.16,'sine',.06)}
  else if(e.k==='blast')ui.fx.push({k:'ring',x:e.x,y:e.y,color:'#f2875a',born:now,size:90})
  else if(e.k==='spawn'||e.k==='warp')ui.fx.push({k:'ring',x:e.x,y:e.y,color:'#c59bf0',born:now,size:22})
 }
 for(const s of sums.values())if(s.gadget||s.a>=3)text(s.x,s.y-16,'+'+won(s.a),s.gadget?'#ffe08a':'#f7ecd2',s.a>=50?16:s.a>=10?13:11)
 sim.events.length=0
}
function settle(){
 const before=run.stage,result=G.endDrop(run,sim)
 consume();sim=null;ui.banner=result.gain
 text(G.W/2,G.H/2,'+'+won(result.gain)+'냥','#ffe08a',26)
 if(run.phase==='won'){fanfare([0,2,4,5,7,9,10]);record()}
 else if(run.phase==='over'){beep(147,.5,'sawtooth',.05);record()}
 else{if(result.cleared){fanfare([2,4,7]);say(before+'번째 장날 통과!')}save()}
 refresh()
}

// ---------- 그리기 ----------
function gadgetsNow(){
 if(sim)return sim.gs
 const list=[]
 for(const s of G.layout(run.board).slots){const cell=run.grid[s.i];if(cell)list.push({slot:s.i,x:s.x,y:s.y,id:cell.id,def:GADGETS[cell.id],st:cell.st,d:{hits:0,used:0}})}
 return list
}
function draw(now){
 const c=ctx,{slots}=G.layout(run.board),bins=G.BOARDS[run.board].bins,t=now/1000
 c.setTransform(scale,0,0,scale,0,0)
 const sky=c.createLinearGradient(0,0,0,G.H)
 sky.addColorStop(0,'#1c2759');sky.addColorStop(.7,'#141c44');sky.addColorStop(1,'#0e1433')
 c.fillStyle=sky;c.fillRect(0,0,G.W,G.H)
 c.fillStyle='#ffffff14'
 for(let i=0;i<34;i++)c.fillRect((i*97)%G.W,(i*211)%G.H,1.4,1.4)
 // 출구
 const bw=G.W/bins.length
 c.textAlign='center';c.textBaseline='middle'
 bins.forEach((m,i)=>{
  if(m>1){c.fillStyle=`rgba(143,227,194,${.05+(m-1)*.22})`;c.fillRect(i*bw,G.BIN_Y,bw,G.H-G.BIN_Y)}
  c.fillStyle=m>1?'#8fe3c2':'#8a94c2';c.font='700 12px Consolas,monospace'
  c.fillText('×'+m.toFixed(1),i*bw+bw/2,G.H-16)
 })
 c.strokeStyle='#d9b56a';c.lineWidth=3;c.lineCap='round'
 for(let i=1;i<bins.length;i++){c.beginPath();c.moveTo(i*bw,G.BIN_Y+4);c.lineTo(i*bw,G.H);c.stroke()}
 // 못과 장치
 const grid=sim?null:run.grid,placing=!sim&&(run.phase==='place'||ui.moving!=null),pulse=.5+.5*Math.sin(t*5)
 const live=Object.fromEntries(gadgetsNow().map(g=>[g.slot,g]))
 for(const s of slots){
  const g=live[s.i]
  if(!g){
   c.fillStyle='#d9b56a';c.beginPath();c.arc(s.x,s.y,G.RP,0,7);c.fill()
   c.fillStyle='#fff6';c.beginPath();c.arc(s.x-1,s.y-1,1.2,0,7);c.fill()
   if(placing){c.strokeStyle=`rgba(143,227,194,${.35+.5*pulse})`;c.lineWidth=1.6;c.beginPath();c.arc(s.x,s.y,11+pulse*2,0,7);c.stroke()}
   continue
  }
  const age=(now-(ui.flash[s.i]||-1e9))/1000,pop=age<.22?1-age/.22:0,gone=g.def.solid&&!g.def.solid(g)
  const r=G.RG*(1+pop*.22),color=TAGS[g.def.tag].color
  c.globalAlpha=gone?.25:1
  if(pop){c.fillStyle=color;c.globalAlpha=pop*.35;c.beginPath();c.arc(s.x,s.y,r+7,0,7);c.fill();c.globalAlpha=gone?.25:1}
  const body=c.createRadialGradient(s.x-4,s.y-5,2,s.x,s.y,r)
  body.addColorStop(0,'#3d4b8f');body.addColorStop(1,'#1a2350')
  c.fillStyle=body;c.beginPath();c.arc(s.x,s.y,r,0,7);c.fill()
  c.strokeStyle=color;c.lineWidth=g.def.rare===3?2.6:1.8;c.stroke()
  c.font=`${15+pop*4}px ${EMOJI}`;c.fillStyle='#fff'
  c.fillText(g.def.face?g.def.face(g):g.def.icon,s.x,s.y+1)
  const badge=g.def.badge?.(g)
  if(badge){
   c.font='700 9px Consolas,monospace';c.lineWidth=3;c.strokeStyle='#0d1430';c.strokeText(badge,s.x,s.y+G.RG+6)
   c.fillStyle='#f7ecd2';c.fillText(badge,s.x,s.y+G.RG+6)
  }
  c.globalAlpha=1
  if(ui.moving===s.i||(run.phase==='place'&&ui.replace===s.i)){c.strokeStyle='#f29a9a';c.lineWidth=2;c.setLineDash([4,3]);c.beginPath();c.arc(s.x,s.y,G.RG+5,0,7);c.stroke();c.setLineDash([])}
  else if(!sim&&run.phase==='place'){c.strokeStyle='#f29a9a55';c.lineWidth=1;c.beginPath();c.arc(s.x,s.y,G.RG+4,0,7);c.stroke()}
 }
 for(let i=1;i<bins.length;i++)for(let j=0;j<3;j++){c.fillStyle='#f0d48f';c.beginPath();c.arc(i*bw,G.BIN_Y+4+j*14,4,0,7);c.fill()}
 // 자석이 당기는 범위
 if(sim)for(const m of sim.magnets){c.strokeStyle='#d9b25f22';c.lineWidth=1;c.beginPath();c.arc(m.x,m.y,92,0,7);c.stroke()}
 // 겨냥
 if(!sim&&run.phase==='aim'&&ui.moving==null){
  c.strokeStyle='#f7ecd255';c.lineWidth=1;c.setLineDash([3,5])
  c.beginPath();c.moveTo(ui.aim,G.TOP_Y+10);c.lineTo(ui.aim,G.BIN_Y);c.stroke();c.setLineDash([])
  ball(c,ui.aim,G.TOP_Y+Math.sin(t*4)*2,{})
  if(G.has(run,'twin'))ball(c,ui.aim+(ui.aim<G.W/2?22:-22),G.TOP_Y+Math.cos(t*4)*2,{})
  c.fillStyle='#f7ecd2';c.font='10px sans-serif';c.fillText('▼',ui.aim,G.TOP_Y-14)
 }
 if(sim)for(const b of sim.balls){
  const speed=Math.hypot(b.vx,b.vy)
  if(speed>120){c.strokeStyle='#f7ecd230';c.lineWidth=b.r*1.3;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*.035,b.y-b.vy*.035);c.stroke()}
  ball(c,b.x,b.y,b)
 }
 // 떠오르는 숫자와 고리
 ui.fx=ui.fx.filter(f=>now-f.born<(f.k==='text'?900:340))
 for(const f of ui.fx){
  const p=(now-f.born)/(f.k==='text'?900:340)
  if(f.k==='ring'){c.globalAlpha=1-p;c.strokeStyle=f.color;c.lineWidth=1.5;c.beginPath();c.arc(f.x,f.y,4+f.size*p,0,7);c.stroke()}
  else{
   c.globalAlpha=p<.7?1:(1-p)/.3;c.font=`800 ${f.size}px Consolas,"Malgun Gothic",monospace`
   c.lineWidth=3;c.strokeStyle='#0d1430';c.strokeText(f.s,f.x,f.y-p*26);c.fillStyle=f.color;c.fillText(f.s,f.x,f.y-p*26)
  }
 }
 c.globalAlpha=1
}
function ball(c,x,y,b){
 const fill=c.createRadialGradient(x-2.5,y-3,1,x,y,G.RB)
 fill.addColorStop(0,'#fff');fill.addColorStop(1,b.gold?'#f2c230':'#c9d3ee')
 c.fillStyle=fill;c.beginPath();c.arc(x,y,G.RB,0,7);c.fill()
 if(b.heat||b.frost||b.lens){c.strokeStyle=b.lens?'#fff':b.heat?'#f2875a':'#6fc3e8';c.lineWidth=2;c.stroke()}
}

function frame(now){
 if(run&&canvas){
  if(sim){
   const elapsed=Math.min(.05,(now-frame.last)/1000)
   carry+=elapsed*store.opt.speed
   let steps=0
   while(carry>=STEP&&!sim.done&&steps++<96){G.stepDrop(sim);carry-=STEP}
   if(steps>=96)carry=0
   consume()
   const live=$('#live')
   if(live)live.textContent='+'+won(sim.gain)+'냥'
   const need=G.quota(run),have=run.earned+sim.gain
   $('#hBar').style.width=clamp(have/need*100,0,100)+'%'
   $('#hGoal').textContent=won(have)+' / '+won(need)+'냥'
   if(sim.done)settle()
  }
  draw(now)
 }
 frame.last=now
 requestAnimationFrame(frame)
}
frame.last=performance.now()
requestAnimationFrame(frame)
title()

// 브라우저 검사에서 상태를 들여다보는 손잡이.
window.guseulbi={get run(){return run},get sim(){return sim},ui,store}
