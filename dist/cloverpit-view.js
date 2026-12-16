(() => {
  const D=PitData,E=Pit,f=E.fmt,root=document.querySelector('#game'),dialog=document.querySelector('dialog')
  const key='board.cloverpit.v1'
  let s,warning='',page='',busy=false,sound=true,fast=false,ctx,focusBack=''
  try{
    const saved=E.decode(localStorage.getItem(key)||'null')
    if(saved?.version===1){s=saved;sound=s.sound??true;fast=!!s.fast}
  }catch{warning='저장 데이터를 읽지 못했습니다.'}
  s??=E.start()
  window.deskVolume=()=>Number(sound)
  function save(){
    try{s.sound=sound;s.fast=fast;localStorage.setItem(key,E.encode(s))}
    catch{warning='저장 공간을 사용할 수 없습니다. 창을 닫으면 진행이 사라집니다.'}
  }
  function tone(hz,d=.09,type='sine',delay=0){
    if(!sound||!window.AudioContext)return
    ctx??=new AudioContext()
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
    o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d)
  }
  // Hand drawn twelve-pixel reel faces. Each palette runs from shadow to highlight.
  const faces=[
    ['ac1530 f93643 ff9570 fff4bd 539c37 a6ef53','.......56.../......55666./.....5.555../....5..5..../...5....5.../.2222..2222./243322124332/232222123222/222221122221/.21111.21111/..111...111.'],
    ['ae6718 f3b918 ffe340 fff9ae 529d32 95d94a','........566./......5555../....23332.../...3443332../..343333321./.2433333321./.2333333221./.233333221../.12333221.../..122211..../.2111.......'],
    ['08723d 1ac95b 85fa68 d1ff97','..33....33../.3432..3432./.3322113322./..22111221../33221..12233/4332.22.2333/3322.12.2222/.221.12.111./.....12...../......12..../.......12...'],
    ['b36913 f6ac19 ffe454 fff9af','.....22...../....3442..../...344332.../..34333221../..34333221../..34333221../..33332221../.3333322221./344444333221/111111111111/.....32...../.....11.....'],
    ['2768cb 28bdeb 83f6ff f4ffff','..33333333../.3424333423./342234432223/444444444444/.2324333231./..23133231../...213321.../....2131..../.....31...../.....11.....'],
    ['943421 d16920 ffd141 fff2a4','..33333333../.3442222243./.3222222223./.3111111113./333333333333/121114311121/333333333333/121113311121/121111111121/333333333333'],
    ['9d1226 f32b31 ff7a45 ffe9a1','333333333333/344444444432/322222222221/32111132221./11...32221../.....3221.../....32221.../....3221..../...32221..../...32221..../...11111....'],
    ['95122d ff293c ff9784','...333333.../..3222222.../.3221......./.3221......./.32233333.../.3222222221./.3221..3221./.3221..3221./..22222221../...111111...'],
    ['aa902e ffea81 ffffff','..3333333.../.322222222../.3221..322../.3221..322../..22222222../...1111322../.......322../......3221../..3333221.../..222211....']
  ]
  const names=[...D.symbols,'6','9']
  const icons=faces.map(([palette,map],i)=>{
    const colors=palette.split(' ')
    let paths=colors.map(()=> '')
    map.split('/').forEach((row,y)=>[...row].forEach((v,x)=>{if(+v)paths[v-1]+='M'+x+' '+y+'h1v1h-1Z'}))
    return '<svg class="icon" viewBox="-1 -1 14 13" role="img" aria-label="'+names[i]+'" shape-rendering="crispEdges">'+paths.map((p,j)=>'<path fill="#'+colors[j]+'" d="'+p+'"/>').join('')+'</svg>'
  })
  const btn=(a,label,k='',off=false,cls='')=>'<button data-a="'+a+'" data-k="'+k+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>'
  const nav=(p,t,c='')=>btn('open',t,p,false,c)
  const reelSymbol=i=>{
    const art=window.RogueStage?.stamp?.(10+i,'icon',0)
    return art?art.replace('aria-hidden="true"','role="img" aria-label="'+names[i]+'"'):icons[i]
  }
  const badge=k=>'<i class="badge">'+(icons[D.charms[k][3]]||D.charms[k][3])+'</i>'
  const story=()=>D.story[s.day-1]||'고지서에 더는 날짜가 없다. 남아 있는 동안 빚은 계속 불어난다.'
  const ready=()=>s.bank>=E.debt(s)
  const missing=()=>ready()?0n:E.debt(s)-s.bank
  const money=n=>'<span class="gold">◉ '+f(n)+'</span>'
  const countdown=()=>s.expires&&!s.end?'<aside role="alert">바닥이 열립니다 · <b data-clock></b>초　서랍에 부적을 맡기거나 열쇠로 탈출하세요.</aside>':''
  const {X,C}=E
  X.init(s);E.P.prepare(s)
  D.memories.grand='과대망상 · 빚 두 배'
  let chosen=[],catalogFilter='전체'
  function explore(){
    if(busy||s.end||PitRoom.active())return
    show('')
    PitRoom.open({faces,white:s.white,wall:s.meta.wall||0,spins:s.spins,grid:s.grid,day:s.day,bank:f(s.bank)+' / '+f(E.debt(s)),call:s.call,tickets:s.tickets,door:s.door,drawers:s.meta.drawers,
      shop:s.shop.map(k=>D.charms[k][0]+'|♣ '+X.price(s,k)),reels:[0,5,10].map(i=>s.grid.slice(i,i+5).map(v=>['●','◆','♣','Ω','◇','▣','7','6','9'][v]).join(' ')).join('|')},
      id=>{if(id!=='seat')show(id)})
  }
  function render(){
    const ending=['fall','loop','dawn','apocalypse'].indexOf(s.end)
    const area=s.end==='dawn'?4:Math.min(3,Math.floor((s.day-1)/3))
    window.RogueStage?.scene?.(area,!ready()&&s.left<=1,!ready()&&!s.left,s.end?(ending===1||ending===2?1:-1):0,area,ending+1)
    const debt=E.debt(s),pct=ready()?100:Number(s.bank*100n/debt),active=s.spins>0
    const hit=new Set(s.hits.flatMap(h=>h.cells)),urgent=!s.left||ready()
    root.innerHTML=`
      <header><a href="index.html#roguelike">‹ 게임 목록</a><div class="funds">지갑 ${money(s.cash)}　티켓 <b>♣ ${s.tickets}</b></div>
      <div>${document.fullscreenEnabled?btn('full',document.fullscreenElement?'창 모드':'전체 화면'):''}${btn('sound',sound?'소리 켬':'소리 끔')}${nav('guide','배당표')}${nav('menu','메뉴')}</div></header>
      ${warning?'<aside>'+warning+'</aside>':''}
      ${countdown()}
      <main>
      ${nav('atm',E.canEase(s)?'ATM · 입문 지원':'ATM · 입금','hot left')}${nav('phone',s.call?'☎ 전화 받기':'☎ 전화','hot right '+(s.call?'lit':''))}
      <article>
        <aside class="placard"><b>PAY TABLE</b>${D.symbols.map((t,i)=>'<div>'+icons[i]+t+'<b>'+f(E.stats(s).values[i])+'</b></div>').join('')}${nav('guide','패턴 보기')}</aside>

        <div class="screen">
          <div class="row"><strong>기한 ${String(s.day).padStart(2,'0')}</strong><span class="${s.left<=1?'red':''}">남은 라운드 ${s.left} / 3</span></div>
          <div class="row"><span>ATM 예금 / 납부액</span><b>${f(s.bank)} / ${f(debt)}</b></div>
          <div class="meter"><div style="width:${pct}%"></div></div>
        </div>
        <div class="strip"><span class="${s.white?'gold':'red'}">${s.white?'999':'666'}　${E.risk(s)}%</span><span>행운 +${E.stats(s).luck}</span><span>상금 ${money(s.pot)}</span></div>
        <div class="machine" data-alarm="${!ready()&&s.left===0?'last':s.day>=3?'late':'normal'}">
        <div class="marquee">${busy?'…':active?'SPIN!!!':s.receipt?'NO SPINS LEFT':'♣ CLOVER PIT ♣'}</div>
        <div class="reels ${busy?'rolling':''}">${s.grid.map((v,i)=>'<div class="tile '+(hit.has(i)?'hit':'')+'" style="--col:'+i%5+'">'+reelSymbol(busy?(i+1)%7:v)+(!busy&&s.fx.mods[i]?'<em>'+C.mods[s.fx.mods[i]]+'</em>':'')+'</div>').join('')}</div>
        ${!active&&!busy?'<div class="purchase"><b>'+(s.receipt?'♠　라운드 종료　♠':'스핀을 선택하세요')+'</b><div class="controls">'+(s.end?nav('end','결과 보기','primary'):
          s.expires?nav('door','철문 확인 · 추락 임박','lever'):
          urgent?nav('atm',ready()?'ATM에서 납부하기':'마지막 입금 · ATM 열기','primary'):
          E.packages(s).map((p,i)=>btn('start',p.count+' SPINS<small>'+f(p.price)+' 코인</small><small>♣ 티켓 +'+p.tickets+'</small>',i)).join(''))+'</div>'+(s.receipt?btn('peek','마지막 배열 보기'):'')+'</div>':''}
        ${active||busy?btn('spin','<span class="sr">레버 당기기</span>','',busy,'handle'):''}
        ${s.day>=3?'<div class="disk '+(s.white?'holy':'')+'">'+(s.white?'999':[0,1,2].map(i=>i<s.refused?'<s>6</s>':'6').join(' '))+'</div>':''}
        <div class="counter">${active||busy?btn('spin',busy?'회전 중…':'당기기　× '+s.spins+(s.spins===1&&s.left===1&&!ready()?' · 마지막':''),'',busy,s.spins===1&&s.left===1&&!ready()?'last':''):s.receipt?btn('backCRT','정산 · 다음 라운드'):money(s.cash)}</div>
        ${btn('activate','<span>발동</span>','',!active||!s.bag.some(k=>X.cap(k)?X.charge(s,k)===X.need(s,k):D.charms[k][4]&&!s.used.includes(k)),'trigger')}
        </div>
        ${s.unlock&&!busy?'<div class="unlock">♣ 해금　'+s.unlock+'</div>':''}
        <div class="readout" aria-live="polite">${busy?'회전 중…':s.msg}
        ${!s.total&&!busy?'<small>'+D.story[0]+'</small>':''}
        ${s.left===1&&!active&&!ready()?'<small class="red">마지막 라운드 · '+(s.cash>=missing()?'지갑으로 충당 가능, ATM에서 입금하세요.':'전액 입금해도 '+f(missing()-s.cash)+'코인 부족합니다.')+'</small>':''}
        ${!busy&&s.receipt?'<small>'+s.receipt+'</small>':''}
        ${!busy&&s.hits.length?'<small>'+s.hits.slice(0,3).map(h=>D.symbols[h.id]+' '+h.name+' +'+f(h.amount)).join(' · ')+(s.hits.length>3?' 외 '+(s.hits.length-3)+'개':'')+'</small>':''}</div>
        <div class="rack">${nav('bag','장착 부적 '+s.bag.length+'/'+X.slots(s))}<div>${s.bag.map(k=>btn('open',badge(k)+'<span class="sr">'+D.charms[k][0]+'</span>','bag',false,s.usedNext.includes(k)?'lit':'')).join('')||'<small>상점에서 티켓으로 구매</small>'}</div></div>
      </article></main>
      <footer>${btn('room','일어서기 · 3D','','','primary')}${nav('atm','ATM',urgent?'lit':'')}${nav('shop','부적 상점')}${nav('phone','전화'+(s.call?' ●':''),s.call?'lit':'')}${nav('drawer','서랍'+(s.keys?' +'+s.keys:''))}${nav('door','철문',s.door?'lit':'')}${nav('journal','기록')}</footer>`
  }
  function item(k,shop){
    const [name,,desc,,active,tier]=D.charms[k],cap=X.need(s,k),trait=C.traits[(shop?s.fx.offer:s.fx.traits)[k]]
    const detail=(tier||'기존')+(trait?' · '+trait[0]+' '+trait[1]:'')
    const idle=shop&&E.idleNow(s,k)?'<small class="idle">666은 3번째 기한부터 · 지금 기한에는 효과 없음</small>':''
    return '<section class="item'+(idle?' later':'')+'">'+badge(k)+'<div><strong>'+name+'</strong><small>'+detail+'</small><small>'+desc+'</small>'+idle+(k==='jimbo'?'<small class="gold">'+((shop?s.fx.preview:s.fx.joker)||[]).map(a=>a[2]).join(' · ')+'</small>':'')+'</div><div>'+
      (shop?btn('buy','♣ '+X.price(s,k)+' 구매',k,!X.canBuy(s,k)):
       (active?btn('use',cap?'사용 '+X.charge(s,k)+'/'+cap:s.usedNext.includes(k)?'준비됨':s.used.includes(k)?'소진':'사용',k,!s.spins||(cap?X.charge(s,k)<cap:s.used.includes(k))||k==='possess'&&s.day<3,'primary'):'')+
       btn('sell','판매 +'+X.sale(s,k),k,!!s.spins))+'</div></section>'
  }
  function surgery(){
    const ids=[...s.bag,...(s.parts?['corpse']:[])]
    chosen=chosen.filter(k=>ids.includes(k))
    const result=Object.keys(C.recipes).find(k=>C.recipes[k].length===chosen.length&&chosen.every(j=>C.recipes[k].includes(j)))||['','','trash','bin','dump'][chosen.length]
    return ['수술대',lock()+'<p>재료 2~4개를 고르세요. 합성하면 재료가 사라집니다. 조합이 맞지 않으면 폐품으로 바뀝니다.</p>'+
      ids.map(k=>btn('choose',(chosen.includes(k)?'✓ ':'')+D.charms[k][0],k,!chosen.includes(k)&&chosen.length>=4,chosen.includes(k)?'lit':'')).join('')+
      (result?'<blockquote>'+D.charms[result][0]+' · '+D.charms[result][2]+(result in X.limb?' · 필요 조각 '+fragments[X.limb[result]]:'')+'</blockquote>'+btn('fuse','재료를 소모해 합성',chosen.join(','),!!s.spins||s.bag.includes(result)||result in X.limb&&!X.limbs(s).includes(X.limb[result]),'primary wide'):'')+
      '<h3>조합표</h3>'+Object.entries(C.recipes).map(([k,v])=>line(D.charms[k][0],v.map(j=>j==='corpse'?fragments[X.limb[k]]:D.charms[j][0]).join(' + '))).join('')]
  }
  const tapes=[
    ['입실 녹음','철망 밑에서 레버 소리가 들린다. 안내 방송은 이름을 묻지도 않고 첫 납부액을 읽는다. 문 옆에는 안쪽에서 긁은 자국이 있다.'],
    ['수신자 부담','전화선은 벽을 따라 아래층으로 이어진다. 상대가 숨을 들이쉴 때마다 내가 내쉬는 숨이 수화기에서 한 박자 늦게 돌아온다.'],
    ['붉은 표시','기계 위 디스크에 6이 세 개 찍혔다. 아래층이 조용해진다. 누군가 이 숫자를 뒤집어 놓았다가 급히 지운 흔적이 있다.'],
    ['보관증','서랍 속 영수증의 물건 이름이 모두 지워져 있다. 뒷면에는 내 손바닥을 그대로 본뜬 그림이 남아 있다.'],
    ['첫 번째 열쇠','작은 열쇠로는 철문을 열 수 없다. 방송이 끝난 뒤에도 한참 동안 서랍 속에서 동전이 구른다.'],
    ['교대','벽에 귀를 대니 고지서를 읽는 목소리가 층마다 조금씩 다르다. 어제의 나와 오늘의 내가 동시에 대답한다.'],
    ['두 번째 경고','지갑이 비어도 기계는 멈추지 않는다. ATM 유리 뒤에만 손이 닿지 않는 모양이다.'],
    ['응답 없음','수화기를 그냥 내려놓아 보았다. 짧은 침묵 사이로 바깥의 바람 소리가 들렸다. 다음에는 어느 쪽이 먼저 끊을까.'],
    ['구조물','문 아래로 빛이 새어 든다. 그림자가 움직일 때마다 다른 감방의 철망이 보인다. 이 방은 매달려 있다.']
  ]
  const scenes={
    fall:['바닥의 잠금쇠가 풀린다.','위로 멀어지는 불빛 사이로 누군가 새 고지서를 밀어 넣는다.'],
    loop:['철문 밖에는 난간도 없는 좁은 길이 이어진다.','기둥 하나하나에 같은 감방이 매달려 있다. 모든 불빛이 한꺼번에 깜빡인다.','승강기의 층 선택판을 더듬는다. 손에 잡힌 것은 또 하나의 레버다.'],
    dawn:['흰 열쇠가 소리 없이 돌아간다. 뒤에서 전화가 한 번 울리고 멎는다.','승강기 안에 기계가 사라졌다. 위를 향한 단추가 하나 있다.','철망 아래로 수많은 감방이 멀어진다. 천장이 열리고 하늘이 보인다.'],
    apocalypse:['네 개의 봉인이 하나로 맞물린다.','모든 층의 전기가 끊긴다. 빚과 날짜가 사라진다.','처음 방이다. 이번에는 가져온 부적과 함께 다음 판을 시작할 수 있다.']
  }
  let scene=s.scene||0
  function sequence(){
    const a=scenes[s.end],last=scene===a.length-1
    const lift=scene===1&&['dawn','loop'].includes(s.end),sky=s.end==='dawn'&&last
    const title=lift?(s.end==='dawn'?'▲　상승 버튼 누르기':'다시 레버 당기기'):last?'처음부터 보기':scene===0&&['dawn','loop'].includes(s.end)?'복도를 건넌다':'계속'
    return '<div class="sequence ending '+s.end+(last?' last':'')+(lift?' lift':'')+'">'+
      (!scene&&['loop','dawn'].includes(s.end)?'<div class="bridge" aria-hidden="true"><i></i><i></i></div>':'')+
      (sky?'<div class="credits">지상층<br>♣<br>통화 종료<br>감방 07 · 기록 종료</div>':lift?(s.end==='loop'?'<div class="miniCab"></div>':'<div class="panel">1 F</div>'):'')+
      '<div class="subtitle"><small>기록 '+(scene+1)+' / '+a.length+(s.end==='dawn'?' · 벽의 숫자 '+s.meta.wall:'')+'</small><p>'+a[scene]+'</p></div></div>'+
      btn(!scene&&['loop','dawn'].includes(s.end)?'bridge':'scene',title,last?0:scene+1,false,lift?'liftButton':'wide')+
      (last?'<blockquote>'+D.endings[s.end][1]+'</blockquote>':'')
  }
  function collection(){
    const list=Object.entries(D.charms).filter(([k,v])=>catalogFilter==='전체'||(v[5]||'기존')===catalogFilter)
    return ['수집 기록',line('최고 납부 기한',s.meta.best)+line('최고 스핀',f(s.meta.high))+line('결말',['loop','dawn','apocalypse'].map(k=>s.meta[k]?D.endings[k][0]:'미발견').join(' / '))+
      line('발견한 부적',s.meta.seen.length+' / '+Object.keys(D.charms).length)+
      ['전체','일반','고급','희귀','전설','성령','사악','수술','조각','기존'].map(k=>btn('catalog',k,k,false,k===catalogFilter?'lit':'')).join('')+
      '<input id="search" placeholder="부적 이름이나 효과 검색" aria-label="부적 검색">'+
      list.map(([k,v])=>'<section class="item entry">'+badge(k)+'<div>'+(s.meta.seen.includes(k)?'◆ ':'◇ ')+v[0]+' · '+(v[5]||'기존')+'<small>'+v[2]+(v[4]&&C.items[k]?' · 충전 '+v[4]:'')+'</small><small class="'+(E.P.open(s,k)?'gold':'')+'">'+E.P.describe(s,k,v[5]||'기존')+'</small></div></section>').join('')]
  }
  const line=(a,b)=>'<p class="row"><span>'+a+'</span><strong>'+b+'</strong></p>'
  const lock=()=>s.spins?'<p class="red">진행 중인 스핀을 마치면 이용할 수 있습니다.</p>':''
  const fragments=['왼팔','오른팔','왼다리','오른다리']
  function voice(kind){
    if(kind==='white')return s.door?'열쇠를 다시 보세요. 손에 묻어 있던 색이 사라졌죠?':'아래에서 들리던 소리가 멎었어요. 이제 위로 가는 길을 찾아요.'
    if(kind==='red')return s.pact?'목소리가 익숙하지? 네가 먼저 거래를 받아들였잖아.':[
      '수화기 너머로 동전이 떨어진다. 원하는 걸 말해. 이번 한 번만 도와주지.',
      '왜 그냥 끊었지? 기계 위에 그어 놓은 선 하나로 달라질 건 없어.',
      '두 줄이나 그었군. 마지막 하나는 남겨 둬. 아직 내가 필요할 테니까.'
    ][Math.min(2,s.refused)]
    if(s.keyDay&&s.day>s.keyDay)return '수화기에서 쇠가 긁히는 소리가 난다. 열쇠 보관함을 확인하세요.'
    if(s.parts===4&&s.keyDay)return '네 조각이 모두 맞습니다. 고지서 뒷면에 열쇠 지급일이 찍혀 있는지 확인하세요.'
    if(s.opened)return '보관한 물건은 여기 남습니다. 다음에 꺼낼 때 모양이 좀 달라져도 놀라지 마세요.'
    return ['잔액을 확인했습니다. 다음 납부 전에 필요한 게 있나요?','통화가 녹음됩니다. 잡음 사이로 방금 한 말이 한 박자 늦게 돌아온다.','기계가 멈춘 동안만 연결됩니다. 어느 쪽을 고르시겠어요?'][s.day%3]
  }
  function depositPlan(amount){
    if(s.spins)return '남은 스핀 '+s.spins+'회를 마친 뒤 입금할 수 있습니다.'
    if(!s.cash)return '지갑이 비어 있어 입금할 수 없습니다.'
    if(!/^\d+$/.test(amount)||BigInt(amount)<=0n||BigInt(amount)>s.cash)return '지갑 잔액 안에서 1코인 이상 입력하세요.'
    const paid=BigInt(amount),wallet=s.cash-paid,gap=missing()-paid
    const status=gap<=0n?'납부 가능':f(gap)+' 부족'
    const cost=E.cost(s)
    return '입금 후 지갑 '+f(wallet)+' · '+status+'<br>'+(s.left?
      '유료 1회 '+f(cost)+'코인 · '+(wallet<cost?'유료 구매 불가, 무료 회전만 가능':'기본 '+f(wallet/cost>7n?7n:wallet/cost)+'회까지 구매 가능')+
      // E3-P5: what the same coins earn in the bank versus what they buy at the lever.
      '<br>지금 입금분 이자 라운드마다 +'+f(paid*BigInt(E.rate(s))/100n)+' (이율 '+E.rate(s)+'%, 남은 '+s.left+'라운드) · 같은 코인은 스핀 '+f(paid/cost)+'회 값':
      '마지막 입금 기회 · 남은 라운드 없음')
  }
  function content(p){
    switch(p){
      case 'atm':{
        const n=missing(),take=s.cash<n?s.cash:n
        return ['ATM · 채무 정산',lock()+line('지갑',money(s.cash))+line('예금',f(s.bank)+' / '+f(E.debt(s)))+
          line('부족한 금액',f(n))+(s.firstAid&&s.day===1?line('다음 기본 목표',s.secondAid?'170 (지원)':'200'):'')+
          (E.canEase(s)?btn('firstAid',s.firstAid?'입문 지원 해제 · 첫 목표 75':'입문 지원 · 첫 목표 60')+(s.firstAid?btn('secondAid',s.secondAid?'둘째 지원 해제 · 200':'둘째 기한도 지원 · 170'):'')+'<small>첫 구매·입금 전에 선택합니다. '+(s.secondAid?'셋째':'둘째')+' 기한부터 기본 목표입니다.</small>':'')+
          (n>0n?line(take<n?'전액 입금 후 부족액':'부족분 입금 후 지갑',f(take<n?n-take:s.cash-take)):'')+line('라운드 이자 '+E.rate(s)+'%',f(E.interest(s)*(s.bag.includes('vault')?2n:1n)))+
          '<p>입금한 코인은 인출할 수 없습니다. 초과 예금은 다음 기한에 남습니다. 스핀 구매 비용을 지갑에 남겨 두세요.</p>'+
          '<div class="controls"><input id="amount" aria-label="입금할 코인" inputmode="numeric" value="'+take+'">'+btn('amount','입금','',!!s.spins)+'</div>'+
          '<p id="depositPlan" aria-live="polite">'+(ready()&&!s.spins?'목표액을 확보했습니다. 납부할 수 있습니다.':depositPlan(String(take)))+'</p>'+
          btn('deposit','부족분 입금',take,!!s.spins||!take)+btn('deposit','전액 입금',s.cash,!!s.spins||!s.cash)+
          line('납부 보상',money(E.payment(s).coins)+' · ♣ '+E.payment(s).tickets)+line('다음 기한 스핀 단가',money(E.payment(s).nextCost))+
          (s.call?'<p class="red">납부하면 받지 않은 전화가 사라집니다.</p>':'')+
          btn('pay','납부하고 다음 기한으로','',!!s.spins||!ready(),'primary wide')+
          (ready()&&s.left&&!s.spins?'<h3>남은 라운드 진행</h3>'+E.packages(s).map((v,i)=>btn('start',v.count+'회 · '+f(v.price)+' 코인',i)).join(''):'')]
      }
      case 'toilet':return ['감방 변기',lock()+'<blockquote>물탱크에 노란색과 갈색 손잡이가 달려 있다.</blockquote>'+btn('toilet','작은일','small',!!s.spins)+btn('toilet','큰일','large',!!s.spins)+'<p>'+s.msg+'</p>']
      case 'surgery':return surgery()
      case 'shop':return ['부적 상점　♣ '+s.tickets,lock()+'<p>장착 '+s.bag.length+' / '+X.slots(s)+' · 구매 즉시 장착됩니다. 기한이 바뀌면 새 상품이 들어옵니다.</p>'+'<div class="display">'+s.shop.map(k=>item(k,true)).join('')+'</div><p>다음 재입고 상품 · 무료 '+s.fx.free+'회</p>'+['혼합','원작','기존'].map(k=>btn('filter',k,k,false,s.fx.filter===k?'lit':'')).join('')+nav('surgery','수술대')+
        (s.meta.drawers===4&&!s.skull?btn('skull','두개골 장착 · ♣ 1 · 다음 기한부터 빚 +5%', '',!!s.spins||!s.tickets,'wide'):'')+
        btn('roll','재입고 · '+f(E.reroll(s))+' 코인','',!!s.spins||s.cash<E.reroll(s))+nav('bag','장착 관리')]
      case 'bag':return ['장착 부적　'+s.bag.length+' / '+X.slots(s),'<p>빨간 버튼은 준비된 부적을 함께 발동합니다. 개별 사용도 가능합니다. 충전은 라운드가 끝날 때 한 칸씩 회복됩니다.</p>'+s.bag.map(k=>item(k,false)).join('')+nav('shop','상점으로')]
      case 'phone':{
        if(s.call&&!s.call.viewed&&!s.spins){const white=s.white;E.act(s,'pickup');save();render();if(!white&&s.white)[330,494,659].forEach((v,i)=>tone(v,.7,'sine',i*.2))}
        if(s.spins)return ['벽걸이 전화',lock()]
        const c=s.call
        return [s.white?'흰 전화 · 999':c?.kind==='red'?'붉은 전화 · 666':'벽걸이 전화',!c?(window.RogueStage?.stamp?.(19)||'')+'<p>잡음만 들린다. 기한을 넘기면 다시 울릴 것이다.</p>':
          lock()+'<blockquote class="'+(c.kind==='red'?'red':'')+'">'+voice(c.kind)+'</blockquote>'+
          c.choices.map(k=>btn('answer',D.offers[k],k,!!s.spins||(k==='gift'&&s.bag.length>=X.slots(s)),'wide')).join('')+
          btn('phoneRoll','제안 교체 · ♣ '+E.phoneCost(s),'',!!s.spins||s.tickets<E.phoneCost(s))+btn('answer','제안을 거절하고 끊기','skip',!!s.spins)+line('붉은 전화 거절',s.refused+' / 3')]
      }
      case 'drawer':return ['서랍　'+s.meta.drawers+' / 4',lock()+
        (s.keys?btn('drawer','작은 열쇠로 한 칸 영구 해금','',!!s.spins,'primary'):
          s.meta.drawers<4?'<p>'+(s.opened?'다음 판에서 ':'')+(5+s.meta.drawers)+'기한을 납부하면 작은 열쇠를 얻습니다. 한 판에 한 칸만 열립니다.</p>':'')+
        '<h3>보관 중　'+s.shelves.length+' / '+s.meta.drawers+'</h3><p>맡긴 부적은 다음 판에 신체 조각으로 변합니다. 666이나 999가 나와도 조각이 생기며, 자리가 없으면 부적을 덮어씁니다. 조각은 다음 납부 전에 장착하세요.</p>'+
        s.shelves.map(k=>k==='bone'?btn('bone','조각 장착 · 빚 +5%','',!!s.spins,'primary'):btn('take',D.charms[k][0]+' 꺼내기',k,!!s.spins||s.bag.includes(k)||s.bag.length>=X.slots(s))).join('')+
        '<h3>장착 부적 맡기기</h3>'+s.bag.map(k=>btn('store',D.charms[k][0],k,!!s.spins||s.shelves.length>=s.meta.drawers||s.shelves.includes(k))).join('')+
        '<h3>해골 열쇠</h3><p>조각은 제거할 수 없고 다음 기한부터 하나당 빚이 5% 늘어납니다. 네 칸을 모두 열면 상점에서 두개골을 살 수 있습니다. 두개골은 기한마다 장착한 조각 수만큼 빈 서랍에 부적을 채웁니다.</p>'+
        line('장착',X.limbs(s).map(i=>fragments[i]).concat(s.skull?['두개골']:[]).join(' · ')||'없음')+
        (s.keyDay?line('열쇠 지급',s.keyDay+'기한 납부 후'):'')+
        (s.keyDay&&s.day>s.keyDay?btn('key',s.door?'열쇠 보유 중':(s.white?'흰':'핏빛')+' 해골 열쇠 집기 · 색상 확정','',!!s.spins||!!s.door,'primary')+nav('door','철문으로'):'')]
      case 'door':return ['철문',lock()+(s.door?'<img width="100%" src="cloverpit-hall.webp" alt="허공에 매달린 감방과 중앙 승강기를 잇는 좁은 철교">':'')+
        '<blockquote>'+ (s.door?'열쇠가 맞는다. 복도 끝 승강기까지 가면 이번 플레이가 끝난다.':'해골 모양의 구멍이 있다. 서랍 네 칸을 열고 팔다리와 두개골을 장착해야 한다.')+'</blockquote>'+
        ('<p>벽의 메모　붉은 거래를 한 번도 받지 말고 붉은 전화 세 번을 확인하고 거절한 뒤 네 번째 붉은 전화를 받아라. 666도 붉은 전화를 부른다.</p>'+line('거절',s.pact?'이번에는 이미 계약했다':s.refused+' / 3'))+
        (s.door?btn('exit',s.door==='white'?'흰 열쇠로 지상층에 가기':'핏빛 열쇠로 나가기','',!!s.spins,'primary'):nav('drawer','서랍 조사'))+(!s.left&&s.bank+s.cash<E.debt(s)?btn('fall','탈출 포기'):btn('close','계속 플레이'))]
      case 'chapter':return ['기한 '+s.day+' · 독촉장',nav('tapes','녹음 보관함')+'<blockquote>'+story()+'</blockquote><p>'+s.msg+'</p>'+(s.keys?nav('drawer','작은 열쇠 받기'):'')+(s.keyDay&&s.day>s.keyDay&&!s.door?nav('drawer','해골 열쇠 확인'):'')+nav('phone','수화기 들기','primary')+btn('close','기계로 돌아가기')]
      case 'tapes':return ['녹음 보관함',tapes.slice(0,Math.max(s.day,s.meta.best+1)).map(([title,body],i)=>'<details><summary>0'+(i+1)+' · '+title+'</summary><blockquote>'+body+'</blockquote></details>').join('')+line('누적 입실',s.meta.runs)]
      case 'journal':return ['감방 기록',nav('tapes','녹음 보관함')+'<blockquote>'+story()+'</blockquote>'+line('기억 카드',D.memories[s.memory])+line('영구 상금 배율','×'+f(s.scale*BigInt(s.calendar)))+
        '<h3>최근 스핀</h3>'+s.hits.map(h=>line(D.symbols[h.id]+' · '+h.name,'+'+f(h.amount))).join('')+
        '<h3>통화 기록</h3>'+s.calls.map(t=>'<p>'+t+'</p>').join('')+'<h3>독촉장</h3>'+D.story.slice(0,s.day).map((t,i)=>'<details><summary>기한 '+(i+1)+'</summary><p>'+t+'</p></details>').join('')+'<h3>최근 기록</h3>'+s.log.map(t=>'<small>'+t+'</small>').join('')]
      case 'guide':{
        const st=E.stats(s),sum=st.weights.reduce((a,b)=>a+b)
        return ['배당표와 생존 규칙','<rogue-lesson data-game="cloverpit"></rogue-lesson><p>슬롯에서 코인과 티켓을 얻고 ATM에서 입금·납부하세요. 전화에 불이 들어오면 납부 전에 확인하세요. 부적 상점에서는 티켓을 씁니다.</p><p>세 라운드 안에 ATM에 목표액을 입금하고 납부하세요. 짧게 돌리면 티켓을 더 받습니다. 잔액이 부족하면 횟수가 줄고, 한 번도 살 수 없으면 무료로 한 번 돌립니다.</p><p>기본 상금은 무늬 가치 × 칸 수 × 패턴 배당입니다. 큰 모양에 포함된 작은 패턴은 제외하며 잭팟은 별도로 더합니다. 행운은 같은 무늬로 맞출 칸 수입니다.</p>'+
          D.symbols.map((t,i)=>line(icons[i]+t+' · '+(100*st.weights[i]/sum).toFixed(1)+'%','가치 '+f(st.values[i]))).join('')+
          [...new Map(D.patterns.map(v=>[v.name,v])).values()].map(v=>line('<span class="mini">'+s.grid.map((_,i)=>'<i class="'+(v.cells.includes(i)?'on':'')+'"></i>').join('')+'</span>'+v.name,'×'+v.m)).join('')+
          '<p>3기한부터 666은 라운드 상금을 지웁니다. 7기한부터는 지갑도 비웁니다. 999는 라운드 상금을 두 배로 만듭니다. 특수 숫자 세 개가 나오면 다른 패턴은 무효입니다.</p><p>스페이스로 레버를 당기고 Esc로 창을 닫습니다. 기록에서 최근 배당과 이야기를 읽을 수 있습니다.</p>']
      }
      case 'menu':return ['클로버핏 · 감방 07','<blockquote>'+story()+'</blockquote>'+btn('speed',fast?'회전 속도 · 빠름':'회전 속도 · 보통')+nav('guide','플레이 방법')+nav('collection','수집 기록')+nav('restart','새 게임')+(typeof Wallet==='object'&&Wallet?btn('account','계정 · 저장 동기화'):'')+
        '<p>자동 저장됩니다. 아이디로 로그인하면 다른 기기에서도 이어집니다. 공개된 CloverPit 규칙을 참고한 비공식 재구성입니다. 대사, 그림, 일부 규칙과 수치는 이 버전 전용입니다.</p>']
      case 'collection':return collection()
      case 'restart':if(s.end==='apocalypse')return ['종말 · '+s.meta.wall,btn('new','같은 기억으로 돌아가기',s.memory)]
      return ['기억 카드 선택','<p>카드를 선택하면 현재 플레이를 끝내고 새로 시작합니다. 수집 기록과 해금은 유지됩니다.</p>'+Object.entries(D.memories).map(([k,v])=>btn('new',v+(E.unlocked(s.meta).includes(k)?'':' · '+E.lockNote(k)),k,!E.unlocked(s.meta).includes(k),'wide')).join('')]
      case 'end':return [D.endings[s.end][0],(['dawn','loop'].includes(s.end)?window.RogueStage?.stamp?.(s.end==='dawn'?18:17)||'':'')+(window.RogueStage?.art(['dawn','loop'].includes(s.end))||'')+sequence()+line('기한',s.day)+line('스핀',s.total)+line('예금 / 목표',f(s.bank)+' / '+f(E.debt(s)))+line('지갑',f(s.cash))+(s.end==='fall'?'<p>'+(window.rogueReview?.('cloverpit',{bank:s.bank,cash:s.cash,goal:E.debt(s)})||'')+'</p>':'')+nav('restart','기억 카드를 골라 다시 시작','primary')+nav('collection','수집 기록')]
    }
  }

  function show(p){
    const same=p===page,top=same?dialog.scrollTop:0
    page=p
    if(!p){
      dialog.close()
      root.querySelector(focusBack||'[data-a="spin"]')?.focus({preventScroll:true})
      return
    }
    const [title,html]=content(p)
    dialog.innerHTML='<div class="bar"><h2 id="title">'+title+'</h2>'+btn('close','닫기')+'</div>'+countdown()+html
    dialog.dataset.page=p;if(!dialog.open)dialog.showModal()
    tick()
    dialog.scrollTop=top
  }
  function spin(){
    if(!E.act(s,'spin'))return
    save();busy=true;render();tone(82,.24,'sawtooth')
    const step=fast||matchMedia('(prefers-reduced-motion: reduce)').matches?0:95
    const tiles=[...root.querySelectorAll('.tile')]
    let frame=0
    const reel=step?setInterval(()=>{frame++;tiles.forEach((t,i)=>{if(!t.classList.contains('stop'))t.innerHTML=reelSymbol((i+frame+Math.floor(i/5))%7)})},70):0
    for(let x=0;x<5;x++)setTimeout(()=>{
      for(let i=x;i<15;i+=5){tiles[i].innerHTML=reelSymbol(s.grid[i]);tiles[i].classList.add('stop')}
      if(step){
       tone(135+22*x,.07,'square')
       window.RogueStage?.cue('move','',tiles[5+x],(x-2)*.38)
      }
    },step*(x+2))
    setTimeout(()=>{
      clearInterval(reel);busy=false;render()
      if(step&&s.hits.length){
        const board=root.querySelector('.reels')
        s.hits.forEach((p,i)=>setTimeout(()=>{
          for(const [j,t] of [...board.children].entries())t.classList.toggle('paying',p.cells.includes(j))
        },Math.min(320,2600/s.hits.length)*i))
        setTimeout(()=>board.querySelectorAll('.paying').forEach(t=>t.classList.remove('paying')),2800)
      }
      if(s.receipt&&step){
        const cover=root.querySelector('.purchase')
        cover?.classList.add('hiddenCRT')
        setTimeout(()=>cover?.classList.remove('hiddenCRT'),1100)
      }
      if(s.grid.filter(i=>i>=7).length===3){
        root.querySelector('.machine').classList.add(s.white?'blessing':'omen')
        ;(s.white?[330,494,659]:[115,76,43]).forEach((v,i)=>tone(v,.65,s.white?'sine':'sawtooth',i*.16))
      }
      window.RogueStage?.theme(!ready()&&s.left===0)
      if(s.hits.length>=3)window.RogueStage?.cue('rare','동시 당첨 ×'+s.hits.length,'.marquee')
      else if(s.hits.length)window.RogueStage?.cue('coin','','.tile.hit')
      if(s.hits.length)[392,494,587,784].forEach((v,i)=>tone(v,.22,'triangle',i*.06))
      // The deadline warning used to be skipped whenever the spin also paid, and its test
      // (!s.left) could never hold mid-round. It now follows the win chord in its own slot.
      if(s.spins===1&&s.left===1&&!ready()&&!s.end){
        const gap=s.hits.length?Math.min(900,240+60*s.hits.length):0
        setTimeout(()=>{window.RogueStage?.cue('danger','마지막 스핀','.marquee');tone(660,.16,'sine');tone(440,.24,'sine',.18)},gap)
      }
      if(s.end){tone(40,1.6,'sawtooth');show('end')}
      else root.querySelector('[data-a="spin"]')?.focus({preventScroll:true})
    },step*7)
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();show('')})
  document.addEventListener('fullscreenchange',()=>{if(!busy){render();if(page)show(page)}})
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-a]')
    if(!b||busy)return
    let {a,k}=b.dataset
    if(!dialog.open)focusBack='[data-a="'+a+'"][data-k="'+k+'"]'
    if(a==='peek'||a==='backCRT'){root.querySelector('.purchase')?.classList.toggle('hiddenCRT',a==='peek');return}
    if(a==='bridge'){
      tone(55,.8,'sawtooth')
      PitRoom.open({bridge:true,white:s.end==='dawn'},id=>{
        if(id==='lift'){s.scene=scene=1;save();tone(570,.3);show('end')}
      })
      return
    }
    if(a==='scene'){s.scene=scene=Number(k);save();tone(92,.45);if(scene===1){tone(48,.9,'sawtooth');tone(570,.22,'sine',.43)}if(scene===2)tone(s.end==='dawn'?784:49,1.4,'sine',.2);return show('end')}
    if(a==='full'){
      // Fullscreen also asks for landscape; browsers that cannot lock orientation just stay as they are.
      if(document.fullscreenElement)document.exitFullscreen()
      else document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})
      return
    }
    if(a==='room')return explore()
    if(a==='catalog'){catalogFilter=k;return show('collection')}
    if(a==='choose'){chosen=chosen.includes(k)?chosen.filter(j=>j!==k):[...chosen,k];return show('surgery')}
    if(a==='spin')return spin()
    if(a==='account'){dialog.close();return Wallet.open()}
    tone(215,.04,'triangle')
    if(a==='close')return show('')
    if(a==='open'){if(s.end&&!['end','restart','collection','menu','journal','guide','tapes'].includes(k))return show('end');if(k==='phone'&&s.call)tone(490,.4);return show(k)}
    if(a==='sound')sound=!sound
    else if(a==='speed')fast=!fast
    else if(a==='new'){s=E.restart(s,k);scene=0;page=''}
    else{
      if(a==='amount'){a='deposit';k=document.querySelector('#amount').value.trim()}
      if(!E.act(s,a,k)){
        if(a==='deposit')document.querySelector('#amount').setCustomValidity('지갑 잔액 이내의 양의 정수를 입력하세요.')
        document.querySelector('#amount')?.reportValidity()
        return
      }
      if(['start','use','answer','key'].includes(a))page=''
      if(a==='drawer'||a==='bone'||a==='store'||a==='take')page='drawer'
      if(a==='fuse'){chosen=[];page='bag'}
      if(a==='pay'){page='chapter';tone(470,.35);tone(470,.35,'sine',.4)}
      if(s.end)page='end'
    }
    save();render();show(page)
    if(a==='start'&&!s.total)window.RogueStage?.intro?.()
    if(a==='pay')window.RogueStage?.cue('win','납부 완료','dialog h2')
    else if(a==='deposit')window.RogueStage?.cue('coin','입금 완료','dialog h2')
    else if(a==='buy'||a==='fuse')window.RogueStage?.cue('rare',a==='buy'?'부적 획득':'합성','dialog h2')
    else if(a==='answer')window.RogueStage?.cue('check','','.machine')
  })
  dialog.addEventListener('input',e=>{
    if(!(e.target instanceof HTMLInputElement))return
    e.target.setCustomValidity('')
    if(e.target.id==='amount')dialog.querySelector('#depositPlan').innerHTML=depositPlan(e.target.value.trim())
    if(e.target.id==='search')for(const el of dialog.querySelectorAll('.entry'))el.hidden=!el.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())
  })
  document.addEventListener('keydown',e=>{
    if(PitRoom.active())return
    // Browser shortcuts (Ctrl+F, Ctrl+D, ...) and typing in a field are not a step into the room.
    const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable
    if(!dialog.open&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!typing&&['KeyW','KeyA','KeyS','KeyD','KeyF'].includes(e.code)){explore();return}
    if(e.code==='Space'&&!dialog.open&&!busy&&!e.repeat&&s.spins&&
      (e.target===document.body||e.target.dataset.a==='spin')){
      e.preventDefault();spin()
    }
  })
  let lastSecond=-1
  function tick(){
    if(!s.expires||s.end)return
    const left=Math.max(0,Math.ceil((s.expires-Date.now())/1000))
    if(!left){
      PitRoom.close();E.act(s,'tick');save();render();show('end');tone(42,1.4,'sawtooth');return
    }
    if(left!==lastSecond){tone(988,.09,'sine');tone(740,.11,'sine',.11);lastSecond=left}
    document.querySelectorAll('[data-clock]').forEach(el=>el.textContent=left)
  }
  setInterval(tick,200)
  // account-sync.js (data-reload="off") brought this ID's save from another device, or the
  // ID changed: replace the run in memory before the next save() could write the old one back.
  function adopt(){
    if(busy)return setTimeout(adopt,300)
    let next
    try{next=E.decode(localStorage.getItem(key)||'null')}catch{return}
    s=next?.version===1?next:E.start();sound=s.sound??true;fast=!!s.fast;scene=s.scene||0;chosen=[]
    if(PitRoom.active())PitRoom.close()
    page='';if(dialog.open)dialog.close()
    E.reconcile(s);render();if(s.end)show('end')
  }
  addEventListener('accountsync',e=>{if(e.detail?.changed?.includes(key))adopt()})
  E.reconcile(s);save();render();if(s.end)show('end')
})()
