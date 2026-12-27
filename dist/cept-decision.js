function tollLabel(tile,seat){
  const range=C.tollRange(s,tile,seat);
  return (range?range.join('–'):seat==null?C.toll(s,tile):C.owedToll(s,tile,seat))+'G';
}
// way: the number the board's arrow carries for this choice. The land it leads to is told by name, so that no second
// number stands beside it.
function routeOption(action,way){
  const info=C.routePreview(s,action),tile=s.tiles[info.at],name=C.elements[tile.type]||tile.type;
  const button=btn('',()=>act(action),'route-option');
  button.dataset.to=info.first+1;
  const heading=el('strong',way+'번 방향');
  let landing=(info.phase==='fork'?'':'도착: ')+name;
  if(info.phase==='fork')landing+=' · 갈림길에서 '+info.remaining+'칸 남음';
  else if(info.phase==='over')landing+=' · 목표 달성';
  else if(info.phase==='shop')landing+=' · 카드 1장 구매 가능';
  else if(info.phase==='spellCircle')landing+=' · 주문 한 장 무료 사용';
  else if(info.phase==='gemStore')landing+=' · 속성석 거래'+(info.remaining?' 후 '+info.remaining+'칸':'');
  else if(info.phase==='temple')landing+=' · 호부 거래'+(info.remaining?' 후 '+info.remaining+'칸':'');
  else if(tile.owner>=0)landing+=' · '+(C.allied(s,tile.owner,s.turn)?'아군 영지':'통행료 '+(C.tollRange(s,tile,s.turn)?tollLabel(tile,s.turn):info.toll+'G'));
  else if(info.phase==='pathSwitch')landing+=' · 다음 '+(info.switchTo+1)+'번 방향 변경 가능';
  else if(info.tower)landing+=' · 원격 소환 또는 침략';
  else if(info.fountain)landing+=' · 손패 교체';
  else if(C.territoryType(tile.type))landing+=' · 빈 영지';
  const bonus=info.cashGain-info.trapDelta;
  if(bonus)landing+=' · 경유 보너스 +'+bonus+'G';
  if(info.trapDelta)landing+=' · 트랩 '+(info.trapDelta>0?'+':'−')+Math.abs(info.trapDelta)+'G';
  button.append(heading,el('span',landing));
  if(info.toll&&info.phase==='land')button.classList.add('toll-route');
  return button;
}

// A command with many options is one button that opens the choice sheet.
function openerButton(kind,text,count,open){
  const button=btn('',open,'command-open');
  button.dataset.open=kind;button.setAttribute('aria-haspopup','dialog');
  button.append(el('span',text),el('small',String(count)));
  return button;
}

function shopMenu(controls,choices,p){
  const entries=C.shopStock(s).map(id=>{
    const card=C.cards[id],cost=C.shopCost(id),short=cost-p.cash;
    const full=C.edition==='revolt'&&p.hand.length>=10;
    return {action:['buyCard',id],id,label:card.name+' · '+cost+'G',blocked:full?'손패 10장 보유':short>0?short+'G 부족':'',
      confirm:cost+'G에 구매 · 잔액 '+(p.cash-cost)+'G',note:p.hand.length>=6?'구매 후 손패를 6장으로 줄입니다.':''};
  });
  if(!entries.length)return;
  const box=el('div',null,'command');box.dataset.kind='buyCard';
  const open=openerButton('buyCard','카드 구매',entries.length,()=>openTurnPicker(entries,'상점 카드',entries.findIndex(e=>!e.blocked)));
  if(choices.some(a=>a[0]==='buyCard'))open.classList.add('primary');
  box.append(open);controls.append(box);
}

function decisionText(action,p){
  const [kind,x,y]=action,position=s.towerAt??p.pos,here=s.tiles[position];
  if(kind==='sacrifice'&&s.pendingCard){
    const id=p.hand[s.pendingCard.index],unit=C.synthesizedUnit(id,p.hand[x]);
    if(unit.id!==id)return C.cards[unit.id].name+'로 합성됩니다.';
    if(unit.mhp!=null)return '합성 후 기본 ST '+unit.st+' · 최대 HP '+unit.mhp;
  }
  if(kind==='circleCast')return '마법진 사용 비용 0G';
  if(kind==='switchKeep'||kind==='switchFlip')return '다음 이동 '+(C.pathSwitch(s,p.pos,p.previous,kind==='switchFlip').to+1)+'번 칸';
  if(kind==='shrineChoice')return C.shrineDetails[x];
  if(kind==='ability'||kind==='totem')return CepterCreatureText.territorySummary(C,C.cards[s.tiles[x].unit.id]);
  if(['targetLand','abilityLand','teleTo','towerTo'].includes(kind)){
    const tile=s.tiles[x],unit=tile.unit;
    if(kind==='targetLand'&&s.spellEffect==='remission')return '게이트를 경유한 것으로 표시합니다.';
    if(!unit)return '빈 영지 · Lv.'+tile.level;
    const relation=tile.owner===s.turn?'내 영지':C.allied(s,tile.owner,s.turn)?'동맹 영지':'적 영지';
    const hp=unit.hp,max=unit.mhp??C.cards[unit.id].hp;
    let outcome='';
    if(kind==='targetLand'&&(['bolt','heal'].includes(s.spellEffect)||C.hasLandDamage(s.spellEffect))){
      const next=C.spellHP(s,tile,s.spellEffect);
      const revival=C.spellRevival(s,tile,s.spellEffect);
      outcome=revival?' · '+revival+'로 부활':' → '+next+(next===0?' · 격파':'');
    }
    return relation+' · '+s.players[tile.owner].name+' · '+C.cards[unit.id].name+' · HP '+hp+'/'+max+outcome;
  }
  if(kind==='sell'){
    const balance=p.cash+C.debtSaleValue(s,s.tiles[x]);
    return '매각 후 잔액 '+balance+'G'+(balance<0?' · 남은 부채 '+(-balance)+'G':'');
  }
  if(kind==='pay'){
    const range=C.tollRange(s,here,s.turn);
    const balance=range?[p.cash-range[1],p.cash-range[0]].join('–'):p.cash-C.owedToll(s,here);
    return '통행료 '+tollLabel(here,s.turn)+' · 지불 후 '+balance+'G';
  }
  if(['level','element','summon','exchange'].includes(kind)){
    const at=kind==='summon'?position:x,t=s.tiles[at],next={...t};
    let cost;
    if(kind==='level'){next.level=y;cost=C.levelCost(t,y,p);}
    else if(kind==='element'){next.type=y;cost=C.elementCost(t);}
    else{
      const id=p.hand[kind==='summon'?x:y];
      next.type=C.claimTerrain(t,C.cards[id]);next.unit={id,hp:C.cards[id].hp};next.owner=s.turn;cost=C.price(p,C.cards[id],s);
    }
    const trial={...s,tiles:s.tiles.map((tile,i)=>i===at?next:tile)};
    const owed=s.towerAt==null&&here.owner>=0&&!C.allied(s,here.owner,s.turn)?C.owedToll(trial,trial.tiles[p.pos]):0;
    const chain=C.chain(trial,next);
    return (kind==='level'?'가치 '+C.value(s,t)+' → '+C.value(trial,next)+'G · ':'')+(t.type!==next.type&&kind==='summon'?'모프 → '+(C.elements[next.type]||next.type)+' · ':'')+(chain>1?chain+'연쇄 · ':'')+'통행료 '+(t.owner>=0?C.toll(s,t):0)+' → '+C.toll(trial,next)+'G · 잔액 '+(p.cash-cost-owed)+'G'+(owed?' (지불할 통행료 '+owed+'G 포함)':'');
  }
  if(kind==='invade'){
    const guard=C.cards[here.unit.id],ground=C.battleGround(s,{at:position,inv:p.hand[x]});
    const attack=C.cards[p.hand[x]].st+ground.attack;
    const defense=here.unit.hp+ground.hp;
    const estimate=' · 장비 전 공격력 '+attack+' / 방어 HP '+defense+
      (attack>=defense?' · 방어 HP에 도달':' · 방어 HP 미달')+' (특수 능력 제외)';
    return guard.name+' · 기본 ST '+(here.unit.st??guard.st)+' / 현재 HP '+here.unit.hp+' · 지형 HP +'+ground.hp+' · '+(s.towerAt!=null?'사령탑 침략 · 통행료 없음':C.allied(s,here.owner,s.turn)?'동맹 영지':'방어 성공 시 통행료 '+tollLabel(here,s.turn))+estimate;
  }
  return '';
}

function actionCard(action,p){
  const [kind,x,id]=action;
  if(['runeCard','lemuresCard','clairvoyanceDone','intrusionCard','foresightCard','replaceCard','mesmerCard','stealCard','forgeCard','metamorphCard','reformCard','poisonBookCard'].includes(kind))return id;
  if(kind==='buyCard'||kind==='circleCast')return x;
  if(kind==='eraseDraw'&&C.edition==='revolt')return p.peek?.ids[x];
  if(kind==='exchange')return p.hand[id];
  if(['cast','equip','discard','summon','invade','sacrifice'].includes(kind))return p.hand[x];
  if(['breakCard','wormDiscard','suppressCard'].includes(kind))return s.players[s.spellTarget]?.hand[x];
}

// What a card is, laid out as the original's card panel: its kind and rarity, its numbers and cost, where it may
// not stand, what it may not carry, its standing traits, and what it does. `brief` leaves out the name and the
// text for a place that already shows them.
function cardInfo(c,holder,brief){
  const info=el('div',null,'card-info '+c.kind),entry=c.catalog||c;
  const titles={creature:'크리처 카드',item:'아이템 카드',spell:'주문 카드'},gear={weapon:'무기',armor:'방어구',tool:'도구',scroll:'두루마리'};
  const gem=e=>{const mark=el('i',C.elements[e]||'무','info-gem');mark.dataset.element=C.elements[e]?e:'none';return mark;};
  const row=(label,nodes,kind)=>{
    const line=el('div',null,'info-row '+(kind||''));
    if(label)line.append(el('span',label,'info-label'));
    line.append(...nodes);info.append(line);
  };
  const head=el('div',null,'info-head');
  head.append(el('small',titles[c.kind]));
  if(entry.rarity)head.append(el('i',entry.rarity,'info-rarity'));
  info.append(head);
  if(!brief)info.append(el('b',c.name,'info-name'));
  const sort=c.kind==='creature'?'크리처':c.kind==='item'?'아이템'+(gear[c.category]?' · '+gear[c.category]:''):'주문'+(catalogTypes[entry.category]?' · '+catalogTypes[entry.category]:'');
  row(null,[el('span',sort),...(c.kind==='creature'?(c.elements||[c.element]).map(gem):[])],'info-kind');
  const figure=(label,value,kind)=>{const cell=el('span',null,'info-number '+kind);cell.append(el('i',label),el('b',String(value)));return cell;};
  const numbers=c.kind==='creature'?[figure('ST',c.st,'st'),figure('HP',c.hp,'hp'),el('small','(MHP '+c.hp+')')]:[];
  row(null,[...numbers,figure('G',holder?C.price(holder,c,s,!s.battle):c.cost,'cost')],'info-numbers');
  const lands={R:0,B:1,G:2,Y:3},list=text=>(text||'').split(',').filter(Boolean);
  const toll=list(entry.additionalCost).map(x=>x in lands?gem(lands[x]):el('em',x==='+[]'?'손패 1장':x));
  if(toll.length)row('소환조건',toll);
  const banned=list(entry.placement).filter(x=>x in lands).map(x=>lands[x]);
  if(!banned.length&&c.landBan!=null)banned.push(c.landBan);
  if(banned.length)row('배치제한',banned.map(gem),'limit');
  if(c.ban?.length)row('아이템제한',c.ban.filter(x=>gear[x]).map(x=>el('em',gear[x])),'limit');
  const traits=[c.stationary&&'방어형',c.first&&'선제',c.last&&'후공',c.support&&'응원',c.regenerate&&'재생'].filter(Boolean);
  if(traits.length)row(null,traits.map(text=>el('em',text)),'info-traits');
  if(!brief)info.append(el('p',localAbility(c)||entry.ability||''));
  return info;
}
function cardSummary(card){
  const base=stats(card);
  if(card.kind!=='creature')return base;
  const ability=localAbility(card)||card.catalog?.ability;
  return !ability||ability===base?base:base+' · '+ability;
}

function turnPicker(title){
  document.querySelector('#turnPicker')?.remove();
  const openedState=s,openedRevision=room?.revision,openedPhase=s.phase,openedTurn=s.turn,openedRound=s.round;
  const dialog=el('dialog',null,'turn-picker');dialog.id='turnPicker';
  const heading=el('h2',title);heading.id='turnPickerTitle';
  dialog.setAttribute('aria-labelledby',heading.id);
  dialog.append(heading,btn('닫기',()=>dialog.close()));
  dialog.addEventListener('close',()=>{if(!dialog.open)dialog.remove();});
  const current=()=>s===openedState&&s.phase===openedPhase&&s.turn===openedTurn&&s.round===openedRound&&room?.revision===openedRevision&&
    !pending&&!C.isComputer(s,C.actor(s))&&(!room||!room.busy&&room.seat===C.actor(s));
  const commit=action=>{
    if(!action||!current()){dialog.close();return;}
    const choices=room?room.choices:C.choices(s);
    dialog.close();
    if(choices.some(a=>a.length===action.length&&a.every((v,i)=>v===action[i])))act(action,true);
  };
  const show=()=>{
    document.querySelector('main').append(dialog);dialog.showModal();
  };
  return {dialog,commit,show,current};
}

// Entries are {action,id,label} plus optional blocked (why it cannot be chosen), confirm (button text) and note.
function openTurnPicker(entries,title,preferred=-1){
  const {dialog,commit,show,current:sheetCurrent}=turnPicker(title);
  const list=el('div',null,'turn-picker-cards');
  if(!entries.some(entry=>C.cards[entry.id]))list.classList.add('turn-picker-options');
  const detail=el('p',null,'turn-picker-detail');
  const equipped=entries.some(entry=>entry.action[0]==='equip');
  const forecast=equipped?battleForecastPanel(s):null;
  let selected;
  const actorSeat=s.players[C.actor(s)];
  const confirm=btn('확정',()=>commit(selected?.blocked?null:selected?.action),'primary');
  confirm.hidden=true;
  const options=entries.map(entry=>{
    const card=C.cards[entry.id];
    const choose=()=>{
      selected=entry;
      if(s.newVoyage&&entry.action[0]==='invade'&&!entry.blocked)warmVoyageEncounter(s,entry.id);
      if(forecast&&sheetCurrent())paintBattleForecast(forecast,s,entry.blocked?null:entry.id);
      for(const item of list.children)item.setAttribute('aria-pressed',String(item===option));
      const outcome=actorSeat?decisionText(entry.action,actorSeat):'';
      detail.replaceChildren();
      if(card||!outcome)detail.append(el('span',card?cardSummary(card):entry.label));
      if(outcome)detail.append(el('strong',outcome));
      if(entry.note)detail.append(el('span',entry.note));
      confirm.textContent=entry.blocked||entry.confirm||(labels[entry.action[0]]||'행동')+' 확정';
      confirm.disabled=!!entry.blocked;confirm.hidden=false;
      option.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    // A card already shows its cost on its face, so the label keeps only the name and place.
    const option=btn(card?entry.label.replace(/ · \d+G$/,''):entry.label,()=>{
      // A second tap on the chosen option confirms it.
      if(selected===entry&&!confirm.disabled){confirm.click();return;}
      choose();
    },card?'turn-picker-card':'turn-picker-action');
    option.setAttribute('aria-pressed','false');
    if(forecast&&!entry.blocked){
      const peek=()=>{if(sheetCurrent())paintBattleForecast(forecast,s,entry.id);};
      option.addEventListener('focus',peek);option.addEventListener('pointerenter',peek);
    }
    if(card){
      const art=cardSeal(entry.id);art.alt='';option.prepend(art);
      const kind=entry.action[0],noExtraCost=['runeCard','lemuresCard','circleCast','replaceCard','intrusionCard','metamorphCard','forgeCard'].includes(kind)||['begins','3ds'].includes(C.edition)&&['stealCard','reformCard','poisonBookCard'].includes(kind);
      const cost=kind==='buyCard'?C.shopCost(entry.id):noExtraCost?0:card.kind==='creature'||card.kind==='item'||card.kind==='spell'?(actorSeat?C.price(actorSeat,card,s,kind!=='equip'):card.cost):null;
      if(Number.isFinite(cost)&&!['wormDiscard','clairvoyanceDone'].includes(kind))option.append(el('small',cost+'G','card-cost'));
      if(card.kind==='creature')option.append(el('small','ST '+card.st+' · HP '+card.hp,'card-power'));
    }
    if(entry.blocked){option.classList.add('blocked');option.append(el('small',entry.blocked));}
    list.append(option);
    return choose;
  });
  // An invasion sheet names the creature to be fought; its card panel opens on a tap.
  if(entries.some(entry=>entry.action[0]==='invade')&&actorSeat){
    const land=s.tiles[actorSeat.pos],unit=land?.unit;
    if(unit){
      const foe=C.cards[unit.id],target=el('details',null,'picker-target');
      target.append(el('summary','수비 · '+foe.name+' · ST '+(unit.st??foe.st)+' · HP '+unit.hp+' · Lv.'+land.level+' · 통행료 '+tollLabel(land)),cardInfo(foe,null));
      dialog.append(target);
    }
  }
  dialog.append(list,...(forecast?[forecast]:[]),detail,confirm);
  // The sheet can be set aside to read the map, tiles and creatures included, and taken up again.
  dialog.querySelector('h2').after(btn('지도 보기',()=>{
    if(!sheetCurrent()){dialog.close();return;}
    symbolMapTrade={label:'선택으로 돌아가기',current:sheetCurrent,resume:()=>{symbolMapTrade=null;render();if(sheetCurrent())openTurnPicker(entries,title,entries.indexOf(selected));}};
    dialog.close();handPanel.open=false;render();$('symbolMapReturn')?.focus({preventScroll:true});
  },'picker-map-button'));show();
  options[entries.length===1?0:preferred]?.();
}

// Every cepter's symbols by area and element, under the unit price of each, as the original temple shows them.
function symbolSheet(){
  const areas=Math.max(1,Math.ceil(s.prices.length/4)),legacy=['classic','market'].includes(s.mapId);
  const table=el('table',null,'symbol-sheet');table.setAttribute('aria-label','호부 시세와 보유');
  for(let area=0;area<areas;area++){
    const head=el('tr',null,'symbol-area');
    head.append(el('th',areas>1?(legacy?(area===0?'서부':'동부'):(area+1)+'/'+areas+' 지역'):'시세'));
    for(let e=0;e<4;e++){const cell=el('th',null,'element-'+e);cell.dataset.symbol=String(area*4+e);cell.append(el('b',C.elements[e]),el('small',s.prices[area*4+e]+'G'));head.append(cell);}
    table.append(head);
    for(const [seat,q] of s.players.entries()){
      const row=el('tr',null,seat===C.actor(s)?'mine':'');row.style.setProperty('--seat',colors[seat]);
      row.append(el('th',q.name.split(' · ')[0]));
      for(let e=0;e<4;e++){const cell=el('td',String(q.symbols[area*4+e]||0));cell.dataset.symbol=String(area*4+e);row.append(cell);}
      table.append(row);
    }
  }
  return table;
}
function symbolLabel(id){
  if(C.board(s).gemStore)return C.elements[id]+' 속성석';
  const area=Math.floor(id/4),legacy=['classic','market'].includes(s.mapId);
  return (legacy?(area===0?'서부':'동부'):(area+1)+'지역')+' '+C.elements[id%4];
}
let symbolMapTrade=null;
function currentSymbolMapTrade(){
  if(symbolMapTrade&&!symbolMapTrade.current())symbolMapTrade=null;
  return symbolMapTrade;
}
function symbolTrade(group,p,controls){
  const kind=group[0][0],assets=new Map(),gems=C.board(s).gemStore;
  const gemTrade=['buyGem','sellGem','stealGem'].includes(kind);
  const title=gems&&kind==='liquidate'?'속성석 처분':labels[kind],unit=gems?'개':'장';
  for(const action of group){
    const [,id,count,seller]=action,key=seller==null?String(id):id+'/'+seller;
    if(!assets.has(key))assets.set(key,{id,seller,actions:new Map()});
    assets.get(key).actions.set(count,action);
  }
  const box=el('div',null,'command');box.dataset.kind=kind;
  box.append(openerButton(kind,title,assets.size,()=>{
    const {dialog,commit,show,current}=turnPicker(title);
    dialog.classList.add('symbol-picker');
    const buy=['buySymbol','buyGem','stealGem'].includes(kind),options=el('div',null,'symbol-options');
    options.setAttribute('role','group');options.setAttribute('aria-label',gems?'속성석 종류':'호부 종류');
    const quantity=el('div',null,'symbol-quantity');
    quantity.setAttribute('role','group');quantity.setAttribute('aria-label','거래 수량');
    const number=el('output',null,'symbol-count');
    number.setAttribute('aria-live','off');
    const amount=el('p',null,'symbol-amount'),result=el('p',null,'symbol-result');
    let selected,counts=[],index=0;
    const change=delta=>{index=Math.min(counts.length-1,Math.max(0,index+delta));update();};
    const fewer=btn('−',()=>change(-1)),more=btn('+',()=>change(1)),max=btn('최대',()=>change(counts.length));
    fewer.setAttribute('aria-label','수량 1'+unit+' 줄이기');more.setAttribute('aria-label','수량 1'+unit+' 늘리기');
    max.setAttribute('aria-label','최대 수량 선택');
    quantity.append(fewer,number,more,max);
    const confirm=btn(title+' 확정',()=>commit(assets.get(selected).actions.get(counts[index])),'primary');
    function update(){
      const {id,seller,actions}=assets.get(selected),count=counts[index],delta=buy?count:-count;
      const quote=gemTrade?C.gemQuote(s,actions.get(count)):{cost:delta*s.prices[id],holdings:p.symbols[id]+delta};
      number.value=count+unit;fewer.disabled=index===0;more.disabled=index===counts.length-1;
      amount.textContent=(buy?'지불 ':'수령 ')+Math.abs(quote.cost)+'G'+(seller==null?'':' · 상대 수령 '+quote.received+'G');
      result.textContent='거래 후 마력 '+(p.cash-quote.cost)+'G · 보유 '+quote.holdings+unit+
        (gemTrade?' · 시세 '+quote.prices[id]+'G':'');
    }
    const buttons=new Map();
    // As the original temple's one sheet: every cepter's symbols of each area and element, with the unit prices.
    const sheet=!gems&&['buySymbol','sellSymbol'].includes(kind)?symbolSheet():null;
    sheet?.addEventListener('click',event=>{const cell=event.target.closest('[data-symbol]');if(cell&&assets.has(cell.dataset.symbol))choose(cell.dataset.symbol);});
    function choose(key){
      selected=key;counts=[...assets.get(key).actions.keys()].sort((a,b)=>a-b);index=0;
      for(const [candidate,button] of buttons)button.setAttribute('aria-pressed',String(candidate===selected));
      if(sheet)for(const cell of sheet.querySelectorAll('[data-symbol]'))cell.classList.toggle('chosen',cell.dataset.symbol===String(assets.get(key).id));
      update();
    }
    for(const [key,{id,seller}] of assets){
      const button=btn(symbolLabel(id)+(seller==null?'':' · '+s.players[seller].name),()=>choose(key));
      button.append(el('small',unit+'당 '+(gemTrade?C.gemUnitPrice(s,kind,id):s.prices[id])+'G'));
      options.append(button);buttons.set(key,button);
    }
    choose(assets.keys().next().value);
    const details=el('div',null,'symbol-details');
    details.setAttribute('role','status');details.append(amount,result);
    // Buying and selling are two sides of the same sheet: the other side is one tap away.
    const pair={buySymbol:'sellSymbol',sellSymbol:'buySymbol'}[kind],other=pair&&document.querySelector('#buttons [data-open="'+pair+'"]');
    if(pair){
      const sides=el('div',null,'symbol-sides');sides.setAttribute('role','group');sides.setAttribute('aria-label','거래 방향');
      for(const side of ['buySymbol','sellSymbol']){
        const tab=btn(side==='buySymbol'?'호부를 산다':'호부를 판다',()=>{if(side===kind)return;dialog.close();other?.click();},'symbol-side');
        tab.setAttribute('aria-pressed',String(side===kind));if(side!==kind&&!other)tab.disabled=true;sides.append(tab);
      }
      dialog.append(sides);
    }
    if(sheet)dialog.append(sheet);
    dialog.append(options,quantity,details);
    if(kind==='buySymbol'||kind==='sellSymbol')dialog.append(btn('지도 보기',()=>{
      if(!current()){dialog.close();return;}
      symbolMapTrade={current,resume:()=>{
        symbolMapTrade=null;
        render();
        if(current())show();
      }};
      dialog.close();
      handPanel.open=false;
      render();
      $('symbolMapReturn')?.focus({preventScroll:true});
    },'symbol-map-button'));
    dialog.append(confirm);show();
  }));
  controls.append(box);
}

// The character opens and closes its own action menu; a lone roll happens at once.
function launchPawnActions(){
  const choices=room?room.choices:C.choices(s);
  if(choices.length===1&&choices[0][0]==='roll'){spinThenRoll(choices[0]);return;}
  if(handPanel.open&&handPanel.parentElement===viewport){handPanel.open=false;setActionMenu(true);return;}
  setActionMenu(actionToggle.getAttribute('aria-expanded')!=='true');
}

// One option acts at once. A few plain options sit side by side. Cards and long lists open the choice sheet.
function commandGroup(group,p,controls){
  const [kind]=group[0],single=group.length===1;
  const label=kind==='wormDiscard'&&s.cloudGizmo?'교체할 손패':labels[kind];
  const box=el('div',null,'command');box.dataset.kind=kind;
  const pictured=group.some(a=>actionCard(a,p)!=null),territory=['level','element','exchange','transfer'].includes(kind);
  const mustShowCard=['runeCard','lemuresCard','replaceCard','intrusionCard','metamorphCard','clairvoyanceDone','forgeCard'].includes(kind)||kind==='wormDiscard'&&s.cloudGizmo||C.edition==='begins'&&['stealCard','reformCard','poisonBookCard'].includes(kind);
  if(!mustShowCard&&(single||!pictured&&!territory&&group.length<=3)){
    if(!single)box.append(el('small',label,'command-title'));
    for(const action of group){
      const button=btn('',()=>act(action),['roll','continue'].includes(kind)?'primary':'');
      button.dataset.action=kind;
      if(kind==='equip'||kind==='bare'){
        const preview=()=>previewBattleEquipment(kind==='equip'?p.hand[action[1]]:null);
        button.addEventListener('focus',preview);button.addEventListener('pointerenter',preview);
      }
      button.append(el('span',single?(action.length>1?label+' · '+opts(action,p):label):opts(action,p)));
      const outcome=decisionText(action,p);
      if(outcome)button.append(el('small',outcome,'decision-preview'));
      box.append(button);
    }
  }else{
    // A land picked on the map narrows its commands to that land; a card picked in the hand is chosen first.
    const here=territory&&inspect>=0?group.filter(a=>a[1]===inspect):[],listed=here.length?here:group;
    const entries=listed.map(action=>({action,id:actionCard(action,p),label:opts(action,p),
      ...(kind==='clairvoyanceDone'?{confirm:'확인하고 진행',note:s.clairvoyance.magic+'G 획득'}:{})}));
    const preferred=['summon','invade','equip','cast','discard'].includes(kind)?listed.findIndex(a=>a[1]===focusCard):-1;
    const title=label+(here.length?' · '+(inspect+1)+'번 칸':'');
    box.append(openerButton(kind,title,listed.length,()=>openTurnPicker(entries,title,preferred)));
  }
  controls.append(box);
}

// A tapped hand card shows its own actions in a bubble above the card.
function placeCardPopup(){
  // Over the open hand it stands above that hand, otherwise above the card of the strip at the foot.
  const strip=!handPanel.open,panel=$('detail'),hand=$('hand'),card=(strip?handPeek.querySelectorAll('.peek-card'):hand.querySelectorAll('.card'))[focusCard];
  if(!card||!panel.classList.contains('card-popup')||!panel.childElementCount)return;
  const center=(strip?handPeek.offsetLeft:handPanel.offsetLeft-hand.scrollLeft)+card.offsetLeft+card.offsetWidth/2;
  const width=panel.offsetWidth,left=Math.max(6,Math.min(viewport.clientWidth-width-6,center-width/2));
  panel.style.left=left+'px';
  panel.style.bottom=(viewport.clientHeight-(strip?handPeek.offsetTop+card.offsetTop-12:handPanel.offsetTop)+10)+'px';
  panel.style.setProperty('--arrow',Math.max(16,Math.min(width-16,center-left))+'px');
  // On a short phone the room over the hand can be lower than the bubble: then the bubble stops under the match bar
  // and scrolls inside itself, so the card's name never hides behind the bar (its buttons stay pinned at the foot).
  // While squeezed, the phase strip under the bar gives way to the bubble (cept-hud.css); the bar still names the turn.
  panel.style.maxHeight='';
  const over=matchHud.getBoundingClientRect().bottom+4-panel.getBoundingClientRect().top;
  panel.classList.toggle('squeezed',over>0);
  if(over>0)panel.style.maxHeight=Math.max(96,panel.offsetHeight-over)+'px';
}
function closeCardPopup(){
  focusCard=-1;$('detail').replaceChildren();
  for(const card of handPeek.querySelectorAll('.peek-card.active'))card.classList.remove('active');
  for(const card of $('hand').querySelectorAll('.card')){card.classList.remove('active');card.setAttribute('aria-pressed','false');}
}

// Explain the phase before the price. A cheap item can still be unusable outside battle.
function handTiming(card,holder){
  const combat=s.phase==='attack'||s.phase==='defend';
  const atLand=s.phase==='land'||s.phase==='towerDeploy';
  if(!combat&&!atLand&&s.phase!=='spell')return '';
  if(card.kind==='item'&&!combat)return '전투에서 장비를 고를 때 사용합니다.';
  if(card.kind==='spell'&&s.phase!=='spell')return '내 차례에 주사위를 굴리기 전에 사용합니다.';
  if(card.kind==='creature'&&s.phase==='spell')return '이동한 뒤 빈 땅에 소환하거나 상대 영지를 침략할 수 있습니다.';
  if(atLand&&card.kind==='creature'){
    const tile=s.tiles[s.towerAt??holder.pos],seat=C.actor(s);
    if(!tile||!C.territoryType(tile.type))return '일반 영지에서 소환하거나 침략할 수 있습니다.';
    if(tile.owner>=0&&C.allied(s,seat,tile.owner))return '점유한 영지에서는 영지 명령을 확인하세요.';
    const problem=C.creatureProblem(s,seat,holder.hand[focusCard],tile,tile.owner<0?'summon':'invade');
    if(problem)return problem;
  }
  const deficit=C.price(holder,card,s,!s.battle)-holder.cash;
  if(deficit>0)return '현재 마력 '+holder.cash+'G · 사용 비용까지 '+deficit+'G 부족';
  if(combat&&card.kind==='item')return '이번 전투에서는 장비 제한과 아이템 사용 조건을 확인하세요.';
  if(atLand&&card.kind==='creature')return '도착한 칸의 소유자와 소환 조건, 배치 제한을 확인하세요.';
  if(card.kind==='spell')return '주문 대상과 사용 조건을 확인하세요.';
  return '';
}
function showHandSelection(p,choices){
  const panel=$('detail');panel.replaceChildren();
  // Over the map the bubble floats above the tray; in battle it stays inside the tray.
  const floating=handPanel.parentElement===viewport,home=floating?viewport:handPanel;
  if(panel.parentElement!==home)home.append(panel);
  panel.classList.toggle('card-popup',floating);
  const id=p.hand[focusCard],c=C.cards[id];if(!c)return;
  const actions=choices.filter(([k,x])=>['cast','summon','invade','equip','discard','sacrifice'].includes(k)&&x===focusCard);
  const name=el('strong',c.name),buttons=el('div',null,'hand-actions');
  panel.append(name,cardInfo(c,p,true),el('span',c.kind==='creature'?localAbility(c)||c.catalog?.ability||'':cardSummary(c)));
  if(s.players[C.actor(s)]===p&&!pending){
    const land=actions.find(a=>a[0]==='summon'||a[0]==='invade');
    if(land)panel.append(el('small',decisionText(land,p),'land-before'));
    if($('hand').children[focusCard]?.classList.contains('combo-ready'))panel.append(el('small','콤보 재료가 손패에 모였습니다','hand-link'));
  }
  if(!actions.length&&s.players[C.actor(s)]===p&&!pending){
    const reason=handTiming(c,p);
    if(reason)panel.append(el('small',reason,'hand-timing'));
  }
  buttons.append(btn('카드 상세',()=>showCatalogCard(c,id)));
  for(const action of actions)buttons.append(btn(labels[action[0]],()=>act(action),'primary'));
  panel.append(buttons);
  if(floating){
    const close=btn('✕',closeCardPopup,'card-popup-close');close.setAttribute('aria-label','카드 선택 닫기');
    panel.append(close);placeCardPopup();
  }
}

function seatSummary(seat){
  const p=s.players[seat],map=C.board(s),total=C.total(s,seat);
  const team=s.teams?' · '+String.fromCharCode(65+s.teams[seat])+'팀':'';
  $('seatName').textContent=p.name+team;
  const missing=(map.checkpoints||map.forts).filter(id=>!p.flags.includes(id)).map(id=>map.gateNames?.[id]||map.types[id]);
  const land=s.tiles.filter(t=>t.owner===seat);
  const rows=[
    ...(seat===0&&s.editionStory?.title?[['스토리 칭호',s.editionStory.title]]:[]),
    ['보유 마력',p.cash+'G'],
    ['보유 영지',land.length+'곳 · '+land.reduce((sum,t)=>sum+C.value(s,t),0)+'G'],
    [s.teams?'동맹 총마력':'총마력',total+' / '+s.target+'G'],
    ['승리까지',total>=s.target?(map.gates?'게이트를 지나면 승리':'성에 도착하면 승리'):
      (s.target-total)+'G 추가 후 '+(map.gates?'게이트 경유':'성 귀환')],
    [map.gates?'이번 주회 남은 게이트':'이번 주회 남은 요새',missing.join(' · ')||(map.gates?'모두 경유':'모두 경유 · 성으로 귀환')]
  ];
  if(map.gemStore)rows.push(['속성석',s.prices.map((price,e)=>C.elements[e]+' '+p.symbols[e]+'개 × '+price+'G').join(' · ')]);
  const effect=p.status?({goodluck:'솔티스 · 통행료 면제',enlightenment:'모든 내 영지에 명령 가능',bravesong:'브레이브 송 · 전투 ST +20',toughsong:'터프 송 · 전투 HP +20',sagaTollUp:'통행료 30% 증가',
    sagaTollDown:'통행료 30% 감소',sagaStrut:'제롬 · 통행료 면제',sagaMagicEra:'제롬 · 카드 사용 마력 0G',sagadrought:'드라우트 · 영지 레벨 변경 금지',sagafloat:'플로트 · 주사위 5 고정',holdcurse:'홀드 커스 · 기존 영지 인챈트 보호',
    hunterssong:'헌터스 송 · 전투 격파 +200G',trespass:'트레스패스 · 다른 셉터 완주 보너스 획득',innocence:'이노센스 · 통행료 면제 및 침략 금지',sagaDeduction:'크리처·장비 비용 감면',sagaInflation:'크리처·장비 비용 증가',
    aetherflash:'에테르 플래시 · 크리처 소환 90G',magicdie:'매직 다이스 · 주사위 5~6',
    mindblast:'마인드 블래스트 · 성 통과까지 차례마다 −5G',torture:'토처 · 성 통과까지 주문 한 장당 차례마다 −20G',
    revoltLifeForce:'라이프 포스 · 크리처와 장비 0G',uniformity:'유니포미티 · 통행료 200G',release:'릴리스 · 장비와 배치 제한 해제',
    mesozoicsong:'메소조익 송 · 전투에서 티라노사우루스로 변신',sinkingsong:'싱킹 송 · 전투 피해 절반',conspiracy:'컨스피러시 · 조건부 소환 마력 0G',
    sagaBreak:'장비 카드 사용 금지',sagaFear:'침략 금지',bind:'바인드 · 행동 금지'}[p.status]||C.cards.find(c=>C.combo.key(c)===p.status)?.name||p.status):
    p.word!=null?'다음 주사위 '+p.word:p.reverse?'역방향 이동':p.antiMagic?'안티 매직':p.invisible?'인비저빌리티':p.dream?'드림 테레인':p.sagaClemency?'다음 이동 통행료 면제':p.sagaService?'다음 요새 보너스 +50%':p.sagaFeast?'다음 주회 보너스 +50%':null;
  if(effect){
    const turns=p.enchantDeadline-C.combo.turnTick(s);
    const rolls=p.diceLimitRolls??p.hasteRolls;
    const remaining=p.status==='bind'?'':rolls>0?' · '+rolls+'회 굴림 남음':turns>0?' · '+Math.ceil(turns/s.players.length)+'라운드 남음':'';
    rows.push(['셉터 인챈트',effect+remaining]);
  }
  $('seatStats').replaceChildren(...rows.flatMap(([label,value])=>[el('dt',label),el('dd',value)]));
  // Every hand lies open, as in the original: any cepter's cards can be read here, one card's panel at a time.
  // Only the invader's hand is kept from view while the defender chooses, so the item played face down stays unknown.
  let open=$('seatHand');
  if(!open){open=el('div');open.id='seatHand';$('seatStats').after(open);}
  const sealed=s.phase==='defend'&&seat===(s.battle.attackerSeat??s.turn);
  const strip=el('div',null,'seat-cards'),panel=el('div',null,'seat-card-panel');
  open.replaceChildren(el('h3',sealed?'손패 · 아이템을 고르는 동안에는 볼 수 없습니다':'손패 · '+p.hand.length+'장'),strip,panel);
  if(!sealed)p.hand.forEach(id=>{
    const card=btn('',()=>{
      for(const other of strip.children)other.setAttribute('aria-pressed',String(other===card));
      panel.replaceChildren(cardInfo(C.cards[id],p));
    },'seat-card');
    const face=cardSeal(id);face.alt='';card.append(face);card.setAttribute('aria-label',C.cards[id].name);card.setAttribute('aria-pressed','false');
    strip.append(card);
  });
}
