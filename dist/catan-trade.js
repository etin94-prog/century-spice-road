"use strict";
// What a Catan player holds and chooses outside the island, on the table's page and on a phone of TV mode alike:
// trading several cards at once, picking the neighbour a robber visits, the building costs and the two big awards.
const CatanTrade=(()=>{
  const names=Catan.resources,KINDS=['offer','bank'];
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
  const key=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const say=bag=>bag.flatMap((n,r)=>n?[names[r]+' '+n]:[]).join(' · ');
  const picture=(name,cls)=>{const i=el('img',cls);i.src=CatanLook.file(name);i.alt='';return i;};
  const paint=(e,j)=>{e.style.setProperty('--seat',colors[j]);e.style.setProperty('--ink',inks[j]);return e;};
  // A player as a key: the colour, the name and what everybody can see.
  function person(s,j,fn,facts=true){
    const b=paint(key('',fn,'who'),j);
    b.append(el('b','',s.players[j].name));
    if(facts)b.append(el('small','',sum(s.players[j].hand)+'장 · '+Catan.points(s,j,false)+'점'));
    return b;
  }
  // The neighbours of the robber side by side: one tap takes a card from one of them.
  function victims(s,seats,take){
    const row=el('div','people');
    for(const j of [...seats].sort((a,b)=>a-b)){
      const b=person(s,j,()=>take(j),false);
      b.setAttribute('aria-label',s.players[j].name+'에게서 가져오기');
      b.append(picture('village-'+j,'whoPiece'),CatanCards.pile(sum(s.players[j].hand),s.players[j].name+' 자원',null),el('small','','자원 '+sum(s.players[j].hand)+'장 · '+Catan.points(s,j,false)+'점'));
      row.append(b);
    }
    return row;
  }

  // ---- The robber draws a card: the hand of the one he robs is held out face down, and one card is pulled from it ----
  // prey: whom, and which card is being looked at (-1: none yet). The order of a hidden hand is nobody's business, so any
  // card of the fan is as good as any other: the engine draws it, and the shared screen shows the place it came from.
  let prey=null;
  const MOST=24,card=()=>{const c=CatanCards.pile(1,'',null);c.querySelector('.ccCount')?.remove();c.setAttribute('aria-hidden','true');return c;};
  // Where the cards of a fan lie in a box of this width: [x, y, turn] of each one's middle, from the middle of the box.
  const fanned=(n,wide,card)=>{const gap=Math.min(card*.62,(wide-card*1.25)/Math.max(1,n-1)),turn=Math.min(6,46/n);return Array.from({length:n},(_,i)=>{const k=i-(n-1)/2;return [k*gap,Math.pow(Math.abs(k)/Math.max(1,n/2),2)*card*.28,k*turn];});};
  function robbery(s,seats,take,again){
    const only=seats.length===1?seats[0]:null;
    if(prey&&(!seats.includes(prey.to)||prey.mark!==mark(s)))prey=null;
    if(!prey&&only==null)return victims(s,seats,j=>{prey={to:j,pick:-1,mark:mark(s)};again();CatanTrade.onPick?.();});
    prey??={to:only,pick:-1,mark:mark(s)};
    const me=prey,n=Math.min(MOST,sum(s.players[me.to].hand)),box=el('section','robbery'),head=el('p','robHead'),name=el('b','seatName',s.players[me.to].name),fan=el('div','robFan'),go=el('button','primary','이 카드 뽑기'),foot=el('div','robFoot');
    name.style.setProperty('--seat',colors[me.to]);name.style.setProperty('--ink',inks[me.to]);
    head.append(name,' 님의 패 '+sum(s.players[me.to].hand)+'장',el('small','','카드를 고르고 위로 당겨 뽑으세요'));
    fan.style.setProperty('--n',n);
    const cards=Array.from({length:n},(_,i)=>{const b=el('button','robCard');b.type='button';b.setAttribute('aria-label',(i+1)+'번째 카드');b.append(card());fan.append(b);return b;});
    let done=false,drag=null;
    const size=()=>cards[0].offsetWidth||80,lay=(up=0)=>{const at=fanned(n,fan.clientWidth||340,size());cards.forEach((c,i)=>{const on=i===me.pick,[x,y,turn]=at[i],lift=on?Math.max(up,size()*.26):0;c.style.transform='translate(-50%,0) translate('+x.toFixed(1)+'px,'+(y-lift).toFixed(1)+'px) rotate('+(on?turn*.4:turn).toFixed(1)+'deg)'+(on?' scale(1.06)':'');c.setAttribute('aria-pressed',String(on));c.style.zIndex=on?50:i;});go.disabled=me.pick<0;};
    const look=i=>{if(me.pick===i)return;me.pick=i;CatanTrade.onPick?.();};
    const draw=()=>{if(done||me.pick<0)return;done=true;prey=null;cards[me.pick].classList.add('gone');fan.classList.add('drawn');navigator.vibrate?.(18);take(me.to,me.pick,n);};
    const nearest=x=>{const r=fan.getBoundingClientRect(),at=fanned(n,r.width,size());let best=0;at.forEach((v,i)=>{if(Math.abs(r.left+r.width/2+v[0]-x)<Math.abs(r.left+r.width/2+at[best][0]-x))best=i;});return best;};
    fan.onpointerdown=e=>{if(done||e.button)return;e.preventDefault();try{fan.setPointerCapture(e.pointerId);}catch{}const i=nearest(e.clientX);drag={y:e.clientY,again:i===me.pick,far:0};look(i);fan.classList.add('held');lay();};
    // Sideways runs along the fan; once a card is pulled out it stays the one.
    fan.onpointermove=e=>{if(!drag||done)return;const up=drag.y-e.clientY;drag.far=Math.max(drag.far,Math.abs(up));if(up<size()*.3){const i=nearest(e.clientX);if(i!==me.pick){drag.again=false;drag.far=99;look(i);}}lay(up);fan.toggleAttribute('data-out',up>size()*.75);};
    fan.onpointerup=e=>{if(!drag)return;const up=drag.y-e.clientY,tap=drag.again&&drag.far<8;drag=null;fan.classList.remove('held');fan.removeAttribute('data-out');if(up>size()*.75||tap)draw();else lay();};
    fan.onpointercancel=()=>{drag=null;fan.classList.remove('held');lay();};
    cards.forEach((c,i)=>c.onclick=e=>{if(e.detail)return;if(me.pick===i)draw();else{look(i);lay();}}); // keys; fingers are heard above
    go.type='button';go.onclick=draw;foot.append(go);
    if(only==null){const back=el('button','','다른 사람 고르기');back.type='button';back.onclick=()=>{prey=null;CatanTrade.onPick?.();again();};foot.prepend(back);}
    box.append(head,fan,foot);requestAnimationFrame(()=>{lay();new ResizeObserver(()=>lay()).observe(fan);});lay();
    return box;
  }
  // The one who may be robbed holds the cards out: every card by itself, face up, on the phone of the owner alone.
  function heldOut(s,me,who){
    const box=el('section','robbery heldOut'),fan=el('div','robFan'),all=s.players[me].hand.flatMap((n,r)=>Array(n).fill(r)).slice(0,MOST);
    const head=el('p','robHead'),name=el('b','seatName',s.players[who].name);name.style.setProperty('--seat',colors[who]);name.style.setProperty('--ink',inks[who]);
    head.append(name,' 님이 카드를 뽑으려고 해요',el('small','','내 패에서 한 장을 보지 않고 가져갑니다'));
    const cards=all.map((r,i)=>{const c=el('div','robCard');c.append(CatanCards.resource(r,R[r],null));c.style.zIndex=i;fan.append(c);return c;});
    box.append(head,fan);const lay=()=>{if(!cards.length)return;fanned(cards.length,fan.clientWidth||340,cards[0].offsetWidth||80).forEach(([x,y,turn],i)=>{cards[i].style.transform='translate(-50%,0) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+turn.toFixed(1)+'deg)';});};
    requestAnimationFrame(()=>{lay();new ResizeObserver(lay).observe(fan);});
    return box;
  }
  // One card turned over in the middle of the screen, for the eyes of whoever holds it.
  function peek(r,text){
    document.querySelector('.tvPeek')?.remove();
    const box=el('div','tvPeek');box.setAttribute('role','status');box.append(el('b','',text),CatanCards.resource(r,R[r],null));
    box.onclick=()=>box.remove();document.body.append(box);setTimeout(()=>box.remove(),3200);
  }

  // ---- Trading: with whom, which cards, and the key with what became of the offer ----
  // t: {to: a seat, -1 for the bank or null, gives, wants: how many of each, sent, result}
  let t=null;
  const size=s=>s.players[0].hand.length,fresh=(s,to=null)=>({to,gives:Array(size(s)).fill(0),wants:Array(size(s)).fill(0),sent:false,result:null});
  const close=()=>{t=null;};
  const mark=s=>s.log.join('|')+(s.offers||0);
  // The state changed. An offer of mine that came back leaves the panel open with the answer. Returns the choice to show.
  function news(s,me,mine){
    if(!t)return null;
    if(!mine||s.phase!=='turn'){if(s.phase==='offer'&&s.offer.from===me)t.asked=true;else t=null;return null;}
    if(t.sent){
      if(!t.asked&&t.log===mark(s))return null; // still on its way
      t.result=t.to<0?'done':/교환 수락$/.test(s.log[0]||'')?'yes':'no';t.poor=t.result==='no'&&/자원이 없어/.test(s.log[0]);t.sent=false;
      if(t.result!=='no'){t.gives.fill(0);t.wants.fill(0);}
      return t.to<0?'bank':'offer';
    }
    return null;
  }
  const refused=()=>{if(t)t.sent=false;};
  function slot(s,r,{count,chosen,add,less,label,off}){
    const box=el('div','tradeSlot'),b=CatanCards.resource(r,names[r],count,'button');
    b.type='button';b.disabled=off;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(chosen>0));b.onclick=add;
    box.append(b);
    if(chosen)box.append(Object.assign(el('b','tradeN','×'+chosen),{ariaHidden:'true'}));
    if(chosen&&less){const m=key('−',less,'tradeLess');m.setAttribute('aria-label',names[r]+' 하나 빼기');box.append(m);}
    return box;
  }
  // Who hands over to whom: two name plates in the seats' colours and a thick arrow between them.
  const plate=(s,j,me)=>{const e=el('b','plate',j===me?'나':j==null?'상대':j<0?'은행':s.players[j].name);return j>=0&&j!=null?paint(e,j):e;};
  const flow=(s,a,b,me)=>{const f=el('span','flow'),arrow=el('i','flowArrow');f.append(plate(s,a,me),arrow,plate(s,b,me));return f;};
  // One side of the trade: a tray in the colour of the one whose cards they are. out: they leave me.
  function shelf(s,me,title,out,other,slots){
    const d=el('div','tradeRow '+(out?'out':'in')),h=el('h3','',title),c=el('div','tradeCards'),j=out?me:other;
    if(j>=0&&j!=null)paint(d,j);
    h.append(out?flow(s,me,other,me):flow(s,other,me,me));c.append(...slots);d.append(h,c);return d;
  }
  // The whole trade in small cards, as it will happen.
  function recap(s,me,other,gives,wants){
    const box=el('span','recap');
    box.setAttribute('role','img');box.setAttribute('aria-label',say(gives)+' → '+say(wants));
    for(const [out,bag] of [[true,gives],[false,wants]]){
      const line=el('span','recapLine '+(out?'out':'in')),cards=el('span','recapCards');
      bag.forEach((n,r)=>{if(!n)return;const c=CatanCards.resource(r,names[r],null);c.classList.add('mini');cards.append(c);if(n>1)cards.append(el('b','','×'+n));});
      line.append(...(out?[plate(s,me,me),el('i','flowArrow'),cards,el('i','flowArrow'),plate(s,other,me)]:[plate(s,other,me),el('i','flowArrow'),cards,el('i','flowArrow'),plate(s,me,me)]));box.append(line);
    }
    return box;
  }
  // box: where the panel goes. act(action): plays or sends it. many: several cards on a side are allowed at this table.
  function draw(box,{state:s,me,actions,act,many,pick,leave}){
    box.className='trade';box.setAttribute('aria-label','교환');
    const hand=s.players[me].hand,last=el('div','tradeDo'),status=el('p','tradeStatus');status.setAttribute('role','status');
    if(s.phase==='offer'&&s.offer.from!==me){
      const {gives,wants}=Catan.offerBags(s.offer,hand.length),can=actions.some(a=>a[0]==='accept'),top=el('div','tradeWho'),who=person(s,s.offer.from,null);
      who.disabled=true;who.setAttribute('aria-pressed','true');top.append(who,el('span','','님의 교환 제안'));
      const cards=bag=>bag.flatMap((n,r)=>n?[slot(s,r,{count:null,chosen:n,label:names[r]+' '+n+'장',off:true})]:[]);
      const yes=key('수락',()=>act(['accept']),'primary');yes.disabled=!can;
      const short=wants.flatMap((n,r)=>n>hand[r]?[names[r]+' '+(n-hand[r])+'장']:[]);
      status.textContent=can?'':short.length?short.join(', ')+'이 모자라 수락할 수 없습니다.':'';
      last.append(yes,key('거절',()=>act(['reject'])),status);
      box.classList.add('incoming');box.replaceChildren(top,shelf(s,me,'내가 받는 카드',false,s.offer.from,cards(gives)),shelf(s,me,'내가 주는 카드',true,s.offer.from,cards(wants)),last);return;
    }
    t??=fresh(s,pick==='bank'?-1:null);
    const again=()=>draw(box,{state:s,me,actions,act,many,pick,leave}),change=f=>()=>{if(t.sent)return;t.result=null;f();again();};
    queueMicrotask(()=>CatanTrade.onPick?.());
    const offers=actions.filter(a=>a[0]==='offer'),banks=actions.filter(a=>a[0]==='bank'),bank=t.to===-1,locked=t.sent;
    const rate=r=>banks.find(a=>a[1]===r)?.[3];
    const top=el('div','tradeWho');
    s.players.forEach((_,j)=>{if(j===me)return;const b=person(s,j,change(()=>{if(t.to===-1)t=fresh(s);t.to=j;}));b.disabled=locked||!offers.length;b.setAttribute('aria-pressed',String(t.to===j));top.append(b);});
    const b=key('은행·항구',change(()=>{t=fresh(s,-1);}),'who');b.disabled=locked||!banks.length;b.setAttribute('aria-pressed',String(bank));top.append(b);
    const out=key('✕ 닫기',()=>{close();leave();},'tradeClose');out.disabled=locked;top.append(out);
    const give=names.slice(0,hand.length).map((name,r)=>slot(s,r,{count:hand[r]-t.gives[r],chosen:t.gives[r],off:locked||(bank?!rate(r):hand[r]<=t.gives[r]),
      label:'주는 카드 '+name+' · 보유 '+hand[r]+'장'+(t.gives[r]?' · '+t.gives[r]+'장 선택':''),
      add:change(()=>{if(bank){t.gives.fill(0);t.gives[r]=rate(r);}else{if(!many)t.gives.fill(0);t.gives[r]++;}t.wants[r]=0;}),less:locked||bank?null:change(()=>{t.gives[r]--;})}));
    const want=names.slice(0,hand.length).map((name,r)=>slot(s,r,{count:null,chosen:t.wants[r],off:locked||t.wants[r]>=19||bank&&!s.bank[r],
      label:'받는 카드 '+name+(t.wants[r]?' · '+t.wants[r]+'장 선택':''),
      add:change(()=>{if(bank||!many)t.wants.fill(0);t.wants[r]++;t.gives[r]=0;}),less:locked||bank?null:change(()=>{t.wants[r]--;})}));
    const full=sum(t.gives)&&sum(t.wants);let move=null;
    if(full&&bank){const r=t.gives.findIndex(Boolean),w=t.wants.findIndex(Boolean);move=banks.find(a=>a[1]===r&&a[2]===w);}
    else if(full&&t.to!=null)move=sum(t.gives)===1&&sum(t.wants)===1?['offer',t.gives.findIndex(Boolean),t.wants.findIndex(Boolean),t.to]:['deal',t.to,Catan.bagCode(t.gives),Catan.bagCode(t.wants)];
    const go=key(bank?'교환하기':'교환 제안',()=>{t.sent=true;t.asked=false;t.log=mark(s);t.result=null;again();act(move);},'primary');go.disabled=locked||!move;
    const name=t.to>=0&&t.to!=null?s.players[t.to].name:'';
    status.dataset.state=locked?'wait':t.result||'';
    status.textContent=locked?(bank?'교환하는 중…':name+' 님의 답을 기다리는 중…'):t.result==='yes'?'✓ '+name+' 님이 수락했습니다.':t.result==='no'?(t.poor?'✕ '+name+' 님에게 그 자원이 없어 바로 거절되었습니다.':'✕ '+name+' 님이 거절했습니다.'):t.result==='done'?'✓ 은행과 교환했습니다.':
      t.to==null?'상대를 고르세요.':full?'':!sum(t.gives)?'줄 카드를 누르세요.'+(many&&!bank?' 누를 때마다 한 장씩 늘어납니다.':''):'받을 카드를 누르세요.';
    if(full&&t.to!=null&&!t.result)last.append(recap(s,me,t.to,t.gives,t.wants));
    last.append(go,status);
    box.replaceChildren(top,shelf(s,me,'내가 주는 카드',true,t.to,give),shelf(s,me,'내가 받는 카드',false,t.to,want),last);
  }

  // ---- The card of building costs every player has, with the two awards ----
  const COSTS={road:['도로','road2',[1,1,0,0,0],''],village:['마을','village',[1,1,1,1,0],'1점'],city:['도시','city',[0,0,0,2,3],'2점'],ship:['배','ship',[1,0,1,0,0],''],recruit:['기사 모집·승급','knight',[0,0,1,0,1],''],activate:['기사 활성화','knight',[0,0,0,1,0],''],wall:['성벽','',[0,2,0,0,0],'손패 한도 +2'],buy:['발전 카드','',[0,0,1,1,1],'?']};
  const AWARDS={road:['최장 도로','이어진 도로 5개 이상'],army:['최대 기사단','사용한 기사 3장 이상'],port:['항구왕','항구 건물 점수 3점 이상']};
  const mini=r=>{const c=CatanCards.resource(r,names[r],null);c.classList.add('mini');return c;};
  function award(s,k,note=true){
    const [title,rule]=AWARDS[k],owner=s.awards[k],c=el('div','prize');
    c.append(picture('prize-'+k,'prizeArt'),el('b','',title),el('i','prizePoints','2점'));
    if(note)c.append(el('small','',rule),owner>=0?paint(el('em','',s.players[owner].name),owner):el('em','none','아직 없음'));
    c.setAttribute('role','img');c.setAttribute('aria-label',title+' 2점 · '+rule+(owner>=0?' · '+s.players[owner].name:''));
    return c;
  }
  const awards=s=>['road','army',...(s.mode==='ports'?['port']:[])].filter(k=>s.mode!=='knights'||k!=='army');
  function costs(s,me){
    const box=el('section','costCard'),hand=me>=0?s.players[me].hand:null,seat=me>=0?me:0;
    const list=s.mode==='knights'?['road','village','city','recruit','activate','wall']:s.mode==='sea'?['road','ship','village','city','buy']:['road','village','city','buy'];
    for(const k of list){
      const [title,pic,cost,note]=COSTS[k],row=el('div','costRow'),cards=el('span','costCards'),can=hand&&cost.every((n,r)=>hand[r]>=n);
      const held=(hand||[]).slice();
      cost.forEach((n,r)=>{for(let i=0;i<n;i++){const c=mini(r);if(hand&&held[r]--<=0)c.classList.add('lack');cards.append(c);}});
      const art=el('span','costArt');
      if(k==='buy')art.append(CatanCards.pile(1,'발전 카드'));else if(k==='wall')art.textContent='🧱';else art.append(picture(pic+'-'+seat,''));
      row.classList.toggle('can',!!can);row.append(art,el('b','',title),cards,el('small','',can?'지금 가능'+(note&&note!=='?'?' · '+note:''):note));
      row.setAttribute('aria-label',title+' '+say(cost)+(can?' · 지금 가능':''));box.append(row);
    }
    const row=el('div','prizes');row.append(...awards(s).map(k=>award(s,k)));box.append(row);
    return box;
  }
  function showCosts(s,me){
    const d=el('dialog','costDialog'),shut=key('닫기',()=>d.close(),'primary');
    d.append(el('h2','','건설 비용 카드'),costs(s,me),shut);d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d)d.close();};
    document.body.append(d);d.showModal();
  }

  // ---- What a development or progress card does, large in the middle of the screen ----
  const DOES={
    knight:'도둑을 다른 땅으로 옮기고, 그 땅 옆에 건물이 있는 사람 한 명에게서 자원 1장을 무작위로 가져옵니다. 사용한 기사가 3장 이상이면서 가장 많으면 최대 기사단 2점을 받습니다.',
    point:'가지고만 있어도 1점입니다. 따로 사용하지 않고, 다른 사람에게는 게임이 끝날 때 공개됩니다.',
    road:'도로 2개를 자원 없이 바로 놓습니다.',
    plenty:'은행에서 원하는 자원 2장을 골라 받습니다. 같은 자원 2장도 됩니다.',
    monopoly:'자원 한 가지를 말하면 다른 모든 사람이 가진 그 자원을 전부 가져옵니다.',
    tradeMonopoly:'직물·종이·화폐 중 하나를 고르면 다른 모든 사람에게서 그 상품을 1장씩 받습니다.',
    resourceMonopoly:'자원 하나를 고르면 다른 모든 사람에게서 그 자원을 최대 2장씩 받습니다.',
    merchantFleet:'고른 자원이나 상품 하나를 이번 차례 동안 은행과 2:1로 바꿀 수 있습니다.',
    mining:'내 건물 옆에 있는 산 하나마다 광석 2장을 받습니다.',
    irrigation:'내 건물 옆에 있는 밭 하나마다 곡물 2장을 받습니다.',
    engineer:'내 도시 하나에 성벽을 공짜로 세웁니다. 손패 한도가 2장 늘어납니다.',
    medicine:'광석 2장과 곡물 1장만 내고 마을을 도시로 바꿉니다.',
    constitution:'바로 공개되는 1점입니다.',printer:'바로 공개되는 1점입니다.',
    warlord:'내 기사를 모두 공짜로 활성화합니다.',
    bishop:'도둑을 옮기고, 그 땅 옆에 건물이 있는 사람 모두에게서 1장씩 가져옵니다.',
    alchemy:'주사위를 굴리기 전에 사용합니다. 두 주사위의 눈을 내가 정합니다.',
    crane:'상품 1장을 덜 내고 도시를 개선합니다.',
    invention:'땅 두 곳의 숫자를 서로 바꿉니다. 2, 6, 8, 12는 바꿀 수 없습니다.',
    roadworks:'도로 2개를 자원 없이 바로 놓습니다.',
    smith:'내 기사 둘을 공짜로 한 단계씩 올립니다.',
    harbor:'다른 사람에게 자원 1장을 주고 그 사람의 상품 1장을 받습니다. 한 사람과 한 번씩 할 수 있습니다.',
    guild:'나보다 점수가 높은 사람의 손패를 보고 2장을 골라 가져옵니다.',
    merchant:'내 건물 옆 땅에 상인을 놓습니다. 그 땅의 자원을 2:1로 바꿀 수 있고, 상인을 가진 동안 1점입니다.',
    diplomacy:'끝이 열린 도로 하나를 치웁니다. 내 도로라면 다른 곳에 다시 놓습니다.',
    spy:'다른 사람의 진보 카드를 보고 1장을 가져옵니다.',
    intrigue:'내 도로와 이어진 상대 기사 하나를 밀어냅니다.',
    sabotage:'점수가 나와 같거나 높은 사람은 모두 손패 절반을 버립니다.',
    treason:'상대 한 명이 기사 하나를 내놓고, 나는 같은 힘의 기사를 놓습니다.',
    wedding:'나보다 점수가 높은 사람마다 카드 2장을 내게 줍니다.',
  };
  // face: a card element. note: whether it can be used now. use: plays it, if it can be.
  function explain(face,title,text,note='',lead='',use=null){
    document.querySelector('.cardDialog')?.remove();
    const d=el('dialog','costDialog cardDialog'),shut=key('닫기',()=>d.close(),'primary'),words=el('div','cardWords');
    words.append(...(lead?[el('small','',lead)]:[]),el('h2','',title),el('p','',text),...(note?[el('p','cardNote',note)]:[]));
    face.classList.add('cardLarge');
    const body=el('div','cardBody');body.append(face,words);
    const keys=el('div','cardKeys');if(use){shut.className='';keys.append(key('사용하기',()=>{d.close();use();},'primary'));}keys.append(shut);
    d.append(body,keys);d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d)d.close();};
    document.body.append(d);d.showModal();return d;
  }
  // A held card that tells what it does when it is touched.
  function telling(card,show){
    card.setAttribute('role','button');card.tabIndex=0;card.classList.add('tells');card.setAttribute('aria-label',card.getAttribute('aria-label')+' · 눌러서 설명 보기');
    card.onclick=show;card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show();}};
    return card;
  }
  function devCard(s,j,k,lead='',use=null){
    const q=s.players[j],kind=CatanCards.devKinds[k],title=Catan.cards[k];
    const note=k===1?'':q.dev[k]?(s.turn!==j?'내 차례에 사용할 수 있습니다.':s.played?'발전 카드는 한 차례에 한 장만 사용할 수 있습니다. 다음 내 차례에 사용하세요.':use?'지금 사용할 수 있습니다.':s.phase!=='turn'?'지금 하던 일을 먼저 마치세요.':'지금은 놓을 자리나 받을 자원이 없습니다.'):'이번 차례에 산 카드는 다음 내 차례부터 사용할 수 있습니다.';
    return explain(CatanCards.emblemCard(kind,title,null,{label:title}),title,DOES[kind],note,lead,use);
  }
  function progressCard(c,lead='',use=null){
    const title=CatanCities.names[c.card];
    return explain(CatanCards.emblemCard(CatanCards.trackKinds[c.track],title,null,{label:title}),title,DOES[c.card],use?'지금 사용할 수 있습니다.':'',lead||CatanCities.tracks[c.track]+' 진보 카드',use);
  }
  return {robbery,heldOut,peek,get robbing(){return prey?[prey.to,prey.pick]:null;},DOES,explain,telling,devCard,progressCard,KINDS,draw,news,refused,close,victims,costs,showCosts,award,awards,say,get open(){return !!t;},get partner(){return t?.to??-9;},onPick:null,get waiting(){return !!t?.sent;}};
})();
