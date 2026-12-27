import * as matchLog from './second-replay.mjs?v=p4e';
import {wallInfluence} from './second-strategy.js?v=ladder-1';
import { secondArt } from './second-component-art.js?v=art-1';
import {dailyGames,localDay,seedFor,dailyRecord} from './second-challenge.js?v=replay-1';
import {groups,multiRule} from './second-catalog.js?v=ladder-1';
import {solved} from './second-solve.js?v=ladder-1';
import {rememberTable,settleTable,tableSound} from './second-feedback.js?v=replay-1';
import {rounds} from './second-cards.js?v=ladder-1';
import {begin,view,scene,moves as pairMoves,play as pairPlay,prompt as pairPrompt,rule as pairRule,seatText} from './second-duo.js?v=ladder-1';
import {decorate} from './second-materials.js?v=p5c';
import {touch,commitBuzz} from './second-touch.js?v=p5b';
import {newGame,legal,move,computer,faces,isCard,cardScene,puzzleHint,instruction,catalog} from './second-engine.js?v=p6';
import {secondTv} from './second-tv.mjs?v=2';
const $=sel=>document.querySelector(sel), id=Number(new URLSearchParams(location.search).get('game')), game=catalog[id-1];
if(!game){location.replace('./#second');}else{
if(id===1 || id===2){
 const compact=matchMedia('(orientation:landscape) and (max-height:580px)');
 const portrait=matchMedia('(orientation:portrait)');
 const fit=()=>$('main').classList.toggle('wall-wide',compact.matches ||
  (portrait.matches && document.documentElement.classList.contains('card-landscape')));
 fit();
 compact.addEventListener('change',fit);
 portrait.addEventListener('change',fit);
 new MutationObserver(fit).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
}
const requestedDay=new URLSearchParams(location.search).get('day');
const day=dailyGames.has(id)&&/^\d{4}-\d{2}-\d{2}$/.test(requestedDay||'')?requestedDay:null;
const solo=id>=33;
// 같은 기기 2인: the open-information games, and the hidden hands behind a curtain (second-duo.js). Each opponent keeps its own saved table.
const duoable=!solo&&!day;let duo=false;
try{duo=duoable&&localStorage.getItem('second-duo-'+id)==='1';}catch{}
// TV mode: the hidden-hand pair table with each player's cards on their own phone (second-tv.mjs).
const tv=duoable&&secondTv.active(id);if(tv)duo=true;
const pair=duo&&isCard(id);
// Wall go (1, 2) also seats 3 or 4: AI rivals, or everyone on the same device. Each count keeps its own save.
let players=2;try{players=id<=2&&!day?Math.min(4,Math.max(2,Number(localStorage.getItem('second-players-'+id))||2)):2;}catch{}
const multi=players>2;
const seats=duo?['1P','2P','3P','4P'].slice(0,players):multi?['나','AI 1','AI 2','AI 3'].slice(0,players):['나','상대'];
const marks=['●','◆','▲','✦'];
const key='second-table-v1-'+id+(day?'-'+day:'')+(tv?'-tv':duo?'-duo':'')+(multi?'-p'+players:'');
const level=tableAI.attach($('#help'),"second-"+id,solo?"퍼즐 난이도":"AI 난이도");
if(duoable){const field=document.createElement('label'),rival=document.createElement('select');rival.id='rival';field.append('상대 ',rival);
 rival.add(new Option('AI','0'));rival.add(new Option('같은 기기 2인','1'));rival.value=duo?'1':'0';
 rival.onchange=()=>{try{localStorage.setItem('second-duo-'+id,rival.value);}catch{}location.reload();};$('#help').querySelector('form').before(field);}
if(id<=2&&!day){const field=document.createElement('label'),count=document.createElement('select');count.id='players';field.append('인원 ',count);
 for(const n of [2,3,4])count.add(new Option(n+'인'+(n>2?' · 돌파':''),String(n)));count.value=String(players);
 count.onchange=()=>{try{localStorage.setItem('second-players-'+id,count.value);}catch{}location.reload();};$('#help').querySelector('form').before(field);}
// Solved tables let me sit second: several of them are won by the seat that replies, so a
// perfect computer could otherwise never be beaten.
const order=document.createElement('select'),seatSecond=solved(id)&&!day&&!duo;
if(seatSecond){const field=document.createElement('label');field.append('내 순서 ',order);order.add(new Option('선공','0'));order.add(new Option('후공 · AI 먼저','1'));
 try{order.value=localStorage.getItem('second-order-'+id)==='1'?'1':'0';}catch{}
 order.onchange=()=>{try{localStorage.setItem('second-order-'+id,order.value);}catch{}restart();};$('#help').append(field);}
const exclusions=new Set();
let marking=false;
const fresh=()=>{const s=newGame(id,day?seedFor(id,day):undefined,level.value,{players});if(seatSecond&&order.value==='1')s.turn=1;return pair?begin(s):s;};
let zoomed=false,best=null;
try{zoomed=(localStorage.getItem('second-zoom-'+id)??'off')==='on';if(day){const record=localStorage.getItem(key+'-best');if(record!==null)best=Number(record);}}catch{}
let animateMove=false,heapChoice=null,quantity=1;
document.body.dataset.genre=groups.indexOf(game.group);
document.body.style.setProperty('--genre-art','url(art/second-table-'+groups.indexOf(game.group)+'.webp)');
document.body.style.setProperty('--game-art','url(art/second/game-'+id+'.webp)');
if(dailyGames.has(id)){
 const a=$('#daily');a.hidden=false;a.textContent=day?'자유 연습':'오늘의 도전';
 a.href='second.html?game='+id+(day?'':'&day='+localDay());
}
$('#zoom').onclick=()=>{zoomed=!zoomed;try{localStorage.setItem('second-zoom-'+id,zoomed?'on':'off');}catch{}paint();};
let replay=null,reviewing=null,log=null;
let state,history=[],prefix=[],timer=null;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.state.id===id&&(saved.state.players||2)===players){legal(saved.state);if(!pair||saved.state.pair){state=saved.state;if(matchLog.supported(id)&&saved.log?.initial?.id===id&&Array.isArray(saved.log.turns))log=saved.log;if(pair&&state.phase==='choose'&&!state.end)state.pair.veil=true;}history=saved.history||[];}}catch{}
state??=fresh();state.level=level.value;
level.addEventListener('change',()=>{state.level=level.value;save();paint()});
if(id===9&&!pair){const redact=t=>t.replace(/상대 (\d+)(?= ·)/g,(_,n)=>'상대 '+(Number(n)%2?'백':'흑'));state.note=redact(state.note);for(const item of state.ledger||[])item.note=redact(item.note);}
if(matchLog.supported(id)){
 log??=matchLog.freshLog(state);
 replay=matchLog.player({
   archiveKey:key+'-replays',getLog:()=>log,getState:()=>state,
   show:s=>{
     reviewing??={state,prefix,heapChoice,quantity};
     state=s;prefix=[];heapChoice=null;quantity=1;animateMove=false;paint()
   },
   restore:()=>{
     if(!reviewing)return;
     ({state,prefix,heapChoice,quantity}=reviewing);reviewing=null;animateMove=false;paint()
   }
 })
}
const save=()=>{
 if(reviewing)return;
 replay?.refresh();
 const payload={state,history:history.slice(-20)};
 try{localStorage.setItem(key,JSON.stringify(log?{...payload,log}:payload))}
 catch{try{localStorage.setItem(key,JSON.stringify(payload))}catch{}}
};
if(pair||state.memory&&state.phase==='memorize')save();
function btn(label,on,cls=''){const el=document.createElement('button');el.type='button';el.textContent=label;el.className=cls;el.onclick=on;return el;}
function block(parent,name,text){const el=document.createElement(name);el.textContent=text;parent.append(el);return el;}
function cue(type){if(typeof cardAudio!=='undefined')cardAudio.cue(type);}
function act(m){if(reviewing)return;const actor=state.turn;if(solo||(!isCard(id)&&(duo||actor===0)))history.push(structuredClone(state));history=history.slice(-20);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const prior=reduced||id<=2?null:rememberTable(),previousPhase=state.phase,previousRound=state.round;
 const sites=Array.from(document.querySelectorAll('#surface .cell'));
 const bounds=i=>sites[i]?.getBoundingClientRect();
 const source=Number(m.key.split('/')[0].slice(1)),from=/^c\d+/.test(m.key)?bounds(source):null;
 const hole=id===35?state.b.indexOf(0):id===37?state.b.indexOf(''):null;
 const oldLights=id===40?state.b.slice():null;
 const cells=m.key.split('/').filter(k=>/^c\d+$/.test(k)).map(k=>Number(k.slice(1)));
 // A two-step turn has no waypoint in the ordinary move key. Reconstruct it
 // before applying the new wall, while the original route is still open.
 let via=cells.length===3?cells[1]:null;
 if(id<=2&&cells.length===2){
   const [a,b]=cells;
   if(Math.abs(a%7-b%7)===1&&Math.abs(Math.floor(a/7)-Math.floor(b/7))===1){
     const clear=(u,v)=>!state.walls.includes(Math.min(u,v)+'-'+Math.max(u,v));
     via=[a-a%7+b%7,b-b%7+a%7].find(i=>
       !state.units.some(group=>group.includes(i))&&clear(a,i)&&clear(i,b));
   }
 }
 heapChoice=null;quantity=1;if(pair)pairPlay(state,m);else move(state,m);
 if(isCard(id)&&state.phase==='reveal'&&!state.end){
 state.ledger??=[];state.ledger.push({round:state.round,note:state.note});
 }
 if(!solo&&!isCard(id)){
 const loc=i=>[19,20,28].includes(id)?(i+1)+'번':String.fromCharCode(65+i%(state.n||7))+(1+Math.floor(i/(state.n||7)));
 const label=cells.length?m.key.split('/').map(k=>/^c\d+$/.test(k)?loc(Number(k.slice(1))):k).join(' → '):m.label;
 state.lastMove={actor,cells,label,...(id<=2&&via!=null?{via}:{})};animateMove=true;
 }
 if(log)matchLog.record(log,m,state);
 if(day&&state.end){best=dailyRecord(state,best);if(best!==null)try{localStorage.setItem(key+'-best',String(best));}catch{}}
 prefix=[];save();if(state.end&&typeof cardAudio!=='undefined')cardAudio.result(duo&&state.end!=='무승부'||['성공','승리'].includes(state.end)?'win':state.end==='무승부'?'draw':'loss');else{if(!isCard(id)||previousRound===state.round)cue(tableSound(state,m.key,previousPhase));commitBuzz(duo?0:actor);}paint();
 if(isCard(id)&&previousRound!==state.round)openingDeal();
 // Wall Go already animates the moving stone. Do not bounce the cell or its walls too.
 if(prior&&id>2)settleTable(state,prior);
 if(!reduced&&solo){
 const parts=m.key.split('/'),target=[34,36].includes(id)?Number(parts[1]?.slice(1)):id===33?source:hole;
 const targetCell=target==null?null:document.querySelectorAll('#surface .cell')[target];
 const moving=targetCell?.querySelector('.sculpt,.ring')||targetCell;
 if(moving&&from&&id!==33){
 const to=targetCell.getBoundingClientRect(),dx=from.x-to.x,dy=from.y-to.y;
 const rotated=document.documentElement.classList.contains('card-landscape')&&matchMedia('(orientation: portrait)').matches;
 moving.animate([{transform:'translate('+(rotated?dy:dx)+'px,'+(rotated?-dx:dy)+'px)'},{transform:'translate(0,0)'}],{duration:240,easing:'ease-out',composite:'add'});
 }
 if(oldLights)document.querySelectorAll('#surface .cell').forEach((cell,i)=>{if(oldLights[i]!==state.b[i])cell.animate([{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:270});});
 }
}
function paint(){
 clearTimeout(timer);if(tv){secondTv.open(state);const names=secondTv.seats();seats[0]=names[0];seats[1]=names[1];}
 // The TV shows what both players know: no seat's hand, face choice or formula in progress.
 const s=tv&&pair?{...view({...state,turn:0}),faceChoice:null}:pair?view(state):state,veil=pair&&!s.end&&state.pair.veil,prompt=depth=>pair&&pairPrompt(state)?pairPrompt(state):duo&&s.turn&&id===21?(depth?'도미노의 끝 칸을 고르세요':'가로 도미노를 놓으세요'):duo&&s.turn&&id===26?(depth?'놓을 돌 모양을 고르세요':'다섯 돌의 줄을 막으세요'):instruction(s,depth,prefix),cpu=!solo&&!isCard(id)&&!duo&&s.turn!==0&&!s.end;
 document.body.dataset.seat=duo&&!s.end?String(s.turn):'';
 const verdict=multi&&s.end?(duo?(s.winner>=0?seats[s.winner]+' 승리':'공동 1위 '+s.winners.map(q=>seats[q]).join('·')):s.end==='패배'?'패배 · '+(s.ranking.indexOf(0)+1)+'위':s.end==='승리'?'승리 · 1위':'공동 1위'):duo&&s.end&&s.end!=='무승부'?seats[s.end==='승리'?0:1]+' 승리':s.end;
 const all=tv?[]:pair?(s.end?[]:pairMoves(state)):legal(s),matches=all.filter(a=>prefix.every((p,i)=>a.key.split('/')[i]===p));
 const choices=new Map();for(const a of matches){const token=a.key.split('/')[prefix.length];if(!choices.has(token))choices.set(token,a);}
 const area=$('#surface'),controls=$('#moves');area.replaceChildren();controls.replaceChildren();
 $('#stage').textContent=s.end?'대국 결과':cpu?(multi?seats[s.turn]+' '+marks[s.turn]+' 생각 중':'상대가 생각 중'):(pair&&s.phase!=='choose'?'':duo?seats[s.turn]+' '+marks[s.turn]+' · ':multi?'내 차례 ● · ':'')+prompt(prefix.length);
 if(tv){$('#stage').textContent=secondTv.stage(state);}
 if(id===25&&!s.end)$('#stage').textContent+=' · 세 개를 이으면 패배';
 if(id===16&&!s.end&&s.heaps.reduce((a,b)=>a+b,0)===1)$('#stage').textContent='마지막 한 알 · 가져가면 패배';
 $('#count').textContent=isCard(id)?'라운드 '+s.round+' / '+rounds(id):solo?s.steps+'수':multi?'':seats[0]+' ●　'+seats[1]+' ◆';
 $('#notice').textContent=multi?(s.end?s.ranking.map((q,r)=>(r+1)+'위 '+seats[q]+' '+s.score[q]+'칸'+(s.score.filter(v=>v===s.score[q]).length>1?'(최대 '+s.largest[q]+')':'')).join(' · '):''):pair?seatText(s.note):duo?(s.note||'').replace('상대가',seats[s.end==='승리'?1:0]+'가'):s.note||'';$('#score').textContent=isCard(id)||id<=2||id===29?seats[0]+' '+s.score[0]+'　·　'+seats[1]+' '+s.score[1]:'';
 if(id>=5&&id<=8){
   const bank=$('#score');bank.replaceChildren();
   s.score.slice(0,2).forEach((score,i)=>{
     if(i)bank.append(' · ');
     const pile=block(bank,'span',seats[i]+' '+score);
     pile.className='bank-pile bank-'+i;
     pile.style.setProperty('--layers',Math.max(0,Math.min(4,Math.floor(score/3)))+'px');
     if(score<=0)pile.classList.add('empty');
   });
 }
 if(multi)scoreChips(s);
 const ledger=$('#ledger');ledger.hidden=!s.ledger?.length;
 if(!ledger.hidden){const list=ledger.querySelector('ol');list.replaceChildren();for(const item of s.ledger.slice().reverse())block(list,'li',item.round+'회　'+item.note);}
 const trace=s.lastMove;
 $('#last').textContent=trace?seats[trace.actor]+'의 마지막 수　'+trace.label:'';
 $('#best').textContent=day?day+' 도전'+(best!==null?' · 최고 '+best+(id===42||isCard(id)?'점':'수'):''):'';
 const hint=solo?puzzleHint(s):'';if(solo&&level.value==='Easy'&&all.length&&!s.end)$('#notice').textContent='선택 예시 · '+all.slice().sort((a,b)=>b.rank-a.rank)[0].label;$('#hint').textContent=[46,48].includes(id)?'':hint;
 function choose(token){if(cpu||s.end)return;const a=choices.get(token);if(!a)return;prefix.push(token);if(prefix.length===a.key.split('/').length)act(a);else{cue(isCard(id)?'slide':'tick');paint();}}
 if(veil){area.className='cards curtain';block(area,'b',seats[s.turn]);block(area,'p',seats[1-s.turn]+'은(는) 잠시 화면에서 눈을 떼 주세요');}
 else if(isCard(id)){area.className='cards'+(s.memory?' memory-table':s.equation?' equation-table':'')+(s.phase==='reveal'?' revealed':'');for(const [i,c] of (tv?secondTv.scene(state):pair?scene(state):cardScene(s)).entries()){
 const chooseFace=id===4&&s.faceRules&&s.faceChoice==null&&i<2&&!s.end&&s.phase==='choose';
 const selectable=c.key&&choices.has(c.key);
 const tile=selectable?btn('',()=>choose(c.key)):chooseFace?btn('',()=>choose(String(i))):document.createElement('div');
 if(!pair&&id===6&&selectable&&s.equation)tile.addEventListener('table-preview',({detail})=>{
  const faces=cardScene(s);
  detail.message=[...s.equation.tokens.map(t=>faces[Number(t)]?.value??t),c.value].join(' ');
  detail.marks=[tile];
 });
 if(chooseFace)tile.setAttribute('aria-label',c.name+'에 베팅');
 tile.className='playing'+(selectable?' legal':'')+(c.red?' red-suit':'')+(c.value==='?'?' back':'');block(tile,'small',c.name);block(tile,'strong',c.value);
  if(id===5||id===6) {
   secondArt(tile,'shared/card-'+(c.value==='?'?'back':'frame')+'-9slice','--component-frame','component-frame');
   if(c.value!=='?') {
    const suits=['♣','♦','♥','♠'], symbol=c.value.at(-1), suitIndex=suits.indexOf(symbol);
    if(id===5&&suitIndex>=0){
     const rank=tile.querySelector('strong');rank.textContent=c.value.slice(0,-1);
     const pip=block(rank,'i',symbol);pip.className='suit-pip';
     tile.setAttribute('aria-label',c.name+' '+c.value);
     secondArt(pip,'g5/suit-'+['club','diamond','heart','spade'][suitIndex]);
    }
    if(id===6){
     const metal=({흑:'black',동:'bronze',은:'silver',금:'gold'})[c.name.at(-1)];
     if(metal){tile.dataset.metal=metal;secondArt(tile,'g6/metal-'+metal);}
    }
   }
  }
 if(id===14&&i===0&&Number(c.value)<0){tile.classList.add('loss-prize');tile.querySelector('small').textContent='▼ 손실 입찰'}
 const num=Number(c.value);if(num>=1&&num<=10&&id<=8&&!s.equation){
 const pips=block(tile,'span','');pips.className='pips';pips.setAttribute('aria-hidden','true');
 for(let i=0;i<num;i++)block(pips,'i','');
 }
 if(id===4&&s.faceRules&&s.faceChoice!=null&&i<2&&(s.faceChoice===i||s.faceChoice===2)){
 const chip=block(tile,'i','');chip.className='wager-chip';chip.setAttribute('aria-label','베팅한 면');
 }
 if(!i&&id===12&&s.carry){
   const stock=block(tile,'span',(s.carry>0?'+':'')+s.carry);
   stock.className='reserve-pack';
   stock.setAttribute('aria-label','이월 '+s.carry+'점');
 }
 area.append(tile);}
 if(id===8&&s.phase==='choose'){
   const deck=block($('#stage'),'span','덱');
   deck.className='reserve-pack swap-stock';
   deck.setAttribute('role','img');deck.setAttribute('aria-label','교체용 더미 · A와 B 중 한 장을 눌러 교체');
 }
 }
 else if(s.heaps){
  area.className='heaps heap-picker';
  const selectHeap=(i)=>{heapChoice=i;quantity=1;cue('bead');paint();};
  const pile=(i,label,count)=>{
   const el=btn('',()=>selectHeap(i),'heap-choice');el.disabled=tv||cpu||!!s.end||!count;
   el.setAttribute('aria-pressed',String(heapChoice===i));el.classList.toggle('legal',!el.disabled);
   block(el,'small',label);if(i<s.heaps.length)block(el,'strong','');area.append(el);
  };
  s.heaps.forEach((h,i)=>pile(i,(i+1)+'더미 · '+h,h));
  if(id===17)pile(2,'양쪽 더미',Math.min(...s.heaps));
  // TV mode: the heaps are picked on the phones; the TV keeps its own line (second-tv.mjs stage).
  if(!s.end&&!cpu&&!tv){
   $('#stage').textContent=(duo?seats[s.turn]+' · ':'')+(heapChoice===null?'가져갈 첫 돌을 누르세요':'한 번 더 누르면 가져갑니다');
   if(heapChoice!==null){
    const options=all.filter(m=>m.key.startsWith(heapChoice+','));
    const adjust=(label,step)=>{const b=btn(label,()=>{quantity+=step;paint();});b.disabled=quantity+step<1||quantity+step>options.length;return b;};
    controls.append(adjust('−',-1),btn(quantity+'개 가져가기',()=>act(options[quantity-1])),adjust('+',1));
   }
  }
 }
 else{const pieces=faces(s);area.className=pieces.length?'board g'+id+(id<=2&&prefix[1]==='돌파'?' breaking':''):'instrument';area.style.setProperty('--n',s.n||3);area.style.setProperty('--rows',Math.ceil(pieces.length/(s.n||3))||1);
 pieces.forEach((v,i)=>{const token='c'+i, active=!cpu&&!s.end&&choices.has(token), selected=prefix.includes(token);
 const tile=btn(v.text,()=>choose(token),'cell '+v.cls+(selected?' picked':'')+(active?' legal':''));
 if(id===41)tile.dataset.hue=s.b[i];
 if(id===37&&!s.b[i])tile.classList.add('frog-well');
 if(id===31&&(!Math.floor(i/s.n)||Math.floor(i/s.n)===s.n-1))tile.classList.add(i<s.n?'goal-top':'goal-bottom');
 if(id===50&&s.cage){
  const group=s.cage[i];
  tile.dataset.cage=String(group);
  for(const [edge,j] of [['left',i%s.n?i-1:-1],['right',i%s.n===s.n-1?-1:i+1],['top',i-s.n],['bottom',i+s.n]]){
    if(s.cage[j]!==group)tile.style.setProperty('--cage-'+edge,'3px')
  }
  if(i%s.n===0||s.cage[i-1]!==group)tile.style.borderLeft='2px solid #ffd373';
  if(i<s.n||s.cage[i-s.n]!==group)tile.style.borderTop='2px solid #ffd373';
 }
 if((id===23||id===24)&&!s.b[i]&&!active&&!cpu&&!s.end){
   tile.dataset.locked=id===23?'상대 돌과 인접':'같은 색과 인접';
   tile.title=tile.dataset.locked;
 }
 if(id===46){
   const runs=values=>values.join('').split(/0+/).map(v=>v.length).filter(Boolean).join(',');
   const row=i-i%s.n,project=b=>[b.slice(row,row+s.n),b.filter((_,j)=>i%s.n===j%s.n)].map(runs);
   const now=project(s.b),goal=project(s.answer);
   if(s.b[i]&&now.some((v,k)=>v===goal[k]))tile.dataset.resolved='';
 }
 if(id===45&&!s.fixed.includes(i))tile.addEventListener('contextmenu',e=>{
   e.preventDefault();
   if(!s.b[i]){
     const candidates=Array.from({length:s.n},(_,j)=>j+1).filter(v=>!s.b.some((n,k)=>v===n&&(Math.floor(k/s.n)===Math.floor(i/s.n)||i%s.n===k%s.n)));
     tile.dataset.pencil=tile.dataset.pencil?'':candidates.join(' ');
   }
 });
 if(id===27){
   const offset=i-i%9;
   if(!all.some(m=>{const k=Number(m.key.split('/')[0].slice(1));return k>=offset&&k<offset+9}))tile.dataset.retired='';
 }
 if(active&&!pair&&!isCard(id))tile.addEventListener('table-preview',({detail})=>{
   const at=prefix.length;
   const options=matches.filter(a=>a.key.split('/')[at]===token);
   const next=[...new Set(options.map(a=>a.key.split('/')[at+1]).filter(k=>/^c\d+$/.test(k)))];
   if(id===26){
     detail.message=(s.turn?'카오스 · 다섯 돌을 막기':'오더 · 다섯 돌 잇기');
     const winning=options.filter(m=>{const trial=structuredClone(s);move(trial,structuredClone(m));return trial.end==='승리'});
     if(winning.length)detail.message+=' · 완성 '+winning.map(m=>m.key.split('/')[1]).join(' ');
   }else if(id===30){
     const [u,v]=s.b[i].split('—');
     const edges='ABCDEF'.split('').filter(k=>k!==u&&k!==v).map(k=>[u,v].map(a=>s.b.indexOf([a,k].sort().join('—')))).filter(pair=>pair.every(j=>s.owners[j]===s.turn));
     detail.marks=edges.flat().map(j=>area.children[j]);
     detail.message=u+' ↔ '+v+(edges.length?' · 삼각형 완성으로 패배':' · 내 삼각형 없음');
   }else if([45,48,49].includes(id)){
     const n=s.n,row=i-i%n,col=i%n;
     const horizontal=s.b.slice(row,row+n),vertical=s.b.filter((_,j)=>j%n===col);
     const sum=a=>a.reduce((x,y)=>x+y,0);
     const visible=a=>a.filter((v,j)=>v>Math.max(0,...a.slice(0,j))).length;
     detail.message=id===49?'목표 15 · 가로 '+sum(horizontal)+' · 세로 '+sum(vertical):
       id===48?'현재 보이는 건물 · 왼쪽 '+visible(horizontal)+' · 위 '+visible(vertical):
       '행 '+horizontal.filter(Boolean).join('·')+' / 열 '+vertical.filter(Boolean).join('·');
     detail.marks=Array.from(area.children).filter((_,j)=>Math.floor(j/n)===Math.floor(i/n)||j%n===col);
   }else if(next.length){
     detail.marks=next.map(k=>area.children[Number(k.slice(1))]);
     detail.message=(id===36? '옮길 기둥 ':id===33?'다음 출구 ':'다음 선택 ')+next.length+'곳';
     if(id===2&&s.breaks)detail.message+=' · 돌파 '+(s.breaks[s.turn]?0:1)+'회';
     if(id===22) detail.message=next.map(k=>Number(k.slice(1))-i===1?'오른쪽':'아래').join(' · ');
   }else if(options.length===1&&options[0].key.split('/').length===at+1){
     const draft=structuredClone(s);
     move(draft,structuredClone(options[0]));
     const out=faces(draft);
     detail.marks=out.flatMap((p,j)=>pieces[j]&&(p.text!==pieces[j].text||p.cls!==pieces[j].cls)?[area.children[j]]:[]);
     detail.message=id===36?'놓은 뒤 '+draft.rods[i].length+'단':
       id===38?out.map(p=>p.text).join(' · '):
       draft.end?'이 수로 종료':detail.marks.length?'변화 '+detail.marks.length+'칸'+(s.turn===draft.turn&&id<33?' · 한 번 더':''):options[0].label;
     if(id<=2)detail.message='도달 우위 '+wallInfluence(s,s.turn)+' → '+wallInfluence(draft,s.turn)+'칸';
     if(id===51&&prefix.length===2){
       const from=Number(prefix[0].slice(1));
       detail.message=s.b[from]+' '+prefix[1]+' '+s.b[i]+' = '+draft.b.at(-1)+' · 남은 수 '+(draft.b.slice(0,-1).join(', ')||'없음');
       detail.marks=[area.children[from],tile];
     }
     if(id===33)detail.message='방문 '+draft.b.filter(Boolean).length+' · 다음 출구 '+legal(draft).length+'개';
     if(id===34&&prefix.length)detail.marks.push(area.children[(Number(prefix[0].slice(1))+i)/2]);
     if(id===37)detail.message='이동 거리 '+Math.abs(s.b.indexOf('')-i)+'칸';
     if(id===31&&prefix.length)detail.message=Number(prefix[0].slice(1))%s.n===i%s.n?'직진':'대각선으로 잡기';
     if(id===25)detail.message=draft.end?'세 개를 이으면 패배합니다':'세 개를 잇지 않도록 하세요';
     if(id===28)detail.marks=[i-1,i,i+1].map(j=>area.children[j]).filter(Boolean);
     if(id===29&&s.turn===draft.turn)detail.message='SOS 완성 · 한 번 더';
     if(id===40)detail.message='켜진 불 '+s.b.filter(Boolean).length+' → '+draft.b.filter(Boolean).length;
     if(id===42)detail.message='제거 '+(s.b.filter(v=>v>=0).length-draft.b.filter(v=>v>=0).length)+'개 · +'+(draft.score[0]-s.score[0])+'점';
   }
 });
 if(s.lastMove?.cells.includes(i)){tile.classList.add('last-cell');if(s.lastMove.cells.at(-1)===i)tile.classList.add('landed');}
 if(id<=2&&s.finalOwnership?.[i]>=0)tile.classList.add('territory-'+s.finalOwnership[i]);
 if(id<=2&&s.lastBreak?.includes(i)){const [x,y]=s.lastBreak,step=(i===x?y:x)-i;tile.classList.add('recent-break',step===1?'east':step===-1?'west':step>0?'south':'north');}
 if(id<=2&&s.lastWall?.[0]===i){const step=s.lastWall[1]-i;tile.classList.add('recent-wall',step===1?'east':step===-1?'west':step>0?'south':'north');}
 tile.disabled=!active;tile.setAttribute('aria-label',(Math.floor(i/(s.n||3))+1)+'행 '+(i%(s.n||3)+1)+'열 '+(v.text||'빈칸'));if([19,20,28].includes(id))tile.setAttribute('aria-label',(i+1)+'번 칸 '+(v.text||'빈칸'));if(id===27){tile.style.gridColumn=String((i/9|0)*3+i%3+1);tile.style.gridRow=String((i%9/3|0)+1);}if([23,24].includes(id)&&!active&&!cpu&&!s.end){
  tile.disabled=false;tile.setAttribute('aria-disabled','true');
  tile.onclick=()=>{if(s.b[i]){$('#hint').textContent='이미 돌이 있는 칸입니다';return;}
   const owner=(id===23?1-s.turn:s.turn)?'◆':'●';
   area.querySelectorAll('.blocks-move').forEach(el=>el.classList.remove('blocks-move'));
   for(const j of [i-s.n,i+s.n,i%s.n?i-1:-1,i%s.n<s.n-1?i+1:-1])if(s.b[j]===owner)area.children[j].classList.add('blocks-move');
   $('#hint').textContent=(id===23?'상대':'내')+' 돌과 맞닿은 칸에는 놓을 수 없습니다';
  };
 }
 area.append(tile);});
 if(!pieces.length&&hint){block(area,'strong',hint);$('#hint').textContent='';}}
 if(id===46&&!s.end&&!reviewing){
   const key=document.createElement('button');
   key.type='button';key.className='mark-mode';
   const label=()=>{key.textContent=marking?'× 표시 중 · 칠하기로 전환':'× 빈칸 표시';key.setAttribute('aria-pressed',String(marking))};
   key.onclick=()=>{marking=!marking;label()};label();controls.append(key);
   [...area.querySelectorAll('.cell')].forEach((el,i)=>{
     const name=el.getAttribute('aria-label')||'';
     const sync=()=>{
       el.toggleAttribute('data-excluded',exclusions.has(i));
       el.setAttribute('aria-label',name+(exclusions.has(i)?' · 빈칸 표시':''))
     };
     if(s.b[i])exclusions.delete(i);
     sync();
     el.addEventListener('click',e=>{
       if(!marking)return;
       e.stopImmediatePropagation();e.preventDefault();
       if(s.b[i])return;
       if(exclusions.has(i))exclusions.delete(i);else exclusions.add(i);
       sync()
     },true);
   })
 }
 if(id===30&&!s.end&&!cpu)$('#stage').textContent=(duo?seats[s.turn]+' · ':'')+'선 또는 양 끝 꼭짓점을 누르세요';
 const hasGrid=id!==30&&area.classList.contains('board');$('#zoom').hidden=!hasGrid;
 $('#zoom').textContent=zoomed?'판 맞춤':'판 확대';$('#zoom').setAttribute('aria-pressed',String(zoomed));
 area.parentElement.classList.toggle('enlarged',hasGrid&&zoomed);
 document.querySelector('.balance-model')?.remove();document.querySelector('.sim-diagram')?.remove();if(!veil)decorate(s,area);
 if(id===29&&s.scoringLines?.length){$('#last').textContent+=(' · SOS '+s.scoringLines.length+'줄 · +'+s.scoringLines.length+'점');}
 if(animateMove){
 animateMove=false;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&s.lastMove?.cells.length){
 const from=s.lastMove.cells[0],to=s.lastMove.cells.at(-1),source=area.children[from],target=area.children[to],stone=target?.querySelector('.stone');
 if(stone&&from!==to){
   const path=[source];
   if(s.lastMove.via!=null)path.push(area.children[s.lastMove.via]);
   path.push(target);
   stone.animate(path.map(cell=>({
     transform:'translate('+(cell.offsetLeft-target.offsetLeft)+'px,'+(cell.offsetTop-target.offsetTop)+'px)'
   })),{duration:path.length===3?360:280,easing:'ease-in-out'});
 }
 else (stone||area.querySelector('.landed'))?.animate([{filter:'brightness(1.45)'},{filter:'brightness(1)'}],{duration:380});
 }
 }
 if(!s.heaps&&!cpu&&!s.end)for(const [token,m] of choices){if(/^c\d+$/.test(token))continue;const key=btn(id===41?m.label+' '+['●','▲','◆','✦'][Number(token)]:m.key.includes('/')?token:m.label,()=>choose(token));key.dataset.token=token;
 if((id===51||id===6)&&['+','−','×','÷'].includes(token))key.classList.add('math-key');
 if(!pair&&isCard(id)&&s.phase==='choose')key.addEventListener('table-preview',({detail})=>{
    const pick=Number(token),cards=[...area.children];
    if(id===3)detail.message=pick?'승패 ±'+(pick+1+Number(!!s.cpuBet))+'칩'+(pick===2?' · 상대 포기 시 +'+(1+Number(!!s.cpuBet)):''):'포기 −1칩';
    if(id===4&&s.faceRules&&s.faceChoice==null){
      detail.marks=pick===2?cards.slice(0,2):[cards[pick]];
      detail.message=pick===2?'두 면 중 낮은 값으로 승부 · 동점도 패배':'선택한 면의 숫자로 승부';
    }
    if(id===6&&s.equation)detail.message=(s.equation.tokens.map(t=>cardScene(s)[Number(t)]?.value??t).join(' ')+' '+m.label).trim();
    if(id===7)detail.message='내 합 '+(s.cards[0]+s.common)+' · 같은 합은 무승부';
    if(id===8){detail.marks=cards.slice(0,2).filter((_,i)=>i+1!==pick);detail.message='유지 '+detail.marks.map(el=>el.querySelector('strong').textContent).join(' · ')}
    if(id===11){
      const rows=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const paths=rows.filter(row=>row.includes(s.prize-1)&&row.every(j=>s.fields[j]!==1));
      detail.message=s.prize+'번 낙찰 시 완성 '+paths.filter(row=>row.every(j=>j===s.prize-1||s.fields[j]===0)).length+'줄 · 가능한 줄 '+paths.length;
    }
    if(id===12){detail.marks=[cards[0],cards[2]];detail.message=s.prize+' + 이월 '+s.carry+' = '+(s.prize+s.carry)+'점 · 동률이면 이월'}
    if(id===13&&prefix.length){const i=[...controls.children].indexOf(key);if(s.stacks[i]){detail.marks=[cards[i]];detail.message='내 카드 추가 시 '+(s.stacks[i].reduce((a,b)=>a+b,0)+Number(prefix[0]))}}
    if(id===14){detail.marks=[cards[0]];detail.message=s.prize<0?'▼ 낮은 입찰이 '+s.prize+'점 손실':s.prize===0?'점수 변화 없음':'▲ 높은 입찰이 +'+s.prize+'점'}
 });
 if([38,39,41].includes(id))key.addEventListener('table-preview',({detail})=>{
  const next=structuredClone(s);move(next,structuredClone(m));
  if(id===38)detail.message=s.water.join(' / ')+' → '+next.water.join(' / ')+' L · 목표 '+s.goal+' L';
  if(id===39)detail.message=next.end==='종료'?'위험 · 염소가 늑대 또는 양배추와 남아요':'건넌 뒤 양쪽 모두 안전';
  if(id===41){
    const seen=new Set([0]);for(const a of seen)for(const b of [a-1,a+1,a-6,a+6])if(next.b[b]===next.b[0]&&Math.abs(a%6-b%6)<=1)seen.add(b);
    detail.marks=[...seen].map(j=>area.children[j]);detail.message='연결 영역 '+seen.size+'칸';
  }
 });
 controls.append(key);}
 if(id===9&&s.phase==='choose'&&!veil)Array.from(controls.children).forEach(el=>{const n=Number(el.textContent);el.classList.add(n%2?'white-bid':'black-bid');el.setAttribute('aria-label',n+' · '+(n%2?'백':'흑'));});
 if(prefix.length)controls.append(btn('선택 취소',()=>{prefix=[];paint();},'quiet'));
 if(s.end){block(controls,'strong',verdict);controls.append(btn('다시 플레이',restart));}
 if(tv){$('#notice').textContent=secondTv.note(state);$('#last').textContent='';secondTv.changed();}
 $('#undo').hidden=isCard(id)||!history.length||!duo&&(level.value==='Hell'||(level.value==='Hard'&&s.usedUndo));$('#surface').setAttribute('aria-label',game.name+' 게임판');
 if(s.memory&&s.phase==='memorize'){
  function countdown(){
   const seconds=Math.ceil((s.memory.deadline-Date.now())/1000);
   if(seconds<=0){act((tv?pairMoves(state):all).find(m=>m.key==='hide'));return;}
   $('#hint').textContent=seconds+'초 뒤 카드가 뒤집힙니다';
   timer=setTimeout(countdown,Math.min(1000,s.memory.deadline-Date.now()));
  }
  countdown();
 }
 const fresh=token=>{const a=all.find(m=>m.key.split('/')[0]===token);if(!a)return false;if(a.key.split('/').length===1){prefix=[];act(a);}else{prefix=[token];cue('tick');paint();}return true;};
 const heap={choice:heapChoice,quantity,pick(i,n,quiet){const most=all.filter(m=>m.key.startsWith(i+',')).length;heapChoice=i;quantity=Math.max(1,Math.min(most,n));if(!quiet)cue('tick');else cue('bead');paint();},take(){const o=all.filter(m=>m.key.startsWith(heapChoice+','));if(o[quantity-1])act(o[quantity-1]);}};
 if(veil)controls.className='';
 touch({id:veil?0:id,s,area,controls,prefix,choices,cpu,isCard:!veil&&isCard(id),choose,cancel:()=>{prefix=[];paint();},fresh,heap});
 if(cpu&&!reviewing){timer=setTimeout(()=>{if(!document.hidden){const m=computer(state,all,state.level);if(m)act(m);}},GameSpeed.ms(id===29&&s.scoringLines?.length?1550:480));}
}
// 3-4 player wall go: one chip per seat with its colour, area, 돌파 left and whose turn it is.
function scoreChips(s){
 const box=$('#score');box.replaceChildren();box.classList.add('seat-chips');
 seats.forEach((name,q)=>{const chip=block(box,'span','');chip.className='seat-chip seat-'+q+(!s.end&&s.turn===q?' turn':'')+(s.end&&s.winners?.includes(q)?' first':'');
  block(chip,'i',marks[q]).setAttribute('aria-hidden','true');block(chip,'b',name+' '+s.score[q]);
  block(chip,'small',s.setup<s.units.length*2?'배치 '+s.units[q].length+'/2':s.breaks[q]?'돌파 사용':'돌파 1회 남음');
  chip.setAttribute('aria-label',name+' '+s.score[q]+'칸 · '+(s.breaks[q]?'돌파 사용':'돌파 1회 남음')+(!s.end&&s.turn===q?' · 차례':''));});
}
function openingDeal(){
 const cards=document.querySelectorAll('#surface .playing');
 const delay=cardMotion.shuffle();
 cardMotion.deal(cards,{delay});
}
function restart(){if(reviewing)return;heapChoice=null;quantity=1;marking=false;exclusions.clear();state=fresh();if(log)log=matchLog.freshLog(state);history=[];prefix=[];save();paint();if(isCard(id))openingDeal();}
$('#undo').onclick=()=>{if(reviewing)return;const limited=level.value==='Hard';if(history.length){state=history.pop();log=matchLog.rewind(log,state);state.level=level.value;if(limited)state.usedUndo=true;prefix=[];heapChoice=null;quantity=1;animateMove=false;save();paint();}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint();else clearTimeout(timer);});
document.title=game.name+' · Second 51 Worldwide Games';$('#name').textContent=String(id).padStart(2,'0')+' · '+game.name;
$('#type').textContent=game.group+([1,2,29].includes(id)?' · ':'　/　')+(solo?'솔로':tv?'TV 모드 2인':duo?'같은 기기 '+players+'인':multi?'AI '+(players-1)+'명과 '+players+'인전':'AI 대전');$('#helpTitle').textContent=game.name;$('#ruleText').textContent=game.rule+(pair?pairRule(id):'')+(id<=2?' '+multiRule(id):'');
$('#origin').textContent=id<=2?'데블스 플랜 시즌 '+(id+1)+' · 1대1 결승 규칙'+(multi?' · 3인전 돌파는 시즌 3 벽바둑Ⅱ 3인 라운드':''):id<=9||id===11||id===13||id===43?'심리·추리 서바이벌에서 착안한 모바일 변형':'모바일 테이블 규칙';
const source=id<=2?(id===1?'https://www.puzzlthink.com/ko/survival-games/devils-plan-2/wallgo':'https://www.puzzlthink.com/ko/survival-games/devils-plan-3/wallgo-2'):id===4||id===9||id===43?'https://www.youtube.com/watch?v=uU-m1XivK44':id===5?'https://www.netflix.com/title/81653386':null;
const reference=({4:'https://www.youtube.com/watch?v=uU-m1XivK44&t=8744s',9:'https://www.youtube.com/watch?v=uU-m1XivK44&t=3784s',5:'https://www.puzzlthink.com/ko/survival-games/devils-plan-3/either-or',6:'https://www.puzzlthink.com/ko/survival-games/devils-plan-1/equation-high-low',11:'https://www.puzzlthink.com/ko/survival-games/devils-plan-3/auction-bingo',13:'https://www.puzzlthink.com/ko/survival-games/devils-plan-3/heavy-13'})[id]||source;
if(reference){const a=document.createElement('a');a.href=reference;a.target='_blank';a.rel='noopener';a.textContent=id<=2?'대조한 방송 규칙':'참고한 방송';$('#origin').append(' · ',a);}
$('#rules').onclick=()=>$('#help').showModal();$('#reset').onclick=()=>$('#confirm').showModal();$('#yes').onclick=()=>{$('#confirm').close();restart();};
if(tv)secondTv.install({id,name:game.name,get s(){return state;},set s(v){state=v;history=[];prefix=[];save();},newState:()=>{const s=fresh();if(log)log=matchLog.freshLog(s);return s;},play:act,render:paint});
else if(duoable)secondTv.offer(id,$('#rules'));
paint();
}
