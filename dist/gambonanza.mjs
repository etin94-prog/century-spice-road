import {connectGame} from './gambonanza-save.mjs'
import * as R from './gambonanza-engine.mjs'
import {names,movesText,gambits,tiles,bosses,levels,strains,rarityNames} from './gambonanza-data.mjs'
import {unlocks,available,count} from './gambonanza-progress.mjs'
import {figurine,relic,tokenArt,wallpaper} from './gambonanza-art.mjs'
import {perform,score} from './gambonanza-performance.mjs'
import {signatures} from './gambonanza-signatures.mjs'
import {replay,spinReels,reveal,enter,purchaseOrigin,toLocal,localRect} from './gambonanza-fx.mjs'

const root=document.querySelector('#game'),dialog=document.querySelector('dialog'),notice=document.querySelector('output')

document.body.style.setProperty('--motif',wallpaper())
const account=connectGame(updateSave)
const data={run:null,unlocked:0,best:0,clears:0,seen:[],progress:{counts:{},open:[]},sound:true,danger:false}
try{Object.assign(data,R.migrate(structuredClone(account.data||{})))}
catch(error){
 // A damaged run must not lock the player out: keep records and unlocks, drop only the run.
 console.warn('Gambonanza save could not be read; the current run was set aside.',error)
 const kept=structuredClone(account.data||{})
 try{Object.assign(data,R.migrate({...kept,run:null}))}catch{Object.assign(data,{best:+kept.best||0,clears:+kept.clears||0,unlocked:+kept.unlocked||0})}
 data.run=null
}
let enhanced=false
let g=data.run,home=true,selected=null,level=data.unlocked,info='',audio,timer
let idleTimer,idleTurn
const btn=(action,label,cls='',disabled=false,title='')=>'<button data-act="'+action+'" class="'+cls+'" '+(disabled?'disabled ':'')+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+label+'</button>'
const pic=(t,enemy=false)=>figurine({t,s:enemy?-1:1})
const amount=n=>'<b class="money">$'+n+'</b>'
const back='<a class="button" href="index.html#roguelike">‹ 카드 로그라이크</a>'
// Screen modes. Fullscreen uses the browser API where it exists (not on iPhone).
// Landscape mode locks the orientation in fullscreen when the browser allows it;
// otherwise, on a phone held upright, the CSS turns the whole frame (html.turned).
const fullscreenOn=()=>document.fullscreenElement||document.webkitFullscreenElement
const canFullscreen=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
const upright=matchMedia('(orientation: portrait)')
const screenIcons={
 full:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 7.5v-5h5M12.5 2.5h5v5M17.5 12.5v5h-5M7.5 17.5h-5v-5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
 exit:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 2.5v5h-5M17.5 7.5h-5v-5M12.5 17.5v-5h5M2.5 12.5h5v5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
 turn:'<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="6" width="16" height="9" rx="1.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 3.2a6 6 0 0 1 8 0M14 1.4v2.2h-2.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
}
function screenButtons(){
 const full=fullscreenOn()
 return '<span class="screens">'+(canFullscreen?btn('fullscreen',full?screenIcons.exit:screenIcons.full,'screenButton',false,full?'전체화면 끝내기':'전체화면'):'')+
  btn('landscape',screenIcons.turn,'screenButton screenTurn'+(data.landscape?' active':''),false,data.landscape?'가로 모드 끄기':'가로 모드')+'</span>'
}
function applyScreen(){
 const turned=!!data.landscape&&upright.matches
 if(turned===document.documentElement.classList.contains('turned'))return
 document.documentElement.classList.toggle('turned',turned)
 // The tip was placed for the previous frame.
 const tip=document.querySelector('.itemTip');if(tip)tip.hidden=true
}
async function lockOrientation(){
 if(!fullscreenOn())return
 try{if(data.landscape)await screen.orientation.lock('landscape');else screen.orientation.unlock()}catch{}
}
async function toggleFullscreen(){
 try{
  if(fullscreenOn())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else{const el=document.documentElement;await (el.requestFullscreen||el.webkitRequestFullscreen).call(el,{navigationUI:'hide'});await lockOrientation()}
 }catch{}
}
function paintScreenButtons(){
 for(const el of document.querySelectorAll('.screens'))el.outerHTML=screenButtons()
}
upright.addEventListener('change',applyScreen)
for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,paintScreenButtons)
const close=()=>btn('close','닫기')
const title=s=>'<h2>'+s+'</h2>'
const tokenNames={slot:'체스 슬롯',pin:'타일 파친코',capsule:'갬빗 캡슐'}
const phaseNames={setup:'기물 배치',battle:'나의 턴',shop:'상점',reward:'대국 승리',clear:'런 클리어',lost:'런 종료',wheel:'시작 기물'}
const tag=s=>'<small>'+s+'</small>'
const rank=()=>R.stage(g)+' – '+((g.game-1)%5+1)
const current=()=>g.units.find(p=>p.id===selected)
const concealed=p=>g.phase==='setup'&&R.boss(g)===(p.enemy?'blind':'shuffle')
function toast(s){notice.textContent=s;clearTimeout(timer);timer=setTimeout(()=>notice.textContent='',2400)}
function audioContext(){
 if(!data.sound||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 return audio
}
function sound(freq=390){
 if(!audioContext())return
 const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
 const low=freq<300,duration=low ? .1 : freq>500 ? .21 : .12
 osc.type=low?'triangle':'square'
 osc.frequency.setValueAtTime(freq,now)
 osc.frequency.exponentialRampToValueAtTime(low?freq*.32:freq>500?freq*1.5:freq*.94,now+duration*.62)
 gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(low ? .22 : .038,now+.005)
 gain.gain.exponentialRampToValueAtTime(.001,now+duration)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(now+duration+.01)
}
function save(){
 data.run=g
 if(g&&!g.enhanced){
  if(g.tutorial&&g.won)data.learned=true
  const newly=g.progress.open.filter(id=>!data.progress.open.includes(id))
  data.progress=structuredClone(g.progress)
  if(newly.length)toast('갬빗 해금 · '+newly.map(id=>gambits[id].name).join(', '))
  data.seen=[...new Set([...data.seen,...g.seen])]
  data.best=Math.max(data.best,g.won)
  if(g.phase==='clear'&&!g.recorded){
   data.medals??={}
   for(const id of g.medalCards||g.cards)data.medals[id]=Math.max(data.medals[id]??-1,g.level)
   g.recorded=true;data.clears++;data.unlocked=Math.max(data.unlocked,Math.min(5,g.level+1))
  }
 }
 account.save(data)
}
function updateSave(){
 for(const el of document.querySelectorAll('.saveStatus'))el.textContent=account.status
 if(account.conflict){
  const label=v=>v.data.run?.won||0
  modal(title('이어갈 기록 선택')+'<p>다른 기기에서도 진행했습니다. 선택하지 않은 기록은 백업에 보관됩니다.</p>'+btn('local','이 기기 · '+label(account.conflict.local)+'승')+btn('remote','서버 · '+label(account.conflict.remote)+'승'))
 }else if(account.status.includes('실패'))toast(account.status)
}
function modal(html){
 audition?.abort()
 delete dialog.dataset.machine
 dialog.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const found={},visits={}
function discover(id){
 visits[id]=(visits[id]||0)+1
 if(Math.random()<visits[id]/6)found[id]=true
}
function secretButton(id,show){
 return show&&data.learned&&!g?.enhanced&&!available(data.progress,id)?btn('secret:'+id,'?','active',false,'숨겨진 갬빗'):''
}
function unlockSecret(id){
 if(g?.enhanced||(!data.learned&&id!=='lavender')||available(data.progress,id))return
 const target=g||{progress:data.progress}
 count(target,unlocks[id][0]);save();dialog.close();render()
 toast('갬빗 해금 · '+gambits[id].name)
}
function bossBook(id){
 if(id)discover('druid')
 const [name,desc]=bosses[id||'mask']
 modal(title('보스 도감')+Object.entries(bosses).map(([k,[n]])=>btn('bossPage:'+k,n,k===id?'active':'')).join('')+
  title(name)+secretButton('druid',found.druid)+'<p>'+desc+'</p>'+btn('book','갬빗 도감')+close())
}
root.addEventListener('pointerdown',e=>{
 const pawn=e.target.closest('.pawnSecret')
 if(!pawn||!data.learned)return
 pawn.setPointerCapture(e.pointerId)
 let hold
 pawn.onpointermove=ev=>{
  const from=toLocal(e.clientX,e.clientY),to=toLocal(ev.clientX,ev.clientY),dx=to.x-from.x,dy=to.y-from.y
  pawn.style.transform='translate('+dx+'px,'+dy+'px)'
  if(Math.hypot(dx,dy)>22)hold??=setTimeout(()=>unlockSecret('idol'),2200)
  else{clearTimeout(hold);hold=null}
 }
 pawn.onlostpointercapture=()=>{clearTimeout(hold);pawn.style.transform='';pawn.onpointermove=null}
})
function homeScreen(){
 return '<div class="top">'+back+'<div>'+screenButtons()+btn('guide','게임 방법')+'</div></div>'+
 '<section class="marquee"><h1 aria-label="Gambonanza">'+[...'GAMBONANZA'].map((c,i)=>'<span style="--tilt:'+((i-4.5)*2.5)+'deg;--size:'+(1+Math.abs(i-4.5)*.075)+'">'+c+'</span>').join('')+'</h1>'+
 btn('pawn',pic('P',true),'pawnSecret',false,'폰')+
 '<div class="playMenu">'+(g?btn('resume','이어하기 '+tag(rank()+' · '+phaseNames[g.phase]),'primary wide'):'')+
 btn('new',g?'새 런 시작':'플레이!',g?'wide':'wide play')+btn('tutorial','첫 대국 배우기','wide')+'</div></section>'+
 '<nav class="footMenu">'+btn('settings','설정')+btn('book','갬빗 도감')+btn('bossBook','보스')+btn('credits','제작 정보')+'</nav>'+
 '<footer><span>최고 <b>'+data.best+'승</b></span><span>클리어 <b>'+data.clears+'회</b></span><span>갬빗 <b>'+data.seen.length+'/200</b></span></footer><small class="saveStatus">'+account.status+'</small>'
}
function setupMenu(){
 modal(title('난이도 선택')+'<div class="choices">'+levels.map((n,i)=>btn('level:'+i,n+(i>data.unlocked?' · 잠김':''),i===level?'active':'',i>data.unlocked)).join('')+'</div>'+
 strains.slice(0,level+1).map(s=>'<p>'+s+'</p>').join('')+btn('enhanced',enhanced?'강화 AI 켜짐':'일반 AI · 강화 모드로 변경',enhanced?'active':'')+'<p>'+(enhanced?'교환과 붕괴를 더 신중하게 계산합니다. 붕괴가 늦고 엘리트가 없습니다. 기록, 도감과 난이도 해금은 진행되지 않습니다.':'클리어하면 다음 난이도가 열립니다.')+'</p>'+btn('begin','기물 추첨으로','primary')+close())
}
function begin(tutorial){
 if(g&&!['lost','clear'].includes(g.phase)&&!confirm('진행 중인 런을 새 런으로 교체할까요?'))return
 g=R.newRun(tutorial?0:level,Date.now(),tutorial,data.progress,enhanced);home=false;selected=null;info='';dialog.close()
}
function guide(){
 modal(title('첫 대국 안내')+'<rogue-lesson data-game="gambonanza"></rogue-lesson><ol><li>아래 두 줄에 흰 기물을 놓습니다. 기물과 목적지를 차례로 누르세요. 배치 중에는 서로 자리를 바꾸거나 예비로 돌릴 수 있습니다.</li><li>전투에서는 이동, 예비 투입, 대기 중 하나를 고릅니다. 검은 기물을 모두 잡으면 승리합니다. 적을 누르면 이동 범위가 보입니다.</li><li>잡힌 기물은 편성에서 사라집니다. 예비가 있으면 다시 투입하세요. 기본 대기는 세 번입니다.</li><li>일반 AI는 다섯 턴, 강화 AI는 열 턴 동안 포획이 없으면 붕괴가 시작됩니다. 포획이 계속돼도 판의 전체 칸 수 × 2턴이 지나면 붕괴합니다. 빗금 칸은 다음 턴 뒤 사라집니다. 교착이 세 번이면 런이 끝납니다.</li><li>정산 후 기물, 갬빗, 토큰을 삽니다. 매 다섯 번째 대국은 보스전입니다. 폰부터 퀸은 25승, 킹은 30승이 목표입니다.</li><li>상품을 고정하면 다음 상점에도 남습니다. 새로 뽑기는 기물과 갬빗만 바꾸며 같은 상점에서 쓸 때마다 $2씩 비싸집니다.</li><li>포획 하나당 $1, 남은 황금 기물마다 $2를 받습니다. 이자는 폰에서 $5당, 그 외에는 $15당 $1이며 최대 $5입니다.</li></ol>'+
 Object.entries(movesText).map(([t,s])=>'<p class="line">'+pic(t)+'<b>'+names[t]+'</b> '+s+'</p>').join('')+tileGuide()+close())
}
function tileGuide(){return title('특수 칸')+'<p>이동해서 들어갈 때 발동합니다. 인접은 상하좌우입니다.</p>'+Object.entries(tiles).map(([k,[n,s,d]])=>'<p><b class="mark '+k+'">'+s+' '+n+'</b> '+d+'</p>').join('')}
function detailText(id){
 if(!g||!R.has(g,id))return ''
 const values={copycat:names[g.copyType],genes:names[g.genesType],egg:rarityNames[R.eggRarity(g)],hour:(g.hourTurns||0)+'/5',afk:g.skipped+'/3',barter:(g.barterLeft??5)+'/5',pot:(g.bishopKills?.length||0)+'/2',exchange:g.sold%3+'/3',sacrifice:(g.losses||0)%3+'/3'}
 return values[id]?' · '+values[id]:''
}
function cardText(id,detail=false){
 const c=gambits[id]
 return '<span class="gem '+c.rarity+'">'+relic(id)+'</span><span><b>'+c.name+'</b>'+tag(rarityNames[c.rarity]+(g?.level>=4&&R.has(g,id)?' · '+(5-g.age[id])+'판':''))+(detail?'<span class="desc">'+c.desc+detailText(id)+'</span>':'')+'</span>'
}
function unlockText(id){
 if(available(data.progress,id))return data.seen.includes(id)?'발견':'사용 가능'
 const [event,goal,description]=unlocks[id]
 const counters=event.startsWith('game')?g?.gameCounts:event.startsWith('run')?g?.runCounts:data.progress.counts
 return '잠김 · '+description+' '+(counters?.[event]||0)+'/'+goal
}
let audition
dialog.addEventListener('close',()=>{if(!dialog.open)audition?.abort()})
function showEntry(id){
 const stage=dialog.querySelector('.audition'),detail=dialog.querySelector('.entryDetail')
 dialog.querySelector('.listen.chosen')?.classList.remove('chosen')
 if(!id){
  stage.querySelector('.sample').replaceChildren()
  stage.querySelector('strong').textContent='검색 결과 없음'
  stage.querySelector('small').textContent='다른 검색어를 입력하세요.'
  detail.replaceChildren()
  return
 }
 const c=gambits[id],p=signatures[id]
 dialog.querySelector('[data-act="listen:'+id+'"]').classList.add('chosen')
 stage.querySelector('strong').textContent=c.name
 stage.querySelector('small').textContent='접근 '+p.travel+' ms · 발동 '+p.hold+' ms'
 stage.querySelector('.sample').innerHTML=relic(id)
 detail.innerHTML='<b>'+c.name+'</b> · '+rarityNames[c.rarity]+' · $'+c.cost+'<br>'+c.desc+detailText(id)+tag(c.en+' · '+unlockText(id)+(data.medals?.[id]!=null?' · '+levels[data.medals[id]]+' 클리어':''))
}
function listen(id){
 const stage=dialog.querySelector('.audition')
 if(!stage||!signatures[id])return
 audition?.abort();audition=new AbortController()
 showEntry(id)
 const strip=stage.querySelector('.demo')
 const to={x:strip.clientWidth*.72,y:strip.clientHeight/2,size:Math.min(49,strip.clientWidth*.41)}
 perform(strip,{...to,x:strip.clientWidth*.2},to,id,{audio:audioContext(),signal:audition.signal,quietMotion:reduced()})
}
function pageBook(delta=0){
 audition?.abort()
 const catalog=dialog.querySelector('.catalog')
 const query=dialog.querySelector('input').value.trim().toLowerCase()
 const matches=Object.keys(gambits).filter(id=>{
  const c=gambits[id]
  return [c.name,c.en,c.desc,rarityNames[c.rarity]].join(' ').toLowerCase().includes(query)
 })
 const pages=Math.max(1,Math.ceil(matches.length/10))
 const page=Math.max(0,Math.min(pages-1,delta?(+catalog.dataset.page||0)+delta:0))
 catalog.dataset.page=page
 const visible=matches.slice(page*10,page*10+10)
 for(const item of catalog.children)item.hidden=!visible.includes(item.dataset.id)
 dialog.querySelector('.pageCount').textContent=(page+1)+' / '+pages
 dialog.querySelector('[data-act="pageBook:-1"]').disabled=page===0
 dialog.querySelector('[data-act="pageBook:1"]').disabled=page===pages-1
 showEntry(visible[0])
}
function book(){
 modal(title('갬빗 도감 · '+data.seen.length+'/200')+'<input type="search" placeholder="이름, 효과, 등급 검색" aria-label="도감 검색">'+
 '<div class="catalog">'+Object.entries(gambits).map(([id,c])=>'<article data-id="'+id+'">'+btn('listen:'+id,relic(id)+'<span>'+c.name+'</span>','listen',false,c.name+' 발동 재생')+'</article>').join('')+'</div>'+
 '<div class="bookPages">'+btn('pageBook:-1','◀','',false,'이전 갬빗')+'<b class="pageCount"></b>'+btn('pageBook:1','▶','',false,'다음 갬빗')+'</div>'+
 '<div class="audition"><div class="demo"><span class="sample"></span><span class="landing"></span></div><div aria-live="polite"><strong></strong><small></small><small>아이콘을 눌러 발동 재생</small></div>'+btn('sampleSound',data.sound?'소리 켬':'소리 끔')+'</div>'+
 '<div class="entryDetail"></div>'+btn('bossBook','보스 도감')+close())
 dialog.querySelector('input').oninput=()=>pageBook()
 pageBook()
}

function bossInfo(){
 const id=g.route[R.stage(g)-1],[name,desc]=bosses[id]
 const index=Object.keys(bosses).indexOf(id)
 const position=(index%4)*100/3+'% '+Math.floor(index/4)*100+'%'
 return '<div class="boss">'+(window.RogueStage?.portrait?.(index,g.crumbling||g.warning?.length,'portrait')||'<span class="portrait" style="background-position:'+position+'"></span>')+'<div><b>'+(R.boss(g)?'보스전':'다음 보스')+' · '+name+'</b> '+desc+(R.boss(g)==='mask'?' 현재 '+(R.maskBlack(g)?'검은':'흰')+' 칸.':'')+'</div></div>'
}
function runInfo(){
 modal(title('런 정보 · '+rank())+'<p>'+levels[g.level]+' 난이도 · '+g.won+'승 · 교착 '+g.draws+'/3</p>'+bossInfo()+
 '<p>출전 '+R.army(g).length+'/'+R.cap(g)+' · 예비 '+R.stock(g).length+'/'+R.reserveLimit(g)+' · 갬빗 '+g.cards.length+'/'+R.slots(g)+'</p>'+
 btn('settings','설정')+btn('danger',data.danger?'위협 표시 끄기':'위협 표시 켜기')+btn('sound',data.sound?'소리 켬':'소리 끔')+btn('guide','게임 방법')+btn('book','도감')+
 '<p class="saveStatus">'+account.status+'</p>'+(typeof Wallet!=='undefined'?btn('account','계정 관리'):'')+(account.backups||[]).map(x=>btn('restore:'+x.rev,'백업 복구 · '+(x.data.run?.won||0)+'승')).join('')+title('최근 기록')+g.log.map(s=>'<p>'+s+'</p>').join('')+btn('home','시작 화면')+close())
}
function flags(p){
 return [p.gold?'황금':'',p.phantom?'환영':'',p.elite?'엘리트':'',p.crumbler?'붕괴자':'',p.invoker?'소환':'',p.polymorph?'변신':'',p.freeze?'정지':'' ,p.protect?'보호 '+p.protect:'',p.bless?'축복 '+p.bless:'',p.trap?'속박 '+p.trap:'',p.promoted?'승급':''].filter(Boolean).join(' ')
}
function piece(p){
 if(concealed(p))return '<strong>?</strong>'+(p.enemy&&flags(p)?'<em>'+flags(p)+'</em>':'')
 return '<span class="piece '+(p.gold?'gilded ':'')+(p.phantom?'spectral ':'')+(p.enemy?'enemy':'')+'">'+pic(p.t,p.enemy)+'</span>'+(flags(p)?'<em>'+flags(p).split(' ')[0]+'</em>':'')
}
function reserve(){
 const list=R.stock(g)
 return '<aside class="reserve"><h3>예비 '+list.length+'/'+R.reserveLimit(g)+'</h3><div class="rack">'+list.map(p=>btn('unit:'+p.id,piece(p),'pocket '+(p.id===selected?'active':''),false,concealed(p)?'숨은 기물':names[p.t]+' '+flags(p))).join('')+
 '<span class="empty">·</span>'.repeat(Math.max(0,R.reserveLimit(g)-list.length))+'</div></aside>'
}
function cards(){
 return '<aside class="cards"><h3>갬빗 '+g.cards.length+'/'+R.slots(g)+'</h3><div class="rack">'+g.cards.map(id=>tip(btn('card:'+id,relic(id),'card '+gambits[id].rarity,false,gambits[id].name),gambits[id].name,gambits[id].desc+detailText(id),gambits[id].rarity)).join('')+
 '<span class="empty">·</span>'.repeat(Math.max(0,R.slots(g)-g.cards.length))+'<span class="empty sealed">잠김</span>'.repeat(5-R.slots(g))+'</div></aside>'
}
function board(){
 const p=current(),legal=p?.enemy?(concealed(p)?[]:R.moves(g,p)):R.targets(g,p)
 const danger=data.danger&&g.phase==='battle'?R.enemies(g).flatMap(q=>R.moves(g,q)):[]
 let cells=''
 for(let i=0;i<5*g.w;i++){
  const q=R.at(g,i),t=g.tiles[i],hole=g.holes.includes(i),warn=g.warning.includes(i)
  const visible=!!q,coord=R.coord(g,i)
  const label=[coord,visible?(concealed(q)?(q.enemy?'숨은 적 '+flags(q):'숨은 아군'):(q.enemy?'적 ':'아군 ')+names[q.t]+' '+flags(q)):'빈칸',t?tiles[t][0]:'',warn?'붕괴 예정':''].join(' ')
  const cls=['cell',q?.elite?'elite':'',q?.freeze?'frozen':'',t?'special '+t+'Square':'',R.black(g,i)?'dark':'pale',hole?'hole':'',warn?'warning':'',legal.includes(i)?(p?.enemy?'threat':visible?'take':'legal'):'',danger.includes(i)?'risk':'',q&&q.id===selected?'selected':'',g.last.includes(i)?'last':'',(g.phase==='setup'||g.phase==='shop'&&!g.pending)&&i<3*g.w?'outside':''].join(' ')
  const mark=t?'<span class="tile '+t+(g.spent.includes(i)?' spent':'')+'">'+tiles[t][1]+'</span>':''
  cells+=btn('cell:'+i,mark+(visible?piece(q):'')+(warn?'<strong class="alert">!</strong>':'')+'<small>'+coord+'</small>',cls,hole,label)
 }
 return '<div class="board" data-zone="'+Math.min(5,Math.ceil(g.game/5))+'" style="--w:'+g.w+'">'+cells+'</div>'
}
function traitHelp(p){
 return (p.elite?' 다른 적을 모두 없앤 뒤 잡을 수 있습니다.':'')+
  (p.crumbler?' 다른 적을 잡을 때마다 한 칸이 즉시 무너집니다.':'')+
  (p.invoker?' 대기하면 같은 적이 하나 더 생깁니다.':'')+
  (p.polymorph?' 예비를 투입하면 퀸으로 변합니다.':'')+
  (p.freeze?' 세 번 대기하기 전까지 잡을 수 없습니다.':'')
}
function hint(){
 const p=current()
 if(p&&!p.enemy&&p.pos===null&&g.phase==='battle'){
  const landing=R.targets(g,p),safe=landing.filter(i=>!g.warning.includes(i))
  return names[p.t]+' 투입 · '+(landing.length?'붕괴 예고 없는 칸 '+safe.length+'개 / 가능 '+landing.length+'개 · ! 칸은 붕괴 예정':'투입 불가 · 보스 제한, 정원과 빈칸을 확인하세요.')
 }
 if(p&&!concealed(p))return (g.phase==='battle'&&g.warning.includes(p.pos)?'붕괴 예정 칸 · ':'')+names[p.t]+' · '+flags(p)+' '+movesText[p.t]+traitHelp(p)+(p.pos!==null&&g.tiles[p.pos]?' '+tiles[g.tiles[p.pos]][0]+' 칸':'')
 if(info)return info
 if(g.tutorial&&g.phase==='shop'&&g.game===2&&!g.traded)return '천둥 갬빗을 구매해 보세요. 다음 대국에서 폰으로 잡으면 한 번 더 움직일 수 있습니다.'
 if(g.phase==='shop'&&!g.tutorial){
  const missing=R.cap(g)-R.own(g).length,free=R.slots(g)-g.cards.length
  if(missing>0)return '출전 한도까지 '+missing+'개 부족 · 예비 포함. '+(g.grave.length?'부활과 새 기물 가격을 비교하세요.':'기물부터 보충해 보세요.')
  if(free>0&&missing===0)return '출전 인원 충족 · 예비 1기를 두면 잡혀도 바로 투입할 수 있습니다. 갬빗 '+free+'칸 남음.'
  if(free>0)return '출전 인원과 예비 충족 · 갬빗 '+free+'칸 남음. '+(!g.cards.length?'첫 갬빗으로 기물 효과를 늘려 보세요.':'이제 기물보다 갬빗을 비교하세요.')
 }
 if(g.phase==='shop')return '기물이나 갬빗을 선택하면 판매할 수 있습니다.'
 if(g.phase==='setup'&&g.log.slice(0,2).some(s=>s.startsWith('교착')))return g.log.find(s=>s.startsWith('교착'))
 if(g.phase==='setup')return '흰 기물을 선택해 아래 두 줄에 배치하세요. 준비되면 대국을 시작하세요.'
 if(g.tutorial&&g.game===1&&g.turn===1&&R.at(g,12)?.t==='P'&&R.at(g,6)?.enemy)return 'c3의 폰으로 왼쪽 대각선 b4의 적을 잡으세요. 끝 줄에 도착하면 승급할 수 있습니다.'
 if(g.tutorial&&g.game===1&&g.turn===0)return '가운데 흰 폰을 누르고 표시된 앞 칸으로 이동하세요. 폰은 앞 대각선으로 잡습니다.'
 if(g.phase==='battle'&&g.warning.length){
  const risk=R.army(g).filter(u=>g.warning.includes(u.pos))
  return '! 다음 붕괴 '+g.warning.map(i=>R.coord(g,i)).join(', ')+' · '+(risk.length?'아군 '+risk.map(u=>R.coord(g,u.pos)).join(', ')+' 이동 권장':'현재 아군 없음')
 }
 return g.log.slice(0,2).join('  /  ')
}
function controls(){
 const p=current()
 if(g.phase==='shop'&&g.pending?.kind==='tile')return '<p>'+tiles[g.pending.t][0]+' 칸을 놓을 위치를 선택하세요. '+g.pending.left+'개 남음</p>'+btn('token:pass','배치 포기')
 let actions=''
 if(g.phase==='setup')actions=btn('start','대국 시작','primary',!R.army(g).length||R.army(g).length>R.cap(g))+(p&&!p.enemy&&p.pos!==null?btn('store','예비로 이동'):'')
 if(g.phase==='battle')actions=btn('wait','대기 '+(R.has(g,'coconut')?'∞':g.waits)+(R.waitCost(g)?' · $1':''),'',!R.canWait(g))
 if(p&&!p.enemy&&(g.phase!=='battle'||p.pos===null))actions+=btn('sellUnit:'+p.id,concealed(p)?'판매 $?':'판매 $'+R.sellPrice(g,p),'',R.own(g).length===1)
 const learning=g.tutorial&&g.game<=2
 const guide=learning?'<span class="tutor" aria-hidden="true">'+pic('P')+'</span>':''
 return '<div class="controls">'+guide+'<p aria-live="polite">'+hint()+'</p><div>'+actions+btn('info','런 정보')+'</div></div>'
}

function tip(html,name,desc,rarity=''){
 return '<div class="tipTarget" data-tone="'+rarity+'" data-heading="'+name+'" data-detail="'+desc+'">'+html+'</div>'
}
function offer(o,i){
 const cost=R.price(g,o.cost),pieceFull=R.stock(g).length>=R.reserveLimit(g),cardFull=g.cards.length>=R.slots(g)
 if(o.sold)return '<div class="listing sold" aria-label="판매 완료"></div>'
 let icon,name,desc,blocked,tone=''
 if(o.kind==='piece'){
  const n='PNBRQK'.indexOf(o.t)
  icon=n>=0&&window.RogueStage?.stamp?.(10+n,'',38)||pic(o.t);name=names[o.t];desc=movesText[o.t];blocked=pieceFull
 }else if(o.kind==='card'){
  const c=gambits[o.id]
  const n=['bug','squirrel','spy','lemon'].indexOf(o.id)
  icon=n>=0&&window.RogueStage?.stamp?.(16+n,'',38)||relic(o.id);name=c.name;desc=rarityNames[c.rarity]+' · '+c.desc;tone=c.rarity;blocked=cardFull||R.has(g,o.id)
 }else{
  icon=tokenArt(o.kind,o.tier);name=tokenNames[o.kind]+(o.kind==='capsule'?'':' '+['','Ⅰ','Ⅱ','Ⅲ'][o.tier])
  desc={slot:'무작위 기물 '+o.tier+'개 중 하나를 선택합니다.',capsule:'같은 등급의 갬빗 중 하나를 선택합니다.',pin:(o.tier+1)+'개 출구 중 한 곳에 구슬을 떨어뜨려 특수 칸을 놓습니다.'}[o.kind]
  blocked=o.kind==='slot'&&pieceFull||o.kind==='capsule'&&cardFull
 }
 if(blocked)desc+=' · 빈 공간이 필요합니다.'
 else if(g.cash<cost)desc+=' · 소지금이 부족합니다.'
 if(!blocked&&g.cash>=cost){
  const left=g.cash-cost,interest=n=>Math.min(5,Math.floor(n/(g.level?15:5)))
  desc+=' · 구매 후 $'+left+' · 잔액 기준 이자 $'+interest(g.cash)+' → $'+interest(left)
  if(o.kind==='piece'||o.kind==='slot')desc+=' · 구매 후 예비 여유 '+(R.reserveLimit(g)-R.stock(g).length-1)+'칸'
 }
 // E4: once the lineup is full and one piece already waits in reserve, more pieces only sit on the bench.
 const surplus=(o.kind==='piece'||o.kind==='slot')&&!blocked&&!g.tutorial&&R.own(g).length>=R.cap(g)+1&&g.cards.length<R.slots(g)
 if(surplus)desc+=' · 출전 '+R.cap(g)+'기와 예비 '+(R.own(g).length-R.cap(g))+'기가 이미 있습니다. 갬빗 빈칸 '+(R.slots(g)-g.cards.length)+'개'
 const item=btn('buy:'+i,icon+'<span class="itemName">'+name+'</span>'+amount(cost),'offer '+o.kind+'Offer '+tone+(surplus?' spare':''),false,name+' $'+cost+' 구매').replace('<button ','<button aria-disabled="'+(blocked||g.cash<cost)+'" ')
 return '<div class="listing '+(o.locked?'held':'')+'">'+tip(item,name,desc,tone)+btn('lock:'+i,o.locked?'◆':'＋','pinLock',false,name+(o.locked?' 고정 해제':' 다음 상점까지 고정'))+'</div>'
}
function shopPanel(){
 const cost=R.upgradeCost(g),row=machines=>g.offers.map((o,i)=>!!o.tier===machines?offer(o,i):'').join('')
 return '<section class="market"><div class="shop">'+title('상점')+
 '<div class="goods mainGoods">'+secretButton('mask',g.secretMask)+btn('reroll','새로 뽑기'+amount(R.rerollCost(g)),'refresh',g.cash<R.rerollCost(g))+row(false)+'</div>'+
 '<div class="goods machines">'+row(true)+'</div>'+
 '<div class="expansion"><div>보드 위 최대 기물 수<strong>'+R.army(g).length+'/'+R.cap(g)+'</strong></div>'+btn('upgrade',g.limit>=9?'확장 완료':'업그레이드 '+amount(cost),'',g.limit>=9||g.cash<cost)+'</div></div>'+
 '<div class="marketFoot">'+(g.level<2?btn('grave','묘지 '+g.grave.length):'')+btn('leave','다음!','primary')+'</div></section>'
}
function pending(){
 const a=g.pending
 if(!a||a.kind==='tile')return
 let html=''
 if(a.kind==='promote')html=title('폰 승급')+a.choices.map(t=>btn('promote:'+t,pic(t)+names[t]+(g.level===5?amount(R.promotionCost(g,t)):''),'choice',g.cash<R.promotionCost(g,t))).join('')
 if(a.kind==='choose')html=title((rarityNames[a.rarity]||'')+' 갬빗 하나 선택')+(a.choices.map(id=>btn('token:'+id,cardText(id,true),'card')).join('')||'<p>남은 후보가 없습니다.</p>')
 if(a.kind==='slot')html=title('체스 휠')+'<div class="reels">'+a.reels.map(rolling).join('')+'</div>'+btn('token:spin','정지','primary')
 if(a.kind==='pieceChoice')html=title('기물 하나 선택')+'<div class="reels">'+a.reels.map(t=>btn('token:'+t,pic(t)+tag(names[t]),'',R.stock(g).length>=R.reserveLimit(g))).join('')+'</div>'
 if(a.kind==='pin'||a.kind==='pinResult'){
  const result=a.kind==='pinResult'
  html=title(result?tiles[a.t][0]+' 칸 × '+a.left:'타일 파친코')+
   '<div class="pegboard"><i></i></div><div class="exits">'+a.exits.map(t=>'<b class="mark '+t+'">'+tiles[t][1]+' '+tiles[t][0]+'</b>').join('')+'</div>'+
   (result?'<p>'+tiles[a.t][2]+'</p>'+btn('token:place','보드에 배치','primary'):
    (reduced()?'<input aria-label="구슬 위치" type="range" min="0" max="100" value="50">':'<p>원하는 위치에서 구슬을 떨어뜨리세요.</p>')+btn('drop','구슬 놓기','primary'))
 }
 if(a.kind==='result')html=title(a.text)+'<div class="reels reveal">'+a.reels.map(t=>'<span class="'+(t===a.winner?'winner':'')+'">'+pic(t)+'</span>').join('')+'</div>'+btn('token:ok','확인','primary')
 modal(html+(a.kind==='promote'||a.kind==='result'?'':btn('token:pass','받지 않기')))
 dialog.dataset.machine=a.kind
 if(!reduced())reveal(dialog,a,sound)
 const ball=dialog.querySelector('.pegboard i')
 if(a.kind==='pin'){
  const range=dialog.querySelector('input')
  if(range)range.oninput=()=>ball.style.left=range.value+'%'
  else ball.animate([{left:'2%'},{left:'98%'}],{duration:1450,direction:'alternate',iterations:Infinity})
 }
 if(a.kind==='pinResult'){
  const landing=dialog.querySelector('[data-act="token:place"]')
  const exit=dialog.querySelectorAll('.exits b')[a.exits.indexOf(a.t)]
  if(!reduced()){
   dialog.querySelector('h2').textContent='타일 파친코'
   landing.disabled=true
   dialog.querySelector('p').textContent='구슬이 내려오는 중…'
  }
  const path=a.path.map((x,y)=>({left:(2+x*96)+'%',top:(6+88*y/Math.max(1,a.path.length-1))+'%',easing:'ease-in'}))
  const bounce=ball.animate(path,{duration:reduced()?0:slow(1050),fill:'forwards'})
  bounce.finished.then(()=>{
   if(!ball.isConnected||g.pending!==a)return
   landing.disabled=false;exit?.classList.add('winner')
   dialog.querySelector('h2').textContent=tiles[a.t][0]+' 칸 × '+a.left
   dialog.querySelector('p').textContent=tiles[a.t][2]
   sound(720)
  },()=>{})
 }
}
const slow=ms=>globalThis.GameSpeed?GameSpeed.ms(ms):ms
const reduced=()=>data.quietMotion||matchMedia('(prefers-reduced-motion: reduce)').matches
function summary(){
 if(g.phase==='lost')return (window.RogueStage?.art(false)||'')+title('런 종료')+'<p>'+g.reason+'</p><p>'+g.won+'승 · '+rank()+'</p>'+btn('new','새 런','primary')+btn('home','시작 화면')
 const r=g.reward,clear=g.phase==='clear'
 return (clear?window.RogueStage?.art(true)||'':'')+title(clear?'런 클리어 · '+g.won+'승':'결과')+
 '<dl>'+[['승리 수당',r.prize],['포획',r.captures],['이자',r.interest],['황금 기물',r.golden],['갬빗',r.extra],['합계',r.prize+r.captures+r.interest+r.golden+r.extra]].map(([s,n])=>'<dt>'+s+'</dt><dd>+$'+n+'</dd>').join('')+'</dl>'+
 '<p>'+(window.rogueReview?.('gambonanza',r)||'')+'</p>'+
 (clear?'<p>'+levels[g.level]+' 난이도를 완료했습니다.</p>'+btn('home','시작 화면'):'')+
 (clear?'':btn('shop','$'+(r.prize+r.captures+r.interest+r.golden+r.extra)+' 획득!','primary'))
}
function trackIdle(){
 const turn=home||g?.phase!=='battle'||g.pending?null:g.game+'-'+g.turn
 if(turn===idleTurn)return
 idleTurn=turn
 clearTimeout(idleTimer)
 if(turn&&!available(g.progress,'afk'))idleTimer=setTimeout(()=>{count(g,'idle');save()},40000)
}
function render(){
 trackIdle()
 applyScreen()
 document.body.classList.toggle('quietMotion',!!data.quietMotion)
 document.body.dataset.scene=home||!g?'home':g.phase
 document.body.dataset.stage=home||!g?'':R.stage(g)
 document.body.classList.toggle('bossFight',!!(!home&&g&&R.boss(g)&&['setup','battle'].includes(g.phase)))
 if(home||!g){window.RogueStage?.scene?.();root.innerHTML=homeScreen();return}
 const rival=Object.keys(bosses).indexOf(g.route[R.stage(g)-1])
 window.RogueStage?.scene?.(R.stage(g)-1,!!g.crumbling||!!g.warning?.length,!!R.boss(g)&&g.phase==='battle',g.phase==='clear'?1:g.phase==='lost'?-1:0,rival)
 const top='<header class="top">'+btn('home','‹ 감보난자')+'<div class="round">'+tag(levels[g.level]+(g.enhanced?' · 강화 AI':'')+' · 스테이지')+'<b>'+rank()+'</b></div><div>'+screenButtons()+amount(g.cash)+btn('info','런 정보')+'</div></header>'
 if(g.phase==='wheel'){
  root.innerHTML=top+'<section class="panel center">'+title('기물 휠')+'<div class="reels">'+[...Array(g.level>=2?2:3)].map((_,i)=>!i&&g.level?btn('cycle',pic(g.wheelPiece)+tag('눌러서 변경')):rolling()).join('')+'</div><p>첫 진형에 사용할 기물을 뽑으세요.</p>'+btn('spin','정지','primary')+'</section>';return
 }
 if(['reward','lost','clear'].includes(g.phase)){root.innerHTML=top+'<section class="table results">'+reserve()+'<section class="panel center receipt">'+summary()+'</section>'+cards()+'</section>';return}
 const shopping=g.phase==='shop',placing=g.pending?.kind==='tile'
 const meta=shopping?'다음 대국 준비':phaseNames[g.phase]+' · 아군 '+R.army(g).length+'/'+R.cap(g)+(R.boss(g)==='blind'&&g.phase==='setup'?'':' · 적 '+R.enemies(g).length)
 const clock=g.phase==='battle'?'<span>'+g.turn+'턴 · '+(g.crumbling?'붕괴 진행 중':(R.crumbleLimit(g)-g.turn<=R.crumbleAfter(g)?'강제 붕괴까지 '+Math.max(0,R.crumbleLimit(g)-g.turn):'무포획 '+(R.crumbleAfter(g)-g.quiet))+'턴')+(R.boss(g)==='freeze'?' · 해제 대기 '+Math.min(3,g.stasisWaits)+'/3':'')+'</span>':''
 root.innerHTML=top+'<section style="--files:'+g.w+'" class="table '+(shopping&&!placing?'shopping':'')+'">'+reserve()+
 '<div class="arena"><div class="meta"><b>'+meta+'</b>'+clock+'</div>'+board()+controls()+
 (shopping||R.boss(g)?bossInfo():'')+'</div>'+(shopping&&!placing?shopPanel():'')+cards()+'</section>'
 pending()
}
function cell(i){
 if(g.pending?.kind==='tile'){if(!g.tiles[i]||confirm('기존 특수 칸을 교체할까요?'))R.token(g,i);selected=null;return}
 const p=current(),q=R.at(g,i)
 if(p&&!p.enemy&&R.targets(g,p).includes(i)){
  if(g.phase==='setup')R.place(g,p,i)
  else R.act(g,p.id,i)
  selected=null;info='';return
 }
 selected=q&&(!q.enemy||!concealed(q))?q.id:null
 const tile=tiles[g.tiles[i]]
 info=tile?tile[0]+' · '+tile[2]:''
}
function grave(){
 modal(title('묘지')+'<p>최근 잃은 기물 다섯 개를 되살릴 수 있습니다. 부활할 때마다 비용이 오릅니다.</p>'+
 g.grave.map((t,i)=>btn('revive:'+i,pic(t)+names[t]+amount(R.reviveCost(g,t)),'choice',g.cash<R.reviveCost(g,t)||R.stock(g).length>=R.reserveLimit(g))).join('')+close())
}
dialog.addEventListener('cancel',e=>{if(playing||account.conflict||!home&&g?.pending&&g.pending.kind!=='tile')e.preventDefault()})
const tooltip=document.createElement('aside')
tooltip.className='itemTip';tooltip.hidden=true;tooltip.setAttribute('role','tooltip')
document.body.append(tooltip)
function showTip(target){
 const host=target.closest('.tipTarget')
 if(!host||root.inert){tooltip.hidden=true;return}
 tooltip.className='itemTip '+host.dataset.tone
 tooltip.replaceChildren()
 const heading=document.createElement('b');heading.textContent=host.dataset.heading
 const detail=document.createElement('span');detail.textContent=host.dataset.detail
 tooltip.append(heading,detail);tooltip.hidden=false
 const r=localRect(host),w=tooltip.offsetWidth,h=tooltip.offsetHeight,W=document.body.clientWidth,H=document.body.clientHeight
 tooltip.style.left=Math.max(8,Math.min(W-w-8,r.x+(r.width-w)/2))+'px'
 tooltip.style.top=(r.top>h+14?r.top-h-9:Math.min(H-h-8,r.bottom+8))+'px'
}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')showTip(e.target)})
document.addEventListener('focusin',e=>showTip(e.target))
document.addEventListener('pointerout',e=>{if(!e.relatedTarget||!e.relatedTarget.closest?.('.tipTarget'))tooltip.hidden=true})
window.addEventListener('scroll',()=>tooltip.hidden=true,true)
// A touch outside the previewed item closes its tip and cancels the pending purchase.
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest?.('.tipTarget')){tooltip.hidden=true;previewBuy=null}},true)
let previewBuy=null,drag=null,suppressClick=false,playing=null
root.addEventListener('pointerdown',e=>{
 if(e.button!==0||playing||home||g.pending)return
 const el=e.target.closest('[data-act^="cell:"],[data-act^="unit:"]')
 if(!el)return
 const [kind,id]=el.dataset.act.split(':'),p=kind==='unit'?g.units.find(p=>p.id===+id):R.at(g,+id)
 if(!p||p.enemy||!R.targets(g,p).length)return
 drag={x:e.clientX,y:e.clientY,el,id:p.id,pointer:e.pointerId}
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.pointer!==e.pointerId)return
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
  drag.el.setPointerCapture(e.pointerId)
  const ghost=document.createElement('div')
  ghost.className='flight dragged';ghost.innerHTML=drag.el.querySelector('.piece')?.innerHTML||'?'
  ghost.style.width=ghost.style.height=drag.el.offsetWidth+'px';document.body.append(ghost);drag.ghost=ghost
  drag.el.classList.add('dragOrigin')
  for(const i of R.targets(g,g.units.find(p=>p.id===drag.id)))root.querySelector('[data-act="cell:'+i+'"]')?.classList.add('dragTarget')
 }
 if(!drag.ghost)return
 const at=toLocal(e.clientX,e.clientY)
 drag.ghost.style.left=at.x+'px';drag.ghost.style.top=at.y+'px'
})
function endDrag(e){
 if(!drag||drag.pointer!==e.pointerId)return
 const d=drag;drag=null
 if(!d.ghost)return
 d.ghost.remove();d.el.classList.remove('dragOrigin')
 root.querySelectorAll('.dragTarget').forEach(el=>el.classList.remove('dragTarget'))
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-act^="cell:"]')
 if(e.type==='pointerup'&&target&&R.targets(g,g.units.find(p=>p.id===d.id)).includes(+target.dataset.act.split(':')[1])){
  selected=d.id;target.click()
 }
 suppressClick=true;setTimeout(()=>suppressClick=false,0)
}
document.addEventListener('pointerup',endDrag)
document.addEventListener('pointercancel',endDrag)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){tooltip.hidden=true;if(playing){e.preventDefault();playing.abort()}}})
// Background tabs throttle timers, so a replay would still be running on return.
// The result is already saved; finish it at once and drop any half-made drag.
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)return
 playing?.abort()
 if(drag?.ghost){drag.ghost.remove();drag.el.classList.remove('dragOrigin');root.querySelectorAll('.dragTarget').forEach(el=>el.classList.remove('dragTarget'))}
 drag=null
})
function rolling(){
 return '<strong class="rolling">'+[...'PNBRQK'].map(t=>pic(t)).join('')+'</strong>'
}
async function present(a,events,old,spin){
 const win=old.phase==='battle'&&['clear','reward'].includes(g.phase)
 const loss=old.phase==='battle'&&g.phase==='lost'
 const boardAction=(['battle','setup'].includes(old.phase)&&events.length)||events.some(e=>e.kind==='gambit')
 if(!reduced()&&(spin||boardAction||win||loss)){
  const controller=new AbortController(),signal=controller.signal
  playing=controller
  const skip=document.createElement('button')
  skip.className='skipMotion';skip.textContent='연출 건너뛰기'
  skip.onclick=()=>controller.abort()
  const host=dialog.open?dialog:root
  if(host===dialog)for(const el of dialog.children)el.inert=true
  root.inert=true
  ;(dialog.open?dialog:document.body).append(skip)
  try{
   if(spin){
    const ms=spinReels(host,spin,sound,signal)
    await new Promise(resolve=>{
     const timer=setTimeout(resolve,ms)
     signal.addEventListener('abort',()=>{clearTimeout(timer);resolve()},{once:true})
    })
   }else await replay(root,events,{signal,sound,audio:audioContext(),win,loss})
   if(signal.aborted)return
  }finally{
   skip.remove();root.inert=false;playing=null
   if(dialog.open&&!account.conflict)dialog.close()
   if(!account.conflict)render()
  }
 }else render()
 if(!reduced())enter(root,a,old.flight,sound)
 const stage=window.RogueStage
 stage?.theme(!!R.boss(g)&&g.phase==='battle')
 const captures=events.filter(e=>e.kind==='move'&&!e.enemy&&e.victim!=null).length
 if(win||loss)stage?.cue(win?'win':'loss',loss?'대국 종료':g.phase==='clear'?'25승 완주':'승리', '.receipt')
 else if(events.some(e=>e.kind==='promote'))stage?.cue('rare','승진','.board')
 else if(captures>=2)stage?.cue('combo','연속 포획 ×'+captures,'.board')
 else if(g.phase==='battle'&&g.warning.length&&R.army(g).some(p=>g.warning.includes(p.pos)))stage?.cue('danger','아군 위치 붕괴 예정','.cell.warning')
 else if(events.some(e=>e.kind==='fall'))stage?.cue('collapse','','.cell.hole')
 else if(old.phase==='setup'&&g.phase==='battle'&&R.boss(g))stage?.cue('boss','보스 대국','.board')
 else if(events.some(e=>e.kind==='place'))stage?.cue('place','','.cell.last')
 const acquired=events.filter(e=>e.kind==='card')
 if(reduced())for(const e of events.filter(e=>e.kind==='gambit').slice(0,1))score(audioContext(),e.id)
 // Continuous modifiers also have an acquisition cue, once the new rack exists.
 for(const e of acquired){
  const card=root.querySelector('[data-act="card:'+e.id+'"]')
  if(!card||dialog.open||account.conflict)continue
  const r=localRect(card)
  if(!r.height)continue
  const to={x:r.left+r.width/2,y:r.top+r.height/2,size:Math.min(52,r.height)}
  const layer=document.createElement('div');layer.className='fxLayer';document.body.append(layer)
  perform(layer,to,to,e.id,{audio:audioContext(),quietMotion:reduced()})
  setTimeout(()=>layer.remove(),slow(900))
 }
}
document.addEventListener('click',e=>{
 if(playing||suppressClick)return
 const button=e.target.closest('[data-act]')
 if(!button||button.disabled)return
 const [a,v]=button.dataset.act.split(':'),n=Number(v)
 if(a==='buy'&&button.getAttribute('aria-disabled')==='true'){showTip(button);return}
 if(a==='buy'&&e.pointerType==='touch'&&previewBuy!==button){
  previewBuy=button;showTip(button)
  if(!tooltip.hidden)tooltip.lastChild.append(' · 한 번 더 눌러 구매')
  return
 }
 previewBuy=null;tooltip.hidden=true
 if(a==='pageBook'){pageBook(n);return}
 if(a==='listen'){listen(v);return}
 if(a==='sampleSound'){audition?.abort();data.sound=!data.sound;button.textContent=data.sound?'소리 켬':'소리 끔';save();return}
 if(a==='fullscreen'){toggleFullscreen();return}
 if(a==='landscape'){data.landscape=!data.landscape;save();applyScreen();lockOrientation();paintScreenButtons();return}
 sound(['buy','upgrade','shop','spin','promote'].includes(a)?740:360)
 if(a==='local'||a==='remote'){account.resolve(a==='local');return}
 if(a==='restore'){if(confirm('현재 런과 백업을 교체할까요?'))account.restore(v);return}
 if(a==='account'){dialog.close();Wallet.open();return}
 if(a==='close'){dialog.close();return}
 if(a==='bossBook'||a==='bossPage'){bossBook(v);return}
 if(a==='settings'||a==='setting'){
  if(v){data[v]=!data[v];save();discover('witch');document.body.classList.toggle('quietMotion',!!data.quietMotion)}
  if(v==='landscape'){applyScreen();lockOrientation();paintScreenButtons()}
  modal(title('설정')+secretButton('witch',found.witch)+btn('setting:sound',data.sound?'소리 켬':'소리 끔')+btn('setting:danger',data.danger?'위협 표시 켬':'위협 표시 끔')+btn('setting:quietMotion',data.quietMotion?'연출 생략 중':'연출 재생 중')+btn('setting:landscape',data.landscape?'세로 화면에서도 가로 모드':'화면 방향 그대로')+close())
  globalThis.GameSpeed?.mount(dialog,{label:'게임 속도',note:'모든 게임에 함께 적용되고 아이디에 저장됩니다.',before:dialog.querySelector('[data-act="close"]')});return
 }
 if(a==='credits'){modal(title('제작 정보')+'<p>Gambonanza의 공개 규칙을 재현한 독립판입니다.</p>'+btn('thanks','원작 감사 명단 단서')+close());return}
 if(a==='thanks'){modal(title('Special Thanks')+btn('secret:lavender','Bastinus Rex')+close());return}
 if(a==='secret'){unlockSecret(v);return}
 if(a==='pawn'){if(e.detail===0&&data.learned)unlockSecret('idol');return}
 if(a==='guide'){guide();return}
 if(a==='book'){book();return}
 if(a==='info'){runInfo();return}
 if(a==='grave'){grave();return}
 if(a==='new'){level=data.unlocked;setupMenu();return}
 if(a==='enhanced'){enhanced=!enhanced;setupMenu();return}
 if(a==='level'){level=n;setupMenu();return}
 if(a==='card'){
  modal(title(gambits[v].name)+'<p>발동 조건과 효과</p>'+cardText(v,true)+(g.log.some(x=>x.startsWith('갬빗 · ')&&x.slice(5).split(' → ').includes(gambits[v].name))?'<p>최근 기록에 발동 내역이 있습니다.</p>':'')+'<p>'+gambits[v].en+'</p>'+btn('sellCard:'+v,'판매 '+amount(R.cardValue(g,v)),'',!!g.pending||!['setup','battle','shop'].includes(g.phase))+close());return
 }
 if(a==='sound'||a==='danger'){
  data[a]=!data[a];save();render();if(dialog.open)runInfo();return
 }
 if(a==='begin'||a==='tutorial'){begin(a==='tutorial');save();render();window.RogueStage?.intro?.();if(!reduced())enter(root,a,null,sound);return}
 const old={phase:g?.phase,flight:purchaseOrigin(button,g?.offers?.[n]&&a==='buy'?g.offers[n]:null,g?.pending)}
 const spin=a==='spin'||a==='token'&&v==='spin'
 const apply=()=>{
  if(a==='drop'){
   const box=localRect(dialog.querySelector('.pegboard')),ball=localRect(dialog.querySelector('.pegboard i'))
   R.token(g,Math.max(0,Math.min(1,(ball.left+ball.width/2-box.left)/box.width)))
  }
  if(!spin)dialog.close()
  if(a==='resume'||a==='home'){home=a==='home';selected=null;info=''}
  if(a==='lock')R.lockOffer(g,n)
  if(a==='cycle'){const order='QRNBKP';g.wheelPiece=order[(order.indexOf(g.wheelPiece)+1)%6]}
  if(a==='spin')R.spin(g)
  if(a==='cell')cell(n)
  if(a==='unit'){selected=selected===n?null:n;info=''}
  if(a==='store'){if(!R.place(g,current(),null))toast('예비 공간을 확인하세요.');selected=null}
  if(a==='start'){R.start(g);selected=null;info=''}
  if(a==='wait'){R.act(g,null);selected=null;info=''}
  if(a==='shop')R.shop(g)
  if(a==='leave'){R.leave(g);selected=null;info=''}
  if(a==='promote')R.promote(g,v)
  if(a==='token')R.token(g,v)
  if(['buy','upgrade','reroll','revive'].includes(a)&&!R.trade(g,a,n))toast('소지금과 빈 공간을 확인하세요.')
  if(a==='sellUnit'||a==='sellCard'){
   if(!R.sell(g,a==='sellUnit'?n:v))toast('기물 수와 빈 공간을 확인하세요.')
   selected=null
  }
 }
 const events=g?R.record(g,apply):(apply(),[])
 const losses=events.filter(e=>e.kind==='fall'&&e.ally).map(e=>R.coord(g,e.to)+' '+names[e.ally])
 if(losses.length)g.log=['붕괴로 잃은 아군 · '+losses.join(', '),...g.log].slice(0,24)
 const triggered=events.filter(e=>e.kind==='gambit').map(e=>gambits[e.id].name)
 if(triggered.length)g.log=['갬빗 · '+triggered.join(' → '),...g.log].slice(0,24)
 save()
 if(spin&&reduced()&&dialog.open)dialog.close()
 const reels=spin?(a==='spin'?R.own(g).map(p=>p.t):g.pending.reels):null
 present(a,events,old,reels)
})
render()
account.start()

if(typeof window!=="undefined") window.deskVolume=()=>Number(data.sound);
