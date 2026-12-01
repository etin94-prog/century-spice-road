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
const prefs=Object.assign({hint:false,surrender:false},store('worldwide-blackjack-prefs-v1')),stats=Object.assign({moves:0,matches:0,bestChips:0,bestStreak:0},store('worldwide-blackjack-stats-v1'));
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
const buzz=name=>cardAudio.buzz?.(name);
function outcome(){
  const [mine,...rivals]=Blackjack.gains(g);
  const margin=Blackjack.over(g)&&rivals.length?mine-Math.max(...rivals):g.net;
  return margin>0?'win':margin<0?'loss':'draw';
}
// One sound per event: my moves at full level, the AI seats softer, the dealer between.
// A bust, the hole card, a natural and a payout each have their own voice; a run of
// winning hands raises the payout a step each time.
function updateWithAudio(action, act){
  const previousPhase=g.phase,gain=previousPhase==='bots'?.6:previousPhase==='dealer'?.75:1;
  const cardCount=()=>g.dealer.length+g.hands.reduce((sum,hand)=>sum+hand.cards.length,0)
    +g.bots.reduce((sum,bot)=>sum+(bot.hand?.cards.length||0),0);
  const busts=()=>[...g.hands,...g.bots.map(bot=>bot.hand)].filter(h=>h&&Blackjack.score(h.cards).total>21).length;
  const before=cardCount(),bustsBefore=busts(),shoe=g.shoe.length;
  if(action()===false)return false;
  const gained=cardCount()-before;
  if(act==='deal'){
    // A fresh shoe is shuffled first, then the round is dealt.
    if(g.shoe.length>shoe)cardAudio.cue('riffle');
    cardAudio.cue('deal',{count:Math.min(gained,4),delay:g.shoe.length>shoe?.35:0});
    if(g.hands[0]&&Blackjack.score(g.hands[0].cards).total===21)cardAudio.cue('crown',{delay:g.shoe.length>shoe?.7:.3});
  }
  else if(busts()>bustsBefore)cardAudio.cue('miss',{gain});
  else if(previousPhase!=='dealer'&&g.phase==='dealer')cardAudio.cue('flick');
  else if(act==='double')cardAudio.cue('chip',{count:2});
  else if(act==='split')cardAudio.cue('slide',{count:2});
  else if(act==='surrender')cardAudio.cue('slide',{gain:.65});
  else if(act==='insure')cardAudio.cue('chip');
  else if(gained>0)cardAudio.cue('deal',{gain,count:gained});
  else if(g.phase!=='result')cardAudio.cue('knock',{gain:gain*.8});
  if(previousPhase!=='result'&&g.phase==='result'){
    const result=outcome();
    if(g.net>0){streak++;cardAudio.cue('coins',{delay:.12,pitch:Math.min(streak-1,4)*2});}else if(g.net<0)streak=0;
    stats.bestStreak=Math.max(stats.bestStreak,streak);stats.bestChips=Math.max(stats.bestChips,g.chips);saveStats();
    cardAudio.result(result);
    if(result!=='draw')buzz(result==='win'?'win':'lose');
  }
  draw(true);
  return true;
}
// Cards that land together arrive one after another, 50 ms apart.
const stagger=sel=>document.querySelectorAll(sel).forEach((el,i)=>{if(i){el.style.animationDelay=Math.min(i,4)*50+'ms';el.style.animationFillMode='backwards';}});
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
  if(changed)try{const text=JSON.stringify(g);localStorage.setItem(key,text);lastSaved=text;saveFailed=false;}catch{saveFailed=true;}
  const bet=g.phase==='bet',end=g.phase==='result',open=['dealer','result'].includes(g.phase);
  const nextPaint=new Map();
  function spread(key,ids){
    nextPaint.set(key,ids.slice());
    const old=painted.get(key)||[];
    return ids.map((id,i)=>card(id,changed&&id!==old[i])).join('');
  }
  document.body.dataset.phase=g.phase;
  $('balance').textContent=g.chips;
  $('dealer').innerHTML=spread('house',g.dealer.length?g.dealer.map((id,i)=>i===1&&!open?null:id):[null]);
  // The shoe is drawn only once it holds cards (a new table fills it on the first deal).
  $('shoe').hidden=!g.shoe.length;$('shoe').innerHTML=g.shoe.length?cardPile(g.shoe.length,'딜러 슈'):'';
  const house=Blackjack.score(open?g.dealer:g.dealer.slice(0,1));
  $('dealerScore').textContent=g.dealer.length?(house.soft&&house.total<21?'소프트 ':'')+house.total:'';
  function hand(h,title,active,key){
    const value=Blackjack.score(h.cards);
    return '<div class="hand '+(active?'selected':'')+(h.result==='승리'||h.result==='블랙잭'?' winner':'')+'"><div class="handTitle"><b>'+title+'</b><strong>'+(value.soft&&value.total<21?'<small>소프트 </small>':'')+value.total+'<small>점</small></strong></div><div class="cards">'+spread(key,h.cards)+'</div><div class="handMeta"><span><i class="betChip" aria-hidden="true"></i>'+h.bet+'칩</span>'+(h.result?'<b>'+h.result+'</b>':'')+'</div></div>';
  }
  $('hands').innerHTML=g.hands.map((h,i)=>hand(h,g.hands.length>1?'내 손패 '+(i+1):'내 손패',g.phase==='play'&&g.index===i,'mine'+i)).join('');
  $('others').innerHTML=bet?'':g.bots.map((b,i)=>b.hand?hand(b.hand,'AI '+(i+1),g.phase==='bots'&&g.botIndex===i,'bot'+i):'<small>AI '+(i+1)+' · '+b.chips+'칩</small>').join('');
  painted=nextPaint;stagger('.felt .dealIn');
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
  // A ranked table is fixed once it starts; an open-ended one can be reseated between hands.
  $('seating').innerHTML=bet&&(!g.round||!g.limit)?'<label>참가자 <select id="count">'+[1,2,3,4].map(n=>'<option '+(n===g.bots.length+1?'selected':'')+' value="'+n+'">'+(n===1?'나 혼자':'나 + AI '+(n-1))+'</option>').join('')+'</select></label><label>판 수 <select id="limit">'+[0,5,10,20].map(n=>'<option '+(n===g.limit?'selected':'')+' value="'+n+'">'+(n?n+'판 승부':'무제한')+'</option>').join('')+'</select></label>':'';
  // My records sit on the seating row (it wraps under the selects in portrait).
  if(bet&&recordLine())$('seating').insertAdjacentHTML('beforeend','<span id="record">'+recordLine()+'</span>');
  // The gold key marks the basic-strategy move only while 정석 힌트 is on; otherwise no move is singled out.
  const advice=advise();
  $('controls').innerHTML=blocked?'':broke?button('refill','무료 리필 '+Wallet.REFILL+'칩',true):bet?button('deal',g.stake+'칩 딜',true):end?button('next',finished?'새 테이블':'다음 베팅',true):Blackjack.actions(g).map(a=>button(a,labels[a],prefs.hint&&a===advice,prefs.hint&&a===advice)).join('');
  if($('count'))$('count').onchange=$('limit').onchange=()=>{if(!fresh())return;const stake=g.stake;g=Blackjack.table(+$('count').value,g.chips,+$('limit').value);g.stake=stake;draw(true);};
  bump([['chips',$('balance')],['wager',$('wager')],['dealer',$('dealerScore')],...[...document.querySelectorAll('.players .handTitle strong')].map((el,i)=>['hand'+i,el])]);
  if(['bots','dealer'].includes(g.phase)&&!$('help').open)timer=setTimeout(()=>{if(fresh())updateWithAudio(()=>Blackjack.dealerStep(g,botDifficulty.value));},450);
}
$('chips').onclick=$('controls').onclick=e=>{
  if(!fresh())return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.bet&&g.phase==='bet')g.stake=+b.dataset.bet;
  else if(b.dataset.action==='refill'){
    Wallet.refill(key);syncWallet();g.stake=Math.max(g.stake,10);cardAudio.cue('coins');
    if(g.phase==='result'&&!Blackjack.over(g)){g.phase='bet';g.hands=[];g.dealer=[];g.bots.forEach(bot=>bot.hand=null);}
  }
  else if(b.dataset.action==='deal'){
    if(g.phase==='bet')g.surrender=prefs.surrender;
    if(updateWithAudio(()=>Blackjack.deal(g),'deal'))confirmCardTouch(e);
    else refuse(g.phase!=='bet'?'이미 판이 진행 중입니다.':'베팅이 내 칩 '+g.chips+'보다 많습니다. 칩을 낮추세요.',b);
    return;
  }
  else if(b.dataset.action==='next'&&g.phase==='result'){
    cardAudio.stopVoice();
    if(Blackjack.over(g)){const stake=g.stake;g=Blackjack.table(g.bots.length+1,g.chips,g.limit);g.stake=stake;}
    else{g.phase='bet';g.stake=Math.min(g.stake,2*Math.floor(g.chips/2));g.hands=[];g.dealer=[];g.bots.forEach(b=>b.hand=null);}
  }else if(b.dataset.action){
    const act=b.dataset.action,advice=advise();
    if(updateWithAudio(()=>Blackjack.play(g,act),act)){
      if(advice){stats.moves++;if(act===advice)stats.matches++;saveStats();}if(act==='double'||act==='split')buzz('heavy');else confirmCardTouch(e);}
    else refuse(g.phase==='play'||g.phase==='insurance'?'지금 손패로는 '+(labels[act]||act)+'를 할 수 없습니다.':'지금은 내 차례가 아닙니다.',b);
    return;
  }
  if(b.dataset.bet)cardAudio.cue('chip',{gain:.75+.1*[...b.parentNode.children].indexOf(b)});
  draw(true);
  if(b.dataset.bet)$('chips').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
};
function paintOptions(){$('optHint').checked=prefs.hint;$('optSurrender').checked=prefs.surrender;$('helpRecord').textContent=recordLine()||'아직 기록이 없습니다.';}
$('optHint').onchange=$('optSurrender').onchange=()=>{prefs.hint=$('optHint').checked;prefs.surrender=$('optSurrender').checked;store('worldwide-blackjack-prefs-v1',prefs);cardAudio.cue('knock',{gain:.7});};
$('rules').onclick=()=>{clearTimeout(timer);paintOptions();$('help').showModal();};$('dismiss').onclick=()=>$('help').close();$('help').onclose=()=>draw();
// Only redraw here; the table is saved by its own moves, never by a wallet change
// (which may come from a tab holding a stale copy of this table).
Wallet.onChange(()=>{if(syncWallet()||(shownBlocked&&!Wallet.heldBy(key)))draw();});
draw();
