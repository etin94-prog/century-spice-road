'use strict';
(async()=>{
 const F=FriendRules,$=id=>document.getElementById(id),desk=$('desk'),frame=$('island');
 const url=new URL(location.href),id=roomIdFromUrl(),test=['127.0.0.1','localhost'].includes(location.hostname)&&url.searchParams.has('emulator');
 const titles={poker:'리밋 홀덤',nl:'노리밋 홀덤',blackjack:'블랙잭',hula:'훌라',tichu:'티츄',...Catan.modes};
 const names={hit:'히트',stand:'스탠드',double:'더블',split:'스플릿',insure:'보험',decline:'보험 패스',check:'체크',call:'콜',raise:'레이즈',fold:'폴드',draw:'한 장 받기',stop:'스톱',meld:'등록',attach:'붙이기',discard:'버리기',thanks:'땡큐',grand:'그랜드 티츄',small:'스몰 티츄',skip:'넘기기',pass:'패스'};
 let mode=id?F.modes[parseInt(id[3],16)]:url.searchParams.get('game'),n=Number(id?.[4]),db,me,data,s,tick=0,busy=false,clock=0,timer,choice=[],last='',notice,stamp='',autoTest=false;
 const levels=Array(4).fill('Medium'),range=n=>Array.from({length:n},(_,i)=>i);
 // Rules cap a room at 10,000 records. One 4-seat Catan game used up to ~3,500,
 // so a rematch past this point continues in a fresh room with the same seats.
 const MOVE_AT=test&&+url.searchParams.get('moveAt')||5000,CAP=10000;
 const carryKey=key=>'__friends.carry.'+key;
 let carry=null,next=null,moving=false;
 try{carry=id&&JSON.parse(sessionStorage.getItem(carryKey(id))||'null')}catch{}
 if(carry)carry.levels?.forEach((v,i)=>levels[i]=v);
 const options=(items,selected,labels={})=>items.map(x=>'<option value="'+x+'" '+(x===selected?'selected':'')+'>'+(labels[x]||x)+'</option>').join('');
 function warn(e){clearTimeout(notice);$('notice').textContent=e.message||e;notice=setTimeout(()=>$('notice').textContent='',4200)}
 const ref=(path='')=>roomRef(db,id,path,'tables');
 const recent='__friends.recent';
 let links=[];
 try{
  links=JSON.parse(localStorage.getItem(recent)||'[]').filter(x=>/^fb9[0-9a-f]{29}$/.test(x.key)&&Date.now()-x.at<604800000&&x.local===test);
  localStorage.setItem(recent,JSON.stringify(links))
 }catch{links=[]}
 if(!id){
  desk.innerHTML='<article><h2>친구 테이블</h2><label>게임<select id="mode">'+options(F.modes,mode,titles)+'</select></label><label>전체 인원<select id="count"></select></label><p>두 명부터 시작 · 빈자리는 AI가 채워요. 이탈 후 8초부터 대행합니다.</p><p>친구끼리 즐기는 연습방입니다. 방 전용 칩은 계정에 반영되지 않습니다. 신뢰하는 친구에게만 링크를 보내세요.</p><button id="create">초대방 만들기</button></article>';
  links.forEach(x=>{
   const target=new URL(location.href);target.searchParams.set('table',x.key);
   const a=document.createElement('a');a.href=target;a.textContent=(titles[F.modes[parseInt(x.key[3],16)]]||'친구')+' · '+x.key[4]+'인 다시 입장 · '+new Date(x.at).toLocaleDateString();
   const row=document.createElement('p');row.append(a);desk.append(row)
  });
  $('mode').onchange=()=>{mode=$('mode').value;$('count').innerHTML=options(F.sizes(mode),4)};$('mode').onchange();
  $('create').onclick=async e=>{
   e.target.disabled=true;
   try{
    const d=await firebaseService(),key='fb9'+F.modes.indexOf(mode).toString(16)+$('count').value+crypto.randomUUID().replaceAll('-','').slice(5);
    await d.set(roomRef(d,key,'','tables'),{host:d.uid,seed:crypto.getRandomValues(new Uint32Array(1))[0],format:2});
    url.searchParams.delete('game');url.searchParams.set('table',key);location.assign(url)
   }catch(err){warn(err);e.target.disabled=false}
  };return
 }
 if(!id.startsWith('fb9')||!mode||!F.sizes(mode).includes(n))return warn('초대 주소를 확인하세요.');
 $('title').textContent=titles[mode];$('link').hidden=false;
 $('link').onclick=()=>{$('url').value=location.href;$('invite').showModal()};
 $('close').onclick=()=>$('invite').close();
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('copy').textContent='복사 완료'}catch{$('url').select();document.execCommand('copy')}};
 $('share').onclick=async()=>{if(!navigator.share)return location.href='mailto:?body='+encodeURIComponent(location.href);try{await navigator.share({title:titles[mode],url:location.href})}catch{}};
 function lobby(){
  const humans=1+Object.keys(data.seats||{}).length;
  desk.innerHTML='<article><h2>'+humans+' / '+n+'명 · 친구 대기실</h2>'+range(n).map(i=>'<label>'+(i<humans?(i===me?'나':'친구')+' · 대행 AI':'빈자리 AI')+(me?'':'<select data-level="'+i+'">'+options(F.levels,levels[i])+'</select>')+'</label>').join('')+'<p>우측 상단의 초대 버튼으로 링크를 보내세요. 진행 중에는 같은 브라우저로 다시 입장하세요.</p>'+(me?'방장이 시작할 때까지 기다려 주세요.':'<button id="start" '+(humans<2?'disabled':'')+'>대국 시작</button>')+'</article>';
  desk.querySelectorAll('select').forEach(el=>el.onchange=()=>levels[el.dataset.level]=el.value);
  if(!me)$('start').onclick=async e=>{
   const config={humans,total:n,substitutes:levels.slice(0,humans)};
   for(let i=humans;i<n;i++)config['level'+i]=levels[i];
   e.target.disabled=true;
   try{await db.runTransaction(ref('config'),old=>old===null?config:undefined,{applyLocally:false})}catch(err){warn(err);lobby()}
  };
  // A carried rematch starts by itself once every previous player is seated.
  if(!me&&carry?.humans===humans&&!carry.started){carry.started=true;$('start').click()}
 }
 const human=i=>i<data.config.humans,seat=i=>(i+1)+(i===me?' 나':human(i)?' 친구':' AI'),level=i=>human(i)?data.config.substitutes[i]:data.config['level'+i];
 const can=()=>online.connected&&!busy&&tick%n===me&&F.actor(s)===me;
 function record(){
  const ctx={n,room:id,round:s.round,friend:true,game:s.g,peers:window.MatchHistory?.seats(data).filter((v,i)=>v&&i!==me),points:s.scores?.[me]};
  window.MatchHistory?.capture(s.id,mode,titles[mode]+' · '+n+'인 '+(s.scores?.join(' / ')||''),s.scores?F.winner(s,me):null,level(me),ctx)
 }
 function sync(room){
  data=room;
  if(!data.config)return lobby();
  if(data.config.total!==n)throw Error('인원 설정 오류');
  if(!s){s=F.start(mode,n,data.seed,carry?.round||1);record()}
  let changed=false;
  while(data.moves?.['t'+tick]){
   const row=data.moves['t'+tick],i=tick%n,a=JSON.parse(row.action);tick++;
   if(s.scores){
    if(i===0&&typeof a?.next==='string'&&/^fb9[0-9a-f]{29}$/.test(a.next)&&a.next.slice(3,5)===id.slice(3,5))next=a.next;
    if(a==='again'&&human(i)&&!s.ready.includes(i))s.ready.push(i);
    if(s.ready.length===data.config.humans){s=F.start(mode,n,(s.seed+2654435769)>>>0,s.round+1);last='새 대국';choice=[];record()}
    continue
   }
   if(i!==F.actor(s)||a==='wait')continue;
   if(!F.apply(s,a))throw Error('대국 기록 오류 '+tick);
   last=seat(i)+(row.substitute?' 대행':'')+' · '+(names[a.kind||a.act||a]||(s.id==='blackjack'?'베팅':s.id==='tichu'?Array.isArray(a)?'교환':Tichu.labels[a.type]||'용 전달':'진행'));
   if(s.scores)record();
   changed=true;choice=[];
  }
  if(next&&!moving)follow();
  paint(changed);schedule()
 }
 // Everyone keeps their seat: seat k waits until seat k-1 is taken in the new room.
 async function follow(){
  moving=true;
  const levelsNow=range(n).map(i=>level(i)),round=s.round+1;
  try{sessionStorage.setItem(carryKey(next),JSON.stringify({levels:levelsNow,humans:data.config.humans,round,seat:me}))}catch{}
  if(me>1){
   const until=Date.now()+20000;
   while(Date.now()<until&&!(await db.get(roomRef(db,next,'seats/'+(me-1),'tables'))).val())await new Promise(r=>setTimeout(r,400))
  }
  const target=new URL(location.href);target.searchParams.set('table',next);location.assign(target)
 }
 async function moveRoom(){
  if(moving||busy)return;moving=true;
  try{
   const key='fb9'+id.slice(3,5)+crypto.randomUUID().replaceAll('-','').slice(5);
   await db.set(roomRef(db,key,'','tables'),{host:db.uid,seed:crypto.getRandomValues(new Uint32Array(1))[0],format:2});
   moving=false;await send({next:key});
   if(next!==key){moving=false;warn('새 방 안내를 기록하지 못했습니다. 다시 눌러 주세요.')}
  }catch(e){moving=false;warn(e)}
 }
 async function send(a,sub=false){
  if(busy||!online.connected)return;
  const i=tick%n,key=tick,row={n:tick,action:JSON.stringify(a)};
  if(sub){row.substitute=true;row.subLevel=level(i)}
  busy=true;
  try{await db.runTransaction(ref('moves/t'+key),old=>old===null?row:undefined,{applyLocally:false})}
  catch(e){if(tick===key&&!sub)warn(e)}
  finally{busy=false;paint();schedule()}
 }
 function schedule(){
  clearTimeout(timer);
  if(!s||busy||!online.connected)return;
  const i=tick%n,p=data.presence?.[i],sub=human(i)&&i!==me;
  if(sub&&(!p?.changed||p.connections))return;
  const delay=sub?Math.max(0,p.changed+8250-Date.now()-clock):0;
  const turn=i===F.actor(s);
  if(s.scores&&human(i)&&!s.ready.includes(i)&&!sub)return;
  if(turn&&i===me&&!autoTest)return;
  timer=setTimeout(()=>send(s.scores?(human(i)&&sub?'again':'wait'):turn?F.auto(s,level(i)):'wait',sub),delay+(test?5:turn?760:15)+(human(i)?0:me*100))
 }
 function play(a){
  if(!can())return;
  if(!F.apply(structuredClone(s),a))return warn('선택한 카드 또는 금액을 확인하세요.');
  send(a)
 }
 const label=c=>c==null?'◆':c>=52?['새','개','봉황','용'][c-52]:['♠','♥','♣','♦'][Math.floor(c/13)]+['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][c%13];
 const pieces=(arr=[],pick=false)=>arr.map(c=>{
  const j=choice.indexOf(c),tag=pick?'button':'span';
  return '<'+tag+' class="piece '+(c<52&&Math.floor(c/13)%2?'red ':'')+(j<0||!pick?'':'chosen')+'" '+(pick?'data-c="'+c+'"':'')+'>'+label(c)+(pick&&j>=0&&s.g.phase==='exchange'?'<small>'+(j+1)+'</small>':'')+'</'+tag+'>'
 }).join('');
 function paint(changed=false){
  const g=s.g,t=F.actor(s),on=can(),ready=tick%n===me&&!busy&&online.connected;
  $('status').textContent=tick>=CAP-n?'이 방의 기록 한도에 도달했습니다. 새 초대방을 만들어 주세요.':!online.connected?'다시 연결 중':s.scores?'결과 · '+s.round+'전':seat(t)+(on?' 차례':t===me?' 준비 중':' 차례')+' / 내 자리 '+(me+1);
  const key=[s.round,s.steps,on,s.ready.join(''),s.scores&&ready].join(':');
  if(stamp===key)return;stamp=key;
  const map=s.id==='catan'&&!s.scores;
  frame.hidden=!map;desk.hidden=map;
  if(map){
   if(!frame.hasAttribute('src')){frame.onload=()=>{stamp='';paint()};frame.src='catan.html?remote=1'}
   frame.contentWindow.showFriendTable?.(g,me,on,play);return
  }
  if(s.scores){
   desk.innerHTML='<article><h2>'+titles[mode]+' · 최종 순위</h2>'+range(n).sort((a,b)=>s.scores[b]-s.scores[a]).map(i=>'<p>'+(1+s.scores.filter(v=>v>s.scores[i]).length)+'위　'+seat(i)+'　'+s.scores[i]+'</p>').join('')+'<button id="again" '+(!ready||s.ready.includes(me)?'disabled':'')+'>'+(s.ready.includes(me)?'준비 완료':ready?'같은 멤버로 다시':'친구 준비 대기')+'</button></article>';
   $('again').onclick=()=>me===0&&tick>=MOVE_AT?moveRoom():send('again');return
  }
  let field='',hand=[],acts='',note='',handlers=[];
  function button(a,title=names[a]){acts+='<button data-a="'+(handlers.push(a)-1)+'">'+title+'</button>'}
  const seats=range(n).map(i=>{
   const p=g.players?.[i]||g.p?.[i]||g.seats?.[i],info=s.id==='poker'?p.chips+'칩 · '+p.bet+' 베팅 '+p.last:s.id==='hula'?p.cards.length+'장':s.id==='tichu'?p.hand.length+'장 · '+g.totals[i%2]+'점 '+(p.call||''):(p?.chips??500)+'칩 '+(p?.hands||[]).map(h=>h.cards.map(label).join(' ')).join(' / ');
   return '<div class="'+(i===t?'turn':'')+'">'+seat(i)+(human(i)?'':' '+level(i))+'<br>'+info+'</div>'
  }).join('');
  if(s.id==='poker'){
   hand=g.players[me].cards;field='판 '+g.round+'/5 · 팟 '+g.players.reduce((v,p)=>v+p.paid,0)+' · 현재 '+g.price+'<div>'+pieces(g.board)+'</div>';
   if(on)for(const a of Poker.actions(g)){
    if(a==='raise'&&g.noLimit){
     const r=Poker.raiseRange(g);acts+='<input id="amount" aria-label="총 베팅" type="number" min="'+r.min+'" max="'+r.max+'" value="'+r.min+'">';
     button(()=>({act:'raise',to:+$('amount').value}),'레이즈')
    }else button(a)
   }
  }
  if(s.id==='blackjack'){
   field='딜러 · '+g.round+'/5<div>'+pieces((g.dealer||[]).map((c,i)=>i===1&&g.holeDown?null:c))+'</div>';
   hand=g.seats?.[me]?.hands?.[t===me&&g.phase==='play'?g.index:0]?.cards||[];
   note=hand.length?'내 합계 '+Blackjack.score(hand).total:'방 전용 칩 · 5판';
   if(on&&g.phase==='bet'){
    const max=2*Math.floor((g.seats?.[me]?.chips??500)/2);
    acts='<input aria-label="베팅 칩" id="amount" type="number" step="2" min="2" max="'+max+'" value="'+Math.min(max,10)+'">';button(()=>+$('amount').value,'베팅')
   }else if(on&&g.phase==='insurance'){button('decline');if(g.seats[me].chips>=g.seats[me].stake/2)button('insure')}
   else if(on)Blackjack.actions(g).forEach(a=>button(a))
  }
  if(s.id==='hula'){
   hand=g.players[me].cards;
   const top=g.discard.at(-1);
   field='남은 덱 '+g.deck.length+'장 · 버린 카드 '+(top==null?'없음':label(top))+'<div class="tiny">'+g.groups.map((m,j)=>(j+1)+'. '+m.cards.map(label).join(' ')).join('　')+'</div>';
   if(on&&g.phase==='draw'){
    if(s.queue.length)button('skip');
    else{button({kind:'draw'},names.draw);if(Hula.canStop(g))button({kind:'stop'},names.stop)}
    Hula.thanks(g,me).forEach(m=>button({kind:'thanks',cards:m.filter(c=>c!==top)},'땡큐 '+m.map(label).join(' ')))
   }else if(on){
    note='등록할 조합이나 버릴 한 장을 선택하세요';
    if(Hula.meld(choice))button({kind:'meld',cards:choice},names.meld);
    if(choice.length===1){
     button({kind:'discard',cards:choice},names.discard);
     if(g.players[me].open)g.groups.forEach((m,j)=>{if(Hula.fits(m.cards,choice[0]))button({kind:'attach',group:j,cards:choice},j+1+'번에 붙이기')})
    }
   }
  }
  if(s.id==='tichu'){
   const p=g.p[me];hand=p.hand;
   field='우리 팀 '+(me+1)+' · '+((me+2)%4+1)+(g.wish?' / 소원 '+g.wish:'')+'<div>'+pieces(g.top?.cards)+'</div>';
   if(on){
    if(g.phase==='grand'){button('skip');button('grand')}
    if(g.phase==='dragon')for(const d of [1,3])button((me+d)%4,seat((me+d)%4)+'에게 용 전달');
    if(!p.played&&!p.call&&['exchange','play'].includes(g.phase))button('small');
    if(g.phase==='exchange'){
     note='순서대로 '+[1,2,3].map(d=>seat((me+d)%4)).join(' → ')+'에게 줄 세 장';
     if(choice.length===3)button(choice,'교환')
    }
    if(g.phase==='play'){
     if(s.queue.length)button('skip');
     else if(g.top&&!Tichu.required(g,me))button('pass');
     if(choice.includes(Tichu.M))acts+='<label>소원 <select id="wish">'+options([0,...range(13).map(i=>i+2)],0)+'</select></label>';
     Tichu.legal(g,me).filter(m=>m.cards.length===choice.length&&m.cards.every(c=>choice.includes(c))).forEach(m=>button(()=>({...m,wish:+$('wish')?.value||0}),Tichu.labels[m.type]+' '+m.high))
    }
   }
  }
  desk.className=changed?'move':'';
  desk.innerHTML='<section>'+seats+'</section><div class="last">'+last+'</div><div class="felt">'+field+'</div><div class="hand">'+pieces(hand,on&&['hula','tichu'].includes(s.id))+'</div>'+note+'<footer>'+acts+'</footer>';
  desk.querySelectorAll('[data-c]').forEach(el=>el.onclick=()=>{
   const c=+el.dataset.c;choice=choice.includes(c)?choice.filter(x=>x!==c):choice.concat(c);stamp='';paint()
  });
  desk.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{const a=handlers[el.dataset.a];play(typeof a==='function'?a():a)})
 }
 try{
  db=await firebaseService();online={group:'tables',id,onError:warn};
  const host=(await db.get(ref('host'))).val();
  if(!host)throw Error('방이 없습니다.');
  me=online.seat=host===db.uid?0:await joinSeat(db,id,n);
  try{localStorage.setItem(recent,JSON.stringify([{key:id,at:Date.now(),local:test},...links.filter(x=>x.key!==id)].slice(0,5)))}catch{}
  db.onValue(db.ref(db.database,'.info/serverTimeOffset'),snap=>clock=snap.val()||0);
  db.onValue(ref(),snap=>{try{sync(snap.val())}catch(e){warn(e);console.error(e)}},warn);
  online.onConnection=()=>{if(s){paint();schedule()}};
  trackPresence(db,id);
  if(test)window.friendsQA={get state(){return s},get tick(){return tick},get myTurn(){return s&&can()},run(){autoTest=true;schedule()},play}
 }catch(e){warn(e)}
})()
