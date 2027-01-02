// Playing around one shared screen. The PC that opens the room shows the board (cept-table.html) and takes no seat;
// each phone is a controller: its own hand and everything its cepter may do now. The rules, the choices and the words
// for them are those of the ordinary table, so every decision the game can ask for has a button here.
const padPhases={spell:'주문',roll:'주사위',land:'영지',fork:'갈림길',direction:'방향',attack:'침략 아이템',defend:'방어 아이템',result:'전투 결과',discard:'카드 버리기',sell:'영지 처분',temple:'호부 거래',fortune:'점술관',spellTarget:'주문 대상',secretTarget:'비술 대상',territoryTarget:'능력 대상',teleMove:'이동할 칸',shatter:'파괴할 카드',sacrifice:'추가 비용',foresightCard:'예지',shop:'카드 상점',shrineChoice:'성소',gemStore:'속성석 거래',spellCircle:'마법진',pathSwitch:'분기 스위치',towerTarget:'사령탑 목표',towerDeploy:'사령탑 출전'};
const padHandKinds=['cast','summon','invade','equip','discard','sacrifice'],padLandKinds=['targetLand','secretLand','abilityLand','teleTo','towerTo','sell'];
let padRoot=null,padCard=-1,padPick=null,padOpen='',padPart=null,padCount=1,padKey='',padWaitUntil=0,padTimer=0,padSeenTurn='',padList=false;

// The first battle of a sitting asks the graphics chip for everything it has not drawn yet, and stutters on a large
// screen. While the shared screen waits for its phones, one battle is played there unseen and unheard, so the first
// one that counts finds all of it ready.
let tableWarming=null;
function coolTable(){
  if(!tableWarming?.box)return;
  clearTimeout(tableWarming.timer);tableWarming.box.remove();tableWarming={done:true};
}
function warmTable(){
  if(tableWarming||calmMotion()||document.documentElement.classList.contains('cept-lite'))return;
  const box=el('div',null,'table-warmup');box.inert=true;box.setAttribute('aria-hidden','true');
  // It stands in the same places as on the board, down to their ids, so that the same style rules pick the same letters
  // and sizes; the first of an id, the one the page itself asks for, stays the board's own.
  const frame=el('section'),table=el('div',null,'table'),atlas=el('div',null,'atlas in-battle'),center=el('div');
  frame.id='game';center.id='center';atlas.append(center);table.append(atlas);frame.append(table);box.append(frame);
  frame.style.setProperty('--hud-height','61px');
  const warming=tableWarming={box,timer:0};
  const next=(run,ms)=>{warming.timer=setTimeout(()=>{if(tableWarming===warming)try{run();}catch(error){console.warn(error);coolTable();}},ms);};
  next(()=>{
    const game=C.start(4,0,+$('target').value,$('mapChoice').value,chosenBook(),chosenAiBook(),0,'auto',20);let plays=0,opening=null;
    // A few plays at a time, so the names of those joining still appear at once.
    const search=()=>{
      for(const until=performance.now()+12;performance.now()<until;){
        if(game.phase==='attack'&&game.battle)opening=structuredClone(game);
        if(game.phase==='result'&&game.battle?.strikes?.length>1){
          // The stage as it opens comes first: its plates and forecast are what the opening frame waits for.
          document.body.append(box);if(opening)renderBattle(center,opening);
          next(()=>{renderBattle(center,game);next(coolTable,battleReplayDuration(game.battle)+1500);},opening?1400:0);return;
        }
        if(game.phase==='over'||++plays>1500){coolTable();return;}
        const plan=C.ai(game);if(!plan||!C.play(game,plan))C.play(game,C.choices(game)[0]);
      }
      next(search,30);
    };
    search();
  },1200);
}

// Played alone on a large screen, the same is done behind the lobby from the first press there; the match that
// starts ends it.
document.addEventListener('pointerdown',e=>{
  if(e.isTrusted&&!$('lobby').hidden&&!room&&innerWidth>=900&&matchMedia('(pointer:fine)').matches)warmTable();
},{capture:true,once:true});

function tableLobby(data){
  const waiting=$('roomWait');
  if(data.pad){
    waiting.replaceChildren(el('h2',(data.seat+1)+'번 자리에 앉았습니다'),el('p',data.joined+' / '+data.needed+'명이 모였습니다. 다 모이면 바로 시작합니다.'),el('p','보드는 TV 화면에서 보고, 이 폰으로는 내 카드와 조작을 합니다.','muted'));
    return;
  }
  const url=roomInviteUrl(data.id).href,seats=el('ol',null,'table-seats');
  for(let i=0;i<data.needed;i++){const row=el('li',data.names[i]||'기다리는 중','table-seat'+(data.names[i]?' joined':''));row.style.setProperty('--seat',colors[i]);seats.append(row);}
  const text=el('div',null,'table-join');
  text.append(el('h2','폰으로 참가하세요'),el('p','폰 카메라로 QR 코드를 찍고 이름과 북을 고르면 됩니다.'),seats,el('p',data.joined+' / '+data.needed+'명 · 다 모이면 바로 시작합니다.','table-count'));
  const link=btn('참가 주소 복사',async()=>{try{await navigator.clipboard.writeText(url);link.textContent='복사됨';}catch{link.textContent=url;}});link.dataset.url=url;
  text.append(link);
  waiting.replaceChildren(CepterQR.svg(url),text);
  warmTable();
}

// The roll key of a phone: held, the dice shake here and on the big screen; let go, they are thrown on both. A short
// press is only a roll. While they are in the hand the page is not drawn anew, which would take the key away.
let padTold=0,padShaking=false;
const padRollReady=()=>CeptDice.held||!!room?.pad&&!room.busy&&!CeptDice.busy&&C.actor(s)===room.seat&&padWaitUntil<=Date.now()&&room.choices.some(a=>a[0]==='roll');
function padHoldDice(){padShaking=false;padTold=setTimeout(()=>{padShaking=true;CepterCloudRoom.shake(true);},160);}
function padLetGo(power){
  clearTimeout(padTold);CeptDice.free(power);
  const roll=room.choices.find(a=>a[0]==='roll');if(roll)padAct(roll);else{CeptDice.close();render();}
}
function padKeepDice(){clearTimeout(padTold);if(padShaking)CepterCloudRoom.shake(false);CeptDice.drop();render();}
// On the big screen. The phone may go away with the dice in its hand: they are put down after a while.
let tableGrip=0;
function tableShake(on){
  clearTimeout(tableGrip);
  if(!on){CeptDice.drop();return;}
  // The phone may be ahead of what is still being shown here, such as the card just played: the dice come up after it.
  const until=Date.now()+15000,key=rollKey(),take=()=>{
    if(!room?.table||s.battle||rollKey()!==key||!C.choices(s).some(a=>a[0]==='roll'))return;
    if(activeWalk||mapPlayback||CeptDice.busy){if(Date.now()<until)tableGrip=setTimeout(take,80);return;}
    CeptDice.hold(.55);tableGrip=setTimeout(CeptDice.drop,30000);
  };
  take();
}

// What the big screen is still showing when a new state reaches the phone: a walk or a battle. The next choice waits
// for it, so a quick thumb does not cut short what everyone is watching.
function padArrived(before,after){
  let wait=0;const move=after.lastMove,pace=room.pace||paceFactor;
  // The dice let go here come to rest at the same time as on the big screen.
  const seen=before?.mapEffect?.sequence,roll=before&&(CeptDice.waiting?CeptDice.rollOf(after,seen):after.mapEffect?.type==='roll'&&after.mapEffect.sequence!==seen?after.mapEffect:null);
  const falling=roll?CeptDice.time(before.turn,false,true,pace)+Math.round(460*pace):0;
  if(CeptDice.waiting&&roll)CeptDice.roll(roll,CeptDice.time(before.turn,false,true,pace)).then(()=>setTimeout(CeptDice.close,1100));
  else if(CeptDice.busy)CeptDice.close();
  if(falling)wait=falling;
  if(before&&move&&move.sequence!==before.lastMove?.sequence)wait=(falling||900)+500+Math.max(0,move.path.length-1)*Math.round(340*pace);
  // A creature on its way and a card falling apart are watched to the end as well.
  const shown=after.mapEffect;if(before&&shown&&shown.sequence!==before.mapEffect?.sequence&&(shown.card!=null||shown.type==='march'))wait=Math.max(wait,2300);
  if(after.phase==='result'&&after.battle&&before?.phase!=='result')wait=Math.max(wait,Math.min(12000,battlePlan(after.battle).end));
  padWaitUntil=Math.max(padWaitUntil,Date.now()+wait);
}
function padAct(action){padCard=-1;padPick=null;padOpen='';padPart=null;act(action);}

function padMap(actions){
  const ns='http://www.w3.org/2000/svg',board=C.board(s),make=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
  const points=board.position.map(([x,y])=>board.stage?[x,y*2/3]:[(y-x)*8,(x+y)*4]),half=board.stage?board.half:7;
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),left=Math.min(...xs)-half*1.3,top=Math.min(...ys)-half,width=Math.max(...xs)+half*1.3-left,height=Math.max(...ys)+half*1.2-top;
  const svg=make('svg',{viewBox:[left,top,width,height].join(' '),class:'pad-map'}),at=s.players[room.seat].pos;
  points.forEach(([x,y],n)=>{
    const tile=s.tiles[n],action=actions.find(a=>a[1]===n);
    const g=make('g',{class:'pad-tile'+(action?' open':'')+(padPick&&action===padPick?' chosen':''),'data-type':C.elements[tile.type]?tile.type:'other'});
    g.append(make('polygon',{points:[[x,y-half*.5],[x+half,y],[x,y+half*.5],[x-half,y]].map(p=>p.join()).join(' '),stroke:tile.owner>=0?colors[tile.owner]:'#0b0f16'}));
    const label=make('text',{x,y:y+half*.18,'font-size':half*.52,'text-anchor':'middle'});label.textContent=n+1;g.append(label);
    if(n===at)g.append(make('circle',{cx:x,cy:y-half*.55,r:half*.2,fill:colors[room.seat],stroke:'#fff','stroke-width':half*.06}));
    if(action)g.addEventListener('click',()=>{padPick=action;render();});
    svg.append(g);
  });
  return svg;
}

function padButton(action,p,text){
  const button=btn('',()=>{if(action[0]!=='roll')padAct(action);else if(!CeptDice.busy&&!room.busy){CeptDice.hold();padLetGo(0);}},'pad-action'+(['roll','continue'].includes(action[0])?' primary':''));button.dataset.action=action[0];
  button.append(el('b',text||opts(action,p)));
  const note=decisionText(action,p);if(note)button.append(el('small',note));
  return button;
}
function padRoute(action,p,way){
  const shown=routeOption(action,way),button=btn('',()=>padAct(action),'pad-action route');
  button.dataset.action=action[0];button.append(el('b',way+'번 방향'),el('small',shown.querySelector('span')?.textContent||opts(action,p)));
  return button;
}
// Symbols and gems come in up to fifty of each kind, and a cepter with many lands has dozens of commands: first what
// it is about, then how many or what to do with it.
const padTrades=['buySymbol','sellSymbol','liquidate','buyGem','sellGem','stealGem'];
const padPartOf=([kind,x,,seller])=>kind==='stealGem'?x+'/'+seller:String(x);
function padParts(kind,group,p){
  const parts=new Map();for(const a of group){const key=padPartOf(a);if(!parts.has(key))parts.set(key,[]);parts.get(key).push(a);}
  const trade=padTrades.includes(kind);
  if(!trade&&(!['level','element','exchange','transfer'].includes(kind)||group.length<=8||parts.size<2))return null;
  const unit=C.board(s).gemStore?'개':'장',out=[];
  if(parts.size===1&&padPart==null)padPart=parts.keys().next().value;
  for(const [key,actions] of parts){
    // One being picked, the others step aside; a second tap brings them back.
    if(padPart!=null&&padPart!==key)continue;
    const [,x,,seller]=actions[0],open=padPart===key,t=s.tiles[x];
    const head=btn('',()=>{padPart=open?null:key;padCount=1;render();},'pad-action part');head.dataset.part=key;head.setAttribute('aria-expanded',String(open));
    if(trade)head.append(el('b',(open?'‹ ':'')+symbolLabel(x)+(kind==='stealGem'?' · '+s.players[seller].name:'')),el('small',unit+'당 '+(kind==='stealGem'?C.gemUnitPrice(s,kind,x):s.prices[x])+'G · 보유 '+p.symbols[x]+unit));
    else head.append(el('b',(open?'‹ ':'')+(x+1)+'번 · '+(C.elements[t.type]||t.type)+' Lv.'+t.level),el('small',(t.unit?C.cards[t.unit.id].name+' · ':'')+actions.length+'가지'));
    out.push(head);
    if(!open)continue;
    if(!trade){out.push(...actions.map(a=>padButton(a,p)));continue;}
    const counts=actions.map(a=>a[2]),most=Math.max(...counts);padCount=Math.min(most,Math.max(1,padCount));
    const action=actions.find(a=>a[2]===padCount),row=el('div',null,'pad-count'),buys=['buySymbol','buyGem','stealGem'].includes(kind);
    const step=(text,to,name)=>{const b=btn(text,()=>{padCount=to;render();});b.setAttribute('aria-label',name);b.disabled=to<1||to>most||to===padCount;return b;};
    row.append(step('−',padCount-1,'하나 줄이기'),el('output',padCount+unit),step('+',padCount+1,'하나 늘리기'),step('최대 '+most,most,'최대 수량'));
    const cost=kind.endsWith('Gem')?C.gemQuote(s,action).cost:(buys?1:-1)*padCount*s.prices[x];
    const confirm=btn('',()=>padAct(action),'pad-action primary');confirm.dataset.action=kind;
    confirm.append(el('b',padCount+unit+' '+(buys?'사기':'팔기')+' · '+Math.abs(cost)+'G'),el('small','거래 후 마력 '+(p.cash-cost)+'G'));
    out.push(row,confirm);
  }
  return out;
}
function padGroup(kind,group,p){
  const box=el('section',null,'pad-group'),title=kind==='buyCard'?'카드 구매':kind==='liquidate'&&C.board(s).gemStore?'속성석 처분':labels[kind]||kind;
  if(kind==='route'||kind==='direction'){box.append(...group.map((a,n)=>padRoute(a,p,n+1)));return box;}
  if(group.length===1&&actionCard(group[0],p)==null&&!padTrades.includes(kind)){
    const [only]=group;box.append(padButton(only,p,only.length>1?title+' · '+opts(only,p):title));return box;
  }
  // Long lists stay folded under one button until asked for.
  const long=group.length>4&&kind!=='breakCard'||padTrades.includes(kind),open=!long||padOpen===kind;
  if(long){
    const head=btn('',()=>{padOpen=open?'':kind;padPart=null;padCount=1;render();},'pad-action fold');head.dataset.open=kind;head.setAttribute('aria-expanded',String(open));
    head.append(el('b',title),el('small',open?'접기':padTrades.includes(kind)?'종류와 수량 고르기':group.length+'가지 중에서 고르기'));box.append(head);
  }else box.append(el('h3',title));
  const parts=open&&padParts(kind,group,p);
  if(parts)box.append(...parts);
  else if(open)for(const action of group){
    const id=actionCard(action,p),button=padButton(action,p,kind==='buyCard'?C.cards[id].name+' · '+C.shopCost(id)+'G':'');
    if(kind==='targetPlayer'&&s.players[action[1]]&&action[1]!==room.seat&&!padHidden(action[1])){
      // Who is chosen depends on what they hold.
      const held=el('span',null,'pad-held');held.append(...s.players[action[1]].hand.map(card=>cardSeal(card)));button.append(held);
    }
    if(id!=null){button.prepend(cardSeal(id));button.classList.add('pictured');const info=summaryOf(id);if(info&&!button.querySelector('small'))button.append(el('small',info));}
    box.append(button);
  }
  return box;
}
function summaryOf(id){const c=C.cards[id];return c.kind==='creature'?stats(c)+' · '+(localAbility(c)||''):cardSummary(c)||'';}

// What the choice at hand is about: who fights whom and on what land, or the land stood on and who holds it.
function padSituation(p){
  const b=s.battle;
  if(b){
    const tile=s.tiles[b.at],guard=b.guard??tile.unit?.id;if(guard==null)return null;
    const invader=s.tiles[b.from]?.unit??b.invUnit,box=el('section',null,'pad-situation pad-duel'),defending=(b.defenderSeat??tile.owner)===room.seat;
    const one=(id,unit,hp,own,holder)=>{const c=C.cards[id],n=el('span',null,own?'mine':'');n.style.setProperty('--owner',colors[holder]||'#8794ad');n.append(cardSeal(id));const words=el('span');words.append(el('b',c.name),el('small','ST '+(unit?.st??c.st)+' · HP '+(hp??unit?.hp??c.hp)));n.append(words);return n;};
    const sides=[one(b.inv,invader,b.invHP,!defending,b.attackerSeat??s.turn),one(guard,tile.unit,b.guardHP,defending,b.defenderSeat??tile.owner)];
    const land=el('p',null,'pad-ground');land.dataset.element=typeof tile.type==='number'?tile.type:'other';
    let ground=0;try{ground=C.battleGround(s,b)?.hp||0;}catch{}
    const links=C.chain(s,tile);
    land.append(el('i',C.elements[tile.type]||tile.type,'land-element'),el('span',[(b.at+1)+'번 영지 Lv.'+tile.level,links>1?links+'연쇄':'',ground?'방어 HP +'+ground:''].filter(Boolean).join(' · ')));
    box.append(sides[0],el('i','⚔','pad-versus'),sides[1],land);box.setAttribute('aria-label',(defending?'방어 ':'침략 ')+box.textContent);
    return box;
  }
  if(s.phase!=='land')return null;
  const box=landCard(p.pos,room.seat);box.classList.add('pad-situation');return box;
}

// The hands lie open, as on the original's table: every cepter's cards can be read here at any time.
let padRival=-1,padRivalCard=-1;
function padHidden(i){return s.phase==='defend'&&i===(s.battle?.attackerSeat??s.turn);}
function padSeen(i,breakable){
  const q=s.players[i],row=el('div',null,'pad-seen');
  if(padHidden(i)){row.append(el('p','방어가 끝날 때까지 침략자의 손패는 볼 수 없습니다.','pad-hint'));return row;}
  if(!q.hand.length){row.append(el('p','손패가 없습니다.','pad-hint'));return row;}
  q.hand.forEach((id,j)=>{
    const c=C.cards[id],card=btn('',()=>{padRival=i;padRivalCard=padRivalCard===j?-1:j;render();},'pad-seen-card'+(breakable&&!breakable.has(j)?' safe':'')+(padRival===i&&padRivalCard===j?' active':''));
    card.append(cardSeal(id),el('b',c.name));card.setAttribute('aria-label',q.name+' '+c.name);row.append(card);
  });
  return row;
}
function padRivals(){
  const mine=room.seat,others=s.players.map((_,i)=>i).filter(i=>i!==mine),q=s.players[padRival],sheet=el('section',null,'pad-rivals');sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','상대 손패');
  const tabs=el('div',null,'pad-rival-tabs');
  for(const i of others){const tab=btn('',()=>{padRival=i;padRivalCard=-1;render();},i===padRival?'chosen':'');tab.style.setProperty('--owner',colors[i]);tab.append(el('b',s.players[i].name),el('small',padHidden(i)?'비공개':s.players[i].hand.length+'장'));tab.setAttribute('aria-pressed',String(i===padRival));tabs.append(tab);}
  const close=btn('닫기',()=>{padRival=-1;padRivalCard=-1;render();},'pad-close');
  const body=el('div',null,'pad-rival-body');
  body.append(el('p','마력 '+q.cash+'G · 총 '+C.total(s,padRival)+'G · 영지 '+s.tiles.filter(t=>t.owner===padRival).length+'곳','pad-hint'));
  const id=padHidden(padRival)?null:q.hand[padRivalCard];
  if(id!=null){
    const c=C.cards[id],card=el('section',null,'pad-card-sheet'),words=el('div');
    words.append(el('strong',c.name),cardInfo(c,q,true),el('p',c.kind==='creature'?localAbility(c)||c.catalog?.ability||'':cardSummary(c)));
    card.append(cardSeal(id),words);body.append(card);
  }
  body.append(padSeen(padRival));sheet.append(tabs,body,close);return sheet;
}

// Wide and low: a phone held sideways, or one whose browser cannot turn the page and has it drawn turned instead.
function padShape(){
  if(!padRoot)return;
  const turned=tableTurned();
  padRoot.classList.toggle('turned',turned);
  padRoot.classList.toggle('across',turned||innerWidth>innerHeight&&innerHeight<=520);
}
addEventListener('resize',padShape);
new MutationObserver(padShape).observe(document.documentElement,{attributes:true,attributeFilter:['class']});

function paintPad(){
  clearTimeout(padTimer);
  if(CeptDice.held&&padRoot&&padKey===[room.revision,s.phase,C.actor(s)].join(':'))return;
  const mine=room.seat,p=s.players[mine],actor=C.actor(s),over=s.phase==='over',my=!over&&actor===mine;
  if(!padRoot){
    padRoot=el('div',null,'pad');padRoot.id='pad';document.body.append(padRoot);document.body.classList.add('cept-pad');
    DiceKit.holdToShake(padRoot,padRollReady,()=>CeptDice.hold().hand,padLetGo,{start:padHoldDice,drop:padKeepDice,keys:'.pad-action[data-action=roll]'});
    // The big screen makes the sound.
    $('musicOn').checked=$('effectsOn').checked=false;setLevels();audio.pause();
    $('notice').textContent='';
  }
  padRoot.style.setProperty('--seat',colors[mine]);
  const key=[room.revision,s.phase,actor].join(':');
  if(padKey!==key){padKey=key;padCard=-1;padPick=null;padOpen='';padPart=null;padList=false;}
  const left=padWaitUntil-Date.now(),watching=left>0&&!over,ready=my&&!room.busy&&!watching;
  if(watching)padTimer=setTimeout(render,left+20);
  const choices=ready?room.choices:[],scroll=padRoot.querySelector('.pad-body')?.scrollTop||0,listed=padRoot.querySelector('.pad-commands')?.scrollTop||0,same=padRoot.dataset.list===key+padOpen+'/'+padPart;
  const turn=s.round+':'+s.turn+':'+actor+':'+(s.battle?1:0);
  if(ready&&padSeenTurn!==turn){padSeenTurn=turn;try{navigator.vibrate?.(120);}catch{}}

  const head=el('header',null,'pad-head'+(ready?' my-turn':'')),wealth=C.total(s,mine);
  const who=el('div');who.append(el('b',p.name),el('span','마력 '+p.cash+'G'),el('span','총 '+wealth+' / '+s.target+'G'),el('span',(1+s.players.filter((_,k)=>C.total(s,k)>wealth).length)+'위'));
  const state=el('p',over?winLabel():watching?'TV를 보세요':room.busy?'보내는 중':my?(s.battle&&s.turn!==mine?'방어 차례':'내 차례')+' · '+(padPhases[s.phase]||'선택'):s.players[actor].name+'의 차례','pad-state');
  // The two screen buttons of the page, moved here; they keep their own words and state.
  const tools=el('div',null,'pad-tools'),rivals=btn('상대 카드',()=>{padRival=padRival>=0?-1:s.players.findIndex((_,i)=>i!==mine&&(actor===mine||i===actor));padRivalCard=-1;render();},'pad-rivals-open');
  rivals.setAttribute('aria-expanded',String(padRival>=0));tools.append(rivals,$('full'),$('wide'));
  head.append(who,state,tools);

  const body=el('div',null,'pad-body'),away=$('roomConnection').textContent,notice=$('notice').textContent;
  if(away||notice)body.append(el('p',away||notice,'pad-alert'));
  if(over){
    const list=el('ol',null,'pad-standings');
    s.players.map((q,i)=>[q.name,C.total(s,i),i]).sort((a,b)=>Number(C.allied(s,b[2],s.winner))-Number(C.allied(s,a[2],s.winner))||b[1]-a[1]).forEach(([name,total])=>{const row=el('li');row.append(el('b',name),el('span',total+'G'));list.append(row);});
    body.append(list);
  }else if(ready)body.append(el('p',(s.phase==='spell'?'주문을 한 장 쓰거나 주사위를 굴리세요.':['direction','fork'].includes(s.phase)?'갈 방향을 고르세요. TV 화면의 화살표와 같은 번호입니다.':padLandKinds.some(k=>choices.some(a=>a[0]===k))?'아래 지도에서 칸을 고르세요. TV 화면에도 같은 칸이 빛납니다.':(s.phase==='shop'?'카드를 한 장 사거나 그냥 나갈 수 있습니다. 잔액 '+p.cash+'G':s.phase==='towerDeploy'?'손패에서 내보낼 크리처를 고르세요.':hints[s.phase])||'할 일을 고르세요.'),'pad-hint'));

  const about=ready&&padSituation(p);if(about){body.classList.add('about');body.append(about);}
  // Before a card is broken or taken, the whole hand it comes from lies in sight; what cannot be chosen is dimmed.
  const taking=ready&&choices.filter(([kind])=>['breakCard','suppressCard','wormDiscard'].includes(kind));
  if(taking?.length&&s.spellTarget!=null&&s.spellTarget!==mine){
    const strip=el('section',null,'pad-victim');strip.append(el('h3',s.players[s.spellTarget].name+'의 손패'),padSeen(s.spellTarget,new Set(taking.map(a=>a[1]))));body.append(strip);
  }
  const commands=el('div',null,'pad-commands'),lands=choices.filter(([kind])=>padLandKinds.includes(kind));
  if(lands.length){
    body.append(padMap(lands));
    // The answer stands with the other commands, in sight whatever the map takes.
    if(padPick){const confirm=padButton(padPick,p,opts(padPick,p)+' 선택');confirm.classList.add('primary');commands.append(confirm);}
    else commands.append(el('p','빛나는 칸 '+lands.length+'곳 중에서 고르세요.','pad-hint'));
    const list=el('details',null,'pad-list');list.open=padList;list.append(el('summary','목록에서 고르기'),...lands.map(a=>padButton(a,p)));
    list.addEventListener('toggle',()=>{padList=list.open;});commands.append(list);
  }

  // The hand, always in sight; a tap opens the card with what can be done with it.
  const usable=new Map();for(const a of choices)if(padHandKinds.includes(a[0])){if(!usable.has(a[1]))usable.set(a[1],[]);usable.get(a[1]).push(a);}
  const rest=choices.filter(a=>!padHandKinds.includes(a[0])&&!padLandKinds.includes(a[0]));
  for(const kind of [...new Set(rest.map(a=>a[0]))].sort((a,b)=>Number(b==='roll')-Number(a==='roll')))commands.append(padGroup(kind,rest.filter(a=>a[0]===kind),p));
  if(p.hand[padCard]!=null){
    const id=p.hand[padCard],c=C.cards[id],sheet=el('section',null,'pad-card-sheet'),words=el('div');
    words.append(el('strong',c.name),cardInfo(c,p,true),el('p',c.kind==='creature'?localAbility(c)||c.catalog?.ability||'':cardSummary(c)));
    sheet.append(cardSeal(id),words);
    const uses=usable.get(padCard)||[],row=el('div',null,'pad-uses');
    for(const a of uses){const button=padButton(a,p,labels[a[0]]);button.classList.add('primary','use');row.append(button);}
    if(uses.length)words.append(el('p','아래 금색 버튼을 눌러야 카드가 나갑니다.','pad-use-hint'));
    if(!uses.length&&ready){focusCard=padCard;const why=handTiming(c,p);focusCard=-1;if(why)row.append(el('small',why));}
    row.append(btn('닫기',()=>{padCard=-1;render();},'pad-close'));
    sheet.append(row);body.append(sheet);
  }
  const hand=el('section',null,'pad-hand'+(p.hand[padCard]!=null||lands.length?' small':''));hand.setAttribute('aria-label','내 손패 '+p.hand.length+'장');
  p.hand.forEach((id,j)=>{
    const c=C.cards[id],card=btn('',()=>{padCard=padCard===j?-1:j;render();},'pad-card'+(usable.has(j)?' ready':ready&&usable.size?' unusable':'')+(padCard===j?' active':''));
    card.append(cardSeal(id),el('b',c.name),el('span',C.price(p,c,s,!s.battle)+'G'));card.setAttribute('aria-pressed',String(padCard===j));hand.append(card);
  });
  body.append(hand);
  padRoot.classList.toggle('reading',p.hand[padCard]!=null);
  padRoot.replaceChildren(head,body,commands,...(padRival>=0?[padRivals()]:[]),...padRoot.querySelectorAll(':scope>:is(.cept-dice,.vdFly)'));padShape();
  body.scrollTop=scroll;
  // The commands stay where they were; what was just opened begins at their top.
  commands.scrollTop=same?listed:0;padRoot.dataset.list=key+padOpen+'/'+padPart;
  if(!same&&padOpen){const open=commands.querySelector('.fold[aria-expanded=true]');if(open)commands.scrollTop=open.offsetTop-commands.firstChild.offsetTop;}
  if(p.hand[padCard]!=null)padRoot.querySelector('.pad-card-sheet').scrollIntoView({block:'nearest'});
}

// "TV 모드" on the lobby: opens a room without a seat and hands this window over to the shared screen.
{
  const openTable=id=>{
    const url=new URL('cept-table.html',location.href);url.searchParams.set('room',id);url.searchParams.set('edition',C.edition);
    if(CepterCloudRoom.local)url.searchParams.set('emulator','1');
    location.assign(url);
  };
  const start=async(humans,sheet)=>{
    for(const b of sheet.querySelectorAll('button'))b.disabled=true;
    try{
      const count=Math.max(2,+$('count').value);
      const game=C.start(count,humans,+$('target').value,$('mapChoice').value,chosenBook(),chosenAiBook(),selectedAiLevel(),$('alliance').value,+$('roundLimit').value);
      openTable(await CepterCloudRoom.create(C.configureMatch(game,matchOptions()),humans,true));
    }catch(e){sheet.querySelector('.tv-error').textContent='방을 열 수 없습니다. '+e.message;for(const b of sheet.querySelectorAll('button'))b.disabled=false;}
  };
  // The device that opens the room turns into the board and cannot play, which has to be said before it does.
  const open=btn('TV 모드',()=>{
    const count=Math.max(2,+$('count').value),phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;
    const sheet=el('dialog',null,'tv-sheet'),seats=el('div',null,'tv-seats'),error=el('p',null,'tv-error');error.setAttribute('role','alert');
    for(let n=1;n<=count;n++){const b=btn('폰 '+n+'대'+(n<count?' + AI '+(count-n)+'명':''),()=>start(n,sheet));b.dataset.phones=n;seats.append(b);}
    const close=btn('닫기',()=>sheet.close());
    let last=null;try{last=localStorage.getItem(tableKey);}catch{}
    if(/^[0-9a-f]{32}$/.test(last||'')){const again=btn('하던 대국 이어 하기',()=>openTable(last),'primary');again.dataset.again='';seats.prepend(again);}
    if(phone){
      seats.hidden=true;
      const invite=btn('초대방 만들기',()=>{sheet.close();$('humans').scrollIntoView({block:'center'});if(+$('humans').value<2)$('roomHelp').textContent='사람 좌석을 고른 뒤 초대방 만들기를 누르세요.';},'primary');
      const anyway=btn('이 폰을 보드로 쓰기',()=>{seats.hidden=false;anyway.hidden=true;});
      sheet.append(el('h2','TV 모드는 컴퓨터에서 여세요'),el('p','TV 모드를 연 기기는 보드 화면이 되어 게임에 참가할 수 없습니다. 컴퓨터에서 열고, 이 폰은 그 화면의 QR 코드를 찍어 참가하세요.'),
        el('p','폰끼리만 할 때는 초대방을 만드세요. 방을 만든 폰도 함께 참가합니다.'),invite,anyway,seats,error,close);
    }else sheet.append(el('h2','폰 몇 대로 할까요?'),el('p','이 기기는 보드 화면이 되고 게임에는 참가하지 않습니다. 할 사람은 모두 폰으로 QR 코드를 찍어 들어옵니다.'),seats,error,close);
    sheet.addEventListener('close',()=>sheet.remove());
    document.body.append(sheet);sheet.showModal();
  });
  open.id='openTable';open.title='이 PC 화면을 TV나 태블릿으로 공유하고, 각자 폰으로 조작합니다.';
  $('hostRoom').after(open);
  // It needs the online room service.
  const show=()=>{open.hidden=!cloudRoom||$('hostRoom').disabled;};
  show();new MutationObserver(show).observe($('hostRoom'),{attributes:true,attributeFilter:['disabled']});
}
