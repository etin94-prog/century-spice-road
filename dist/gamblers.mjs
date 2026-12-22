import {prompts,lateFoes,rosterFoes} from './dng-late.mjs'
import {pins,cups,labels,bundles} from './dng-arcade.mjs'
import {catalog,card,suits,total,values,bonus,hitCounts,hitLine,bust,chips,chipText,charms,charmStates,identity} from './dng-cards.mjs'
import {baseLoss,handOK,useOK,room,chipOn} from './dng-battle.mjs'
import {profile,upgradeProfile,begin,act,decks,levels,unlocked,events,foes,floors,numeric,revealPrice,removalPrice,wagerNames,duplicatePrice,roulettePrice,wakeChance} from './dng-world.mjs'
const root=document.querySelector('#game'),modal=document.querySelector('#detail'),notice=document.querySelector('#notice')
const gear={...charms,...charmStates}
const key='dng-run-v1'
// The site-wide game speed (game-speed.js) paces the pachinko ball and the dealer's turns.
const slow=ms=>(globalThis.GameSpeed?GameSpeed.ms(ms):ms)
let toastTimer,home=true,selected='H',level=0,timer,sound
const panel=document.querySelector('#account')
const web=location.protocol!=='file:'
const cloud=web?(await import('./dng-save.mjs')).openSave(showAccount):null
let offlinePlay=false
let m=load()
function load(){
 try{const v=cloud?structuredClone(cloud.data):JSON.parse(localStorage.getItem(key));if(v?.version===1)return upgradeProfile(v)}catch{warn('저장 기록을 읽지 못했습니다.')}
 return profile()
}
function warn(s){notice.textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>notice.textContent='',5000)}
function save(){
 if(cloud)return cloud.save(m)
 try{localStorage.setItem(key,JSON.stringify(m))}catch{warn('저장 실패 · 브라우저 저장 공간을 확인하세요.')}
}
function tone(f){
 if(!m.sound||!window.AudioContext)return
 sound??=new AudioContext()
 const o=sound.createOscillator(),v=sound.createGain(),t=sound.currentTime
 o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(.065,t);v.gain.exponentialRampToValueAtTime(.001,t+.16)
 o.connect(v).connect(sound.destination);o.start();o.stop(t+.17)
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(a,label,i='',css='',disabled=false)=>'<button class="'+css+'" data-a="'+a+'" data-i="'+esc(i)+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const portraits=['manager','bouncer','alucard','ceo','dracon','celeb','pit','director','chief','hope','despair','apathy','anxiety','landlord']
function rival(k,n,hurt=false){
 const i=portraits.indexOf(k)
 return i>=0&&window.RogueStage?.portrait?.(i,hurt,'face boss')||face(n)
}
function charmIcon(k){
 const i=['umbrella','albatross','spot','chain','mirror','loaded','raven','dragon','lamp','medal'].indexOf(k)
 return i>=0&&window.RogueStage?.stamp?.(10+i,'token charm',0)||'<i class="token charm">✦</i>'
}
const face=n=>'<span aria-hidden="true" class="face '+(n>=16?'boss':'')+'" style="background-position:'+n%4*100/3+'% '+Math.floor(n%16/4)*100/3+'%"></span>'
const chip=n=>'<span class="gold">◈ '+n+'</span>'
const tags=c=>[c.sticker?'뒷면 '+c.sticker:'',c.flipped?'뒤집힘':'',c.foil?'포일':c.handy?'손패':'',c.active?'활용':'',c.locked||c.lock?'잠금':'',c.burn?'버릴 때 소각':'',c.marked?'경고':'',c.stamps?'적립 '+c.stamps:'',c.tokens?'토큰 '+c.tokens:'',c.candles?'초 '+c.candles:'',c.number?'추첨 '+c.number:'',c.cost?'비용 '+c.cost:'',c.memory?'기억 · '+c.memory.name:'',c.gift?'선물 · '+catalog[c.gift]?.name:'',c.elephant?'흰 코끼리':'',c.modified?'위조':'',c.flex?'유동 10점':'',c.ace?(c.ace===1?'1 또는 11':'−1 또는 −11'):''].filter(Boolean).join(' · ')
function paper(c,v){
 const s=suits[c.s][0],mark=c.id==='plain'?({J:'♞',Q:'♛',K:'♚'}[c.face]||s):c.face
 return '<span title="'+esc(c.name+' · '+c.desc)+'" class="paper '+c.s+(c.foil?' foil':'')+(c.tarot?' tarot':'')+'"><b>'+esc(v??(c.id==='plain'&&!c.modified?c.face:c.v))+'<small>'+s+'</small></b><strong>'+esc(mark)+'</strong><em>'+esc(c.id==='plain'?suits[c.s][1]:c.name)+'</em>'+(c.locked?'<i>잠금</i>':'')+'</span>'
}
const back='<span class="paper back"><strong>✦</strong></span>'
const desc=c=>'<b>'+esc(c.name)+' · '+c.v+'</b><small>'+esc(tags(c))+'</small><span>'+esc(c.desc)+(c.id==='cheese'?' 현재 회복 '+(c.power||1):'')+'</span>'
const tile=(c,a,i,more='',disabled=false)=>btn(a,paper(c)+'<span class="copy">'+desc(c)+'<b>'+more+'</b></span>',i,'tile',disabled)
const group=html=>'<div class="choices">'+html+'</div>'
const row=html=>'<div class="row">'+html+'</div>'
const list=cs=>cs.length?'<div class="inventory">'+cs.map(c=>'<div class="tile">'+paper(c)+'<span class="copy">'+desc(c)+'</span></div>').join('')+'</div>':'<p>카드가 없습니다.</p>'
function dialog(title,html){
 clearTimeout(timer)
 modal.innerHTML='<div class="modalhead"><h2 id="heading">'+title+'</h2>'+btn('close','닫기')+'</div>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function help(){
 dialog('주점의 블랙잭',`<rogue-lesson data-game="gamblers"></rogue-lesson><h3>상대 체력을 먼저 0으로 만드세요</h3><p>각자 자기 덱에서 한 장씩 번갈아 뽑습니다. 히트로 한 장을 더 내거나 스탠드로 이번 점수를 확정하세요. 상대 이름 아래에 스탠드 기준이 표시됩니다. A는 1 또는 11, J·Q·K는 10입니다.</p>
 <p>한계는 보통 21입니다. 넘으면 버스트로 0점이 되고, 양쪽이 멈추면 낮은 쪽이 점수 차만큼 피해를 받습니다. 실드부터 줄어듭니다. 둘 다 멈추기 전이라면 특수 효과로 버스트에서 벗어날 수 있습니다.</p>
 <h3>블랙잭으로 이기면</h3><p>한계와 정확히 같은 점수로 이기면 각 문양의 점수 합계만큼 보너스를 받습니다. 동점이면 기본적으로 피해와 보너스가 없습니다.</p>
 <p>♥ 체력 회복　♠ 실드　♣ 추가 피해　♦ 칩 획득<br>✦ 모든 문양　○ 보너스 없음</p>
 <h3>이점과 손패</h3><p>고유 칩으로 이점(AP)을 얻습니다. 손패를 내면 이점 1과 한 턴을 씁니다. 포일은 대전 시작부터 손에 있고 이점이 들지 않습니다. 테이블의 활용 버튼은 이점 1을 쓰며 턴을 넘기지 않습니다. 카드를 눌러 효과를 확인하세요.</p>
 <p>라운드가 끝나면 잠긴 카드를 빼고 버립니다. 뽑을 카드가 없으면 버림패를 섞습니다. 소각한 카드는 다음 대전에 돌아옵니다. 영구 제거한 카드는 돌아오지 않습니다. 실드는 대전마다 초기화됩니다. 다람쥐와 병 속의 칩은 남은 이점을 다음 대전으로 넘깁니다.</p>
 <h3>진행과 저장</h3><p>부적을 고르고 블루칩으로 바텐더와 대전합니다. 주점 중간에 고유 칩을 고릅니다. 상대 초상화를 누르면 시작 덱을, 기록에서는 최근 라운드 정산을 볼 수 있습니다. 주점의 칩은 이 모험에서만 씁니다. 행동할 때 자동 저장하며 테이블 계정으로 로그인하면 공용 동기화를 사용합니다. 다른 기기로 이동하기 전에 서버 저장 완료 표시를 확인하세요. 단축키 H 히트, S 스탠드, N 다음 라운드.</p>
 <p class="muted">공개 규칙을 바탕으로 만든 비공식 한국어판입니다. 카드·이벤트와 난이도, 일부 상대 구성은 원작과 다릅니다.</p>`)
}
function chooseDeck(){
 const max=Math.min(4,m.wins[selected]||0)
 dialog('시작 덱 선택','<p>첫 모험은 하트 덱으로 시작합니다. 덱마다 승리하면 다음 난도가 열립니다.</p>'+
 '<div class="deckgrid">'+Object.entries(decks).sort(([a],[b])=>Number(unlocked(m,b))-Number(unlocked(m,a))).map(([k,[name,hint,lock]])=>btn('deckPick','<b>'+name+'</b><span>'+hint+'</span><small>'+(unlocked(m,k)?(m.wins[k]?'승리 · '+levels[m.wins[k]-1]:'사용 가능'):'해금 · '+lock)+'</small>',k,'option '+(selected===k?'chosen':''),!unlocked(m,k))).join('')+'</div>'+
 '<h3>난이도</h3>'+row(levels.map((s,i)=>btn('level',s,i,i===level?'chosen':'',i>max)).join(''))+
 '<p>'+['기본 규칙','보스가 부적을 갖습니다.','대전마다 임시 소형 타로 5가 추가됩니다.','상대 덱이 강화됩니다.','건물주의 사무실까지 도전합니다.'][level]+'</p>'+
 (m.run&&!['lost','won'].includes(m.run.phase)?'<p>새 모험을 시작하면 진행 중인 모험을 교체합니다. 해금과 기록은 유지됩니다.</p>':'')+btn('begin',decks[selected][0]+' · 모험 시작','','primary wide'))
}
function collection(){
 dialog('수집과 기록','<p>모험 '+m.starts+'회 · 상대 '+m.defeated+'명 격파 · 승리 덱 '+Object.keys(m.wins).length+'종 · 포일 '+(m.foils?.length||0)+'종</p>'+
  '<details><summary>심문 기록</summary><p>기록 기능을 추가한 뒤부터 집계합니다. 카드는 획득 및 영구 제거 횟수, 칩과 부적은 모험을 끝까지 이긴 횟수입니다.</p>'+Object.entries(prompts).map(([kind,title])=>'<h4>'+title+'</h4>'+Object.entries(m.records[kind]).sort((a,b)=>b[1]-a[1]).map(([k,n])=>esc(m.records.samples[k]?.name||chips[k]?.[0]||charms[k]?.[0]||k)+' '+n+'회').join(' · ')).join('')+'</details>'+
  '<label>도감 검색 <input id="lookup" type="search" placeholder="이름 또는 효과"></label> <label><input id="owned" type="checkbox"> 발견한 것만</label>'+
  '<div id="entries"></div>')
 const query=modal.querySelector('#lookup'),owned=modal.querySelector('#owned')
 function render(){
  const match=(text,seen)=>(!owned.checked||seen)&&text.toLowerCase().includes(query.value.trim().toLowerCase())
  const counts=(table,seen)=>seen.filter(k=>k in table).length+' / '+Object.keys(table).length
  const section=(title,table,seen)=>'<details '+(query.value?'open':'')+'><summary>'+title+' '+counts(table,seen)+'</summary>'+Object.entries(table).filter(([k,v])=>match(v.join(' '),seen.includes(k))).map(([k,[n,d]])=>'<p><b>'+(seen.includes(k)?'◆ ':'◇ ')+n+'</b>　'+d+(table===chips?'<br>더블 다운 이상 · '+chipText(k,1):'')+'</p>').join('')+'</details>'
  const cards=Object.values(catalog).filter(c=>match(c.name+' '+c.desc+' '+tags(c)+' '+suits[c.s][1],m.seen.includes(c.id))).map(c=>({...c,name:(m.seen.includes(c.id)?'◆ ':'◇ ')+c.name,foil:m.foils?.includes(identity(c))}))
  modal.querySelector('#entries').innerHTML='<p>◆ 발견　◇ 미발견</p>'+section('고유 칩',chips,m.seenChips||[])+section('행운의 부적',charms,m.seenCharms||[])+section('변화한 부적',charmStates,m.seenCharms||[])+'<h3>특수 카드 '+counts(catalog,m.seen)+'</h3>'+list(cards)
 }
 query.oninput=owned.onchange=render;render()
}
function history(g){
 const rounds=(g.b?(g.b.history||[]):(g.history||[])).slice().reverse()
 return rounds.map(r=>'<details><summary>'+r.round+'라운드 · '+esc(r.msg)+'</summary>'+r.sides.map(p=>'<p>'+esc(p.name)+' '+p.score+' / '+p.limit+'　'+esc(p.cards.join(' · '))+(hitLine(p.hit)?'<br><small data-hit>'+esc(hitLine(p.hit))+'</small>':'')+'</p>').join('')+'</details>').join('')
}
function equipment(g){
 const stats={lamp:'남은 소원 '+g.wishes,well:'적립 '+(g.well||0),crane:'누적 '+(g.crane||0),doll:'핀 '+(g.pins||0),cat:'다음 피해 '+((g.cat||0)+1),seven:'히트 '+((g.hits||0)%7)+' / 7',four:'스탠드 '+((g.fours||0)%4)+' / 4',thirteen:'스탠드 '+((g.stands||0)%13)+' / 13'}
 const contents=[g.chip,...(g.b?.rolled||[])].map(k=>[chips[k][0],chipText(k,g.level)]).concat(g.charms.map(k=>[gear[k][0],gear[k][1]+' '+(stats[k]||'')]))
 return contents.map(([n,d])=>'<h3>'+n+'</h3><p>'+d+'</p>').join('')+(g.b?.sides[1].charms.length?'<h3>상대 부적</h3>'+g.b.sides[1].charms.map(k=>gear[k].join(' · ')).join('<br>'):'')
}
function header(g){
 return '<header><a href="index.html#roguelike">‹ 테이블</a>'+(home?'<span class="brand">BOARD GAME TABLE</span>':btn('home','메뉴'))+'<div class="tools">'+(!home?btn('deck','내 덱 '+g.deck.length)+btn('log','기록'):'')+btn('help','규칙')+btn('sound',m.sound?'소리 켬':'소리 끔')+(document.fullscreenEnabled?btn('full',document.fullscreenElement?'창 모드':'전체 화면'):'')+'</div></header>'
}
function title(g){
 const resume=g&&!['lost','won'].includes(g.phase)
 return '<main class="title"><div class="hero"><div class="eyebrow">BLACKJACK  ◆  ROGUELIKE</div><h1>Dungeons <i>&amp;</i><br>Degenerate<br>Gamblers</h1><p>던전과 퇴폐한 도박꾼들</p><div class="start">'+(resume?btn('resume','이어하기 · '+floors[g.region][0],'','primary'):'')+btn('new','새 모험','',resume?'':'primary')+btn('collection','수집과 기록')+'</div></div></main><footer>1인 플레이　·　자동 저장　·　비공식 한국어 구현</footer>'
}
function status(g){
 return '<div class="status"><b>'+g.depth+'층　'+floors[g.region][0]+(g.path?'　'+Math.min(g.step+1,g.path.length)+' / '+g.path.length:'')+'</b><span>'+decks[g.key][0]+' · '+levels[g.level]+'</span><span class="life">♥ '+g.hp+' / '+g.max+(g.lostIdentity?' · 회복 불가':'')+'</span>'+chip(g.money)+(g.chip?btn('gear',chips[g.chip][0]+' · 부적 '+g.charms.length):'')+'</div>'
}
function page(kicker,title,sub,body){
 return '<section class="panel"><div class="eyebrow">'+kicker+'</div><h2>'+title+'</h2><p>'+sub+'</p>'+body+'</section>'
}
const opt=(i,title,detail,art='')=>btn('pick',art+'<b>'+title+'</b><span>'+detail+'</span>',i,'option')
function stage(g){
 const options=f=>group(g.options.map(f).join(''))
 switch(g.phase){
 case 'mark':return page('LUCKY CHARM',charms[g.picks[0]][0],charms[g.picks[0]][1],group(g.deck.map((c,i)=>tile(c,'select',i,'지정')).join('')))
 case 'chip':return page('UNIQUE CHIP','고유 칩을 고르세요','이점(AP)을 얻는 방법이 결정됩니다. 이점은 손패와 카드 능력에 씁니다.',options((k,i)=>opt(i,chips[k][0],chipText(k,g.level),'<i class="token">◆</i>'))+btn('reroll','다시 뽑기 · 100칩','','',g.money<100))
 case 'swap':return page('UNIQUE CHIP','새 고유 칩','기존 고유 칩을 교체합니다.',options((k,i)=>opt(i,chips[k][0],chipText(k,g.level))))
 case 'charm':return page('LUCKY CHARM','행운의 부적',g.depth===1?'블루칩을 들고 시작합니다. 주점 중간에 고유 칩을 고를 수 있습니다.':'모험 내내 효과가 이어집니다.',options((k,i)=>opt(i,...charms[k],charmIcon(k)))+(g.depth===1||g.swapped?'':btn('swap','고유 칩 교체 · 모험당 한 번 · 500칩','','',g.money<500)))
 case 'fight':return page('NEXT','다음 선택',g.options.every(k=>events[k])?'이벤트 하나를 고르세요.':g.options.some(k=>events[k])?'대전 또는 이벤트 중 하나를 고르세요.':'상대를 고르면 대전이 시작됩니다.',options((k,i)=>{if(events[k])return opt(i,events[k][0],events[k][1],'이벤트');const [name,f,h,c,t]=foes[k];return opt(i,name,'체력 '+(k==='fan'?g.hp:h)+' · '+(t+Number(g.charms.includes('salt')))+'점 스탠드 · '+c+'칩',rival(k,f))}))
 case 'route':return page('CHOOSE A PATH','어디로 갈까요?','다음 지역의 첫 상대와 맞붙습니다.',options((k,i)=>opt(i,floors[k][0],'첫 상대 · '+foes[floors[k][1]][0],face(foes[floors[k][1]][1]))))
 case 'event':case 'shop':return page('JACK’S TAVERN',g.phase==='shop'?'상점 거리':'잠시 쉬어 갈 곳','한 곳을 선택하세요.',options((k,i)=>opt(i,...events[k])))
 case 'reward':return page('VICTORY',g.lastFoe+' 격파 · '+chip(g.payout),esc(g.log.slice(-4,-1).join('　·　'))+'<br>덱에 넣을 한 장을 고르세요. 숨은 카드를 공개한 뒤에도 다른 카드를 고를 수 있습니다.',group(g.offers.map((c,i)=>i===3&&!g.open?btn('reveal',back+'<b>'+(g.charms.includes('bird')?esc(c.name):'숨은 카드')+' 공개 · '+revealPrice(g)+'칩</b>','','option',g.money<revealPrice(g)):tile(c,'pick',i,'덱에 추가')).join(''))+btn('skip','보상 건너뛰기'))
 case 'tarot':return page('FORTUNE TELLER','타로 점술',g.depth===5?'마지막 한 장을 공개해 체력 10을 회복하세요. 건물주가 이 카드를 가져갑니다.':'한 장을 공개할 때마다 체력 10을 회복합니다. 선택하지 않은 타로는 다음 점술에 다시 등장합니다.',group(g.offers.map((c,i)=>g.revealed.includes(i)?tile(c,'pick',i,g.depth===5?'건물주에게 넘기기':'가져가기'):btn('turn',back+'뒤집기 · 체력 +10',i,'option')).join('')))
 case 'won':case 'lost':{
  const last=g.phase==='lost'&&g.b?.sides[0]
  const recap=last&&!veiled(g.b)?'<br>마지막 패 '+total(last)+' / 한도 '+last.limit+' · '+(bust(last)?'버스트 · ':'')+(window.rogueReview?.('gamblers',{sum:total(last),limit:last.limit})||''):''
  return page('END OF RUN',g.phase==='won'?'주점을 정복했습니다':'모험이 끝났습니다',floors[g.region][0]+' · '+g.won+'명 격파 · 최종 덱 '+g.deck.length+'장'+recap+'<br>'+esc(g.log.slice(-3).join('　·　')),(window.RogueStage?.art(g.phase==='won')||'')+row(btn('new','새 모험','','primary')+btn('collection','수집과 기록')+btn('home','메뉴로')))
 }
 case 'battle':return battle(g)
 default:return shop(g)
 }
}
function arcade(g,deck){
 const x=g.game,id=g.phase
 if(x?.forget)return '<h3>기억 상실 · 한 장 영구 제거</h3>'+group(x.forget.map(i=>tile(g.deck[i],'forget',i,'영구 제거')).join(''))
 if(x?.prizes)return group(x.prizes.map((c,i)=>tile(c,'claim',i,'받기')).join(''))+btn('passPrize','이 보상 건너뛰기')
 if(x?.remove)return '<h3>제거할 카드</h3>'+deck()+btn('passPrize','제거 건너뛰기')
 switch(id){
 case 'duplicate':return g.count>=4?'<p>복제를 모두 사용했습니다.</p>':'<p>다음 복제 '+duplicatePrice(g)+'칩 · '+g.count+' / 4회</p>'+deck('select',g.money<duplicatePrice(g))
 case 'cart':case 'surrender':return list(x.indices.map(i=>g.deck[i]))+btn('accept',id==='cart'?'두 장 제거':'넘기기','','primary',g.deck.length<=x.indices.length)
 case 'exchange':return group(x.cards.map((c,i)=>c?tile(c,'offer',i,x.choice===i?'선택됨':'교환받기'):'').join(''))+(x.choice==null?'':'<h3>넘길 카드</h3>'+deck())
 case 'boxes':return btn('buyBox','상자 열기 · 99칩','','primary',g.money<99)
 case 'crypto':return x.held?row(btn('wait','시세 더 보기')+btn('sell',x.quote+'칩에 매각','','primary')):btn('invest','150칩 투자','','primary',g.money<150)
 case 'fish':return group(x.cards.map((c,i)=>tile(c,'guess',i,'이 카드로 추측')).join(''))
 case 'corner':return row(btn('escape','150칩 내기',0,'',g.money<150)+btn('escape','무작위 한 장 제거',1,'',g.deck.length<2)+btn('escape','체력 −8',2))
 case 'roulette':return btn('roll','돌리기 · '+roulettePrice(g)+'칩','','primary',g.money<roulettePrice(g)||!g.deck.some(c=>c.id==='plain'&&/^-?\d+$/.test(c.face)))+list(g.deck)
 case 'monte':return x.step<0?list(x.cards)+btn('deal','뒤집기 · 85칩','','primary',g.money<85):
  row(x.cards.map((_,i)=>btn('guess',back+'<br>'+(i+1)+'번',i,x.swap?.includes(i)?'chosen':'',x.step!==5)).join(''))+
  (x.step<5?btn('shuffle','자리 바꾸기 · '+x.step+' / 5','','primary'):'<p>가져갈 한 장을 고르세요.</p>')
 case 'crown':return (x.dice?'<p>선택 '+wagerNames[x.bet]+'　·　결과 '+x.dice.map(i=>wagerNames[i]).join(' / ')+'</p>':'')+row(wagerNames.map((n,i)=>btn('bet',n,i,'',g.money<21)).join(''))
 case 'labFlip':case 'sticker':return group(g.deck.map((c,i)=>tile(c,'select',i,id==='sticker'?(c.sticker||'붙이기 · 50칩'):'뒤집기 · '+(-c.v)+'점 · 100칩',id==='sticker'?!!c.sticker||g.money<50:g.money<100)).join(''))
 case 'interrogation':{
  const q=x.questions[x.index],answered=q.answer!=null
  return '<p>심문 '+(x.index+1)+' / 3　·　정답 '+x.correct+'개</p><h3>'+prompts[q.kind]+'</h3>'+
   group(q.options.map(({k,count,card:c},i)=>{
    const [name,hint]=c?[c.name,c.desc]:(q.kind==='chips'?chips:charms)[k]
    return btn('answer',(c?paper(c):'')+'<span class="copy"><b>'+esc(name)+'</b><span>'+esc(hint)+'</span>'+
     (answered?'<b>'+count+'회'+(q.answer===i?' · 내 답':'')+'</b>':'')+'</span>',i,'tile',answered)
   }).join(''))+
   (answered?'<h3 style="color:'+(q.correct?'#91edaa':'#ff9898')+'">'+(q.correct?'정답입니다':'오답입니다')+'</h3>'+btn('continueQuiz',x.index===2?'심문 마치기':'다음 질문','','primary'):'')
 }
 case 'teleport':return x.finished?btn('retryPod','다시 실험하기 · 99칩','','primary',g.money<99):'<p>회복량은 0, 10, 30 중 하나입니다.</p>'+row(x.pods.map((n,i)=>btn('pod',(i+1)+'번 · '+(x.open===i?'공개됨 · '+n:x.first==null?'선택':x.first===i?'유지':'변경'),i,'',x.open===i)).join(''))
 case 'labRats':{
  const parts=['두뇌 · 문양','코 · 낮은 점수','다리 · 높은 점수']
  const chosen=x.parts.map((j,i)=>parts[i]+'　'+esc(g.deck[j].name)).join('<br>')
  if(x.parts.length<3)return '<p>'+chosen+'</p><h3>'+parts[x.parts.length]+' 선택</h3>'+group(g.deck.map((c,i)=>tile(c,'part',i,'선택',g.deck.length>=3&&x.parts.includes(i))).join(''))
  return '<p>'+chosen+'</p><h3>치즈까지 경주 · '+x.turn+'턴</h3><div class="row">내 쥐 <progress max="30" value="'+x.distance[0]+'"></progress> 🧀 <progress style="direction:rtl" max="30" value="'+x.distance[1]+'"></progress> 상대 쥐</div>'+
   (x.done?'':btn('race',x.turn?'다음 구간':'경주 시작','','primary'))
 }
 case 'pachinko':return pachinko(g)
 default:return deck('select',id!=='copy'&&g.deck.length<2)
 }
}
function pachinko(g){
 const x=g.game,b=x.ball
 const board='<svg viewBox="0 0 240 202" role="img" aria-label="파친코 핀과 보상 주머니" style="display:block;width:min(100%,380px);margin:12px auto;background:#124839;border:4px solid #ad8346;border-radius:38% 38% 18% 18%">'+
  pins.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2" fill="#f7e6b7"/>').join('')+
  cups.map(([x,y],i)=>'<path d="M'+(x-12)+' '+y+'q12 24 24 0" fill="#a25132" stroke="#ffd47a" stroke-width="2"/><text x="'+x+'" y="'+(y+24)+'" fill="#fff" font-size="10" text-anchor="middle">'+labels[g.game.slots[i]]+'</text>').join('')+
  (b?'<circle id="ball" cx="'+b.x+'" cy="'+b.y+'" r="4" fill="#fff" stroke="#ffc437"/>':'')+'</svg>'
 const info={gift:(x.gift.foil?'포일 ':'')+x.gift.name+' 한 장 영구 획득',limb:'최대 체력 −10, 250칩 획득(지급액 추정)',identity:'완전 회복 후 이번 모험 내내 회복 불가',star:'선물 주머니의 카드를 포일로 강화',mystery:'기억 상실 · 무작위 후보 최대 5장 중 한 장 영구 제거'}
 const guide='<details open><summary>주머니 보상</summary>'+x.slots.map(k=>'<p><b>'+labels[k]+'</b>　'+esc(info[k])+'</p>').join('')+'</details>'
 const controls=!x.chosen?row(bundles.map(([n,cost],i)=>btn('bundle',n+'개 · '+(cost?cost+'칩':'무료'),i,'',!!cost&&g.money<cost)).join('')):
  '<p>남은 공 '+x.balls+'개 · 발사 세기 '+x.power+'</p>'+
  (b?btn('shake','흔들기','','primary'):!x.balls?'<p>공을 모두 사용했습니다. 나가기를 눌러 이동하세요.</p>':
   '<label>약하게 <input aria-label="발사 세기" type="range" min="0" max="100" value="'+x.power+'" id="strength"> 강하게</label>'+
   row([10,30,50,70,90].map(n=>btn('power',String(n),n,x.power===n?'chosen':'')).join(''))+btn('launch','발사','','primary'))
 return board+controls+guide
}
function shop(g){
 const id=g.phase,[title,sub]=events[id]
 const deck=(a='select',disabled=false)=>group(g.deck.map((c,i)=>tile(c,a,i,'선택',disabled)).join(''))
 let body=''
 switch(id){
 case 'eight':case 'four':case 'found':body=group(g.offers.map((c,i)=>c?tile(c,'buy',i,chip(g.price)+' 구매',g.money<g.price):'').join(''));break
 case 'slots':body=list(g.offers)+row(btn('bundle','모두 구매 · 99칩','','primary',g.money<99)+btn('spin','다시 돌리기 · 33칩','','',g.money<33));break
 case 'inn':body=row(['체력 +3 · 무료','무작위 한 장 제거, 체력 +8 · 45칩','체력 +15 · 65칩'].map((s,i)=>btn('rest',s,i,'',g.money<[0,45,65][i]||i===1&&g.deck.length<2)).join(''));break
 case 'passage':body=btn('cross','통로로 이동');break
 case 'memory':body='<p>남은 시도 '+(4-g.count)+'</p><div class="memory">'+g.offers.map((c,i)=>btn('turn',g.matched.includes(i)||g.shown.includes(i)?paper(c):back,i,'bare',g.matched.includes(i)||g.count>=4)).join('')+'</div>';break
 case 'sofa':body='<p>이번에 깨어날 확률 약 '+Math.round(100*wakeChance(g))+'%</p>'+row(btn('steal','30칩 가져오기')+(g.sofaCard?tile(g.sofaCard,'take',0,'가져오기'):btn('take','카드 가져오기')))+'<h3>카드 제거</h3>'+deck('drop',g.deck.length<2);break
 case 'forge':body=group(g.deck.map((c,i)=>numeric(c)?'<div class="option">'+paper(c)+row(btn('down','−1',i,'',g.money<45)+btn('up','+1',i,'',g.money<45))+'</div>':'').join(''));break
 case 'remove':body='<p>'+(g.count<3?'제거 비용 '+removalPrice(g)+'칩':'제거 완료')+'</p>'+deck('select',g.count>=3||g.money<removalPrice(g)||g.deck.length<2);break
 case 'trade':body='<p>'+(g.count<3?'다음 회복량 '+[8,13,18][g.count]:'교환 완료')+'</p>'+deck('select',g.count>=3||g.deck.length<2);break
 case 'printshop':body=row(btn('print','인쇄 오류 + 무작위 3장',0)+btn('print','투척 카드 · 체력 −11',1));break
 case 'layoffs':body=g.groups.length<6?'<p>덱에 카드가 부족합니다.</p>':group([0,1].map(i=>'<div>'+list(g.groups.slice(i*3,i*3+3).map(j=>g.deck[j]))+btn('keep','이 세 장 남기기',i)+'</div>').join(''))+btn('keep','두 묶음 모두 제거',2,'',g.deck.length<=6);break
 case 'taxes':case 'drink':{
  const plans=id==='drink'?['무료 · 체력 −3','40칩 · 체력 −8 · 적립 카드','65칩 · 체력 −6 · 도장 3개 적립 카드']:['1,000칩 · 제거','체력 −10 · 소형 타로 5로 교체','전 재산과 체력 10 · 제거']
  const prices=id==='drink'?[0,40,65]:[1000,0,g.money]
  body=row(plans.map((s,i)=>btn('plan',s,i,g.selected===i?'chosen':'',g.money<prices[i])).join(''))+'<h3>대상 카드</h3>'+deck('select',g.deck.length<2||g.money<prices[g.selected]);break
 }
 default:body=arcade(g,deck)
 }
 const estimate=['interrogation','teleport','labRats','pachinko','labFlip','sticker','crypto','fish','corner','boxes','crown','roulette','sofa'].includes(id)
 const leaving=id==='cart'?'떠나기 · 체력 +10':id==='monte'&&g.game.step<0?'떠나기 · 체력 +8':'떠나기 →'
 const busy=id==='pachinko'&&!!(g.game.ball||g.game.forget)||id==='interrogation'&&g.game.questions[0].answer!=null
 return page('INTERLUDE',title,sub+' '+esc(g.note||''),(estimate?'<p class="muted">일부 비용·확률·효과는 공개 자료를 바탕으로 추정했습니다.</p>':'')+btn('leave',leaving,'','',busy)+body)
}
const concealed=(b,p)=>!b.result&&(p.table.some(c=>c.id==='rmoon'&&!c.inactive)||b.sides[1-p.side].table.some(c=>c.id==='moon'&&!c.inactive))
const veiled=b=>b?.sides.some(p=>concealed(b,p))
function side(g,p){
 const b=g.b,ai=p.side,v=values(p),t=total(p),over=bust(p),bj=t===p.limit
 const ready=!b.result&&!b.turn&&!b.pending
 const cards=p.table.map((c,i)=>'<div class="slot">'+btn(ai?'foeCard':'myCard',paper(c,v[i]),i,'bare')+(c.active&&!ai?btn('use','활용 · 1',i,'tiny',!ready||!useOK(p,c)):'')+'</div>').join('')
 const hidden=concealed(b,p)
 const stat=over?'버스트 → 0':p.stood?'스탠드':bj?'블랙잭':'진행 중'
 return '<section class="side'+(p.hp<=p.max/4?' critical':'')+'"><div class="id">'+(ai?btn('foeDeck',rival(p.id,p.face,p.hp<=p.max/2)+'<small>상대 덱</small>','','bare portrait'):face(g.lostIdentity?6:15))+'<div><b>'+p.name+'</b><span class="life">♥ '+Math.max(0,p.hp)+' / '+p.max+'</span><meter min="0" max="'+p.max+'" value="'+Math.max(0,p.hp)+'"></meter><small>실드 '+p.shield+' · '+(ai?p.stop+'점 스탠드 · '+p.money+'칩':'이점 '+p.ap)+'</small></div></div><div class="spread">'+(hidden?p.table.map((c,i)=>back+(!ai&&c.active?btn('use','활용 · 1',i,'tiny',!ready||!useOK(p,c)):'')).join(''):(cards||'<span class="empty">카드를 놓는 곳</span>'))+'</div><div class="score '+(hidden?'':over?'over':bj?'bj':'')+'"><b>'+(hidden?'?':t)+'</b> / '+p.limit+'<small>'+(hidden?'뒷면':stat)+'</small></div><div class="piles">'+btn(ai?'foeDraw':'draw','뽑기 '+p.draw.length+(!ai&&p.draw.at(-1)?.sticker?' · '+p.draw.at(-1).sticker:''))+btn(ai?'foeBin':'bin','버림 '+p.bin.length)+'</div></section>'
}
function decisionHint(b){
 const [p]=b.sides
 if(veiled(b))return '달 효과로 이번 라운드의 기록이 가려집니다.'
 if(bust(p))return '한도 '+(total(p)-p.limit)+' 초과 · 정산 전 효과로 회복하지 못하면 0점'
 if(!room(p))return '테이블이 가득 찼습니다. 히트 불가'
 const {over,size}=hitCounts(p)
 // E7: the draw risk is counted from public numbers; the hand is what can actually be played now.
 const usable=p.hand.filter(c=>handOK(p,c)),fit=usable.filter(c=>total({table:[...p.table,c],limit:p.limit})<=p.limit).length
 const option=usable.length?' · 손패 '+usable.length+'장 사용 가능'+(fit<usable.length?'(숫자로 한도 안 '+fit+'장)':''):''
 const {deficit,exposed,piercing}=baseLoss(b)
 const danger=deficit?' · '+(piercing?'관통 ':'')+(exposed?'기본 피해 −'+exposed+(exposed>=p.hp?' 치명적':''):'실드로 기본 피해 흡수'):''
 return '여유 '+(p.limit-total(p))+'점'+danger+' · '+(size?'효과 전 초과 '+over+'/'+size+'장'+option:p.bin.length?'다음 뽑기 전 재섞기':'뽑을 카드 없음')
}
function roundGuide(b){
 if(!b||veiled(b))return ''
 const [p,q]=b.sides
 const {over,hand,size}=hitCounts(p)
 const {deficit,blocked,exposed,piercing}=baseLoss(b)
 const margin='<p data-shield-gap>지금 두 점수가 그대로라면 내 기본 피해 '+deficit+'점 · 실드로 '+blocked+'점 흡수 · 체력 손실 '+exposed+'점'+
  (exposed>=p.hp&&p.hp>0?' (치명적)':'')+(piercing?' · 현재 실드 관통':'')+'<br>현재 점수와 관통 상태 기준입니다. 이후 행동·발동 효과·추가 피해·배율은 제외합니다.</p>'
 const sums=values(p).map(v=>v<0?'('+v+')':v).join(' + ')||'0'
 return '<section data-round-guide><h3>이번 라운드</h3><p>내 카드 '+esc(sums)+' = '+total(p)+' / 한도 '+p.limit+
  ' · 실드 '+p.shield+' · 체력 '+Math.max(0,p.hp)+'</p><p>상대 '+total(q)+' / 한도 '+q.limit+(q.stood?' · 스탠드':'')+'</p>'+
  margin+(size&&room(p)&&!bust(p)?'<p>뽑기 더미 '+size+'장 중 숫자만으로 한도 초과 '+over+'장 (약 '+Math.round(100*over/size)+'%) · 손패행 '+hand+'장. 에이스 조정은 포함하며 효과와 뽑는 순서는 반영하지 않습니다.</p>':'')+
  '<p>히트 → 한 장을 뽑아 카드 효과를 처리합니다. 손패로 들어간 카드는 내기 전까지 합계에서 빠집니다.</p>'+
  '<p>스탠드 → 뽑기를 멈추고 스탠드 효과를 처리합니다. 상대가 행동하면 점수가 바뀔 수 있습니다.</p>'+
  '<p>정산 → 한도를 넘긴 쪽은 0점입니다. 기본 피해는 두 점수의 차이이며, 추가 효과와 실드에 따라 실제 체력 손실이 달라집니다.</p></section>'
}
function battle(g){
 const b=g.b,[p,q]=b.sides,ready=!b.turn&&!b.pending&&!b.result
 const peek=Math.max(p.peek,Number(p.table.some(c=>c.id==='priest')))
 const charge=(chipOn(g,'pepper')?btn('charge','이점 +1 · 피해 '+(g.level?5:3),0,'',!ready):'')+
  (chipOn(g,'bargain')?btn('charge','이점 +1 · '+(g.level?21:10)+'칩',1,'',!ready||p.money<(g.level?21:10)):'')+
  (g.charms.includes('lamp')?btn('wish','소원 · '+g.wishes+'회','','',!ready||!g.wishes||!p.draw.length):'')
 const source=b.pending&&p.table.find(c=>c.uid===b.pending.uid)
 const actions=b.result?btn('next','다음 라운드 →','','primary'):b.pending?'<b>'+esc(b.pending.title||source?.name||'효과 선택')+'</b>'+b.pending.options.map(o=>btn('target',esc(o.label),o.key,'primary')).join(''):btn('hit','히트 <small>H</small>','','primary',!ready||bust(p)||!room(p))+btn('stand','스탠드 <small>S</small>','','stand',!ready)+charge
 const hand=p.hand.map((c,i)=>'<div class="slot">'+btn('held',paper(c),i,'bare')+btn('hand','내기 · '+(c.foil?'무료':'1 AP'),i,'tiny',!ready||!handOK(p,c))+'</div>').join('')
 const bonusNow=bonus(p)
 return '<section class="felt" data-region="'+g.region+'">'+side(g,q)+'<div class="line"><span>ROUND '+b.round+'</span><b aria-live="polite">'+(b.result|| (b.pending?'카드 효과를 선택하세요':b.turn?q.name+'의 차례':bust(p)?'버스트 · 효과 사용 또는 스탠드':'내 차례'))+'</b>'+btn('log','대전 기록')+'</div>'+side(g,p)+'</section>'+
 '<div class="controls'+(b.pending?' choosing':'')+'">'+row(actions)+'<div class="hint">'+esc(ready?decisionHint(b):veiled(b)?'달 효과로 이번 라운드의 기록이 가려집니다.':b.result?g.log.slice(-3).join('　·　'):g.log.at(-1)||'')+'</div></div>'+
 '<div class="rack"><div><b>손패 '+p.hand.length+'　·　이점 '+p.ap+'</b><small>'+(b.rolled||[g.chip]).map(k=>chips[k][0]+' · '+chipText(k,g.level)).join('<br>')+'</small></div><div class="spread">'+hand+'</div><small>'+(concealed(b,p)?'달 · 보너스 비공개':'블랙잭 승리 시　♥ '+bonusNow.H+'　♠ '+bonusNow.S+'　♣ '+bonusNow.C+'　♦ '+bonusNow.D)+'</small></div>'+
 (peek?'<p class="peek">다음 카드　'+p.draw.slice(-peek).reverse().map(c=>esc(c.name)).join(' → ')+'</p>':'')
}
function summary(x){
 const v=x.data,g=v.run
 return esc(new Date(x.at).toLocaleString('ko-KR'))+' · 모험 '+Number(v.starts)+'회 · 격파 '+Number(v.defeated)+'명'+(g?' · '+esc(floors[g.region]?.[0])+' '+Number(g.step+1)+'번째 · 체력 '+Number(g.hp):'')
}
function showAccount(){
 if(!cloud)return
 const {owner,status,conflict,checked}=cloud
 const wasBlocked=root.inert
 root.inert=!!conflict||(!checked&&!offlinePlay)
 if(wasBlocked!==root.inert)draw()
 if(conflict){
  clearTimeout(timer)
  if(modal.open)modal.close()
 }
 panel.innerHTML=row((typeof Wallet==='undefined'?'':btn('account',owner?esc(owner)+' · 계정':'로그인 · 가입'))+
  '<span role="status">'+esc(status)+'</span>'+(owner?btn('sync','다시 확인'):'')+
  (owner&&cloud.backups.length&&!conflict?btn('backups','백업 복원'):'')+
  (!checked&&!offlinePlay&&!conflict?btn('offline','기기 기록으로 진행'):''))
 if(conflict)panel.innerHTML+='<div class="panel"><h3>어느 기록으로 이어갈까요?</h3><p>선택하지 않은 기록도 이 기기의 계정별 백업에 남습니다.</p>'+
  row(btn('remoteSave','서버 · '+summary(conflict.remote),'','primary')+btn('localSave','이 기기 · '+summary(conflict.local)))+'</div>'
}
function draw(){
 clearTimeout(timer)
 const g=m.run
 if(home)window.RogueStage?.scene?.()
 else{
  const q=g.phase==='battle'?g.b.sides[1]:null
  const zone=({tavern:0,lounge:0,basement:1,vip:2,casino:2,office:3,lab:3,watch:3,hope:2,landlord:3})[g.region]??4
  const i=portraits.indexOf(q?.id)
  window.RogueStage?.scene?.(zone,q&&q.hp<=q.max/2,q?.id===floors[g.region][3],g.phase==='won'?1:g.phase==='lost'?-1:0,i<0?zone:i)
 }
 root.innerHTML=header(g)+(home?title(g):'<main'+(g.phase==='battle'?' class="table"':'')+'>'+status(g)+stage(g)+'</main>')
 if(root.inert)return
 if(!home&&!modal.open&&g.phase==='pachinko'&&g.game?.ball)timer=setTimeout(()=>dispatch('tick'),slow(48))
 if(!home&&!modal.open&&g.phase==='battle'&&g.b.turn&&!g.b.pending&&!g.b.result)timer=setTimeout(()=>{if(!modal.open)dispatch('cpu')},slow(410))
}
function dispatch(a,i){
 switch(a){
 case 'account':Wallet.open('login');return
 case 'full':
  // Fullscreen hides the browser bars, which matters most on a landscape phone.
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>warn('이 브라우저에서는 전체 화면을 열 수 없습니다.'))
  return
 case 'sync':cloud.sync();return
 case 'offline':offlinePlay=true;showAccount();draw();return
 case 'remoteSave':case 'localSave':cloud.resolve(a==='localSave');return
 case 'backups':dialog('이 기기의 계정 백업','<p>복원하면 현재 기록도 백업에 남습니다.</p>'+cloud.backups.map(x=>btn('restore',summary(x)+' 복원',x.rev)).join(''));return
 case 'restore':cloud.restore(String(i));return
 }
 if(root.inert)return
 const old=m.run?.phase
 const before=old==='battle'?m.run.b.sides.map(p=>[p.hp,p.shield,p.table.length,p.stood,bust(p),total(p)]):null
 const priorLog=before?m.run.log.slice():[]
 const g=m.run,p=g?.b?.sides[0],q=g?.b?.sides[1]
 if(a==='tick'&&(home||modal.open||g?.phase!=='pachinko'))return
 if(a!=='sound'&&a!=='cpu'&&a!=='tick')tone(({hit:370,stand:220,cpu:270,pick:550,next:440})[a]||325)
 switch(a){
 case 'close':modal.close();return
 case 'help':help();if(globalThis.GameSpeed)GameSpeed.mount(modal,{label:'게임 속도',note:'카드 연출·파칭코 공·바텐더 차례 속도 · 모든 게임에 함께 적용되고 아이디에 저장됩니다.',before:modal.querySelector('.modalhead')?.nextElementSibling});return
 case 'collection':collection();return
 case 'new':selected=g?.key||'H';level=0;chooseDeck();return
 case 'deckPick':selected=i;level=0;chooseDeck();return
 case 'level':level=i;chooseDeck();return
 case 'begin':begin(m,selected,level,crypto.getRandomValues(new Uint32Array(1))[0]);window.RogueStage?.intro?.();home=false;modal.close();break
 case 'home':home=true;break
 case 'resume':home=false;break
 case 'sound':m.sound=!m.sound;break
 case 'deck':dialog('내 덱 · '+g.deck.length+'장',list(g.deck));return
 case 'log':dialog('모험 기록',roundGuide(g.b)+history(g)+(veiled(g.b)?'<p>달 효과가 끝나면 기록을 공개합니다.</p>':g.log.slice().reverse().map(x=>'<p>'+esc(x)+'</p>').join(''))||'아직 기록이 없습니다.');return
 case 'gear':dialog('고유 칩과 부적',equipment(g));return
 case 'foeDeck':dialog(q.name+' · 시작 덱','<p class="muted">이번 대전의 실제 시작 구성입니다. '+(lateFoes[q.id]?'영상과 추정으로 재구성했습니다. 이름, 수치, 카드 종류와 매수가 원작과 다를 수 있습니다.':rosterFoes[q.id]?'2.0 추가 상대로, 팬 위키 자료로 재구성했습니다. 쉬움·어려움 배정과 일부 카드가 원작과 다를 수 있습니다.':'원작과 대조되지 않은 상대는 일부 수치와 카드가 다를 수 있습니다.')+'</p>'+list(g.b.enemyDeck||[...q.draw,...q.table,...q.bin,...q.ashes]));return
 case 'draw':case 'foeDraw':dialog('뽑기 더미 · 순서 비공개',list([...(a==='draw'?p:q).draw].sort((x,y)=>x.name.localeCompare(y.name))));return
 case 'bin':case 'foeBin':dialog('버림패 · 위에서부터',list([...(a==='bin'?p:q).bin].reverse()));return
 case 'myCard':case 'foeCard':case 'held':dialog('카드 정보',list([(a==='held'?p.hand:a==='myCard'?p.table:q.table)[i]]));return
 default:act(m,a,i)
 }
 save()
 // Keep the shake button mounted while the ball moves, including on touch.
 if(a==='tick'&&g.game?.ball){
  const dot=root.querySelector('#ball')
  if(dot){
   dot.setAttribute('cx',g.game.ball.x);dot.setAttribute('cy',g.game.ball.y)
   timer=setTimeout(()=>dispatch('tick'),slow(48));return
  }
 }
 draw()
 if(!home&&window.RogueStage){
  const {cue,theme}=window.RogueStage,run=m.run
  if(run?.phase==='battle'){
   const b=run.b,enemy=b.sides[1],boss=enemy.id===floors[run.region][3]
   theme(boss)
   if(!before)cue(boss?'boss':'deal',boss?'보스 등장':'','.felt .face')
   else if(!veiled(b)){
    // The rolling log drops old entries. Compare the suffix to avoid reusing a prior hit.
    let overlap=Math.min(priorLog.length,run.log.length)
    while(overlap&&!priorLog.slice(-overlap).every((line,j)=>line===run.log[j]))overlap--
    const entries=run.log.slice(overlap)
    for(const [i,player] of b.sides.entries()){
     const [hp,shield,n,stood,over,sum]=before[i],side=i?'.side:first-of-type':'.side:last-of-type'
     const damage=hp-player.hp,block=shield-player.shield
     const pierced=entries.some(line=>line.startsWith(player.name+' 피해 ')&&line.includes('실드 관통'))
     if(damage>0){
      window.RogueStage.accent(side+' .face',[{filter:'brightness(1.75) sepia(.8)',scale:'.91'},{filter:'none',scale:'1'}],310)
      cue(pierced?'pierce':'hit',(pierced?'관통 · ':'')+'체력 −'+damage,side+' .life')
     }
     else if(damage<0)cue('heal','체력 +'+(-damage),side+' .life')
     else if(block>0&&entries.some(line=>line.startsWith(player.name+' 피해 ')&&line.includes('실드 흡수')))cue(player.shield?'shield':'break','실드 −'+block,side+' .id')
     else if(!over&&bust(player))cue('bust','버스트',side+' .score')
     else if(sum!==total(player)&&total(player)===player.limit)cue('rare','블랙잭',side+' .score')
     else if(player.table.length>n)cue('deal','',side+' .spread .slot:last-child')
     else if(!stood&&player.stood)cue('stand','스탠드',side+' .score')
    }
   }
  }else if(run?.phase!==old){
   theme(false)
   if(run?.phase==='won'||run?.phase==='lost')cue(run.phase==='won'?'win':'loss',run.phase==='won'?'주점 정복':'모험 종료','main h2')
   else if(run?.phase==='reward')cue('coin','전투 승리','main h2')
  }
 }
 if(old!==m.run?.phase||['home','resume','begin'].includes(a))window.scrollTo(0,0)
}
document.addEventListener('change',e=>{if(e.target.id==='strength')dispatch('power',Number(e.target.value))})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el||el.disabled)return
 const {a,i}=el.dataset;dispatch(a,i!==''&&Number.isFinite(Number(i))?Number(i):i)
})
modal.addEventListener('close',draw)
document.addEventListener('fullscreenchange',()=>{if(!modal.open)draw()})
modal.addEventListener('click',e=>{if(e.target===modal&& !modal.matches(':hover'))modal.close()})
document.addEventListener('keydown',e=>{
 if(home||modal.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector("#walletDialog[open]")||m.run.phase!=='battle')return
 const a=({h:'hit',s:'stand',n:'next'})[e.key.toLowerCase()]
 if(a)root.querySelector('[data-a="'+a+'"]')?.click()
})
if(cloud){showAccount();cloud.start()}
else window.addEventListener('storage',e=>{if(e.key===key||!e.key){m=load();home=true;modal.close();draw()}})
draw()

if(typeof window!=="undefined") window.deskVolume=()=>Number(m.sound);
