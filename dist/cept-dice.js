// The dice of the table: shaken for as long as the roll button is held, thrown when it is let go, slowly coming to rest
// (dice-kit.js). What they show is always the engine's roll; on a shared screen they shake while a phone holds its key.
const CeptDice=(()=>{
  const looks={ps2:['#74209a','#fff6da'],dc:['#167c8c','#eaffff'],ps1:['#b0561b','#fff1cf'],saga:['#3a2f84','#ffe7b0'],'3ds':['#178078','#f4fffc'],revolt:['#7a2bd0','#ffffff'],begins:['#e6d4ab','#2b2118'],voyage:['#e9d7b4','#362b27']};
  DiceKit.view={box:node=>uprightBox(node),size:()=>tableTurned()?[innerHeight,innerWidth]:[innerWidth,innerHeight],
    home:()=>!tableTurned()?null:room?.pad?padRoot:document.querySelector('main')};
  // The page's own volume. A phone that serves as controller stays silent: the shared screen makes the sound.
  DiceKit.bus={voices:DiceKit.synth.voices,define:(name,recipe)=>DiceKit.synth.define(name,recipe),cue(name,more={}){
    const level=Number($('effectVolume').value)/100;
    if(room?.pad||document.hidden||!$('effectsOn').checked||!level)return;
    DiceKit.synth.cue(name,{...more,gain:(more.gain??1)*level**1.4});
  }};
  const feel=ms=>{if(room?.pad||$('effectsOn').checked)try{navigator.vibrate?.(ms);}catch{}};
  // now: {box, felt, hand, state}. state: 'held', 'free' (let go, the roll is on its way), 'thrown'.
  let now=null,rolls=0;
  // Six words for the six sides: the numbers rolled, then others these dice can show.
  function sides(values,most,zero){
    const words=[...new Set(values)],rest=[];
    for(let n=zero?0:1;n<=(zero?5:most);n++)if(!words.includes(n))rest.push(n);
    while(words.length<6&&rest.length)words.push(...rest.splice(Math.floor(Math.random()*rest.length),1));
    for(let i=0;words.length<6;i++)words.push(words[i]);
    const [ink,dots]=looks[s?.newVoyage?'voyage':C.edition]||looks.ps2;
    DiceKit.colors([{ink,dots,marks:words}]);
    return words;
  }
  function open(){
    close();
    const box=el('div',null,'cept-dice'),felt=el('div',null,'cept-dice-felt');box.setAttribute('aria-hidden','true');
    box.append(felt);(room?.pad?padRoot:viewport).append(box);
    if(!room?.pad)$('game').classList.add('spinning');
    return now={box,felt,hand:null,state:'held',power:0};
  }
  const edge=felt=>Math.round(Math.max(40,Math.min(88,felt.clientHeight*.62,felt.clientWidth/4)));
  function hold(loud=true){
    if(now)return now;
    const p=s.players[s.turn],zero=C.edition==='revolt',fixed=p.word!=null||p.status==='bind'||p.status==='sagafloat'||!!s.fixed;
    sides([],s.dieSides||C.board(s).die||6,zero);
    const mine=open();
    mine.hand=DiceKit.hand((fixed?1:zero?2:1)+(s.fly?1:0),0,edge(mine.felt)+'px');mine.felt.append(mine.hand);
    mine.hint=el('span',room?.table?p.name:'손을 떼면 굴러갑니다','cept-dice-hint');mine.box.append(mine.hint);
    DiceKit.shake(mine.hand,loud);
    if(!room?.table){feel(14);mine.pulse=setInterval(()=>feel(12),130);}
    return mine;
  }
  // Let go: they go on shaking until the engine has rolled. Nothing may come of it (a lost line), then they are put away.
  function free(power=0){
    if(now?.state!=='held')return;
    const mine=now;mine.state='free';mine.power=power;mine.hint?.remove();
    mine.late=setTimeout(()=>{if(now===mine&&mine.state==='free')drop();},9000);
  }
  function close(){
    const was=now;now=null;
    if(!was)return;
    clearInterval(was.pulse);clearTimeout(was.late);
    DiceKit.rest();DiceKit.cut();was.box.remove();$('game').classList.remove('spinning');
  }
  // Put down again without a roll: what stepped aside for the throw comes back.
  function drop(){if(!now||now.state==='thrown')return;close();$('game').classList.remove('deciding');}
  // How long they roll; a little longer after a long shake. The shared screen is watched from across the room and takes
  // longer, and the phone asks for that same time.
  const time=(seat,brief=false,table=!!room?.table,pace=paceFactor)=>{
    if(brief)return 520;
    const own=!C.isComputer(s,seat);
    return Math.round((table?(own?1700:1150):own?1250:850)*pace*(fastPlay&&!room?.pad?.8:1)*(1+(table?0:.2*(now?.power||0))));
  };
  const linger=brief=>brief?260:fastPlay?380:paced(460);
  // Shows a roll of the engine; resolves when the dice lie still.
  function roll(event,ms){
    const from=now?.hand?[...now.hand.querySelectorAll('.vd')].map(uprightBox):null,mine=now||open();
    clearInterval(mine.pulse);clearTimeout(mine.late);mine.state='thrown';mine.hint?.remove();
    const words=sides(event.faces,event.sides||6,event.zeroBased),felt=mine.felt,size=edge(felt);DiceKit.rest();
    const spots=DiceKit.lay(felt,{values:event.faces.map(v=>words.indexOf(v)+1),player:0,key:'roll'+ ++rolls,max:size});
    const result=el('span','이동 '+event.label+'칸','roll-result'),settle=()=>{if(now!==mine)return;felt.classList.remove('rolling');mine.box.classList.add('settled');};
    mine.box.append(result);
    if(calmMotion()||document.hidden){settle();return Promise.resolve();}
    felt.classList.add('rolling');
    const seat=room?.pad?null:matchHud.querySelector('[data-hud-seat="'+s.turn+'"]');
    return DiceKit.roll({spots,area:uprightBox(room?.pad?mine.box:viewport),from:from||(seat?uprightBox(seat):null),ms}).done.then(()=>{if(now===mine&&!room?.table)feel(30);settle();});
  }
  // The roll in a new state. Where the land arrived at had something to show in the same move, only the number is left.
  function rollOf(state,seen){
    const event=state.mapEffect;
    if(event?.type==='roll'&&event.sequence!==seen)return event;
    const total=state.die,revolt=C.edition==='revolt';if(!total)return null;
    const first=Math.max(0,Math.min(5,Math.round(total/2)));
    return {type:'roll',sequence:seen,label:String(total),tile:state.players[state.turn].pos,source:state.players[state.turn].pos,sides:revolt?6:Math.max(6,state.dieSides||C.board(state).die||6),
      zeroBased:revolt,faces:revolt?(state.rollSum===0?[0,0]:total>10?[5,5,total-10]:[first,total-first]):[total]};
  }
  return {hold,free,drop,close,roll,rollOf,time,linger,get busy(){return !!now;},get held(){return now?.state==='held';},// The shared screen hears of the letting go only by the roll itself.
    get waiting(){return now?.state==='free'||now?.state==='held'&&!!room?.table;}};
})();
