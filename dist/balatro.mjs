import {planet,seals,tickets,wrappers} from './balatro-art.mjs?v=replay-1'
import {connect} from './balatro-save.mjs?v=sync-limit-1'
import * as P from './balatro-progress.mjs?v=chain-1'
import * as D from './balatro-data.mjs?v=chain-1'
import * as E from './balatro-engine.mjs?v=e1-1'
import * as S from './balatro-score.mjs?v=e1-1'
import {audio,sound,background,logo,stinger} from './balatro-fx.mjs?v=planet-1'
import * as T from './balatro-story.mjs?v=story-1'
import * as H from './balatro-help.mjs?v=chain-1'
const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal'),keys=Object.keys
const storage=connect({notify:refreshSave})
const read=(k,d)=>storage.data[k]??d
function save(){
 const run=s?{...s}:null
 // Keep the complete outcome and bound only the optional history of long retrigger chains.
 if(run?.last?.steps.length>180)run.last={...run.last,steps:run.last.steps.slice(-180),shortened:true}
 if(run)delete run.profile
 storage.save({run:S.mapScores(run,S.storedScore),stats:{...stats,best:S.storedScore(stats.best)},options:opt,sel,packIndex})
}
const opt=read('options',{sound:true,music:true,fast:false,quiet:false,contrast:false});opt.story??=true;if(!opt.scoreTagChosen)opt.scoreTag='brief';opt.scoreTagSec??=1
const stats=read('stats',{runs:0,wins:0,best:0,ante:0,found:[],winsByDeck:{}})
let s=read('run',null),home=true,deck=s?.deck||'red',stake=0,seed='',sel=read("sel",[]),busy=false,detail=null,toastTimer,collection='joker',query='',drag=null
const progress=s?.profile||P.profile(stats)
stats.best=S.loadedScore(stats.best)??0
s=S.mapScores(s,S.loadedScore)
progress.awards??=[]
stats.progress=progress
if(s){
 // Older saves did not distinguish typed seeds. Keep the current run playable.
 s.profile=progress;s.challenge??=0;s.seeded??=false;s.roundPlayed??=[]
 s.maxJ??=s.j.length;s.inflation??=0;s.redeemed??=0
}
let challenge=0,preview=1,guide=!stats.runs&&!s
const runName=()=>s.challenge?'챌린지 '+s.challenge+' · '+P.rules(s).name:D.decks[s.deck][0]+' 덱'
const fmt=n=>n==null?'–':!Number.isFinite(Number(n))?'naneinf':n>=1e12?Number(n).toExponential(3):n.toLocaleString('ko-KR',{maximumFractionDigits:3})
const meter=n=>Number.isFinite(n)?n:Number.MAX_VALUE
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
// Phones move cards with the long-press code below; the browser's own
// drag-and-drop would take over a long press and cancel it, so only mice get it.
const nativeDrag=matchMedia('(hover:hover) and (pointer:fine)').matches
const btn=(a,label,cls='',disabled=false,attrs='')=>'<button data-a="'+a+'" class="'+cls+'" '+(disabled?'disabled ':'')+attrs+'>'+label+'</button>'
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
const money=n=>'<strong class="gold">$'+n+'</strong>'
// With a sale voucher, shop prices show the full price struck through so the
// discount stays visible in every later shop, not only right after buying it.
const saleOff=()=>s?['sale','sale2'].filter(k=>s.v.includes(k)).length*25:0
function priceTag(a){
 const p=E.price(s,a)
 if(!saleOff()||!p)return money(p)
 const full=E.price({...s,v:s.v.filter(k=>k!=='sale'&&k!=='sale2')},a)
 return full>p?'<s class="was">$'+full+'</s>'+money(p):money(p)
}
const bar=(c,m)=>'<div class="math"><b>'+fmt(c)+'</b> × <b>'+fmt(m)+'</b></div>'
const badge=(i=0)=>'<span class="chip b'+i+'" '+(i===2?'style="--accent:hsl('+(keys(D.bosses).indexOf(s.boss)*47%360)+' 52% 41%)"':'')+'><i>'+(i===2?seals[s.boss]:['♠','♣'][i])+'</i></span>'
const back=(d=deck)=>!home&&s?.challenge?'<span class="card back challenge-back" style="--ink:#775094"><i>♛</i></span>':'<span class="card back" style="--ink:'+D.decks[d][2]+'"><i>✦</i></span>'
const portraits='joker heart diamond spade club m0 c0 m1 c1 m2 c2 m3 c3 m4 c4 x0 x1 x2 x3 x4 astronomer burnt boots canio triboulet yorick chicot perkeo'.split(' ')
const colors=['#32445d','#d44349','#32445d','#d44349']
function card(c,hidden=false){
 if(hidden)return back(s.deck)
 const {r,s:suit,e,ed,seal}=c,pip=D.suits[suit],corner='<b>'+D.rank(r)+'<br>'+pip+'</b>'
 const spots=[[],[],[1,13],[1,7,13],[0,2,12,14],[0,2,7,12,14],[0,2,6,8,12,14],[0,2,4,6,8,12,14],[0,2,4,6,8,10,12,14],[0,2,3,5,7,9,11,12,14],[0,2,3,4,5,9,10,11,12,14]]
 const center=r===14?'<i class="ace">'+pip+'</i>':r>10?'<i class="court" style="background-position:'+suit*100/3+'% '+(r-11)*50+'%"></i>':'<i class="pips">'+spots[r].map(p=>'<i style="grid-area:'+(1+Math.floor(p/3))+'/'+(p%3+1)+';transform:rotate('+(p>7?180:0)+'deg)">'+pip+'</i>').join('')+'</i>'
 return '<span class="card face '+(ed||'')+' '+(e||'')+' suit'+suit+'" style="--suit:'+colors[suit]+'">'+(e==='stone'?'<i class="ace stonechip">+50</i>':corner+center+corner)+(e?'<small>'+D.enhancements[e].split(/[ ·]/)[0]+'</small>':'')+(seal?'<i class="seal '+seal+'">✦</i>':'')+'</span>'
}
const rarityNames=['일반','비범','희귀','전설']
const rarity=a=>a?.t==='joker'&&D.jokers[a.k]?'<span class="rarity r'+(D.jokers[a.k][4]||0)+'">'+rarityNames[D.jokers[a.k][4]||0]+'</span>':''
const stakeColors=['#e9eef0','#e0464e','#3fae6a','#2b2f3a','#3b7fd6','#8d55c9','#ee8a2c','#f2c94c']
// The site's shared difficulty words, so stakes read like the other games:
// White easy, Red–Green normal, Black–Purple hard, Orange–Gold hell.
const stakeTier=i=>i<=0?['이지','easy']:i<=2?['중간','normal']:i<=5?['하드','hard']:['헬','hell']
const tierBadge=i=>'<em class="tier '+stakeTier(i)[1]+'">'+stakeTier(i)[0]+'</em>'
const stickerMark=k=>{const n=progress.stickers[k];return n==null?'':'<span class="stake-sticker" style="--sc:'+stakeColors[n]+'" title="'+P.stakeNames[n]+' 스티커"></span>'}
const stickerText=k=>{const n=progress.stickers[k];return n==null?'아직 이 조커로 승리한 기록이 없습니다.':'<b>'+P.stakeNames[n]+' 스티커</b> · 이 조커를 가지고 '+P.stakeNames[n]+' 스테이크 난이도에서 승리했습니다.'}
const modifiers=Object.fromEntries(Object.entries({edition:D.editions,enhancement:D.enhancements,seal:D.seals}).map(([t,all])=>[t,Object.fromEntries(Object.entries(all).map(([k,d])=>[k,[d.split(' · ')[0],d]]))]))
const catalogs={...modifiers,joker:D.jokers,planet:D.hands,tarot:D.tarot,spectral:D.spectral,voucher:D.vouchers,pack:D.packs,tag:D.tags,boss:{small:['스몰 블라인드','기본 목표 점수'],big:['빅 블라인드','기본 목표 점수의 1.5배'],...D.bosses}}
const types={joker:'조커',planet:'행성',tarot:'타로',spectral:'유령',voucher:'바우처',pack:'부스터 팩',card:'플레잉 카드',tag:'태그',boss:'블라인드',edition:'에디션',enhancement:'강화',seal:'봉인'}
const label=a=>a.t==='card'?(a.e==='stone'?'돌 카드':D.rank(a.r)+D.suits[a.s]):a.t==='planet'?D.hands[a.k][5]:a.t==='pack'?['','점보 ','메가 '][a.big]+D.packs[a.k]+' 팩':catalogs[a.t][a.k][0]
function desc(a){
 const {t,k}=a
 let d=t==='planet'?D.hands[k][0]+' 레벨 +1 · 칩 +'+D.hands[k][3]+' / 배수 +'+D.hands[k][4]:t==='pack'?(D.packs[k]+' 카드 '+((['spectral','buffoon'].includes(k)?2:3)+(a.big?2:0))+'장 중 '+(a.big===2?2:1)+'장 '+(['buffoon','standard'].includes(k)?'획득':'즉시 사용')):t==='card'?'득점 시 칩 +'+(S.value(a)+(a.extra||0)):catalogs[t][k][1]+(t==='voucher'?' · 이번 런 끝까지 유지':'')
 if(s&&!home&&t==='planet')d+=' · 현재 Lv.'+s.level[k]+' → '+(s.level[k]+1)
 if(s&&!home&&t==='tarot'&&k==='fool')d+=s.previous&&s.previous.k!=='fool'?' · '+label(s.previous):' · 대상 없음'
 if(s&&!home&&t==='tarot'&&k==='temper')d+=' · 현재 $'+Math.min(50,s.j.reduce((n,j)=>n+E.sellPrice(s,j),0))
 if(s&&!home&&t==='tarot'&&k==='hermit')d+=' · 현재 $'+Math.min(20,Math.max(0,s.money))
 if(t==='joker'){
  const n=({ice:100-a.n,popcorn:20-a.n,ramen:(200-a.n)/100,rocket:1+a.n,holo:1+a.n*.25,green:a.n,ride:a.n,square:a.n,runner:a.n,pants:a.n})[k]
  if(Number.isFinite(n)&&a.n!=null)d+=' · 현재 '+n
  if(a.n!=null&&s){
   if(k==='loyal')d+=' · ×4 발동까지 '+(6-a.n%6)+'핸드'
   if(k==='yorick')d+=' · 현재 ×'+(1+Math.floor(a.n/23))+' · 다음 강화까지 '+(23-a.n%23)+'장 버리기'
   const target=jokerTarget(a)
   if(['blueprint','brain'].includes(k)&&s.j.includes(a)){
    const copied=S.effects(s).find(x=>x.card===a)?.k
    d+=copied?' · 복사 중 · '+D.jokers[copied][0]:' · 복사할 수 없음'
   }
   if(target)d+=' · 대상 '+target
   if(['dagger','redcard','flash','wee','castle','yorick','invisible'].includes(k))d+=' · 누적 '+a.n
   const scale=({constellation:.1,vampire:.1,madness:.5,road:.5,fire:.25,cat:.25,obelisk:.2,glass:.75,canio:1})[k]
   if(scale)d+=' · 현재 ×'+fmt(1+scale*a.n)
  }
  // Jokers whose value comes from the run itself: show what they give right now.
  if(s&&!home){
   const count=e=>s.cards.filter(c=>c.e===e).length,owned=s.j.includes(a)
   const live={
    abstract:()=>'배수 +'+3*(s.j.length+(owned?0:1)),
    stencil:()=>'×'+Math.max(1,S.slots(s)-s.j.length+s.j.filter(j=>j.k==='stencil').length+(owned?0:1)),
    blue:()=>'칩 +'+2*s.pile.length,
    banner:()=>'칩 +'+30*(s.dis??0),
    fortune:()=>'배수 +'+(s.tarots||0),
    steel:()=>'×'+fmt(1+.2*count('steel')),
    stone:()=>'칩 +'+25*count('stone'),
    erosion:()=>'배수 +'+4*Math.max(0,(s.initialSize??(s.deck==='abandoned'?40:52))-s.cards.length),
    bull:()=>'칩 +'+fmt(2*Math.max(0,s.money)),
    boots:()=>'배수 +'+2*Math.max(0,Math.floor(s.money/5)),
    swash:()=>'배수 +'+s.j.reduce((n,j)=>n+(j===a?0:E.sellPrice(s,j)),0),
    throwback:()=>'×'+fmt(1+.25*(s.skips||0)),
    driver:()=>'강화 카드 '+s.cards.filter(c=>c.e).length+'/16',
    cloud:()=>'$'+s.cards.filter(c=>c.r===9&&c.e!=='stone').length
   }[k]
   if(live)d+=' · 현재 '+live()
  }
 }
 return [d,D.enhancements[a.e],a.ed==='negative'&&a.t!=='joker'?'네거티브 · 소모품 슬롯 +1':D.editions[a.ed],D.seals[a.seal],a.pinned&&'위치 고정',a.eternal&&'영구 · 판매 불가',a.rental&&'임대 · 라운드당 −$3',a.expired?'소멸 · 효과 없음':a.life&&a.life+'라운드 후 소멸'].filter(Boolean).join(' / ')
}
// Edition name on the card face, so Negative and the rest are visible without opening the card
const editionBadge=a=>a.ed?'<u class="edition-badge '+a.ed+'" title="'+D.editions[a.ed].split(' · ')[0]+'">'+{foil:'포일',holo:'홀로',poly:'폴리',negative:'네거'}[a.ed]+'</u>':''
// Jokers whose target changes each round (Ancient, Castle, Idol, Mail-In Rebate,
// To Do List) show it on the card itself, so it can be read while choosing cards.
// The badge flashes once when the target changes.
function jokerTarget(a){
 if(!s||home||a.t!=='joker')return ''
 const k=a.k
 return {todo:D.hands[a.todo??s.todo]?.[0],mail:s.mail!=null&&D.rank(s.mail),castle:s.castle!=null&&D.suits[s.castle],ancient:s.ancient!=null&&D.suits[s.ancient],idol:s.idol&&D.rank(s.idol.r)+D.suits[s.idol.s]}[k]||''
}
const targetSeen=new Map()
function targetBadge(a){
 const t=jokerTarget(a);if(!t)return ''
 const was=targetSeen.get(a.k),changed=was!=null&&was!==t;targetSeen.set(a.k,t)
 const red=/[♥♦]/.test(t)
 return '<span class="jtarget'+(red?' red':'')+(changed?' changed':'')+(a.k==='todo'?' wide':'')+'" title="대상">'+esc(a.k==='todo'?t.replace(' ',''):t)+'</span>'
}
function marks(a){
 const marks=[a.eternal&&['∞','영구'],a.rental&&['$','임대'],a.expired?['×','소멸']:a.life&&[a.life,'남은 라운드'],a.pinned&&['◆','고정']].filter(Boolean)
 return marks.length?'<span class="marks">'+marks.map(([icon,l])=>'<u title="'+l+'">'+icon+'</u>').join('')+'</span>':''
}
function art(a){
 const {t,k}=a
 if(modifiers[t])return card({r:14,s:1,[{edition:'ed',enhancement:'e',seal:'seal'}[t]]:k})
 if(t==='card')return card(a)
 if(t==='tarot'||t==='spectral'){
  const n=keys(catalogs[t]).indexOf(k)+(t==='spectral'?22:0)
  const picture=n>=0&&n<10&&window.RogueStage?.stamp?.(10+n,'',0)
  return '<span class="card mystic '+t+'">'+(picture||'<i style="background-position:'+(n%8)*100/7+'% '+Math.floor(n/8)*25+'%"></i>')+'<small>'+types[t]+'</small><b>'+label(a)+'</b>'+editionBadge(a)+'</span>'
 }
 if(t==='joker'){
  const id=portraits.indexOf(k),index=keys(D.jokers).indexOf(k),offset=index-keys(D.jokers).indexOf('dagger')
  const atlas=(file,n)=>'background-image:var(--'+file+');background-size:800% 800%;background-position:'+(n%8)*100/7+'% '+Math.floor(n/8)*100/7+'%'
  const style=id>=0?'background-image:var(--portraits);background-size:700% 400%;background-position:'+(id%7)*100/6+'% '+Math.floor(id/7)*100/3+'%':index<63?atlas('icons',index-5):atlas('icons2',offset)
  return '<span class="card joker '+(a.ed||'')+'"><i style="'+style+'"></i>'+marks(a)+targetBadge(a)+'<b>'+label(a)+'</b><small>'+['일반','비범','희귀','전설'][D.jokers[k][4]||0]+'</small>'+editionBadge(a)+'</span>'
 }
 if(t==='planet')return '<span class="card special orbit"><small>행성</small><img alt="" src="'+planet(k)+'"><b>'+label(a)+'</b><small class="handname"><span>'+D.hands[k][0]+'</span></small></span>'
 if(t==='voucher'){
  const base=k.replace(/2$/,''),tier=k===base?1:2
  return '<span class="card special ticket tier'+tier+'" style="--h:'+(keys(tickets).indexOf(base)*67%360)+'"><small>바우처　'+(tier===2?'Ⅱ':'Ⅰ')+'</small><i>'+tickets[base]+'</i><b>'+label(a)+'</b><span class="barcode"></span></span>'
 }
 if(t==='pack'){
  const [icon,hue]=wrappers[k]
  return '<span class="card special wrapper grade'+a.big+'" style="--h:'+hue+'"><small>'+['기본','점보','메가'][a.big]+'</small><i>'+icon+'</i><b>'+D.packs[k]+' 팩</b></span>'
 }
 const i=keys(catalogs[t]).indexOf(String(k)),symbol=({planet:'◉',tarot:'☀☽♛✶✹♜♡✥⚖✧◈♧♆✦☯♄♖★☾☼◎♢'[i],spectral:'✧',voucher:'✪',pack:['♛','☀','◉','♠','✧'][i],tag:'✦',boss:'♦'})[t]
 return '<span class="card special '+t+'" style="--h:'+((i*49+(t==='spectral'?186:29))%360)+'"><small>'+types[t]+'</small><i>'+symbol+'</i><b>'+label(a)+'</b>'+editionBadge(a)+'</span>'
}
function tile(a,g,i,caption=''){
 const hidden=g==='j'&&s.phase==='play'&&S.active(s)==='amber'
 if(!hidden&&g==='j'&&progress.stickers[a.k]!=null)caption='✓ '+P.stakeNames[progress.stickers[a.k]]
 return btn('inspect '+g+' '+i,(hidden?back(s.deck):art(a))+(caption?'<em>'+caption+'</em>':''),'tile '+(g==='j'&&(s.off===i||a.expired)?'muted':''),false,'aria-label="'+(hidden?'뒤집힌 조커':label(a))+'" title="'+(hidden?'뒤집힌 조커':desc(a))+'" '+(['j','items'].includes(g)?'data-drag draggable="'+nativeDrag+'"':''))
}
const logoHTML=logo()
const resumable=()=>s&&s.phase!=='lost'&&!(s.challenge&&s.won)
const saveLabel=()=>[storage.owner,storage.status].filter(Boolean).join(' · ')
const indicator=()=>'<span data-save-status role="status">'+esc(saveLabel())+'</span>'
function describe(entry){
 const run=entry.data.run
 return '<p>'+esc(run?'앤티 '+run.ante+' · 라운드 '+run.round+' · '+(run.phase==='play'||['cash','lost','won'].includes(run.phase)?fmt(run.score||0):0)+'점 · '+run.seed:'진행 중인 런 없음')+'<br>'+esc(new Date(entry.at).toLocaleString('ko-KR'))+'</p>'
}
let pendingEntry=''
function refreshSave(){
 if(modal.open&&modal.dataset.panel==='checkSave'&&storage.checked&&pendingEntry){
  const next=pendingEntry;pendingEntry='';close();action(next)
 }
 for(const el of document.querySelectorAll('[data-save-status]'))el.textContent=saveLabel()
 if(storage.conflict&&!busy){
  const {local,remote}=storage.conflict
  show('conflict','어떤 기록을 이어갈까요?','<p>두 곳에서 진행했습니다. 런과 해금, 통계, 설정이 함께 바뀝니다. 다른 기록은 이 기기의 설정에서 복구할 수 있습니다.</p>'+describe(local)+btn('localSave','이 기기 기록 사용','blue wide')+describe(remote)+btn('remoteSave','서버 기록 사용','green wide'))
 }
}
function accountPanel(){
 if(storage.file)return '<button class="save-status" data-a="options">'+indicator()+'</button>'
 if(storage.owner)return '<section class="account-panel signed"><div><strong>내 계정</strong>'+indicator()+(resumable()?'<span>'+esc(s.seed)+' · 라운드 '+s.round+' · '+fmt(['play','cash','won','lost'].includes(s.phase)?s.score||0:0)+'점</span>':'')+'</div>'+btn('options','저장 및 계정 설정')+'</section>'
 return '<section class="account-panel"><div><strong>로그인하고 이어서 플레이하세요</strong><span>게스트 기록은 이 기기에만 남아요. 처음이라면 아이디를 만들어 진행 상황과 해금을 저장하세요.</span></div><div class="account-actions">'+btn('login','기존 아이디로 로그인','blue')+btn('register','새 아이디 만들기','green')+'</div></section>'
}
function title(){
 return '<section class="title"><header><a href="index.html#roguelike">‹ 보드게임 테이블</a>'+btn('help','게임 방법')+'</header><div class="hero"><div class="fan">'+back('red')+art({t:'joker',k:'joker'})+card({r:14,s:0})+'</div>'+logoHTML+'<h1>발라트로</h1></div><nav>'+btn('setup','플레이','blue big')+btn('options','설정','orange')+btn('stats','통계','red')+btn('collection','컬렉션','green')+(resumable()?btn('continue','이어하기　·　앤티 '+s.ante+'　라운드 '+s.round,'green continue'):'')+'</nav>'+accountPanel()+'</section>'
}
function setup(){
 challenge=0
 const d=D.decks[deck],locked=P.deckLock(progress,deck),limit=P.maxStake(progress,deck)
 stake=Math.min(stake,limit)
 const resume=resumable()
 const completed=progress.cleared.length
 return (resume?btn('resume','이어하기　·　'+runName()+'　앤티 '+s.ante+'　'+money(s.money),'green wide')+'<small class="hint">이어하기 · 저장된 런을 멈춘 곳부터 계속합니다.</small>':'')+
 row(btn('setup','새 런','blue'),btn('challenges','챌린지 '+completed+'/20','orange'),btn('progress','해금 현황'))+'<small class="hint list"><b>새 런</b> 아래에서 덱과 난이도를 골라 처음부터 시작'+(resume?'. 진행 중인 런은 사라짐':'')+'<b>챌린지</b> 특별 규칙이 정해진 도전 런<b>해금 현황</b> 덱·조커·바우처를 여는 조건</small>'+
 '<div class="deckselect">'+btn('deck -1','◀','red',false,'aria-label="이전 덱"')+'<div class="deckpic '+(locked?'locked':'')+'">'+back(deck)+(locked?lockMark():'')+(progress.stakes[deck]!=null?'<span class="stake-sticker" style="--sc:'+stakeColors[progress.stakes[deck]]+'" title="'+P.stakeNames[progress.stakes[deck]]+' 스테이크 승리"></span>':'')+'</div>'+btn('deck 1','▶','red',false,'aria-label="다음 덱"')+'</div>'+
 '<h2>'+d[0]+' 덱</h2><p>'+d[1]+'</p>'+(locked?'<p class="gold lockline">'+lockIcon+'잠김 · '+locked+'</p>':'')+
 '<select aria-label="덱 선택" id="deck">'+P.deckOrder.map(k=>'<option value="'+k+'" '+(k===deck?'selected':'')+'>'+D.decks[k][0]+' 덱'+(P.deckLock(progress,k)?' 🔒':k in progress.stakes?' · ✓':'')+'</option>').join('')+'</select>'+
 '<select aria-label="스테이크" id="stake">'+P.stakeNames.map((k,i)=>'<option value="'+i+'" '+(i===stake?'selected ':'')+(i>limit?'disabled':'')+'>'+k+' ('+stakeTier(i)[0]+')'+(i>limit?' 🔒':i<=progress.stakes[deck]?' ✓':'')+'</option>').join('')+'</select>'+
 '<p>'+tierBadge(stake)+'<small class="hint">스테이크는 난이도입니다. 이지(화이트) · 중간(레드·그린) · 하드(블랙~퍼플) · 헬(오렌지·골드). 한 단계 올릴 때마다 아래 규칙이 하나씩 더해집니다.</small>'+E.difficulty.slice(0,stake+1).join(' · ')+'</p><small>'+(limit<7?'이 덱으로 '+P.stakeNames[limit]+'에서 승리하면 '+P.stakeNames[limit+1]+'가 열립니다.':'모든 스테이크 해금')+'</small>'+
 (deck==='red'&&!stake?'<p><label><input id="guide" type="checkbox" '+(guide?'checked':'')+'> 짐보의 첫 런 안내</label><small>시드를 비우면 고정된 첫 상점으로 시작합니다. 일반 런 기록에 포함됩니다.</small></p>':'')+
 '<p><label>시드 <input id="seed" maxlength="16" placeholder="비우면 일반 런" value="'+esc(seed)+'"></label><small>시드는 카드 순서·상점·보스·태그를 정하는 판 번호입니다. 같은 시드를 넣으면 똑같은 판이 나와서 다시 도전하거나 친구와 같은 판으로 겨룰 수 있습니다. 비우면 무작위 일반 런이고, 직접 입력한 시드 런은 발견·해금·승리 기록에서 제외됩니다.</small></p>'+btn('new',locked?lockIcon+'잠긴 덱':'런 시작','blue wide big',!!locked)
}
function challengeInfo(n){
 const c=P.challenges[n]
 const starting=(c.j||[]).map((k,i)=>art({t:'joker',k,ed:c.negative?.includes(i)?'negative':null})).join('')
 const v=(c.v||[]).map(k=>D.vouchers[k][0]).join(' · ')
 const banned=Object.entries(c.ban||{}).map(([t,ks])=>'<p>'+types[t]+' · '+ks.map(k=>label({t,k,big:0})).join(', ')+'</p>').join('')
 return '<h2>'+n+'　'+c.name+'</h2><small>'+c.en+' · 화이트 스테이크</small><p>'+c.rule+'</p>'+
 (starting?'<div class="starting">'+starting+'</div><small>'+(c.eternal?'시작 조커는 영구 상태입니다.':'시작 조커')+'</small>':'')+
 (v?'<p>시작 바우처 · '+v+'</p>':'')+(banned?'<details><summary>등장하지 않는 항목</summary>'+banned+'</details>':'')
}
// Padlock drawn in SVG so it looks the same on every phone. lockIcon sits in
// text; lockMark covers a card back so locked and undiscovered never look alike.
const lockSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor"/><circle cx="12" cy="15.4" r="1.9" fill="#1d2a2e"/><path d="M12 16.4v2.6" stroke="#1d2a2e" stroke-width="1.8" stroke-linecap="round"/></svg>'
const lockIcon='<i class="lockicon">'+lockSvg+'</i>'
const lockMark=(text='잠김')=>'<span class="lockmark">'+lockSvg+'<b>'+text+'</b></span>'
function challenges(){
 const limit=P.challengeLimit(progress),n=P.wins(progress)
 show('challenges','챌린지　'+progress.cleared.length+' / 20',
 row(btn('setup','새 런'),btn('progress','해금 현황'))+
 '<p class="gold">'+(limit?'새 챌린지를 하나 완료할 때마다 다음 챌린지가 열립니다.':'서로 다른 덱 5개로 승리하면 시작할 수 있습니다. 현재 '+n+' / 5')+'</p>'+
 '<div class="numbers">'+P.challenges.slice(1).map((c,i)=>btn('preview '+(i+1),(progress.cleared.includes(i+1)?'✓ ':i>=limit?lockIcon:'')+(i+1),preview===i+1?'orange':i<limit?'green':'dim',false,'aria-label="'+(i+1)+' '+c.name+'" aria-pressed="'+(preview===i+1)+'"')).join('')+'</div>'+
 challengeInfo(preview)+'<p><small>일반 런의 해금과 통계에는 영향을 주지 않습니다.</small></p>'+
 btn('challenge '+preview,preview<=limit?'챌린지 시작':lockIcon+(limit?'다른 챌린지 '+(preview-5)+'개 완료 필요':'서로 다른 덱 5개로 승리 필요'),'blue wide',preview>limit))
}
function milestones(){
 const total=Object.values(progress.stakes).reduce((a,n)=>a+n+1,0)
 show('progress','해금 현황',row(btn('setup','새 런','blue'),btn('challenges','챌린지','orange'),btn('collection','컬렉션'),btn('awards','업적','green'))+
 '<p>발견 '+progress.seen.length+' / '+Object.values(P.totals).reduce((a,b)=>a+b,0)+'종　·　스테이크 '+total+' / 120　·　챌린지 '+progress.cleared.length+' / 20</p>'+
 P.deckOrder.map(d=>'<div class="level'+(P.deckLock(progress,d)?' lockedrow':'')+'"><b>'+(P.deckLock(progress,d)?lockIcon:'')+D.decks[d][0]+' 덱</b><small>'+(P.deckLock(progress,d)||((d in progress.stakes)?'✓ '+P.stakeNames[progress.stakes[d]]+' 승리':'플레이 가능'))+'</small></div>').join('')+
 [['joker',P.jokerGoals],['voucher',P.voucherGoals]].map(([t,goals])=>'<h3>'+types[t]+' 해금</h3>'+keys(goals).map(k=>'<div class="level'+(P.lock(progress,t,k)?' lockedrow':'')+'"><b>'+(P.lock(progress,t,k)?lockIcon:'')+label({t,k})+'</b><small>'+(P.lock(progress,t,k)?P.hint(progress,t,k):'✓ 해금')+'</small></div>').join('')).join(''))
}
const blindName=b=>['스몰 블라인드','빅 블라인드',D.bosses[s.boss][0]][b]
const targetOnly=()=>['wall','violet'].includes(s.boss)&&S.active({...s,blind:2})
let bossTold='',reorderOK=false,bestPlan=null
const rule=()=>!S.active({...s,blind:2})?'보스 효과 해제':D.bosses[s.boss][1]+(s.boss==='ox'?' · '+D.hands[s.ox][0]:'')+(s.boss==='mouth'&&s.phase==='play'&&s.seen.length?' · '+D.hands[s.seen[0]][0]:'')
function blinds(){
 return '<h2>블라인드 선택</h2><div class="blinds">'+[0,1,2].map(b=>{
  const k=s.tags[b],now=b===s.blind,past=b<s.blind
  return '<article class="blind b'+b+(now?' current':past?' past':'')+'"><h3>'+blindName(b)+'</h3>'+badge(b)+'<small>'+(b===2?'보스 블라인드':'목표 점수')+'</small><strong>'+fmt(E.target(s,b))+'</strong>'+money(E.reward(s,b))+
  (b===2?'<p>'+rule()+'</p>':s.tutorial&&!s.round?'<p>첫 라운드를 마치면 태그가 열려요.</p>':'<p><b>'+D.tags[k][0]+' 태그</b><br>'+D.tags[k][1]+(k==='planet'?' · '+D.hands[s.orbits?.[b]??s.orbit][0]:'')+'</p>')+
  btn('begin',past?(s.skipped?.includes(b)?'건너뜀':'통과'):now?'선택':'대기',now?'orange':'',!now)+
  (b<2?(s.tutorial&&!s.round?'':btn('skip','건너뛰기','skip',!now)):s.v.includes('boss')?btn('boss','교체 $10','red',!E.afford(s,10)||s.rerolled&&!s.v.includes('boss2')):'')+'</article>'
 }).join('')+'</div>'+tagList()+'<p class="hint">건너뛰면 보상과 상점 대신 태그를 받습니다.</p>'
}
function journey(){
 const blinds=['스몰','빅','보스']
 if(s.ante>8)return '<div class="journey endless"><span>엔드리스 · 앤티 '+s.ante+' · '+blinds[s.blind]+' 블라인드</span></div>'
 const left=(8-s.ante)*3+(3-s.blind)
 return '<div class="journey" aria-label="여정 앤티 '+s.ante+'/8">'+'<ol>'+Array.from({length:8},(_,i)=>{const a=i+1,st=a<s.ante?'past':a===s.ante?'now':''
  return '<li class="'+st+(a===8?' goal':'')+'"><b>'+(a===8?'♛':a)+'</b><span>'+[0,1,2].map(j=>'<i class="'+(a<s.ante||a===s.ante&&j<s.blind?'done':a===s.ante&&j===s.blind?'here':'')+(j===2?' boss':'')+'"></i>').join('')+'</span></li>'}).join('')+'</ol>'+
  '<small><b>'+T.chapterName(s.ante)+'</b> · '+blinds[s.blind]+' 블라인드 · 하우스까지 '+left+'번 남음</small></div>'
}
function side(){
 const play=s.phase==='play'||busy,h=play&&sel.length&&!sel.some(id=>s.hidden.includes(id))?S.detect(s,E.cards(s,sel)):null
 const b=s.blind,goal=E.target(s),score=play||['cash','lost','won'].includes(s.phase)?s.score:0
 return '<aside>'+journey()+'<div class="objective b'+b+'">'+badge(b)+'<div>'+blindName(b)+'<strong>'+fmt(goal)+'</strong>'+money(E.reward(s))+'</div></div>'+(b===2?'<small class="rule"><b>보스 효과</b> '+rule()+(targetOnly()?' · 카드 차감 없음':'')+'</small>':'')+
 '<div class="round">라운드 점수 <strong id="total">'+fmt(score)+'</strong><progress value="'+(Number.isNaN(goal)?0:meter(score))+'" max="'+meter(goal)+'"></progress></div>'+
 '<div class="calc"><div id="handname">'+(h?h.name+' <small>Lv.'+s.level[h.i]+'</small>':play?'카드를 선택하세요':'칩 × 배수')+'</div><div id="formula">'+bar(...(h?S.base(s,h.i):[0,0]))+'</div>'+(h?.blocked?'<small>보스 조건 위반 · 0점</small>':'')+'</div>'+
 '<div class="counts"><div>핸드<b>'+ (play?s.left:'–')+'</b></div><div>버리기<b>'+(play?s.dis:'–')+'</b></div><div class="bank">'+money(s.money)+'</div><div>앤티<b>'+s.ante+'<small>/8</small></b></div><div>라운드<b>'+s.round+'</b></div></div>'+
 '<div class="tools">'+btn('info','런 정보','red')+btn('options','설정','orange')+btn('deckview','덱 보기')+btn('help','게임 방법')+quick()+'</div></aside>'
}
// Each scene follows the board, so buying in another order, skipping or
// losing never strands a player in a scripted action. Save the page per scene.
function lesson(){
 if(home||!s.tutorial||s.dismissed||s.ante!==1||['lost','won'].includes(s.phase))return null
 const button=a=>'[data-a="'+a+'"]:enabled',begin=button('begin'),next=button('next')
 const item=s.items.findIndex(a=>a.k==='empress'),owned=s.j.some(a=>a.k==='joker')
 const goods=k=>button('inspect goods '+s.goods.findIndex(a=>a.k===k))
 let key=s.phase,lines=[]
 if(s.phase==='blind'){
  key+=''+s.blind
  lines=s.blind===0?[
   ['.objective','안녕! 나는 짐보야. 블라인드가 요구하는 칩을 모으면 라운드를 통과해.'],
   [begin,'첫 상대는 스몰 블라인드야. 목표는 300점! 선택해서 카드를 받아 봐.']
  ]:s.blind===1?[
   ['.blinds','스몰과 빅은 건너뛸 수 있어. 그러면 상점과 보상 대신 태그를 받아.'],
   [begin,'빅 블라인드의 목표는 450점이야. 이번에는 새로 산 카드를 시험해 볼까?']
  ]:[
   ['.objective','이제 보스야. 특수 규칙을 먼저 읽어 봐. 보스는 건너뛸 수 없어.'],
   ['.counts','보스를 이기면 다음 앤티로 넘어가.'],
   [begin,'앤티 8의 보스를 이기면 승리야. 행운을 빌어!']
  ]
 }else if(s.phase==='play'&&s.blind===0){
  if(!s.seen.length&&!s.thrown)lines=[
   ['.hand','포커 족보를 만들어 내면 칩을 얻어. 손패에서 카드를 골라 봐.'],
   ['.calc','파란 칩에 빨간 배수를 곱한 값이 이번 핸드의 점수야.'],
   [button('info'),'런 정보에서 족보마다 다른 기본 칩과 배수를 볼 수 있어.'],
   ['.hand','득점에 쓰인 카드도 칩을 더해 줘. 한 장을 골라 카드 정보를 확인해 봐.'],
   [button('play'),'한 번에 1~5장을 내면 돼. 원하는 족보가 없다면 먼저 버려도 좋아.']
  ]
  else if(!s.thrown){key='discard';lines=[
   [button('discard'),'필요 없는 카드를 최대 5장 골라 버려 봐. 그만큼 새 카드를 받아.'],
   ['.counts','버리기는 핸드를 쓰지 않아. 빨간 숫자가 남은 버리기 횟수야.']
  ]}
  else{key='budget';lines=[
   ['.counts','핸드와 버리기는 라운드마다 한도가 있어. 파란 숫자가 0이 되기 전에 목표를 넘겨야 해.'],
   ['.round','여러 번 낸 점수는 합산돼. 족보를 완성했다면 핸드를 플레이해 봐.']
  ]}
 }else if(s.phase==='cash'&&s.round===1)lines=[
  ['.receipt','해냈어! 블라인드 보상에 남은 핸드당 1달러를 더해 받아.'],
  [button('cash'),'정산하면 이 돈을 들고 상점으로 갈 수 있어.']
 ]
 else if(s.phase==='shop'&&s.shops===1){
  const buying=!owned&&s.goods.some(a=>a.k==='joker')
  key=buying?'shop':item>=0?'inventory':owned?'joker':'shelves'
  if(buying)lines.push(['.bank','여기는 상점이야. 번 돈으로 다음 라운드를 준비해 보자.'],[goods('joker'),'저기 멋진 조커 보이지? 나를 눌러 2달러에 사 봐!'])
  else{
   if(owned&&item<0)lines.push(['.tray','나는 이번 런에서 만날 수 있는 조커 150종 중 하나야.'],['.tray','내가 있으면 핸드를 낼 때마다 배수가 4 늘어나.'],['.tray','기본 조커 자리는 다섯 칸이야. 필요 없는 조커는 팔 수 있어.'])
   if(s.goods.some(a=>a.k==='empress'))lines.push([goods('empress'),'이번엔 여제를 사 봐. 타로로 덱을 바꿀 수 있어.'])
   if(item>=0)lines.push(['.tray:last-child','타로는 쓰면 사라지는 소모품이야. 다음 손패까지 아껴 두자.'],['.tray:last-child','소모품은 기본 두 장까지 들고 다닐 수 있어.'])
   lines.push(['.shelves','바우처는 이번 런 내내 효과가 남아. 새 앤티마다 바뀌지.'],[button('inspect packs 0'),'팩을 열면 여러 카드 중에서 고를 수 있어.'],[button('reroll'),'새로고침은 위쪽 상품을 바꿔. 같은 상점에서는 쓸수록 비싸져.'],[next,'준비가 됐으면 다음 라운드로 가자!'])
  }
 }else if(s.phase==='pack')lines=[['.choices','팩에서 원하는 카드를 골라 아래 버튼을 눌러 줘. 건너뛰어도 돼.']]
 else if(s.phase==='play'&&item>=0){key='enhance';lines=[
  ['.hand','여제를 쓸 시간이야! 강화할 카드 한두 장을 골라 봐.'],
  [button('inspect items '+item),'이제 여제를 누르고 사용을 골라. 강화는 이번 런 동안 남아.']
 ]}
 else if(s.phase==='play'&&s.blind>0&&!s.seen.length){key='order';lines=[
  ['.tray','조커는 왼쪽부터 발동해. 배수를 더한 다음 곱하면 더 큰 점수를 낼 수 있지.'],
  ['.tray','카드와 조커를 끌어서 순서를 바꿔 봐. 휴대폰에서는 길게 누르면 돼.'],
  ['.objective',s.blind===2?'보스의 특수 규칙을 기억해. 앤티 8까지 가 보자!':'이제 네 차례야. 다음 상대는 특수 규칙이 있는 보스야.']
 ]}
 if(!lines.length)return null
 const index=Math.min(s.lessons?.[key]||0,lines.length)
 if(index===lines.length)return null
 const [target,message]=lines[index]
 return {key,index,target,message,length:lines.length}
}
function storyKey(){
 if(home||!s||s.challenge||opt.story===false)return null
 if(s.phase==='won')return 'won'
 if(s.phase==='lost')return 'lost'
 if(s.ante>8)return null
 if(s.phase==='blind'&&s.blind===0)return s.ante===1?(s.round?null:'intro'):'ch'+s.ante
 if(s.phase==='blind'&&s.blind===2)return 'boss'+s.ante+s.boss
 if(s.phase==='cash'&&s.blind===2&&s.ante<8)return 'down'+s.ante
 return null
}
function story(){
 const key=storyKey()
 if(!key)return null
 const lines=T.scene(key.startsWith('boss')?'boss':key.startsWith('down')?'down':key,{ante:s.ante,boss:s.boss,bossName:D.bosses[s.boss][0],rule:rule()})
 if(!lines)return null
 const index=s.story?.[key]||0
 if(index>=lines.length)return null
 const [who,message]=lines[index]
 return {story:true,key,index,who,message,length:lines.length,target:key==='intro'||key.startsWith('ch')?'.journey':key.startsWith('boss')||key.startsWith('down')?'.objective':null}
}
const talk=()=>story()||lesson()
function coaching(){
 const l=talk()
 if(!l)return ''
 const who=l.who||'jimbo',face=who==='jimbo'?art({t:'joker',k:'joker'}):'<span class="speaker">'+badge(2)+'</span>'
 const name=who==='jimbo'?'짐보':who==='house'?'하우스 · '+D.bosses[s.boss][0]+' 가면':'보스 · '+D.bosses[s.boss][0]
 return '<div class="coach'+(l.story?' story '+who:'')+'" data-page="'+l.key+l.index+'">'+face+
 '<span role="status"><small>'+name+'　'+(l.index+1)+' / '+l.length+(l.story&&l.key.startsWith('ch')?'':'')+'</small>'+esc(l.message)+'</span><div>'+
 btn('teach',l.index+1<l.length?'다음 ›':l.story?'계속':'알겠어','blue')+(l.story?btn('skiptalk','건너뛰기','end-guide'):btn('dismiss','안내 끝내기','end-guide'))+'</div></div>'
}
function tray(){
 return (s.challenge?btn('info','챌린지 '+s.challenge+' · '+P.rules(s).name+'　›','challengebar'):s.seeded?'<small class="seeded">시드 런 · 해금 기록 제외</small>':'')+'<div class="trays">'+[['j','조커',S.slots(s)],['items','소모품',E.capacity(s)]].map(([g,l,n])=>'<div class="tray"><small>'+l+'　'+s[g].length+' / '+n+(g==='j'&&s[g].length?btn('scorehelp','?','qbtn',false,'aria-label="점수 계산 방법" title="조커는 왼쪽부터 적용됩니다"'):'')+'</small><div class="strip" style="--n:'+Math.max(2,n,s[g].length)+'">'+s[g].map((a,i)=>tile(a,g,i)).join('')+'<span class="tile slotgap" aria-hidden="true"><span class="card"></span></span>'.repeat(Math.max(0,n-s[g].length))+(s[g].length?'':'<span class="empty" hidden></span>')+'</div></div>').join('')+'</div>'
}
function hand(){
 return '<div class="hand" style="--n:'+Math.max(1,s.hand.length)+'">'+E.cards(s,s.hand).map((c,i)=>{
  const id=c.id,hidden=s.hidden.includes(id),on=sel.includes(id),dead=s.phase==='play'&&S.dead(s,c)
  return btn('select '+id,card(c,hidden)+(dead?'<em>무효</em>':s.forced===id?'<em>필수</em>':''),'playing '+(on?'chosen ':'')+(dead?'muted':''),false,'aria-pressed="'+on+'" aria-label="'+(hidden?'뒤집힌 카드':label({...c,t:'card'}))+'" title="'+(hidden?'뒤집힌 카드':desc({...c,t:'card'}))+'" data-drag draggable="'+nativeDrag+'" style="--i:'+i+';--tilt:'+(i-(s.hand.length-1)/2)*1.6+'deg"')
 }).join('')+'</div>'
}
const cardTips={stone:'돌 카드 · 무늬·숫자가 없어 족보에는 안 들어가지만, 함께 내면 항상 점수에 들어가 칩 +50',bonus:'보너스 카드 · 득점하면 칩 +30 추가',mult:'배수 카드 · 득점하면 배수 +4',wild:'와일드 카드 · 모든 무늬로 취급해 플러시에 유리',glass:'유리 카드 · 득점하면 배수 ×2, 1/4 확률로 깨짐',steel:'강철 카드 · 내지 않고 손에 남겨 두면 배수 ×1.5',gold:'금 카드 · 라운드가 끝날 때 손에 남아 있으면 $3',lucky:'행운 카드 · 득점 시 1/5 확률 배수 +20, 1/15 확률 $20'}
function cardTip(){
 const cards=s.hand.map(id=>s.cards.find(c=>c.id===id)).filter(c=>c&&c.e&&cardTips[c.e]&&!s.hidden.includes(c.id))
 const chosen=cards.filter(c=>sel.includes(c.id)),list=[...new Set((chosen.length?chosen:cards).map(c=>c.e))]
 return list.length?'<small class="hint cardtip">'+list.slice(0,2).map(e=>'<span><b>'+esc(cardTips[e].split(' · ')[0])+'</b> '+esc(cardTips[e].split(' · ').slice(1).join(' · '))+'</span>').join('')+'</small>':''
}
// Until the first win, antes 1-2 remind the player that weak hands can be thrown away for free (E1-P4f:
// bots that never discard clear ante 1 in 47% of runs, 85% when they follow this line).
function discardTip(){
 if(stats.wins||s.challenge||s.ante>2||!s.dis||s.hidden.length||talk()||['delay','banner','green','ramen'].some(k=>S.has(s,k)))return ''
 const cards=E.cards(s,s.hand),best={i:-1,ids:[]}
 const visit=(a,start)=>{
  if(a.length&&(!s.forced||a.some(c=>c.id===s.forced))){const h=S.detect(s,a);if(!h.blocked&&h.i>best.i)Object.assign(best,{i:h.i,ids:a})}
  if(a.length<5)for(let i=start;i<cards.length;i++)visit([...a,cards[i]],i+1)
 }
 visit([],0)
 if(best.i<0||best.i>1)return ''
 return '<small class="hint cardtip discardtip"><span>지금 손패는 <b>'+D.hands[best.i][0]+'</b>까지예요. 필요 없는 카드를 <b>버리면</b> 핸드를 쓰지 않고 새 카드를 받아요. (버리기 '+s.dis+'회)</span></small>'
}
function play(){
 const tip=cardTip()||discardTip()
 return '<div class="stage" id="stage">'+(s.last?btn('log',s.last.name+'　+'+fmt(s.last.total)+'　›','last'):tip.includes('discardtip')?'':'<span class="hint">최대 5장을 선택해 플레이하거나 버리세요.</span>')+tip+'</div>'+hand()+
 '<small class="handcount">'+s.hand.length+' / '+E.size(s)+'</small><div class="actions">'+btn('play','핸드 플레이','blue big',!sel.length)+
 '<div class="sorting">정렬'+row(btn('sort rank','숫자',s.sort==='rank'?'orange':''),btn('sort suit','무늬',s.sort==='suit'?'orange':''))+'</div>'+btn('discard',s.challenge===18?'버리기 −$1':'버리기','red big',!sel.length||!s.dis)+btn('deckview',back(s.deck)+'<small>'+s.pile.length+'/'+s.cards.length+'</small>','pile')+'</div>'+
 '<div class="adjust">'+(sel.length===1?btn('move -1','←')+btn('cardinfo','카드 정보')+btn('move 1','→'):'')+(sel.length>1?btn('selected','순서 변경'):'')+(sel.length?btn('clear','선택 해제'):'')+'</div>'
}
function shop(){
 const group=(g,list)=>!list.length?'':'<div class="strip">'+list.map((a,i)=>tile(a,g,i,priceTag(a))).join('')+'</div>'
 return '<div class="shop"><div class="shophead"><h2>상점'+(saleOff()?'<small class="salebadge">전체 '+saleOff()+'% 할인</small>':'')+'</h2>'+btn('reroll','새로고침 '+money(s.chaos?0:s.roll),'green',!E.afford(s,s.chaos?0:s.roll))+btn('next','다음 라운드 ›','red')+'</div>'+
 (E.afford(s,s.chaos?0:s.roll)?'<small data-roll-budget>새로고침 후 '+money(s.money-(s.chaos?0:s.roll))+' · 잔액 기준 이자 '+money(E.baseInterest(s))+' → '+money(E.baseInterest(s,s.money-(s.chaos?0:s.roll)))+'</small>':'')+
 group('goods',s.goods)+'<div class="shelves"><div><h3>바우처</h3>'+(s.voucher?group('voucher',[{t:'voucher',k:s.voucher}]):'이번 앤티 구매 완료')+(()=>{const open=s.v.filter(k=>!k.endsWith('2')&&D.vouchers[k+'2']&&!s.v.includes(k+'2')).map(k=>D.vouchers[k+'2'][0]);return open.length?'<p class="vopen">열린 2단계: <b>'+esc(open.join(', '))+'</b><br><small>다음 앤티부터 나올 수 있어요</small></p>':''})()+(s.voucherTags?'<p>기본 바우처를 먼저 구매하면 태그에서 상위 바우처가 나올 수 있습니다.</p>'+btn('revealVouchers','바우처 태그 공개 ×'+s.voucherTags,'green wide'):'')+group('extraV',s.extraV||[])+'</div><div><h3>부스터 팩</h3>'+group('packs',s.packs)+'</div></div></div>'
}
let packIndex=read('packIndex',-1)
function pack(){
 const p=s.pack,a=p.choices[packIndex]
 return '<h2>'+D.packs[p.k]+' 팩 · '+p.count+'장 선택 '+btn('more -1','?','qbtn',false,'aria-label="팩 설명" title="팩 설명"')+'</h2><small class="hint packhint">'+({arcana:'하나 골라 바로 사용합니다 · 카드를 바꾸는 타로는 아래 손패에서 대상을 먼저 고르세요',spectral:'하나 골라 바로 사용합니다 · 카드를 바꾸는 카드는 아래 손패에서 대상을 먼저 고르세요',celestial:'하나 골라 바로 사용하면 그 족보의 레벨이 올라 칩과 배수가 커집니다',buffoon:'조커 하나를 골라 조커 칸에 넣습니다',standard:'카드 하나를 골라 덱에 추가합니다'})[p.k]+' · 고르지 않은 카드는 사라집니다</small><div class="strip choices">'+p.choices.map((c,i)=>tile(c,'choices',i,i===packIndex?'선택 중':'')).join('')+'</div>'+
 (a?'<p class="packdesc">'+label(a)+' · '+desc(a)+(more(a)?' '+btn('more '+packIndex,'? 자세히','moreinfo',false,'aria-label="'+esc(label(a))+' 자세한 설명"'):'')+'</p>':'<p>카드를 눌러 효과를 확인하세요.</p>')+
 (a?.t==='joker'&&!E.room(s,a)?'<p class="packfull">조커 칸이 가득 찼어요 ('+s.j.length+' / '+S.slots(s)+'). 위 조커 줄에서 하나를 눌러 <b>판매</b>하면 칸이 비어 가져갈 수 있어요. 팩 건너뛰기를 누르면 이 카드는 사라집니다.</p>':'')+
 (s.hand.length?hand():'')+row(btn('take',a&&['joker','card'].includes(a.t)?(a.t==='joker'&&!E.room(s,a)?'칸 가득 참':'획득'):'사용','blue',!a||(['joker','card'].includes(a.t)?!E.room(s,a):!E.usable(s,a,sel))),btn('pass','팩 건너뛰기','red'))
}
// Game over: how far the last blind was, what carried the run, and one or two
// concrete things to try next time.
function lossSummary(){
 const goal=E.target(s),short=Math.max(0,goal-s.score),pct=Number.isFinite(goal)&&goal>0?Math.min(99,Math.floor(s.score/goal*100)):0
 const most=s.played.indexOf(Math.max(...s.played)),total=s.played.reduce((a,b)=>a+b,0)
 const lv=s.level[most],high=s.level.indexOf(Math.max(...s.level))
 // Each Joker's share of the last hand: how much it multiplied chips × mult.
 const share=new Map();let prev=null
 for(const x of s.last?.steps||[]){const now=x.c*x.m;if(prev&&x.joker!=null&&now>prev&&Number.isFinite(now)){const k=x.joker;share.set(k,(share.get(k)||1)*now/prev)}if(Number.isFinite(now)&&now>0)prev=now}
 const [topIdx,topX]=[...share].sort((a,b)=>b[1]-a[1])[0]||[]
 const topName=topIdx!=null?(s.j[topIdx]?D.jokers[s.j[topIdx].k][0]:null):null
 const xmult=(s.last?.steps||[]).some(x=>x.joker!=null&&x.x>1)
 const free=S.slots(s)-s.j.length
 const tips=[]
 if(s.last?.reason)tips.push('마지막 핸드가 보스 조건('+rule()+')에 걸려 0점이었어요.');else if(s.blind===2&&S.active(s))tips.push('보스 '+D.bosses[s.boss][0]+': '+rule()+' — 다음엔 이 능력에 맞는 조커나 타로를 미리 준비해 보세요.')
 if(s.ante>=3&&!xmult)tips.push('마지막 핸드에 ×배수 조커가 없었어요. 앤티가 오를수록 목표가 빠르게 커져서 ×배수가 필요해요.')
 if(s.ante>=3&&lv<=2&&total>=6)tips.push(D.hands[most][0]+'을(를) '+s.played[most]+'번 썼지만 레벨이 '+lv+'이에요. 행성 카드·천체 팩으로 주력 족보를 키워 보세요.')
 if(free>=2)tips.push('조커 슬롯이 '+free+'칸 비어 있었어요. 싼 조커라도 채우면 점수가 늘어요.')
 // Early losses are mostly unused discards, so that advice comes first there.
 if(s.dis>0)tips.splice(s.ante<=2&&s.dis>1?(s.last?.reason?1:0):tips.length,0,'버리기를 '+s.dis+'번 남긴 채 끝났어요. 버리기는 핸드를 쓰지 않으니, 약한 패는 버리고 더 좋은 패를 찾아 보세요.')
 if(s.money>=20)tips.push('$'+s.money+'를 남겼어요. 이자도 좋지만, 위기 땐 조커·리롤에 쓰는 게 나아요.')
 if(!tips.length)tips.push(pct>=80?'아깝게 졌어요! 같은 시드로 다시 하면 이번엔 넘을 수 있을지도요.':'초반에 칩·배수 조커를 모아 두면 중반이 훨씬 편해져요.')
 return '<section class="losswhy"><h3>왜 졌을까?</h3>'+
  '<div class="goalbar"><span>'+esc(blindName(s.blind))+' · 앤티 '+s.ante+'</span><b>'+fmt(s.score)+' / '+fmt(goal)+'점</b><i style="--p:'+pct+'%"></i><small>목표의 '+pct+'% · '+fmt(short)+'점 부족</small></div>'+
  '<dl><dt>마지막 핸드</dt><dd>'+(s.last?esc(s.last.name||'')+' '+fmt(s.last.total):'–')+'</dd>'+
  '<dt>가장 많이 쓴 족보</dt><dd>'+D.hands[most][0]+' '+s.played[most]+'회 · Lv.'+lv+'</dd>'+
  (high!==most&&s.level[high]>lv?'<dt>가장 높은 레벨</dt><dd>'+D.hands[high][0]+' Lv.'+s.level[high]+'</dd>':'')+
  '<dt>마지막 핸드 주역</dt><dd>'+(topName?topName+' · 점수 '+fmt(Math.round(topX*10)/10)+'배':'조커 기여 없음')+'</dd></dl>'+
  '<ul>'+tips.slice(0,2).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></section>'
}
// Jimbo's line on the result screen: teasing after a loss, plain praise after
// a win. Picked from the seed and ante so it stays put while the screen redraws.
const jimboLose=['이번 판은 카드가 등을 돌렸네요!','칩이 다 어디 갔죠? 제 주머니엔 없어요!','블라인드가 한 수 위였어요. 이번만요!','셔플하고 다시 가요. 덱은 기억 못 해요!','패가 말을 안 들었죠? 저도 그래요!','광대인 저도 웃을 수 없는 판이었어요…','다음엔 조커를 좀 더 믿어 봐요. 저처럼!','하우스가 웃고 있어요. 복수할 차례예요!']
const jimboWin=['완벽했어요! 하우스가 할 말을 잃었네요!','이 정도면 카드가 당신 편이에요!','제가 가르친 보람이 있네요!','계산이 딱 맞아떨어졌어요!','그 조커 조합, 다음에 저도 써 볼게요!','블러핑이 아니었군요. 진짜 실력이었어요!']
const jimboLine=won=>{const list=won?jimboWin:jimboLose;let h=s.ante*31;for(const ch of String(s.seed))h=(h*33+ch.charCodeAt(0))%9973;return list[h%list.length]}
function result(){
 if(s.phase==='cash')return '<div class="receipt"><h2>라운드 클리어!</h2>'+(s.adjustments||[]).map(([l,n])=>'<small>'+l+' '+(n>0?'+':'')+n+'달러 반영됨　</small>').join('')+s.pay.filter(([,n],i)=>n||!i).map(([l,n],i)=>'<p style="--line:'+i+'">'+l+money(n)+'</p>').join('')+btn('cash','정산하기　'+money(s.pay.reduce((n,p)=>n+p[1],0)),'orange wide big')+'</div>'
 return '<div class="receipt">'+(window.RogueStage?.art(s.won||s.phase==='won')||'')+(s.ante>8?badge(2):'<div class="host">'+art({t:'joker',k:'joker'})+'<b>'+jimboLine(s.phase==='won')+'</b></div>')+'<h2>'+(s.won&&s.phase==='won'?(s.challenge?P.rules(s).name+' 완료!':'런 승리!'):'게임 오버')+'</h2>'+(s.phase==='lost'?lossSummary():'')+'<p>최고 핸드 <b>'+fmt(s.best)+'</b></p><p>플레이한 핸드 <b>'+s.played.reduce((a,b)=>a+b,0)+'</b></p><p>시드 <b>'+esc(s.seed)+'</b><small class="hint">이번 판의 카드 순서·상점·보스를 정한 판 번호입니다.</small></p>'+'<p>버린 카드 <b>'+s.discards+'장</b></p><p>건너뛴 블라인드 <b>'+s.skips+'회</b></p>'+(s.gains?.length?'<details class="gains"><summary>이번 런에서 얻은 해금·업적 '+s.gains.length+'개</summary><ul>'+s.gains.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>':'')+row(btn('copyseed','시드 복사'),!s.challenge?btn('replay','같은 판 다시 하기'):'')+'<small class="hint list"><b>시드 복사</b> 판 번호를 복사해 친구에게 보내거나, 새 런 설정의 시드 칸에 붙여 넣어 같은 판을 다시 합니다'+(!s.challenge?'<b>같은 판 다시 하기</b> 이 시드를 넣은 새 런 설정을 바로 엽니다 (해금 기록 제외)':'')+'<b>새 런</b> 무작위 새 판<b>메인 메뉴</b> 처음 화면</small>'+(s.phase==='won'&&!s.challenge?btn('endless','무한 모드 계속하기','green wide'):'')+btn('setup','새 런','blue wide')+btn('home','메인 메뉴','wide')+'</div>'
}
// Hand names under a planet stay on one line: squeezed a little when slightly
// too wide, slid sideways when a squeeze would make them unreadable.
function fitNames(root=document){
 for(const el of root.querySelectorAll('.handname')){
  const t=el.firstElementChild;if(!t||!el.clientWidth)continue
  el.classList.remove('squeeze','slide');t.style.removeProperty('--fit');el.style.removeProperty('--shift')
  const fit=el.clientWidth/t.scrollWidth
  if(fit>=1)continue
  if(fit>=.6){el.classList.add('squeeze');t.style.setProperty('--fit',fit.toFixed(3))}
  else{el.classList.add('slide');el.style.setProperty('--shift',(el.clientWidth-t.scrollWidth-4)+'px')}
 }
}
let fitQueued=false
new MutationObserver(()=>{if(fitQueued)return;fitQueued=true;requestAnimationFrame(()=>{fitQueued=false;fitNames()})}).observe(document.body,{childList:true,subtree:true})
addEventListener('resize',()=>fitNames())
function render(){
 if(home||!s||s.phase!=='play'||s.left!==1)document.body.classList.remove('crisis')
 const oldPage=app.querySelector('.coach')?.dataset.page
 const oldCards=new Set([...app.querySelectorAll('.playing')].map(el=>el.dataset.a))
 const oldScreen=app.querySelector('.area')?.className
 document.body.className=(opt.crt?'crt ':'')+(!home&&s.challenge?'challenge ':'')+(opt.quiet?'quiet ':'')+(opt.contrast?'contrast ':'')+(opt.landscape?'want-landscape ':'')+(!home&&['won','lost'].includes(s.phase)?'ended ':'')+(home?'menu':'game')+(!home&&s.phase==='play'&&s.blind===2?' bossfight':'')+(!home&&s.phase==='play'&&s.left===1&&!busy?' crisis':'')
 if(!home&&s)document.body.style.setProperty('--boss','hsl('+(keys(D.bosses).indexOf(s.boss)*47%360)+' 52% 41%)')
 background(home?'title':s.phase==='won'?'ending':s.phase==='lost'?'play':s.phase==='pack'?s.pack.k:s.phase==='shop'?'shop':s.blind===2?'boss':'play',opt.quiet,home?1:s.ante)
 if(home||!s)window.RogueStage?.scene?.()
 else window.RogueStage?.scene?.(Math.min(4,Math.floor((s.ante-1)/2)),s.phase==='play'&&s.left===1,s.blind===2,s.phase==='won'?1:s.phase==='lost'?-1:0,Math.min(4,keys(D.bosses).indexOf(s.boss)),s.ante>8?2:0)
 app.innerHTML=home?title():'<div class="table" data-stage-mode="'+(s.ante>8?'endless':s.blind===2?'boss':'regular')+'">'+side()+'<section class="field">'+coaching()+tray()+'<div class="area '+(['blind','shop'].includes(s.phase)?'screen-'+s.phase:s.phase)+'">'+({blind:blinds,play,shop,pack}[s.phase]||result)()+'</div></section></div>'
 const coach=app.querySelector('.coach'),fresh=coach&&coach.dataset.page!==oldPage
 if(coach){
  const l=talk(),focus=l.target&&app.querySelector(l.target)
  focus?.classList.add('teaching')
  if(fresh)sound(l.who&&l.who!=='jimbo'?'boss':'jimbo',l.index)
 }
 if(home||opt.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(fresh)coach.querySelector('.joker,.speaker')?.animate([{rotate:'-16deg',translate:'0 5px'},{rotate:'9deg',translate:'0 -5px'},{rotate:'-4deg'}],{duration:360})
 const pile=app.querySelector('.pile')?.getBoundingClientRect()
 let delay=0
 for(const el of app.querySelectorAll('.playing')){
  if(oldCards.has(el.dataset.a))continue
  const r=el.getBoundingClientRect(),dx=pile?pile.x-r.x:70,dy=pile?pile.y-r.y:35
  el.animate([{opacity:0,translate:dx+'px '+dy+'px',rotate:'64deg',scale:'.45 1'},{opacity:1,scale:'.12 1',offset:.34},{translate:'0 -5px',rotate:'-4deg',scale:'1',offset:.82},{translate:'0 0',rotate:'0deg'}],{duration:305/speed(),delay,fill:'backwards',easing:'ease-out'})
  sound('slide',delay/1000)
  delay+=52/speed()
 }
 const area=app.querySelector('.area')
 if(area.className!==oldScreen&&s.phase==='cash')area.querySelectorAll('.receipt p').forEach((el,i)=>{
  const wait=i*155/speed()
  el.style.animationDelay=wait+'ms';sound('coin',wait/1000)
 })
 if(area.className!==oldScreen&&s.phase==='shop')area.querySelectorAll('.tile').forEach((el,i)=>el.animate([{opacity:0,translate:'0 55px',rotate:'-17deg'},{opacity:1,translate:'0 -4px',rotate:'3deg',offset:.8},{translate:'0 0',rotate:'0deg'}],{duration:300/speed(),delay:i*65/speed(),fill:'backwards'}))
 if(s.phase==='pack'&&area.className!==oldScreen)openWrapper(area.querySelector('.choices'))
 if(s.phase==='play'&&s.blind===2&&area.className!==oldScreen){
  const banner=document.createElement('div')
  banner.className='boss-call';banner.textContent=rule()
  $('#stage').replaceChildren(banner);sound('boss')
  banner.animate([{opacity:0,scale:'.74'},{opacity:1,scale:'1.05',offset:.17},{opacity:1,scale:'1'}],{duration:750/speed()})
 }
 if(s.phase==='pack'&&area.className!==oldScreen)area.querySelectorAll('.choices .tile').forEach((el,i)=>el.animate([{opacity:0,transform:'perspective(520px) rotateY(90deg) translateY(25px)'},{opacity:1,transform:'none'}],{delay:(250+i*65)/speed(),duration:330/speed(),fill:'backwards'}))
 if(area&&area.className!==oldScreen)area.animate([{opacity:.25,translate:'0 13px'},{opacity:1,translate:'0 0'}],180)
}

function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;toastTimer=setTimeout(()=>$('#toast').textContent='',2300)}
function close(){if(modal.open)modal.close()}
function show(k,title,body){
 modal.dataset.panel=k
 modal.innerHTML='<header><h2 id="heading">'+title+'</h2>'+btn('close','×','close',false,'aria-label="닫기"')+'</header>'+body
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function usage(){
 const names={hands:'플레이한 족보',jokers:'라운드 시작 때 보유한 조커',decks:'덱별 플레이 라운드',tarot:'사용한 타로',planet:'사용한 행성',spectral:'사용한 유령',voucher:'교환한 바우처'}
 let html='<p>일반 런의 항목별 상위 10개입니다. 이번 업데이트부터 집계됩니다.</p>'
 for(const [t,title] of Object.entries(names)){
  const list=Object.entries(progress.usage?.[t]||{}).sort((a,b)=>b[1]-a[1])
  if(list.length)html+='<h3>'+title+'</h3>'+list.slice(0,10).map(([k,n])=>'<div class="level usage" style="--p:'+100*n/list[0][1]+'%"><b>'+(t==='hands'?D.hands[k][0]:t==='decks'?D.decks[k][0]:t==='jokers'?D.jokers[k][0]:label({t,k}))+'</b>'+fmt(n)+'회</div>').join('')
 }
 show('usage','사용 기록',btn('stats','통계로 돌아가기')+html)
}
function tagList(){
 return '<div class="tag-list">'+[s.doubles?'더블 ×'+s.doubles:'',s.invest?'투자 $'+s.invest:'',s.extra?'손 크기 +'+s.extra:'',...s.pending.concat(s.offerTags||[]).map(k=>D.tags[k][0])].filter(Boolean).map(x=>'<small>'+x+'</small>').join('')+'</div>'
}
function info(tab='hands'){
 const levels=D.hands.map((h,i)=>i>8&&!s.played[i]?'':'<div class="level"><div><b>'+h[0]+'</b> Lv.'+s.level[i]+' · '+s.played[i]+'회<small>'+h[6]+' / '+h[5]+'</small></div>'+bar(...S.base(s,i))+'</div>').reverse().join('')
 const vouchers=s.v.map(k=>'<div class="level mini-card">'+art({t:'voucher',k})+'<div><b>'+D.vouchers[k][0]+'</b><p>'+D.vouchers[k][1]+'</p></div></div>').join('')||'<p>아직 교환한 바우처가 없습니다.</p>'
 const blinds=[0,1,2].map(b=>'<div class="level">'+badge(b)+'<div><b>'+blindName(b)+'</b><small>'+(b===2?rule():D.tags[s.tags[b]][0]+' 태그 · '+D.tags[s.tags[b]][1])+'</small></div><strong>'+fmt(E.target(s,b))+'</strong></div>').join('')+tagList()
 const sources={tag:'궤도 태그',burnt:'불탄 조커',play:'핸드 플레이'}
 const change=([i,a,b])=>D.hands[i][0]+' Lv.'+a+' → '+b
 const history=(s.history||[]).slice().reverse().map(h=>{
  const what=h.t?label({t:h.t,k:h.k}):h.src==='play'?(h.levels.every(([,a,b])=>b>a)?'우주 조커':'팔 (보스)'):sources[h.src]||'효과'
  const detail=h.levels?.length===D.hands.length&&h.levels.every(([,a,b])=>b-a===1)?'모든 족보 레벨 +1':h.levels?.map(change).join(', ')||(h.t?desc({t:h.t,k:h.k}).split(' · 현재')[0]:'')
  return '<div class="level"><div><b>'+esc(what)+'</b><small>'+esc(detail)+'</small></div><small>앤티 '+h.ante+' · '+(h.round?'라운드 '+h.round:'첫 블라인드 전')+'</small></div>'
 }).join('')||'<p>이번 런에서 사용한 카드나 족보 레벨 변화가 아직 없습니다.</p>'
 const run=(s.challenge?challengeInfo(s.challenge):'<p>'+D.decks[s.deck][1]+'</p>')+'<p>'+E.difficulty.slice(0,s.stake+1).join(' · ')+'</p><p>최고 핸드 '+fmt(s.best)+' · 버린 카드 '+s.discards+'장 · 새로고침 '+(s.shopRolls||0)+'회</p>'+btn('collection','컬렉션')
 show('info','런 정보','<p>'+runName()+' · '+P.stakeNames[s.stake]+' '+tierBadge(s.stake)+' · 앤티 '+s.ante+'</p>'+row(...Object.entries({hands:'족보',history:'기록',blinds:'블라인드',vouchers:'바우처',run:'런'}).map(([k,l])=>btn('info '+k,l,tab===k?'blue':'')))+({hands:levels,history,blinds,vouchers,run})[tab])
}
function deckview(all=false){
 const playing=s.phase==='play',pool=playing&&!all?E.cards(s,s.pile):s.cards,left=new Set(pool.map(c=>c.id))
 const base=pool.filter(c=>c.e!=='stone'),aces=base.filter(c=>c.r===14).length,faces=base.filter(c=>c.r>10&&c.r<14).length
 const extra=[['강화',pool.filter(c=>c.e).length],['에디션',pool.filter(c=>c.ed).length],['봉인',pool.filter(c=>c.seal).length]].filter(([,n])=>n)
 const panel='<div class="deckpanel">'+back(s.deck)+'<div><b>'+(s.challenge?'챌린지 · '+esc(P.rules(s).name):D.decks[s.deck][0]+' 덱')+'</b><small>'+(s.challenge?'':esc(D.decks[s.deck][1]))+'</small><small class="stakeline">'+P.stakeNames[s.stake]+' 스테이크 '+tierBadge(s.stake)+'</small></div><div class="basecount"><span>A<b>'+aces+'</b></span><span>그림<b>'+faces+'</b></span><span>숫자<b>'+(base.length-aces-faces)+'</b></span>'+extra.map(([l,n])=>'<span>'+l+'<b>'+n+'</b></span>').join('')+'</div></div>'
 const grid=playing&&!all?s.cards:pool
 show('deckview','덱 보기 · '+(playing&&!all?'남은 '+pool.length+' / '+s.cards.length+'장':pool.length+'장'),(playing?row(btn('deckview','남은 카드',all?'':'blue'),btn('allcards','전체 덱',all?'blue':'')):'')+panel+
 '<div class="rank-grid">'+Array.from({length:13},(_,i)=>14-i).map(r=>'<span>'+D.rank(r)+'<b>'+pool.filter(c=>c.e!=='stone'&&c.r===r).length+'</b></span>').join('')+'</div>'+row(...[...D.suits].map((x,i)=>'<b>'+x+' '+pool.filter(c=>c.e!=='stone'&&c.s===i).length+'</b>'),'돌 '+pool.filter(c=>c.e==='stone').length)+
 (playing&&!all?'<small class="hint">흐린 카드는 이번 라운드에 이미 뽑았거나 쓴 카드입니다.</small>':'')+[0,1,2,3,4].map(i=>'<div class="inventory">'+grid.filter(c=>(c.e==='stone'?4:c.s)===i).sort((a,b)=>b.r-a.r).map(c=>btn('view '+c.id,card(c),'tile'+(left.has(c.id)?'':' drawn'))).join('')+'</div>').join(''))
}
// Profile screen: records on the left, completion bars on the right.
function completion(){
 const seen=progress.seen.length,all=Object.values(P.totals).reduce((a,b)=>a+b,0)
 const stickers=Object.values(progress.stickers).reduce((n,v)=>n+v+1,0),stickerAll=keys(D.jokers).length*8
 const deckWins=Object.values(progress.stakes).reduce((n,v)=>n+v+1,0),deckAll=P.deckOrder.length*8
 const rows=[['컬렉션',seen,all],['챌린지',progress.cleared.length,20],['조커 스티커',stickers,stickerAll],['덱 스테이크 승리',deckWins,deckAll]]
 const total=rows.reduce((n,[,a,b])=>n+a/b,0)/rows.length
 return [['진행 내용',total],...rows.map(([l,a,b])=>[l,a/b,a+'/'+b])]
}
function statsScreen(){
 const hands=Object.entries(progress.usage?.hands||{}).sort((a,b)=>b[1]-a[1])[0]
 const rec=[['베스트 핸드',fmt(stats.best),'best'],['최고 라운드',stats.round||0],['최고 앤티',stats.ante],['가장 많이 플레이한 족보',hands?D.hands[hands[0]][0]+' <small>('+fmt(hands[1])+')</small>':'–'],['최고 금액','$'+(stats.money||0),'gold'],['최다 연승',(progress.bestStreak||0)+' <small>(현재 '+(progress.streak||0)+')</small>']]
 show('stats','통계','<div class="profile"><div class="records">'+rec.map(([l,v,c])=>'<div class="rec"><span>'+l+'</span><b class="'+(c||'')+'">'+v+'</b></div>').join('')+'</div><div class="bars">'+completion().map(([l,f,t])=>'<div class="bar"><span>'+l+'</span><i style="--f:'+Math.min(100,f*100).toFixed(1)+'%"><b>'+Math.floor(f*100)+'%'+(t?' <small>('+t+')</small>':'')+'</b></i></div>').join('')+btn('usage','카드 통계','red wide')+'</div></div>'+
  row(btn('progress','해금 현황','green'),btn('awards','업적 '+progress.awards.length+'/31','orange'))+
  '<p>일반 런 시작 '+stats.runs+'회　승리 '+stats.wins+'회　카드 플레이 '+fmt(progress.counts.played||0)+'장　버리기 '+fmt(progress.counts.discarded||0)+'장　획득한 조커 '+stats.found.length+' / '+keys(D.jokers).length+'</p>'+
  keys(stats.winsByDeck).map(d=>'<small class="deckwin">'+D.decks[d][0]+' 덱 '+stats.winsByDeck[d]+'승</small>').join(' ')+
  ((stats.recent||[]).length?'<h3>최근 해금</h3>'+stats.recent.slice(0,8).map(x=>'<p>'+esc(x)+'</p>').join(''):'')+
  '<small class="hint">최고 라운드·최고 금액은 이번 업데이트부터 기록됩니다.</small>')
}
const awardIcons=['','4','8','★','♦','♠','♛','🂠','♻','$','✱','⏱','✎','◇','♔','↑','1만','100만','1억','−','+','⟳','⚑','⚑','☄','◎','✦','☽','✉','▦','♛','◆']
function awardsScreen(){
 const at=progress.awardAt||{},n=progress.awards.length
 show('awards','업적　'+n+' / 31','<div class="bar"><span>달성</span><i style="--f:'+(n/31*100).toFixed(1)+'%"><b>'+Math.floor(n/31*100)+'%</b></i></div><div class="awardgrid">'+P.awards.slice(1).map((name,i)=>{const id=i+1,done=progress.awards.includes(id),d=at[id]
  return '<div class="award'+(done?' done':'')+'"><span class="medal">'+(done?esc(awardIcons[id]||'★'):'?')+'</span><b>'+esc(name)+'</b><small>'+(done?(d?new Date(d).toLocaleDateString('ko-KR')+' 달성':'달성'):'미달성')+'</small></div>'}).join('')+'</div>'+btn('stats','통계로 돌아가기'))
}
// Tap a collection entry: big art, rarity, effect, price, sticker and unlock.
function collectionDetail(t,k,big){
 const a={t,k:t==='planet'?+k:k,big:+big||0},j=t==='joker'?D.jokers[k]:null
 const locked=P.lock(progress,t,a.k),seen=progress.seen.includes(t+'/'+a.k+(t==='pack'?a.big:''))
 let html='<div class="large">'+art(a)+(j?stickerMark(k):'')+'</div>'+rarity(a)+'<p>'+esc(desc(a))+'</p>'
 if(j)html+='<div class="guide moredetail"><h3>가격</h3><p>상점 기본 가격 $'+j[2]+' · 판매 시 약 $'+Math.max(1,Math.floor(j[2]/2))+'</p><h3>스티커</h3><p>'+stickerText(k)+'</p><p class="scorenote">스티커는 이 조커를 가진 채 런에서 승리하면 그 판의 스테이크 색으로 붙습니다. 8개 스테이크 모두 모으면 조커 스티커 진행률이 올라갑니다.</p><h3>에디션</h3><p>'+Object.values(D.editions).join('<br>')+'</p><p class="scorenote">조커의 네거티브는 조커 칸 +1, 플레잉 카드·소모품의 네거티브는 소모품 칸 +1입니다.</p></div>'
 const more_=more({t,k:a.k});if(more_)html+='<div class="guide moredetail">'+more_+'</div>'
 if(locked)html+='<p class="gold lockline">'+lockIcon+'잠김 · '+esc(P.hint(progress,t,a.k))+'</p>'
 else if(!seen)html+='<p>아직 발견하지 않았습니다. 일반 런에서 얻거나 사용하면 컬렉션에 기록됩니다.</p>'
 show('cdetail',label(a),html+btn('collection','컬렉션으로 돌아가기','blue wide'))
}
function catalog(){
 const entries=keys(catalogs[collection]).flatMap(k=>collection==='pack'?[0,1,2].map(big=>({t:collection,k,big})):[{t:collection,k:collection==='planet'?+k:k,big:0}])
 const known=a=>progress.seen.includes(a.t+'/'+a.k+(a.t==='pack'?a.big:''))
 const card=a=>{
  const locked=P.lock(progress,a.t,a.k)
  const sticker=a.t==='joker'?progress.stickers[a.k]:null
  if(locked)return '<div class="unknown locked-card"><div class="lockwrap">'+back('black')+lockMark()+'</div><p class="lockline">'+lockIcon+'잠김 · '+P.hint(progress,a.t,a.k)+'</p></div>'
  if(!known(a))return '<div class="unknown"><div class="lockwrap">'+back('blue')+'<span class="unseenmark">?</span></div><p>미발견</p></div>'
  return '<div>'+btn('cdetail '+a.t+' '+a.k+' '+(a.big||0),art(a)+(a.t==='joker'?stickerMark(a.k):''),'tile cdetail',false,'aria-label="'+esc(label(a))+' 자세히"')+rarity(a)+(sticker!=null?'<small class="gold">✓ '+P.stakeNames[sticker]+'</small>':'')+'<p>'+desc(a)+'</p></div>'
 }
 show('collection','컬렉션',row(...keys(types).filter(k=>catalogs[k]).map(k=>btn('cat '+k,types[k],k===collection?'orange':'')),btn('progress','해금 현황','green'))+
 '<p>'+types[collection]+' 발견 '+entries.filter(known).length+' / '+entries.length+'종</p><small>일반 런에서 획득하거나 사용하면 그림과 효과가 공개됩니다.</small><br><input type="search" id="query" aria-label="컬렉션 검색" placeholder="이름·효과·해금 조건 검색" value="'+esc(query)+'"><div class="catalog">'+entries.map(card).join('')+'</div>')
 filter()
}
function filter(){for(const el of document.querySelectorAll('.catalog>div'))el.hidden=!el.textContent.includes(query)}
const speed=()=>opt.speed??(opt.fast?4:1)
// Fullscreen and landscape lock need a tap each time the page opens. iPhone Safari
// supports neither, so the landscape choice falls back to a rotate prompt.
const fullscreenTarget=document.documentElement
const fullscreenSupported=()=>!!(fullscreenTarget.requestFullscreen||fullscreenTarget.webkitRequestFullscreen)
const fullscreenOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
async function enterFullscreen(){
 if(fullscreenOn()||!fullscreenSupported())return fullscreenOn()
 try{await (fullscreenTarget.requestFullscreen?fullscreenTarget.requestFullscreen({navigationUI:'hide'}):fullscreenTarget.webkitRequestFullscreen());return true}catch{return false}
}
function exitFullscreen(){if(fullscreenOn())(document.exitFullscreen||document.webkitExitFullscreen).call(document)?.catch?.(()=>{})}
async function lockLandscape(){
 const full=await enterFullscreen()
 try{await screen.orientation.lock('landscape');return true}catch{return full?'full':false}
}
const muted=()=>!opt.sound&&!opt.music
function quick(){
 const full=fullscreenOn(),turn=!!opt.landscape,mute=muted()
 return '<div class="quick">'+
  btn('quick full',(full?'⤡':'⛶')+'<span>'+(full?'창 모드':'전체 화면')+'</span>',full?'green':'',false,'aria-pressed="'+full+'" aria-label="'+(full?'전체 화면 끄기':'전체 화면')+'" title="전체 화면"')+
  btn('quick turn','⟲<span>'+(turn?'가로 끄기':'가로 모드')+'</span>',turn?'green':'',false,'aria-pressed="'+turn+'" aria-label="가로 모드 고정" title="가로 모드 고정"')+
  btn('quick explain','🧮<span>계산 설명</span>',opt.explain?'green':'',false,'aria-pressed="'+!!opt.explain+'" aria-label="핸드마다 계산 설명" title="핸드를 낼 때마다 점수 계산 과정을 보여 주고 닫을 때까지 기다립니다"')+
  btn('quick mute',(mute?'🔇':'🔊')+'<span>'+(mute?'소리 켜기':'소리 끄기')+'</span>',mute?'':'green',false,'aria-pressed="'+!mute+'" aria-label="'+(mute?'소리 켜기':'소리 끄기')+'" title="효과음·음악 (음량은 설정)"')+
  '</div>'
}
function screenButtons(){
 return btn('fullscreen','전체 화면　'+(fullscreenOn()?'켜짐':fullscreenSupported()?'꺼짐':'미지원'),'wide '+(fullscreenOn()?'green':''),false,'aria-pressed="'+fullscreenOn()+'"')+
  btn('landscape','가로 모드 고정　'+(opt.landscape?'켜짐':'꺼짐'),'wide '+(opt.landscape?'green':''),false,'aria-pressed="'+!!opt.landscape+'"')
}
// Pack picks are kept on this device (last 200) so a card that seems to vanish
// can be checked later: what was offered, what was picked, and where it went.
const PACKLOG='__balatro-packlog'
// Problem reports: the last 60 taps and the last 10 errors stay on this device.
// 문제 신고 copies them with the whole run, so a pasted report can be replayed
// as it was instead of guessed from a screenshot.
const TRAIL='__balatro-trail'
const trailData=(()=>{try{return JSON.parse(localStorage.getItem(TRAIL))||{taps:[],errors:[]}}catch{return {taps:[],errors:[]}}})()
const keepTrail=()=>{try{localStorage.setItem(TRAIL,JSON.stringify(trailData))}catch{}}
function trail(command){
 if(['report','copyreport'].includes(command))return
 trailData.taps.push([new Date().toISOString().slice(11,19),command,s&&!home?s.phase+' a'+s.ante+' r'+s.round+' $'+s.money:'home'])
 trailData.taps=trailData.taps.slice(-60);keepTrail()
}
function trailError(message,where){
 trailData.errors.push([new Date().toISOString(),String(message).slice(0,300),String(where||'').slice(0,200)])
 trailData.errors=trailData.errors.slice(-10);keepTrail()
}
addEventListener('error',e=>trailError(e.message,(e.filename||'').split('/').pop()+':'+e.lineno))
addEventListener('unhandledrejection',e=>trailError(e.reason?.message||e.reason,'promise'))
function reportView(){
 show('report','문제 신고','<p>무슨 일이 있었는지 짧게 적고 <b>신고 내용 복사</b>를 누르세요. 복사된 내용을 채팅에 붙여 넣어 보내 주시면, 지금 판의 상태와 최근 조작 기록으로 같은 상황을 다시 만들어 확인합니다.</p>'+
  '<textarea id="reportText" rows="4" maxlength="600" placeholder="예) 광대 팩에서 조커를 골랐는데 조커 칸에 안 들어오고 사라졌어요"></textarea>'+
  btn('copyreport','신고 내용 복사','blue wide')+'<p class="hint">담기는 것: 설명, 게임 버전, 기기 화면 크기, 지금 판의 상태(덱·조커·돈·시드), 최근 조작 60개, 오류 기록, 팩 선택 기록. 계정 정보와 비밀번호는 담기지 않습니다.</p><textarea id="reportOut" rows="5" readonly hidden></textarea>')
}
function reportText(){
 const said=($('#reportText')?.value||'').trim()||'(설명 없음)'
 const ver=(import.meta.url.split('?')[1]||'').replace('v=','')
 const portrait=matchMedia('(orientation: portrait)').matches
 const r=s&&!home?s:null
 const head=['[발라트로 문제 신고]','설명: '+said,'시각: '+new Date().toLocaleString('ko-KR'),'버전: '+ver,
  '기기: '+innerWidth+'×'+innerHeight+' · '+(portrait?'세로':'가로')+' · dpr '+devicePixelRatio+' · '+navigator.userAgent,
  r?'판: 앤티 '+r.ante+' · 라운드 '+r.round+' · 단계 '+r.phase+' · 시드 '+r.seed+' · 덱 '+r.deck+' · 스테이크 '+r.stake+' · $'+r.money+' · 조커 '+r.j.map(j=>label(j)).join(', '):'판: 진행 중인 런 없음(메인 화면)',
  '최근 조작: '+trailData.taps.slice(-12).map(t=>t[1]).join(' > '),
  '오류: '+(trailData.errors.length?trailData.errors.slice(-3).map(e=>e[1]).join(' / '):'없음')]
 const data={v:ver,run:r,sel,packIndex,taps:trailData.taps,errors:trailData.errors,packs:packLog().slice(-20),opt}
 return head.join('\n')+'\n--- DATA ---\n'+JSON.stringify(data)
}
function copyReport(){
 const text=reportText(),out=$('#reportOut')
 const fallback=()=>{if(out){out.hidden=false;out.value=text;out.focus();out.select()}toast('자동 복사가 막혔어요. 아래 칸을 길게 눌러 전체 선택 후 복사해 주세요.')}
 if(!navigator.clipboard?.writeText)return fallback()
 navigator.clipboard.writeText(text).then(()=>{toast('신고 내용을 복사했어요. 채팅에 붙여 넣어 주세요. ('+Math.round(text.length/1024)+'KB)');if(out){out.hidden=false;out.value=text}},fallback)
}
function packLog(){try{return JSON.parse(localStorage.getItem(PACKLOG))||[]}catch{return []}}
function packLogStart(a){
 if(!s?.pack)return null
 const p=s.pack,c=a==='take'?p.choices[packIndex]:null
 return {at:new Date().toISOString(),seed:s.seed,ante:s.ante,round:s.round,pack:p.k+(p.big?'-'+['','jumbo','mega'][p.big]:''),offered:p.choices.map(x=>x.t+':'+label(x)+(x.ed?'/'+x.ed:'')),action:a,picked:c?c.t+':'+label(c)+(c.ed?'/'+c.ed:''):null,name:c?label(c):null,ref:c,before:{jokers:s.j.length,slots:S.slots(s),items:s.items.length,cap:E.capacity(s),deck:s.cards.length}}
}
function packLogEnd(e){
 if(!e)return
 const c=e.ref;delete e.ref
 e.after={jokers:s.j.length,slots:S.slots(s),items:s.items.length,cap:E.capacity(s),deck:s.cards.length,phase:s.phase}
 const stillOffered=!!s.pack?.choices.includes(c)
 e.result=e.action==='pass'?'skipped':stillOffered?'blocked':c.t==='joker'?(s.j.includes(c)?'joker-added':'MISSING'):c.t==='card'?(e.after.deck>e.before.deck?'card-added':'MISSING'):'used'
 const log=packLog();log.push(e)
 try{localStorage.setItem(PACKLOG,JSON.stringify(log.slice(-200)))}catch{}
 if(e.result==='MISSING')console.warn('pack pick missing',e)
}
function packLogView(){
 const log=packLog().slice(-40).reverse(),word={'joker-added':'조커 칸에 들어감','card-added':'덱에 추가','used':'사용됨','skipped':'팩 건너뜀','blocked':'칸이 없어 못 가져감','MISSING':'⚠ 사라짐'}
 show('packlog','팩 선택 기록','<p class="hint">이 기기에서 최근 200번까지 저장됩니다. 문제가 생기면 복사해서 보내 주세요.</p>'+row(btn('copypacklog','기록 복사','blue'),btn('options','설정으로'))+
  (log.length?log.map(e=>'<div class="level'+(e.result==='MISSING'?' lockedrow':'')+'"><b>'+esc(new Date(e.at).toLocaleString('ko-KR'))+' · 앤티 '+e.ante+'</b><small>'+esc((D.packs[e.pack.split('-')[0]]||e.pack)+' 팩 · '+(e.name||'선택 없음')+' → '+(word[e.result]||e.result)+' · 조커 '+e.before.jokers+'→'+e.after.jokers+'/'+e.after.slots)+'</small></div>').join(''):'<p>아직 기록이 없습니다.</p>'))
}
function options(){
 show('options','설정','<div class="controls"><label>게임 속도 <select id="speed">'+[.5,1,1.5,2,4].map(v=>'<option value="'+v+'" '+(v===speed()?'selected':'')+'>'+v+'×</option>').join('')+'</select></label><label>점수 상자 <select id="scoreTag">'+[['stay','카드 아래 표시'],['brief','잠깐 표시 (기본)'],['off','끄기 (숫자만 떠오름)']].map(([v,l])=>'<option value="'+v+'" '+(opt.scoreTag===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>잠깐 표시 시간 <select id="scoreTagSec">'+[.5,1,2,3,4,5].map(v=>'<option value="'+v+'" '+(opt.scoreTagSec===v?'selected':'')+'>'+v+'초'+(v===1?' (기본)':'')+'</option>').join('')+'</select></label>'+['music','sound'].map(k=>'<label>'+(k==='music'?'음악':'효과음')+' 음량 <input type="range" min="0" max="100" id="'+k+'Volume" value="'+(opt[k+'Volume']??80)+'"></label>').join('')+'</div>'+Object.entries({story:'스토리 대화',explain:'핸드마다 계산 설명',sound:'효과음',music:'배경 음악',crt:'브라운관 효과',quiet:'움직임 줄이기',contrast:'무늬별 색상'}).map(([k,l])=>btn('opt '+k,l+'　'+(opt[k]?'켜짐':'꺼짐'),'wide '+(opt[k]?'green':''),false,'aria-pressed="'+opt[k]+'"')).join('')+
 screenButtons()+(!home?btn('home','저장하고 메인 메뉴로','orange wide'):'')+'<p>'+indicator()+'</p>'+
 (storage.file?'':row(btn('account',storage.owner?'계정 관리':'로그인 · 아이디 만들기'),storage.owner?btn('sync','지금 동기화','blue'):'')+
 '<p>로그인하면 런, 해금, 통계와 설정이 자동 저장됩니다. 다른 기기에서 이어하려면 서버 저장 완료를 확인하세요.</p>')+
 (storage.backup?btn('backup','이전 기록 복구'):'')+
 btn('report','문제 신고','wide red')+btn('packlog','팩 선택 기록 보기','wide')+'<section class="reset-panel"><h3>발라트로 진행 기록</h3><p>해금과 통계를 남기고 한 판만 다시 하려면 플레이에서 새 런을 시작하세요.</p>'+btn('setup','새 런 설정','blue')+btn('askReset','발라트로 기록 초기화')+(storage.resetBackup?btn('askUndo','초기화 전 기록 복구','orange'):'')+'</section><a href="index.html#roguelike">보드게임 테이블로 돌아가기</a>')
}
// The long form of a Tarot, Spectral or Planet: what it does, how to use it,
// what is selected right now, and a tip. Empty for other cards.
const enhanceOf={lucky:'lucky',empress:'mult',hier:'bonus',lovers:'wild',chariot:'steel',justice:'glass',devil:'gold',tower:'stone'}
// Vouchers and Jokers always say how long they last; a few Jokers whose
// timing or limits are easy to misread get a longer note from balatro-help.
const runNow=()=>s&&!home&&s.phase!=='lost'&&s.phase!=='won'
// Two-step vouchers: step 1 must be bought before step 2 can show up in a
// later Ante's shop. Drawn as two linked cards with where the run stands.
function voucherChain(k){
 const base=k.replace(/2$/,''),top=base+'2'
 if(!D.vouchers[top])return ''
 const own1=!!s&&!home&&s.v.includes(base),own2=!!s&&!home&&s.v.includes(top),inRun=!!s&&!home
 const box=(key,step,state,cls)=>'<div class="vstep '+cls+(key===k?' here':'')+'"><small>'+step+'</small><div class="vart">'+art({t:'voucher',k:key})+'</div><b>'+esc(D.vouchers[key][0])+'</b><span>'+esc(D.vouchers[key][1])+'</span><em>'+state+'</em></div>'
 const s1=own1?'✓ 보유':inRun?'아직 안 삼':'1단계',s2=own2?'✓ 보유':own1?'열림 · 다음 앤티부터 등장 가능':inRun?'🔒 1단계를 사야 열림':'1단계를 산 뒤 등장'
 return '<h3>2단계 바우처</h3><div class="vchain">'+box(base,'1단계',s1,own1?'owned':'')+'<i class="varrow" aria-hidden="true">→</i>'+box(top,'2단계',s2,own2?'owned':own1?'open':'locked')+'</div>'+
  '<p class="scorenote">1단계를 사야 2단계가 상점 바우처 자리에 나올 수 있습니다. 바우처 자리는 앤티마다 1장이고 무작위라, 2단계가 바로 다음 앤티에 나온다는 보장은 없습니다.</p>'
}
function lasting(a){
 if(a.t==='voucher'){
  let now=''
  if(runNow()){
   const k=a.k.replace(/2$/,'')
   if(k==='size')now='지금 손 크기 '+E.size(s)+'장'
   else if(k==='blank')now='지금 조커 칸 '+S.slots(s)+'칸'
   else if(k==='crystal')now='지금 소모품 칸 '+E.capacity(s)+'칸'
   else if(k==='sale')now='지금 할인 '+[0,25,50][['sale','sale2'].filter(x=>s.v.includes(x)).length]+'%'
  }
  const up=!a.k.endsWith('2')&&D.vouchers[a.k+'2']
  return (a.k==='blank'?'<p class="packfull">주의: 공백은 사도 바로 생기는 효과가 없습니다. 조커 칸 +1은 다음 단계인 반물질의 효과입니다.</p>':'')+'<h3>효과</h3><p>'+esc(H.vouchers[a.k]||'')+'</p>'+(now?'<p class="scoretip">'+esc(now)+'</p>':'')+voucherChain(a.k)+
   '<h3>적용 기간</h3><p>교환한 순간부터 <b>이번 런이 끝날 때까지</b> 계속 적용됩니다. 라운드나 앤티가 바뀌어도 사라지지 않고, 되팔 수 없습니다. 새 런을 시작하면 처음부터입니다.</p><p class="scorenote">바우처는 앤티마다 상점에 1장 나옵니다. 사지 않으면 다음 보스를 이긴 뒤 다른 바우처로 바뀝니다.</p>'
 }
 if(a.t==='joker')return (H.jokers[a.k]?'<h3>자세히</h3><p>'+esc(H.jokers[a.k])+'</p>':'')+
  '<h3>적용 기간</h3><p>이 조커를 조커 칸에 가지고 있는 동안 매 라운드 적용됩니다. 팔거나 없어지면 효과도 사라집니다.'+(H.jokers[a.k]?'':' 라운드나 앤티가 바뀌어도 그대로입니다.')+'</p>'
 return ''
}
function more(a){
 if(a&&(a.t==='voucher'||a.t==='joker'))return lasting(a)
 if(!a||!s)return ''
 if(a.t==='planet'){
  const k=a.k,[c0,m0]=S.base(s,k),[c1,m1]=S.base({...s,level:{...s.level,[k]:s.level[k]+1}},k)
  return '<h3>효과</h3><p>'+esc(D.hands[k][0])+' 족보의 레벨이 1 오릅니다. 이번 런 동안 영구히 적용됩니다.</p><p class="scoretip">Lv.'+s.level[k]+' → Lv.'+(s.level[k]+1)+' · 칩 '+c0+' → <b>'+c1+'</b> · 배수 '+m0+' → <b>'+m1+'</b></p><h3>팁</h3><p>지금까지 '+esc(D.hands[k][0])+'을(를) '+(s.played?.[k]||0)+'번 냈습니다. 자주 내는 족보의 행성이 가장 효과적입니다.</p>'
 }
 const text=a.t==='tarot'?H.tarot[a.k]:a.t==='spectral'?H.spectral[a.k]:null
 if(!text)return ''
 const need=(a.t==='tarot'?D.tarot:D.spectral)[a.k]?.[2],chosen=s.hand.filter(id=>sel.includes(id))
 let html='<h3>효과</h3><p>'+esc(text[0])+'</p>'
 const e=enhanceOf[a.k];if(e&&cardTips[e])html+='<p class="scorenote">'+esc(cardTips[e])+'</p>'
 html+='<h3>사용 방법</h3><p>'+esc(text[1])+'</p>'
 if(need)html+='<p class="scoretip">대상 카드: 최대 '+need+'장 · 지금 선택 <b>'+chosen.length+'장</b>'+(chosen.length?' ('+E.cards(s,chosen).map(c=>label({...c,t:'card'})).join(' ')+')':'')+(chosen.length>need?' · 너무 많아요':!chosen.length?' · 아래 손패에서 먼저 고르세요':'')+'</p>'
 html+='<h3>팁</h3><p>'+esc(text[2])+'</p>'
 return html
}
function moreInfo(i){
 if(s.phase==='pack'&&i<0){
  const p=s.pack
  return show('more',D.packs[p.k]+' 팩 설명','<div class="guide moredetail"><p>'+esc(H.packs[p.k]||'')+'</p><h3>이번 팩의 카드</h3>'+p.choices.map((c,n)=>'<div class="level"><b>'+esc(label(c))+'</b><small>'+esc(desc(c))+'</small>'+(more(c)?btn('more '+n,'자세히','moreinfo'):'')+'</div>').join('')+'<p class="scorenote">고르지 않은 카드는 사라집니다. 아무것도 쓰지 않으려면 팩 건너뛰기를 누르세요.</p></div>'+btn('close','닫기','blue wide'))
 }
 const a=s.pack?.choices[i]
 if(!a)return
 show('more',label(a),'<div class="large">'+art(a)+'</div><p>'+esc(desc(a))+'</p><div class="guide moredetail">'+more(a)+'</div>'+btn('close','닫기','blue wide'))
}
function inspect(g,i){
 if(g==='choices'){packIndex=i;save();render();return}
 const a=g==='voucher'?{t:g,k:s.voucher}:s[g][i];detail={g,i}
 const hidden=g==='j'&&s.phase==='play'&&S.active(s)==='amber'
 let actions=''
 if(g==='j'||g==='items'){
  if(g==='j')actions=row(btn('shift -1','← 왼쪽','',!i||a.pinned||s.j[i-1]?.pinned),btn('shift 1','오른쪽 →','',a.pinned||i===s.j.length-1))+btn('scorehelp','순서에 따라 점수가 어떻게 바뀌나요?','wide')
  else actions=row(btn('shift -1','← 왼쪽','',!i),btn('shift 1','오른쪽 →','',i===s.items.length-1))+btn('use','사용','blue',['cash','won','lost'].includes(s.phase)||!E.usable(s,a,sel,true))
  actions+=btn('sell','판매 '+money(E.sellPrice(s,a)),'red',a.eternal||['cash','won','lost'].includes(s.phase))
 }else{
  const p=E.price(s,a),ok=E.afford(s,p)
  actions=btn('buy',(a.t==='pack'?'개봉':a.t==='voucher'?'교환':'구매')+' '+priceTag(a),'green',!ok||!E.room(s,a))
  if(['planet','tarot','spectral'].includes(a.t))actions+=btn('buyuse','구매 후 사용 '+money(p),'blue',!ok||!E.usable(s,a,sel))
  if(a.t==='pack'&&a.k==='buffoon'&&s.j.length>=S.slots(s))actions+='<p class="packfull">조커 칸이 가득 찼어요. 팩을 열어도 조커를 받으려면 먼저 하나를 판매해야 합니다.</p>'
  // Interest in plain words: what is left, what the round-end interest becomes, and how much can be spent without losing any.
  if(ok){const now=E.baseInterest(s),after=E.baseInterest(s,s.money-p),free=s.money-5*now
   actions+='<p data-budget>사면 남는 돈 '+money(s.money-p)+(after<now?'<br><b class="warn">다음 라운드가 끝날 때 받는 이자가 '+money(now)+' → '+money(after)+'로 줄어요</b>':now?'<br>다음 라운드 끝 이자 '+money(now)+'는 그대로':'')+(now||after?'<br><small>라운드가 끝날 때 남은 돈 $5마다 이자 $1을 받아요</small>':'')+'</p>'}
  if(!ok)actions+='<p>자금이 부족합니다.</p>'
  else if(!E.room(s,a))actions+='<p>'+(a.t==='joker'?'조커 칸이 가득 찼어요. 먼저 조커 하나를 판매하세요.':a.t==='card'?'덱에 넣을 수 없어요.':'소모품 칸이 가득 찼어요. 먼저 하나를 쓰거나 판매하세요.')+'</p>'
 }
 show('inspect',hidden?'뒤집힌 조커':label(a),'<div class="large">'+(hidden?back(s.deck):art(a))+'</div>'+(hidden?'':rarity(a))+'<p>'+(hidden?'이번 보스가 조커를 섞고 뒤집었습니다.':desc(a))+'</p>'+(!hidden&&more(a)?'<div class="guide moredetail">'+more(a)+'</div>':'')+row(actions))
}
// New unlocks: a card turns over in its own window, one at a time.
function unlockSet(){
 return new Set([...progress.unlocked,...P.deckOrder.filter(d=>!P.deckLock(progress,d)).map(d=>'deck/'+d),...progress.awards.map(id=>'award/'+id)])
}
let knownUnlocks=unlockSet(),reveals=[]
const revealBox=document.createElement('dialog')
revealBox.className='reveal-box';revealBox.setAttribute('aria-labelledby','revealTitle');document.body.append(revealBox)
revealBox.addEventListener('cancel',e=>{e.preventDefault();nextReveal(true)})
revealBox.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;if(b.dataset.r==='all')reveals=[];nextReveal(true)})
function nextReveal(force=false){
 if(busy){if(reveals.length&&!revealBox.open)setTimeout(nextReveal,500);return}
 if(revealBox.open&&!force)return
 if(!reveals.length){if(revealBox.open)revealBox.close();return}
 const id=reveals.shift(),[t,k]=id.split('/'),left=reveals.length
 let face,kind,name,text,after
 if(t==='award'){const n=+k;kind='업적 달성!';name=P.awards[n];face='<span class="medalbig">'+esc(awardIcons[n]||'★')+'</span>';text='통계 › 업적에서 달성 날짜와 함께 볼 수 있어요.'}
 else if(t==='upgrade'){const base=k.replace(/2$/,'');kind='2단계 바우처가 열렸어요!';name=D.vouchers[k][0];face=art({t:'voucher',k});text=D.vouchers[base][0]+'을(를) 샀기 때문에 이제 '+D.vouchers[k][0]+'('+D.vouchers[k][1]+')이(가) 상점에 나올 수 있어요.';after='다음 앤티부터 상점 바우처 자리에 나올 수 있어요. 무작위라 바로 안 나올 수도 있어요.'}
 else if(t==='deck'){kind='새 덱 해금!';name=D.decks[k][0]+' 덱';face=back(k);text=D.decks[k][1];after='새 런에서 고를 수 있어요.'}
 else{const a={t,k:t==='planet'?+k:k};kind=t==='joker'?'새 조커 해금!':'새 바우처 해금!';name=label(a);face=art(a);text=desc(a);after='다음 런부터 '+(t==='joker'?'상점과 팩':'상점')+'에 나올 수 있어요.'}
 revealBox.innerHTML='<div class="rays"></div><small class="kind">'+kind+(left?' <i>+'+left+'</i>':'')+'</small><div class="flip"><div class="front">'+back(s?.deck||'red')+'</div><div class="backface">'+face+'</div></div>'+
  '<h2 id="revealTitle">'+esc(name)+'</h2><p>'+esc(text)+'</p>'+(after?'<small class="hint">'+after+'</small>':'')+
  '<div class="row">'+(left?'<button data-r="all" class="">모두 넘기기</button>':'')+'<button data-r="next" class="blue">'+(left?'다음 ›':'확인')+'</button></div>'
 if(!revealBox.open)revealBox.showModal()
 revealBox.classList.remove('go');void revealBox.offsetWidth;revealBox.classList.add('go')
 sound('pack');setTimeout(()=>{if(revealBox.open){sound('magic');burst(revealBox.querySelector('.flip'),t==='award'?'#ffcd45':'#9cf0d8',22)}},opt.quiet?0:650)
}
function update(){
 if(!s)return
 sel=sel.filter(id=>s.hand.includes(id))
 if(s.phase==='play'&&s.forced!=null&&!sel.includes(s.forced))sel=[s.forced,...sel].slice(0,5)
 if(P.ordinary(s)){
 stats.best=Math.max(stats.best,s.best);stats.ante=Math.max(stats.ante,s.ante);stats.round=Math.max(stats.round||0,s.round||0);stats.money=Math.max(stats.money||0,s.money||0)
 for(const j of s.j)if(!stats.found.includes(j.k))stats.found.push(j.k)
 if(s.phase==='won'&&!s.recorded){stats.wins++;stats.winsByDeck[s.deck]=(stats.winsByDeck[s.deck]||0)+1;s.recorded=true}
 }
 const now=unlockSet(),fresh=[...now].filter(x=>!knownUnlocks.has(x))
 knownUnlocks=now
 const revealing=fresh.length>0&&fresh.length<=8
 if(revealing)reveals.push(...fresh)
 if(progress.notices.length){
  const messages=progress.notices.splice(0)
  stats.recent=[...messages,...(stats.recent||[])].slice(0,30)
  if(s)(s.gains??=[]).push(...messages)
  // Unlocks get their own reveal; only the rest (stakes, challenges) toast.
  const rest=revealing?messages.filter(m=>!m.startsWith('업적 · ')&&!(m.endsWith(' 해금')&&!/스테이크|챌린지/.test(m))):messages
  if(rest.length)toast(rest.slice(0,3).join(' · ')+(rest.length>3?' 외 '+(rest.length-3)+'개':''))
 }
 if(reveals.length)setTimeout(nextReveal,450)
 if(s.notice){toast(s.notice);s.notice=''}
 save()
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function openWrapper(el){
 const r=el.getBoundingClientRect()
 for(const top of [true,false]){
  const part=document.createElement('div')
  part.className='torn-pack';part.setAttribute('aria-hidden','true')
  part.innerHTML=art({t:'pack',k:s.pack.k,big:s.pack.big})
  part.style.left=r.x+r.width/2+'px';part.style.top=r.y+r.height/2+'px'
  part.style.clipPath=top?'polygon(0 0,100% 0,100% 42%,72% 49%,58% 43%,34% 53%,0 47%)':'polygon(0 47%,34% 53%,58% 43%,72% 49%,100% 42%,100% 100%,0 100%)'
  document.body.append(part)
  part.animate([{scale:'.65',rotate:'-12deg'},{scale:'1.08',rotate:'4deg',offset:.32},{translate:top?'55px -95px':'-30px 90px',rotate:top?'32deg':'-18deg',opacity:0}],{duration:540/speed(),easing:'ease-in'}).finished.finally(()=>part.remove())
 }
 setTimeout(()=>{if(el.isConnected)burst(el,'#ffca59',38)},185/speed())
}
function sweep(ids){
 if(opt.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const pile=$('.pile')?.getBoundingClientRect()
 for(const [i,id] of ids.entries()){
  const el=$('[data-a="select '+id+'"]')
  if(!el)continue
  const r=el.getBoundingClientRect(),ghost=document.createElement('div')
  ghost.className='swept';ghost.setAttribute('aria-hidden','true');ghost.innerHTML=el.innerHTML
  ghost.style.cssText='left:'+r.x+'px;top:'+r.y+'px;--cw:'+r.width+'px'
  document.body.append(ghost)
  ghost.animate([{opacity:1},{translate:((pile?.x??innerWidth)-r.x)+'px '+((pile?.y??innerHeight)-r.y)+'px',rotate:'64deg',scale:'.4',opacity:0}],{duration:280/speed(),delay:i*32/speed(),fill:'forwards',easing:'ease-in'}).finished.finally(()=>ghost.remove())
 }
}
function burst(el,color,n){
 if(!el)return
 const r=el.getBoundingClientRect()
 for(let i=0;i<n;i++){
  const a=i*2.4,d=36+(i*41%110),p=document.createElement('i')
  p.className='spark';p.style.cssText='left:'+(r.x+r.width/2)+'px;top:'+(r.y+r.height/2)+'px;background:'+(i%3?color:'#fff')
  document.body.append(p)
  p.animate([{scale:0},{opacity:1,scale:1,offset:.2},{translate:Math.cos(a)*d+'px '+(Math.sin(a)*d+42)+'px',rotate:i*37+'deg',opacity:0,scale:.25}],{duration:(410+i%6*60)/speed(),easing:'ease-out'}).finished.finally(()=>p.remove())
 }
}
// Score boxes: when a card or Joker scores, a coloured box under it says what
// changed ("×3 배수", "+4 배수", "+30 칩"). "잠깐 표시" (default) removes it after
// the chosen 0.5–5 s; "카드 아래 표시" keeps it until the hand is tallied; "끄기"
// keeps the old floating numbers. A box wider than its card (narrow portrait
// Jokers) wraps to two lines in a smaller font so neighbours do not overlap.
const tags=new Map()
function clearTags(all=true){for(const [el,t] of tags)if(all||!t.keep){clearTimeout(t.timer);t.remove();tags.delete(el)}}
function scoreTag(el,x){
 const text=x.again?'다시!':[x.dc&&'+'+fmt(x.dc)+' 칩',x.dm&&(x.dm>0?'+':'')+fmt(x.dm)+' 배수',x.x>1&&'×'+fmt(x.x)+' 배수',x.cash&&'+$'+x.cash].filter(Boolean).join(' · ')
 if(!el||!text)return false
 const kind=x.again?'again':x.x>1?'times':x.dm?'mult':x.cash?'cash':'chips',box=el.getBoundingClientRect()
 let tag=tags.get(el)
 if(!tag){tag=document.createElement('span');tag.setAttribute('aria-hidden','true');document.body.append(tag);tags.set(el,tag)}
 tag.className='score-tag '+kind;tag.textContent=text;tag.style.width='';tag.style.fontSize=''
 // Landscape (room to spare): one line, the card's width, font shrunk to fit, as in the original.
 if(innerWidth>innerHeight&&tag.offsetWidth>box.width+2){
  tag.classList.add('fit');tag.style.width=Math.max(40,box.width)+'px'
  for(let fs=12;fs>=8.5&&tag.scrollWidth>tag.clientWidth;fs-=.5)tag.style.fontSize=fs+'px'
 }else if(tag.offsetWidth>box.width+6){
  tag.classList.add('tight');tag.style.width=Math.max(34,box.width+4)+'px'
  tag.innerHTML=text.split(' · ').map(p=>{const i=p.lastIndexOf(' ');return '<span>'+(i>0?'<b>'+esc(p.slice(0,i))+'</b> '+esc(p.slice(i+1)):'<b>'+esc(p)+'</b>')+'</span>'}).join('')
 }
 const w=tag.offsetWidth,h=tag.offsetHeight
 tag.style.left=Math.max(4,Math.min(innerWidth-w-4,box.left+box.width/2-w/2))+'px'
 tag.style.top=Math.min(innerHeight-h-4,box.bottom+4)+'px'
 tag.animate([{transform:'scale(.6)',opacity:.3},{transform:'scale(1.12)',opacity:1,offset:.5},{transform:'none',opacity:1}],{duration:180})
 // Joker boxes may outlive the hand (Jokers stay put); played cards fly away, so theirs go with them.
 if(opt.scoreTag==='brief'){tag.keep=!!el.closest('[data-a^="inspect j"]');clearTimeout(tag.timer);tag.timer=setTimeout(()=>{tag.remove();if(tags.get(el)===tag)tags.delete(el)},(opt.scoreTagSec||1)*1000)}
 return true
}
function pulse(el,x){
 if(opt.scoreTag!=='off'&&scoreTag(el,x)){const boxEl=document.querySelector('#formula b:'+(x.dc?'first':'last')+'-child');boxEl?.animate([{scale:'1.16',filter:'brightness(1.6)'},{scale:'1',filter:'none'}],170);return}
 const amount=x.again?'다시!':[x.dc&&'+'+x.dc,x.dm&&'+'+x.dm,x.x>1&&'×'+fmt(x.x),x.cash&&'+$'+x.cash].filter(Boolean).join('  ')
 if(!el||!amount)return
 const box=el.getBoundingClientRect(),pop=document.createElement('span')
 pop.className='score-pop '+(x.again?'coins':x.x>1?'times':x.dm?'mult':x.cash?'coins':'chips')
 pop.textContent=amount
 pop.style.left=Math.max(48,Math.min(innerWidth-48,box.left+box.width/2))+'px'
 pop.style.top=Math.max(45,box.top+box.height*.25)+'px'
 document.body.append(pop)
 pop.animate([{opacity:0,transform:'translate(-50%,0) scale(.6)'},{opacity:1,transform:'translate(-50%,-9px) scale(1.15)',offset:.18},{opacity:1,offset:.68},{opacity:0,transform:'translate(-50%,-40px) scale(.98)'}],{duration:Math.max(240,580/speed()),easing:'ease-out'}).finished.finally(()=>pop.remove())
 const boxEl=document.querySelector('#formula b:'+(x.dc?'first':'last')+'-child')
 boxEl?.animate([{scale:'1.16',filter:'brightness(1.6)'},{scale:'1',filter:'none'}],170)
}
async function submit(){
 clearTags()
 if(!sel.length)return
 const prior=[...s.hand],played=E.cards(s,s.hand.filter(id=>sel.includes(id))),old=s.score
 const before=opt.explain?structuredClone(s):null,heldBefore=before?E.cards(s,s.hand.filter(id=>!sel.includes(id))):[]
 const boss=s.blind===2&&S.active(s),killed=boss?played.filter(c=>S.dead(s,c)).map(c=>c.id):[],bossKey=s.ante+':'+s.round
 const jrefs=[...s.j],bestBefore=s.best,goalNow=E.target(s)
 const result=E.act(s,sel);if(!result)return
 const taken=prior.filter(id=>!sel.includes(id)&&!s.hand.includes(id))
 sweep(taken)
 for(const id of taken)$('[data-a="select '+id+'"]').style.visibility='hidden'
 busy=true;sel=[];update();reorderOK=true;app.classList.add('playing-hand')
 try{
  $('#stage').innerHTML='<div class="strip reveal">'+played.map(c=>'<div data-id="'+c.id+'">'+card(c)+'</div>').join('')+'</div>'
  document.querySelectorAll('.playing[aria-pressed=true]').forEach(el=>el.style.visibility='hidden')
  sound('deal')
  const fast=opt.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!fast)for(const [i,el] of [...document.querySelectorAll('.reveal>div')].entries()){
   const from=$('[data-a="select '+el.dataset.id+'"]').getBoundingClientRect(),to=el.getBoundingClientRect()
   el.animate([{translate:(from.x-to.x)+'px '+(from.y-to.y)+'px',rotate:'-9deg'},{translate:'0 0',rotate:'0deg'}],{duration:225/speed(),delay:i*42/speed(),fill:'backwards',easing:'ease-out'})
  }
  if(!fast)await delay((185+played.length*42)/speed())
  for(const el of document.querySelectorAll('.reveal>div'))if(!result.scoring?.includes(+el.dataset.id))el.classList.add('unscored')
  if(boss){
   const name=D.bosses[s.boss][0],rows=[]
   for(const id of killed){const el=$('[data-id="'+id+'"]');el?.classList.add('bossdead');if(!fast)el?.animate([{translate:'0 0'},{translate:'-5px 0'},{translate:'5px 0'},{translate:'0 0'}],{duration:260/speed(),iterations:2})}
   if(killed.length)rows.push('보스 '+name+' · '+rule(),played.filter(c=>killed.includes(c.id)).map(c=>label({...c,t:'card'})).join(' ')+' → 무효 (칩·효과 0)')
   else if(result.reason)rows.push('보스 '+name+' · '+rule(),result.reason)
   else if(bossTold!==bossKey)rows.push('보스 '+name+' · '+rule(),targetOnly()?'카드는 그대로 계산 · 목표 점수만 높아요':'이번 핸드는 보스 효과에 걸린 카드가 없어요')
   if(rows.length){bossTold=bossKey;if(killed.length)sound('glass');note($('.rule')||$('.objective'),rows,'#e8505b');if(!fast)$('.objective')?.animate([{boxShadow:'0 0 0 0 #e8505b'},{boxShadow:'0 0 0 6px #e8505b'},{boxShadow:'0 0 0 0 #e8505b'}],{duration:700/speed()})}
   if(!fast&&rows.length)await delay(500/speed())
  }
  const steps=fast?result.steps.slice(-1):result.steps
  for(const [i,x] of steps.entries()){
   $('#handname').textContent=x.label;$('#formula').innerHTML=bar(x.c,x.m)
   const formulaStep=$('#formula')
   formulaStep.dataset.op=x.again?'again':x.x>1?'multiply':x.dm?'add':'chips'
   if(!fast&&(x.again||x.x>=2))window.RogueStage?.cue(x.again?'combo':'rare',x.again?'재발동':'×'+fmt(x.x),formulaStep)
   $('#formula').classList.toggle('on-fire',old+x.c*x.m>=Number($('progress').max))
   const el=x.joker!=null?$('[data-a="inspect j '+(s.j.includes(jrefs[x.joker])?s.j.indexOf(jrefs[x.joker]):x.joker)+'"]'):x.id?($('[data-id="'+x.id+'"]')||$('[data-a="select '+x.id+'"]')):null
   if(!fast)el?.animate([{transform:'translateY(-14px) scale(1.09)'},{transform:'none'}],200)
   if(!fast){pulse(el,x);if(x.x>1||x.again)burst(el,x.again?'#ffbf40':'#f35d57',8)}
   if(fast||steps.length<70||i%Math.ceil(steps.length/70)===0)sound(x.again?'again':x.x>1?'multiply':x.dm?'mult':x.cash?'money':'point',i)
   await delay(fast?0:Math.max(opt.scoreTag==='off'||!el?0:150,Math.min(235,4800/steps.length)/speed()))
  }
  if(result.broken.length){
   sound('glass')
   if(!fast)for(const id of result.broken)$('[data-id="'+id+'"]')?.animate([{filter:'brightness(2)',scale:'1.12'},{opacity:0,rotate:'22deg',scale:'.35',translate:'0 32px'}],{duration:350/speed(),fill:'forwards'})
  }
  $('#handname').textContent=result.reason||result.name+' +'+fmt(result.total)
  if(!fast&&result.total&&Number.isFinite(old+result.total)){
   const t=performance.now(),duration=315/speed()
   sound('tally')
   while(performance.now()-t<duration&&document.visibilityState==='visible'){
    const f=Math.min(1,(performance.now()-t)/duration)
    $('#total').textContent=fmt(old+Math.floor(result.total*(1-(1-f)**3)))
    await delay(16)
   }
   $('#formula').innerHTML=bar(0,0)
   if(s.phase==='cash')burst($('#total'),'#ffcd45',21)
  }
  $('#total').textContent=fmt(old+result.total)
  $('progress').value=Number.isNaN(E.target(s))?0:meter(old+result.total)
  if(!fast)$('#total').animate([{scale:'1.24',color:'#ffcf58'},{scale:'1',color:'#fff6df'}],380)
  if(s.phase==='cash'&&s.blind===2)window.RogueStage?.cue('win',s.ante===8?'최종 앤티 돌파':'보스 돌파','#formula')
  if(s.phase==='cash'){if(!(s.blind===2&&stinger(s.ante===8?'final':'boss')))sound('win')}else if(s.phase==='lost'){if(!stinger('lose'))sound('lose')}else sound('money')
  await delay(fast?80:330/speed())
  clearTags(opt.scoreTag!=='brief')
  await drama(result,old,goalNow,bestBefore,fast)
  if(before)await explainHand(result,before,played,heldBefore,old)
  if(!fast){
   const dest=$('.pile')?.getBoundingClientRect()
   const leaving=[...document.querySelectorAll('.reveal>div'),...(s.phase==='cash'?[...document.querySelectorAll('.playing[aria-pressed=false]')]:[])]
   for(const [i,el] of leaving.entries()){
    const r=el.getBoundingClientRect()
    el.animate([{opacity:1},{translate:((dest?.x??innerWidth)-r.x)+'px '+((dest?.y??innerHeight)-r.y)+'px',rotate:'55deg',scale:'.52',opacity:0}],{delay:i*22/speed(),duration:245/speed(),fill:'forwards',easing:'ease-in'})
   }
   sound('discard');await delay((245+leaving.length*22)/speed())
  }
 }finally{clearTags(opt.scoreTag!=='brief');busy=false;reorderOK=false;app.classList.remove('playing-hand');render();refreshSave();if(reveals.length)setTimeout(nextReveal,450)}
}
function redrawTray(){
 const old=app.querySelector('.trays'),t=document.createElement('div')
 t.innerHTML=tray()
 const fresh=t.querySelector('.trays')
 if(old&&fresh)old.replaceWith(fresh)
}
const canMove=from=>!busy||reorderOK&&from?.[0]==='j'
function applyOrder(){
 const b=$('[data-a="applyorder"]')
 if(!bestPlan||!s)return
 // Match by Joker kind, so an order already changed by hand still works.
 const want=bestPlan.order.map(i=>bestPlan.keys[i]),pool=[...s.j],next=want.map(k=>{const i=pool.findIndex(a=>a&&a.k===k);if(i<0)return null;const a=pool[i];pool[i]=null;return a})
 if(next.includes(null)||s.j.length!==want.length||s.j.some(a=>a.pinned)){
  if(b){b.disabled=true;b.textContent='이번 핸드 뒤 조커가 바뀌어 직접 옮겨 주세요'}
  return
 }
 if(next.every((a,i)=>a===s.j[i])){if(b){b.disabled=true;b.textContent='✓ 이미 추천 순서예요'}return}
 const off=s.j[s.off]
 s.j.splice(0,s.j.length,...next);s.off=off?s.j.indexOf(off):-1;bestPlan=null
 update();redrawTray();sound('deal')
 app.querySelectorAll('.trays>.tray:first-child .tile').forEach((el,i)=>el.animate?.([{translate:'0 -12px',filter:'brightness(1.8)'},{translate:'0 0',filter:'none'}],{duration:420,delay:i*60}))
 if(b){b.disabled=true;b.textContent='✓ 추천 순서로 바꿨어요 · 다음 핸드부터 적용'}
}
// A boss walks in: its glyph rains over a tinted banner, and a size boss
// visibly multiplies the target so the bigger number is never a surprise.
function bossEntrance(){
 if(home||!s||s.phase!=='play'||s.blind!==2)return
 const [glyph,kind]=T.bossLook[s.boss]||['✦','hand'],final=s.ante===8
 const accent='hsl('+(keys(D.bosses).indexOf(s.boss)*47%360)+' 52% 41%)'
 sound('boss')
 const el=document.createElement('div')
 el.className='bossin k-'+kind+(final?' final':'');el.setAttribute('role','status');el.style.setProperty('--accent',accent)
 el.innerHTML='<div class="rays"></div><div class="plate">'+badge(2)+'<small>'+(final?'최종 보스 · 하우스의 가면':T.chapterName(s.ante)+' 보스')+'</small><b>'+esc(D.bosses[s.boss][0])+'</b><span>'+esc(rule())+'</span></div>'+
  Array.from({length:14},(_,i)=>'<i style="--x:'+((i*37)%100)+'%;--d:'+(i%5)*.11+'s">'+esc(glyph)+'</i>').join('')
 document.body.append(el)
 const still=opt.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches
 setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400)},still?1300:1700/Math.min(2,speed()))
 if(still)return
 if(kind==='size'){
  const strong=$('.objective strong'),goal=E.target(s),times=D.bosses[s.boss][3]||1
  if(strong&&times>1){
   const t=performance.now(),from=goal/times
   const step=()=>{const f=Math.min(1,(performance.now()-t)/900);if(!strong.isConnected)return;strong.textContent=fmt(Math.round(from+(goal-from)*f**2));if(f<1)requestAnimationFrame(step)}
   strong.textContent=fmt(from);setTimeout(()=>requestAnimationFrame(step),500)
   note($('.objective'),['목표 '+fmt(from)+' × '+times+' = '+fmt(goal),'카드는 그대로 계산돼요'],'#e8505b')
  }
 }
 if(kind==='suit'||kind==='face'||kind==='final'){
  setTimeout(()=>{for(const el of app.querySelectorAll('.playing.muted'))el.animate([{translate:'0 0'},{translate:'0 -10px',filter:'grayscale(1) brightness(.6)'},{translate:'0 0'}],{duration:520})},600)
 }
 if(kind==='hide')setTimeout(()=>{for(const [i,el] of [...app.querySelectorAll('.playing')].entries())el.animate([{rotate:'y 0deg'},{rotate:'y 180deg'},{rotate:'y 360deg'}],{duration:500,delay:i*40})},500)
}
// Big hands and close calls get a banner over the table: a one-shot clear,
// an overkill, a new best hand, a clutch last-hand win, or the last hand left.
function splash(title,sub,kind){
 const el=document.createElement('div')
 el.className='splash '+kind;el.setAttribute('role','status')
 el.innerHTML='<div class="rays"></div><b>'+esc(title)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')
 document.body.append(el)
 const still=opt.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches
 setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),380)},still?1100:1350/Math.min(2,speed()))
 if(!still&&kind!=='crisis')$('.table')?.animate([{translate:'0 0'},{translate:'-6px 3px'},{translate:'5px -4px'},{translate:'-3px 2px'},{translate:'0 0'}],{duration:360})
}
async function drama(result,old,goal,bestBefore,fast){
 document.body.classList.toggle('crisis',s.phase==='play'&&s.left===1)
 const hands=$('.counts>div:first-child b');if(hands&&s.phase==='play')hands.textContent=s.left
 if(!result.total&&s.phase!=='lost')return
 const total=result.total||0,ratio=goal>0?total/goal:0,cleared=s.phase==='cash'||s.phase==='won'
 let shown=false
 if(cleared&&old===0&&ratio>=3){splash('오버킬 ×'+fmt(Math.floor(ratio)),fmt(total)+'점 · 목표의 '+fmt(Math.floor(ratio))+'배','fire');sound('win');shown=true}
 else if(cleared&&old===0){splash('한 방 클리어!',fmt(total)+'점','gold');shown=true}
 else if(cleared&&s.left===0){splash('기사회생!','마지막 핸드로 목표 달성','gold');shown=true}
 else if(total>bestBefore&&bestBefore>0&&total>=1000){splash('최고 핸드 갱신!',fmt(bestBefore)+' → '+fmt(total),'gold');shown=true}
 else if(s.phase==='lost'){const miss=goal-old-total;splash(miss>0&&miss<goal*.15?'아깝다!':'게임 오버',miss>0?fmt(miss)+'점 부족':'','broken');sound('glass');shown=true}
 else if(s.phase==='play'&&s.left===1){splash('마지막 핸드!',fmt(Math.max(0,goal-s.score))+'점 더 필요','crisis');sound('boss');shown=true}
 if(shown&&!fast){if(ratio>=1)burst($('#total'),'#ff8a3d',28);await delay(700/speed())}
}
function move(list,from,to){
 if(list===s.j&&list.slice(Math.min(from,to),Math.max(from,to)+1).some(a=>a.pinned))return
 if(from<0||to<0||to>=list.length)return
 const off=s.j[s.off];list.splice(to,0,...list.splice(from,1))
 if(list===s.j&&from!==to)toast('조커 순서 변경 · 조커는 왼쪽부터 차례로 적용됩니다 (조커 칸의 ? 로 계산 보기)')
 if(list===s.j)s.off=off?s.j.indexOf(off):-1
}
// Planets, Black Hole, Orbital Tag, Space Joker and Burnt Joker raise hand
// levels; say which hand changed so a used card does not just vanish.
// A used Tarot, Planet or Spectral flies to what it changes, shows the change
// there and then disappears: hand levels on the score panel, enhanced cards in
// hand, money, the Joker or consumable tray, or the hand for rewritten cards.
// Numbers a card or voucher can change, with where each one lives on screen.
const statInfo={hands:['라운드당 핸드','','.counts>div:nth-child(1)'],dis:['라운드당 버리기','','.counts>div:nth-child(2)'],size:['손 크기','장','.counts'],jslots:['조커 칸','칸','.trays>.tray:first-child'],islots:['소모품 칸','칸','.trays>.tray:last-child'],stock:['상점 진열','칸','.shop>.strip'],sale:['상점 할인','%','.shop>.strip'],roll:['새로고침 비용','$','[data-a="reroll"]'],interest:['이자 상한','$','.bank'],ante:['앤티','','.counts'],money:['자금','$','.bank'],deck:['덱','장','.pile'],jokers:['보유 조커','장','.trays>.tray:first-child'],items:['보유 소모품','장','.trays>.tray:last-child']}
function numbers(){
 const t=k=>s.v.includes(k)+s.v.includes(k+'2'),[hands,dis]=E.perRound(s)
 return {hands,dis,size:E.size(s),jslots:S.slots(s),islots:E.capacity(s),stock:2+t('stock'),sale:[0,25,50][t('sale')],roll:s.chaos?0:s.roll,interest:[5,10,20][t('interest')],ante:s.ante,money:s.money,deck:s.cards.length,jokers:s.j.length,items:s.items.length}
}
const statText=(k,n)=>statInfo[k][1]==='$'?'$'+n:n+statInfo[k][1]
const cardState=c=>c&&{r:c.r,s:c.s,e:c.e,ed:c.ed,seal:c.seal,t:'card'}
const part=(text,tail)=>{const [n,e]=String(text).split(' · ');return n+tail+(e?'('+e+')':'')}
function changes(b){
 const now=numbers(),lines=[],keys=[]
 for(const k in now)if(now[k]!==b.st[k]&&!(k==='money'&&b.a.t==='voucher')&&!(k==='items'&&b.fromItems)){keys.push(k);lines.push(statInfo[k][0]+' '+statText(k,b.st[k])+' → '+statText(k,now[k]))}
 b.chosenCards.forEach(([id,was])=>{
  const c=cardState(s.cards.find(x=>x.id===id));if(!c||!was||JSON.stringify(c)===JSON.stringify(was))return
  const what=[c.r!==was.r||c.s!==was.s?label(was)+' → '+label(c):label(c),c.e!==was.e&&c.e&&part(D.enhancements[c.e],' 카드'),c.ed!==was.ed&&c.ed&&part(D.editions[c.ed],''),c.seal!==was.seal&&c.seal&&part(D.seals[c.seal],' 봉인')].filter(Boolean)
  lines.push(what.join(' · '))
 })
 return {lines,keys}
}
function snapshot(a,from){
 return {a,from:from?.getBoundingClientRect(),levels:[...s.level],money:s.money,j:s.j.map(x=>x.k+(x.ed||'')).join(),items:s.items.length,cards:s.cards.length,chosen:[...sel],st:numbers(),v:s.v.length,fromItems:s.items.includes(a),chosenCards:sel.map(id=>[id,cardState(s.cards.find(c=>c.id===id))])}
}
// A small label beside what changed, so a used card leaves its numbers behind.
function note(target,lines,color){
 if(!lines.length)return
 const el=document.createElement('div'),r=target.getBoundingClientRect()
 el.className='castnote';el.setAttribute('role','status');el.style.setProperty('--tone',color)
 el.innerHTML=lines.map(l=>'<span>'+esc(l)+'</span>').join('')
 document.body.append(el)
 const w=el.offsetWidth,h=el.offsetHeight,below=r.bottom+h+12<innerHeight
 el.style.left=Math.max(6,Math.min(innerWidth-w-6,r.x+r.width/2-w/2))+'px'
 el.style.top=(below?r.bottom+8:Math.max(6,r.top-h-8))+'px'
 el.animate([{opacity:0,translate:'0 '+(below?-8:8)+'px'},{opacity:1,translate:'0 0',offset:.12},{opacity:1,translate:'0 0',offset:.85},{opacity:0}],{duration:2600/speed(),fill:'forwards'}).finished.finally(()=>el.remove())
}
async function cast(b){
 if(!b||!s||home)return
 const diff=changes(b),voucher=b.a.t==='voucher',kept=b.a.t==='joker'||b.a.t==='card'
 const said=kept?[b.a.t==='joker'?'조커 칸으로 이동':'덱에 추가 · 덱 '+s.cards.length+'장']:voucher?[label(b.a)+' 적용',...(diff.lines.length?diff.lines:[D.vouchers[b.a.k][1]])]:diff.lines
 if(said.length)toast((voucher?'':label(b.a)+' · ')+said.join(' · '))
 if(!b.from||opt.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const ups=D.hands.map((h,i)=>[i,b.levels[i],s.level[i]]).filter(([,x,y])=>y!==x)
 const cards=b.chosen.map(id=>$('[data-a="select '+id+'"]')).filter(Boolean)
 const trays=app.querySelectorAll('.tray')
 const statTarget=diff.keys.map(k=>app.querySelector(statInfo[k][2])).find(Boolean)
 const newJoker=b.a.t==='joker'?[...app.querySelectorAll('.trays .tray:first-child .tile:not(.slotgap)')].find(el=>el.getAttribute('aria-label')===label(b.a)&&el===app.querySelector('[data-a="inspect j '+s.j.indexOf(b.a)+'"]'))||app.querySelector('[data-a="inspect j '+(s.j.length-1)+'"]'):null
 const target=voucher&&!statTarget?app.querySelector('[data-a="info"]')||app.querySelector('.shop'):b.a.t==='joker'?newJoker||trays[0]:b.a.t==='card'?app.querySelector('[data-a="deckview"]')||app.querySelector('.pile')||trays[0]:voucher?statTarget||app.querySelector('.shop>.strip')||app.querySelector('.shop'):ups.length?app.querySelector('.calc'):cards.length?cards[Math.floor(cards.length/2)]:diff.lines.length>diff.keys.length?app.querySelector('[data-a="deckview"]'):s.money!==b.money?app.querySelector('.bank'):
  b.j!==s.j.map(x=>x.k+(x.ed||'')).join()?trays[0]:s.items.length>b.items-(b.fromItems?1:0)?trays[1]:statTarget||app.querySelector('.hand')||trays[1]
 if(!target)return
 busy=true;app.inert=true
 try{
  const ghost=document.createElement('div'),r=b.from,to=target.getBoundingClientRect()
  ghost.className='cast';ghost.setAttribute('aria-hidden','true');ghost.innerHTML=art(b.a)
  ghost.style.cssText='left:'+r.x+'px;top:'+r.y+'px;width:'+r.width+'px;height:'+r.height+'px'
  document.body.append(ghost)
  const dx=to.x+to.width/2-(r.x+r.width/2),dy=to.y+to.height/2-(r.y+r.height/2)
  if(b.fromPack){
   // A pack pick stops in the middle first so the player sees what they took,
   // then flies to where it now lives (Joker row, consumables, deck or the hand level).
   const cx=innerWidth/2-(r.x+r.width/2),cy=innerHeight/2-(r.y+r.height/2),big=Math.min(2,Math.max(1.3,innerHeight*.3/r.height))
   if(kept&&target!==trays[0])target.style.visibility='hidden'
   await ghost.animate([{translate:'0 0',scale:'1',rotate:'0deg'},{translate:cx+'px '+cy+'px',scale:String(big),rotate:'-4deg'}],{duration:380/speed(),easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'}).finished
   ghost.classList.add('held');sound('deal')
   await delay(420/speed())
   await ghost.animate([{translate:cx+'px '+cy+'px',scale:String(big),rotate:'-4deg'},{translate:dx+'px '+dy+'px',scale:kept?String(Math.max(.4,to.height/r.height)):'.55',rotate:'0deg'}],{duration:480/speed(),easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished
   target.style.visibility=''
  }else await ghost.animate([{scale:'1',rotate:'0deg'},{scale:'1.18',rotate:'-6deg',offset:.22},{translate:dx+'px '+dy+'px',scale:'.55',rotate:'8deg'}],{duration:460/speed(),easing:'cubic-bezier(.5,0,.4,1)',fill:'forwards'}).finished
  sound('magic')
  const tone=b.a.t==='joker'?'#7ee0a0':b.a.t==='card'?'#ffffff':voucher?'#ffd77a':b.a.t==='planet'?'#64c8ff':b.a.t==='spectral'?'#9cf0d8':'#c89bff'
  burst(target,tone,22)
  note(cards.length&&!voucher?cards[0].closest('.hand')||target:target,kept?said:voucher?said.slice(1):diff.lines,tone)
  ghost.animate([{scale:'.55',opacity:1,filter:'brightness(1)'},{scale:'.9',opacity:0,filter:'brightness(2.4)'}],{duration:300/speed(),fill:'forwards'}).finished.finally(()=>ghost.remove())
  if(ups.length){
   const name=$('#handname'),formula=$('#formula')
   const all=ups.length===D.hands.length
   const [i,x,y]=all?[s.played.indexOf(Math.max(...s.played)),0,0]:ups[0]
   const was=all?S.base({...s,level:b.levels},i):S.base({...s,level:{[i]:x}},i),now=S.base(s,i)
   name.innerHTML=all?'모든 족보 <small>레벨 +1</small>':esc(D.hands[i][0])+' <small>Lv.'+x+' → <b class="lv-up">Lv.'+y+'</b></small>'
   formula.innerHTML=bar(...was)
   target.classList.add('leveling')
   await delay(330/speed())
   formula.innerHTML=bar(...now)
   note(target,[(all?'모든 족보 레벨 +1':D.hands[i][0]+' Lv.'+x+' → Lv.'+y),'칩 '+was[0]+' → '+now[0]+' · 배수 '+was[1]+' → '+now[1]],tone)
   pulse(target,{dc:now[0]-was[0],dm:now[1]-was[1]})
   sound('mult',4)
   target.animate([{scale:'1.08',filter:'brightness(1.5)'},{scale:'1',filter:'none'}],{duration:420/speed()})
   await delay(1050/speed())
   target.classList.remove('leveling')
  }else{
   for(const el of cards.length?cards:[target])el.animate([{translate:'0 0',filter:'brightness(1)'},{translate:'0 -14px',filter:'brightness(1.9) saturate(1.4)',offset:.35},{translate:'0 0',filter:'brightness(1)'}],{duration:520/speed()})
   if(s.money!==b.money&&!cards.length)pulse(target,{cash:s.money-b.money})
   await delay(560/speed())
  }
 }finally{busy=false;app.inert=false;render()}
}
function levelUps(before){
 if(!s||!before||home)return
 const ups=D.hands.map((h,i)=>[i,before[i],s.level[i]]).filter(([,a,b])=>b>a)
 if(!ups.length)return
 if(ups.length===D.hands.length&&ups.every(([,a,b])=>b-a===1))return toast('모든 족보 레벨 +1')
 toast(ups.map(([i,a,b])=>{const [c0,m0]=S.base({...s,level:{[i]:a}},i),[c1,m1]=S.base(s,i);return D.hands[i][0]+' Lv.'+a+' → Lv.'+b+' · 칩 '+c0+' → '+c1+' · 배수 '+m0+' → '+m1}).join(' / '))
 app.querySelector('.calc')?.animate?.([{transform:'scale(1.06)'},{transform:'none'}],{duration:320})
}
// Scoring help. The real scorer works on copies, first for a sample hand and
// then for the player's own selection, so the steps shown are the game's own.
let helpSwap=false
function scoreRun(st,played,held){
 const t=structuredClone(st)
 return S.score(t,played.map(c=>({...c})),held.map(c=>({...c})),()=>.99,()=>{},E.sellPrice)
}
function stepLabel(x,previous){
 const owner=x.joker!=null?'조커 '+(x.joker+1)+'번 · ':''
 const op=x.again?'재발동':x.dm&&x.x&&x.x!==1?'더한 뒤 곱하기':x.dm?'배수 더하기':x.x&&x.x!==1?'배수 곱하기':''
 const change=previous&&previous.m!==x.m?' · '+fmt(previous.m)+' → '+fmt(x.m):''
 return (owner||op?'<strong>'+owner+op+'</strong> ':'')+esc(x.label)+(change?'<small>'+change+'</small>':'')
}
function scoreRows(r){
 const end=r.steps.at(-1)
 if(!end||r.reason)return '<p class="scoretip">'+esc(r.name||'')+' · '+esc(r.reason||'점수 없음')+' (0점)</p>'
 return '<ol class="scoresteps">'+r.steps.map((x,i)=>'<li class="'+(x.joker!=null?'by-joker':x.id!=null?'by-card':'by-hand')+'"><span>'+stepLabel(x,r.steps[i-1])+'</span><b><i class="chips">'+fmt(x.c)+'</i>×<i class="mult">'+fmt(x.m)+'</i></b></li>').join('')+'</ol><p class="scoretotal"><i class="chips">'+fmt(end.c)+'</i> × <i class="mult">'+fmt(end.m)+'</i> = <b>'+fmt(r.total)+'</b>점</p>'
}
function mineScore(){
 if(!s||home)return '<p>런을 시작하면 내 조커와 고른 카드로 계산 과정을 보여 줍니다.</p>'
 if(s.phase!=='play'||!sel.length)return '<p>플레이 중에 손패에서 카드를 고른 뒤 이 도움말을 열면, 지금 조커 순서로 점수가 어떻게 쌓이는지 단계별로 보여 줍니다.</p>'+(s.last?.steps?.length?btn('log','마지막 핸드 계산 과정 보기'):'')
 const ids=s.hand.filter(id=>sel.includes(id)),played=E.cards(s,ids),held=E.cards(s,s.hand.filter(id=>!sel.includes(id)))
 const r=scoreRun(s,played,held)
 let html='<p>고른 카드 '+played.map(c=>label({...c,t:'card'})).join(' ')+' · 지금 조커 순서 기준</p>'+scoreRows(r)
 const idle=played.filter(c=>r.scoring&&!r.scoring.includes(c.id)),used=new Set(r.steps.map(x=>x.joker).filter(x=>x!=null))
 const quiet=s.j.filter((a,i)=>!used.has(i)&&!a.expired&&i!==s.off)
 if(idle.length)html+='<p class="scorenote">'+idle.map(c=>label({...c,t:'card'})).join(' ')+' 은(는) '+esc(r.name)+'에 들어가지 않아 칩을 주지 않습니다.</p>'
 if(quiet.length)html+='<p class="scorenote">이번 카드에서 효과가 없는 조커: '+quiet.map(a=>esc(label(a))+'('+esc(desc(a))+')').join(', ')+'</p>'
 if(s.j.length>1&&!s.j.some(a=>a.pinned)){
  const {best}=bestOrder(s,played,held)
  bestPlan=best?{order:best.order,keys:s.j.map(a=>a.k)}:null
  if(best)html+='<p class="scoretip">현재 '+fmt(r.total)+'점 → 순서 변경 시 <b>'+fmt(best.total)+'</b>점 (+'+fmt(best.total-r.total)+')<br>'+best.order.map((i,n)=>(n+1)+'. '+esc(label(s.j[i]))).join(' → ')+'</p>'+splitNote(r,best)+btn('applyorder','추천 순서로 바로 바꾸기','green wide')
  else html+='<p class="scoretip">지금 조커 순서가 이 카드에서 가장 높은 점수입니다.</p>'
 }
 return html+'<small class="hint">확률로 터지는 효과(1/2 확률 등)는 터지지 않은 것으로 계산했습니다.</small>'
}
// Every order of the unpinned Jokers, scored with the same cards. Up to 6
// Jokers is at most 720 tries; beyond that only multiply-last is tried.
function bestOrder(st,played,held){
 const base=scoreRun(st,played,held),list=st.j.map((a,i)=>i)
 if(st.j.length<2||st.j.some(a=>a.pinned)||st.j.some(a=>a.k==='amber'))return {base,best:null}
 let best={total:base.total,order:list}
 const tryOrder=order=>{const r=scoreRun({...st,j:order.map(i=>st.j[i]),off:st.off>=0?order.indexOf(st.off):-1},played,held);if(Number.isFinite(r.total)&&r.total>best.total)best={total:r.total,order,steps:r.steps}}
 if(st.j.length<=6){
  const perm=(rest,acc)=>{if(!rest.length){tryOrder(acc);return}for(const [k,i] of rest.entries())perm([...rest.slice(0,k),...rest.slice(k+1)],[...acc,i])}
  perm(list,[])
 }else{
  const r=base.steps,times=[...new Set(r.filter(x=>x.joker!=null&&x.x>1).map(x=>x.joker))]
  tryOrder([...list.filter(i=>!times.includes(i)),...times])
 }
 return {base,best:best.order===list?null:best}
}
function splitNote(base,best){
 const d=best?.steps&&S.firstSplit(base.steps,best.steps)
 if(!d)return ''
 const side=(z,o)=>z?esc(z.label)+' <i class="chips">'+fmt(z.c)+'</i>×<i class="mult">'+fmt(z.m)+'</i>':'(단계 없음)'
 return '<p class="scorenote splitnote">처음 갈린 지점 · '+(d.i+1)+'번째 단계 ('+d.kind+')<br>지금: '+side(d.now)+'<br>추천: '+side(d.best)+'</p>'
}
function stepRows(r){
 let pc=0,pm=0
 return '<ol class="scoresteps explain">'+r.steps.map((x,i)=>{
  const dc=x.c-pc,dm=x.m-pm,change=[dc?'<em class="chips">칩 '+(dc>0?'+':'')+fmt(dc)+'</em>':'',x.x>1?'<em class="mult">배수 ×'+fmt(x.x)+'</em>':dm?'<em class="mult">배수 '+(dm>0?'+':'')+fmt(dm)+'</em>':''].filter(Boolean).join(' ')
  pc=x.c;pm=x.m
  return '<li class="'+(x.joker!=null?'by-joker':x.id!=null?'by-card':'by-hand')+'"><span>'+stepLabel(x,r.steps[i-1])+(change&&!/[0-9]/.test(x.label)?'<small>'+change+'</small>':'')+'</span><b><i class="chips">'+fmt(x.c)+'</i>×<i class="mult">'+fmt(x.m)+'</i></b></li>'}).join('')+'</ol>'
}
function explainHand(result,st,played,held,old){
 const goal=E.target(st),end=result.steps.at(-1),scoring=played.filter(c=>result.scoring?.includes(c.id)),idle=played.filter(c=>!result.scoring?.includes(c.id))
 let html='<div class="guide scorehelp explainhand"><p class="explainlead"><b>'+esc(result.name||'핸드')+'</b>'+(result.i!=null?' Lv.'+st.level[result.i]:'')+' · 낸 카드 '+played.map(c=>label({...c,t:'card'})).join(' ')+'</p>'
 if(scoring.length)html+='<p class="scorenote">점수에 들어간 카드: '+scoring.map(c=>label({...c,t:'card'})).join(' ')+(idle.length?' · 들어가지 않은 카드: '+idle.map(c=>label({...c,t:'card'})).join(' '):'')+'</p>'
 if(!end||result.reason)html+='<p class="scoretip">'+esc(result.reason||'점수 없음')+' → 0점</p>'
 else html+='<h3>단계별 계산 (위에서 아래로 적용)</h3>'+stepRows(result)+'<p class="scoretotal"><i class="chips">'+fmt(end.c)+'</i> × <i class="mult">'+fmt(end.m)+'</i> = <b>'+fmt(result.total)+'</b>점</p>'
 html+='<p class="explainround">라운드 점수 '+fmt(old)+' + '+fmt(result.total||0)+' = <b>'+fmt(old+(result.total||0))+'</b> / 목표 '+fmt(goal)+(old+(result.total||0)>=goal?' · <b class="ok">목표 달성!</b>':' · '+fmt(goal-old-(result.total||0))+'점 남음')+'</p>'
 if(end&&!result.reason&&st.j.length){
  const {base,best}=bestOrder(st,played,held)
  html+='<h3>조커 순서</h3><p class="scorenote">지금 순서: '+st.j.map((a,i)=>(i+1)+'. '+esc(label(a))).join(' → ')+'</p>'
  if(st.j.some(a=>a.pinned))html+='<p class="scorenote">고정된 조커가 있어 순서를 바꿀 수 없습니다.</p>'
  else if((bestPlan=best?{order:best.order,keys:st.j.map(a=>a.k)}:null,best))html+='<p class="scoretip">같은 조건에서 '+fmt(base.total)+'점 → 순서 변경 시 <b>'+fmt(best.total)+'</b>점 (+'+fmt(best.total-base.total)+')<br>'+best.order.map((i,n)=>(n+1)+'. '+esc(label(st.j[i]))).join(' → ')+'</p>'+splitNote(base,best)+btn('applyorder','추천 순서로 바로 바꾸기','green wide')+'<p class="scorenote">+칩·+배수 조커를 앞(왼쪽)에, ×배수 조커를 뒤(오른쪽)에 두면 곱하기가 더 큰 값에 적용됩니다. 조커를 길게 눌러 끌면 순서를 바꿀 수 있습니다.</p>'
  else html+='<p class="scoretip">지금 조커 순서가 이 카드에서 가장 높은 점수입니다.</p>'
  if(result.steps.some(x=>x.cash||x.again)||best)html+='<small class="hint">확률 효과(1/2 확률 등)는 순서 비교에서 터지지 않은 것으로 계산했습니다.</small>'
 }
 html+='</div>'+btn('close','확인하고 계속','blue wide')
 show('explain','계산 설명 · +'+fmt(result.total||0)+'점',html)
 return new Promise(done=>modal.addEventListener('close',done,{once:true}))
}
function scoreHelp(){
 const kings=[{r:13,s:0,id:-1},{r:13,s:2,id:-2}],order=helpSwap?['x0','joker']:['joker','x0']
 const make=keys=>{const t=E.start('red','HELP');t.j=keys.map(k=>({t:'joker',k,n:0}));return t}
 const sample=make(order),r=scoreRun(sample,kings,[]),r2=scoreRun(make([...order].reverse()),kings,[])
 return '<div class="guide scorehelp"><h3>점수 = 칩 × 배수</h3><p>핸드를 내면 아래 순서대로 칩과 배수가 쌓이고, 마지막에 둘을 곱한 값이 점수가 됩니다.</p>'+
 '<ol class="order"><li><b>족보</b>의 기본 칩과 배수 (행성으로 레벨을 올리면 커짐)</li><li><b>득점 카드</b>가 왼쪽부터 하나씩 칩 추가 (카드 숫자만큼, 강화 카드는 효과 추가)</li><li><b>손에 남은 카드</b> 효과 (강철 카드 등)</li><li><b>조커가 왼쪽부터 차례로</b> 적용<br><i class="chips">+칩</i>은 칩에, <i class="mult">+배수</i>는 배수에 더하고, <i class="mult">×배수</i>는 그때까지 쌓인 배수에 곱합니다</li></ol>'+
 '<p class="scoretip">그래서 <b>+배수 조커는 왼쪽</b>, <b>×배수 조커는 오른쪽 끝</b>에 둘수록 점수가 커집니다.</p>'+
 '<h3>예시 · K 페어 + 조커 2장</h3><div class="sample"><div><small>낸 카드</small><div class="cards">'+kings.map(c=>card(c)).join('')+'</div></div><div><small>조커 순서 (왼쪽부터 적용)</small><div class="cards">'+sample.j.map((a,i)=>'<figure>'+art(a)+'<figcaption>'+(i+1)+'. '+esc(label(a))+'<br>'+esc(D.jokers[a.k][1])+'</figcaption></figure>').join('')+'</div></div></div>'+
 scoreRows(r)+'<p>조커 순서를 반대로 하면 <b>'+fmt(r2.total)+'</b>점 ('+(r2.total>r.total?'+':'')+fmt(r2.total-r.total)+')</p>'+btn('scorehelp swap','예시 조커 순서 바꿔 보기','blue wide')+
 '<h3>내 카드로 계산</h3>'+mineScore()+'</div>'
}
function action(command,localOnly=false){
 trail(command)
 if(command==='close'&&modal.dataset.panel==='explain'){close();return}
 if(command==='applyorder'&&['explain','scorehelp'].includes(modal.dataset.panel)){applyOrder();return}
 if(busy)return
 const levels=s&&!home?[...s.level]:null
 audio(opt)
 const [a,k,n]=command.split(' '),i=Number(k)
 const casting=s&&!home&&!busy?(a==='use'?snapshot(s.items[detail?.i],$('[data-a="inspect items '+detail?.i+'"]')):a==='take'&&s.phase==='pack'&&s.pack?.choices[packIndex]?{...snapshot(s.pack.choices[packIndex],$('[data-a="inspect choices '+packIndex+'"]')),fromPack:true}:a==='buyuse'?{...snapshot(s[detail?.g]?.[detail?.i],$('[data-a="inspect '+detail?.g+' '+detail?.i+'"]')),fromPack:true}:a==='buy'&&detail?.g==='goods'&&s.goods[detail.i]?{...snapshot(s.goods[detail.i],$('[data-a="inspect goods '+detail.i+'"]')),fromPack:true}:a==='buy'&&detail?.g==='voucher'&&s.voucher?{...snapshot({t:'voucher',k:s.voucher},$('[data-a="inspect voucher 0"]')),fromPack:true}:a==='buy'&&detail?.g==='extraV'&&s.extraV?.[detail.i]?{...snapshot(s.extraV[detail.i],$('[data-a="inspect extraV '+detail.i+'"]')),fromPack:true}:null):null
 sound('tap')
 if(a==='localEntry'&&modal.dataset.panel==='checkSave'&&pendingEntry){
  const next=pendingEntry;pendingEntry='';close();return action(next,true)
 }
 if(home&&!localOnly&&['continue','setup','new','challenge','confirm'].includes(a)&&!storage.checked){
  if(storage.conflict)return refreshSave()
  pendingEntry=command
  show('checkSave','최신 기록 확인 중','<p>'+indicator()+'</p><p>다른 기기에서 플레이했다면 서버 확인을 기다려 주세요. 기록이 바뀌면 메인 메뉴에서 최신 판을 다시 선택할 수 있습니다.</p><p>이 기기 기록으로 먼저 진행하면 나중에 두 기록 중 하나를 선택해야 할 수 있습니다.</p>'+row(btn('sync','다시 확인','blue'),btn('localEntry','이 기기 기록으로 진행')))
  storage.sync()
  return
 }
 if(a==='close')return close()
 if(a==='copyseed'){navigator.clipboard?.writeText(s.seed).then(()=>toast('시드를 복사했습니다. 새 런 설정의 시드 칸에 붙여 넣으면 같은 판을 할 수 있습니다.')).catch(()=>toast('시드 · '+s.seed));return}
 if(a==='replay'){deck=s.deck;stake=s.stake;guide=!!s.tutorial;seed=s.tutorial?'':s.seed;return show('setup','같은 시드로 플레이',setup())}
 if(a==='awards')return awardsScreen()
 if(a==='progress')return milestones()
 if(a==='challenges')return challenges()
 if(a==='preview'){preview=i;return challenges()}
 if(a==='challenge'&&i>P.challengeLimit(progress))return
 if(a==='challenge')challenge=i
 if(a==='setup')return show('setup','플레이',setup())
 if(a==='deck'){const ds=P.deckOrder;deck=ds[(ds.indexOf(deck)+i+ds.length)%ds.length];return show('setup','플레이',setup())}
 if((a==='new'||a==='challenge')&&s&&!['lost'].includes(s.phase))return show('replace','새 런 시작','<p>현재 저장된 런을 새 런으로 교체합니다. 누적 통계는 유지됩니다.</p>'+row(btn('setup','돌아가기'),btn('confirm','새 런 시작','red')))
 if(a==='scorehelp'){if(k==='swap')helpSwap=!helpSwap;return show('scorehelp','점수 계산 방법',scoreHelp())}
 if(a==='help')return show('help','게임 방법','<rogue-lesson data-game="balatro"></rogue-lesson>'+btn('scorehelp','점수 계산 방법 · 조커 순서의 영향','blue wide')+'<div class="guide"><h3>1　앤티 8의 보스를 이기세요</h3><p>스몰 → 빅 → 보스 순서로 진행합니다. 앞의 두 블라인드는 건너뛰고 태그를 받을 수 있습니다. 보스의 특수 규칙을 먼저 확인하세요.</p><h3>2　1~5장을 선택하세요</h3><p>핸드를 플레이하면 점수가 누적됩니다. 버리기는 핸드를 쓰지 않고 카드를 교체합니다. 사용한 카드는 다음 라운드에 돌아옵니다.</p>'+bar(32,2)+'<p>예를 들어 A 두 장은 페어 기본 칩 10에 11씩 더해 32 × 2 = 64점입니다. 족보 밖의 카드는 보통 점수에 포함되지 않습니다.</p><h3>3　왼쪽부터 효과가 발동합니다</h3><p>득점 카드 → 손에 남은 카드 → 조커 순서입니다. 드래그하거나 카드를 골라 화살표로 순서를 바꾸세요. 휴대폰에서는 카드를 잠시 누른 뒤 옮기세요. 배수를 더한 뒤 곱하면 유리합니다.</p><h3>4　상점에서 덱을 키우세요</h3><p>기본 이자는 $5마다 $1, 최대 $5입니다. 조커는 지속 효과, 행성은 족보 강화, 타로와 유령은 일회성 효과입니다. 팩에서 고른 소모품은 즉시 사용합니다.</p><p>런 정보에서 족보와 레벨을 확인하세요. Enter로 플레이, D로 버리기, Esc로 선택 해제가 가능합니다.</p></div>')
 if(a==='usage')return usage()
 if(a==='stats')return statsScreen()
 if(a==='cdetail')return collectionDetail(k,n,command.split(' ')[3])
 if(a==='collection'||a==='cat'){if(k)collection=k;query='';return catalog()}
 if(a==='options')return options()
 if(a==='packlog')return packLogView()
 if(a==='report')return reportView()
 if(a==='copyreport')return copyReport()
 if(a==='copypacklog'){navigator.clipboard?.writeText(JSON.stringify(packLog(),null,1)).then(()=>toast('팩 기록을 복사했습니다.'),()=>toast('복사하지 못했습니다.'));return}
 if(a==='account'||a==='login'||a==='register'){close();return Wallet.open(a==='register'?'register':'login')}
 if(a==='askReset'||a==='askUndo'){
  const undo=a==='askUndo',backup=storage.resetBackup
  if(undo&&!backup)return options()
  const scope=storage.owner?'<b>'+esc(storage.owner)+'</b> 계정의 변경 사항은 동기화 후 다른 기기에도 적용됩니다.':'이 기기의 발라트로 기록에만 적용됩니다.'
  return show('reset',undo?'초기화 전 기록을 복구할까요?':'발라트로를 처음부터 시작할까요?',
   (undo?describe(backup)+'<p>위 기록으로 돌아가며 현재 기록은 이 기기에 대신 보관됩니다.</p>':'<p>진행 중인 런, 덱과 카드 해금, 컬렉션, 챌린지, 업적, 통계를 모두 처음 상태로 되돌립니다. 소리와 화면 설정은 유지됩니다.</p>')+
   '<p>'+scope+' 테이블 칩과 다른 게임 기록은 그대로입니다.</p><p>이 기기에 직전 기록 한 개를 남깁니다. 브라우저 데이터를 지우면 복구할 수 없습니다.</p>'+
   (undo?'':'<label>계속하려면 <b>초기화</b>를 입력하세요. <input id="resetWord" autocomplete="off" placeholder="초기화"></label>')+
   row(btn('options','취소'),btn(undo?'undoReset':'resetNow',undo?'이 기록으로 복구':'전체 기록 초기화','red',!undo)))
 }
 if(a==='resetNow'||a==='undoReset'){
  if(modal.dataset.panel!=='reset'||a==='resetNow'&&$('#resetWord')?.value.trim()!=='초기화')return
  const data=a==='undoReset'?storage.resetBackup?.data:{run:null,stats:{runs:0,wins:0,best:0,ante:0,found:[],winsByDeck:{}},options:opt,sel:[],packIndex:-1}
  if(!data||!storage.reset(data))show('resetError','기록을 바꾸지 못했습니다','<p>로그인 중이라면 설정에서 지금 동기화를 누르고 서버 연결이나 저장 완료를 확인한 뒤 다시 시도하세요. 이 기기의 저장 공간도 확인하세요.</p>'+btn('options','설정으로'))
  return
 }
 if(a==='sync'){refreshSave();return storage.sync()}
 if(a==='localSave'||a==='remoteSave')return storage.resolve(a==='localSave')
 if(a==='backup')return show('backup','이전 기록 복구','<p>이 브라우저에 최근 기록을 최대 5개 보관합니다. 복구하면 현재 기록도 여기에 남고 선택한 판이 계정에 동기화됩니다.</p>'+storage.backups.map((entry,index)=>describe(entry)+btn(index?'restore '+esc(entry.rev):'restore','이 기록으로 교체','orange wide')).join(''))
 if(a==='restore')return storage.restore(k)
 if(a==='opt'){opt[k]=!opt[k];save();render();return options()}
 if(a==='quick'){
  if(k==='explain'){opt.explain=!opt.explain;save();render();toast(opt.explain?'계산 설명 켜짐 · 핸드를 낼 때마다 점수 계산 과정을 보여 주고, 창을 닫아야 다음으로 진행합니다':'계산 설명 꺼짐');return}
  if(k==='mute'){
   if(muted()){const m=opt.lastSound||{sound:true,music:true};opt.sound=m.sound;opt.music=m.music;if(!opt.sound&&!opt.music)opt.sound=opt.music=true}
   else{opt.lastSound={sound:opt.sound,music:opt.music};opt.sound=opt.music=false}
   audio(opt);save();render();toast(muted()?'소리 꺼짐 · 설정에서 음량을 조절할 수 있습니다':'소리 켜짐');return
  }
  if(k==='full'){
   if(fullscreenOn()){if(opt.landscape){opt.landscape=false;save();try{screen.orientation.unlock()}catch{}}exitFullscreen();setTimeout(render,200)}
   else if(!fullscreenSupported())toast('이 브라우저는 전체 화면을 지원하지 않습니다. 홈 화면에 추가하면 화면이 넓어집니다.')
   else enterFullscreen().then(ok=>{if(!ok)toast('전체 화면을 켜지 못했습니다.');render()})
   return
  }
  if(k==='turn'){
   opt.landscape=!opt.landscape;save();render()
   if(opt.landscape)lockLandscape().then(r=>{if(r!==true&&matchMedia('(orientation:portrait)').matches)toast('이 기기는 화면 방향 고정을 지원하지 않습니다. 기기를 가로로 돌려 주세요.');render()})
   else{try{screen.orientation.unlock()}catch{}exitFullscreen();setTimeout(render,200)}
   return
  }
 }
 if(a==='fullscreen'){
  if(fullscreenOn()){if(opt.landscape){opt.landscape=false;save();render()}exitFullscreen()}
  else if(!fullscreenSupported())toast('이 브라우저는 전체 화면을 지원하지 않습니다. 홈 화면에 추가하거나 가로로 돌리면 화면이 넓어집니다.')
  else enterFullscreen().then(ok=>{if(!ok)toast('전체 화면을 켜지 못했습니다.');options()})
  return options()
 }
 if(a==='landscape'){
  opt.landscape=!opt.landscape;save();render()
  if(opt.landscape)lockLandscape().then(r=>{if(r!==true&&matchMedia('(orientation:portrait)').matches)toast('이 기기는 화면 방향 고정을 지원하지 않습니다. 기기를 가로로 돌려 주세요.');options()})
  else{try{screen.orientation.unlock()}catch{}exitFullscreen()}
  return options()
 }
 if(a==='info')return info(k)
 if(a==='deckview'||a==='allcards')return deckview(a==='allcards')
 if(a==='inspect')return inspect(k,Number(n))
 if(a==='more')return moreInfo(i)
 if(a==='log'){
  const peak=window.rogueReview?.('balatro',s.last)
  return show('log',s.last.name+' · '+fmt(s.last.total),s.last.reason||(peak?'<p class="scoretip">'+peak+'</p>':'')+(s.last.shortened?'<p>마지막 180개 효과를 표시합니다.</p>':'')+s.last.steps.map((x,i)=>'<div class="level"><span>'+stepLabel(x,s.last.steps[i-1])+'</span>'+bar(x.c,x.m)+'</div>').join(''))
 }
 if(a==='selected'||a==='order'){
  if(a==='order'){move(s.hand,s.hand.indexOf(i),s.hand.indexOf(i)+Number(n));update();render()}
  return show('order','손패 순서',E.cards(s,s.hand).map(c=>row(btn('order '+c.id+' -1','↑','',s.hand[0]===c.id),s.hidden.includes(c.id)?'뒷면':label({...c,t:'card'}),btn('order '+c.id+' 1','↓','',s.hand.at(-1)===c.id))).join('<br>'))
 }
 if(a==='cardinfo'||a==='view'){
  const id=a==='view'?i:sel[0],c=E.cards(s,[id])[0],hidden=a==='cardinfo'&&s.hidden.includes(id)
  return show('view',hidden?'뒤집힌 카드':label({...c,t:'card'}),'<div class="large">'+card(c,hidden)+'</div><p>'+(hidden?'플레이하면 공개됩니다.':desc({...c,t:'card'}))+'</p>')
 }
 if(a==='play')return submit()
 close()
 if(a==='new'||a==='challenge'||a==='confirm'){
  if(s&&P.ordinary(s)&&!s.won)progress.streak=0
  s=E.start(deck,challenge?'':seed,stake,progress,challenge,guide);guide=false;if(P.ordinary(s))stats.runs++;home=false;packIndex=-1;sel=[];seed='';sound('deal');window.RogueStage?.intro?.();}
 if(a==='teach'){
  const l=talk()
  if(l?.story)(s.story??={})[l.key]=l.index+1
  else if(l)(s.lessons??={})[l.key]=l.index+1
 }
 if(a==='skiptalk'){const l=story();if(l)(s.story??={})[l.key]=l.length}
 if(a==='dismiss')s.dismissed=true
 if(a==='home')home=true
 if(a==='resume'||a==='continue'){home=false;P.unlock(s,'throwback')}
 if(a==='begin'){const boss=s.blind===2;E.begin(s);sel=[];sound('deal');if(boss)setTimeout(bossEntrance,30)}
 if(a==='skip'){if(s.tutorial&&!s.round)return;const tag=s.tags[s.blind];E.skip(s);toast(D.tags[tag].join(' · '));packIndex=-1}
 if(a==='boss')E.rerollBoss(s)
 if(a==='select'){
  if(sel.includes(i))sel=sel.filter(x=>x!==i)
  else if(sel.length<5)sel.push(i)
  else toast('최대 5장까지 선택할 수 있습니다.')
 }
 if(a==='clear')sel=[]
 if(a==='move')move(s.hand,s.hand.indexOf(sel[0]),s.hand.indexOf(sel[0])+i)
 if(a==='sort')E.sort(s,k)
 if(a==='discard'){if(s.dis&&sel.length&&(!s.forced||sel.includes(s.forced)))sweep(sel);E.act(s,sel,true);sel=[];sound('discard')}
 if(a==='cash'){E.cash(s);sound(s.won&&s.phase==='won'?'win':'money')}
 if(a==='endless')E.nextShop(s)
 if(a==='revealVouchers')E.revealVouchers(s)
 if(a==='next')E.leaveShop(s)
 if(a==='reroll'){E.reroll(s);sound('deal')}
 if(a==='buy'||a==='buyuse'){E.buy(s,detail.g,detail.i,a==='buyuse',sel);packIndex=-1;sound(s.phase==='pack'?'pack':'money')}
 if(a==='sell'){E.sell(s,detail.g,detail.i);sound('money')}
 if(a==='shift')move(s[detail.g],detail.i,detail.i+i)
 if(a==='use'){E.useItem(s,detail.i,sel);sel=[];sound('magic')}
 if(a==='take'&&packIndex<0)return
 if(a==='take'||a==='pass'){const logged=packLogStart(a);E.take(s,a==='pass'?-1:packIndex,sel);packLogEnd(logged);sel=[];packIndex=-1;sound(a==='take'?'magic':'deal')}
 const used=casting&&(a==='buy'?(casting.a.t==='voucher'?s.v.length>casting.v:!s.goods.includes(casting.a)):a==='use'?!s.items.includes(casting.a):a==='take'?!s.pack?.choices.includes(casting.a):!(s[detail?.g]||[]).includes(casting.a))
 update();render()
 levelUps(levels)
 if(used)cast(casting)
 if(used&&casting.a.t==='voucher'&&!casting.a.k.endsWith('2')&&D.vouchers[casting.a.k+'2']){reveals.push('upgrade/'+casting.a.k+'2');setTimeout(nextReveal,400)}
}
document.addEventListener('input',e=>{if(e.target.id==='resetWord')$('[data-a="resetNow"]').disabled=e.target.value.trim()!=='초기화'})
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)action(b.dataset.a)})
document.addEventListener('click',e=>{if(opt.landscape&&!fullscreenOn()&&!e.target.closest('[data-a="landscape"],[data-a="fullscreen"]'))lockLandscape()})
for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,()=>{if(modal.open&&modal.dataset.panel==='options')options();else if(!home&&!busy)render()})
modal.addEventListener('cancel',e=>{if(modal.dataset.panel==='explain')e.preventDefault()})
modal.addEventListener('click',e=>{if(e.target===modal&&modal.dataset.panel!=='explain'){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}})
modal.addEventListener('input',e=>{
 const {id,value}=e.target
 if(['speed','musicVolume','soundVolume'].includes(id)){opt[id]=Number(value);audio(opt);save();return}
 if(id==='scoreTag'){opt.scoreTag=value;opt.scoreTagChosen=true;save();return}
 if(id==='scoreTagSec'){opt.scoreTagSec=Number(value);save();return}
 if(id==='guide')guide=e.target.checked
 if(id==='seed')seed=value.trim()
 if(id==='query'){query=value;filter()}
 if(id==='deck'||id==='stake'){if(id==='deck')deck=value;else stake=Number(value);show('setup','플레이',setup())}
})
document.addEventListener('keydown',e=>{
 if(home||busy||document.querySelector('dialog[open]')||s.phase!=='play'||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 const a=({Escape:'clear',d:'discard',D:'discard',Enter:'play'})[e.key]
 if(a&&!(e.key==='Enter'&&e.target.closest('button'))){e.preventDefault();action(a)}
})
function source(e){
 const a=e.target.closest('[data-drag]')?.dataset.a?.split(' ')
 return !a?null:a[0]==='select'?['hand',s.hand.indexOf(+a[1])]:[a[1],+a[2]]
}
// Where a dragged card lands: any point near its row counts, not only the
// exact face of another card. Passing ~30% into a neighbour claims its slot.
function landing(from,x,y){
 const els=[...app.querySelectorAll('[data-drag]')].map(el=>[el,source({target:el})]).filter(([,p])=>p?.[0]===from[0])
 if(els.length<2)return null
 const r=els.map(([el])=>el.getBoundingClientRect())
 if(x<Math.min(...r.map(q=>q.left))-48||x>Math.max(...r.map(q=>q.right))+48||y<Math.min(...r.map(q=>q.top))-56||y>Math.max(...r.map(q=>q.bottom))+56)return null
 let to=from[1]
 els.forEach(([,[,i]],k)=>{const q=r[k],w=q.width*.3
  if(i>from[1]&&x>q.left+w)to=Math.max(to,i)
  if(i<from[1]&&x<q.right-w)to=Math.min(to,i)})
 return {to:[from[0],to],el:els.find(([,p])=>p[1]===to)?.[0],side:to>from[1]?'after':'before'}
}
function marking(old,hit,from){
 old?.classList.remove('drop-target','after','before')
 if(!hit||hit.to[1]===from[1])return null
 hit.el?.classList.add('drop-target',hit.side);return hit.el
}
// A short tap still selects or inspects. Hold before moving to reorder
// without stealing ordinary scrolling from a wide Joker tray.
let touch=null,ignoreTapUntil=0,dragMark=null,dragTo=null
function endTouch(commit){
 if(!touch)return
 const {from,to,ghost,mark,timer,el}=touch
 clearTimeout(timer);touch=null
 el?.classList.remove('pressing','lifted')
 if(!ghost)return
 ghost.remove();marking(mark)
 ignoreTapUntil=performance.now()+500
 if(commit&&canMove(from)&&to&&from[0]===to[0]){
  move(s[from[0]],from[1],to[1]);update();if(busy)redrawTray();else render();sound('deal')
 }
}
app.addEventListener('touchstart',e=>{
 endTouch(false)
 const from=source(e)
 if(!from||!canMove(from)||e.touches.length!==1)return
 const el=e.target.closest('[data-drag]'),p=e.touches[0]
 touch={from,x:p.clientX,y:p.clientY,el}
 el.classList.add('pressing')
 touch.timer=setTimeout(()=>{
  if(!el.isConnected||!touch)return
  el.classList.remove('pressing');el.classList.add('lifted')
  if(!opt.quiet&&navigator.vibrate)try{navigator.vibrate(8)}catch{}
  const box=el.getBoundingClientRect(),ghost=el.cloneNode(true)
  ghost.removeAttribute('data-a');ghost.inert=true;ghost.className='drag-card'
  ghost.style.cssText='--cw:'+box.width+'px;left:'+box.left+'px;top:'+box.top+'px;width:'+box.width+'px'
  document.body.append(ghost);touch.ghost=ghost
  ghost.style.transform='translate(0,-22px) rotate(6deg) scale(1.1)'
 },230)
},{passive:true})
app.addEventListener('touchmove',e=>{
 if(!touch)return
 const {clientX:x,clientY:y}=e.touches[0]
 if(!touch.ghost){if(Math.hypot(x-touch.x,y-touch.y)>14)endTouch(false);return}
 e.preventDefault()
 touch.ghost.style.transform='translate('+(x-touch.x)+'px,'+(y-touch.y-22)+'px) rotate(6deg) scale(1.1)'
 const hit=landing(touch.from,x,y)
 touch.to=hit?.to||null
 touch.mark=marking(touch.mark,hit,touch.from)
},{passive:false})
app.addEventListener('touchend',()=>endTouch(true))
app.addEventListener('touchcancel',()=>endTouch(false))
app.addEventListener('contextmenu',e=>{if(touch)e.preventDefault()})
app.addEventListener('click',e=>{if(performance.now()<ignoreTapUntil){e.preventDefault();e.stopPropagation()}},true)
let dragEl=null
app.addEventListener('dragstart',e=>{if(touch||performance.now()<ignoreTapUntil){e.preventDefault();return}drag=source(e);if(drag){e.dataTransfer.setData('text/plain',drag.join(' '));dragEl=e.target.closest('[data-drag]');setTimeout(()=>dragEl?.classList.add('lifted'))}})
app.addEventListener('dragover',e=>{if(!drag)return;e.preventDefault();const hit=landing(drag,e.clientX,e.clientY);dragTo=hit?.to||null;dragMark=marking(dragMark,hit,drag)})
app.addEventListener('drop',e=>{e.preventDefault();const from=drag,to=dragTo;dragMark=marking(dragMark);drag=dragTo=null;if(from&&to&&canMove(from)&&to[1]!==from[1]){move(s[from[0]],from[1],to[1]);update();if(busy)redrawTray();else render();sound('deal')}})
app.addEventListener('dragend',()=>{dragEl?.classList.remove('lifted');dragEl=null;dragMark=marking(dragMark);drag=dragTo=null})
render()
// Give the account its first read before offering to replace a run. A slow
// connection must still allow play from the device's durable copy.
if(storage.owner){
 app.inert=true
 Promise.race([storage.start(),delay(4500)]).finally(()=>{app.inert=false})
}else storage.start()


if(typeof window!=="undefined"){
 window.deskVolume=()=>opt.sound?(opt.soundVolume??80)/100:0
 window.lessonVolume=()=>opt.sound?(opt.soundVolume??80)/100:0
}
