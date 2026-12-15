'use strict';
const $=id=>document.getElementById(id), glyph=['⚀','⚁','⚂','⚃','⚄','⚅'];
const colors=['#ef8d78','#70c2ed','#eabc54','#aa9beb'],levels=['Easy','Medium','Hard','Hell'];
const key='vegas-solo-v1',name=i=>i===(online?.seat??0)?'나':online&&i<online.config?.humans?'친구 '+(i+1):'AI '+(i+1),money=n=>'$'+(n*10000).toLocaleString('en-US');
let game,timer,storageError=false;
try{const saved=!roomIdFromUrl()&&JSON.parse(localStorage.getItem(key));if(saved?.players?.length>=2&&saved.players.length<=4&&saved.casinos?.length===6)game=saved;}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(game));storageError=false;}catch{storageError=true;}}
function modal(title,body){clearTimeout(timer);$('title').textContent=title;$('body').innerHTML=body;if(!$('modal').open)$('modal').showModal();$('close').hidden=!game;}
function setup(){
  if(online){roomMenu();return;}
  const roles=game?game.players.slice(1).map(p=>p.level):['Medium'];let n=roles.length+1;
  function draw(){
    modal('라스베가스 · 대국 설정','<label>참가 인원<select id="count">'+[2,3,4].map(k=>'<option '+(k===n?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+Array.from({length:n-1},(_,j)=>'<label>'+name(j+1)+' 난이도<select data-level="'+j+'">'+levels.map(l=>'<option '+(l===(roles[j]||'Medium')?'selected':'')+'>'+l+'</option>').join('')+'</select></label>').join('')+'<button id="start">AI 대국 시작</button><button id="friend">친구 초대 대전</button><a class="setupBack" href="./#salon">게임 선택으로</a>');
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
let lastPhase;
function render(){
  if(lastPhase==='roll' && game?.phase==='place')cardAudio.cue('roll');
  if(lastPhase==='place' && game?.phase!=='place')cardAudio.cue('chipStack');
  lastPhase=game?.phase;
  const oldDice=[...document.querySelectorAll('#dice [data-roll]')].map(d=>({value:d.dataset.roll,rect:d.getBoundingClientRect()}));
  const oldStacks=new Map([...document.querySelectorAll('.casino .owner')].map(el=>[el.closest('.casino').dataset.face+'-'+el.dataset.stack,el.querySelectorAll('.vegas-held').length]));
  if(online){if(!online.initialized)return;game=g.board;}
  $('table').hidden=false;
  const settled=['settled','over'].includes(game.phase);
  $('round').textContent=game.round+' / 4 라운드';
  $('status').textContent=settled?(game.phase==='over'?'대국 종료':'라운드 정산'+(online?' · '+name(g.turn)+' 진행':'')):name(game.turn)+' 차례 · '+(game.phase==='roll'?'굴리기':'카지노 선택');
  $('casinos').innerHTML=game.casinos.map((c,f)=>{
    const held=c.counts.map((n,i)=>n?'<span class="owner" data-stack="'+i+'" style="--seat:'+colors[i]+'">'+name(i)+' '+n+'</span>':'').join('');
    const payout=c.winners.map((i,j)=>name(i)+' '+money(c.notes[j])).join(' · ');
    const qty=game.roll.filter(v=>v===f).length,active=(online?myTurn()&&g.turn===game.turn:!game.turn)&&game.phase==='place'&&qty;
    return '<button class="casino" data-face="'+f+'" '+(active?'':'disabled')+'><b>'+glyph[f]+' 카지노 '+(f+1)+(active?' · '+qty+'개 놓기':'')+'</b><span>'+c.notes.map((v,i)=>'<em data-slip="'+i+'">'+money(v)+'</em>').join('')+'</span><span>'+held+'</span>'+(settled?'<small>'+ (payout||'미지급')+'</small>':'')+'</button>';
  }).join('');
  document.querySelectorAll('[data-face]').forEach(el=>el.onclick=()=>{if(online){if(myTurn())submitOnline({kind:'place',i:Number(el.dataset.face)});return;}if(!game.turn){Vegas.place(game,Number(el.dataset.face));changed();}});
  $('seats').innerHTML=game.players.map((p,i)=>'<div class="seat '+(!settled&&i===game.turn?'active':'')+'" style="--seat:'+colors[i]+'"><b>'+name(i)+(levels.includes(p.level)?' · '+p.level:'')+'</b><br>남은 주사위 '+p.left+'</div>').join('');
  document.querySelectorAll('.casino[data-face]').forEach(button=>{
    const face=Number(button.dataset.face), casino=game.casinos[face];
    button.addEventListener('table-preview',({detail})=>{
      const counts=casino.counts.slice();
      counts[game.turn]+=game.roll.filter(n=>n===face).length;
      const rank=counts.map((n,i)=>i).filter(i=>counts[i]&&counts.lastIndexOf(counts[i])===counts.indexOf(counts[i])).sort((a,b)=>counts[b]-counts[a]);
      const pos=rank.indexOf(game.turn);
      detail.message='배치 후 '+counts[game.turn]+'개 · '+(pos<0?'동수 제외':pos>=casino.notes.length?'지급권 밖':(pos+1)+'위 · '+money(casino.notes[pos]))+' 예상';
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
  });
  $('dice').replaceChildren(...game.roll.slice().sort().map((v,i)=>{
    const die=vegasPicture('die-p'+game.turn+'-'+(v+1),glyph[v],'vegas-die');
    die.dataset.roll=v;
    die.style.setProperty('--die-angle',((v*5+i*3)%15-7)+'deg');
    if(game.phase==='place' && (online?myTurn()&&g.turn===game.turn:!game.turn)){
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
  // The engine has already fixed the result. Only animate arrivals, never saved rerenders.
  const rollKey=[game.round,game.turn,game.phase,game.roll.join(',')].join('/');
  if($('dice').dataset.thrown && $('dice').dataset.thrown!==rollKey && game.roll.length && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const dice=[...$('dice').querySelectorAll('.vegas-die')];
    for(const [i,die] of dice.entries()){
      const side=i%2?-1:1,delay=i*23;
      die.animate([
        {transform:'perspective(240px) rotateX(-110deg)',translate:side*(20+i*3)+'px -25px',rotate:side*82+'deg',scale:'.8'},
        {translate:'0px 1px',rotate:side*16+'deg',scale:'1.04 .91',offset:.47},
        {translate:side*3+'px -7px',rotate:-side*8+'deg',scale:'1',offset:.66},
        {translate:'0px 0px',rotate:'0deg',scale:'1'}
      ],{duration:435,delay,fill:'backwards',easing:'linear',composite:'add'});
      if(i%3===0&&typeof cardAudio!=='undefined'&&cardAudio.voices?.['contact-110'])
        cardAudio.cue('contact-110',{gain:.24,delay:.204+delay/1000,rate:.92+i*.028,pan:(i/(dice.length||1)-.5)*.7});
    }
  }
  $('dice').dataset.thrown=rollKey;
  $('dice').setAttribute('aria-label','굴린 눈 '+game.roll.map(v=>v+1).join(', '));
  $('last').textContent=(storageError?'저장 공간 사용 불가 · ':'')+(online?g.log[0]?.msg||'':game.message);
  const a=$('action');a.hidden=!settled&&(game.turn!==0||game.phase!=='roll');
  if(online)a.hidden=game.phase!=='over'&&!(game.phase==='settled'&&myTurn());
  a.textContent=game.phase==='over'?'최종 순위':settled?'다음 라운드':'주사위 굴리기';
  a.onclick=()=>{if(game.phase==='over'){results();return;}if(online){if(myTurn()&&settled)submitOnline({kind:'next',i:0});return;}if(settled)Vegas.next(game);else Vegas.roll(game);changed();};
  schedule();
}
$('close').onclick=()=>$('modal').close();
$('modal').onclose=schedule;
$('modal').oncancel=e=>{if(!game)e.preventDefault();};
$('guide').onclick=()=>modal('플레이 방법','<button type="button" id="vegasDemo">주사위 배치 시범</button><div id="demoRoll" aria-live="polite"></div><p>남은 주사위를 모두 굴리고 눈 하나를 고르세요. 그 눈이 나온 주사위는 전부 같은 번호 카지노에 놓습니다.</p><p>모두 배치를 마치면 카지노별로 정산합니다. 같은 개수를 놓은 사람은 모두 제외하고, 남은 사람이 개수 순서대로 가장 큰 지폐부터 한 장씩 받습니다.</p><p>예를 들어 주사위 수가 3개, 3개, 1개라면 3개씩 놓은 두 명은 빠지고 1개를 놓은 사람이 가장 큰 지폐를 받습니다.</p><p>4라운드 합계가 가장 크면 우승합니다. 동점이면 지폐가 많은 사람이 앞서고, 장수도 같으면 공동 순위입니다.</p>');
$('setupTop').onclick=setup;
if(roomIdFromUrl()){if(roomIdFromUrl().startsWith('ce000005'))enterOnline(roomIdFromUrl());else location.replace('index.html'+location.search);}else if(game)render();else setup();
