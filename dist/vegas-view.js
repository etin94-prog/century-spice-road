'use strict';
const $=id=>document.getElementById(id), glyph=['⚀','⚁','⚂','⚃','⚄','⚅'];
const colors=['#ef8d78','#70c2ed','#eabc54','#aa9beb','#c3c8d6'],levels=['Easy','Medium','Hard','Hell'];
// In a frame of the TV mode this page is the shared screen (?tv) or one player's phone (?pad): vegas-tv.js.
const MODE=parent===window?'':(q=>q.has('tv')?'tv':q.has('pad')?'pad':'')(new URLSearchParams(location.search));
let tableNames=null;
const key='vegas-solo-v1',name=i=>tableNames?tableNames[i]:i===(online?.seat??0)?'나':online&&i<online.config?.humans?'친구 '+(i+1):'AI '+(i+1),money=n=>'$'+(n*10000).toLocaleString('en-US');
let game,timer,storageError=false;
try{const saved=!MODE&&!roomIdFromUrl()&&JSON.parse(localStorage.getItem(key));if(saved?.players?.length>=2&&saved.players.length<=5&&saved.casinos?.length===6)game=saved;}catch{}
function save(){if(MODE)return;try{localStorage.setItem(key,JSON.stringify(game));storageError=false;}catch{storageError=true;}}
function modal(title,body){clearTimeout(timer);$('title').textContent=title;$('body').innerHTML=body;if(!$('modal').open)$('modal').showModal();$('close').hidden=!game;}
function setup(){
  if(online){roomMenu();return;}
  const roles=game?game.players.slice(1).map(p=>p.level):['Medium'];let n=roles.length+1;
  function draw(){
    modal('라스베가스 · 대국 설정','<label>참가 인원<select id="count">'+[2,3,4,5].map(k=>'<option '+(k===n?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+Array.from({length:n-1},(_,j)=>'<label>'+name(j+1)+' 난이도<select data-level="'+j+'">'+levels.map(l=>'<option '+(l===(roles[j]||'Medium')?'selected':'')+'>'+l+'</option>').join('')+'</select></label>').join('')+'<button id="start">AI 대국 시작</button><button id="friend">친구 초대 대전</button><a class="setupBack" id="tvEntry" href="board-tv.html?game=vegas">TV 모드 · 폰으로 함께</a><a class="setupBack" href="./#salon">게임 선택으로</a>');
    $('friend').onclick=()=>createOnline();
    $('count').onchange=e=>{n=Number(e.target.value);draw();};
    document.querySelectorAll('[data-level]').forEach(el=>el.onchange=()=>roles[Number(el.dataset.level)]=el.value);
    $('start').onclick=()=>{if(game&&game.phase!=='over'&&!confirm('진행 중인 대국을 새 대국으로 교체할까요?'))return;
      game=Vegas.start(Array.from({length:n-1},(_,j)=>roles[j]||'Medium'));$('modal').close();changed();};
  }draw();
}
function changed(){save();render();}
function schedule(){
  clearTimeout(timer);
  if(rolling||choosing)return; // the dice still turn: render() comes back here when they lie
  if(MODE){VegasTable.schedule();return;}
  if(online){scheduleVegasRoom();return;}
  if(!game||$('modal').open||!game.turn||!['roll','place'].includes(game.phase))return;
  timer=setTimeout(()=>{if(game.phase==='roll')Vegas.roll(game);else{const face=Vegas.choose(game);choose(face,()=>{Vegas.place(game,face);changed();},Math.max(200,GameSpeed.ms(300)));return;}changed();},Math.max(moveEnd-performance.now(),GameSpeed.ms(game.phase==='place'?450:700)));
}
function results(){
  const rows=Vegas.ranking(game);let rank=0;
  modal('최종 순위',rows.map((r,j)=>{if(!j||r.cash!==rows[j-1].cash||r.notes!==rows[j-1].notes)rank=j+1;return '<p><b>'+rank+'위 · '+name(r.i)+'</b>　'+money(r.cash)+' · 지폐 '+r.notes+'장</p>';}).join('')+'<button id="again">새 대국</button>');$('again').onclick=setup;
}
function cube(player,n) {
 const ink=['#bd233a','#1759ae','#edb327','#693e9e','#24202b'][player];
 const pip=player===2?'#291a12':'#fff5de';
 const spots=k=>[...['','4','08','048','0268','02468','023568'][k]].map(v=>
   '<circle cx="'+(12+v%3*14)+'" cy="'+(12+Math.floor(v/3)*14)+'" r="5" fill="'+pip+'"/>').join('');
 return '<svg viewBox="0 0 64 66" aria-hidden="true"><g fill="'+ink+'">'+
  '<path d="M2 7Q2 2 7 2H49L62 13V60Q62 64 56 64H14L2 53Z"/>'+
  '<path d="M51 3L62 13V59L51 52Z" fill="#0004"/><path d="M3 52H51L61 62H14Z" fill="#0007"/>'+
  '<rect x="2" y="2" width="50" height="51" rx="9" stroke="#fff9" stroke-width="2"/>'+
  '<path d="M4 15Q3 3 15 4H44L4 30Z" fill="#fff3"/>'+spots(n)+
  '<g transform="matrix(.19 .18 0 .88 52 4)">'+spots(n%6+1)+'</g>'+
  '<g transform="matrix(.88 0 .18 .17 4 54)">'+spots((n+1)%6+1)+'</g></g></svg>';
}
// A drawing of thirty strokes counts as one thing on the page: the browser walks through every element whenever the
// table changes, and bills and spare dice alone were more than a thousand.
const sheets=new Map();
function sheet(svg){
  if(!sheets.has(svg)){
    const [,w,h]=svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    sheets.set(svg,svg.match(/^<svg[^>]*>/)[0]+'<image width="'+w+'" height="'+h+'" preserveAspectRatio="none" href="data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="'+w*3+'" height="'+h*3+'"'))+'"/></svg>');
  }
  return sheets.get(svg);
}
function vegasPicture(path, fallback, className) {
 const face = document.createElement('span');
 face.className = className;
 const die=path.match(/^die-p(\d)-(\d)$/);
 if(die){
   face.dataset.cube=(className==='night-emblem'?4:+die[1])+'/'+die[2];
   face.innerHTML=sheet(cube(className==='night-emblem'?4:+die[1],+die[2]));
   face.classList.add('vegas-painted');
   return face;
 }
 if(path.startsWith('note-')){
   const n=Number(path.slice(5));
   const ink=['','#40764a','#a63757','#29659e','#77539b','#aa4330','#356a74','#87511b','#414674','#6a3744'][n];
   face.style.setProperty('--ink',ink);
   face.classList.add('vegas-painted');
   const rose=Array.from({length:15},(_,i)=>'<ellipse rx="7" ry="27" transform="rotate('+i*12+')"/>').join('');
   face.innerHTML=sheet('<svg viewBox="0 0 180 76" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="'+ink+'"><rect x="3" y="3" width="174" height="70" stroke-width="6"/><rect x="10" y="10" width="160" height="56" stroke-width="2"/><g transform="translate(31 38)">'+rose+'</g><g transform="translate(149 38)">'+rose+'</g><ellipse cx="90" cy="38" rx="48" ry="28" stroke-width="3"/></g></svg>');
   return face;
 }
 face.textContent = fallback;
 const img = new Image();
 img.src = 'art/components/salon/vegas/' + path + '.webp?v=3';
 const paint = () => {
  if (!img.naturalWidth) return;
  face.style.setProperty('--salon-art', 'url("' + img.src + '")');
  face.classList.add('vegas-painted');
 };
 if (img.complete) paint();
 else img.addEventListener('load', paint, {once:true});
 return face;
}
// The back of a bill: what the others see of the money somebody has won.
function billBack(){
  const e=document.createElement('span');e.className='billBack';e.setAttribute('aria-hidden','true');
  const ring=Array.from({length:12},(_,i)=>'<ellipse rx="6" ry="24" transform="rotate('+i*15+')"/>').join('');
  e.innerHTML=sheet('<svg viewBox="0 0 180 76" preserveAspectRatio="none"><rect width="180" height="76" rx="6" fill="#efe3bf"/><rect x="5" y="5" width="170" height="66" rx="3" fill="#2f6146"/><g fill="none" stroke="#a9cfae" stroke-width="1.6"><rect x="11" y="11" width="158" height="54"/><g transform="translate(36 38)">'+ring+'</g><g transform="translate(144 38)">'+ring+'</g></g><circle cx="90" cy="38" r="23" fill="#e9d9a6"/><text x="90" y="50" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="35" fill="#2f6146">$</text></svg>');
  return e;
}
// Only the owner sees what the bills are worth; the shared screen shows how many lie there.
const ownSeat=()=>MODE?-1:online?.seat??0;
function fillPurse(seat,bills){
  const e=document.querySelectorAll('#seats .purse')[seat];
  if(!e)return;
  const backs=document.createElement('span');backs.className='backs';
  for(let i=0;i<Math.min(6,bills.length);i++)backs.append(billBack());
  e.dataset.n=bills.length;
  e.replaceChildren(...(bills.length?[backs]:[]),bills.length+'장',...(seat===ownSeat()&&bills.length?[Object.assign(document.createElement('b'),{textContent:money(Vegas.total(bills))})]:[]));
  e.setAttribute('aria-label','받은 지폐 '+bills.length+'장');
}
const stillMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// The bills won in this round fly to their owners, casino by casino, and turn face down on the way.
let payEnd=0,drawNo=0;
function payOut(after){
  const no=drawNo,held=game.players.map(p=>p.bills.slice()),step=GameSpeed.ms(230),time=Math.max(380,GameSpeed.ms(330));
  const wins=game.casinos.flatMap((c,f)=>c.winners.map((seat,j)=>({f,seat,j,value:c.notes[j]})));
  for(const w of wins)held[w.seat].pop();
  held.forEach((bills,i)=>fillPurse(i,bills));
  wins.forEach((w,k)=>{
    const slip=document.querySelectorAll('.casino')[w.f].querySelectorAll('[data-slip]')[w.j].querySelector('.vegas-bill');
    const from=slip.getBoundingClientRect(),to=document.querySelectorAll('#seats .purse')[w.seat].getBoundingClientRect(),delay=after+250+k*step;
    const ghost=document.createElement('span'),card=document.createElement('span');
    ghost.className='billGhost';ghost.setAttribute('aria-hidden','true');
    Object.assign(ghost.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
    card.append(slip.cloneNode(true),billBack());ghost.append(card);
    (document.fullscreenElement||document.body).append(ghost);
    const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2;
    ghost.animate([{transform:'none'},{transform:'translate('+dx*.35+'px,'+(dy*.35-24)+'px) scale(1.3)',offset:.4},{transform:'translate('+dx+'px,'+dy+'px) scale('+Math.min(1,36/from.width)+')'}],{duration:time,delay,fill:'both',easing:'ease-in-out'});
    card.animate([{transform:'rotateY(0)'},{transform:'rotateY(0)',offset:.3},{transform:'rotateY(180deg)',offset:.75},{transform:'rotateY(180deg)'}],{duration:time,delay,fill:'both'});
    setTimeout(()=>{ghost.remove();if(no!==drawNo)return;held[w.seat].push(w.value);fillPurse(w.seat,held[w.seat]);cardAudio.cue('deal',{gain:.7});},delay+time);
    payEnd=performance.now()+delay+time;
  });
}
// The part of the table in view, where the dice are thrown.
function throwArea(){
  const r=$('table').getBoundingClientRect(),left=Math.max(0,r.left),top=Math.max(0,r.top);
  return {left,top,width:Math.min(innerWidth,r.right)-left,height:Math.max(220,Math.min(innerHeight,r.bottom)-top)};
}
// What putting all dice of this number on its casino would lead to, as the table stands now.
function outlook(face){
  const casino=game.casinos[face],counts=casino.counts.slice();
  counts[game.turn]+=game.roll.filter(n=>n===face).length;
  const rank=counts.map((n,i)=>i).filter(i=>counts[i]&&counts.lastIndexOf(counts[i])===counts.indexOf(counts[i])).sort((a,b)=>counts[b]-counts[a]);
  const pos=rank.indexOf(game.turn);
  return '배치 후 '+counts[game.turn]+'개 · '+(pos<0?'동수 제외':pos>=casino.notes.length?'지급권 밖':(pos+1)+'위 · '+money(casino.notes[pos]))+' 예상';
}
let lastPhase,rolling=false,stillAt=0,throwNo=0,strength=0,moveEnd=0,choosing=0,marked=-1,counted=null;
const parts=new WeakMap();
const keep=(node,sign)=>node&&parts.get(node)===sign;
// A number was chosen: its dice rise and its casino shines for a moment, then go() puts them there.
function choose(face,go,ms){
  if(choosing||rolling||game?.phase!=='place'||!game.roll.includes(face))return false;
  const at=game,n=game.roll.filter(v=>v===face).length,felt=$('dice');
  clearTimeout(timer);marked=face;
  VegasDice.mark(felt,face+1);
  document.querySelector('.casino[data-face="'+face+'"]')?.classList.add('aim');$('casinos').classList.add('aiming');
  felt.append(Object.assign(document.createElement('p'),{className:'vdSum',textContent:(face+1)+'번 × '+n}));
  cardAudio.cue('chip',{gain:.6});
  const no=choosing=setTimeout(()=>{if(choosing!==no)return;choosing=0;if(at===game)go();},ms);
  return true;
}
function stopChoice(){clearTimeout(choosing);choosing=0;marked=-1;}
const rollReady=()=>!MODE&&!online&&!rolling&&game?.phase==='roll'&&!game.turn&&!$('modal').open;
function render(){
  const before=lastPhase;
  drawNo++;
  if(lastPhase==='place' && game?.phase!=='place')cardAudio.cue('chipStack');
  lastPhase=game?.phase;
  if(online){if(!online.initialized)return;game=g.board;}
  $('table').hidden=false;
  const felt=$('dice'),settled=['settled','over'].includes(game.phase),quick=MODE&&VegasTable.fast;
  // Dice put on a casino since the last drawing leave from where they lie; the others go back to their owner.
  const prior=counted,put=prior?.round===game.round?game.casinos.flatMap((c,f)=>c.counts.map((n,i)=>({f,i,n:n-prior.counts[f][i]}))).filter(x=>x.n>0):[];
  counted={round:game.round,counts:game.casinos.map(c=>c.counts.slice())};
  const lying=[...felt.querySelectorAll('.vdSpot')],moved=put.length===1&&!document.hidden&&!quick&&lying.length?put[0]:null;
  const old=moved&&VegasDice.lift(lying),told=marked===moved?.f;
  const oldHand=[...felt.querySelectorAll('.vdHand .vd')].map(d=>d.getBoundingClientRect());
  // A new roll is thrown over the table first; nothing can be chosen, and nothing tells the numbers, until it lies.
  const rollKey=[game.round,game.turn,game.phase,game.roll.join(',')].join('/'),thrown=felt.dataset.thrown;
  const fresh=Boolean(thrown&&thrown!==rollKey&&game.roll.length&&!quick);
  if(thrown!==rollKey){throwNo++;rolling=fresh;VegasDice.cut();stopChoice();}
  felt.dataset.thrown=rollKey;
  const mine=!MODE&&!rolling&&(online?myTurn()&&g.turn===game.turn:!game.turn);
  const write=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
  write($('round'),game.round+' / 4 라운드');
  if(!MODE)write($('status'),settled?(game.phase==='over'?'대국 종료':'라운드 정산'+(online?' · '+name(g.turn)+' 진행':'')):name(game.turn)+' 차례 · '+(rolling?'주사위 굴리는 중':game.phase==='roll'?'굴리기':'카지노 선택'));
  // Only what has changed is drawn again: a whole new table with every roll made the shared screen stumble.
  const replace=(list,i,sign,make)=>{const had=list.children[i];if(keep(had,sign))return had;const node=make();parts.set(node,sign);had?had.replaceWith(node):list.append(node);return node;};
  game.casinos.forEach((c,f)=>{
    const qty=game.roll.filter(v=>v===f).length,active=Boolean(mine&&game.phase==='place'&&qty);
    const sign=JSON.stringify([c.notes,c.counts,settled,settled&&c.winners,active&&qty,game.players.map((p,i)=>name(i))]);
    replace($('casinos'),f,sign,()=>drawCasino(c,f,qty,active,settled)).classList.remove('aim');
  });
  if(!choosing)$('casinos').classList.remove('aiming');
  while($('casinos').children.length>6)$('casinos').lastChild.remove();
  game.players.forEach((p,i)=>{
    const node=replace($('seats'),i,[name(i),p.left,!MODE&&p.level].join('/'),()=>drawSeat(p,i));
    node.classList.toggle('active',!settled&&i===game.turn);
    const sign=p.bills.join();
    if(node.dataset.bills!==sign){node.dataset.bills=sign;fillPurse(i,p.bills);}
  });
  while($('seats').children.length>game.players.length)$('seats').lastChild.remove();
  felt.classList.toggle('rolling',rolling);
  const pickable=!MODE&&game.phase==='place'&&(online?myTurn()&&g.turn===game.turn:!game.turn),feltKey=rollKey+'/'+pickable+(game.phase==='roll'?game.players[game.turn].left:'');
  if(felt.dataset.lying!==feltKey){
    felt.dataset.lying=feltKey;
    felt.classList.remove('vdFelt');
    if(game.phase==='roll')felt.replaceChildren(VegasDice.hand(game.players[game.turn].left,game.turn,'var(--hand-die,clamp(26px,7vmin,40px))'));
    else if(game.phase!=='place')felt.replaceChildren();
    else VegasDice.lay(felt,{values:game.roll.slice().sort().map(v=>v+1),player:game.turn,key:rollKey,max:MODE?112:76,wrap:v=>{
      const spot=document.createElement(pickable?'button':'span');
      spot.dataset.roll=v-1;
      if(pickable){
        spot.type='button';spot.className='roll-pick';spot.setAttribute('aria-label',v+' 눈 모두 놓기');
        spot.onclick=()=>document.querySelector('.casino[data-face="'+(v-1)+'"]:enabled')?.click();
      }else spot.setAttribute('aria-hidden','true');
      return spot;
    }});
  }
  felt.querySelectorAll('button').forEach(b=>{b.disabled=rolling;});
  // The engine has already fixed the result; a saved table that is opened again is not thrown again.
  if(fresh){
    const no=throwNo,own=!MODE&&game.turn===ownSeat(),ms=MODE?GameSpeed.ms(950):GameSpeed.ms(own?800:700)*(1+.25*strength),spots=[...felt.querySelectorAll('.vdSpot')];
    const hand=oldHand.length===game.roll.length&&oldHand[0].width?oldHand:document.querySelectorAll('#seats .seat')[game.turn].getBoundingClientRect();
    const t=VegasDice.roll({spots,area:throwArea(),from:hand,ms:Math.max(1000,Math.min(2600,ms))});
    strength=0;stillAt=performance.now()+t.still;
    t.done.then(()=>{if(no===throwNo){rolling=false;stillAt=0;render();}});
  }
  let travel=0;
  if(moved){
    const stack=document.querySelectorAll('.casino')[moved.f].querySelectorAll('[data-stack="'+moved.i+'"] .vegas-held'),to=[...stack].slice(-moved.n);
    // A friend's choice arrives with the move already made: it is shown first here.
    const wait=told?0:500;
    travel=VegasDice.carry(old,{value:moved.f+1,to,home:document.querySelectorAll('#seats .seat')[moved.i].getBoundingClientRect(),wait,step:Math.min(110,GameSpeed.ms(45)),ms:Math.max(280,Math.min(900,GameSpeed.ms(320)))});
    moveEnd=performance.now()+travel;
    const hand=felt.querySelector('.vdHand');
    if(hand&&!stillMotion())hand.animate([{opacity:0},{opacity:1}],{duration:220,delay:Math.max(0,travel-220),fill:'backwards'});
  }
  felt.setAttribute('aria-label',game.phase==='roll'?'손에 든 주사위 '+game.players[game.turn].left+'개':rolling?'주사위 굴리는 중':'굴린 눈 '+game.roll.map(v=>v+1).join(', '));
  write($('last'),(storageError?'저장 공간 사용 불가 · ':'')+(online?g.log[0]?.msg||'':game.message));
  const a=$('action');a.hidden=!settled&&(game.turn!==0||game.phase!=='roll');
  if(online)a.hidden=game.phase!=='over'&&!(game.phase==='settled'&&myTurn());
  a.textContent=game.phase==='over'?'최종 순위':settled?'다음 라운드':'주사위 굴리기';
  a.classList.toggle('rollKey',!settled&&!a.hidden);
  if(a.matches('.rollKey'))a.append(Object.assign(document.createElement('small'),{textContent:'꾹 눌러 흔들고 놓기'}));
  a.onclick=()=>{if(rolling)return;if(game.phase==='over'){results();return;}if(online){if(myTurn()&&settled)submitOnline({kind:'next',i:0});return;}if(settled)Vegas.next(game);else Vegas.roll(game);changed();};
  if(before==='place'&&settled&&!stillMotion()&&!document.hidden&&!quick)payOut(travel);
  // The next player's dice are painted in a quiet moment.
  if(!MODE&&!rolling)(window.requestIdleCallback||setTimeout)(()=>VegasDice.paint((game.turn+1)%game.players.length));
  if(MODE)VegasTable.drawn();
  schedule();
}
function drawCasino(c,f,qty,active,settled){
  const held=c.counts.map((n,i)=>n?'<span class="owner" data-stack="'+i+'" style="--seat:'+colors[i]+'">'+name(i)+' '+n+'</span>':'').join('');
  const payout=c.winners.map((i,j)=>name(i)+' '+money(c.notes[j])).join(' · ');
  const button=document.createElement('button');
  button.className='casino';button.dataset.face=f;button.disabled=!active;
  button.innerHTML='<b>'+glyph[f]+' 카지노 '+(f+1)+(active?' · '+qty+'개 놓기':'')+'</b><span>'+c.notes.map((v,i)=>'<em data-slip="'+i+'"'+(settled&&i<c.winners.length?' class="taken"':'')+'>'+money(v)+'</em>').join('')+'</span><span>'+held+'</span>'+(settled?'<small>'+ (payout||'미지급')+'</small>':'');
  button.onclick=()=>{
    if(choosing)return;
    if(online){if(myTurn())submitOnline({kind:'place',i:f});}
    else if(!game.turn)choose(f,()=>{Vegas.place(game,f);changed();},260);
  };
  button.addEventListener('table-preview',({detail})=>{
    detail.message=outlook(f);
    detail.marks=[...document.querySelectorAll('#dice [data-roll]')].filter(d=>+d.dataset.roll===f);
  });
  const mat=document.createElement('span');
  mat.className='night-mat';
  mat.style.backgroundPosition=(f%3)*50+'% '+Math.floor(f/3)*100+'%';
  mat.append(vegasPicture('die-p0-'+(f+1),glyph[f],'night-emblem'));
  button.querySelector('b').className='night-title';
  button.querySelector('span').className='bills';
  button.querySelector(':scope > span:last-of-type').classList.add('occupants');
  button.setAttribute('aria-label',button.textContent);
  mat.setAttribute('aria-hidden','true');button.prepend(mat);
  button.querySelectorAll('[data-slip]').forEach(note=>{
    const bill=vegasPicture('note-'+c.notes[Number(note.dataset.slip)],'','vegas-bill');
    bill.append(Object.assign(document.createElement('b'),{textContent:note.textContent}));
    bill.setAttribute('aria-label',note.textContent);note.replaceChildren(bill);
  });
  button.querySelectorAll('[data-stack]').forEach(owner=>{
    const player=Number(owner.dataset.stack),stack=document.createElement('span'),count=c.counts[player];
    stack.className='vegas-stack';stack.setAttribute('aria-hidden','true');
    for(let i=0;i<count;i++)stack.append(vegasPicture('die-p'+player+'-'+(f+1),glyph[f],'vegas-held'));
    const tied=count>0&&c.counts.indexOf(count)!==c.counts.lastIndexOf(count);
    owner.classList.toggle('tied',tied);
    owner.title=owner.textContent+(tied?' · 현재 동수 제외':'');
    owner.replaceChildren(stack);
  });
  return button;
}
function drawSeat(p,i){
  const node=document.createElement('div'),reserve=document.createElement('span'),purse=document.createElement('span');
  node.className='seat';node.style.setProperty('--seat',colors[i]);
  node.innerHTML='<b>'+name(i)+(!MODE&&levels.includes(p.level)?' · '+p.level:'')+'</b><br>';
  reserve.className='reserve';
  for(let j=0;j<p.left;j++){
    const spare=vegasPicture('die-p'+i+'-1','','reserve-cube');
    spare.setAttribute('aria-hidden','true');
    reserve.append(spare);
  }
  reserve.setAttribute('aria-label','남은 주사위 '+p.left);
  purse.className='purse';
  node.append(reserve,purse);
  return node;
}
// Shake the dice for as long as the button, or the dice themselves, are held; letting go throws them. A touch held this
// long gives no click, so the release counts; the button's click stays for the keyboard. Let go elsewhere to keep them.
function holdToShake(area,ready,hand,go,loud=true){
  let held=null;
  area.addEventListener('pointerdown',e=>{
    const on=e.target.closest('.rollKey,.vdHand');
    if(!on||e.button||!ready())return;
    e.stopPropagation();
    held={on,id:e.pointerId};on.classList.add('held');
    VegasDice.shake(hand(),loud);
  });
  const end=e=>{
    if(!held||e.pointerId!==held.id)return;
    const {on}=held,r=on.getBoundingClientRect(),near=e.type==='pointerup'&&e.clientX>r.left-40&&e.clientX<r.right+40&&e.clientY>r.top-40&&e.clientY<r.bottom+40;
    held=null;on.classList.remove('held');
    if(near&&ready())go(Math.min(1,(performance.now()-(VegasDice.since||performance.now()))/1200));else VegasDice.rest();
  };
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  area.addEventListener('contextmenu',e=>{if(e.target.closest('.rollKey,.vdHand'))e.preventDefault();});
}
if(!MODE)holdToShake($('dice').closest('footer'),rollReady,()=>document.querySelector('#dice .vdHand'),power=>{strength=power;Vegas.roll(game);changed();});
// Another size of the window is another felt: the same dice are laid again, without a throw.
let feltSize='';
new ResizeObserver(()=>{
  const felt=$('dice'),at=felt.clientWidth+'x'+felt.clientHeight;
  if(feltSize===at)return;
  feltSize=at;
  if(!game||game.phase!=='place'||!felt.matches('.vdFelt'))return;
  felt.dataset.lying='';
  if(!rolling&&!choosing)render();
}).observe($('dice'));
$('close').onclick=()=>$('modal').close();
$('modal').onclose=schedule;
$('modal').oncancel=e=>{if(!game)e.preventDefault();};
$('guide').onclick=()=>modal('플레이 방법','<button type="button" id="vegasDemo">주사위 배치 시범</button><div id="demoRoll" aria-live="polite"></div><p>남은 주사위를 모두 굴리고 눈 하나를 고르세요. 그 눈이 나온 주사위는 전부 같은 번호 카지노에 놓습니다.</p><p>모두 배치를 마치면 카지노별로 정산합니다. 같은 개수를 놓은 사람은 모두 제외하고, 남은 사람이 개수 순서대로 가장 큰 지폐부터 한 장씩 받습니다.</p><p>예를 들어 주사위 수가 3개, 3개, 1개라면 3개씩 놓은 두 명은 빠지고 1개를 놓은 사람이 가장 큰 지폐를 받습니다.</p><p>4라운드 합계가 가장 크면 우승합니다. 동점이면 지폐가 많은 사람이 앞서고, 장수도 같으면 공동 순위입니다.</p>');
$('setupTop').onclick=setup;
if(roomIdFromUrl()){if(roomIdFromUrl().startsWith('ce000005'))enterOnline(roomIdFromUrl());else location.replace('index.html'+location.search);}else if(MODE);else if(game)render();else setup();
