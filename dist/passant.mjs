import {pieces,mods,badges,coins,bosses,extraBosses,rarity,setups,modes,scenarios,unlocks,milestones,squares,coinLimit,badgeLimit} from './passant-data.mjs'
import {indices,unit,royal,kings,movement,landing,normal,value,pos,legal,pseudo,blocked,check,king,targets,rescueCoin,checkGoal,threatened,specialThreat} from './passant-chess.mjs'
import {connectPassant} from './passant-save.mjs'
import {migrate,record,achievements} from './passant-progress.mjs'
import * as R from './passant-run.mjs'
import * as Screen from './passant-screen.mjs'
import {defs,figurine,emblem,squareIcon} from './passant-art.mjs'

// The site-wide game speed stretches every animation and the AI's pause; this table's own
// 연출 속도 (data.speed) still speeds it up on top. Without GameSpeed (Node tests) both stay as built.
const slow=ms=>(globalThis.GameSpeed?GameSpeed.ms(ms):ms)
const pace=ms=>slow(ms)/data.speed
// Timed badges (rapid, blitz, bullet) count from when the board is still again: the clock
// restarts now and is pushed past the move, capture and opening animations once they are drawn,
// so a slower presentation never costs thinking time.
let clockAfterShow=false
function restartClock(){g.b.started=Date.now();clockAfterShow=true}
function showLeft(){
 let left=0
 for(const a of root.getAnimations({subtree:true})){
  const t=a.effect?.getComputedTiming?.()
  if(!t||!Number.isFinite(t.endTime)||a.playState==='finished'||a.playState==='idle')continue
  left=Math.max(left,(t.endTime-(Number(a.currentTime)||0))/(a.playbackRate||1))
 }
 return left
}
const root=document.querySelector('#game'),modal=document.querySelector('#modal'),toast=document.querySelector('#toast')
const account=connectPassant({notify:updateAccount})
let data={run:null,best:0,wins:0,clears:0,sound:true,lines:false,threats:false,palette:'classic',curses:true,extras:false}
Object.assign(data,structuredClone(account.data))
migrate(data)
let snapshot=JSON.stringify(data)
document.body.insertAdjacentHTML('afterbegin',defs)
let puppet=false,entering=false
let g=data.run,home=true,sel=null,item=null,first=null,inspect=null,upgrade=null,popup='',pending=null,delay,timeout,audio,drag,edit=null,animation=null
let config={setup:0,level:1,modes:[],custom:false,tutorial:!data.wins,scenario:0,seed:''}
const btn=(a,label,cls='',disabled=false,attr='')=>`<button data-a="${a}" class="${cls}" ${disabled?'disabled':''} ${attr}>${label}</button>`
const close=()=>btn('close','닫기','muted')
// compact: icon buttons for the in-game tool row; otherwise labelled buttons.
function screenButtons(compact){
 const full=Screen.canFull()?btn('full',compact?'<i aria-hidden="true">⛶</i>':(Screen.isFull()?'전체화면 끝내기':'전체화면'),'screen-btn',false,'aria-label="전체화면" aria-pressed="'+Screen.isFull()+'" title="전체화면"'):''
 const wide=Screen.showWide()?btn('wide',compact?'<i aria-hidden="true">⟳</i>':(Screen.isWide()?'세로로 보기':'가로 모드'),'screen-btn',false,'aria-label="가로 모드" aria-pressed="'+Screen.isWide()+'" title="가로 모드"'):''
 return full+wide
}
const label=p=>p?(p.s<0?'적 ':p.s?'아군 ':'')+(mods[p.m]?.[0]||'')+' '+pieces[p.t][0]:'빈칸'
const battle=()=>g?.phase==='battle'
const state=()=>battle()?g.b:g
const signed=n=>(n>0?'+':'')+n
function lastMarker(b,i){
 if(b.side!==1||b.last.length!==2)return ''
 const [from,to]=b.last
 if(i!==from&&i!==to)return ''
 const angle=Math.atan2((from>>3)-(to>>3),to%8-from%8)
 return '<i class="'+(i===from?'origin':'direction')+'" style="transform:rotate('+angle+'rad)"></i>'
}
const stage=()=>R.stage(g)+' / '+(g.round>=15?'∞':5)
const round=()=>R.boss(g)?'보스전':'라운드 '+R.round(g)
const title=()=>g.custom?'맞춤 대국':stage()+' 단계 · '+round()
const notice=t=>{toast.textContent=t;clearTimeout(timeout);timeout=setTimeout(()=>toast.textContent='',2400)}
function save(){
 data.run=g
 if(g?.phase==='shop'&&!g.pack){
  data.seenBadges??=[]
  for(const o of g.stock||[])if(o?.type==='badge'&&o.fresh==null){
   o.fresh=!data.seenBadges.includes(o.id)
   if(o.fresh)data.seenBadges.push(o.id)
  }
 }
 const next=JSON.stringify(data)
 if(next===snapshot)return
 account.save(data)
 snapshot=next
}
function sound(freq=320){
 if(!data.sound||!window.AudioContext)return
 audio??=new AudioContext()
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
 o.type='triangle';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.55,t+.11)
 v.gain.setValueAtTime(.16,t);v.gain.exponentialRampToValueAtTime(.001,t+.16)
 o.connect(v).connect(audio.destination);o.start();o.stop(t+.17)
}
function reset(){puppet=false;sel=item=first=inspect=upgrade=edit=null;popup='';pending=null}
let galleryPage=0,galleryKind='badge',galleryPick=null
const categories={badge:['배지',badges],piece:['기물',pieces],coin:['코인',coins],boss:['보스',bosses],mod:['특성',mods],tile:['특수 칸',squares]}
function galleryUI(){
 const [name,dict]=categories[galleryKind],ids=galleryKind==='badge'?[...unlocks,...Object.keys(dict).filter(k=>!unlocks.includes(k))]:Object.keys(dict)
 const icon=(id,d)=>galleryKind==='piece'?showcase(id):galleryKind==='mod'?'<b style="color:'+d[2]+'">◆</b>':emblem(galleryKind==='tile'?d[1]:d.at(-1),id,galleryKind==='coin')
 const description=d=>galleryKind==='tile'?d[2]:typeof d[1]==='number'?d[2]:d[1]
 const chosen=dict[galleryPick],goal=Object.entries(milestones).find(([,v])=>v[2]===galleryPick)
 return '<h2>'+name+' '+(galleryPage+1)+'</h2><div class="palette">'+Object.entries(categories).map(([k,[n]])=>btn('category:'+k,n,k===galleryKind?'blue':'')).join('')+'</div><div class="gallery">'+ids.slice(galleryPage*44,galleryPage*44+44).map(k=>{
  const d=dict[k],locked=galleryKind==='badge'&&unlocks.includes(k)&&!data.earned.includes(k)
  return btn('inspect:'+k,icon(k,d)+(galleryKind==='boss'&&extraBosses.includes(k)?'<small>추가</small>':locked?'<small>잠금</small>':galleryKind==='badge'&&data.crowns.includes(k)?'<small>♛</small>':''),galleryPick===k?'active':'',false,'aria-label="'+d[0]+'" title="'+d[0]+' · '+description(d)+'"')
 }).join('')+'</div><section class="caption">'+(chosen?'<strong>'+chosen[0]+'</strong>　'+description(chosen)+grade(galleryKind,galleryPick)+(goal?'<p>'+goal[1][0]+' · '+(data.totals[goal[0]]||0)+' / '+goal[1][1]+'</p>':''):'아이콘을 눌러 효과를 확인하세요. 총 '+ids.length+'종')+'</section><div class="row">'+close()+Array.from({length:Math.ceil(ids.length/44)},(_,i)=>btn('page:'+i,i+1,i===galleryPage?'blue':'')).join('')+btn('records','기록')+'</div>'
}
function recordsUI(){
 const rows=achievements(data)
 return '<h2>기록 · '+rows.filter(x=>x.n>=x.goal).length+' / '+rows.length+'</h2><p>이 기기와 테이블 계정의 게임 기록입니다.</p><h3>배지 해금</h3>'+
 Object.entries(milestones).map(([k,[name,goal,id]])=>'<div class="progress"><span>'+badges[id][0]+' · '+name+'</span><b>'+Math.min(goal,data.totals[k]||0)+' / '+goal+'</b><progress max="'+goal+'" value="'+(data.totals[k]||0)+'"></progress></div>').join('')+
 '<details><summary>전체 업적</summary>'+rows.map(r=>'<p>'+(r.n>=r.goal?'✓ ':'○ ')+r.name+' · '+Math.min(r.n,r.goal)+' / '+r.goal+'</p>').join('')+'</details>'+close()
}
function equipmentUI(){
 return '<h2>맞춤 장비</h2>'+['badge','coin'].map(type=>{
  const dict=type==='badge'?badges:coins,list=type==='badge'?g.badges:g.coins
  return '<h3>'+(type==='badge'?'배지':'코인')+'</h3><div class="row"><select id="add-'+type+'">'+Object.entries(dict).map(([k,d])=>'<option value="'+k+'">'+d[0]+'</option>').join('')+'</select>'+btn('equip:'+type,'추가','green')+'</div>'+list.map((k,i)=>'<div class="entry">'+emblem(dict[k][3],k,type==='coin')+'<p>'+dict[k][0]+' · '+dict[k][2]+'</p>'+btn('unequip:'+type+'-'+i,'제거','',R.resale(g,type,i)==null)+'</div>').join('')
 }).join('')+close()
}
function editorUI(){
 const enemy=g.custom?'<div class="editable">'+indices.slice(48).map((_,k)=>{const i=k<8?56+k:40+k,p=g.enemies.standard[i];return btn('enemy:'+i,p?figurine(p):'','',false,'aria-label="상대 '+pos(i)+'"')}).join('')+'</div>':''
 return '<h2>'+(g.custom?'맞춤 대국':'맞춤 런')+'</h2><p>기물을 고른 뒤 진영의 칸을 누르세요.</p><div class="palette">'+[...Object.keys(pieces).filter(t=>t!=='G'),'-'].map(t=>btn('edit:'+t,pieces[t]?.[0]||'지우기',edit===t?'blue':'')).join('')+'</div>'+enemy+'<div class="row">'+btn('equipment','배지 · 코인 편집')+btn('ready',g.custom?'대국 시작':'편성 확정','green')+'</div>'
}
function effects(b){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const duration=pace(540)
 for(const e of b.events||[]){
  const cell=root.querySelector('[data-a="sq:'+e.i+'"]')
  if(!cell)continue
  if(e.kind==='transfer'){
   const target=root.querySelector('[data-a="sq:'+e.j+'"]')
   if(!target)continue
   const spark=document.createElement('i');spark.className='transfer-spark'
   cell.append(spark)
   spark.animate([{translate:'0 0',opacity:1},{translate:(target.offsetLeft-cell.offsetLeft)+'px '+(target.offsetTop-cell.offsetTop)+'px',opacity:.25}],{duration,easing:'ease-in-out'}).onfinish=()=>spark.remove()
   target.querySelector('.man')?.animate([{filter:'brightness(2.1)'},{filter:'brightness(1)'}],{delay:duration*.75,duration:duration*.45})
   continue
  }
  if(e.kind==='slide'){
   const target=root.querySelector('[data-a="sq:'+e.j+'"]')
   target?.querySelector('.man')?.animate([{transform:'translate('+(cell.offsetLeft-target.offsetLeft)+'px,'+(cell.offsetTop-target.offsetTop)+'px)'},{transform:'none'}],{duration:duration*.55})
   continue
  }
  const burst=e.kind==='burst',n=burst?24:7
  if(burst){
   sound(85)
   for(let k=0;k<9;k++){
    const puff=document.createElement('i'),a=k*2.4
    puff.className='puff';puff.style.background=['#ffad24','#ffed99','#fffce9'][k%3]
    cell.append(puff)
    puff.animate([{opacity:1,transform:'scale(.15)'},{opacity:1,offset:.35},{opacity:0,transform:'translate('+Math.cos(a)*68+'%,'+Math.sin(a)*68+'%) scale(1.45)'}],{duration:duration*1.14,delay:pace(k*8),easing:'ease-out',fill:'backwards'}).onfinish=()=>puff.remove()
   }
  }else if(e.kind==='promote'||e.kind==='ghost'){
   sound(880)
   cell.querySelector('.man')?.animate([{scale:'.55',filter:'brightness(2.5)'},{scale:'1.24',offset:.56},{scale:'1'}],{duration})
  }else if(e.t&&e.kind!=='tile'){
   const ghost=document.createElement('span'),dir=e.i%8<4?-1:1
   ghost.className='tumbling';ghost.innerHTML=figurine({t:e.t,s:e.s});cell.append(ghost)
   ghost.animate([{opacity:1,transform:'none'},{opacity:.94,offset:.43,transform:'translate('+dir*48+'%,-95%) rotate('+dir*70+'deg)'},{opacity:0,transform:'translate('+dir*125+'%,45%) rotate('+dir*182+'deg) scale(.5)'}],{duration,easing:'ease-in'}).onfinish=()=>ghost.remove()
  }
  for(let k=0;k<n;k++){
   const bit=document.createElement('i'),angle=k*2*Math.PI/n,r=(burst?1.4:.56)*cell.clientWidth*(.55+(k%5)*.12)
   bit.className='spark';bit.style.background=e.kind==='ghost'?'#9dfff9':burst?['#fff9cc','#ffcd48','#ff6d29'][k%3]:e.kind==='tile'?'#6effbe':'#fff'
   cell.append(bit)
   bit.animate([{opacity:1,transform:'scale('+(burst?4:1)+')'},{opacity:0,transform:'translate('+Math.cos(angle)*r+'px,'+Math.sin(angle)*r+'px) rotate(140deg) scale(.25)'}],{duration,easing:'ease-out'}).onfinish=()=>bit.remove()
  }
 }
}
setInterval(()=>{
 const el=document.querySelector('#timer')
 if(!el||!battle()||g.b.side<0||!g.b.badges.some(k=>['rapid','blitz','bullet'].includes(k)))return
 const t=Math.max(0,Date.now()-(g.b.started||Date.now()))/1000
 const bonus=g.b.badges.includes('blitz')&&t<=7?1:0
 const rapid=g.b.badges.includes('rapid')?(g.b.rapidMissed||t>10?' · 래피드 −$3':' · 래피드 +$3'):''
 el.textContent=t.toFixed(1)+'초'+(bonus?' · +$'+bonus:'')+rapid+(g.b.badges.includes('bullet')?(g.b.bulletMissed||t>4?' · 불릿 종료':' · 정산 +$5'):'')
},100)
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function accountPanel(){
 const name=escapeText(account.owner)
 return '<div class="save-panel">'+(account.file?'':btn('account',name?name+' · 계정 관리':'로그인 / 가입','blue'))+
  '<small class="save-status" role="status">'+account.status+'</small></div>'
}
function updateAccount(){
 document.querySelectorAll('.save-status').forEach(el=>el.textContent=account.status)
 if(account.conflict&&!modal.querySelector('[data-a="useServer"]'))render()
}
function summary(entry){
 const d=entry.data,r=d.run
 return new Date(entry.at).toLocaleString('ko-KR')+' · 승리 '+(d.wins||0)+'회 · '+(r?'단계 '+R.stage(r)+' / '+R.round(r)+'라운드'+(r.phase==='battle'?' / '+r.b.turn+'턴':''):'진행 중인 판 없음')
}
function front(){
 const resume=g&&g.phase!=='loss'
 return `<section class="home"><a class="back" href="index.html#roguelike">‹ &nbsp; 카드 로그라이크</a><div class="intro"><h1 aria-label="Passant"><span>PAS</span>${figurine(unit('N',-1))}<span>ANT</span></h1><small>A CHESS ROGUELIKE</small>
 <div class="menu">${resume?btn('resume','이어하기 <small>'+ (g.phase==='win'?'승리':title())+'</small>','green'):''}
 ${btn('new','새 게임',resume?'blue':'green')}<div class="row">${btn('help','게임 방법')}${btn('book','도감')+btn('records','기록')}${btn('settings','설정')}</div>${screenButtons().length?'<div class="row screen-row">'+screenButtons()+'</div>':''}</div>
 <p class="record">최고 단계 ${data.best}　·　대국 승리 ${data.wins}　·　런 클리어 ${data.clears}</p>${accountPanel()}</div></section>`
}
function setupUI(){
 const preview=R.create({...config,extras:data.extras,seed:Number(config.seed)||1})
 return `<h2>새 게임</h2><div class="row">${btn('campaign','일반 런',!config.editor?'blue':'')+btn('editor','맞춤 런',config.editor&&!config.custom?'blue':'')}${btn('custom','맞춤 대국',config.custom?'blue':'')}</div>
 <label>시나리오<select id="scenario" ${config.editor?'disabled':''}>${scenarios.map(([n],i)=>`<option value="${i}" ${config.scenario===i?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>시작 편성<select id="setup" ${config.scenario?'disabled':''}>${setups.map(([n],i)=>`<option value="${i}" ${config.setup===i?'selected':''}>${n}</option>`).join('')}</select></label>
 ${mini(preview.army,false)}
 <p>${preview.badges.map(k=>badges[k][0]).join(' · ')||'배지 없음'} · ${preview.coins.map(k=>coins[k][0]).join(' · ')||'코인 없음'} · $${preview.money}</p>
 <label>상대 AI<select id="level">${['입문','보통','숙련'].map((n,i)=>`<option value="${i}" ${config.level===i?'selected':''}>${n}</option>`).join('')}</select></label>
 <details><summary>도전 규칙 · 시드 ${config.modes.length?'('+config.modes.length+')':''}</summary>
 ${Object.entries(modes).map(([k,v])=>toggle('mode-'+k,v,config.modes.includes(k))).join('')}
 <label>시드 번호<input id="seed" inputmode="numeric" maxlength="10" placeholder="무작위" value="${config.seed}"></label></details>
 ${toggle('tutorial','시작 안내 보기',config.tutorial)}
 ${g&&g.phase!=='loss'?'<p class="warn">시작하면 현재 이어하기 기록을 교체합니다.</p>':''}
 <div class="row">${close()}${btn('begin',config.custom?'편집 시작':'런 시작','green')}</div>`
}
const toggle=(id,name,on)=>`<label>${name}<input type="checkbox" id="${id}" ${on?'checked':''}></label>`
function mini(a,enemy){
 return '<div class="mini">'+Array.from({length:enemy&&a.slice(40,48).some(Boolean)?24:16},(_,k)=>{
  const i=enemy?56+k%8-8*Math.floor(k/8):8+k%8-8*Math.floor(k/8)
  return '<span class="'+((k%8+Math.floor(k/8))%2?'dark':'')+'">'+(a[i]?figurine(a[i]):'')+'</span>'
 }).join('')+'</div>'
}
function details(p){
 if(!p)return ''
 const a=Array(64).fill(null);a[27]=unit(p.t,p.s)
 const b={a,badges:state().badges,ep:-1},moves=pseudo(b,27),attacks=pseudo(b,27,true)
 const diagram=Array.from({length:49},(_,k)=>{
  const j=48+k%7-8*Math.floor(k/7)
  return '<i class="'+(attacks.some(m=>m.j===j)?'hit':moves.some(m=>m.j===j)?'walk':'')+'">'+(j===27?figurine(p):'')+'</i>'
 }).join('')
 return `<div class="detail detail-${p.m||'plain'}"><strong>${label(p)}</strong><b class="worth">가치 ${value(p)}</b><div class="diagram">${diagram}</div><p>${pieces[p.t][2]}</p>${p.m?'<p>'+mods[p.m][1]+'</p>':''}${p.ice?'빙결 '+p.ice+'턴 ':''}${p.exposed?'이번 턴에 독 칸을 벗어나세요. ':''}${p.bet?'승부수 대상 · 동급 이하 포획 시 $2 ':''}${p.poison?'중독 '+p.poison+'턴':''}${p.timer?'부활까지 '+p.timer+'턴':''}</div>`
}
function goals(b){
 const rows=[g.modes.includes('mate')?'체크메이트 전용 · 점수승 없음':'체크메이트']
 if(!g.modes.includes('mate'))rows.push('킹 외 적 기물 전멸','연속 체크 <b>'+b.streak+' / '+checkGoal(b)+'</b>','+'+b.goal+'점 유지 <b>'+b.hold+' / 2턴</b>'+(b.score<b.goal?' · '+(b.goal-b.score)+'점 부족':' · '+Math.max(0,2-b.hold)+'턴 더')+'<br><small>상대 턴 종료 때 판정 · 목표 미달 시 유지 횟수 초기화'+(b.modes.includes('rush')?' · 40턴 종료 시 시간 초과':b.turn>=100?' · 150턴 종료 시 무승부':'')+'</small>')
 const achieved=[g.result==='체크메이트',g.result==='전멸 승리',b.streak>=checkGoal(b),b.hold>=2]
 return '<h3>승리 조건</h3>'+rows.map((x,i)=>'<div class="goal'+(achieved[i]?' met':'')+'">'+x+'</div>').join('')
}
// One-line goal summary kept under a piece description, so the win conditions stay in view
// while a piece is selected (on phones every move starts by selecting a piece).
function goalLine(b){
 if(g.modes.includes('mate'))return '<p class="goal-line">승리 · 체크메이트만</p>'
 return '<p class="goal-line">승리 · 메이트 · 전멸 · 연속 체크 <b>'+b.streak+'/'+checkGoal(b)+'</b> · +'+b.goal+'점 유지 <b>'+b.hold+'/2</b></p>'
}
function recent(p){
 return p?'<span class="recent" title="'+label(p)+'">'+figurine(p)+'</span>':'–'
}
function left(){
 const b=g.b,s=state(),f=battle(),re=sellTarget()
 let detail=inspect?.type==='piece'?details((f?b.a:g.army)[inspect.i]):inspect?describe(inspect.type,s[inspect.type==='badge'?'badges':'coins'][inspect.i]):''
 return `<aside class="left"><h2>${f&&b.boss?bossIcon(b.boss):''}${f?round():g.phase==='shop'?'상점':'라운드 선택'}</h2>
 <section class="panel explanation">${detail?detail+(f?goalLine(b):''):(f?goals(b):'<h3>기물 편성</h3><p>기물을 선택한 뒤 아래 두 줄에서 옮길 칸을 누르세요. 다른 기물과 자리를 바꿀 수도 있습니다.</p><p>다음 대국에는 이 편성으로 돌아옵니다.</p>')}</section>
 <div class="metrics"><section class="panel stats">${g.phase==='shop'?'<h3>잔액</h3><strong class="gold">$'+s.money+'</strong>':'<div>단계 <b>'+stage()+'</b></div><div>턴 <b>'+(f?b.turn+(b.modes.includes('rush')?' / 40':b.modes.includes('mate')?'':' / 150'):'–')+'</b></div><div>점수 <b>'+(f?signed(b.score):'–')+'</b></div><div>잔액 <b class="gold">$'+s.money+'</b></div>'}</section>
 <section class="panel pawnrule"><div>승진 행 <b>${s.badges.includes('early')?7:8}</b></div><div>최근 포획 <b>${recent(s.lastTaken)}</b></div><div>최근 손실 <b>${recent(s.lastLost)}</b></div></section></div>
 <div class="row controls">${f&&b.badges.includes('forge')?btn('forge','강화 $2','blue',b.money<2||b.side<0):btn('undo','무르기 '+(f?'<small>남은 횟수 '+b.undos+undoPath(b)+'</small>':''),'blue',!f||!g.history.length||!b.undos||b.side<0&&!g.result)}${btn('sell','재활용'+(re!=null?' $'+re:''),'',re==null)}</div>
 <div class="row tools">${btn('settings','설정')}${btn('help','도움말')}${btn('home','메뉴')}${screenButtons(true)}</div></aside>`
}
function showcase(t){
 const n='PNBRQKUEcY'.indexOf(t)
 const art=n>=0&&window.RogueStage?.stamp?.(10+n,'man',0)
 // E5-P4b: special pieces drawn as an illustration in the codex also show the board figure,
 // so the codex entry can be matched to the piece in play.
 return art?(n>=6?'<span class="fig-pair">'+art+figurine(unit(t))+'</span>':art):figurine(unit(t))
}
// E5-P4b: what the undo takes back, in short: my last move and the reply after it.
function undoPath(b){
 const m=b.mine,l=b.last
 if(!g.history.length||!b.undos||!m)return ''
 return '<br>'+pos(m[0])+'→'+pos(m[1])+(l?.length===2&&b.side===1&&(l[0]!==m[0]||l[1]!==m[1])?' · 상대 '+pos(l[0])+'→'+pos(l[1]):'')
}
function bossIcon(id){
 const [name,rule,mark]=bosses[id]
 return btn('bossInfo',emblem(mark,id),'boss-icon',false,'aria-label="'+name+'" title="'+rule+'"')
}
const modifierOf={knightPrincess:'unstable',rookEmpress:'unstable',gild:'gold',alchemy:'gold',rainbow:'rainbow',spectral:'ghost',ghost:'ghost',unstable:'unstable',martyr:'unstable',backlash:'unstable',hire:'merc',mercenary:'merc',zombie:'zombie'}
function modifierText(k){
 const mod=mods[modifierOf[k]]
 return mod?'<p class="mod-note" style="color:'+mod[2]+'">'+mod[0]+' · '+mod[1]+'</p>':''
}
function badgeProgress(k){
 const b=g.b
 const text=k==='vip'?'누적 새로고침 '+(g.stats?.rolls||0)+'회':k==='exchange'?'누적 코인 사용 '+((g.stats?.spent||0)+(b?.stats?.spent||0))+'회':k==='debris'?'폭발 제거 '+(b?.blastKills||0)+'기':''
 return text?'<p class="gold">'+text+'</p>':''
}
function grade(type,k){
 const n=rarity[type]?.[k]
 if(type==='boss'&&extraBosses.includes(k))return '<small class="grade">자체 제작</small>'
 return n?'<small class="grade tier'+n+'">'+['','일반','고급','희귀','영웅'][n]+'</small>':''
}
function describe(type,k){
 const d=(type==='badge'?badges:coins)[k]
 return d?'<h3>'+d[0]+'</h3><p>'+d[2]+'</p>'+modifierText(k)+badgeProgress(k)+grade(type,k):''
}
function right(){
 const rescue=battle()&&g.b.side===1&&!g.result&&!legal(g.b,1).length
 return '<aside class="right">'+['badge','coin'].map(type=>{
  const list=state()[type==='badge'?'badges':'coins'],coin=type==='coin',limits=state(),limit=coin?coinLimit(limits):badgeLimit(limits)
  return `<section class="panel"><h3>${coin?'소모 코인':'배지'} <small>${list.length}/${limit}</small></h3><div class="slots">${Array.from({length:Math.max(limit,list.length)},(_,i)=>i).map(i=>{
   const k=list[i],d=(coin?coins:badges)[k]
   return d?btn(type+':'+i,emblem(d[3],k,coin)+'<span>'+(g.locked?.includes(k)?'◆ ':'')+d[0]+'</span>',(inspect?.type===type&&inspect.i===i?'chosen ':'')+(rescue&&coin&&rescueCoin(g.b,i)?'rescue':''),false,'aria-label="'+d[0]+'" title="'+d[2]+'" draggable="true"'):'<div class="empty"></div>'
  }).join('')}</div></section>`
 }).join('')+(battle()&&g.b.badges.includes('puppet')?btn('puppet','상대 조종 · '+g.b.puppets,puppet?'purple':'',!g.b.puppets||g.b.side<0):'')+btn('book','기물 · 배지 도감','book')+(g.modes.length?'<div class="active-modes">'+g.modes.map(k=>'<span title="'+modes[k]+'">'+modes[k].split(' · ')[0]+'</span>').join('')+'</div>':'')+'</aside>'
}
function board(){
 const f=battle(),b=g.b,a=f?b.a:g.army
 const moves=f&&sel!=null?(legal(b,puppet?-1:1,sel)):[],aim=f&&item!=null?targets(b,b.coins[item],first):[]
 const standard=moves.length&&b.badges.length&&!puppet?new Set(legal({...b,badges:[]},1,sel).map(m=>m.j)):null
 const checked=f?[1,-1].filter(s=>check(b,s)).flatMap(s=>kings(b,s).filter(i=>threatened(b,i,s))):[]
 const enemy=f&&inspect?.type==='piece'&&a[inspect.i]?.s===-1?legal(b,-1,inspect.i):[]
 let html=''
 for(let y=f?7:1;y>=0;y--){
  html+='<i class="rank">'+(y+1)+'</i>'
  for(let x=0;x<8;x++){
   const i=x+y*8,p=a[i],m=moves.find(m=>m.j===i),tile=f&&b.tiles[i]
   const classes=['sq',(x+y)%2?'light':'dark',f&&b.last.includes(i)&&'last',checked.includes(i)&&'check',sel===i||first===i?'selected':'',m&&(p||m.take!=null)?'take':m?'move':'',aim.includes(i)&&'aim',!f&&upgrade!=null&&R.canUpgrade(g,p,g.stock[upgrade].id)&&'aim',tile,f&&data.threats&&threatened(b,i,1)&&'danger',f&&!data.threats&&b.side===1&&specialThreat(b,i)&&'warned'].filter(Boolean).join(' ')
   const aura=f&&p&&movement(b,i)!==p.t?movement(b,i):null
   const badgeMove=m&&standard&&!standard.has(i)
   const status=m&&landing(b,m.i,m.j)<0?'탈락':badgeMove?'배지':p&&(p.exposed?'독!':p.bet?'★ $2':p.bomb?'✹':p.bounty?'◎ $'+p.bounty:p.ice?'❄'+p.ice:p.poison?'☠'+p.poison:p.timer?'↶'+p.timer:f&&blocked(b,i)?'봉쇄':aura?'↑ '+pieces[aura][0]:mods[p.m]?.[0])
   html+=btn('sq:'+i,(f?lastMarker(b,i):'')+(f&&b.graves?.[i]?'<i class="grave">†</i>':'')+(tile?'<i class="tile" title="'+squares[tile][2]+'">'+squareIcon(tile)+'</i>':'')+(p?figurine(p):'')+(status?'<small>'+status+'</small>':''),classes+(enemy.some(m=>m.j===i)?' enemyMove':''),false,'aria-label="'+pos(i)+' '+label(p)+(badgeMove?' · 배지로 열린 수':'')+(tile?' · '+squares[tile][0]:'')+'" title="'+pos(i)+' '+label(p)+(tile?' · '+squares[tile][2]:'')+(m&&landing(b,m.i,m.j)!==i?' → '+(landing(b,m.i,m.j)<0?'판 밖으로 탈락':pos(landing(b,m.i,m.j))):'')+(p?' · '+pieces[p.t][2]:'')+(aura?' · 왕의 위엄으로 '+pieces[aura][0]+' 이동 적용':'')+'" draggable="'+!!p+'"')
  }
 }
 return '<div class="board">'+html+'<i></i>'+[...'abcdefgh'].map(x=>'<i>'+x+'</i>').join('')+'</div>'
}
function stakes(power,cash){
 return '<div class="stakes"><span><b>'+power+'</b>전력</span><span><b class="gold">$'+cash+'</b>승리 보상</span></div>'
}
const mystery='<div class="mystery pack-shape" aria-hidden="true"><svg viewBox="0 0 70 94"><g stroke="#0d0c10" stroke-width="3"><path fill="#a8a9ab" d="M18 29 30 18H40L52 29 44 44 54 68 59 75 55 86 35 92 15 86 11 75 16 68 26 44Z"/><path d="M18 29 35 35 52 29M26 44H44M16 68 35 73 54 68M35 73V91" fill="none" opacity=".45"/><circle cx="35" cy="13" r="10" fill="#67656c"/><circle cx="35" cy="13" r="4" fill="#142431"/></g></svg><b>?</b></div>'
function bossPlan(){
 const mine=R.difficulty(g.army),hidden=g.modes.includes('blind')
 const other=hidden?null:R.difficulty(g.enemies.standard)
 const hint=g.modes.includes('mate')?'메이트 전용 · 킹의 도주 칸부터 막으세요.'
  :hidden||mine<other?'체크 전에 상대가 되잡을 기물의 가치를 확인하세요.'
  :'목표 점수에 닿으면 상대 턴 종료 두 번까지 지키세요.'
 return '<small data-boss-plan>기본 전력 · 나 '+mine+(hidden?'':' / 상대 '+other)+'<br>'+hint+'</small>'
}
function choices(){
 const boss=R.boss(g),d=bosses[g.boss]
 const card=(path,name,cls)=>{
  const skip=path==='skip',a=g.enemies[path]
  return `<article class="choice ${cls}"><h3>${name}</h3>${skip?'<p>보급 팩 1개 획득<br>상점과 상금 없음</p>'+mystery:g.modes.includes('blind')?'<div class="mystery">•••</div>':mini(a,true)}
  ${skip?'':stakes(R.difficulty(a),R.reward({...g,path}))}${btn('path:'+path,boss?'보스 도전':'선택',cls)}</article>`
 }
 if(g.editor&&!g.edited&&g.round===0)return editorUI()
 if(boss)return `<div class="route boss-route"><article class="boss-preview">
 <h3>보스</h3><div class="boss-row">${g.modes.includes('blind')?stakes('?',R.reward(g)):stakes(R.difficulty(g.enemies.standard),R.reward(g))}
 ${g.modes.includes('blind')?'<div class="mystery">?</div>':mini(g.enemies.standard,true)}
 <div>${bossIcon(g.boss)}<br>보스 효과</div></div><p>${d[0]} · ${d[1]}</p>${bossPlan()}${btn('path:standard','보스 도전','blue')}</article>
 <div class="done">라운드 2 완료</div><div class="done">라운드 1 완료</div></div>`
 return `<div class="route"><div class="bossbar">보스 ${bossIcon(g.boss)} <small>${d[0]} · ${d[1]}</small></div>
 ${!boss&&R.round(g)===1?'<div class="nextbar">라운드 2</div>':''}
 <div class="choices">${card('standard',boss?'보스전':'일반전',boss?'red':'green')}${boss?'':card('hard','도전전','red')+card('skip','건너뛰기','purple')}</div>
 ${R.round(g)>1?'<div class="done">라운드 '+(boss?'1 · 2':'1')+' 완료</div>':''}</div>`
}
function offer(o,i){
 if(!o)return '<div class="sold">판매 완료</div>'
 const [name,,desc,mark]=R.info(o),reason=R.reason(g,o)
 const flag=o.type==='upgrade'?'강화':o.m?(['merc','unstable'].includes(o.m)?'할인':'특성'):''
 const icon=o.type==='piece'?[...o.id].map(t=>figurine(unit(t,1,{m:o.m}))).join(''):emblem(mark,o.id,o.type==='coin')
 return `<article class="offer ${g.frozen?.[i]&&!g.pack?'reserved':''}"><button data-a="info:${i}" title="${desc}">${o.fresh?'<i class="new-badge">New</i>':''}${icon}${flag?'<i class="offer-flag flag-'+flag+'">'+flag+'</i>':''}${!g.pack?'<b class="price">$'+R.price(g,o)+'</b>':''}<span>${o.m?mods[o.m][0]+' ':''}${name}</span></button>
 ${!g.pack&&i!==7?btn('lock:'+i,'❄','lock',false,'aria-label="'+name+' 보관 전환" aria-pressed="'+!!g.frozen?.[i]+'" title="'+(g.frozen?.[i]?'보관 해제':'다음 상점에도 보관')+'"'):''}
 ${btn('buy:'+i,reason|| (g.pack?'받기':'구매'),'green',!!reason)}</article>`
}
function market(){
 return `<div class="market"><b class="shop-tab">배지</b><div class="stock top">${g.stock.slice(0,4).map(offer).join('')}</div>
 <div class="bottom">${btn('roll','새로고침<br>$'+g.roll,'blue',g.money<g.roll)}
 <div class="wares"><div class="stock">${g.stock.slice(4,7).map((o,i)=>offer(o,i+4)).join('')}</div><div class="trio">${offer(g.stock[7],7)}</div></div>
 ${btn('next','다음<br>라운드 →','amber')}</div></div>`
}
function center(){
 if(!battle())return `<section class="center setup"><small class="stage">${title()}</small>${g.phase==='select'?choices():market()}
 <div class="hint">${upgrade!=null?'강화할 기물을 선택하세요.':sel!=null?'옮길 칸을 선택하세요.':'내 진영 · 기물을 눌러 배치 변경'}</div>${board()}</section>`
 const b=g.b,op=b.side===-1,warning=check(b,1),d=bosses[b.boss]
 const status=g.result|| (op? '상대 차례':warning?'체크! 킹을 지키세요':check(b,-1)?'체크':'내 차례')
 const hint=puppet?'움직일 적 기물과 목적지를 선택하세요.':item!=null?coins[b.coins[item]][0]+' · '+(first!=null?'두 번째 칸 선택':'대상 선택'):b.note||'기물을 선택하면 이동할 칸이 표시됩니다.'
 return `<section class="center fight"><h2 class="turn ${g.result&&!R.lost(g)?'won':op||warning?'warn':''}" aria-live="polite">${status} <small id="timer" aria-label="시간 보상"></small></h2>${d?btn('bossInfo',d[0]+' · '+d[1],'bossnote'):''}${board()}<div class="hint">${g.guide&&b.turn===1&&!b.note?'아군 기물이나 오른쪽 코인을 고르세요. 붉은 테두리는 잡을 수 있는 칸입니다.':hint}${!data.threats&&b.side===1&&indices.some(i=>specialThreat(b,i))?'<br><span class="warned-note">주황 테두리 ! = 특수 기물이 다음 수에 노리는 아군</span>':''}${item!=null||inspect?'　'+btn('cancel','선택 해제'):''}</div></section>`
}

function payout(w){
 const rows=[[R.boss(g)?'보스전':g.path==='hard'?'도전전':'일반전',w.base],['배지 보상',w.income],['남은 무르기',w.unused],['이자',w.interest],['생존 기물',w.survivors]].filter(([,v])=>v)
 const next=g.custom||g.round===14?'결과 보기':'상점으로'
 return '<section class="payout"><h2>대국 상금</h2><details open><summary>정산 내역</summary><small>'+(window.rogueReview?.('passant',{result:g.result,score:g.b.score,goal:g.b.goal,turn:g.b.turn,mate:g.modes.includes('mate')})||'')+'</small>'+
  rows.map(([name,v],i)=>'<div class="pay-line" style="--step:'+i+'"><span>'+name+'</span><b>'+(v<0?'−':'')+'$'+Math.abs(v)+'</b></div>').join('')+
  '</details><div class="pay-total"><strong>총 보상</strong><b class="gold" data-total="'+w.total+'">$'+w.total+'</b></div>'+
  btn('settle',next,'blue')+btn('undo','한 수 무르기 ('+g.b.undos+')','muted',!g.history.length||!g.b.undos||g.b.badges.includes('forge'))+'</section>'
}
function playPayout(){
 const el=modal.querySelector('[data-total]')
 if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const total=Number(el.dataset.total),start=performance.now(),duration=pace(330+110*modal.querySelectorAll('.pay-line').length)
 function tick(now){
  if(!el.isConnected||!modal.open)return
  const t=Math.min(1,Math.max(0,(now-start)/duration))
  el.textContent='$'+Math.round(total*(1-(1-t)**2))
  if(t<1)requestAnimationFrame(tick)
 }
 tick(start)
}
const drawReason={long:'150턴 안에 승부가 나지 않았습니다.',stalemate:'상대가 둘 수 있는 수가 없습니다. 체크메이트로만 이기는 규칙이라 무승부입니다.',repeat:'같은 배치가 세 번 나왔습니다.',quiet:'50턴 동안 잡힌 기물이 없었습니다.'}
function resultUI(){
 if(g.phase==='win'||g.phase==='loss'){
  const win=g.phase==='win'
  return `${window.RogueStage?.art(win)||''}<h2>${win?(g.custom?'대국 승리':'그랜드마스터'):'런 종료'}</h2><p>${g.wins}승 · 건너뛰기 ${g.skips}회 · 시드 ${g.initialSeed}</p><div class="row">${btn('home','메뉴')}${win&&!g.custom?btn('endless','무한 모드 계속','green'):btn('new','새 게임','green')}</div>`
 }
 const draw=g.result==='무승부',loss=R.lost(g)
 if(!draw&&!loss)return payout(R.winnings(g))
 return `<h2>${g.result}</h2><p>${title()} · ${g.b.turn}턴 · ${signed(g.b.score)}점</p>
 ${draw?(drawReason[g.b.draw]||'')+' 같은 라운드에서 다시 도전합니다.':'이 대국에서 패배했습니다.'}
 <div class="row">${btn('undo','한 수 무르기 ('+g.b.undos+')','blue',!g.history.length||!g.b.undos||g.b.badges.includes('forge'))}${btn('settle',draw?'재도전':'런 종료','green')}</div>`
}
function dialogUI(){
 if(account.conflict){
  const {local,remote}=account.conflict
  return '<h2>어느 기록으로 이어갈까요?</h2><p>두 기기의 진행이 달라졌습니다. 선택하지 않은 기록은 이 기기의 설정에 백업됩니다.</p><p>서버 · '+summary(remote)+'</p>'+btn('useServer','서버 기록 불러오기','green')+'<p>이 기기 · '+summary(local)+'</p>'+btn('useLocal','이 기기 기록을 서버에 저장')
 }
 if(!home&&g.curse)return '<h2>저주받은 보스</h2><p>저주 하나를 선택하세요. 도전 수준이 높을수록 저주받은 보스가 덜 나옵니다.</p>'+R.curseOptions(g).map(k=>({
  pay:btn('curse:pay','$10 지불','amber',g.money<10),
  yard:btn('curse:yard','벼룩시장 · 무작위 일반 기물 '+R.yardCount(g)+'기 판매','red',!R.yardCount(g)),
  badges:btn('curse:badges','무작위 배지 '+R.curseBadgeCount(g)+'개 잃기','red',!R.curseBadgeCount(g)),
  second:btn('curse:second','도전 수락 · 후공으로 시작','purple'),
  mate:btn('curse:mate','도전 수락 · 체크메이트로만 승리','purple'),
  challenge:btn('curse:challenge','도전 수락 · 규칙 하나 추가','purple')
 })[k]).join('')
 if(popup==='new')return setupUI()
 if(popup==='records')return recordsUI()
 if(popup==='equipment')return equipmentUI()
 if(popup==='resign')return '<h2>이번 런을 끝낼까요?</h2><p>현재 대국은 패배로 기록됩니다.</p><div class="row">'+close()+btn('resign','기권','red')+'</div>'
 if(popup==='bossInfo'){
  const [name,rule]=bosses[g.boss]
  return '<h2>'+name+'</h2><p>'+rule+'</p>'+modifierText(g.boss)+grade('boss',g.boss)+(g.bossChoices?'<p class="odds-note">이번 단계의 보스 후보 '+g.bossChoices+'종 · 각 '+(100/g.bossChoices).toFixed(2)+'%</p>':'')+close()
 }
 if(popup==='settings')return '<h2>설정</h2>'+'<label>기물 색상<select id="palette">'+[['classic','흰색 · 검정'],['teams','파랑 · 빨강']].map(([k,n])=>'<option value="'+k+'" '+(data.palette===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>이 게임 연출<select id="speed">'+[1,2,3].map(n=>'<option '+(data.speed===n?'selected':'')+' value="'+n+'">'+(n===1?'기본':n+'배 빠르게')+'</option>').join('')+'</select></label>'+toggle('extras','새 런에 자체 제작 보스 9종 포함',data.extras)+toggle('curses','무한 모드 저주 보스',data.curses)+toggle('sound','효과음',data.sound)+toggle('lines','화면 주사선',data.lines)+toggle('threats','적 공격 칸 표시',data.threats)+(screenButtons().length?'<div class="row screen-row">'+screenButtons()+'</div>':'')+(home?'':'<p>시드 '+g.initialSeed+' · AI '+['입문','보통','숙련'][g.level]+'</p><p>'+g.modes.map(k=>modes[k]).join(' · ')+'</p>')+accountPanel()+(account.owner?btn('sync','지금 동기화'):'')+account.backups.map(x=>btn('restore:'+x.rev,'백업과 교체 · '+summary(x))).join('')+(!home&&battle()?btn('askResign','기권','red'):'')+close()
 if(popup==='book')return galleryUI()
 if(popup==='help'||popup==='intro')return `<h2>${popup==='intro'?'첫 대국을 시작해 보세요':'게임 방법'}</h2>
 <rogue-lesson data-game="passant"></rogue-lesson><h3>01　진영을 준비하세요</h3><p>아래 두 줄이 내 진영입니다. 기물과 목적지를 차례로 누르거나 끌어서 배치하세요. 기본적으로 아군이 먼저 둡니다. 적 기물을 누르면 이동 규칙을 볼 수 있습니다.</p>
 <h3>02　한 가지 조건을 달성하세요</h3><p>기물을 고르면 현재 배지를 모두 뺐을 때 갈 수 없는 칸에 ‘배지’가 표시됩니다. 점수는 상대 턴이 끝날 때 두 번 연속 목표 이상이어야 합니다. 체크메이트 전용 도전에서는 점수로 이길 수 없습니다.</p><p>체크메이트, 킹 외 적 기물 전멸, 6회 연속 체크, 목표 점수 2턴 유지 중 하나로 이깁니다. 점수는 잡은 가치에서 잃은 가치를 뺀 값입니다. 배지와 도전 규칙에 따라 조건이 달라집니다.</p>
 <p>폰은 기본적으로 2행에서 두 칸 전진할 수 있고 승진 행에 닿으면 퀸이 됩니다. 배지로 전진 행이나 승진 기물이 바뀔 수 있습니다.</p><h3>03　배지와 코인을 활용하세요</h3><p>배지는 계속 효과를 냅니다. 코인은 한 번 쓰면 턴이 넘어갑니다. 시간 코인은 예외입니다. 궁정인 편성에서는 궁정인으로 주변 적을 묶거나 퀸 코인으로 폰을 승격해 보세요. 체크를 풀 수 있는 코인이 있으면 패배하지 않습니다.</p>
 <h3>04　다섯 번째 보스를 넘어보세요</h3><p>단계마다 일반전 또는 도전전 두 번과 보스전 한 번을 치릅니다. 건너뛰면 팩만 받습니다. 상점 상품 그림을 누르면 설명이 나옵니다. 편성 중 기물이나 소지품을 선택해 재활용할 수 있습니다.</p>
 <p>잡힌 기물과 대국 중 변신은 다음 판에 초기화됩니다. 구매와 소모는 유지됩니다. 무르기는 직전 행동과 상대 응수를 함께 되돌립니다. 둘 수가 없는 쪽은 패배합니다. 일반 대국은 150턴이 지나도 승부가 나지 않으면 같은 라운드를 다시 둡니다. 체크메이트로만 이기는 규칙에서는 상대가 둘 수 없거나, 같은 배치가 세 번 나오거나, 50턴 동안 잡힌 기물이 없으면 무승부로 같은 라운드를 다시 둡니다. 상점에서 보관을 누르면 다음 상점까지 상품이 유지됩니다.</p>${btn('close','확인','green')}`
 if(popup==='info'){
  const o=(g.pack||g.stock)[pending],d=R.info(o)
  const left=g.money-R.price(g,o),roll=o.id==='window'?Math.max(0,g.roll-2):g.roll
  const budget=!g.pack&&o.type==='badge'&&!R.reason(g,o)?'<p>가격 차감 기준 잔액 $'+left+' · 새로고침 $'+roll+(left<roll?' (잔액 부족)':' 가능')+'</p>':''
  return '<h2>'+(mods[o.m]?.[0]||'')+' '+d[0]+'</h2><p>'+d[2]+'</p><p>'+(mods[o.m]?.[1]||'')+'</p>'+budget+'<div class="row">'+close()+btn('buy:'+pending,g.pack?'받기':'구매 $'+R.price(g,o),'green',!!R.reason(g,o))+'</div>'
 }
 if(popup==='coin')return '<h2>'+coins[g.b.coins[item]][0]+'</h2><p>'+coins[g.b.coins[item]][2]+'</p><div class="row">'+close()+btn('use','사용','green')+'</div>'
 if(popup==='sell')return '<h2>재활용</h2><p>선택한 대상을 제거하고 $'+sellTarget()+'를 받습니다. 배지에 딸린 기물도 함께 사라집니다.</p><div class="row">'+close()+btn('confirmSell','재활용','amber')+'</div>'
 if(home)return ''
 if(g.pack)return '<h2>보급 팩 · 하나 선택</h2><div class="stock pack">'+g.pack.map(offer).join('')+'</div>'+btn('discard','받지 않고 계속')
 if(g.result||['loss','win'].includes(g.phase))return resultUI()
 return ''
}
// Visual playback only. A move or undo replaces the board and cancels the sequence.
function opening(b){
 window.RogueStage?.theme(R.boss(g))
 if(R.boss(g))window.RogueStage?.cue('boss','보스전','.fight .board')
 const turn=root.querySelector('.turn')
 if(!turn)return
 const pulse=(el,frames,start,duration,fill='none')=>el?.animate(frames,{delay:pace(start),duration:pace(duration),fill,easing:'ease-out'})
 const banner=(text,kind,start,duration)=>{
  const el=document.createElement('span')
  el.className='activation '+kind;el.textContent=text;el.setAttribute('aria-hidden','true');turn.append(el)
  pulse(el,[{opacity:0},{opacity:1,offset:.09},{opacity:1,offset:.81},{opacity:0}],start,duration,'both').onfinish=()=>el.remove()
 }
 const light=[{filter:'brightness(1)'},{filter:'brightness(1.6) drop-shadow(0 0 7px #38eaff)',scale:'1.13',offset:.38},{filter:'brightness(1)',scale:'1'}]
 if(b.boss){
  banner('보스 배지 발동','enemy',0,990);sound(120)
  pulse(root.querySelector('.boss-icon .token'),light,190,730)
  for(const [n,{i,from}] of (b.bossChanges||[]).entries()){
   const cell=root.querySelector('[data-a="sq:'+i+'"]'),start=460+Math.min(n,6)*43
   if(!cell)continue
   pulse(cell.querySelector('.man'),[{opacity:0,scale:'.15'},{opacity:1,scale:'1.17',filter:'brightness(1.9)'},{opacity:1,scale:'1'}],start,260,'backwards')
   if(from){
    cell.insertAdjacentHTML('beforeend',figurine(from))
    const old=cell.lastElementChild
    pulse(old,[{opacity:1},{opacity:0,scale:'.2'}],start-100,120,'both').onfinish=()=>old.remove()
   }
  }
 }
 const start=b.boss?980:250
 if(b.badges.length){
  banner('배지 발동','friendly',start,350+b.badges.length*150)
  b.badges.forEach((_,i)=>pulse(root.querySelector('[data-a="badge:'+i+'"] .token'),light,start+i*150,335))
 }
}
function render(){
 tip.remove();preview=''
 clearTimeout(delay)
 document.body.classList.toggle('lines',data.lines);document.body.dataset.palette=data.palette;document.body.style.setProperty('--speed',data.speed)
 if(home)window.RogueStage?.scene?.()
 else window.RogueStage?.scene?.(R.stage(g)-1,battle()&&(g.b.hold||g.b.streak>0),R.boss(g)&&battle(),g.phase==='win'?1:g.phase==='loss'?-1:0,Object.keys(bosses).indexOf(g.boss))
 const theme=home?'':g.phase==='shop'?'shop':R.boss(g)?'boss':R.round(g)===2?'second':'first'
 root.className=theme
 const focus=document.activeElement?.dataset?.a
 root.innerHTML=(home?front():['win','loss'].includes(g.phase)?'<section class="home"></section>':'<div class="table">'+left()+center()+right()+'</div>')
 modal.classList.toggle('catalog',popup==='book');const html=dialogUI()
 if(html){
  modal.innerHTML=html
  const own=popup==='settings'&&modal.querySelector('#speed')?.closest('label')
  if(own&&globalThis.GameSpeed)GameSpeed.mount(modal,{label:'게임 속도',note:'모든 게임에 함께 적용되고 아이디에 저장됩니다. 위의 「이 게임 연출」은 이 게임에서만 그만큼 더 빠르게 합니다.',before:own.nextElementSibling})
  if(!modal.open)modal.showModal()
  playPayout()
  modal.scrollTop=0
 }else if(modal.open)modal.close()
 if(focus)(modal.open?modal:root).querySelector('[data-a="'+focus+'"]')?.focus({preventScroll:true})
 if(animation&&!animation.stationary&&!home&&battle()&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const [i,j]=g.b.last,from=root.querySelector('[data-a="sq:'+i+'"]'),to=root.querySelector('[data-a="sq:'+j+'"]')
  if(from&&to){
   const dx=from.offsetLeft-to.offsetLeft,dy=from.offsetTop-to.offsetTop
   if(animation.shooter!=null){
    const projectile=document.createElement('i')
    projectile.className='flight'
    from.append(projectile)
    projectile.animate([{translate:'0 0'},{translate:(-dx)+'px '+(-dy)+'px'}],{duration:pace(160)}).onfinish=()=>projectile.remove()
    from.querySelector('.man')?.animate([{translate:'0 0'},{translate:(dx*.07)+'px '+(dy*.07)+'px'},{translate:'0 0'}],{duration:pace(230)})
   }else to.querySelector('.man')?.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:pace(240),easing:'ease-out'})
   if(animation.capture)to.animate([{filter:'brightness(2.2)'},{filter:'none'}],slow(310))
  }
 }
 if(animation&&!home&&battle()){
  const stage=window.RogueStage,to=root.querySelector('[data-a="sq:'+g.b.last?.[1]+'"]')
  const king=root.querySelector('.sq.check')
  if(g.result)stage?.cue(R.lost(g)?'loss':g.result==='무승부'?'stand':'win',g.result,to)
  else if(animation.promotion)stage?.cue('rare','승진',to)
  else if(king)stage?.cue('check',g.b.streak>1?'연속 체크':'체크',king)
  else if(g.b.hold===1&&g.b.side===1)stage?.cue('shield','목표 유지 1 / 2',to)
  else if(g.b.side===1&&[35,140].includes(g.b.turn)&&g.b.turn===(g.b.modes.includes('rush')?35:140)&&!g.b.modes.includes('mate'))stage?.cue('danger','턴 제한 임박',to)
  else stage?.cue(animation.capture?'hit':'move','',to)
  effects(g.b)
  const delta=g.b.money-(animation.money??g.b.money)
  if(delta&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const tag=document.createElement('b');tag.className='float-cash';tag.textContent=signed(delta)+' $'
   root.querySelector('.stats')?.append(tag)
   tag.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -2.5em'}],{duration:pace(800)}).onfinish=()=>tag.remove()
  }
 }
 if(entering&&!home&&battle()){
  entering=false
  const b=g.b,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!reduce){
   const figures=root.querySelectorAll('.board .sq .man')
   // The home army is already on the preview board. Deal the opposing ranks left to right.
   let order=0
   for(const el of figures){
    const i=Number(el.closest('.sq').dataset.a.split(':')[1])
    if(b.a[i]?.s!==-1||b.bossChanges?.some(x=>x.i===i))continue
    el.animate([{opacity:0,scale:'.04'},{opacity:1,scale:'1.11',offset:.8},{opacity:1,scale:'1'}],{duration:pace(190),delay:pace(order++*28),fill:'backwards'})
   }
   opening(b)
  }
 }
 animation=null
 if(clockAfterShow){
  clockAfterShow=false
  if(!home&&battle()&&g.b){const wait=showLeft();if(wait>0){g.b.started=Date.now()+wait;save()}}
 }
 if(!account.conflict&&!home&&battle()&&!g.result&&g.b.side===-1){
  delay=setTimeout(()=>{const old=g.b;R.reply(g);restartClock();animation={money:old.money,capture:!!old.a[g.b.last[1]],shooter:old.a[g.b.last[1]]&&'AaT'.includes(old.a[g.b.last[0]]?.t)?g.b.last[0]:null};sound(g.result?550:225);save();render()},pace(430))
 }
}
function sellTarget(){
 if(home||!g||!inspect)return null
 return battle()?R.battlePrice(g,inspect.type,inspect.i):R.resale(g,inspect.type,inspect.i)
}
function play(a){
 const capture=!!g.b.a[a.j],shooter=capture&&'AaT'.includes(g.b.a[a.i]?.t)?a.i:null
 const money=g.b.money,elapsed=Math.max(0,Date.now()-(g.b.started||Date.now()))/1000
 if(R.act(g,{...a,elapsed})){animation={money,capture,shooter,promotion:!!a.up,stationary:a.coin!=null||a.forge};restartClock();reset();sound(g.result?660:405)}
 else notice('체크를 해소하는 합법적인 수를 선택하세요.')
}
function square(i,enemy=false){
 if(!battle()){
  const a=enemy?g.enemies.standard:g.army
  if(g.editor&&!g.edited&&enemy&&!edit){notice('먼저 배치할 기물을 선택하세요.');return}
  if(g.editor&&!g.edited&&edit){
   if(edit==='X'&&enemy){a[i]=unit('X',0);return}
   if(!enemy&&edit!=='-'&&!R.rankOK(g,unit(edit),i))return notice('행 제한에 맞는 기물을 선택하세요.')
   if(a[i]?.link)return notice('배지 기물은 배지를 제거해 주세요.')
   a[i]=edit==='-'?null:unit(edit,enemy?-1:1);return
  }
  if(enemy)return
  if(upgrade!=null){
   if(R.buy(g,upgrade,i)){collectShopStats();notice(label(a[i])+' 강화 완료');reset()}else notice('표시된 기물을 선택하세요.')
   return
  }
  if(sel!=null){R.rearrange(g,sel,i);reset();return}
  if(a[i]){sel=i;inspect={type:'piece',i}}else reset()
  return
 }
 const b=g.b
 if(b.side<0||g.result)return
 if(item!=null){
  const k=b.coins[item]
  if(!targets(b,k,first).includes(i))return notice('표시된 칸을 선택하세요.')
  if(['jump','swap'].includes(k)&&first==null){first=i;return}
  play({coin:item,i:first??i,j:first==null?undefined:i});return
 }
 if(sel!=null){
  const m=legal(b,puppet?-1:1,sel).find(x=>x.j===i)
  if(m){if(puppet)play({...m,puppet:true});else play(m);return}
 }
 const old=sel,control=puppet;reset();puppet=control
 if(b.a[i]&&old!==i){inspect={type:'piece',i};if(control?b.a[i].s===-1&&normal(b.a[i]):b.a[i].s===1)sel=i}
}
function collectShopStats(){
 for(const k of ['cherries','modified']){
  const delta=(g.stats?.[k]||0)-(g.shopCount?.[k]||0)
  if(delta>0)data.totals[k]=(data.totals[k]||0)+delta
  g.shopCount??={};g.shopCount[k]=g.stats?.[k]||0
 }
}
function action(raw){
 const [a,arg]=raw.split(':'),i=Number(arg)
 switch(a){
 case 'account':Wallet.open(account.owner?'':'login');return
 case 'sync':account.sync();return
 case 'useServer':case 'useLocal':account.resolve(a==='useLocal');return
 case 'restore':account.restore(arg);return
 case 'close':popup='';pending=null;if(item!=null&&targets(g.b,g.b.coins[item])[0]===-1)reset();break
 case 'cancel':reset();break
 case 'full':Screen.toggleFull();return
 case 'wide':Screen.toggleWide();return
 case 'home':reset();home=true;break
 case 'resume':reset();home=false;break
 case 'category':galleryKind=arg;galleryPage=0;galleryPick=null;break
 case 'page':galleryPage=i;galleryPick=null;break
 case 'inspect':galleryPick=arg;break
 case 'bossInfo':case 'equipment':case 'records':case 'new':case 'help':case 'settings':case 'book':popup=a;break
 case 'editor':case 'custom':case 'campaign':config.custom=a==='custom';config.editor=a!=='campaign';if(config.editor)config.scenario=0;break
 case 'begin':g=R.create({...config,extras:data.extras,earned:data.earned.slice(),seed:config.seed===''?Date.now():Number(config.seed)});g.disableCurses=!data.curses;home=false;reset();window.RogueStage?.intro?.();if(config.tutorial)popup='intro';break
 case 'curse':R.payCurse(g,arg);break
 case 'equip':R.editorAdd(g,arg,modal.querySelector('#add-'+arg).value);break
 case 'unequip':{const cash=g.money;R.recycle(g,arg.split('-')[0],Number(arg.split('-')[1]));g.money=cash;break}
 case 'ready':
  if(g.army.some((p,i)=>!R.rankOK(g,p,i))){notice('앞줄에는 폰과 맨만 배치하세요.');break}
  if(!g.army.some(royal)&&!g.badges.includes('noKing')||!g.army.some(p=>normal(p)||royal(p))||g.custom&&!g.enemies.standard.some(royal)){notice('각 진영에 왕을 배치하세요. 왕 없는 군대는 일반 기물이 필요합니다.');break}
  g.edited=true;reset();if(g.custom){entering=R.start(g,'standard');restartClock()}break
 case 'forge':play({forge:true});break
 case 'puppet':{const on=!puppet;reset();puppet=on;break}
 case 'lock':R.lockOffer(g,i);reset();break
 case 'edit':edit=edit===arg?null:arg;sel=null;break
 case 'sq':case 'enemy':square(i,a==='enemy');break
 case 'path':
  if(arg!=='skip'&&g.army.some((p,i)=>!R.rankOK(g,p,i))){notice('행 제한이 적용됩니다. 앞줄에 폰과 맨만 배치하세요.');return}
  reset()
  if(arg==='skip')R.skip(g)
  else if(!R.start(g,arg))notice('시작부터 상대 킹이 체크입니다. 기물 배치를 바꿔 주세요.')
  else {entering=true;restartClock();g.guide=g.tutorial;g.tutorial=false}
  break
 case 'badge':case 'coin':{
  if(battle()&&g.b.side<0)return
  const same=inspect?.type===a&&inspect.i===i;reset();if(same)break
  inspect={type:a,i}
  if(a==='coin'&&battle()){
   if(g.b.boss==='lock'){notice('이 보스는 코인 사용을 봉인합니다.');break}
   const k=g.b.coins[i],options=targets(g.b,k)
   if(!options.length){notice('지금 사용할 대상이 없습니다.');break}
   item=i
   if(options[0]===-1)popup='coin'
   else notice(coins[k][2])
  }
  break
 }
 case 'use':play({coin:item,i:-1});break
 case 'undo':{
  const previous=g.b;R.undo(g);if(g.b)restartClock();reset()
  if(previous!==g.b)window.RogueStage?.cue('undo','한 수 무르기','.fight .board')
  break
 }
 case 'askResign':popup='resign';break
 case 'resign':g.result='패배';record(data,g,false);R.settle(g);reset();break
 case 'settle':
  if(g.result!=='무승부'){
   const won=!R.lost(g),fresh=record(data,g,won);g.shopCount={...g.stats,modified:(g.stats?.modified||0)+(g.b.stats?.modified||0)}
   if(won&&!g.custom){data.wins++;data.best=Math.max(data.best,R.stage(g));if(g.round===14)data.clears++}
   if(fresh.length)notice('새 배지 해금 · '+fresh.map(k=>badges[k][0]).join(', '))
  }
  R.settle(g);reset();break
 case 'endless':R.shop(g);reset();break
 case 'info':pending=i;popup='info';break
 case 'buy':{
  const o=(g.pack||g.stock)[i];reset()
  if(o.id==='evolve'){upgrade=i;notice('강화할 기물을 선택하세요.')}
  else if(R.buy(g,i)){collectShopStats();sound(700);notice(R.info(o)[0]+' 획득')}
  break
 }
 case 'roll':R.reroll(g);reset();sound(465);break
 case 'next':R.select(g);reset();break
 case 'discard':if(g.pack.some(o=>o?.id==='cash'))data.totals.refused=1;R.closePack(g);reset();break
 case 'sell':if(sellTarget()!=null)popup='sell';break
 case 'confirmSell':{const cash=state().money;R.recycle(g,inspect.type,inspect.i);if(state().money!==cash)sound(530);reset();break}
 }
 save();render()
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)action(b.dataset.a)})
modal.addEventListener('cancel',e=>{e.preventDefault();if(popup)action('close')})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)action(home?'cancel':'settings')})
modal.addEventListener('input',e=>{if(e.target.id==='seed')config.seed=e.target.value=e.target.value.replace(/\D/g,'')})
modal.addEventListener('change',e=>{
 const {id,value,checked}=e.target
 if(id==='scenario'){
  config.scenario=+value;config.setup=scenarios[value][1];config.modes=[...scenarios[value][2]];render()
 }else if(id==='setup'||id==='level'){config[id]=+value;render()}
 else if(id.startsWith('mode-')){
  const k=id.slice(5);config.modes=config.modes.filter(m=>m!==k);if(checked)config.modes.push(k)
 }else if(id==='speed'||id==='palette'){data[id]=id==='speed'?+value:value;save();render()}
 else if(id==='tutorial')config.tutorial=checked
 else if(id==='curses'){
  data.curses=checked
  if(g){g.disableCurses=!checked;if(!checked)g.curse=false}
  save();render()
 }
 else if(['lines','sound','threats','extras'].includes(id)){data[id]=checked;save();render()}
})
root.addEventListener('dragstart',e=>{
 drag=e.target.closest('[data-a]')?.dataset.a
 if(!drag)return
 e.dataTransfer.setData('text/plain',drag)
})
root.addEventListener('dragover',e=>{if(drag)e.preventDefault()})
root.addEventListener('drop',e=>{
 e.preventDefault()
 const dest=e.target.closest('[data-a]')?.dataset.a
 if(!drag||!dest||drag===dest)return
 const source=drag;drag=null;reset()
 action(source)
 if(!modal.open&&source.startsWith('badge:')&&dest.startsWith('badge:')&&!battle()){
  const i=+source.split(':')[1],j=+dest.split(':')[1]
  g.badges.splice(j,0,...g.badges.splice(i,1));if(g.age)g.age.splice(j,0,...g.age.splice(i,1));if(g.bonus)g.bonus.splice(j,0,...g.bonus.splice(i,1));reset();save();render()
 }else if(!modal.open&&(dest.startsWith('sq:')||dest==='sell'))action(dest)
})
root.addEventListener('dragend',()=>drag=null)
const tip=document.createElement('div')
tip.className='tip-card';tip.setAttribute('aria-hidden','true')
function placeTip(e){
 if(!tip.isConnected)return
 const r=e.target.closest('[data-a]')?.getBoundingClientRect()
 if(!r)return
 const w=tip.offsetWidth,h=tip.offsetHeight
 const boundary=root.querySelector('.left')?.getBoundingClientRect().right||0
 const left=r.left-w-8
 tip.style.left=Math.max(5,Math.min(innerWidth-w-5,left>boundary?left:r.right+8))+'px'
 tip.style.top=Math.max(5,Math.min(innerHeight-h-28,r.top+(r.height-h)/2))+'px'
}
root.addEventListener('pointerleave',()=>tip.remove())
window.addEventListener('scroll',()=>tip.remove(),true)
let preview='',arrowStart=null
root.addEventListener('pointerover',e=>{
 if(home||e.pointerType!=='mouse')return
 const panel=root.querySelector('.explanation')
 if(!panel)return
 const [kind,num]=(e.target.closest('[data-a]')?.dataset.a||'').split(':')
 let html=''
 if(kind==='bossInfo'){
  const [name,rule,mark]=bosses[g.boss]
  html=['buffalo','vampire','dragon','court'].includes(g.boss)?details(unit(mark,-1)):'<h3>'+name+'</h3><p>'+rule+'</p>'+modifierText(g.boss)
 }
 if(kind==='sq')html=details((battle()?g.b.a:g.army)[num])+(battle()?goalLine(g.b):'')
 if(kind==='coin'||kind==='badge')html=describe(kind,state()[kind==='coin'?'coins':'badges'][num])
 if(kind==='info'&&(g.pack||g.stock)?.[num]){
  const o=(g.pack||g.stock)[num],[name,,desc]=R.info(o)
  html=o.type==='piece'?details(unit(o.id[0],1,{m:o.m})):'<h3>'+name+'</h3><p>'+desc+'</p>'+modifierText(o.id)+badgeProgress(o.id)+grade(o.type,o.id)
 }
 tip.remove()
 if(html&&['info','badge','coin','bossInfo'].includes(kind)&&innerWidth>760&&!modal.open&&!Screen.rotated()){
  const o=kind==='info'&&(g.pack||g.stock)?.[num]
  const tab=root.querySelector('.shop-tab')
  if(tab&&o){
   tab.textContent=+num<2?'배지':+num<4?'코인':'기물'
   tab.dataset.row=+num<2?'badge':+num<4?'coin':'piece'
  }
  if(!o||o.type!=='piece'){
   const d=kind==='bossInfo'?bosses[g.boss]:null
   tip.innerHTML=d?'<h3>'+d[0]+'</h3><p>'+d[1]+'</p>'+grade('boss',g.boss):html
   document.body.append(tip);placeTip(e)
   const id=d?g.boss:o?.id||state()[kind==='coin'?'coins':'badges'][num]
   const mark=d?.[2]||R.info(o||{type:kind,id})?.[3]
   html=modifierText(id)||(pieces[mark]?details(unit(mark,d?-1:1)):preview||panel.innerHTML)
  }
 }
 if(html){preview||=panel.innerHTML;panel.innerHTML=html}
 else if(preview){panel.innerHTML=preview;preview=''}
})
root.addEventListener('click',()=>{tip.remove();preview=''},true)
root.addEventListener('contextmenu',e=>{if(e.target.closest('.board'))e.preventDefault()})
root.addEventListener('pointerdown',e=>{
 const cell=e.target.closest('.sq')
 arrowStart=e.button===2&&battle()?cell:null
 if(e.button===0)root.querySelectorAll('.arrow').forEach(el=>el.remove())
})
root.addEventListener('pointerup',e=>{
 const end=e.target.closest('.sq')
 if(!arrowStart||!end||end===arrowStart)return
 const from=arrowStart.getBoundingClientRect(),to=end.getBoundingClientRect()
 const dx=to.x-from.x,dy=to.y-from.y,line=document.createElement('span')
 line.className='arrow';line.style.width=Math.hypot(dx,dy)+'px'
 line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
 arrowStart.append(line);arrowStart=null
})
// Let an in-flight turn reach the server before Wallet clears its credentials.
document.addEventListener('click',async e=>{
 if(e.target.id!=='walletOut'||!account.pending)return
 e.preventDefault();e.stopImmediatePropagation()
 const button=e.target;button.disabled=true
 try{
  await account.sync()
  if(account.pending){
   if(account.conflict){document.querySelector('#walletDialog')?.close();return}
   if(!confirm('아직 서버에 저장되지 않았습니다. 이 기기에 기록을 남기고 로그아웃할까요?'))return
  }
  button.disabled=false
  button.onclick()
 }finally{button.disabled=false}
},true)
// Screen.init renders once and again whenever fullscreen or orientation changes.
Screen.init(render)
account.start()

if(typeof window!=="undefined") window.deskVolume=()=>Number(data.sound);
