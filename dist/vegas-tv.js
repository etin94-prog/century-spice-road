'use strict';
// TV mode of Las Vegas, inside the game's own page. It runs in a frame of
//   board-tv.html (?tv)  - the shared screen: it plays every move, throws the dice and shows won bills face down, or
//   tv-pad.html   (?pad) - one player's phone: the own dice and bills, roll, and choose which number goes to its casino.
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
  const views=()=>Array.from({length:plan.phones},(_,seat)=>({s:redact(seat),plan:{names:plan.names,phones:plan.phones,seat,count},latest,
    // How long the dice still roll here: the phone of this turn lets its own ones stop with them.
    still:rolling?Math.max(0,Math.round(stillAt-performance.now())):0}));

  // ---- The shared screen ------------------------------------------------------------------------------------------------
  function begin(next,saved){
    plan=next;tableNames=plan.names;count=saved?.count||0;stand=-1;latest='';
    if(saved)game=saved.game;
    else{game=Vegas.start(Array(plan.total-1).fill(plan.level));game.players.forEach((p,i)=>{p.level=human(i)?null:plan.level;});}
    VegasDice.cut();stopChoice();delete $('dice').dataset.thrown;lastPhase=counted=null;payEnd=moveEnd=0;rolling=false;VegasPay.end();
    document.getElementById('finale')?.remove();
    live=true;game.players.forEach((_,i)=>VegasDice.paint(i));render();
  }
  // 'r' rolls, 'p0'-'p5' puts all dice of that number on its casino, 'n' deals the next round.
  function legal(move){
    if(!game||choosing||rolling&&performance.now()<stillAt-60)return false;
    if(move==='r')return game.phase==='roll';
    return /^p[0-5]$/.test(move)&&game.phase==='place'&&game.roll.includes(Number(move[1]));
  }
  function play(move){
    if(move[0]==='p'){
      const face=Number(move[1]),who=game.turn,n=game.roll.filter(v=>v===face).length,go=()=>{Vegas.place(game,face);game.message=latest;made();};
      // The phone answers the moment its own dice lie; ours lie at the latest now.
      if(rolling)VegasDice.cut(),rolling=false,render();
      stand=-1;latest=plan.names[who]+' · '+(face+1)+'번 '+n+'개';
      if(api.fast)go();
      else if(!choose(face,go,Math.max(500,GameSpeed.ms(800))))return false;
      else emit();
      return true;
    }
    if(move==='n')Vegas.next(game);else Vegas.roll(game);
    made();
    return true;
  }
  function made(){count++;render();api.onChange?.();}
  function schedule(){
    if(!tv||!live||over())return;
    const fast=api.fast,turn=game.turn;
    if(game.phase==='settled')timer=setTimeout(()=>play('n'),fast?20:Math.max(0,payEnd-performance.now(),moveEnd-performance.now())+Math.max(2200,GameSpeed.ms(1500)));
    else if(!human(turn)||stand===turn)timer=setTimeout(step,fast?10:Math.max(0,moveEnd-performance.now())+GameSpeed.ms(game.phase==='roll'?250:400));
  }
  function step(){
    if(rolling||choosing||settled())return false;
    return play(game.phase==='roll'?'r':'p'+Vegas.choose(game));
  }
  const calm=()=>performance.now()>=Math.max(payEnd,moveEnd)&&!choosing;
  function drawn(){
    emit();
    $('status').textContent=settled()?(over()?'대국 종료':'라운드 정산 · 잠시 뒤 다음 라운드'):rolling||choosing?'':human(game.turn)?(game.phase==='roll'?'폰에서 굴려 주세요':'폰에서 놓을 눈을 골라 주세요'):'';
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
  // Left (or above): my dice as they are, in the hand or where they stopped, and my bills. Right (or below): what to do.
  let pad,sending=false,stage='',known=null,still=0,picking=false,landing=false,paying=false;
  async function send(message,key,quiet){
    if(sending||!api.send)return false;
    sending=true;root.dataset.sending='';
    if(key)key.classList.add('sent');
    const done=await api.send(message,quiet);
    // A choice the TV took is answered with a new view, which draws this page again.
    if(!done){sending=false;delete root.dataset.sending;VegasDice.rest();VegasDice.mark(pad.felt,0);drawPad();}
    return done;
  }
  // While the key is held the dice shake on the shared screen as well. It answers that news with the same view again, and
  // only then can the roll follow: a room takes one request at a time.
  let grip=null;
  function hold(){
    const mine=grip={sent:false,open:true,end:''};
    mine.timer=setTimeout(async()=>{mine.sent=true;mine.open=false;if(!(await api.send({shake:1},true))&&grip===mine)answered();},160);
  }
  function release(end){
    if(!grip)return;
    clearTimeout(grip.timer);grip.end=end;
    if(grip.open)letGo();else grip.late=setTimeout(answered,2500); // no answer: try all the same
  }
  function letGo(){
    const {end,sent,late}=grip;
    clearTimeout(late);grip=null;
    if(end==='roll')send({a:'r'},pad.querySelector('.rollKey'),true);
    else if(sent)api.send({shake:0},true);
  }
  function answered(){if(!grip)return;grip.open=true;if(grip.end)letGo();}
  function show(view){
    if(view.toss&&game){paying=true;picking=false;delete root.dataset.sending;drawAct();return emit();}
    paying=false;
    if(grip&&view.plan.count===count)return answered();
    if(grip){clearTimeout(grip.timer);clearTimeout(grip.late);grip=null;}
    const was=game&&{round:game.round,turn:game.turn,phase:game.phase};
    plan={...view.plan};game=view.s;tableNames=plan.names;count=plan.count;latest=view.latest||'';
    sending=false;delete root.dataset.sending;
    still=was?.phase==='roll'&&was.turn===plan.seat&&was.round===game.round?view.still||0:0;
    drawPad();
    if(over())finale();else document.getElementById('finale')?.remove();
    emit();
  }
  const ready=()=>!sending&&!landing&&!grip?.end&&actor()===plan?.seat&&game.phase==='roll';
  const feel=(...a)=>{if(!api.fast)parent.TvPadOptions?.feel(...a);};
  function drawPad(){
    const me=plan.seat,mine=actor()===me,bills=game.players[me].bills;
    if(!pad){
      pad=el('section');pad.id='vegasPad';
      pad.purse=el('section','padMoney');pad.tray=el('section','padDice');pad.felt=el('div','padFelt');pad.act=el('section','padAct');
      pad.tray.append(el('h2'),pad.felt);pad.append(pad.tray,pad.purse,pad.act);document.body.append(pad);
      holdToShake(pad,ready,()=>pad.querySelector('.vdHand'),()=>release('roll'),{start:hold,drop:()=>release('drop')});
      // A turned phone has another felt: the dice are laid again, without a throw.
      let size='';new ResizeObserver(()=>{const at=pad.felt.clientWidth+'x'+pad.felt.clientHeight;if(size&&size!==at&&known!==null){const pick=picking;known='';still=0;drawPad();if(pick&&!sending){picking=true;drawAct();}}size=at;}).observe(pad.felt);
      // The phone's own settings say whether it buzzes and sounds (tv-pad-options.js).
      try{VegasDice.bus=parent.Function('return typeof cardAudio==="undefined"?null:cardAudio')();}catch{}
      setInterval(()=>{if(VegasDice.shaking)feel('tap');},130);
    }
    pad.style.setProperty('--seat',colors[me]);
    // My bills, face up only here. New ones are marked until the next round starts.
    const won=settled()?game.casinos.flatMap(c=>c.winners.map((seat,j)=>seat===me?c.notes[j]:0)).filter(Boolean):[],fresh=won.slice();
    const top=el('header'),notes=el('div','padBills');
    top.append(el('h2','','내 지폐 '+bills.length+'장'),el('strong','',money(Vegas.total(bills))));
    for(const value of bills.slice().sort((a,b)=>b-a)){
      const b=bill(value),k=fresh.indexOf(value);
      if(k>=0){fresh.splice(k,1);b.classList.add('new');}
      notes.append(b);
    }
    if(!bills.length)notes.append(el('p','','받은 지폐는 여기에만 앞면으로 보입니다.'));
    pad.purse.replaceChildren(top,notes);
    // My dice. They are laid once for every roll and stay as they stopped until they have gone to the casino.
    const now=[game.round,mine?game.phase:'',mine?game.roll.join(''):'',game.players[me].left].join('/');
    pad.tray.querySelector('h2').textContent='내 주사위 '+game.players[me].left+'개';
    if(now!==known){
      const hand=[...pad.felt.querySelectorAll('.vdHand .vd')].map(d=>d.getBoundingClientRect()),first=known===null;
      known=now;picking=false;landing=false;VegasDice.cut();VegasDice.rest();pad.tray.classList.remove('rolling');
      pad.felt.classList.remove('vdFelt');
      if(mine&&game.phase==='place'){
        const spots=VegasDice.lay(pad.felt,{values:game.roll.slice().sort().map(v=>v+1),player:me,key:now,max:84});
        if(!first&&still>250&&!api.fast){
          landing=true;pad.tray.classList.add('rolling');
          const area=pad.tray.getBoundingClientRect(),t=VegasDice.roll({spots,area,from:hand.length===spots.length?hand:area,ms:Math.min(6000,Math.max(900,still)),parent:pad,landed:last=>feel(last?'commit':'tap')});
          t.done.then(()=>{if(known!==now)return;landing=false;pad.tray.classList.remove('rolling');drawAct();});
        }
      }else if(game.players[me].left&&!settled())pad.felt.replaceChildren(VegasDice.hand(game.players[me].left,me,'var(--hand-die)'));
      else pad.felt.replaceChildren();
    }else VegasDice.rest();
    pad.tray.classList.toggle('idle',!mine);
    drawAct();
  }
  function drawAct(){
    const me=plan.seat,mine=actor()===me,act=pad.act,won=settled()?game.casinos.flatMap(c=>c.winners.map((seat,j)=>seat===me?c.notes[j]:0)).filter(Boolean):[];
    stage=paying?'paying':settled()?'settled':!mine?'wait':game.phase==='roll'?'roll':landing?'landing':picking?'pick':'lie';
    pad.dataset.stage=stage;
    act.replaceChildren();
    if(stage==='paying')act.append(el('h2','','TV에서 정산하고 있습니다'),el('p','','카지노를 하나씩 나눕니다. TV를 봐 주세요.'));
    else if(stage==='settled'){
      act.append(el('h2','',won.length?'이번 라운드에 '+money(Vegas.total(won))+' 받았습니다':'이번 라운드에는 받은 지폐가 없습니다'));
      if(!over())act.append(el('p','','TV에서 곧 다음 라운드를 시작합니다.'));
    }else if(stage==='roll'){
      const key=el('button','padRoll rollKey','주사위 굴리기');key.type='button';
      key.append(el('small','','꾹 눌러 흔들고, 손을 떼면 굴러갑니다'));
      key.onclick=()=>{if(ready()){VegasDice.shake(pad.querySelector('.vdHand'));send({a:'r'},key,true);}};
      act.append(key);
    }else if(stage==='landing')act.append(el('h2','','주사위가 굴러갑니다'));
    else if(stage==='lie'){
      const key=el('button','padRoll padChoose','선택하기');key.type='button';
      key.append(el('small','','놓을 주사위를 고릅니다'));
      // The touch that let the dice go must not press this key too, which appears in the same place.
      let pressed=false;key.onpointerdown=()=>{pressed=true;};
      key.onclick=e=>{if(!pressed&&e.detail)return;picking=true;drawAct();};
      act.append(key);
    }else if(stage==='pick'){
      act.append(el('h2','','몇 번 카지노에 놓을까요?'));
      const keys=el('div','padPicks'),faces=[...new Set(game.roll)].sort();
      keys.dataset.n=faces.length;
      for(const face of faces){
        const n=game.roll.filter(v=>v===face).length,key=el('button','padPick'),dice=el('span','dice'),c=game.casinos[face];
        key.type='button';key.dataset.face=face;
        dice.append(...Array.from({length:n},()=>vegasPicture('die-p'+me+'-'+(face+1),glyph[face],'padDie')));
        key.append(el('b','no',face+1),dice,el('span','prize',c.notes.map(v=>money(v)).join(' · ')),el('small','',outlook(face).replace('배치 후 ','놓으면 ')));
        key.setAttribute('aria-label',(face+1)+'번 눈 '+n+'개를 카지노 '+(face+1)+'에 놓기. '+outlook(face));
        key.onclick=()=>{
          if(sending)return;
          VegasDice.mark(pad.felt,face+1);VegasDice.sound('chosen');
          send({a:'p'+face},key,true);feel('commit');
        };
        keys.append(key);
      }
      act.append(keys);
    }else act.append(el('h2','','TV를 봐 주세요'),el('p','','내 차례가 되면 여기에서 굴립니다.'));
  }

  function status(){
    const at=!tv&&paying?-1:actor(),me=tv?-2:plan?.seat;
    return {actor:at,over:over(),mine:at>=0&&at===me,turn:over()?'대국 종료':at<0?'라운드 정산':at===me?'내 차례':name(at)+' 차례',round:game?game.round+' / 4 라운드':'',latest:tv&&rolling?'주사위를 굴리는 중':latest};
  }
  const api=window.BoardTv={
    mode:MODE,game:'vegas',fast:fastPage,begin,views,actor,over,status,
    endMotion(){VegasDice.cut();VegasPay.end();},moving:()=>rolling||!calm(),
    sound(){$('cardAudioSettings').click();},
    // The phones hear of a roll at once (views: still), of the next turn when the dice have arrived, of the money likewise.
    hold:()=>api.fast||rolling?0:Math.max(0,moveEnd-performance.now(),payEnd-performance.now()),
    // The phones hear at once that the casinos are paid now; what came of it follows when the TV has shown it (hold).
    toss(){return settled()&&!api.fast&&payEnd-performance.now()>1500?{pay:1}:null;},
    get count(){return count;},get plan(){return plan;},
    save:()=>JSON.stringify({plan,s:{game,count}}),
    act:(seat,move)=>seat===actor()&&legal(move)&&play(move),
    refresh:()=>false,
    // A phone holds its key down (or has let go beside it): its dice shake in the middle of the table.
    shake(seat,on){
      const hand=document.querySelector('#dice .vdHand');
      clearTimeout(api.late);
      if(!on||api.fast||!live||rolling||!hand||seat!==actor()||game.phase!=='roll')return void VegasDice.rest();
      VegasDice.shake(hand,.55);
      api.late=setTimeout(()=>VegasDice.rest(),30000); // the phone went away with the dice in its hand
    },
    // For a phone that has gone away: the rest of this turn.
    async auto(){if(rolling||choosing||settled())return;stand=game.turn;step();},
    stop(){live=false;clearTimeout(timer);stopChoice();VegasDice.cut();VegasPay.end();},
    show,won:seat=>rated().some(r=>r.i===seat&&r.rank===1),unlock(){},
    get test(){return {legal,redact,get game(){return game;},get rolling(){return rolling;}};},
  };
  if(!tv){cardAudio.cue=()=>false;cardAudio.buzz=()=>{};}
  // game-bgm.js, loaded after this file, puts its own unlock here; the dice need the effects as well.
  else addEventListener('load',()=>{const music=api.unlock;api.unlock=()=>{music?.();cardAudio.warm?.();};});
  return {schedule,drawn,human:i=>!!plan&&human(i),get fast(){return !!api.fast;}};
})();
