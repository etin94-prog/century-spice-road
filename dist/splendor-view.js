"use strict";
const el=id=>document.getElementById(id),levels=['Easy','Medium','Hard','Hell'],review={open:false};
const mySeat=()=>online?.seat??0;
// The shared screen of TV mode has no seat of its own: an empty table place stands in for it.
const nobody={tokens:zeros(),bonus:zeros(5),cards:[],held:[],nobles:[],posts:[]};
const myPlayer=()=>g.players[mySeat()]||nobody;
const myTurn=()=>!g.over&&flightActor===null&&g.turn===mySeat()&&(!online||online.ready&&online.connected&&!online.pending);
const name=i=>i===mySeat()?'나':online?.names?online.names[i]:online&&i<online.config?.humans?'친구 '+(i+1):'AI '+(i+1);
const illustratedFood=tableTheme.resources?.illustrated===true;
const foodClass=illustratedFood?' woodlandFoodToken':'';
const tokenMark=i=>illustratedFood?'<span class="woodlandFoodMark" data-food="'+i+'" aria-hidden="true"></span>':gemSigns[i];
const gem=(i,n='')=>'<span class="gem g'+i+foodClass+'" title="'+gemNames[i]+'" aria-label="'+gemNames[i]+' '+n+'">'+tokenMark(i)+n+'</span>';
const chips=vs=>vs.map((v,i)=>v?gem(i,v):'').join(' ');
let g=newGame(),timer,flightActor=null,flight=null,flightTimer;
let stopPurchaseCast;
const movingTokens=new Set();
function modal(title,body,withMarket=false){
  if(ceremony)stopCeremony();
  if(withMarket){tray(title,body);return;}
  if(!online)stopAI();
  closeTray();
  const dialog=el('modal');
  dialog.classList.toggle('withMarket',withMarket);
  el('title').textContent=title;
  el('body').innerHTML=body;
  if(!dialog.open)dialog.showModal();
}
function close(){const shown=trayOpen();closeTray();if(el('modal').open)el('modal').close();else if(shown)schedule();}
// Choices about gems open as a tray beside the gem row; the table keeps its layout.
let taking=null;
const trayOpen=()=>!!el('gemTray')&&!el('gemTray').hidden;
function closeTray(){const t=el('gemTray');if(t){t.hidden=true;t.innerHTML='';}taking=null;document.body.classList.remove('trayOpen');document.querySelectorAll('#bank .nopick,#bank .picked').forEach(b=>b.classList.remove('nopick','picked'));}
function tray(title,body,dock=false){
  if(!online)stopAI();
  if(el('modal').open){el('modal').onclose=null;el('modal').close();el('modal').onclose=schedule;}
  el('body').innerHTML='';
  let t=el('gemTray');const fresh=!trayOpen();
  if(!t){t=document.createElement('section');t.id='gemTray';t.hidden=true;document.body.append(t);}
  t.setAttribute('role','dialog');t.setAttribute('aria-label',title);t.classList.toggle('dock',dock);
  t.innerHTML=(dock?'':'<div class="trayHead"><h2>'+title+'</h2><button id="trayClose" aria-label="닫기">×</button></div>')+body;
  t.hidden=false;document.body.classList.add('trayOpen');el('trayClose').onclick=close;
  placeTray(t);
  if(fresh&&!calm())t.animate([{opacity:0,transform:'translateY(8px) scale(.96)'},{opacity:1,transform:'none'}],{duration:170,easing:'cubic-bezier(.2,.8,.3,1)'});
}
// The tray docks over the patrons strip, right beside the gem row; the market and the bank stay in view.
function placeTray(t){
  // On a phone in TV mode the patrons may stay on the shared screen: my own seat gives the place.
  const strip=el('patrons').closest('section'),a=(strip.offsetWidth?strip:document.querySelector('#seats .mySeat')||strip).getBoundingClientRect(),m=el('market').getBoundingClientRect(),W=innerWidth,H=innerHeight;
  if(a.width>0){
    let w=Math.min(W-12,Math.max(a.width,250));if(a.left+w>W-6)w=Math.max(a.width,W-6-a.left);
    t.style.maxHeight='';t.style.width=w+'px';
    const left=Math.max(6,Math.min(a.left,W-6-w)),h=t.offsetHeight;
    // Never slide back over the market when the strip is narrower than the tray.
    const clash=left<m.right&&a.left>=m.right-1;
    // Grow away from the gem row, so every chip stays tappable.
    const k=el('bank').getBoundingClientRect(),below=k.top>=a.top;
    let top=below?Math.min(a.top,k.top-4-h):Math.max(a.top,k.bottom+4);
    top=Math.max(6,Math.min(top,H-6-h));
    if(!clash){t.style.left=left+'px';t.style.top=top+'px';return;}
  }
  const b=el('bank').getBoundingClientRect();
  const spots=[{x:m.right+6,y:6,w:W-m.right-12,h:H-12},{x:6,y:m.bottom+6,w:W-12,h:H-m.bottom-12},{x:6,y:6,w:W-12,h:m.top-12}].filter(r=>r.w>=200&&r.h>=120);
  let best=null;
  for(const r of spots){t.style.maxHeight='';t.style.width=Math.min(r.w,440)+'px';const h=t.offsetHeight;
    const fit=h<=r.h,score=(fit?0:1e6)+(fit?Math.hypot(r.x+r.w/2-(b.left+b.width/2),r.y+r.h/2-(b.top+b.height/2)):-r.w*r.h);
    if(!best||score<best.score)best={r,score,h,fit};}
  if(!best){t.style.width=Math.min(W-12,440)+'px';t.style.left='6px';t.style.top='6px';return;}
  const {r}=best,w=Math.min(r.w,440),h=Math.min(best.h,r.h);t.style.width=w+'px';if(!best.fit)t.style.maxHeight=r.h+'px';
  t.style.left=Math.max(r.x,Math.min(r.x+r.w-w,b.left+b.width/2-w/2))+'px';
  t.style.top=Math.max(r.y,Math.min(r.y+r.h-h,b.top+b.height/2-h/2))+'px';
}
// A tap outside the tray (and outside the gem row) puts it away.
document.addEventListener('pointerdown',e=>{if(trayOpen()&&!e.target.closest('#gemTray,#bank'))close();},true);
addEventListener('resize',()=>{if(trayOpen())closeTray();if(stageState?.spec.kind!=='visit')closeStage(true);});
function stopAI(){clearTimeout(timer);}
function schedule(){stopAI();if(online){scheduleRoomAI();return;}if(!g.over&&g.turn&&flightActor===null&&!el('modal').open&&!trayOpen()&&!stageState)timer=setTimeout(()=>advance(chooseMove(g)),pace(650));}
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz=ms=>{try{navigator.vibrate?.(ms);}catch{}};
// ── Centre stage ──────────────────────────────────────────────────
// A card or patron rises from its place on the table to the middle of the screen. A tap on it
// turns it over to the numbers and back; a tap outside (or 취소) sets it down where it came from.
let stageState=null,launch=null,pendingVisit=null;
const fromRect=(r,f)=>'translate('+(r.left-f.left)+'px,'+(r.top-f.top)+'px) scale('+(r.width/f.width)+','+(r.height/f.height)+')';
// A still copy of a table piece: same printed stock, no handlers, hidden from the tab order.
const flat=(html,wrap='')=>{const h=html.replace(/ tt-tilt/g,'').replace(/ data-(?!(?:cast-(?:pose|color|slot|actor))=)[a-z-]+="[^"]*"/g,'').replace(/^<(\w+)/,'<$1 tabindex="-1" aria-hidden="true"');return wrap?'<div class="'+wrap+'">'+h+'</div>':h;};
function info(title,rows,note=''){
  return '<div class="sInfo"><h3>'+title+'</h3>'+rows.map(([k,v])=>'<p><span class="k">'+k+'</span><span class="v">'+v+'</span></p>').join('')+(note?'<p class="note">'+note+'</p>':'')+'<small class="flipHint">한 번 더 누르면 그림으로</small></div>';
}
function stage(spec){
  closeStage(true);
  if(!online)stopAI();
  const n=spec.items.length;
  const s=document.createElement('div');s.id='stage';s.className='kind-'+spec.kind;
  s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',spec.title||'카드 보기');
  s.innerHTML=(spec.title?'<p class="stageTitle">'+spec.title+'</p>':'')+'<div class="stageRow"></div>'+(spec.actions?'<div class="stageActions">'+spec.actions+'</div>':'')+(spec.hint?'<small class="stageHint">'+spec.hint+'</small>':'');
  document.body.append(s);
  const row=s.querySelector('.stageRow');
  const items=spec.items.map(item=>{
    const r=item.src?item.src.getBoundingClientRect():item.rect;
    const box=document.createElement('div');box.className='stageItem';
    box.innerHTML='<div class="lift" role="button" tabindex="0" aria-pressed="false" aria-label="'+(item.label||'카드')+' · 눌러서 뒤집기"><div class="flip"><div class="sFront">'+item.front+'</div><div class="sBack">'+item.back+'</div></div></div>'+(item.actions?'<div class="itemActions">'+item.actions+'</div>':'');
    const lift=box.querySelector('.lift'),face=box.querySelector('.sFront>.row>*,.sFront>:not(.row)');
    Object.assign(face.style,{width:'100%',height:'100%',minHeight:'0',transform:'none',margin:'0'});
    row.append(box);
    if(item.src)item.src.style.visibility='hidden';
    const turn=()=>{const f=lift.querySelector('.flip'),on=!f.classList.contains('turned');f.classList.toggle('turned',on);lift.setAttribute('aria-pressed',String(on));stageState?.stopCast?.();buzz(6);spec.onTurn?.(on);};
    lift.onclick=e=>{e.stopPropagation();turn();};
    lift.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();turn();}};
    return {item,r,lift};
  });
  const layout=getComputedStyle(s);
  const spacing=(items.length-1)*parseFloat(getComputedStyle(row).columnGap);
  const roomWidth=s.clientWidth-parseFloat(layout.paddingLeft)-parseFloat(layout.paddingRight)-spacing;
  const roomHeight=s.clientHeight-parseFloat(layout.paddingTop)-parseFloat(layout.paddingBottom)
    -(s.children.length-1)*parseFloat(layout.rowGap)
    -Array.from(s.children).reduce((height,child)=>height+child.getBoundingClientRect().height,0);
  for(const entry of items){
    const {item,r,lift}=entry;
    const k=Math.min(Math.max(1,roomHeight)/r.height,roomWidth/n/r.width,item.max||3.4);
    Object.assign(lift.style,{width:r.width*k+'px',height:r.height*k+'px'});
  }
  s.onclick=e=>{if(e.target.closest('.lift,button'))return;(spec.onDismiss||(()=>closeStage()))();};
  stageState={spec,el:s,items};
  if(spec.kind==='card'||spec.kind==='patron'||spec.kind==='visit')stageState.stopCast=playCast(s,430);
  if(!calm()){
    s.animate([{backgroundColor:'#03141000',backdropFilter:'blur(0px)'},{backgroundColor:getComputedStyle(s).backgroundColor,backdropFilter:getComputedStyle(s).backdropFilter}],{duration:240,easing:'ease-out'});
    items.forEach(({r,lift},j)=>{
      const f=lift.getBoundingClientRect();
      lift.animate([{transform:fromRect(r,f),boxShadow:'0 0 0 #0000'},{transform:'translateY(-6px) scale(1.025)',offset:.72},{transform:'none'}],{duration:380+j*60,easing:'cubic-bezier(.22,.8,.3,1)'});
    });
    s.querySelector('.stageActions')?.animate([{opacity:0},{opacity:1}],{duration:150,delay:380,fill:'backwards'});
    s.querySelectorAll('.itemActions,.stageTitle,.stageHint').forEach(a=>a.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:240,delay:170,fill:'backwards',easing:'cubic-bezier(.2,.8,.3,1)'}));
  }
  buzz(8);
  (s.querySelector('.stageActions .primary:not(:disabled), .itemActions button')||s.querySelector('.lift')).focus({preventScroll:true});
  el('stageCancel')?.addEventListener('click',()=>closeStage());
  return s;
}
function closeStage(instant=false,to=null){
  const st=stageState;if(!st)return Promise.resolve();
  stageState=null;
  st.stopCast?.();
  const done=()=>{st.el.remove();st.items.forEach(({item})=>{if(item.src)item.src.style.visibility='';});st.spec.onClose?.();};
  if(instant||calm()){done();return Promise.resolve();}
  st.el.style.pointerEvents='none';
  st.el.querySelectorAll('.stageActions,.itemActions,.stageTitle,.stageHint').forEach(a=>a.animate([{opacity:1},{opacity:0,transform:'translateY(10px)'}],{duration:140,fill:'forwards'}));
  st.el.animate([{backgroundColor:getComputedStyle(st.el).backgroundColor},{backgroundColor:'#03141000',backdropFilter:'blur(0px)'}],{duration:280,fill:'forwards',easing:'ease-in'});
  const runs=st.items.map(({item,r,lift})=>{
    lift.getAnimations().forEach(a=>a.cancel());
    const f=lift.getBoundingClientRect(),home=to||(item.src?.isConnected?item.src.getBoundingClientRect():r);
    lift.querySelector('.flip').classList.remove('turned');
    return lift.animate([{transform:'none'},{transform:fromRect(home,f),opacity:to?.15:1}],{duration:to?420:300,easing:to?'cubic-bezier(.5,0,.75,.3)':'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).finished;
  });
  return Promise.all(runs).then(done,done);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stageState){e.preventDefault();(stageState.spec.onDismiss||(()=>closeStage()))();}});
// The card in the action that is being played came up from centre stage: its flight starts there.
function takeLaunch(a){
  const st=stageState;
  if(st?.spec.kind==='card'&&st.spec.id===a.i&&['buy','held','reserve'].includes(a.kind)){
    const {lift,r}=st.items[0];launch={id:a.i,rect:lift.getBoundingClientRect(),w0:r.width};
  }
  closeStage(true);
}
function commit(a){if(!myTurn())return;close();takeLaunch(a);if(online)submitOnline(a);else advance(a);}
function nobleInfo(n,me=myPlayer()){
  const need=patrons[n].map((v,i)=>Math.max(0,v-me.bonus[i]));
  return info('귀족 · 3점',[['방문 조건',chips(patrons[n])],['내 할인',patrons[n].map((v,i)=>v?gem(i,Math.min(me.bonus[i],v)+'/'+v):'').join(' ')],['더 필요',sum(need)?chips(need):'<b class="met">조건 충족</b>']],sum(need)?'개발 카드의 영구 할인으로만 채웁니다.':'차례가 끝날 때 이 귀족이 방문합니다.');
}
function cityInfo(i){
  const f=cityFaces[i],me=myPlayer(),need=f.cost.map((v,j)=>Math.max(0,v-(me.bonus[j]||0)));
  return info('도시 · '+f.vp+'점',[['명성',score(me)+' / '+f.vp+'점'],['할인 조건',chips(f.cost)+(f.wild?' · 다른 한 색 '+f.wild:'')],['더 필요',sum(need)?chips(need):'<b class="met">할인 충족</b>']]);
}
function patronMenu(j){
  const src=document.querySelector('#patrons [data-patron="'+j+'"]');if(!src)return;
  const city=!!g.cities,id=city?g.cities[j]:g.nobles[j];
  stage({kind:'patron',items:[{src,front:flat(src.outerHTML),back:city?cityInfo(id):nobleInfo(id),label:city?'도시':'귀족',max:4.2}],hint:'카드를 누르면 조건 · 바깥을 누르면 닫기',onClose:schedule});
}
// My own visit (any seat's on the shared screen of TV mode): the patron rises once, then walks into the tableau.
function visitStage(v){
  let hold;
  const home=()=>{
    clearTimeout(hold);if(stageState?.spec.kind!=='visit')return;
    const seat=document.querySelector('[data-seat="'+v.actor+'"]')?.getBoundingClientRect();
    actionSound('buy');buzz(14);
    closeStage(false,seat?{left:seat.left+seat.width/2-14,top:seat.top+6,width:28,height:28}:null);
  };
  stage({kind:'visit',title:(v.actor===mySeat()?'':name(v.actor)+' · ')+'귀족 방문 · +3점',items:[{rect:v.rect,front:flat(v.html),back:nobleInfo(v.n,g.players[v.actor]),label:'귀족',max:4.2}],hint:'바깥을 누르면 바로 내 자리로',onDismiss:home,onTurn:()=>{clearTimeout(hold);hold=setTimeout(home,2600);},onClose:()=>{if(g.over)results();else schedule();}});
  actionSound('play');
  hold=setTimeout(home,1700);
}
const soloKey='splendor-solo-v1';
let saveStatus='';
function save(){
  if(online){online.driver?.changed();return;}
  resumed=true;
  try{window.MatchHistory?.ensure(g);localStorage.setItem(soloKey,JSON.stringify(g));saveStatus='';}
  catch{saveStatus='저장 공간 사용 불가 · 이번 대국만 플레이';}
}
const guildCardArt=id=>tableTheme.art('art/guild/'+id+'.webp',1,id);
const noblePortraitArt=id=>['original','arcane'].includes(tableTheme.theme)
  ?'art/splendor-nobles/noble-'+id+'.webp':tableTheme.art('',3,id);
const guildPatronArt=id=>tableTheme.art('art/guild-'+Math.floor(id/5)+'-'+(id%5)+'.webp',3,id);
function card(id,action){
  const c=catalog[id];
  const title=c.ability?specialText[c.ability]:gemNames[c.color];
  const fort=g.forts?.[id];
  const ribbon=fort?name(fort.seat)+' 성채 '+fort.n:({pair:'복제',chain1:'복제 +Ⅰ',chain2:'무료 Ⅱ',gold:gemNames[5]+' ×2',sacrifice:'할인 반납'}[c.ability]||title);
  return '<button class="card tt-card tt-tilt tier'+c.tier+(c.ability?' special':'')+'" data-'+action+'="'+id+'" style="--art:url('+guildCardArt(id)+')" aria-label="'+(c.tier+1)+'단계 '+title+' 개발 카드 '+c.vp+'점">'+tableTheme.splendorCast(id,c.color)+'<span class="face">'+(c.vp?'<b class="vp">'+c.vp+'<small>점</small></b>':'<span aria-hidden="true"></span>')+''+(c.color>=0?gem(c.color,c.ability==='double'?2:''):'')+'</span>'+(c.ability||fort?'<small class="ability">'+ribbon+'</small>':'')+'<span class="cost">'+chips(c.cost)+'</span></button>';
}
// A face-down draw pile: printed back, thickness that thins as it runs out, remaining count.
function drawPile(t,mark){
  const n=g.decks[t].length;
  return '<button class="deck tt-card tier'+t+(n?n<=5?' low':'':' empty')+'" data-deck="'+t+'"><b class="mark">'+mark+'</b><small>'+n+'장</small></button>';
}
function bind(attr,fn){document.querySelectorAll('[data-'+attr+']').forEach(b=>b.onclick=()=>fn(Number(b.getAttribute('data-'+attr))));}
function seatTableau(p, i){
  const piles=Array.from({length:6},()=>[]);
  for(const id of p.cards){
    const color=guildColor(p,id);
    piles[color<0?5:color].push(id);
  }
  const stacks=piles.map((ids,color)=>{
    if(color===5&&!ids.length)return '<span class="pile emptySpecial" aria-hidden="true"></span>';
    const count=color===5?ids.length:p.bonus[color];
    const label=color===5?'특수 카드 '+count+'장':gemNames[color]+' 할인 '+count+' · '+ids.length+'장';
    const spread=ids.length<2?0:Math.min(58,38+(ids.length-2)*10);
    const shown=bigScreen()||document.documentElement.hasAttribute('data-pad')?ids.slice(-4):ids;
    const cards=shown.map((id,j)=>{const look=tableTheme.cardLook(id);return '<i aria-hidden="true" style="--n:'+shown.length+';--j:'+j+';--pos:'+(shown.length===1?0:j/(shown.length-1))+';background-image:'+(look?'var(--theme-portrait-'+look.slot+',none),':'')+'url('+guildCardArt(id)+')"></i>';}).join('');
    return '<span class="pile g'+color+'" title="'+label+'" aria-label="'+label+'"><span class="layers" style="--spread:'+spread+'%">'+cards+'</span><strong><span class="tableauSymbol">'+tokenMark(color)+'</span>'+count+'</strong></span>';
  }).join('');
  const wallet=p.tokens.map((n,color)=>'<span class="gem g'+color+(n?'':' zero')+foodClass+'" aria-label="'+gemNames[color]+' 토큰 '+n+'개"><span class="tableauSymbol">'+tokenMark(color)+'</span>'+n+'</span>').join('');
  const reserved=p.held.length?'<span class="reservedPile" aria-hidden="true">'+
    p.held.map((id,j)=>'<i class="tier'+catalog[id].tier+'" style="--pos:'+j+'"><span>'+(bigScreen()?['Ⅰ','Ⅱ','Ⅲ'][catalog[id].tier%3]:'◆')+'</span></i>').join('')+'</span>':'';
  const classes=[i===mySeat()?'mySeat':'',(flightActor??g.turn)===i?'current':''].filter(Boolean).join(' ');
  return '<button data-seat="'+i+'" class="'+classes+'"><span class="seatHead"><b>'+name(i)+' · '+score(p)+'점</b><small>예약 '+p.held.length+'</small></span>'+
    '<span class="tableauCards"><span class="piles" aria-label="구매 카드와 영구 할인">'+stacks+'</span>'+reserved+'</span>'+
    '<span class="wallet" aria-label="보유 토큰">'+wallet+'</span></button>';
}
function render(){
  const self=g.players[mySeat()];
  if(self&&!online?.driver){
    const eligible=g.market.flat().filter(id=>catalog[id]&&(!g.forts?.[id]||g.forts[id].seat===mySeat())&&payment(self,catalog[id])[5]<=self.tokens[5]).length;
    const leaders=g.over?rankings(g).filter(row=>row.rank===1):[];
    window.TableNotes?.update('splendor',g.mode||'base',score(self)+'점 · 할인 '+sum(self.bonus)+'개 · 예약 '+self.held.length+'장',
      eligible?'시장 '+eligible+'장의 기본 비용이 충족됩니다. 구매 후 귀족 조건도 확인하세요.':self.held.length>=3?'예약이 가득 찼어요. 할인으로 완성할 수 있는 예약 카드부터 보세요.':'여러 카드에 공통으로 필요한 색을 먼저 모으세요.',
      g.over?(leaders.some(r=>r.i===mySeat())?(leaders.length>1?'draw':'win'):'loss'):null,TableNotes.level(g,mySeat()),window.MatchHistory?.board(g,mySeat(),online,g.over?score(self):null));
  }
  const salt=online?'room:'+(online.salt??location.search):(g.castSeed||g.decks.map(deck=>deck[0]).join('-')+'-'+g.players.length);
  tableTheme.planSplendor([...g.market.flat().map(id=>'d'+id),
    ...(g.cities?g.cities.map(id=>'p'+id):g.nobles.map(id=>'n'+id))],salt,!online);
  announcePlayerTurn(myTurn());
  el('status').textContent=g.over?'대국 종료':(g.last?'마지막 라운드':g.round+'라운드')+' · '+name(flightActor??g.turn)+' 차례';
  paint(el('seats'),g.players.map(seatTableau).join(''));
  // The East adds its own cards to each row, with its deck at the end.
  paint(el('market'),[2,1,0].map(t=>'<div class="row">'+drawPile(t,['Ⅰ','Ⅱ','Ⅲ'][t])+g.market[t].map(id=>card(id,'card')).join('')+
    (g.mode==='orient'?g.market[t+3].map(id=>card(id,'card')).join('')+drawPile(t+3,'동방'):'')+'</div>').join(''));
  if(!g.cities)paint(el('patrons'),g.nobles.map((n,j)=>'<span class="patron guildPatron nobleTile tt-card" data-patron="'+j+'" role="button" tabindex="0" aria-label="귀족 3점 · 눌러서 크게 보기" style="--scene:url('+noblePortraitArt(n)+')">'+tableTheme.splendorCast(n,5,true,true)+'<b>3점</b><span class="nobleCost">'+chips(patrons[n])+'</span></span>').join('')||'모두 방문했습니다');
  if(g.mode){
    el('status').textContent=guildNames[g.mode]+' · '+el('status').textContent;
    if(g.cities)paint(el('patrons'),g.cities.map((i,j)=>'<div class="patron guildPatron cityPatron tt-card" data-patron="'+j+'" role="button" tabindex="0" style="--scene:url('+guildPatronArt(i)+')">'+tableTheme.splendorCast(i,5,true)+'<b>'+cityFaces[i].vp+'점</b><span class="cityCost">'+chips(cityFaces[i].cost)+(cityFaces[i].wild?'<span class="gem" title="다른 한 색" aria-label="다른 한 색 '+cityFaces[i].wild+'개">＋'+cityFaces[i].wild+'</span>':'')+'</span></div>').join(''));
    if(g.mode==='posts'&&!bigScreen())el('patrons').innerHTML+='<p>내 문장　'+(myPlayer().posts||[]).map(i=>guildPowers[i]).join(' · ')+'</p>';
  }
  document.body.classList.toggle('orient',g.mode==='orient');
  document.querySelector('.objectives').setAttribute('aria-label',g.cities?'도시 승리 조건':'귀족 방문 조건');
  if(illustratedFood)el('bank').closest('.treasury').setAttribute('aria-label','간식 공급처');
  paint(el('bank'),g.bank.map((v,i)=>'<button data-bank="'+i+'" style="--n:'+Math.min(v,7)+'" aria-label="'+gemNames[i]+' '+v+'개'+(i===5?' · 덱에서 카드 예약':'')+'">'+gem(i,v)+'</button>').join(''));
  const pass=el('passTurn');
  pass.hidden=!(myTurn()&&(g.mode?canGuildPass(g):forcedPass(g)));
  pass.onclick=()=>(g.mode?prepare:commit)({kind:'take',i:0,take:[]});
  el('reserved').textContent='내 예약 카드 · '+myPlayer().held.length+'장';
  el('latestMove').textContent=g.log.length?name(g.log[0].actor)+' · '+g.log[0].msg:'대국 기록';
  if(!online)el('save').textContent=saveStatus;
  online?.driver?.drawn();
  bind('card',id=>cardMenu(id,false));bind('patron',patronMenu);
  document.querySelectorAll('#patrons [data-patron]').forEach(t=>t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t.click();}});bind('seat',inventory);bind('deck',t=>{if(!myTurn())refuse(turnNote());else if(!g.decks[t].length)refuse('덱이 비었습니다.');else prepare({kind:'blind',i:t});});
  bind('bank',i=>{
    if(!myTurn()){refuse(turnNote());return;}
    if(i===5){goldMenu();return;}
    if(taking&&trayOpen()){
      if(takeMenu.can?.(i)){takeMenu([...taking,i]);buzz(7);}
      else refuse(resourceName+' 선택 한도에 도달했습니다.');
      return;
    }
    if(g.bank[i]){takeMenu([i]);buzz(7);}
    else refuse('공용 공급처에 남은 '+resourceName+' 자원이 없습니다.');
  });
}
function heldPurchase(id){
  if(!myTurn()||!g.players[mySeat()].held.includes(id))return null;
  const action={kind:'held',i:id};
  if(g.mode)return guildTurn(g,action,true)?action:null;
  const p=g.players[mySeat()];
  action.pay=payment(p,catalog[id]);
  return action.pay[5]<=p.tokens[5]?action:null;
}
function inventory(i){
  const p=g.players[i],mine=i===mySeat();
  const reserved=mine?p.held.map(id=>{
    const ready=heldPurchase(id);
    const goldCost=ready?.pay?.[5]||0;
    const buyLabel=goldCost?'구매 · '+gemNames[5]+' '+goldCost+'개':'구매';
    const label=ready?buyLabel:myTurn()?(g.mode?'조건 부족':resourceName+' 부족'):'차례 대기';
    return '<div>'+card(id,'held')+'<button data-buy-held="'+id+'" '+(ready?'class="primary"':'disabled')+'>'+label+'</button></div>';
  }).join(''):'';
  modal(name(i)+' · '+score(p)+'점',
    '<h2 class="reserveTitle">예약 '+p.held.length+'장</h2>'+
    (reserved?'<div class="reserveShelf">'+reserved+'</div>':'')+
    '<p>'+resourceName+'　'+(chips(p.tokens)||'없음')+'</p><p>영구 할인　'+(chips(p.bonus)||'없음')+'</p>'+
    '<p>귀족 '+p.nobles.length+'명 · 개발 카드 '+p.cards.length+'장</p><div class="cards">'+p.cards.map(id=>card(id,'owned')).join('')+'</div>');
  el('modal').scrollTop=el('body').scrollTop=0;
  bind('owned',id=>{
    const element=el('body').querySelector('[data-owned="'+id+'"]'),rect=element.getBoundingClientRect();
    const c=catalog[id],look=tableTheme.cardLook(id);
    if(!look)return;
    const preview=flat(element.outerHTML,'row');
    close();
    stage({kind:'collection',title:look.caption,items:[{rect,front:preview,
      back:info(look.name,[['명성',c.vp+'점'],['구매 비용',chips(c.cost)||'없음']],look.move||''),
      label:look.name}],hint:'카드를 눌러 뒷면 보기',onClose:()=>inventory(i)});
  });
  bind('buy-held',id=>{
    const action=heldPurchase(id);
    if(action)prepare(action);
  });
  if(p.privateNobles?.length)el('body').insertAdjacentHTML('beforeend','<p>예약 귀족　'+p.privateNobles.map(n=>chips(patrons[n])).join(' / ')+'</p>');
  if(p.city!=null)el('body').insertAdjacentHTML('beforeend','<p>도시 획득 · '+cityFaces[p.city].vp+'점 조건 달성</p>');
  if(p.posts?.length)el('body').insertAdjacentHTML('beforeend','<p>'+p.posts.map(i=>guildPowers[i]).join(' · ')+'</p>');
  document.querySelectorAll('[data-held]').forEach(b=>b.onclick=()=>{const id=Number(b.dataset.held),r=b.getBoundingClientRect();el('modal').onclose=null;el('modal').close();el('modal').onclose=schedule;cardMenu(id,true,r);});
}
// A development card rises to centre stage. Its face shows the art; a tap turns it to the numbers.
function cardMenu(id,held,rect=null){
  const src=rect?null:document.querySelector('[data-card="'+id+'"]');if(!src&&!rect)return;
  const c=catalog[id],mine=myTurn(),p=myPlayer(),gold=g.bank[5]?' + '+gemNames[5]:'';
  let back,can,reserve,buy;
  if(g.mode){
    const kind=held?'held':'buy';
    can=mine&&!!guildTurn(g,{kind,i:id},true);reserve=mine&&!held&&!!guildTurn(g,{kind:'reserve',i:id},true);
    back=info(guildBadge(p,id),[[c.ability==='sacrifice'?'반납할 영구 보너스':'구매 비용',chips(c.cost)||'없음'],['명성',c.vp+'점']].concat(c.color>=0?[['영구 할인',gem(c.color,c.ability==='double'?2:1)]]:[]));
    buy=()=>prepare({kind,i:id});
  }else{
    const bill=payment(p,c);
    can=mine&&bill[5]<=p.tokens[5];reserve=mine&&!held&&p.held.length<3;
    back=info(gemNames[c.color]+' 개발 카드 · '+c.vp+'점',[['구매 비용',chips(c.cost)],['영구 할인',gem(c.color,1)]].concat(mine?[['할인 후 지불',chips(bill)||'무료']]:[]),mine&&!can?resourceName+' 자원 '+(bill[5]-p.tokens[5])+'개가 모자랍니다.':'');
    buy=()=>prepare({kind:held?'held':'buy',i:id,pay:bill});
  }
  const actions='<button id="stageCancel">'+(mine?'취소':'닫기')+'</button>'+(mine?'<button class="primary" id="buy" '+(can?'':'disabled')+'>'+(can?'구매':resourceName+' 부족')+'</button>':'')+(reserve?'<button id="reserve">예약'+gold+'</button>':'');
  const look=tableTheme.cardLook(id);
  if(look)back=back.replace('<small class="flipHint">','<p><span class="k">인물</span><span class="v">'+look.caption+
    (look.move?' · '+look.move:'')+'</span></p><small class="flipHint">');
  const front=flat(src?src.outerHTML:card(id,'zoom'),'row');
  stage({kind:'card',id,title:held?'내 예약 카드':'',items:[{src,rect:rect||undefined,front,back,label:(c.tier+1)+'단계 개발 카드'}],actions,hint:'카드를 누르면 비용 · 바깥을 누르면 제자리로',onClose:schedule});
  if(el('buy'))el('buy').onclick=buy;
  if(el('reserve'))el('reserve').onclick=()=>prepare({kind:'reserve',i:id});
}
// Gem picks happen on the bank itself; a slim tray over the patrons strip holds the picks and the two buttons.
function takeMenu(selected){
  const options=takeOptions(g.bank);
  const fits=(arr,opt)=>arr.every((v,j)=>arr.slice(0,j+1).filter(k=>k===v).length<=opt.filter(k=>k===v).length);
  const complete=options.find(opt=>opt.length===selected.length&&fits(selected,opt));
  takeMenu.can=i=>i<5&&options.some(option=>fits([...selected,i],option));
  const slots=[0,1,2].map(k=>selected[k]!=null?'<button class="slot full" data-unpick="'+k+'" aria-label="'+gemNames[selected[k]]+' 빼기">'+gem(selected[k])+'</button>':'<span class="slot" aria-hidden="true"></span>').join('');
  const hint=complete?(selected.length===2&&selected[0]===selected[1]?'같은 색 2개':'다른 색 '+selected.length+'개')+' · 가져오기':selected.length?'더 고르세요 · 선택한 자원을 눌러서 빼기':'다른 색 3개 또는 같은 색 2개';
  tray(resourceName+' 가져오기','<div class="gemSelection" role="status" aria-label="선택 '+selected.length+'개"><span class="slots">'+slots+'</span>'+
    '<button class="primary" id="take" '+(complete?'':'disabled')+'>가져오기</button><button id="trayClose" aria-label="닫기">×</button></div><p class="gemHint">'+hint+'</p>',true);
  taking=selected;
  document.querySelectorAll('#bank [data-bank]').forEach(b=>{const i=Number(b.dataset.bank);b.classList.toggle('nopick',i<5&&!takeMenu.can(i));b.classList.toggle('picked',selected.includes(i));});
  bind('unpick',k=>takeMenu(selected.filter((_,j)=>j!==k)));
  el('take').onclick=()=>prepare({kind:'take',i:0,take:complete});
}
// Gold is an entry point to the existing private reservation action.
function goldMenu(){
  if(g.players[mySeat()].held.length>=3){refuse('예약은 3장까지입니다.');return;}
  const tiers=g.decks.map((deck,i)=>({i,count:deck.length})).filter(deck=>deck.count);
  if(!tiers.length){refuse('예약할 카드가 덱에 남아 있지 않습니다.');return;}
  const reward=g.bank[5]?'덱 맨 위 카드와 '+gemNames[5]+' 1개를 받습니다.':gemNames[5]+' 재고가 소진되었습니다. 카드는 예약할 수 있습니다.';
  closeTray();
  tray('덱에서 카드 예약','<p class="gemHint">'+reward+'</p><div class="choices">'+tiers.map(({i,count})=>{
    const label=(i>=3?'동방 ':'')+(i%3+1)+'단계';
    return '<button data-reserve-deck="'+i+'">'+label+' · '+count+'장</button>';
  }).join('')+'</div>');
  bind('reserve-deck',i=>prepare({kind:'blind',i}));
}
// Say why a tap did nothing instead of failing silently; the line returns to the turn status.
function turnNote(){return g.over?'대국이 끝났습니다.':'지금은 '+name(g.turn)+' 차례입니다.';}
function refusal(a){const p=g.players[mySeat()];if((a.kind==='blind'||a.kind==='reserve')&&p.held.length>=3)return '예약은 3장까지입니다.';if(a.kind==='buy'||a.kind==='held')return resourceName+' 자원이 부족합니다.';return '지금은 할 수 없는 행동입니다.';}
function refuse(msg){const s=el('status'),prev=s.textContent;s.textContent=msg;s.dataset.refused='';clearTimeout(refuse.timer);refuse.timer=setTimeout(()=>{delete s.dataset.refused;if(s.textContent===msg)s.textContent=prev;},2600);}
function prepare(a){
  if(g.mode){
    const result=guildTurn(g,a);if(!myTurn())return;if(!result){refuse(refusal(a));return;}
    if(result.prompt){
      modal(result.prompt.title,'<div class="choices">'+result.prompt.labels.map((s,i)=>'<button data-choice="'+i+'">'+s+'</button>').join('')+'</div>',a.kind==='take'&&a.take?.length>0);
      bind('choice',i=>prepare({...a,choices:[...a.choices||[],i]}));
    }else{
      modal('행동 확인','<p>'+result.board.log[0].msg+'</p><button class="primary" id="confirm">확정</button>',a.kind==='take'&&a.take?.length>0);
      el('confirm').onclick=()=>commit(a);
    }
    return;
  }
  const v=preview(g,a);if(!v){refuse(refusal(a));return;}
  // Two patrons qualify: both come up to centre stage and I pick one.
  if(v.visits.length>1&&a.noble==null){
    const tiles=[...document.querySelectorAll('#patrons [data-patron]')];
    close();
    stage({kind:'choice',title:'방문할 귀족을 고르세요',items:v.visits.map(n=>{const src=tiles[g.nobles.indexOf(n)];return {src,front:flat(src.outerHTML),back:nobleInfo(n),label:'귀족',max:3.6,actions:'<button class="primary" data-noble="'+n+'">이 귀족 초대</button>'};}),hint:'카드를 누르면 조건 · 바깥을 누르면 취소',onClose:schedule});
    bind('noble',n=>{closeStage(true);prepare({...a,noble:n});});
    return;
  }
  const drop=a.drop??zeros(),p=g.players[g.turn],bill=a.pay;
  const canSwap=bill&&p.tokens[5]>0&&sum(bill)>0;
  const submit=()=>commit(a);
  if(!v.excess&&(v.visits.length<2||a.noble!=null)&&!canSwap&&a.kind!=='blind'){submit();return;}
  const due=bill&&catalog[a.i].cost.map((x,i)=>Math.max(0,x-p.bonus[i]));
  modal('행동 확인',(a.kind==='blind'?'<p>'+ (a.i+1)+'단계 덱 맨 위 카드를 비공개로 예약합니다.</p>':'')+
    (canSwap?'<p>지불　'+chips(bill)+(bill[5]?' · '+gemNames[5]+' '+bill[5]+'개 사용':' · '+gemNames[5]+' 사용 없음')+'</p><div class="choices">'+bill.slice(0,5).map((n,i)=>n&&bill[5]<p.tokens[5]?'<button data-gold="'+i+'">'+gem(i)+' → '+gem(5)+'</button>':'').join('')+due.map((n,i)=>bill[i]<Math.min(n,p.tokens[i])?'<button data-color="'+i+'">'+gem(5)+' → '+gem(i)+'</button>':'').join('')+'</div>':'')+
    (v.excess?'<p>반납할 '+resourceName+' 자원 '+(v.excess-sum(drop))+'개　<span class="picked">'+chips(drop)+'</span></p><div class="choices">'+v.tokens.map((n,i)=>'<button data-drop="'+i+'" '+(n<=drop[i]||sum(drop)>=v.excess?'disabled':'')+'>'+gem(i,n-drop[i])+'</button>').join('')+'<button id="reset">초기화</button></div>':'')+
    (v.visits.length>1&&a.noble==null?'<p>방문할 귀족을 고르세요.</p>'+v.visits.map(n=>'<button data-noble="'+n+'" aria-pressed="'+(a.noble===n)+'">'+chips(patrons[n])+'</button>').join(''):'')+
    '<p><button class="primary" id="confirm" '+(sum(drop)!==v.excess||v.visits.length>1&&a.noble==null?'disabled':'')+'>확정</button></p>',a.kind==='take'&&a.take?.length>0);
  bind('drop',i=>{drop[i]++;prepare({...a,drop});});bind('noble',n=>prepare({...a,noble:n}));
  bind('gold',i=>{bill[i]--;bill[5]++;prepare(a);});bind('color',i=>{bill[i]++;bill[5]--;prepare(a);});
  if(el('reset'))el('reset').onclick=()=>prepare({...a,drop:zeros()});el('confirm').onclick=submit;
}
function captureMove(actor,a,animate){
  if(!animate)return null;
  const lift=launch&&launch.id===a.i&&a.kind!=='take'&&a.kind!=='blind'?launch:null;launch=null;
  const before=g.players[actor].tokens.slice();
  const held=a.kind==='held'&&bigScreen()?document.querySelector('[data-seat="'+actor+'"] .reservedPile i:last-child'):null;
  const selector=a.kind==='blind'?'[data-deck="'+a.i+'"]':a.kind==='held'?'[data-seat="'+actor+'"]':'[data-card="'+a.i+'"]';
  const node=a.kind==='take'?null:document.querySelector(selector);
  let face=node?.cloneNode(true);
  if(a.kind==='held'){
    const container=document.createElement('div');container.innerHTML=card(a.i,'played');
    face=container.firstElementChild;
  }
  taken=null;
  if(bigScreen()&&node?.matches('#market .card')){
    const row=node.parentElement;
    taken={id:a.i,row:[...row.parentElement.children].indexOf(row),at:[...row.children].indexOf(node),tier:g.market.findIndex(line=>line.includes(a.i))};
  }
  if(a.kind==='blind')face?.querySelector('small')?.remove();
  return {rect:lift?lift.rect:(held||node)?.getBoundingClientRect(),node:face,before,lift,size:bigScreen()?document.querySelector('#market .card')?.getBoundingClientRect():null};
}
function recordMove(){} // The engine records the same description during live play and replay.
let contactTimer;
// Start decoding on contact, before the card is cloned into the stage.
function primePrint(event){
  const portrait=event.target.closest('.card,.nobleTile,.guildPatron')?.querySelector('[data-cast-actor]');
  if(portrait)window.boardPrivateCloseup?.(Number(portrait.dataset.castActor));
}
document.addEventListener('pointerdown',primePrint,{passive:true,capture:true});
document.addEventListener('focusin',primePrint);
function playCast(card,delay,hold=Infinity){
  const portrait=card.querySelector('.castStill[data-cast-slot]');
  const duration=Math.min(2000,hold-delay);
  if(!portrait)return;
  window.boardPrivateCloseup?.(Number(portrait.dataset.castActor));
  if(calm()||duration<200)return;
  // Move the printed portrait as a layer so the illustration and its detail stay intact.
  const motion=portrait.animate([
    {transform:'none',easing:'ease-in-out'},
    {transform:'translate(-1px,-5px) scale(1.025)',easing:'ease-in-out'},
    {transform:'none',easing:'ease-in-out'},
  ],{duration,delay});
  return ()=>motion.cancel();
}
function finish(){
  stopPurchaseCast?.();stopPurchaseCast=null;
  clearTimeout(contactTimer);
  clearTimeout(flightTimer);flight?.remove();flight=null;flightVeil?.remove();flightVeil=null;
  for(const token of movingTokens)token.remove();movingTokens.clear();
  const place=landed?.();landed=null;
  flightActor=null;render();
  if(place)document.querySelector(place)?.animate([{transform:'scale(1.18)'},{transform:'none'}],{duration:220,easing:'ease-out'});
  if(pendingVisit){const v=pendingVisit;pendingVisit=null;if(!calm()&&!online?.pending){visitStage(v);return;}}
  if(g.over)results();else schedule();
}
function moveChips(actor, before){
  const opponent=actor!==mySeat();
  const duration=pace(opponent?1050:660)/preferences.gemSpeed;
  const stagger=pace(opponent?230:105)/preferences.gemSpeed;
  let arrived=0;
  let endTime=0;
  g.players[actor].tokens.forEach((count,i)=>{
    const delta=count-before[i];
    if(!delta)return;
    const bank=document.querySelector('#bank [data-bank="'+i+'"] .gem');
    const wallet=document.querySelector('#seats [data-seat="'+actor+'"] .wallet .g'+i);
    if(!bank||!wallet)return;
    const [from,to]=delta>0?[bank,wallet]:[wallet,bank];
    const first=from.getBoundingClientRect(),last=to.getBoundingClientRect();
    if(!first.width||!last.width)return;
    const size=Math.max(opponent?23:19,Math.min(first.width,first.height));
    const width=size,height=size;
    const x=first.left+(first.width-width)/2,y=first.top+(first.height-height)/2;
    const dx=last.left+(last.width-width)/2-x,dy=last.top+(last.height-height)/2-y;
    for(let j=0;j<Math.abs(delta);j++){
      const token=document.createElement('span');
      token.className='flying directChip'+(opponent?' rivalChip':'');
      token.setAttribute('aria-hidden','true');
      token.innerHTML=gem(i);
      Object.assign(token.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px',opacity:'0'});
      document.body.append(token);movingTokens.add(token);
      const delay=Math.min(arrived++,5)*stagger;
      endTime=duration+delay;
      const flight=token.animate([
        {transform:'translate(0,0) scale(.94)',opacity:0},
        {transform:'translate('+dx*.08+'px,'+dy*.08+'px) scale(1.12)',opacity:1,offset:.16},
        {transform:'translate('+dx+'px,'+dy+'px) scale(1)',opacity:1,offset:.86},
        {transform:'translate('+dx+'px,'+dy+'px) scale(.92)',opacity:0},
      ],{duration,delay,fill:'none',easing:'ease-in-out'});
      flight.finished.then(()=>{token.remove();movingTokens.delete(token);},()=>{});
    }
  });
  return endTime;
}
function advance(a,remote=false,sub=false){
  const actor=g.turn,motion=captureMove(actor,a,true);
  // Remember where each patron sits, so my own visit can rise from its tile.
  const mine=actor===mySeat()||mySeat()<0,seen=mine?g.players[actor].nobles.length:0,line=mine?(g.nobles||[]).slice():[];
  const tiles=mine?[...document.querySelectorAll('#patrons [data-patron]')].map(t=>({rect:t.getBoundingClientRect(),html:t.outerHTML})):[];
  if(!apply(g,a))return;
  pendingVisit=null;
  if(mine&&g.players[actor].nobles.length>seen){const n=g.players[actor].nobles.at(-1),t=tiles[line.indexOf(n)];if(t)pendingVisit={n,actor,...t};}
  if(stageState)closeStage(true);
  if(g.over)endingCues.add(g);
  // At a shared table the record does not name a card that is now face down.
  if(bigScreen()&&a.kind==='reserve')g.log[0].msg=g.log[0].msg.replace(/^(공개 카드 예약).*?(?= · (?:귀족 방문|도시 획득)|$)/,'$1');
  if(sub)g.log[0].msg='AI 대행 · '+g.log[0].msg;
  if(online&&(el('modal').open||trayOpen()))close();
  stopAI();stopPurchaseCast?.();stopPurchaseCast=null;clearTimeout(flightTimer);flight?.remove();flight=null;flightVeil?.remove();flightVeil=null;landed?.();landed=null;
  for(const token of movingTokens)token.remove();movingTokens.clear();
  flightActor=actor;
  const sound=a.kind==='take'?'gem':['reserve','blind'].includes(a.kind)?'buy':'play';
  clearTimeout(contactTimer);save();render();
  if(!motion||matchMedia('(prefers-reduced-motion:reduce)').matches){actionSound(sound);finish();return;}
  const chipDuration=moveChips(actor,motion.before);
  if(!motion.node||!motion.rect){
    actionSound(sound);
    if(chipDuration)flightTimer=setTimeout(finish,chipDuration);
    else finish();
    return;
  }
  const dest=document.querySelector('[data-seat="'+actor+'"]').getBoundingClientRect();
  const r=motion.rect,f=motion.node;flight=f;f.classList.add('flying');f.setAttribute('aria-hidden','true');f.tabIndex=-1;
  const purchase=a.kind==='buy'||a.kind==='held';
  const slowCast=purchase&&f.querySelector('.castStill[data-cast-slot]');
  const duration=pace(slowCast?3350:2900);
  const liftHold=slowCast ? .79 : .55;
  const arrivalOpacity=a.kind==='buy'||a.kind==='held'?1:.3;
  contactTimer=setTimeout(()=>actionSound(sound),duration*.15);
  if(bigScreen()&&!purchase){keepCard(actor,a,r,chipDuration);return;}
  if(bigScreen()){showCard(actor,a,f,r,motion.size||r,chipDuration);return;}
  if(motion.lift){
    // Already at centre stage: a small press, a held beat, then into the seat.
    const {w0}=motion.lift,scale=w0*.35/r.width;
    const end='translate('+(dest.x+dest.width/2-w0*.35/2-r.x)+'px,'+(dest.y-r.y)+'px) scale('+scale+')';
    Object.assign(f.style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px',transformOrigin:'0 0'});document.body.append(f);
    f.animate([{transform:'none'},{transform:'translate('+(r.width*.02)+'px,'+(r.height*.02)+'px) scale(.96)',offset:.06},{transform:'none',offset:.14},{transform:'none',offset:liftHold},{transform:end,opacity:arrivalOpacity}],{duration,fill:'forwards',easing:'ease-in-out'});
  }else if(slowCast){
    // Lay out the AI's close-up at the size where it will hold in the centre.
    const scale=Math.min(2.15,(innerHeight-70)/r.height,(innerWidth-40)/r.width);
    const width=r.width*scale,height=r.height*scale,x=(innerWidth-width)/2,y=(innerHeight-height)/2;
    const shift=(left,top,size)=>'translate('+(left-x)+'px,'+(top-y)+'px) scale('+size/scale+')';
    Object.assign(f.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px',transformOrigin:'0 0'});document.body.append(f);
    f.animate([{transform:shift(r.x,r.y,1)},{transform:'none',offset:.15},{transform:'none',offset:.84},
      {transform:shift(dest.x+dest.width/2-r.width*.35/2,dest.y,.35)}],{duration,fill:'forwards'});
  }else{
    Object.assign(f.style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'});document.body.append(f);
    const mid='translate('+(innerWidth/2-r.x-r.width/2)+'px,'+(innerHeight/2-r.y-r.height/2)+'px) scale(1.12)';
    f.animate([{transform:'none'},{transform:mid+' perspective(600px) rotateX(12deg) translateY(-6px)',offset:.11},{transform:mid,offset:.15},{transform:mid,offset:.84},{transform:'translate('+(dest.x+dest.width/2-r.x-r.width/2)+'px,'+(dest.y-r.y)+'px) scale(.35)',opacity:arrivalOpacity}],{duration,fill:'forwards'});
  }
  if(purchase)stopPurchaseCast=playCast(f,duration*.15,duration*(motion.lift?liftHold:.84));
  flightTimer=setTimeout(finish,Math.max(duration,chipDuration));
}
// The shared screen: a reserved card turns face down where it lies and goes to its owner's column. Only a purchase shows it.
function keepCard(actor,a,r,chipDuration){
  const pile='[data-seat="'+actor+'"] .reservedPile i:last-child',home=document.querySelector(pile);
  flight=null;
  if(!home){finish();return;}
  const to=home.getBoundingClientRect(),back=document.createElement('div');
  back.className='keptCard '+home.className;back.textContent=home.textContent;back.setAttribute('aria-hidden','true');
  Object.assign(back.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  flight=back;document.body.append(back);home.style.visibility='hidden';
  const duration=pace(1000),delay=60,end='translate('+(to.left-r.left)+'px,'+(to.top-r.top)+'px) scale('+to.width/r.width+','+to.height/r.height+')';
  const turned='translate('+r.width*.05+'px,0) scale(.9,1)',edge='translate('+r.width/2+'px,0) scale(0,1)';
  back.animate([{transform:a.kind==='blind'?'none':edge,easing:'ease-out'},{transform:'none',offset:.2},{transform:turned,offset:.36,easing:'cubic-bezier(.5,.05,.3,1)'},{transform:end}],{duration,delay,fill:'both'});
  landed=()=>{home.style.visibility='';return pile;};
  dealNext(a,delay+duration*.4);
  flightTimer=setTimeout(finish,Math.max(duration+delay,chipDuration||0));
}
// The shared screen: the card bought comes to the middle at its own size, over a dimmed table, stays there to be read,
// and goes to the very place in the seat where it will lie.
function showCard(actor,a,f,r,size,chipDuration){
  const seat=document.querySelector('[data-seat="'+actor+'"]'),p=g.players[actor];
  const color=guildColor(p,a.i),pile='.pile.g'+(color<0?5:color)+' .layers i:last-child',home=seat.querySelector(pile);
  const to=(home||seat).getBoundingClientRect(),w=size.width,h=size.height;
  const x=(innerWidth-w)/2,y=(innerHeight-h)/2;
  const at=(left,top,k)=>'translate('+left+'px,'+top+'px) scale('+k+')';
  const land=home?to.width/w:.35,end=home?at(to.left,to.top,land):at(to.left+to.width/2-w*land/2,to.top,land);
  const veil=document.createElement('div');veil.className='cardVeil';veil.setAttribute('aria-hidden','true');
  Object.assign(f.style,{left:0,top:0,width:w+'px',height:h+'px',transformOrigin:'0 0'});f.classList.add('shownCard');
  flightVeil=veil;document.body.append(veil,f);
  if(home)home.style.visibility='hidden';
  // The first picture of a new layer takes longest: it is drawn where the card lies, and moves a moment later.
  const delay=90,duration=pace(1750),options={duration,delay,fill:'both'};
  f.animate([{transform:at(r.left,r.top,r.width/w),easing:'cubic-bezier(.22,.7,.25,1)'},{transform:at(x,y,1),offset:.24},
    {transform:at(x,y,1),offset:.64,easing:'cubic-bezier(.55,.05,.4,1)'},{transform:end}],options);
  veil.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.66},{opacity:0,offset:.94},{opacity:0}],options);
  landed=()=>{if(home)home.style.visibility='';return '[data-seat="'+actor+'"] '+pile;};
  dealNext(a,delay+duration*.62);
  flightTimer=setTimeout(finish,Math.max(duration+delay,chipDuration||0));
}
// The empty place is filled from its deck while the taken card is on its way to the seat.
function dealNext(a,delay){
  const next=document.querySelectorAll('#market .row')[place0(a)?.row]?.children[place0(a).at],pile=next?.closest('.row').querySelector('.deck.tier'+place0(a).tier);
  if(next&&pile&&next!==pile){
    const p0=pile.getBoundingClientRect(),n0=next.getBoundingClientRect();
    next.animate([{opacity:0,transform:'translate('+(p0.left-n0.left)+'px,0) scale(.6)'},{opacity:1,offset:.25},{opacity:1,transform:'none'}],{duration:pace(430),delay,fill:'backwards',easing:'cubic-bezier(.2,.7,.3,1)'});
  }
}
// Where the market card just taken lay, noted by captureMove before the table changed.
let taken=null;
const place0=a=>['buy','reserve'].includes(a.kind)&&taken?.id===a.i?taken:null;
let flightVeil=null,landed=null;
document.addEventListener('click',e=>{if(flightActor!==null&&!el('modal').open){e.stopImmediatePropagation();finish();}},true);
// The result score uses the same volume controls as the table.
let ceremony=null;
function stopCeremony(){
  if(!ceremony)return;
  clearInterval(ceremony.timer);
  const {music,fx}=ceremony;
  ceremony=null;
  if(music){
    for(const bus of [music,fx])bus.gain.setTargetAtTime(0,audioEngine.currentTime,.04);
    setTimeout(()=>{music.disconnect();fx.disconnect();},250);
  }
  resultMusicActive=false;
  backgroundMusic?.setEnabled(preferences.music>0);
}
function playCeremony(){
  if(!ceremony||!audioEngine||ceremony.music||document.hidden)return;
  const music=audioEngine.createGain(),fx=audioEngine.createGain();
  music.connect(musicBus);
  fx.connect(soundBus);
  Object.assign(ceremony,{music,fx});
  backgroundMusic.setEnabled(false);
  const t=audioEngine.currentTime+.04;
  if(ceremony.fanfare){
    // Rising D-major fanfare with a low drum and bright bell overtones.
    [50,57,62,66,69,74].forEach((pitch,i)=>{
      const at=t+i*.14;
      note(fx,pitch,at,1.6,.23);
      note(fx,pitch+12,at,1.8,.10,'sine');
    });
    note(fx,38,t,.55,.38,'sine');
    note(fx,38,t+.7,1.9,.35,'sine');
    note(fx,93,t+.72,2.4,.08,'sine');
    endingCues.delete(g);
  }
  // Eight bars in triple time. Schedule against the audio clock so a hidden tab
  // can resume the same phrase without accumulating timer drift.
  const chords=[[50,57,66,69],[45,57,64,73],[47,54,62,71],[43,55,62,67],
    [50,57,66,69],[43,55,62,71],[45,57,64,73],[50,57,66,74]];
  const beat=.82;
  let bar=0,next=t+(ceremony.fanfare?1.05:0);
  function queueMusic(){
    const now=audioEngine.currentTime;
    if(next<now)next=now+.03;
    while(next<now+1){
      const [bass,low,mid,high]=chords[bar++%chords.length];
      note(music,bass,next,3.5,.26,'sine');
      note(music,high,next+.06,3.6,.15,'sine');
      [low,mid,high,mid,low,mid].forEach((pitch,i)=>note(music,pitch,next+i*beat/2,1.5,.12));
      next+=beat*3;
    }
  }
  queueMusic();
  ceremony.timer=setInterval(queueMusic,300);
}
function syncCeremony(){
  if(!el('modal').open||!el('body').querySelector('.finalStandings'))stopCeremony();
  else playCeremony();
}
el('modal').addEventListener('close',syncCeremony);
document.addEventListener('click',syncCeremony,true);
document.addEventListener('visibilitychange',syncCeremony);

function victorySparkles(){
  const colors=['#ffe6a0','#dca54e','#fff6db','#68c6b1','#89bdea'];
  return Array.from({length:36},(_,i)=>{
    const side=i%2?'left':'right';
    const position=(i*13)%34;
    const delay=(i*71)%610;
    return '<i aria-hidden="true" style="'+side+':'+position+'%;color:'+colors[i%colors.length]+';animation-delay:'+delay+'ms"></i>';
  }).join('');
}
function finalDeck(row){
  const p=g.players[row.i];
  const cards=p.cards.map(id=>catalog[id]).sort((a,b)=>b.vp-a.vp||a.color-b.color);
  const development=sum(cards.map(c=>c.vp));
  const nobles=p.nobles.length*3;
  const posts=g.mode==='posts'?'<span>교역소 <b>'+guildPoints(p)+'점</b></span>':'';
  const collection=cards.map(c=>{
    const label=(c.tier+1)+'단계 · '+(c.ability?specialText[c.ability]:gemNames[c.color])+' · '+c.vp+'점';
    return '<li title="'+label+'"><img src="'+guildCardArt(c.id)+'" alt="'+label+'">'+
      (c.color>=0?gem(c.color):'')+'<b aria-hidden="true">'+c.vp+'점</b></li>';
  }).join('');
  return '<section class="ranking podium'+row.rank+'" id="finalSeat'+row.i+'">'+
    '<h3><span>'+row.rank+'위</span> '+name(row.i)+(row.city?' · 도시 획득':'')+'<strong>'+row.points+'점</strong></h3>'+
    '<div class="scoreParts"><span>개발 '+cards.length+'장 <b>'+development+'점</b></span>'+
    '<span>귀족 '+p.nobles.length+'명 <b>'+nobles+'점</b></span>'+posts+'</div>'+
    (collection?'<ol class="finalDeck" aria-label="점수순 개발 카드">'+collection+'</ol>':'<p>구매한 개발 카드가 없습니다.</p>')+'</section>';
}
function results(){
  const rows=rankings(g),winners=rows.filter(r=>r.rank===1);
  const names=winners.map(r=>name(r.i)).join(' · ');
  const links=rows.map(r=>'<button data-final-seat="'+r.i+'">'+r.rank+'위 '+name(r.i)+' <b>'+r.points+'점</b></button>').join('');
  modal('최종 순위','<div class="finalStandings">'+
    '<header class="laureate">'+victorySparkles()+'<span aria-hidden="true">♛</span><h2>'+names+(winners.length>1?' 공동 우승':' 우승')+'</h2>'+
    '<p>'+winners[0].points+'점 · '+g.round+'라운드</p></header>'+
    '<nav aria-label="순위별 덱 보기">'+links+'</nav>'+
    '<div class="finalPlayers">'+rows.map(finalDeck).join('')+'</div>'+
    '<footer><button class="primary" id="again">새 대국</button></footer></div>');
  el('modal').scrollTop=el('body').scrollTop=0;
  bind('final-seat',i=>{
    const panel=el('finalSeat'+i);
    panel.scrollIntoView({block:'start'});
    panel.tabIndex=-1;
    panel.focus({preventScroll:true});
  });
  el('again').onclick=online?rematchOnline:setup;online?.driver?.results();
  if(!ceremony){
    resultMusicActive=true;
    backgroundMusic?.setEnabled(false);
    ceremony={fanfare:endingCues.has(g)};
    playCeremony();
  }
}
function setup(preferredMode){
  if(online){roomMenu();return;}
  let mode=guildModes.includes(preferredMode)?preferredMode:(g.mode||'base'),count=g.players.length;const roles=[1,2,3].map(i=>g.players[i]?.level||'Medium');
  function draw(){modal('스플렌더 · 대국 설정','<label class="seat">게임 모드<select id="mode">'+guildModes.map(k=>'<option value="'+k+'" '+(k===mode?'selected':'')+'>'+guildNames[k]+'</option>').join('')+'</select></label><p>'+resourceText(guildRules[mode]||'보석을 모으고 개발 카드를 구매해 명성 15점을 달성하세요.')+'</p><div class="choices">'+[2,3,4].map(n=>'<button data-count="'+n+'" aria-pressed="'+(count===n)+'">'+n+'인</button>').join('')+'</div>'+roles.slice(0,count-1).map((l,j)=>'<label class="seat">AI '+(j+2)+'<select id="level'+j+'">'+levels.map(v=>'<option '+(v===l?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'<p><button class="primary" id="new">AI 대국 시작</button> <button id="friend">친구 초대 대전</button></p>');
    el('mode').onchange=e=>{mode=e.target.value;draw();};bind('count',n=>{count=n;draw();});roles.slice(0,count-1).forEach((_,j)=>el('level'+j).onchange=e=>roles[j]=e.target.value);
    function syncMode(){
      const url=new URL(location.href);
      if(url.searchParams.has('mode')){
        url.searchParams.set('mode',g.mode||'base');
        history.replaceState(history.state,'',url);
      }
    }
    function start(){g=newGame(roles.slice(0,count-1),Math.random,mode);g.castSeed=Date.now().toString(36);syncMode();close();save();render();
      const deck=el('market').querySelector('.deckPile,.deckBack');
      cardMotion.deal(document.querySelectorAll('#market .card'),{from:deck,delay:cardMotion.shuffle(deck)});schedule();}
    el('new').onclick=()=>{
      if(!resumed||g.over){start();return;}
      modal('현재 대국을 교체할까요?','<p>'+guildNames[g.mode||'base']+' · '+g.round+'라운드가 이 기기에 저장되어 있습니다.</p><button id="continueGame" class="primary">현재 대국 이어하기</button> <button id="replaceGame">새 대국으로 교체</button>');
      el('continueGame').onclick=()=>{syncMode();close();};el('replaceGame').onclick=start;
    };el('friend').onclick=()=>createOnline(mode);
  }draw();
}
el('setupTop').onclick=setup;el('close').onclick=close;el('modal').onclose=schedule;
el('reserved').onclick=()=>inventory(mySeat());const nativeFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
function updateFull(){const on=!!nativeFull()||document.body.classList.contains('tableFull');el('full').textContent=on?'전체화면 종료':'전체화면';el('full').setAttribute('aria-pressed',String(on));}
el('full').onclick=async()=>{
  const root=document.documentElement;
  if(nativeFull()||document.body.classList.contains('tableFull')){
    try{if(nativeFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);screen.orientation?.unlock?.();}catch{}
    document.body.classList.remove('tableFull','rotateHint');
  }else{
    try{await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);}catch{document.body.classList.add('tableFull');}
    try{await screen.orientation.lock('landscape');}catch{document.body.classList.add('rotateHint');}
  }
  updateFull();
};
function fullChanged(){if(!nativeFull())document.body.classList.remove('rotateHint');updateFull();}
document.addEventListener('fullscreenchange',fullChanged);document.addEventListener('webkitfullscreenchange',fullChanged);
el('guide').onclick=()=>g.mode?modal('스플렌더 · '+guildNames[g.mode],'<p>'+resourceText(guildRules[g.mode])+'</p>'+(g.mode==='posts'?'<p>빨강 3·흰색 1 → 구매 후 보석 / 흰색 2 → 쌍 보석 보상 / 파랑 3·검정 1 → 황금 강화 / 초록 5·귀족 1 → 5점 / 검정 3 → 문장 점수</p>':'')):modal('스플렌더 기본판',resourceText('<p>내 차례에 보석을 가져오거나, 카드를 사거나, 카드를 예약하세요. 은행의 보석을 누르면 색을 고를 수 있습니다.</p><p>카드 오른쪽 위 보석은 이후 구매에 계속 적용되는 할인입니다. 귀족이 요구하는 할인을 갖추면 3점을 얻습니다. 예약은 3장, 보유 토큰은 10개까지입니다.</p><p>15점이 나오면 같은 횟수로 차례를 마칩니다. 동점이면 구매한 개발 카드가 적은 사람이 앞서고, 그 수도 같으면 공동 순위입니다.</p>'));
el('latestMove').onclick=()=>g.over?results():modal('대국 기록',g.log.map(r=>'<p>'+name(r.actor)+' · '+r.msg+'</p>').join('')||'첫 차례입니다.');
const room=roomIdFromUrl();let resumed=false;
if(!room&&!window.BoardTv){
  try{
    const data=JSON.parse(localStorage.getItem(soloKey));
    if(data?.edition===4&&Array.isArray(data.players)&&data.players[data.turn]){
      g=data;resumed=true;saveStatus='';
    }
  }catch{saveStatus='저장된 대국을 읽을 수 없음';}
}
const requestedMode=new URLSearchParams(location.search).get('mode');
if(window.BoardTv)BoardTv.ready();else render();if(window.BoardTv);else if(room)enterOnline(room);else if(guildModes.includes(requestedMode)&&(!resumed||requestedMode!==(g.mode||'base')))setup(requestedMode);else if(g.over)results();else if(!resumed)setup();else schedule();
