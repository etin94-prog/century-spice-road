'use strict';
// TV mode of Las Vegas, inside the game's own page. It runs in a frame of
//   board-tv.html (?tv)  - the shared screen: it plays every move, throws the dice and shows won bills face down, or
//   tv-pad.html   (?pad) - one player's phone: roll, choose which number goes to its casino, and look at the own bills.
// Rules are vegas-engine.js, drawing is vegas-view.js. Opened as an ordinary page this file does nothing.
const VegasTable=(()=>{
  if(!MODE)return null;
  const root=document.documentElement,tv=MODE==='tv',fastPage=new URLSearchParams(location.search).has('fast');
  root.dataset[MODE]='';
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
  let plan=null,count=0,live=false,stand=-1,latest='';
  const human=i=>i>=0&&i<plan.phones,over=()=>game?.phase==='over',settled=()=>['settled','over'].includes(game?.phase);
  const actor=()=>!game||settled()?-1:game.turn;
  const emit=()=>{api.onStatus?.(status());};

  // ---- What a seat may know: the number of the others' bills, never their worth, and nothing of the bills to come --------
  function redact(seat){
    const s=structuredClone(game);
    s.deck=[];
    if(!over())s.players.forEach((p,i)=>{if(i!==seat)p.bills=p.bills.map(()=>0);});
    return s;
  }
  const views=()=>Array.from({length:plan.phones},(_,seat)=>({s:redact(seat),plan:{names:plan.names,phones:plan.phones,seat,count},latest}));

  // ---- The shared screen ------------------------------------------------------------------------------------------------
  function begin(next,saved){
    plan=next;tableNames=plan.names;count=saved?.count||0;stand=-1;latest='';
    if(saved)game=saved.game;
    else{game=Vegas.start(Array(plan.total-1).fill(plan.level));game.players.forEach((p,i)=>{p.level=human(i)?null:plan.level;});}
    VegasDice.cut();delete $('dice').dataset.thrown;lastPhase=null;payEnd=0;rolling=false;
    document.getElementById('finale')?.remove();
    live=true;render();
  }
  // 'r' rolls, 'p0'-'p5' puts all dice of that number on its casino, 'n' deals the next round.
  function legal(move){
    // A phone may answer as soon as the dice lie, while they still glide to the tray.
    if(!game||rolling&&performance.now()<stillAt-60)return false;
    if(move==='r')return game.phase==='roll';
    return /^p[0-5]$/.test(move)&&game.phase==='place'&&game.roll.includes(Number(move[1]));
  }
  function play(move){
    if(move==='n')Vegas.next(game);
    else if(move==='r')Vegas.roll(game);
    else{
      const face=Number(move[1]),who=game.turn,n=game.roll.filter(v=>v===face).length;
      Vegas.place(game,face);stand=-1;
      game.message=latest=plan.names[who]+' · 카지노 '+(face+1)+'에 '+n+'개';
    }
    count++;render();api.onChange?.();
    return true;
  }
  function schedule(){
    if(!tv||!live||over())return;
    const fast=api.fast,turn=game.turn;
    if(game.phase==='settled')timer=setTimeout(()=>play('n'),fast?20:Math.max(0,payEnd-performance.now())+Math.max(3200,GameSpeed.ms(2600)));
    else if(!human(turn)||stand===turn)timer=setTimeout(step,fast?10:GameSpeed.ms(game.phase==='roll'?420:750));
  }
  function step(){
    if(rolling||settled())return false;
    return play(game.phase==='roll'?'r':'p'+Vegas.choose(game));
  }
  const calm=()=>performance.now()>=payEnd;
  function drawn(){
    emit();
    $('status').textContent=settled()?(over()?'대국 종료':'라운드 정산 · 잠시 뒤 다음 라운드'):rolling?'':human(game.turn)?(game.phase==='roll'?'폰에서 굴려 주세요':'폰에서 놓을 눈을 골라 주세요'):'';
    $('table').style.setProperty('--turn-seat',settled()?'transparent':colors[game.turn]);
    if(over()&&!document.getElementById('finale'))setTimeout(()=>{if(over())finale();},api.fast?0:Math.max(0,payEnd-performance.now())+900);
  }

  // ---- The end, on every screen: all bills are turned over ----------------------------------------------------------------
  function bill(value){
    const b=vegasPicture('note-'+value,'','padBill');
    b.append(el('b','',money(value)));b.setAttribute('role','img');b.setAttribute('aria-label',money(value));
    return b;
  }
  const rated=()=>{const rows=Vegas.ranking(game);return rows.map(r=>({...r,rank:1+rows.findIndex(x=>x.cash===r.cash&&x.notes===r.notes)}));};
  function finale(){
    if(document.getElementById('finale'))return;
    const box=el('section');box.id='finale';box.setAttribute('aria-label','최종 순위');
    const rows=rated(),list=el('ol');
    box.append(el('h2','',rows.filter(r=>r.rank===1).map(r=>name(r.i)).join(', ')+' 우승'));
    for(const r of rows){
      const li=el('li',r.rank===1?'first':''),fan=el('span','fan');
      li.style.setProperty('--seat',colors[r.i]);
      fan.append(...game.players[r.i].bills.slice().sort((a,b)=>b-a).map(bill));
      li.append(el('b','rank',r.rank+'위'),el('strong','',name(r.i)),fan,el('em','',money(r.cash)));
      list.append(li);
    }
    const mine=tv||plan.seat===0,again=el('button','',mine?'같은 멤버로 한 번 더':plan.names[0]+' 님이 다시 시작할 수 있습니다');
    again.id='again';again.type='button';again.disabled=!mine;
    again.onclick=()=>tv?api.onAgain?.():send({again:true},again);
    box.append(list,again);document.body.append(box);
  }

  // ---- The phone --------------------------------------------------------------------------------------------------------
  let pad,sending=false,seen='',known=null;
  async function send(message,key){
    if(sending||!api.send)return false;
    sending=true;root.dataset.sending='';
    if(key)key.classList.add('sent');
    const done=await api.send(message);
    // A choice the TV took is answered with a new view, which draws this page again.
    if(!done){sending=false;delete root.dataset.sending;VegasDice.rest();drawPad();}
    return done;
  }
  function show(view){
    plan={...view.plan};game=view.s;tableNames=plan.names;count=plan.count;latest=view.latest||'';
    sending=false;delete root.dataset.sending;
    VegasDice.rest();
    drawPad();
    if(over())finale();else document.getElementById('finale')?.remove();
    emit();
  }
  const ready=()=>!sending&&actor()===plan?.seat&&game.phase==='roll';
  function drawPad(){
    const me=plan.seat,mine=actor()===me,bills=game.players[me].bills,stamp=game.round+'/'+game.phase+'/'+game.turn+'/'+game.roll.join('')+'/'+count;
    if(!pad){
      pad=el('section');pad.id='vegasPad';document.body.append(pad);
      holdToShake(pad,ready,()=>pad.querySelector('.vdHand'),()=>send({a:'r'},pad.querySelector('.rollKey')),false);
      // The phone's own settings say whether it buzzes and sounds (tv-pad-options.js).
      setInterval(()=>{if(VegasDice.shaking&&pad.querySelector('.held'))parent.TvPadOptions?.feel('tap','tick');},130);
    }
    pad.style.setProperty('--seat',colors[me]);
    // My bills, face up only here. New ones are marked until the next round starts.
    const purse=el('section','padMoney'),top=el('header'),notes=el('div','padBills');
    top.append(el('h2','','내 지폐 '+bills.length+'장'),el('strong','',money(Vegas.total(bills))));
    const won=settled()?game.casinos.flatMap(c=>c.winners.map((seat,j)=>seat===me?c.notes[j]:0)).filter(Boolean):[],fresh=won.slice();
    for(const value of bills.slice().sort((a,b)=>b-a)){
      const b=bill(value),k=fresh.indexOf(value);
      if(k>=0){fresh.splice(k,1);b.classList.add('new');}
      notes.append(b);
    }
    if(!bills.length)notes.append(el('p','','라운드가 끝나면 받은 지폐가 여기에 공개됩니다. TV에는 뒷면만 보입니다.'));
    purse.append(top,notes);
    const act=el('section','padAct');
    if(settled()){
      act.append(el('h2','',won.length?'이번 라운드에 '+money(Vegas.total(won))+' 받았습니다':'이번 라운드에는 받은 지폐가 없습니다'));
      if(!over())act.append(el('p','','TV에서 곧 다음 라운드를 시작합니다.'));
    }else if(mine&&game.phase==='roll'){
      const key=el('button','padRoll rollKey','주사위 굴리기');key.type='button';
      key.append(el('small','','꾹 눌러 흔들고, 손을 떼면 TV에서 굴러갑니다'));
      key.onclick=()=>{if(ready()){VegasDice.shake(pad.querySelector('.vdHand'),false);send({a:'r'},key);}};
      act.append(VegasDice.hand(game.players[me].left,me,'var(--hand-die)'),key);
    }else if(mine){
      act.append(el('h2','','몇 번 카지노에 놓을까요?'));
      const keys=el('div','padPicks'),faces=[...new Set(game.roll)].sort();
      keys.dataset.n=faces.length;
      for(const face of faces){
        const n=game.roll.filter(v=>v===face).length,key=el('button','padPick'),dice=el('span','dice'),c=game.casinos[face];
        key.type='button';key.dataset.face=face;
        dice.append(...Array.from({length:n},()=>VegasDice.die(face+1,me)));
        key.append(el('b','no',face+1),dice,el('span','prize',c.notes.map(v=>money(v)).join(' · ')),el('small','',outlook(face).replace('배치 후 ','놓으면 ')));
        key.setAttribute('aria-label',(face+1)+'번 눈 '+n+'개를 카지노 '+(face+1)+'에 놓기. '+outlook(face));
        key.onclick=()=>send({a:'p'+face},key);
        keys.append(key);
      }
      act.append(keys);
      // The dice come to rest here as well, once for every roll.
      if(known!==null&&seen!==stamp&&!stillMotion())keys.querySelectorAll('.cube').forEach((cube,i)=>{
        const n=Number(cube.closest('.vd').dataset.value);
        cube.animate([{transform:VegasDice.facing(n,-420,i%2?310:-310)},{transform:VegasDice.facing(n)}],{duration:360+i*35,easing:'cubic-bezier(.2,.6,.3,1)'});
      });
    }else act.append(el('h2','',name(game.turn)+' 차례'),el('p','',game.phase==='roll'?'TV에서 주사위를 굴립니다.':'놓을 눈을 고르고 있습니다.'));
    const others=el('footer','padSeats');
    game.players.forEach((p,i)=>{
      const e=el('span',(i===game.turn&&!settled()?'on':'')+(i===me?' me':''));
      e.style.setProperty('--seat',colors[i]);
      e.append(el('b','',name(i)),el('small','','주사위 '+p.left),el('small','','지폐 '+p.bills.length));
      others.append(e);
    });
    pad.replaceChildren(purse,act,others);
    seen=known=stamp;
  }

  function status(){
    const at=actor(),me=tv?-2:plan?.seat;
    return {actor:at,over:over(),mine:at>=0&&at===me,turn:over()?'대국 종료':at<0?'라운드 정산':at===me?'내 차례':name(at)+' 차례',round:game?game.round+' / 4 라운드':'',latest:rolling?'주사위를 굴리는 중':latest};
  }
  const api=window.BoardTv={
    mode:MODE,game:'vegas',fast:fastPage,begin,views,actor,over,status,
    endMotion(){VegasDice.cut();},moving:()=>rolling||!calm(),
    sound(){$('cardAudioSettings').click();},
    // The phones hear of a roll when the dice lie still, and of the money when it has arrived.
    hold:()=>api.fast?0:Math.max(0,(rolling?stillAt:0)-performance.now(),payEnd-performance.now()),
    get count(){return count;},get plan(){return plan;},
    save:()=>JSON.stringify({plan,s:{game,count}}),
    act:(seat,move)=>seat===actor()&&legal(move)&&play(move),
    refresh:()=>false,
    // For a phone that has gone away: the rest of this turn.
    async auto(){if(rolling||settled())return;stand=game.turn;step();},
    stop(){live=false;clearTimeout(timer);VegasDice.cut();},
    show,won:seat=>rated().some(r=>r.i===seat&&r.rank===1),unlock(){},
    get test(){return {legal,redact,get game(){return game;},get rolling(){return rolling;}};},
  };
  if(!tv){cardAudio.cue=()=>false;cardAudio.buzz=()=>{};}
  // game-bgm.js, loaded after this file, puts its own unlock here; the dice need the effects as well.
  else addEventListener('load',()=>{const music=api.unlock;api.unlock=()=>{music?.();cardAudio.warm?.();};});
  return {schedule,drawn,get fast(){return !!api.fast;}};
})();
