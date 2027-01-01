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
  if(rolling)return; // the dice still turn: render() comes back here when they lie
  if(MODE){VegasTable.schedule();return;}
  if(online){scheduleVegasRoom();return;}
  if(!game||$('modal').open||!game.turn||!['roll','place'].includes(game.phase))return;
  timer=setTimeout(()=>{if(game.phase==='roll')Vegas.roll(game);else Vegas.place(game,Vegas.choose(game));changed();},GameSpeed.ms(700));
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
function vegasPicture(path, fallback, className) {
 const face = document.createElement('span');
 face.className = className;
 const die=path.match(/^die-p(\d)-(\d)$/);
 if(die){
   face.dataset.cube=(className==='night-emblem'?4:+die[1])+'/'+die[2];
   face.innerHTML=cube(className==='night-emblem'?4:+die[1],+die[2]);
   face.classList.add('vegas-painted');
   return face;
 }
 if(path.startsWith('note-')){
   const n=Number(path.slice(5));
   const ink=['','#40764a','#a63757','#29659e','#77539b','#aa4330','#356a74','#87511b','#414674','#6a3744'][n];
   face.style.setProperty('--ink',ink);
   face.classList.add('vegas-painted');
   const rose=Array.from({length:15},(_,i)=>'<ellipse rx="7" ry="27" transform="rotate('+i*12+')"/>').join('');
   face.innerHTML='<svg viewBox="0 0 180 76" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="'+ink+'"><rect x="3" y="3" width="174" height="70" stroke-width="6"/><rect x="10" y="10" width="160" height="56" stroke-width="2"/><g transform="translate(31 38)">'+rose+'</g><g transform="translate(149 38)">'+rose+'</g><ellipse cx="90" cy="38" rx="48" ry="28" stroke-width="3"/></g></svg>';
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
  e.innerHTML='<svg viewBox="0 0 180 76" preserveAspectRatio="none"><rect width="180" height="76" rx="6" fill="#efe3bf"/><rect x="5" y="5" width="170" height="66" rx="3" fill="#2f6146"/><g fill="none" stroke="#a9cfae" stroke-width="1.6"><rect x="11" y="11" width="158" height="54"/><g transform="translate(36 38)">'+ring+'</g><g transform="translate(144 38)">'+ring+'</g></g><circle cx="90" cy="38" r="23" fill="#e9d9a6"/><text x="90" y="50" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="35" fill="#2f6146">$</text></svg>';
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
function payOut(){
  const no=drawNo,held=game.players.map(p=>p.bills.slice()),step=GameSpeed.ms(230),time=Math.max(380,GameSpeed.ms(330));
  const wins=game.casinos.flatMap((c,f)=>c.winners.map((seat,j)=>({f,seat,j,value:c.notes[j]})));
  for(const w of wins)held[w.seat].pop();
  held.forEach((bills,i)=>fillPurse(i,bills));
  wins.forEach((w,k)=>{
    const slip=document.querySelectorAll('.casino')[w.f].querySelectorAll('[data-slip]')[w.j].querySelector('.vegas-bill');
    const from=slip.getBoundingClientRect(),to=document.querySelectorAll('#seats .purse')[w.seat].getBoundingClientRect(),delay=250+k*step;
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
let lastPhase,rolling=false,stillAt=0,throwNo=0,strength=0;
const rollReady=()=>!MODE&&!online&&!rolling&&game?.phase==='roll'&&!game.turn&&!$('modal').open;
function render(){
  const before=lastPhase;
  drawNo++;
  if(lastPhase==='place' && game?.phase!=='place')cardAudio.cue('chipStack');
  lastPhase=game?.phase;
  const oldDice=[...document.querySelectorAll('#dice [data-roll]')].map(d=>({value:d.dataset.roll,rect:d.getBoundingClientRect()}));
  const oldStacks=new Map([...document.querySelectorAll('.casino .owner')].map(el=>[el.closest('.casino').dataset.face+'-'+el.dataset.stack,el.querySelectorAll('.vegas-held').length]));
  if(online){if(!online.initialized)return;game=g.board;}
  $('table').hidden=false;
  const settled=['settled','over'].includes(game.phase);
  const oldHand=[...document.querySelectorAll('#dice .vdHand .vd')].map(d=>d.getBoundingClientRect());
  // A new roll is thrown over the table first; nothing can be chosen, and nothing tells the numbers, until it lies.
  const rollKey=[game.round,game.turn,game.phase,game.roll.join(',')].join('/'),thrown=$('dice').dataset.thrown;
  const fresh=Boolean(thrown&&thrown!==rollKey&&game.roll.length&&!(MODE&&VegasTable.fast));
  if(thrown!==rollKey){throwNo++;rolling=fresh;VegasDice.cut();}
  $('dice').dataset.thrown=rollKey;
  const mine=!MODE&&!rolling&&(online?myTurn()&&g.turn===game.turn:!game.turn);
  $('round').textContent=game.round+' / 4 라운드';
  $('status').textContent=settled?(game.phase==='over'?'대국 종료':'라운드 정산'+(online?' · '+name(g.turn)+' 진행':'')):name(game.turn)+' 차례 · '+(rolling?'주사위 굴리는 중':game.phase==='roll'?'굴리기':'카지노 선택');
  $('casinos').innerHTML=game.casinos.map((c,f)=>{
    const held=c.counts.map((n,i)=>n?'<span class="owner" data-stack="'+i+'" style="--seat:'+colors[i]+'">'+name(i)+' '+n+'</span>':'').join('');
    const payout=c.winners.map((i,j)=>name(i)+' '+money(c.notes[j])).join(' · ');
    const qty=game.roll.filter(v=>v===f).length,active=mine&&game.phase==='place'&&qty;
    return '<button class="casino" data-face="'+f+'" '+(active?'':'disabled')+'><b>'+glyph[f]+' 카지노 '+(f+1)+(active?' · '+qty+'개 놓기':'')+'</b><span>'+c.notes.map((v,i)=>'<em data-slip="'+i+'"'+(settled&&i<c.winners.length?' class="taken"':'')+'>'+money(v)+'</em>').join('')+'</span><span>'+held+'</span>'+(settled?'<small>'+ (payout||'미지급')+'</small>':'')+'</button>';
  }).join('');
  document.querySelectorAll('[data-face]').forEach(el=>el.onclick=()=>{if(online){if(myTurn())submitOnline({kind:'place',i:Number(el.dataset.face)});return;}if(!game.turn){Vegas.place(game,Number(el.dataset.face));changed();}});
  $('seats').innerHTML=game.players.map((p,i)=>'<div class="seat '+(!settled&&i===game.turn?'active':'')+'" style="--seat:'+colors[i]+'"><b>'+name(i)+(!MODE&&levels.includes(p.level)?' · '+p.level:'')+'</b><br>남은 주사위 '+p.left+'</div>').join('');
  document.querySelectorAll('.casino[data-face]').forEach(button=>{
    const face=Number(button.dataset.face), casino=game.casinos[face];
    button.addEventListener('table-preview',({detail})=>{
      detail.message=outlook(face);
      detail.marks=[...document.querySelectorAll('#dice [data-roll]')].filter(d=>+d.dataset.roll===face);
    });
    const mat=document.createElement('span');
    mat.className='night-mat';
    mat.style.backgroundPosition=(face%3)*50+'% '+Math.floor(face/3)*100+'%';
    const emblem=vegasPicture('die-p0-'+(face+1),glyph[face],'night-emblem');
    mat.append(emblem);
    button.querySelector('b').className='night-title';
    button.querySelector('span').className='bills';
    button.querySelector(':scope > span:last-of-type').classList.add('occupants');
    button.setAttribute('aria-label',button.textContent);
    mat.setAttribute('aria-hidden','true');button.prepend(mat);
    button.querySelectorAll('[data-slip]').forEach(note=>{
      const value=casino.notes[Number(note.dataset.slip)];
      const bill=vegasPicture('note-'+value,'','vegas-bill');
      bill.append(Object.assign(document.createElement('b'),{textContent:note.textContent}));
      bill.setAttribute('aria-label',note.textContent);note.replaceChildren(bill);
    });
    button.querySelectorAll('[data-stack]').forEach(owner=>{
      const player=Number(owner.dataset.stack), stack=document.createElement('span');
      stack.className='vegas-stack';stack.setAttribute('aria-hidden','true');
      for(let i=0;i<casino.counts[player];i++) stack.append(vegasPicture('die-p'+player+'-'+(face+1),glyph[face],'vegas-held'));
      const count=casino.counts[player];
      const tied=count>0&&casino.counts.indexOf(count)!==casino.counts.lastIndexOf(count);
      owner.classList.toggle('tied',tied);
      owner.title=owner.textContent+(tied?' · 현재 동수 제외':'');
      owner.replaceChildren(stack);
      const added=[...stack.children].slice(oldStacks.get(face+'-'+player)||0);
      if(added.length && !matchMedia('(prefers-reduced-motion: reduce)').matches){
        requestAnimationFrame(()=>added.forEach((die,i)=>{
          const from=oldDice.filter(d=>Number(d.value)===face)[i]?.rect;
          if(!from||!die.isConnected)return;
          const to=die.getBoundingClientRect();
          if(!to.width||!from.width||document.hidden)return;
          const sx=from.x+from.width/2,sy=from.y+from.height/2;
          const dx=to.x+to.width/2-sx,dy=to.y+to.height/2-sy;
          const lift=Math.min(46,Math.hypot(dx,dy)*.15,Math.max(0,sy-from.height));
          const duration=Math.round(275+Math.min(145,Math.hypot(dx,dy)*.32)),delay=38*i;
          const ghost=die.cloneNode(true);
          ghost.setAttribute('aria-hidden','true');ghost.classList.add('vegas-flight');
          const size=from.width;
          Object.assign(ghost.style,{position:'fixed',left:from.left+'px',top:from.top+'px',
            margin:'0',padding:'0',width:size+'px',height:from.height+'px',pointerEvents:'none',
            zIndex:9990,display:'block',background:'center/contain no-repeat '+getComputedStyle(die).backgroundImage});
          (document.fullscreenElement||document.body).append(ghost);
          die.style.visibility='hidden';
          const frames=Array.from({length:19},(_,j)=>{
            const t=j/18,u=Math.min(1,t/.83),h=4*lift*u*(1-u);
            const bounce=t>.83?Math.sin((t-.83)/.17*Math.PI)*3:0;
            return {translate:(dx*u)+'px '+(dy*u-h-bounce)+'px',scale:1+(to.width/size-1)*u+h*.003,
              rotate:(i%2?1:-1)*(1-u)*82+'deg',filter:'drop-shadow(1px '+(2+h*.3)+'px '+(1+h*.11)+'px #17090877)'};
          });
          const flight=ghost.animate(frames,{duration,delay,easing:'linear',fill:'both'});
          const finish=()=>{ghost.remove();die.style.removeProperty('visibility')};
          flight.oncancel=flight.onfinish=finish;
          setTimeout(finish,delay+duration+150);
          if(i<3)window.tableArrival?.('dice',sx+dx,.34-i*.06,(delay+duration*.83)/1000);
        }));
      }
    });
  });
  document.querySelectorAll('#seats .seat').forEach((node,i)=>{
    const reserve=document.createElement('span');
    reserve.className='reserve';
    for(let j=0;j<game.players[i].left;j++){
      const spare=vegasPicture('die-p'+i+'-1','','reserve-cube');
      spare.setAttribute('aria-hidden','true');
      reserve.append(spare);
    }
    node.lastChild.replaceWith(reserve);
    reserve.setAttribute('aria-label','남은 주사위 '+game.players[i].left);
    const purse=document.createElement('span');purse.className='purse';node.append(purse);
    fillPurse(i,game.players[i].bills);
  });
  $('dice').classList.toggle('rolling',rolling);
  if(game.phase==='roll')$('dice').replaceChildren(VegasDice.hand(game.players[game.turn].left,game.turn,'var(--hand-die,clamp(26px,7vmin,40px))'));
  else $('dice').replaceChildren(...game.roll.slice().sort().map((v,i)=>{
    const die=vegasPicture('die-p'+game.turn+'-'+(v+1),glyph[v],'vegas-die');
    die.dataset.roll=v;
    die.style.setProperty('--die-angle',((v*5+i*3)%15-7)+'deg');
    if(game.phase==='place' && mine){
      const pick=document.createElement('button');
      pick.className='roll-pick';
      pick.setAttribute('aria-label',(v+1)+' 눈 모두 놓기');
      pick.append(die);
      pick.onclick=()=>document.querySelector('.casino[data-face="'+v+'"]:enabled')?.click();
      return pick;
    }
    die.setAttribute('aria-hidden','true');
    return die;
  }));
  // The engine has already fixed the result; a saved table that is opened again is not thrown again.
  if(fresh){
    const no=throwNo,own=!MODE&&game.turn===ownSeat(),ms=MODE?GameSpeed.ms(900):GameSpeed.ms(own?700:600)*(1+.3*strength);
    const hand=oldHand.length===game.roll.length&&oldHand[0].width?oldHand:document.querySelectorAll('#seats .seat')[game.turn].getBoundingClientRect();
    const t=VegasDice.roll({values:game.roll.slice().sort().map(v=>v+1),player:game.turn,area:throwArea(),from:hand,
      into:()=>[...document.querySelectorAll('#dice [data-roll]')].map(d=>({value:Number(d.dataset.roll)+1,rect:d.getBoundingClientRect()})),
      ms:Math.max(900,Math.min(2600,ms)),hold:MODE?Math.max(700,GameSpeed.ms(600)):Math.max(320,Math.min(900,GameSpeed.ms(own?250:320))),name:name(game.turn),seat:colors[game.turn]});
    strength=0;stillAt=performance.now()+t.still;
    t.done.then(()=>{if(no===throwNo){rolling=false;stillAt=0;render();}});
  }
  $('dice').setAttribute('aria-label',game.phase==='roll'?'손에 든 주사위 '+game.players[game.turn].left+'개':rolling?'주사위 굴리는 중':'굴린 눈 '+game.roll.map(v=>v+1).join(', '));
  $('last').textContent=(storageError?'저장 공간 사용 불가 · ':'')+(online?g.log[0]?.msg||'':game.message);
  const a=$('action');a.hidden=!settled&&(game.turn!==0||game.phase!=='roll');
  if(online)a.hidden=game.phase!=='over'&&!(game.phase==='settled'&&myTurn());
  a.textContent=game.phase==='over'?'최종 순위':settled?'다음 라운드':'주사위 굴리기';
  a.classList.toggle('rollKey',!settled&&!a.hidden);
  if(a.matches('.rollKey'))a.append(Object.assign(document.createElement('small'),{textContent:'꾹 눌러 흔들고 놓기'}));
  a.onclick=()=>{if(rolling)return;if(game.phase==='over'){results();return;}if(online){if(myTurn()&&settled)submitOnline({kind:'next',i:0});return;}if(settled)Vegas.next(game);else Vegas.roll(game);changed();};
  if(before==='place'&&settled&&!stillMotion()&&!document.hidden&&!(MODE&&VegasTable.fast))payOut();
  if(MODE)VegasTable.drawn();
  schedule();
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
$('close').onclick=()=>$('modal').close();
$('modal').onclose=schedule;
$('modal').oncancel=e=>{if(!game)e.preventDefault();};
$('guide').onclick=()=>modal('플레이 방법','<button type="button" id="vegasDemo">주사위 배치 시범</button><div id="demoRoll" aria-live="polite"></div><p>남은 주사위를 모두 굴리고 눈 하나를 고르세요. 그 눈이 나온 주사위는 전부 같은 번호 카지노에 놓습니다.</p><p>모두 배치를 마치면 카지노별로 정산합니다. 같은 개수를 놓은 사람은 모두 제외하고, 남은 사람이 개수 순서대로 가장 큰 지폐부터 한 장씩 받습니다.</p><p>예를 들어 주사위 수가 3개, 3개, 1개라면 3개씩 놓은 두 명은 빠지고 1개를 놓은 사람이 가장 큰 지폐를 받습니다.</p><p>4라운드 합계가 가장 크면 우승합니다. 동점이면 지폐가 많은 사람이 앞서고, 장수도 같으면 공동 순위입니다.</p>');
$('setupTop').onclick=setup;
if(roomIdFromUrl()){if(roomIdFromUrl().startsWith('ce000005'))enterOnline(roomIdFromUrl());else location.replace('index.html'+location.search);}else if(MODE);else if(game)render();else setup();
