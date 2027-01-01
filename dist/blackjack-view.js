'use strict';
const botDifficulty=tableAI.attach(document.querySelector("header"),"blackjack");
const $=id=>document.getElementById(id),key='worldwide-blackjack-v1';
let g=Blackjack.table(1,Wallet.chips,0),timer,saveFailed=false,shownBlocked=false;
// The saved table is the only copy. If another tab, or this page restored from the
// back/forward cache, finds a save it did not write, it reloads instead of playing
// on a stale copy (which could settle the same hand twice).
let lastSaved=null;
try{lastSaved=localStorage.getItem(key);}catch{}
function fresh(){
  let now;try{now=localStorage.getItem(key);}catch{return true;}
  if(now===lastSaved)return true;
  clearTimeout(timer);location.reload();return false;
}
addEventListener('storage',e=>{if(e.key===key)fresh();});
addEventListener('pageshow',e=>{if(e.persisted)fresh();});
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.bots)&&Array.isArray(saved.hands)&&Array.isArray(saved.shoe)&&['bet','insurance','play','bots','dealer','result'].includes(saved.phase)
  // A hand saved before the shared wallet staked table chips, not wallet chips: start clean.
  &&(Number.isInteger(saved.base)||['bet','result'].includes(saved.phase)))g=saved;}catch{}
// Tables saved before the shared wallet had their own 500 chips and no round setting.
if(![0,5,10,20].includes(g.limit))g.limit=0;
if(!Number.isInteger(g.base))g.base=g.chips;
g.cut=Blackjack.cutOf(g.cut);
// My chips are the wallet. A change made elsewhere (poker, another device, a refill)
// moves the baselines too, so it never shows up as a win or loss at this table.
function syncWallet(){
  const shift=Wallet.chips-g.chips;
  if(!shift)return false;
  g.chips=Wallet.chips;g.base+=shift;if(Number.isFinite(g.before))g.before+=shift;
  return true;
}
syncWallet();
const labels={hit:'히트 · 한 장',stand:'스탠드',double:'더블',split:'스플릿',surrender:'서렌더',insure:'보험 가입',decline:'보험 패스'};
function button(id,label,primary=false,advice=false){return '<button data-action="'+id+'" class="'+(primary?'primary':'')+(advice?' advice':'')+'"'+(advice?' aria-description="정석"':'')+'>'+label+'</button>';}
// Table options (정석 힌트, 서렌더) and my records live apart from the table save.
// Every access is guarded: a blocked storage only loses the records.
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k))||{};localStorage.setItem(k,JSON.stringify(v));}catch{return {};}};
const prefs=Object.assign({hint:false,surrender:false,cut:Blackjack.defaultCut},store('worldwide-blackjack-prefs-v1')),stats=Object.assign({moves:0,matches:0,bestChips:0,bestStreak:0},store('worldwide-blackjack-stats-v1'));
prefs.cut=Blackjack.cutOf(prefs.cut);
const saveStats=()=>store('worldwide-blackjack-stats-v1',stats);
// Basic strategy for this table: six decks, dealer stands on soft 17, double after split,
// late surrender when the option is on. Falls back to hit/stand when a move is not offered.
function advise(){
  const acts=Blackjack.actions(g);if(!acts.length)return null;
  if(g.phase==='insurance')return 'decline';
  const h=g.hands[g.index],up=Blackjack.pip(g.dealer[0]),d=up===1?11:up,{total:t,soft}=Blackjack.score(h.cards);
  const has=a=>acts.includes(a),dbl=(yes,no)=>yes&&has('double')?'double':no;
  if(has('split')){
    const p=Blackjack.pip(h.cards[0]);
    if(p===1||p===8||(p===9&&d<=9&&d!==7)||((p===7||p<=3)&&d<=7)||(p===6&&d<=6)||(p===4&&(d===5||d===6)))return 'split';
  }
  if(has('surrender')&&!soft&&((t===16&&d>=9)||(t===15&&d===10)))return 'surrender';
  if(soft){
    if(t>=19)return 'stand';
    if(t===18)return d>=3&&d<=6?dbl(true,'stand'):d<=8?'stand':'hit';
    if(t===17)return dbl(d>=3&&d<=6,'hit');
    if(t>=15)return dbl(d>=4&&d<=6,'hit');
    return t>=13?dbl(d>=5&&d<=6,'hit'):'hit';
  }
  if(t>=17)return 'stand';
  if(t>=13)return d<=6?'stand':'hit';
  if(t===12)return d>=4&&d<=6?'stand':'hit';
  if(t===11)return dbl(d<=10,'hit');
  if(t===10)return dbl(d<=9,'hit');
  return t===9?dbl(d>=3&&d<=6,'hit'):'hit';
}
function recordLine(){
  const parts=[];
  if(stats.moves)parts.push('정석 일치 '+Math.round(100*stats.matches/stats.moves)+'%');
  if(stats.bestChips)parts.push('최고 '+stats.bestChips+'칩');
  if(stats.bestStreak)parts.push('최다 '+stats.bestStreak+'연승');
  return parts.join(' · ');
}
let painted=new Map(),streak=0,refusal;
cardMotion.tune?.({mix:800});
const buzz=name=>cardAudio.buzz?.(name);
function outcome(){
  const [mine,...rivals]=Blackjack.gains(g);
  const margin=Blackjack.over(g)&&rivals.length?mine-Math.max(...rivals):g.net;
  return margin>0?'win':margin<0?'loss':'draw';
}
const totalOf=card=>card.closest('.hand')?.querySelector('.handTitle strong')||$('dealerScore');
const verdicts=()=>[$('message'),...document.querySelectorAll('.handMeta > b')];
// One sound per event: my moves at full level, the AI seats softer, the dealer between.
// A bust, the hole card, a natural and a payout each have their own voice; a run of
// winning hands raises the payout a step each time.
function updateWithAudio(action, act){
  const previousPhase=g.phase,gain=previousPhase==='bots'?.6:previousPhase==='dealer'?.75:1;
  const cardCount=()=>g.dealer.length+g.hands.reduce((sum,hand)=>sum+hand.cards.length,0)
    +g.bots.reduce((sum,bot)=>sum+(bot.hand?.cards.length||0),0);
  const busts=()=>[...g.hands,...g.bots.map(bot=>bot.hand)].filter(h=>h&&Blackjack.score(h.cards).total>21).length;
  const before=cardCount(),bustsBefore=busts(),shuffleCount=g.shuffleCount||0;
  const collect=act==='deal'&&g.dealer.length?cardMotion.capture(document.querySelectorAll('#dealer .card,.players .card')):[];
  if(action()===false)return false;
  const gained=cardCount()-before;
  const shuffled=(g.shuffleCount||0)>shuffleCount;
  if(act==='deal'){
    const order=['#hands .cards',...g.bots.map((_,i)=>'#others .hand[data-bot="'+i+'"] .cards'),'#dealer'];
    draw(true);
    const rows=order.map(selector=>document.querySelector(selector)?.children);
    const cards=[0,1].flatMap(i=>rows.map(row=>row?.[i]).filter(Boolean));
    const clearTime=collect.length?cardMotion.collect(collect,$('discard'),$('shoePile').firstElementChild):0;
    const shuffleTime=shuffled?cardMotion.shuffle($('shoePile').firstElementChild,clearTime):0;
    // A hand's total waits for its second card, the dealer's for the last one that is shown.
    const shown=$('dealer').children[g.phase==='result'?1:0];
    const dealing=blackjackDeal.deal(cards,{from:$('shoePile'),delay:clearTime+shuffleTime,hold:i=>{
      const card=cards[i],hand=card.closest('.hand'),decides=hand?!card.nextElementSibling:card===shown;
      return [decides&&totalOf(card),...(i===cards.length-1&&g.phase==='result'?verdicts():[])];
    }});
    if(shuffled)showShuffle(clearTime,shuffleTime);
    const natural=g.hands[0]&&Blackjack.score(g.hands[0].cards).total===21;
    holdOpening(dealing.done.then(()=>{
      if(natural)cardAudio.cue('crown');
      if(g.phase==='result')playResult();
    }));
    return true;
  }
  const bust=busts()>bustsBefore,ends=previousPhase!=='result'&&g.phase==='result';
  if(bust&&!gained)cardAudio.cue('miss',{gain});
  else if(previousPhase!=='dealer'&&g.phase==='dealer')cardAudio.cue('flick');
  else if(act==='double')cardAudio.cue('chip',{count:2});
  else if(act==='split')cardAudio.cue('slide',{count:2});
  else if(act==='surrender')cardAudio.cue('slide',{gain:.65});
  else if(act==='insure')cardAudio.cue('chip');
  else if(!gained&&g.phase!=='result')cardAudio.cue('knock',{gain:gain*.8});
  draw(true);
  if(!['dealer','result'].includes(previousPhase)&&['dealer','result'].includes(g.phase))cardMotion.reveal($('dealer').children[1]);
  const delay=shuffled?cardMotion.shuffle($('shoePile').firstElementChild):0;
  if(shuffled)showShuffle(0,delay);
  // What a card brings (the new total, a bust, the end of the hand) is known when it lies on the table.
  const after=()=>{if(bust&&gained)cardAudio.cue('miss',{gain});if(ends)playResult();};
  if(gained>0){
    const cards=[...document.querySelectorAll('.felt .dealIn')];
    const landed=blackjackDeal.deal(cards,{from:$('shoePile'),gain,delay,hold:i=>[totalOf(cards[i]),...(ends&&i===cards.length-1?verdicts():[])]}).done.then(after);
    if(ends)holdOpening(landed);
  }else after();
  return true;
}
function playResult(){
  const result=outcome(),won=g.net>0;
  if(won)streak++;else if(g.net<0)streak=0;
  const pitch=Math.min(streak-1,4)*2;
  stats.bestStreak=Math.max(stats.bestStreak,streak);stats.bestChips=Math.max(stats.bestChips,g.chips);saveStats();
  if(won)cardAudio.cue('coins',{delay:.12,pitch});
  cardAudio.result(result);if(result!=='draw')buzz(result==='win'?'win':'lose');
}
let opening,noticeTimer,pendingDiscard=[];
function showShuffle(delay,length){
  clearTimeout(noticeTimer);
  const notice=$('shoeNotice');
  notice.textContent='6덱 다시 섞는 중';
  notice.hidden=false;
  noticeTimer=setTimeout(()=>{notice.hidden=true;},Math.max(GameSpeed.ms(650),delay+length));
}
function holdOpening(dealt){
  clearTimeout(timer);
  $('controls').inert=true;
  opening=dealt.finally(()=>{
    opening=null;
    $('controls').inert=false;
    scheduleDealer();
  });
}
function scheduleDealer(){
  if(!opening&&['bots','dealer'].includes(g.phase)&&!$('help').open)
    timer=setTimeout(()=>{if(fresh())updateWithAudio(()=>Blackjack.dealerStep(g,botDifficulty.value));},GameSpeed.ms(450));
}

// A refused tap says why in the status line, with the refusal sound and pulse.
function refuse(text,el){
  const msg=$('message'),prev=msg.textContent;
  msg.textContent=text;msg.dataset.refused='';
  cardAudio.cue('deny');buzz('refuse');
  if(el){el.classList.remove('tableRefused');void el.offsetWidth;el.classList.add('tableRefused');}
  clearTimeout(refusal);refusal=setTimeout(()=>{delete msg.dataset.refused;if(msg.textContent===text)msg.textContent=prev;},2400);
}
// Counts, totals and stacks that change give a small hop (CSS, motion-safe).
const shown=new Map();
function bump(list){
  for(const [k,el] of list){
    if(!el)continue;const v=el.textContent;
    if(shown.has(k)&&shown.get(k)!==v&&v){el.classList.remove('tableBump');void el.offsetWidth;el.classList.add('tableBump');}
    shown.set(k,v);
  }
}
function draw(changed=false){
  clearTimeout(timer);
  if(g.phase==='bet'&&g.stake>g.chips)g.stake=Math.max(2,2*Math.floor(g.chips/2));
  if(changed)Wallet.set(g.chips);
  window.MatchHistory?.ensure(g);
  if(changed)try{const text=JSON.stringify(g);localStorage.setItem(key,text);lastSaved=text;saveFailed=false;}catch{saveFailed=true;}
  const bet=g.phase==='bet',end=g.phase==='result',open=['dealer','result'].includes(g.phase);
  const activeHand=g.hands[g.index],points=activeHand&&Blackjack.score(activeHand.cards);
  window.TableNotes?.update('blackjack',g.bots.length+1,'R'+(g.round+Number(bet))+' · '+g.chips+'칩'+(end?' · 순변동 '+g.net:!bet&&points?' · 내 패 '+points.total:''),
    bet?'이번 베팅 '+g.stake+'칩 · 더블과 스플릿에 쓸 칩을 남겨 두세요.':g.phase==='insurance'?'보험은 본 베팅과 별도로 딜러의 블랙잭에 거는 선택입니다.':points?.soft?'소프트 핸드입니다. 에이스를 1로 바꿀 수 있어 한 장 더 받아도 버스트되지 않아요.':'딜러가 공개한 한 장과 내 합계를 비교하세요.',
    end?(g.net>0?'win':g.net<0?'loss':'draw'):null,botDifficulty.value,
    {game:g,n:g.bots.length+1,round:g.round+Number(bet),points:g.net,level:g.bots.length?botDifficulty.value:'딜러'});
  const nextPaint=new Map();
  function spread(key,ids){
    nextPaint.set(key,ids.slice());
    const old=painted.get(key)||[];
    return ids.map((id,i)=>card(id,changed&&i>=old.length)).join('');
  }
  document.body.dataset.phase=g.phase;
  $('balance').textContent=g.chips;
  blackjackDeal.patch($('dealer'),spread('house',g.dealer.length?g.dealer.map((id,i)=>i===1&&!open?null:id):[]));
  const remaining=g.shuffleCount||g.shoe.length||g.round?g.shoe.length:Blackjack.shoeSize;
  const toCut=remaining===Blackjack.shoeSize?remaining-prefs.cut:Blackjack.remainingToCut(g);
  blackjackDeal.patch($('shoePile'),cardPile(remaining,'딜러 슈'));
  $('shoeLeft').textContent=remaining+'장 남음';
  $('cutLeft').textContent=toCut?'셔플까지 '+toCut+'장':'다음 판 셔플';
  $('shoe').classList.toggle('cutReached',!toCut);
  const atTable=g.dealer.length+g.hands.reduce((n,h)=>n+h.cards.length,0)+g.bots.reduce((n,b)=>n+(b.hand?.cards.length||0),0);
  const discarded=Math.max(0,Blackjack.shoeSize-remaining-atTable);
  $('discard').hidden=discarded===0;
  blackjackDeal.patch($('discard'),discarded?cardPile(discarded,'버린 카드')+'<small>버린 카드</small>':'');
  const house=Blackjack.score(open?g.dealer:g.dealer.slice(0,1));
  $('dealerScore').textContent=g.dealer.length?(house.soft&&house.total<21?'소프트 ':'')+house.total:'';
  function hand(h,title,active,key,bot){
    const value=Blackjack.score(h.cards);
    return '<div class="hand '+(active?'selected':'')+(h.result==='승리'||h.result==='블랙잭'?' winner':'')+'"'+(bot===undefined?'':' data-bot="'+bot+'"')+'><div class="handTitle"><b>'+title+'</b><strong>'+(value.soft&&value.total<21?'<small>소프트 </small>':'')+value.total+'<small>점</small></strong></div><div class="cards">'+spread(key,h.cards)+'</div><div class="handMeta"><span><i class="betChip" aria-hidden="true"></i>'+h.bet+'칩</span>'+(h.result?'<b>'+h.result+'</b>':'')+'</div></div>';
  }
  blackjackDeal.patch($('hands'),g.hands.map((h,i)=>hand(h,g.hands.length>1?'내 손패 '+(i+1):'내 손패',g.phase==='play'&&g.index===i,'mine'+i)).join(''));
  blackjackDeal.patch($('others'),bet?'':g.bots.map((b,i)=>b.hand?hand(b.hand,'AI '+(i+1),g.phase==='bots'&&g.botIndex===i,'bot'+i,i):'<small>AI '+(i+1)+' · '+b.chips+'칩</small>').join(''));
  painted=nextPaint;
  const finished=end&&Blackjack.over(g),broke=(bet||end)&&g.chips<2;
  let text=bet?'베팅 금액을 선택하세요.':g.phase==='insurance'?'딜러 A · 보험 '+(g.stake/2)+'칩':g.phase==='play'?'내 차례':g.phase==='bots'?'AI '+(g.botIndex+1)+' 차례':g.phase==='dealer'?'딜러 차례':'이번 손 '+(g.net>0?'+':'')+g.net+'칩';
  $('standings').hidden=!finished;
  if(finished){
    const totals=Blackjack.gains(g).map((chips,i)=>({name:i?'AI '+i:'나',chips})).sort((a,b)=>b.chips-a.chips);
    let rank=1;
    $('standings').innerHTML=totals.map((p,i)=>{
      if(i&&p.chips!==totals[i-1].chips)rank=i+1;
      return '<span><b>'+rank+'위</b> '+p.name+' · '+(p.chips>0?'+':'')+p.chips+'칩</span>';
    }).join('');
    text+=' · '+g.limit+'판 손익 순위';
  }
  // A hold'em hand still in play elsewhere holds the refill until it ends.
  const blocked=broke&&Wallet.heldBy(key);shownBlocked=blocked;
  if(broke)text=(end?text+' · ':'')+(blocked?'칩이 떨어졌습니다. 진행 중인 포커 판을 먼저 끝내 주세요.':'칩이 떨어졌습니다. 무료로 채워 드립니다.');
  $('round').textContent='ROUND '+Math.max(1,g.round+(bet?1:0))+(g.limit?' / '+g.limit:' · 무제한');
  $('message').textContent=text+(saveFailed?' · 저장 불가':'');
  clearTimeout(refusal);delete $('message').dataset.refused;
  if(end)$('message').dataset.outcome=outcome();else delete $('message').dataset.outcome;
  const amounts=[...new Set([2,10,20,50,100,g.stake])].filter(v=>v<=g.chips).sort((a,b)=>a-b);
  $('betArea').hidden=!bet;
  $('wager').textContent=g.stake+' 칩';
  $('chips').innerHTML=bet?amounts.map((v,i)=>'<button class="chip tone'+i+(String(v).length>2?' wide':'')+'" data-bet="'+v+'" aria-label="'+v+'칩 베팅" aria-pressed="'+(g.stake===v)+'"><b>'+v+'</b></button>').join(''):'';
  const advice=advise();
  $('controls').innerHTML=blocked?'':broke?button('refill','무료 리필 '+Wallet.REFILL+'칩',true)
    :bet?button('deal',g.stake+'칩으로 시작',true)
    :end?finished?button('next','새 테이블',true)
      :button('next','베팅 변경')+button('repeat','다음 판 · '+Math.min(g.stake,2*Math.floor(g.chips/2))+'칩',true)
    :Blackjack.actions(g).map(a=>button(a,labels[a],prefs.hint&&a===advice,prefs.hint&&a===advice)).join('');
  bump([['chips',$('balance')],['wager',$('wager')],['dealer',$('dealerScore')],...[...document.querySelectorAll('.players .handTitle strong')].map((el,i)=>['hand'+i,el])]);
  $('newTable').disabled=!bet&&!end;
  scheduleDealer();
}
let lastHit=-Infinity;
$('chips').onclick=$('controls').onclick=e=>{
  if(opening||!fresh())return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.bet&&g.phase==='bet')g.stake=+b.dataset.bet;
  else if(b.dataset.action==='refill'){
    Wallet.refill(key);syncWallet();g.stake=Math.max(g.stake,10);cardAudio.cue('coins');
    if(g.phase==='result'&&!Blackjack.over(g)){
      pendingDiscard=cardMotion.capture(document.querySelectorAll('#dealer .card,.players .card'));
      g.phase='bet';g.hands=[];g.dealer=[];g.bots.forEach(bot=>bot.hand=null);
    }
  }
  else if(['deal','repeat'].includes(b.dataset.action)){
    if(b.dataset.action==='repeat'&&g.phase==='result'&&!Blackjack.over(g)){
      cardAudio.stopVoice();
      g.phase='bet';g.stake=Math.min(g.stake,2*Math.floor(g.chips/2));
    }
    if(g.phase==='bet'){
      g.surrender=prefs.surrender;
      // Repeat can settle immediately on a dealer natural, without rendering play.
      window.MatchHistory?.capture('blackjack',g.bots.length+1,'',null,null,{game:g,round:g.round+1});
    }
    if(updateWithAudio(()=>Blackjack.deal(g,prefs.cut,botDifficulty.value),'deal'))confirmCardTouch(e);
    else refuse(g.phase!=='bet'?'이미 판이 진행 중입니다.':'베팅이 내 칩 '+g.chips+'보다 많습니다. 칩을 낮추세요.',b);
    return;
  }
  else if(b.dataset.action==='next'&&g.phase==='result'){
    cardAudio.stopVoice();
    if(Blackjack.over(g)){openSetup();return;}
    g.phase='bet';g.stake=Math.min(g.stake,2*Math.floor(g.chips/2));
    pendingDiscard=cardMotion.capture(document.querySelectorAll('#dealer .card,.players .card'));
    g.hands=[];g.dealer=[];g.bots.forEach(b=>b.hand=null);
  }else if(b.dataset.action){
    const act=b.dataset.action,advice=advise();
    if(act==='hit'&&performance.now()-lastHit<260)return;
    if(updateWithAudio(()=>Blackjack.play(g,act),act)){
      if(act==='hit')lastHit=performance.now();
      if(advice){stats.moves++;if(act===advice)stats.matches++;saveStats();}if(act==='double'||act==='split')buzz('heavy');else confirmCardTouch(e);}
    else refuse(g.phase==='play'||g.phase==='insurance'?'지금 손패로는 '+(labels[act]||act)+'를 할 수 없습니다.':'지금은 내 차례가 아닙니다.',b);
    return;
  }
  if(b.dataset.bet)cardAudio.cue('chip',{gain:.75+.1*[...b.parentNode.children].indexOf(b)});
  draw(true);
  if(pendingDiscard.length){
    cardMotion.collect(pendingDiscard,$('discard'));
    pendingDiscard=[];
  }
  if(b.dataset.bet)$('chips').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
};
function estimate(count){
  const dealt=Blackjack.shoeSize-prefs.cut;
  return Math.round(dealt/((count+1)*3))+'~'+Math.round(dealt/((count+1)*2.5))+'판';
}
function paintOptions(){
  $('optHint').checked=prefs.hint;$('optSurrender').checked=prefs.surrender;$('optCut').value=prefs.cut;
  $('cutRule').textContent='기본 64장 기준 나 혼자 약 40~50판, 플레이어 4명 약 16~20판. 현재 인원은 선택한 위치 기준 약 '+estimate(g.bots.length+1)+' 예상. 다음 셔플부터 적용됩니다.';
  $('helpRecord').textContent=recordLine()||'아직 기록이 없습니다.';
}
$('optHint').onchange=$('optSurrender').onchange=$('optCut').onchange=()=>{
  prefs.hint=$('optHint').checked;prefs.surrender=$('optSurrender').checked;prefs.cut=Blackjack.cutOf(Number($('optCut').value));
  store('worldwide-blackjack-prefs-v1',prefs);paintOptions();
  cardAudio.cue('knock',{gain:.7});
};
$('rules').onclick=()=>{clearTimeout(timer);paintOptions();$('help').showModal();};
$('dismiss').onclick=()=>$('help').close();
$('help').onclose=()=>draw();
function openSetup(){
  $('count').value=g.bots.length+1;$('limit').value=g.limit;
  updateSetupEstimate();
  $('setup').showModal();
}
$('newTable').onclick=()=>{if(!opening&&fresh()&&['bet','result'].includes(g.phase))openSetup();};
function updateSetupEstimate(){
  $('setupEstimate').textContent='6덱 · '+prefs.cut+'장 남기기 · 셔플까지 약 '+estimate(Number($('count').value));
}
$('count').onchange=updateSetupEstimate;
$('setupCancel').onclick=()=>$('setup').close();
$('setupForm').onsubmit=event=>{
  event.preventDefault();
  if(!fresh()||!['bet','result'].includes(g.phase))return;
  cardAudio.stopVoice();
  const stake=g.stake;
  g=Blackjack.table(Number($('count').value),g.chips,Number($('limit').value));
  g.stake=stake;painted.clear();$('setup').close();draw(true);
};
// Only redraw here; the table is saved by its own moves, never by a wallet change
// (which may come from a tab holding a stale copy of this table).
Wallet.onChange(()=>{if(syncWallet()||(shownBlocked&&!Wallet.heldBy(key)))draw();});
draw();
