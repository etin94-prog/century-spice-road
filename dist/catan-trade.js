"use strict";
// What a Catan player holds and chooses outside the island, on the table's page and on a phone of TV mode alike:
// trading several cards at once, picking the neighbour a robber visits, the building costs and the two big awards.
const CatanTrade=(()=>{
  const names=Catan.resources,KINDS=['offer','bank'];
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
  const key=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const say=bag=>bag.flatMap((n,r)=>n?[names[r]+' '+n]:[]).join(' · ');
  const picture=(name,cls)=>{const i=el('img',cls);i.src='art/catan/'+name+'.webp';i.alt='';return i;};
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

  // ---- Trading: with whom, which cards, and the key with what became of the offer ----
  // t: {to: a seat, -1 for the bank or null, gives, wants: how many of each, sent, result}
  let t=null;
  const size=s=>s.players[0].hand.length,fresh=(s,to=null)=>({to,gives:Array(size(s)).fill(0),wants:Array(size(s)).fill(0),sent:false,result:null});
  const close=()=>{t=null;};
  // The state changed. An offer of mine that came back leaves the panel open with the answer. Returns the choice to show.
  function news(s,me,mine){
    if(!t)return null;
    if(!mine||s.phase!=='turn'){if(s.phase==='offer'&&s.offer.from===me)t.asked=true;else t=null;return null;}
    if(t.sent){
      if(!t.asked&&t.log===s.log.join('|'))return null; // still on its way
      t.result=t.to<0?'done':/교환 수락$/.test(s.log[0]||'')?'yes':'no';t.sent=false;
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
    const go=key(bank?'교환하기':'교환 제안',()=>{t.sent=true;t.asked=false;t.log=s.log.join('|');t.result=null;again();act(move);},'primary');go.disabled=locked||!move;
    const name=t.to>=0&&t.to!=null?s.players[t.to].name:'';
    status.dataset.state=locked?'wait':t.result||'';
    status.textContent=locked?(bank?'교환하는 중…':name+' 님의 답을 기다리는 중…'):t.result==='yes'?'✓ '+name+' 님이 수락했습니다.':t.result==='no'?'✕ '+name+' 님이 거절했습니다.':t.result==='done'?'✓ 은행과 교환했습니다.':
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
  return {KINDS,draw,news,refused,close,victims,costs,showCosts,award,awards,say,get open(){return !!t;},get waiting(){return !!t?.sent;}};
})();
