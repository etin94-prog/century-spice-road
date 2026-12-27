'use strict';
const botDifficulty=tableAI.attach(document.querySelector("header"),location.search.includes("hula")?"hula":"poker");
const $=id=>document.getElementById(id);
const poker=new URLSearchParams(location.search).get('game')!=='hula';
const engine=poker?Poker:Hula,title=poker?'23 · Texas Hold’em':'훌라',key='worldwide-'+(poker?'holdem':'hula')+'-v1';
let game,timer,selected=[],seen=0;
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
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.players?.length>=2&&saved.players.length<=4&&saved.round>=1)game=saved;}catch{}
// Tables saved before the round setting ran five hands on 200 table chips each.
// A hold'em hand from then is dropped: its pot was never taken from the wallet.
if(poker&&game&&!Number.isInteger(game.players[0].buyin)){
  if(game.phase==='result')game.players.forEach(p=>{p.buyin=200;});
  else game=undefined;
}
if(game){
  if(![0,5,10,20].includes(game.limit))game.limit=5;
  seen=game.players[0].chips;
}
// In hold'em my stack is the shared wallet. What I win or lose is passed on as it
// happens; a balance changed elsewhere (blackjack, another device, a refill) is
// taken up between hands only, so a hand in progress keeps its own arithmetic.
function mirror(){
  if(!poker)return;
  const me=game.players[0];
  Wallet.set(Wallet.chips+me.chips-seen);seen=me.chips;
}
function absorb(){
  if(!poker||!game||game.phase!=='result')return false;
  const me=game.players[0],shift=Wallet.chips-me.chips;
  if(!shift)return false;
  me.chips+=shift;me.buyin+=shift;seen=me.chips;return true;
}
// During a hand the stack may never be larger than the wallet behind it (the
// wallet can drop at blackjack or on another device while this hand is saved).
function cap(){
  if(!poker||!game||game.phase==='result')return false;
  const me=game.players[0],cut=me.chips-Wallet.chips;
  if(cut<=0)return false;
  me.chips-=cut;me.buyin-=cut;seen=me.chips;return true;
}
let setupBlocked=false;
const limits=value=>'<label>판 수<select id="limit">'+[0,5,10,20].map(n=>'<option value="'+n+'" '+(n===value?'selected':'')+'>'+(n?n+'판 승부':'무제한')+'</option>').join('')+'</select></label>';
const short=id=>ranks[CardTable.rank(id)-1]+suits[CardTable.suit(id)];
const showCards=cards=>cards.map(id=>card(id)).join('');
function btn(action,text,enabled=true,primary=false){return '<button data-act="'+action+'" '+(enabled?'':'disabled')+' class="'+(primary?'primary':'')+'">'+text+'</button>';}
// Hold'em table options: no-limit betting and AI personalities are chosen at setup and kept
// with the table; the hand-strength hint can be turned on and off at any time. The last
// finished hand is kept for 지난 판. Storage is optional: every access is guarded.
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch{return null;}};
const prefs=Object.assign({noLimit:false,style:'mix',hint:false},poker&&store('worldwide-holdem-prefs-v1'));
const styleNames={basic:'기본',tight:'타이트',loose:'루즈',bluff:'블러퍼'};
let lastHand=poker?store('worldwide-holdem-last-v1'):null,raiseTo=0;
const select=(id,label,options,value)=>'<label>'+label+'<select id="'+id+'">'+options.map(([v,t])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
const hintOption=()=>'<label class="tableOption"><input type="checkbox" id="optHint" '+(prefs.hint?'checked':'')+'> 족보·승률 힌트 <small>아웃 수와 대략의 승률</small></label>';
function seatStyles(count){
  if(prefs.style!=='mix')return Array.from({length:count},(_,i)=>i?prefs.style:null);
  const mix=['tight','loose','bluff'].sort(()=>Math.random()-.5);
  return Array.from({length:count},(_,i)=>i?mix[(i-1)%3]:null);
}
// The hand in words: before the flop the two cards (pair, suited), after it the made hand.
function handName(cards,board){
  if(board.length)return Poker.evaluate([...cards,...board]).category;
  const [a,b]=cards.map(CardTable.rank).map(r=>r===1?14:r).sort((x,y)=>y-x),name=r=>ranks[r===14?0:r-1];
  return a===b?name(a)+' 포켓 페어':name(a)+'·'+name(b)+(CardTable.suit(cards[0])===CardTable.suit(cards[1])?' 수딧':' 하이');
}
// Outs (unseen cards that lift my hand to a better category using a hole card) and a quick
// win estimate against the seats still in, from 300 random run-outs. Cached per spot.
let hintKey='',hintText='';
function strengthHint(g){
  const me=g.players[0],rivals=g.players.filter((p,i)=>i&&!p.fold).length,key=me.cards+'|'+g.board+'|'+rivals;
  if(key===hintKey)return hintText;
  const seen=new Set([...me.cards,...g.board]),unseen=Array.from({length:52},(_,i)=>i).filter(id=>!seen.has(id));
  const cat=cards=>Math.floor(Poker.evaluate(cards).score/15**5);
  let outs=0;
  if(g.board.length===3||g.board.length===4){
    const now=cat([...me.cards,...g.board]);
    for(const id of unseen){const next=cat([...me.cards,...g.board,id]);if(next>now&&next>cat([...g.board,id]))outs++;}
  }
  let wins=0;const runs=300;
  for(let n=0;n<runs;n++){
    const pool=unseen.slice(),take=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    const board=[...g.board];while(board.length<5)board.push(take());
    const mine=Poker.evaluate([...me.cards,...board]).score;let best=0,ties=0;
    for(let r=0;r<rivals;r++){const v=Poker.evaluate([take(),take(),...board]).score;if(v>best){best=v;ties=0;}if(v===best)ties++;}
    wins+=mine>best?1:mine===best?1/(ties+1):0;
  }
  hintKey=key;hintText=(outs?'아웃 '+outs+'장 · ':'')+'승률 약 '+Math.round(100*wins/runs)+'%';
  return hintText;
}
function keepLastHand(g){
  const won=i=>g.report.filter(r=>r.id===i).reduce((n,r)=>n+r.n,0);
  lastHand={round:g.round,board:g.board.slice(),pot:g.players.reduce((n,p)=>n+p.paid,0),seats:g.players.map((p,i)=>{
    const open=!p.fold&&(i===0||g.showdown);
    return {name:CardTable.seat(i)+(g.styles?.[i]?' · '+styleNames[g.styles[i]]:''),cards:open||i===0?p.cards.slice():[],fold:p.fold,hand:open&&g.board.length?Poker.evaluate([...p.cards,...g.board]).category:'',won:won(i),paid:p.paid};
  })};
  store('worldwide-holdem-last-v1',lastHand);
}
function showLastHand(){
  const h=lastHand;if(!h)return;
  modal('지난 판 · ROUND '+h.round,'<div class="lastHand"><p><b>공용 카드</b> · 팟 '+h.pot+'칩</p><div class="miniCards">'+(h.board.length?showCards(h.board):'공개 전 종료')+'</div>'+h.seats.map(p=>'<div class="lastSeat'+(p.won?' winner':'')+'"><b>'+p.name+'</b><div class="miniCards">'+(p.cards.length?showCards(p.cards):'<span>비공개</span>')+'</div><small>'+(p.fold?'폴드':p.hand||'')+(p.won-p.paid?' · '+(p.won>p.paid?'+':'')+(p.won-p.paid)+'칩':'')+'</small></div>').join('')+'</div>');
}
function modal(heading,html){
  clearTimeout(timer);$('title').textContent=heading;$('body').innerHTML=html;
  $('close').hidden=!game;if(!$('modal').open)$('modal').showModal();
}
function setup(){
  modal(title+' · 대국 설정','<label>참가 인원<select id="count">'+[2,3,4].map(n=>'<option value="'+n+'" '+((game?.players.length||4)===n?'selected':'')+'>나 + AI '+(n-1)+'</option>').join('')+'</select></label>'+limits(game?.limit??(poker?0:5))+(poker?select('betting','베팅',[['limit','리밋 (고정)'],['nolimit','노리밋']],prefs.noLimit?'nolimit':'limit')+select('style','AI 성격',[['mix','섞어서'],['tight','타이트'],['loose','루즈'],['bluff','블러퍼'],['basic','기본']],prefs.style):'')+'<p>'+(poker?'내 칩 <span id="setupChips">'+Wallet.chips+'</span> · AI 200칩씩 · 블라인드 5 / 10':'한 사람당 7장 · 정통 턴제')+'</p>'+(poker&&Wallet.chips<Wallet.LOW?((setupBlocked=Wallet.heldBy(key))?'<p>칩이 떨어졌습니다. 진행 중인 블랙잭 판을 먼저 끝내 주세요.</p>':btn('refill','무료 리필 '+Wallet.REFILL+'칩',true,true)):btn('start','로컬 대국 시작',true,true))+'<a class="setupBack" href="friends.html?game='+(poker?'poker':'hula')+'">친구 초대</a><a class="setupBack" href="card-tv.html?game='+(poker?'poker':'hula')+'">TV 모드 · 폰으로 패 들기</a><a class="setupBack" href="./#popular-cards">게임 선택으로</a>');
}
const pokerRules='<p>52장 한 덱을 사용합니다. 내 카드 2장과 공용 카드 5장 중 가장 강한 5장 조합이 이깁니다. 공용 카드만 사용할 수도 있습니다.</p><p>프리플롭과 플롭은 10칩, 턴과 리버는 20칩씩 올리는 고정 리밋입니다. 한 거리에서 베트와 레이즈를 합쳐 최대 4회입니다. 레이즈는 전액을 낼 수 있을 때 가능하며, 콜 금액이 부족하면 남은 칩만 올인합니다.</p><p>설정에서 노리밋을 고르면 레이즈 금액을 직접 정합니다. 최소 레이즈는 직전 레이즈 폭(처음엔 빅 블라인드 10)이고 상한은 올인이며 횟수 제한이 없습니다. 슬라이더나 ½ 팟·팟·올인 버튼으로 금액을 고릅니다.</p><p>AI 성격: 타이트는 약한 패를 자주 접고 강한 패만 올립니다. 루즈는 거의 모든 패로 따라가고, 블러퍼는 약한 패로도 자주 레이즈합니다.</p><p>동점은 팟을 분할하고 나머지 칩은 버튼 왼쪽부터 받습니다. 올인한 사람은 자신이 기여한 범위의 팟만 겨룹니다.</p><p>내 칩은 블랙잭과 함께 쓰는 공용 지갑이고, AI는 200칩으로 앉습니다. 무제한 테이블은 끝없이 이어지며 칩이 떨어진 AI는 200칩으로 다시 앉습니다. 5·10·20판 승부는 정한 판 수를 마치거나 한 명만 남으면 그동안의 손익으로 순위를 정합니다. 내 칩이 떨어지면 설정 화면에서 무료로 채웁니다.</p>';
const hulaRules='<p>내 차례에는 더미에서 한 장 받거나 직전 버림패로 땡큐 등록을 하고(땡큐는 남의 차례에도 외칠 수 있고, 외친 자리부터 차례가 이어집니다), 원하는 만큼 등록·붙이기 후 한 장을 버립니다. 손을 비우면 훌라입니다.</p><p>같은 숫자 3장 이상, 같은 무늬의 연속 3장 이상, 또는 7 한 장을 등록할 수 있습니다. A는 낮거나 높게 쓰되 K-A-2로 잇지 않습니다. 7 한 장에는 같은 무늬의 이웃 숫자를 붙입니다. 내가 한 번 등록한 뒤에는 누구의 조합에나 붙일 수 있습니다.</p><p>받기 전, 이미 등록했고 손패 합계가 2인 7점·3인 10점·4인 15점 이하면 스톱할 수 있습니다. 스톱이나 더미 소진 시 A=1부터 K=13까지 합산해 최저점자가 이깁니다. 동점은 공동 승리이며, 별도 배수 없이 승수를 겨룹니다. 판 수는 설정에서 5·10·20판이나 무제한으로 고릅니다.</p>';
function finished(){
  if(game.limit&&game.round>=game.limit)return true;
  return poker&&(game.players[0].chips===0||(game.limit>0&&game.players.filter(p=>p.chips).length<2));
}
const tally=p=>poker?p.chips-p.buyin:p.wins;
function changed(opening=false){
  selected=[];mirror();absorb();
  if(opening){
    render();
    const cards=document.querySelectorAll('#myCards .card,#opponents .miniCards .card');
    const from=document.querySelector('#boardCards .cardPile');
    cardMotion.deal(cards,{from,delay:cardMotion.shuffle(from)});
  }else{
    renderCardMove(render);stagger('.tableLanding');
  }
  try{const text=JSON.stringify(game);localStorage.setItem(key,text);lastSaved=text;}catch{$('msg').textContent+=' · 기기 저장 불가';}
}
let raiseRun=0,meldRun=0,refusal;
cardMotion.tune?.({mix:800,flight:320});
const buzz=name=>cardAudio.buzz?.(name);
// One sound per event. My moves play at full level; an AI seat plays at about 0.6,
// panned toward where it sits. Raises in one street and melds in one turn climb in pitch.
function seatSound(seat){
  const n=game.players.length;
  return seat?{gain:.6,pan:n>2?-.5+(seat-1)/(n-2):0}:{gain:1};
}
function commit(action,event){
  const seat=action?.seat??game.turn,level=seatSound(seat),board=poker?game.board.length:0,street=game.street;
  if (!engine.play(game,action)) {
    if (!seat) refuse(poker?'지금은 그 베팅을 할 수 없습니다.':action.kind==='meld'?'등록할 수 없는 조합입니다.':'규칙상 그 수는 둘 수 없습니다.');
    return;
  }
  const kind=poker?action.act||action:action.kind,mine=!seat;
  if (poker) {
    const p=game.players[seat],added=game.board.length-board;
    if (game.street!==street) raiseRun=0;
    if (added) cardAudio.cue(added>=3?'deal':'flick',{count:added>=3?added:1});
    else if (game.phase==='result' && game.showdown) cardAudio.cue('flick',{gain:.9});
    else if (kind==='fold') cardAudio.cue('slide',level);
    else if (!p.chips) cardAudio.cue('chipStack',{...level,gain:level.gain*1.3});
    else if (kind==='raise') { raiseRun++; cardAudio.cue('chip',{...level,count:2,pitch:Math.min(raiseRun-1,4)*2}); }
    else if (kind==='call') cardAudio.cue('chip',level);
    else cardAudio.cue('knock',{...level,gain:level.gain*.8});
    if (mine && (kind==='raise' || !p.chips && kind!=='fold')) buzz('heavy'); else confirmCardTouch(event);
  } else {
    if (game.phase==='result' && game.reason==='훌라') cardAudio.cue('crown',{...level,gain:mine?1.1:.75});
    else if (kind==='draw') cardAudio.cue('slide',level);
    else if (kind==='thanks') cardAudio.cue('pair',{...level,gain:level.gain*1.2});
    else if (kind==='meld' || kind==='attach') { meldRun++; cardAudio.cue(kind==='meld'?'chime':'line',{...level,pitch:Math.min(meldRun-1,4)*2}); }
    else if (kind==='stop') cardAudio.cue('whistle',level);
    else cardAudio.cue('slap',level);
    if (kind==='discard' || kind==='draw') meldRun=0;
    if (mine && ['thanks','meld','attach'].includes(kind)) buzz('capture'); else confirmCardTouch(event);
  }
  if (game.phase === 'result') { announceResult(); if (poker) keepLastHand(game); }
  raiseTo=0;
  changed();
}
// Cards that land together arrive one after another, 50 ms apart.
const stagger=sel=>document.querySelectorAll(sel).forEach((el,i)=>{if(i){el.style.animationDelay=Math.min(i,4)*50+'ms';el.style.animationFillMode='backwards';}});
// A refused tap says why in the status line, with the refusal sound and pulse.
function refuse(text,el){
  const msg=$('msg'),prev=msg.textContent;
  msg.textContent=text;msg.dataset.refused='';
  cardAudio.cue('deny');buzz('refuse');
  if(el){el.classList.remove('tableRefused');void el.offsetWidth;el.classList.add('tableRefused');}
  clearTimeout(refusal);refusal=setTimeout(()=>{delete msg.dataset.refused;if(msg.textContent===text)msg.textContent=prev;},2400);
}
// Why a greyed-out control or card cannot be used right now.
function whyDisabled(el){
  if(!game||game.phase==='result')return '';
  if(game.turn!==0)return CardTable.seat(game.turn)+' 차례입니다. 잠시 기다려 주세요.';
  if(el.dataset.id!==undefined)return game.phase==='draw'?'먼저 더미에서 한 장 받거나 땡큐를 하세요.':'';
  if(el.dataset.act==='meld')return '같은 숫자 3장, 무늬 연속 3장, 또는 7 한 장만 등록됩니다.';
  if(el.dataset.act==='discard')return selected.length?'버릴 카드는 한 장만 고르세요. 지금 '+selected.length+'장입니다.':'버릴 카드 한 장을 먼저 고르세요.';
  return '';
}
let downAt=null;
document.addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY];},true);
document.addEventListener('pointerup',e=>{
  const el=e.isTrusted&&e.target.closest?.('button:disabled');
  if(!el||!downAt||Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>8)return;
  const text=whyDisabled(el);if(text)refuse(text,el);
},true);
const shown=new Map();
function bump(list){
  for(const [k,el] of list){
    if(!el)continue;const v=el.textContent;
    if(shown.has(k)&&shown.get(k)!==v&&v){el.classList.remove('tableBump');void el.offsetWidth;el.classList.add('tableBump');}
    shown.set(k,v);
  }
}
function winners(){
  if(game.phase!=='result')return [];
  return poker?game.report.filter(r=>r.n>0).map(r=>r.id):game.winners;
}
function announceResult(){
  const result=outcomeOf();
  if (poker && winners().includes(0)) cardAudio.cue('coins',{delay:.2});
  cardAudio.result(result);
  if (result!=='draw') buzz(result==='win'?'win':'lose');
}
function roundOutcome(){
  if(!poker)return !game.winners.includes(0)?'loss':game.winners.length===1?'win':'draw';
  const net=game.report.reduce((sum,r)=>sum+(r.id===0?r.n:0),0)-game.players[0].paid;
  return net>0?'win':net<0?'loss':'draw';
}
function outcomeOf(){
  let outcome;
  if (!poker && !finished()) {
    outcome = !game.winners.includes(0) ? 'loss' : game.winners.length === 1 ? 'win' : 'draw';
  } else {
    const scores = game.players.map(tally);
    if (poker && !finished()) {
      scores.fill(0);
      game.report.forEach(({id,n}) => {scores[id] += n;});
      scores.forEach((score,i) => {scores[i] = score - game.players[i].paid;});
      outcome = scores[0] > 0 ? 'win' : scores[0] < 0 ? 'loss' : 'draw';
    } else {
      const rival = Math.max(...scores.slice(1));
      outcome = scores[0] > rival ? 'win' : scores[0] < rival ? 'loss' : 'draw';
    }
  }
  return outcome;
}
function resultSummary(){
  if(!poker)return game.reason+' · '+game.winners.map(CardTable.seat).join(' / ')+' 승리';
  const sums=game.players.map((_,i)=>game.report.filter(r=>r.id===i).reduce((n,r)=>n+r.n,0));
  // At a showdown the winning hand is named with the chips it took.
  return sums.flatMap((n,i)=>n?[CardTable.seat(i)+' '+n+'칩 수령'+(game.showdown?' · '+Poker.evaluate([...game.players[i].cards,...game.board]).category:'')]:[]).join(' · ');
}
function schedule(){
  clearTimeout(timer);
  // Hula: while a computer seat is about to draw, I get a moment to call 땡큐 on the thrown card;
  // a computer seat that wants it calls ahead of a turn seat that would only draw.
  const wait=!poker&&game&&game.phase==='draw'&&game.turn>0&&Hula.thanks(game,0).length?2600:550;
  if(game&&game.phase!=='result'&&game.turn>0&&!$('modal').open)timer=setTimeout(()=>{
    if(!fresh())return;
    const move=engine.ai(game,botDifficulty.value);
    commit(!poker&&move.kind==='draw'&&Hula.caller(game,botDifficulty.value)||move);
  },GameSpeed.ms(wait));
}
// No-limit sizing: a slider from the minimum raise to all-in, and ½ 팟 / 팟 / 올인 presets.
// The raise key always names the amount it will put the price to.
function raiseLabel(g){
  const r=Poker.raiseRange(g);
  return raiseTo>=r.max?'올인 '+raiseTo:(g.price?'레이즈 ':'베트 ')+raiseTo;
}
function presetTo(g,kind){
  const r=Poker.raiseRange(g),me=g.players[0],owe=g.price-me.bet,pot=g.players.reduce((n,p)=>n+p.paid,0)+owe;
  const to=kind==='all'?r.max:g.price+(kind==='pot'?pot:pot/2);
  return Math.min(r.max,Math.max(r.min,kind==='all'?to:5*Math.round(to/5)));
}
function betSizer(g){
  const r=Poker.raiseRange(g);
  return '<div class="betSizer"><input type="range" id="raiseTo" min="'+r.min+'" max="'+r.max+'" step="1" value="'+raiseTo+'" aria-label="레이즈 금액">'+[['half','½ 팟'],['pot','팟'],['all','올인']].map(([k,t])=>'<button type="button" data-preset="'+k+'" aria-pressed="'+(raiseTo===presetTo(g,k))+'">'+t+'</button>').join('')+'</div>';
}
function setRaise(value){
  const r=Poker.raiseRange(game);
  raiseTo=Math.min(r.max,Math.max(r.min,value));
  const slider=$('raiseTo'),key=document.querySelector('#controls [data-act=raise]');
  if(slider)slider.value=raiseTo;if(key)key.textContent=raiseLabel(game);
  document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(raiseTo===presetTo(game,b.dataset.preset))));
}
document.addEventListener('input',e=>{
  if(e.target.id!=='raiseTo'||!game)return;
  const r=Poker.raiseRange(game),v=+e.target.value;
  setRaise(v>=r.max||v<=r.min?v:5*Math.round(v/5));
});
document.addEventListener('change',e=>{
  if(e.target.id!=='optHint')return;
  prefs.hint=e.target.checked;store('worldwide-holdem-prefs-v1',prefs);cardAudio.cue('knock',{gain:.7});
  if(game)render();
});
function paintPokerBalance(){
  const chips=Wallet.chips;
  $('balance').textContent='내 칩 '+chips;
  const setupChips=$('setupChips');
  if(setupChips)setupChips.textContent=chips;
  if(!game)return;
  const mine=game.players[0];
  const hand=(game.button===0?'D · ':'')+(mine.fold?'폴드':handName(mine.cards,game.board));
  $('handScore').textContent=hand+(game.phase!=='result'&&mine.chips!==chips?' · 이번 판 '+mine.chips+'칩':'');
}
function render(){
  const g=game,end=g.phase==='result',mine=g.players[0],local=!end&&g.turn===0;
  const owed=poker?Math.max(0,g.price-mine.bet):0,pool=poker?g.players.reduce((n,p)=>n+p.paid,0):0;
  window.TableNotes?.update(poker?'poker':'hula',poker?g.players.length+(g.noLimit?'-nl':'-limit'):g.players.length,'R'+g.round+' · '+(poker?'팟 '+pool+'칩 · 보유 '+mine.chips+'칩':'손패 '+mine.cards.length+'장 · '+mine.wins+'승'),
    poker?(local&&owed&&mine.chips>=owed?'콜 '+owed+'칩 · 추가 베팅이 없을 때 필요한 승률은 약 '+Math.ceil(100*owed/(pool+owed))+'%입니다.':'남은 인원과 상대가 올린 금액을 함께 보세요.'):
    local&&Hula.canStop(g)?'지금 스톱할 수 있어요. 상대의 남은 장수와 비교해 보세요.':'같은 숫자 묶음과 연속 무늬에 모두 쓸 수 있는 패를 남기세요.',
    end?roundOutcome():null,botDifficulty.value,{game:g,round:g.round,n:g.players.length,points:poker?mine.chips:mine.wins});
  $('name').textContent=title;if(poker)paintPokerBalance();else $('balance').textContent='내 승수 '+mine.wins;
  $('round').textContent='ROUND '+g.round+(g.limit?' / '+g.limit:' · 무제한');$('msg').textContent=end?resultSummary():poker?CardTable.seat(g.turn)+' 차례':local&&g.phase==='arrange'?'등록·붙이기를 하거나 한 장을 골라 버리세요.':(g.last?g.last+(local?' · ':''):'')+(local?'내 차례 · 한 장 받으세요.':'');
  clearTimeout(refusal);delete $('msg').dataset.refused;
  const won=winners();
  $('opponents').innerHTML=g.players.slice(1).map((p,j)=>{
    const i=j+1,visible=end&&(!poker||g.showdown)&&!p.fold;
    return '<div class="opponent '+(!end&&g.turn===i?'active':'')+(won.includes(i)?' winner':'')+'"><b>'+CardTable.seat(i)+(poker&&g.styles?.[i]?' <i class="seatStyle">'+styleNames[g.styles[i]]+'</i>':'')+(poker&&g.button===i?' · D':'')+'</b><div class="miniCards">'+(visible?showCards(p.cards):poker?p.cards.map(()=>card(null,false,'상대 홀 카드')).join(''):'<span class="fanBacks" aria-hidden="true">'+Array.from({length:Math.min(p.cards.length,7)},(_,k,n=Math.min(p.cards.length,7))=>'<span class="card back" style="--o:'+(k-(n-1)/2)+'"></span>').join('')+'</span>손패 '+p.cards.length+'장')+'</div><small>'+(poker?p.chips+'칩 · '+(p.last||'대기')+(visible?' · '+Poker.evaluate([...p.cards,...g.board]).category:''):end?Hula.points(p.cards)+'점':p.open?'등록함':'미등록')+'</small></div>';
  }).join('');
  document.querySelector('.localSeat').classList.toggle('active',local);
  document.querySelector('.localSeat').classList.toggle('winner',won.includes(0));
  if(poker){
    $('street').textContent=end?(g.showdown?'쇼다운':'핸드 종료'):Poker.streets[g.street];
    $('pot').textContent='팟 '+g.players.reduce((s,p)=>s+p.paid,0)+'칩';
    $('lastHand').hidden=!lastHand||end;
    $('boardCards').innerHTML=cardPile(g.deck.length,'덱')+showCards(g.board)+'<span class="slot" aria-hidden="true"></span>'.repeat(5-g.board.length);
    $('myCards').innerHTML=showCards(mine.cards);
    $('tableHint').hidden=!(prefs.hint&&!end&&!mine.fold);if(!$('tableHint').hidden)$('tableHint').textContent=strengthHint(g);
    // Fold is drawn first, apart from call and raise (CSS spaces it off).
    const acts=local?Poker.actions(g):[],sizing=g.noLimit&&acts.includes('raise');
    if(sizing){const r=Poker.raiseRange(g);raiseTo=Math.min(r.max,Math.max(r.min,raiseTo||r.min));}
    $('controls').innerHTML=(sizing?betSizer(g):'')+acts.sort((a,b)=>(b==='fold')-(a==='fold')).map(a=>btn(a,{fold:'폴드',call:'콜 '+Math.min(mine.chips,g.price-mine.bet),check:'체크',raise:sizing?raiseLabel(g):(g.price?'레이즈':'베트')+' +'+Poker.unit(g)}[a],true,a==='check'||a==='call')).join('');
  }else{
    $('street').textContent=end?g.reason:CardTable.seat(g.turn)+(g.phase==='draw'?' · 받기':' · 등록 / 버리기');
    $('pot').textContent='더미 '+g.deck.length+'장';
    const top=g.discard.at(-1);
    $('boardCards').innerHTML='<div class="discardPile">'+(g.deck.length?cardPile(g.deck.length,'더미'):'')+'버림패 '+(top===undefined?'<span class="slot" aria-hidden="true"></span>없음':'<span class="discardStack'+(g.discard.length>1?' deep':'')+'">'+card(top)+'</span>')+'</div>'+g.groups.map((m,i)=>{
      const label=CardTable.seat(m.owner)+' · '+m.cards.slice().sort((a,b)=>CardTable.rank(a)-CardTable.rank(b)).map(short).join(' ');
      const valid=local&&g.phase==='arrange'&&mine.open&&selected.length===1&&Hula.fits(m.cards,selected[0]);
      return valid?btn('attach-'+i,label+'에 붙이기'):'<span class="groupCard">'+label+'</span>';
    }).join('');
    $('myCards').innerHTML=mine.cards.slice().sort((a,b)=>a-b).map((id,i,all)=>'<button class="handBtn" style="--o:'+(i-(all.length-1)/2)+'" data-id="'+id+'" aria-pressed="'+selected.includes(id)+'" '+(local&&g.phase==='arrange'?'':'disabled')+'>'+card(id)+'</button>').join('');
    $('handScore').textContent=Hula.points(mine.cards)+'점 · '+(mine.open?'등록함':'미등록');
    $('controls').innerHTML=!local?(!end&&g.phase==='draw'&&Hula.thanks(g,0).length?btn('thanks','땡큐! 버림패 가져오기',true,true):''):g.phase==='draw'?btn('draw','한 장 받기',true,true)+(Hula.thanks(g).length?btn('thanks','땡큐'):'')+(Hula.canStop(g)?btn('stop','스톱'):''):btn('meld','등록',Hula.meld(selected))+btn('discard','선택한 카드 버리기',selected.length===1,true);
  }
  if(end){
    if(finished()){
      const scores=g.players.map((p,i)=>({i,n:tally(p)})).sort((a,b)=>b.n-a.n);
      $('msg').textContent+=' · 최종 '+scores.map((p,i)=>{
        const rank=scores.findIndex(other=>other.n===p.n)+1;
        const tied=scores[i-1]?.n===p.n||scores[i+1]?.n===p.n;
        return (tied?'공동 ':'')+rank+'위 '+CardTable.seat(p.i)+' '+(poker&&p.n>0?'+':'')+p.n+(poker?'칩':'승');
      }).join(' / ');
    }
    $('controls').innerHTML=(finished()?'':btn('setup','설정'))+btn('next',finished()?'새 테이블':'다음 판',true,true);
    const result=outcomeOf();
    $('msg').textContent={win:'승리',loss:'패배',draw:'무승부'}[result]+' · '+$('msg').textContent;$('msg').dataset.outcome=result;
  }else delete $('msg').dataset.outcome;
  bump([['stack',$('balance')],['pot',$('pot')],...[...document.querySelectorAll('.opponent small')].map((el,i)=>['seat'+i,el])]);
  schedule();
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-id],[data-act]')&&!fresh())return;
  const preset=e.target.closest('[data-preset]');
  if(preset&&game&&game.turn===0&&game.phase==='bet'){setRaise(presetTo(game,preset.dataset.preset));cardAudio.cue('chip',{gain:.6});return;}
  if(e.target.closest('#lastHand')){showLastHand();return;}
  const cardBtn=e.target.closest('[data-id]');
  if(cardBtn){const id=+cardBtn.dataset.id;selected=selected.includes(id)?selected.filter(c=>c!==id):[...selected,id];redrawHandSelection(cardBtn,render);return;}
  const el=e.target.closest('[data-act]');if(!el)return;
  const a=el.dataset.act;
  if(a==='start'){cardAudio.stopVoice();const limit=+$('limit').value;seen=Wallet.chips;if(poker){prefs.noLimit=$('betting').value==='nolimit';prefs.style=$('style').value;store('worldwide-holdem-prefs-v1',prefs);}
    game=poker?Poker.start(+$('count').value,Wallet.chips,limit):Hula.start(+$('count').value);game.limit=limit;
    if(poker){if(prefs.noLimit){game.noLimit=true;game.lastRaise=10;}if(prefs.style!=='basic')game.styles=seatStyles(game.players.length);}$('modal').close();changed(true);return;}
  if(a==='refill'){Wallet.refill(key);cardAudio.cue('chip');setup();return;}
  if(!game)return;
  if(a==='setup'&&game.phase==='result'){setup();return;}
  if(a==='next'&&game.phase==='result'){cardAudio.stopVoice();absorb();if(finished())setup();else{engine.deal(game);changed(true);}return;}
  if(!poker&&game.phase!=='result'){
    // 땡큐 works out of turn too, and a computer seat may call it before my draw.
    if(a==='thanks'){
      const sets=Hula.thanks(game,0);if(!sets.length)return;
      clearTimeout(timer);
      modal('땡큐 · 등록할 조합',sets.map((s,i)=>btn('thank-'+i,s.map(short).join(' '))).join(''));return;
    }
    if(a.startsWith('thank-')){const set=Hula.thanks(game,0)[Number(a.slice(6))];if(set){$('modal').close();commit({kind:'thanks',seat:0,cards:set.filter(id=>id!==game.discard.at(-1))},e);}return;}
    if(a==='draw'&&game.turn===0){const call=Hula.caller(game,botDifficulty.value);if(call){commit(call,e);return;}}
  }
  if(game.turn!==0||game.phase==='result')return;
  if(poker){commit(a==='raise'&&game.noLimit?{act:'raise',to:raiseTo}:a,e);return;}
  if(a.startsWith('attach-'))commit({kind:'attach',group:Number(a.slice(7)),cards:selected},e);
  else commit({kind:a,cards:selected},e);
});
$('guide').onclick=()=>modal(title+' · 테이블 규칙',poker?pokerRules+'<fieldset class="tableOptions"><legend>옵션</legend>'+hintOption()+'</fieldset>':hulaRules);
$('close').onclick=()=>$('modal').close();$('modal').onclose=schedule;$('modal').oncancel=e=>{if(!game)e.preventDefault();};
document.body.className=poker?'poker':'hula';document.title=title+' · 51 Worldwide Games';$('name').textContent=title;
Wallet.onChange(()=>{
  // Only redraw; the table is saved by its own moves, never by a wallet change.
  if(absorb()||cap())render();
  // The blackjack hand that held the refill has ended.
  else if(setupBlocked&&!Wallet.heldBy(key)&&$('modal').open)setup();
  else if(poker)paintPokerBalance();
});
if(game){absorb();cap();render();}else{if(poker)paintPokerBalance();setup();}
