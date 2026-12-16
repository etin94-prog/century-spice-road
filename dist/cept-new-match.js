document.documentElement.classList.add('new-voyage');
let voyageOfficial=null;
// An expedition's shuffles, draws and dice come from the match's own seed, kept in the saved match. The same moves
// then meet the same dice: a decisive turn can be played again as it was, and the day's route is the same for
// everyone. The computers' choices draw from a second stream, so asking for one never moves the dice.
function voyageDraw(v,stream){
  let t=v[stream]=(v[stream]+0x6D2B79F5)|0;
  t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);
  return ((t^t>>>14)>>>0)/4294967296;
}
function voyageSeeded(v,stream,run){
  if(!v||!Number.isInteger(v[stream]))return run();
  const real=Math.random;Math.random=()=>voyageDraw(v,stream);
  try{return run();}finally{Math.random=real;}
}
{
  const play=C.play,expire=C.expire,ai=C.ai;
  C.play=(state,action)=>voyageSeeded(state?.newVoyage,'rng',()=>play(state,action));
  C.expire=state=>voyageSeeded(state?.newVoyage,'rng',()=>expire(state));
  C.ai=(state,...rest)=>voyageSeeded(state?.newVoyage,'aiRng',()=>ai(state,...rest));
}
// The cepter's own book as a deck row. A book that no longer matches the vault falls back to the starter book.
function ownVoyageRow(books){
  const deck=NewVault.book(C.edition);
  if(!deck||!C.validBook(deck)||!NewVault.covers(C.edition,deck,books))return null;
  return {id:'own',versions:{[C.edition]:{name:'내 북',style:'직접 편집',deck}}};
}
function playVoyagePoint(state){
  const point=state.newVoyage.bestPoint;
  voyageOfficial=state;
  s=structuredClone(point.snapshot);
  s.newVoyage.practice={round:point.round};
  $('setup').textContent='연습 종료';$('setup').setAttribute('aria-label','연습 종료');
  $('setup').onclick=returnFromPractice;
  enter();
}
function returnFromPractice(){
  if(!voyageOfficial)return;
  document.getElementById('voyageComparison')?.remove();
  s=voyageOfficial;voyageOfficial=null;
  $('setup').textContent='원정 지도';$('setup').setAttribute('aria-label','원정 지도');
  $('setup').onclick=()=>location.assign('cept-new.html?level='+s.newVoyage.level);
  enter();
}
function comparePractice(){
  if($('voyageComparison'))return;
  const point=voyageOfficial.newVoyage.bestPoint,now=NewWorld.positionScore(s,C.total);
  const dialog=el('dialog');dialog.id='voyageComparison';dialog.setAttribute('aria-label','승부처 연습 결과');
  dialog.append(el('h2','승부처 연습 결과'),el('p',point.label+' · 원래 행동 '+point.original));
  const table=el('table');
  for(const values of [['턴이 끝난 시점','총마력','영지'],['원래 대국',point.after.magic+'G',point.after.lands+'곳'],['이번 연습',now.magic+'G',now.lands+'곳']]){
    const tr=el('tr');for(const value of values)tr.append(el(table.children.length?'td':'th',value));table.append(tr);
  }
  dialog.append(table,btn('다시 연습',()=>{dialog.remove();playVoyagePoint(voyageOfficial);}),btn('정식 대국 결과로',returnFromPractice,'primary'));
  dialog.oncancel=e=>{e.preventDefault();returnFromPractice();};
  document.body.append(dialog);dialog.showModal();
}
async function repeatOpening(state,button){
  const v=state.newVoyage;
  button.disabled=true;
  try{
    const res=await fetch('cept-new-books.json');
    if(!res.ok)throw Error();
    const books=await res.json();
    if(s!==state||s.phase!=='over')return;
    const row={id:v.book};
    beginVoyage(books,row,v.startDeck.slice(),v.stage,v.level,v.run,null,v.daily,state);
  }catch{
    if(voyageOfficial===state)returnFromPractice();
    button.textContent='같은 조건 연습 다시 열기';button.disabled=false;
  }
}
async function rematchVoyage(state,adjust){
  const v=state.newVoyage;
  try{
    const response=await fetch('cept-new-books.json');if(!response.ok)throw Error('덱 목록을 불러오지 못했습니다.');
    const books=await response.json(),own=v.book==='own'?ownVoyageRow(books):null,row=own||books.find(b=>b.id===v.book);
    if(!row)throw Error('출전 덱을 다시 선택하세요.');
    const source=own?own.versions[C.edition].deck:v.startDeck||row.versions[C.edition].deck;
    const pool=NewVault.collection(C.edition,books);
    const start=deck=>{
      if(!C.validBook(deck)||NewWorld.outsideCopies(source,deck,pool)>OUTSIDE_LIMIT)throw Error('교체한 카드 구성을 확인하세요.');
      const daily=!adjust&&v.daily===NewVault.today()?v.daily:null;
      const run=NewWorld.runId(),query=new URLSearchParams({mode:'new',edition:C.edition,stage:v.stage,level:v.level,book:v.book,run,...(daily?{daily}:{})});
      beginVoyage(books,row,deck,v.stage,v.level,run,query,daily);
    };
    if(adjust)editVoyageBook(source,v.review?.moves||0,start,pool);else start(source.slice());
  }catch(error){$('notice').textContent=error.message;}
}
// Adjusting the deck before a rematch: any number of cards from the collection, and up to three from outside it.
const OUTSIDE_LIMIT=3;
function editVoyageBook(source,used,start,pool={}){
  $('voyageEdit')?.remove();
  const dialog=el('dialog');dialog.id='voyageEdit';dialog.setAttribute('aria-label','카드 교체');
  const draft=source.slice(),history=[];
  const remove=el('select'),add=el('select'),search=el('input'),status=el('p'),detail=el('p');
  const label=(name,input)=>{const l=el('label',name);l.append(input);return l;};
  const movement=source.filter(id=>NewWorld.movementCard(C.cards[id])).length;
  const apply=btn('1장 교체',()=>{
    const slot=draft.indexOf(+remove.value);if(slot<0||!add.selectedOptions.length)return;
    const old=draft[slot];draft[slot]=+add.value;history.push([slot,old]);refresh();
  });
  const undo=btn('마지막 교체 취소',()=>{const [slot,id]=history.pop();draft[slot]=id;refresh();});
  const launch=btn('이 덱으로 정식 재도전',()=>{start(draft.slice());dialog.close();},'primary');
  const name=id=>C.cards[id].name;
  function options(){
    const from=+remove.value,slot=draft.indexOf(from),query=search.value.trim().toLowerCase();
    const matches=C.cards.flatMap((c,id)=>{
      if(!c||c.unlisted||c.catalogOnly||c.generatedOnly||id===from||!c.name.toLowerCase().includes(query))return [];
      const trial=draft.slice();trial[slot]=id;
      if(!C.validBook(trial)||NewWorld.outsideCopies(source,trial,pool)>OUTSIDE_LIMIT)return [];
      const mine=(pool[id]||0)>draft.filter(i=>i===id).length-(source.filter(i=>i===id).length);
      return [{mine,option:new Option((mine?'보유 · ':'')+c.name+' · '+c.cost+'G',id)}];
    }).sort((a,b)=>b.mine-a.mine);
    add.replaceChildren(...matches.map(m=>m.option));apply.disabled=!matches.length;describe();
  }
  function describe(){
    const c=add.selectedOptions.length?C.cards[+add.value]:null;
    detail.textContent=c?[c.kind==='creature'?'크리처 · ST '+c.st+' / HP '+c.hp:c.kind==='item'?'장비':'주문',c.catalog?.ability].filter(Boolean).join(' · '):'조건에 맞는 교체 카드가 없습니다.';
  }
  function refresh(){
    const prior=remove.value,ids=[...new Set(draft)].sort((a,b)=>name(a).localeCompare(name(b),'ko'));
    remove.replaceChildren(...ids.map(id=>new Option(name(id)+' ×'+draft.filter(i=>i===id).length,id)));
    if(prior&&ids.includes(+prior))remove.value=prior;
    const changed=NewWorld.changedCopies(source,draft),outside=NewWorld.outsideCopies(source,draft,pool);
    status.textContent='교체 '+changed+'장 · 보유하지 않은 카드 '+outside+' / '+OUTSIDE_LIMIT+'장 · 전체 '+draft.length+'장';
    launch.disabled=!changed;undo.disabled=!history.length;options();
  }
  search.type='search';search.oninput=options;remove.onchange=options;add.onchange=describe;status.setAttribute('aria-live','polite');
  dialog.append(el('h2','카드 교체'),el('p','보관함과 모은 덱의 카드는 몇 장이든, 그 밖의 카드는 '+OUTSIDE_LIMIT+'장까지 넣을 수 있습니다.'),el('p','직전 출전 덱의 이동 주문 '+movement+'장 · 지난 대국 사용 '+used+'회'),status,label('뺄 카드',remove),label('넣을 카드 검색',search),label('넣을 카드',add),detail,apply,undo,launch,btn('닫기',()=>dialog.close()));
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);refresh();dialog.showModal();
}
function newVoyageResult(controls,state){
  const {stage,level}=state.newVoyage,key='cept-new-clear-'+level;
  const won=C.outcome(state).winners.length===1&&C.outcome(state).winners[0]===0;
  if(state.newVoyage.practice?.full){
    controls.append(el('p',(won?'연습 승리':'연습 종료')+' · 정식 기록과 보상은 유지됩니다.'),
      btn('정식 대국 결과로',returnFromPractice,'primary'));
    for(const line of NewWorld.reviewLines(state))controls.append(el('p',line));
    return;
  }
  const keepJSON=(name,fallback)=>{try{const value=JSON.parse(localStorage.getItem(name));return value&&typeof value==='object'&&Array.isArray(value)===Array.isArray(fallback)?value:fallback;}catch{return fallback;}};
  const keep=(name,value)=>{try{localStorage.setItem(name,value);return true;}catch{return false;}};
  // The way to the next chapter is kept first, so a medal that cannot be read or kept never closes it.
  let opened=0,kept=true;
  if(won){
    try{opened=Number(localStorage.getItem(key))||0;}catch{kept=false;}
    if(opened===stage){if(keep(key,String(stage+1))){opened=stage+1;state.newVoyage.firstClear=true;}else kept=false;}
  }
  let message=!won?'원정 종료 · 덱을 바꾸어 재도전할 수 있습니다':!kept?'승리 · 진행을 이 기기에 저장하지 못했습니다':stage===13?'등대 군도 원정 완료':opened>stage?'항로 확보 · 다음 장 해금':'승리 · 아직 열지 않은 항로라 진행에는 남지 않습니다';
  if(won){
    const sealsKey='cept-new-seals-'+level+'-'+stage,seals=keepJSON(sealsKey,{});
    seals[state.newVoyage.book]=!!(seals[state.newVoyage.book]||state.newVoyage.claimed?.[0]);keep(sealsKey,JSON.stringify(seals));
    const stampKey='cept-new-stamps-'+level+'-'+stage,earned=NewWorld.stamps(state.newVoyage);
    keep(stampKey,JSON.stringify([...new Set([...keepJSON(stampKey,[]).filter(name=>typeof name==='string'),...earned])]));
    if(earned.length)message+=' · 이번 대국 인장 '+earned.join('·');
    message+=' · '+(state.newVoyage.claimed?.[0]?'의뢰 달성 승리 · ':'')+'승리 덱 '+Object.keys(seals).length+'종'+(Object.keys(seals).length>=3?' · 삼색 항해장':'');
    const record='cept-new-best-'+level+'-'+stage;let best=0;try{best=Number(localStorage.getItem(record))||0;}catch{}
    if(!best||state.round<best)keep(record,String(state.round));
  }
  const expedition='cept-new.html?level='+level,lines=NewWorld.reviewLines(state);
  // What was won and what to do next come first: the spoils, the next chapter after a win, the clue after a loss.
  const clue=lines.find(line=>line.startsWith('재도전 단서'));
  if(!won&&clue){const tip=el('p',clue,'voyage-clue');controls.append(tip);}
  voyageRewards(controls,state,won);
  const leave=go=>()=>{
    const left=spoilsLeft(state);
    if(!left||leaveAsked===state){go();return;}
    leaveAsked=state;askSpoils(left,go);
  };
  if(won&&stage<13&&opened>stage)controls.append(btn('다음 장으로 · '+(stage+2)+'장 '+NewWorld.titles[stage+1],leave(()=>location.assign(expedition+'&stage='+(stage+1))),'primary voyage-next'));
  if(typeof NewTalk!=='undefined'){
    const {seat,line}=NewTalk.closing(state,won?0:state.winner),who=NewTalk.cast[seat],quote=el('p',null,'voyage-quote'),words=el('span');
    words.append(el('b',who.title+' '+who.name),el('span','“'+line+'”'));quote.style.setProperty('--seat',colors[seat]);quote.append(figure(seat,''),words);controls.append(quote);
  }
  const review=el('details'),summary=el('summary','대국 복기 · 승부처'),list=el('ul');
  const details=lines.filter(line=>won||line!==clue);
  for(const line of details)list.append(el('li',line));
  if(details.length){
    review.append(summary,list);
    controls.append(review);
  }
  if(state.newVoyage.bestPoint){
    const p=state.newVoyage.bestPoint;
    controls.append(el('small',p.label+' · 원래 행동 '+p.original+' · 같은 주사위 순서로 다시 둡니다'),btn('승부처에서 다시 두기',()=>playVoyagePoint(state)));
  }
  if(Number.isInteger(state.newVoyage.seed)&&state.newVoyage.startDeck){
    const repeat=btn('같은 조건으로 처음부터 연습',()=>repeatOpening(state,repeat));
    repeat.dataset.repeatOpening='1';
    controls.append(repeat,el('small','같은 덱과 상대, 같은 시작 손패와 주사위 순서로 진행합니다. 보상은 추가되지 않습니다.'));
  }
  const ownBook=state.newVoyage.book==='own';
  controls.append(el('p',message),btn(ownBook?'내 북으로 재도전':'같은 덱으로 재도전',leave(()=>rematchVoyage(state,false))),...(ownBook?[]:[btn('카드 교체 후 재도전',leave(()=>rematchVoyage(state,true)))]),
    btn('내 북 편집',()=>editOwnBook()),btn('다른 전략으로 재도전',leave(()=>location.assign(expedition+'&stage='+stage+'&origin='+state.edition+'&alternatives='+state.newVoyage.book))),
  btn('원정 지도로',leave(()=>location.assign(expedition))));
}
// Spoils still to be chosen in a finished match.
let leaveAsked=null;
function spoilsLeft(state){
  const r=state?.newVoyage?.reward;if(!r||state.newVoyage.practice)return 0;
  const taken=NewVault.payment(voyageRun(state))?.taken||r.taken||[];
  return Math.max(0,Math.min(r.picks,r.offers.length)-taken.length);
}
function askSpoils(left,go){
  const dialog=el('dialog',null,'voyage-leave');dialog.setAttribute('aria-label','고르지 않은 전리품');
  dialog.append(el('h2','전리품 '+left+'장이 남았습니다'),el('p','지금 떠나면 다음 출전 때 사라집니다.'),btn('전리품 고르기',()=>{dialog.close();document.querySelector('#buttons .voyage-reward')?.scrollIntoView({block:'center'});},'primary'),btn('그냥 떠나기',()=>{dialog.close();go();}));
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
}
// The name a match goes by in the collection's accounts.
function voyageRun(state){const v=state.newVoyage;return (v.run||'match')+'-'+(v.seed??0);}
(async()=>{
  const q=new URLSearchParams(location.search);
  if(q.get('lab')==='1')return;
  const back=()=>location.assign('cept-new.html?level='+(/^[0-3]$/.test(q.get('level')||'')?q.get('level'):s?.newVoyage?.level??1));
  $('siteHeader').querySelector('a').href='cept-new.html';
  $('setup').onclick=back;$('setup').textContent='원정 지도';$('setup').setAttribute('aria-label','원정 지도');document.title='NEW 컬드셉트 · 등대 군도';
  $('lobby').hidden=true;
  try{
    NewVault.migrateDecks();
    // A match kept from before its chart was redrawn cannot be laid on the new chart; it is put away, and said so.
    if(obsoleteVoyage){
      const title=NewWorld.titles[obsoleteVoyage.stage];
      try{localStorage.removeItem(storage);}catch{/* Nothing kept, nothing to remove. */}
      if(q.has('resume')||!q.has('stage')){$('notice').replaceChildren(el('p','「'+title+'」의 지도가 새로 그려져, 이전에 두던 대국은 이어갈 수 없습니다. 같은 장을 새 지도에서 다시 출전하세요.'),btn('원정 지도로',back,'primary'));$('notice').classList.add('voyage-ask');return;}
    }
    if(s?.newVoyage&&(q.has('resume')||s.newVoyage.run===q.get('run'))){enter();return;}
    const response=await fetch('cept-new-books.json');if(!response.ok)throw Error('덱 목록을 읽을 수 없습니다.');
    const books=await response.json();
    // The starter book's cards are the first cards a cepter owns in this edition.
    NewVault.open(C.edition,books.find(b=>b.versions[C.edition])?.versions[C.edition].deck);
    if(q.has('bookedit')){editOwnBook(back);return;}
    const stage=Number(q.get('stage')),level=Number(q.get('level'));
    // The day's route is open to everyone that day, whatever chapters are cleared.
    let daily=null;
    if(q.has('daily')){
      const plan=NewVault.dailyPlan(),study=await voyageStudy();
      if(q.get('daily')!==plan.date||plan.stage!==stage||plan.level!==level||plan.edition!==C.edition||
         NewWorld.dailyBook(books,plan,study)!==q.get('book'))throw Error('오늘의 항로에서 지정한 덱과 항로로 출전하세요.');
      daily=plan.date;
    }
    let cleared=0;try{cleared=Number(localStorage.getItem('cept-new-clear-'+level))||0;}catch{}
    if(!q.has('stage')||!q.has('level')||!NewWorld.titles[stage]||!NewWorld.difficulties[level]||(!daily&&stage>cleared))throw Error('아직 열리지 않은 항로입니다.');
    const row=q.get('book')==='own'?ownVoyageRow(books):books.find(b=>b.id===q.get('book')),player=row?.versions[C.edition];
    if(!player||!C.validBook(player.deck))throw Error('출전 덱을 다시 선택하세요.');
    const starters=new Set(['ps2','dc','saturn','ps1','saga','3ds','revolt','begins'].map(e=>books.find(b=>b.versions[e])?.id));
    if(row.id!=='own'&&!starters.has(row.id)&&!NewVault.hasDeck(row.id)&&!daily){
      const origin=q.get('origin'),skip=q.get('alternatives');
      const origins=origin===null?['',C.edition]:[origin].filter(e=>e===''||e===C.edition);
      const loan=q.get('loan')==='1'&&origins.length>0;
      const study=loan?await voyageStudy():null;
      const eligible=loan&&origins.some(e=>NewWorld.recommendations(books,stage,study,e,skip)
        .some(({book})=>book.id===row.id&&book.sourceEdition===C.edition));
      if(!eligible)throw Error('아직 얻지 못한 덱입니다. 원정 지도에서 덱을 다시 고르세요.');
    }
    const start=()=>beginVoyage(books,row,player.deck,stage,level,q.get('run'),null,daily);
    // A match still in progress is not replaced without asking.
    if(s?.newVoyage&&s.phase==='over'&&spoilsLeft(s)){
      const pick=btn('전리품 받으러 가기',()=>{$('notice').replaceChildren();history.replaceState(null,'','cept.html?mode=new&edition='+encodeURIComponent(C.edition)+'&resume=1');enter();},'primary');
      $('notice').replaceChildren(el('p','지난 대국의 전리품 '+spoilsLeft(s)+'장을 아직 고르지 않았습니다. 새로 출전하면 사라집니다.'),pick,btn('새로 출전',()=>{$('notice').replaceChildren();start();}));
      $('notice').classList.add('voyage-ask');return;
    }
    if(s?.newVoyage&&!s.newVoyage.practice&&s.phase!=='over'){
      const resume=btn('하던 대국 이어하기',()=>{$('notice').replaceChildren();history.replaceState(null,'','cept.html?mode=new&edition='+encodeURIComponent(C.edition)+'&resume=1');enter();},'primary');
      $('notice').replaceChildren(el('p','진행 중인 원정이 있습니다 · '+(s.newVoyage.stage+1)+'장 '+NewWorld.titles[s.newVoyage.stage]+' · '+s.round+'라운드. 새로 출전하면 이 대국은 사라집니다.'),resume,btn('새로 출전',()=>{$('notice').replaceChildren();start();}));
      $('notice').classList.add('voyage-ask');return;
    }
    start();
  }catch(error){
    // A browser words a lost connection (TypeError) in its own language.
    const lost=error instanceof TypeError||error instanceof SyntaxError;if(lost)console.error(error);
    $('notice').replaceChildren(el('p',lost?'덱 정보를 받지 못했습니다. 연결을 확인하고 다시 여세요.':error.message),...(lost?[btn('다시 열기',()=>location.reload(),'primary')]:[]),btn('원정 지도로',back));
  }
})();
function voyageStudy(){
  return fetch('cept-new-field-study.json').then(r=>r.ok?r.json():{}).then(value=>value&&typeof value==='object'?value:{}).catch(()=>({}));
}
function beginVoyage(books,row,deck,stage,level,run,query,daily,official=null){
    const pool=books.filter(b=>b.versions[C.edition]||b.compatible?.[C.edition]).map(b=>({id:b.id,...(b.versions[C.edition]||b.compatible[C.edition])}));
    const mapId='new-'+(stage+1),rivals=official?.newVoyage.rivalBooks?.map(r=>pool.find(b=>b.id===r.id))??NewWorld.rivals(pool,row,C.maps[mapId],stage,level,1+Number(stage>=4)+Number(stage>=9));
    // The day's route takes its seed from the date; any other match takes a fresh one.
    const seed=official?.newVoyage.seed??(daily?NewVault.dailyPlan(daily).seed:crypto.getRandomValues(new Uint32Array(1))[0]);
    const dice={rng:seed|0,aiRng:(seed^0x9E3779B9)|0};
    s=voyageSeeded(dice,'rng',()=>{
      const state=C.start(rivals.length+1,1,0,mapId,deck,rivals[0].deck,level,'duel',NewWorld.rounds(stage));
      rivals.forEach((r,i)=>{if(!C.setOpeningBook(state,i+1,r.deck,true))throw Error('상대 덱 설정 실패');state.players[i+1].name=['항로지기','봉화 수호자','군도 제독'][i]+' · '+r.style;});
      NewWorld.provision(C,state,level);return state;
    });
    let elite=false;
    try{elite=!daily&&level>=2&&Number(localStorage.getItem('cept-new-clear-'+level))>=14;}catch{}
    s.newVoyage={stage,level,elite,book:row.id,roles:[null,...rivals.map(NewWorld.intent)],run,chart:NewWorld.chartRevision,startDeck:deck.slice(),rivalBooks:rivals.map(r=>({id:r.id,name:r.name})),seed:seed>>>0,rng:dice.rng,aiRng:dice.aiRng,...(daily?{daily}:{})};
    if(official){
      voyageOfficial=official;
      s.newVoyage.elite=official.newVoyage.elite;
      s.newVoyage.practice={full:true};
      $('setup').textContent='연습 종료';$('setup').setAttribute('aria-label','연습 종료');$('setup').onclick=returnFromPractice;
      C.configureMatch(s);enter();return;
    }
    C.configureMatch(s);if(query)history.replaceState(null,'','cept.html?'+query);save();
    if(daily)NewVault.startDaily(daily,voyageRun(s));
    try{localStorage.setItem('cept-new-last',C.edition);}catch{/* A device that keeps nothing still plays. */}
    enter();
}
// What a finished official match gives: cards from the rivals' books, chosen by the cepter. A win chooses two of
// four, a loss one of three, and a contract kept adds one more choice. The offer is fixed with the match, so
// reloading the result does not change it.
function voyageRewards(controls,state,won){
  const v=state.newVoyage;
  if(v.practice||state!==s)return;
  if(v.daily&&!v.dailyKept){
    v.dailyKept=NewVault.recordDaily(v.daily,{won,rounds:state.round,total:C.total(state,0),stage:v.stage},voyageRun(state));save();
  }
  // A win brings the beaten cepters' decks into the collection and a key for any other deck; the first clearing
  // of a chapter brings one key more.
  if(!v.result){
    const result=NewVault.recordMatch(voyageRun(state),v,C.edition,won,state.winner,NewWorld.signals(v.review||{}));
    if(result){v.result=result;save();}
  }
  const result=v.result;
  if(result){
    const progress=el('details',null,'voyage-career');
    const gained=result.badges.length?' · '+result.badges.join(' / '):result.revenge?' · 설욕 성공':'';
    progress.append(el('summary','이 덱 '+result.games+'전 '+result.wins+'승 · '+result.streak+'연승'+gained));
    const feats=NewWorld.strategies.filter((_,i)=>result.feats[i]);
    progress.append(el('p','최고 '+result.best+'연승 · '+(feats.join(' · ')||'전술 기록 없음')),
      el('p',NewVault.trials[v.stage]+' · '+(result.met&&won?'도전 성공':'조건을 달성하고 승리하세요')));
    controls.append(progress);
  }else controls.append(el('p','기기 저장 공간을 확인하세요. 이번 대국의 숙련 기록이 저장되지 않았습니다.'));
  if(!v.spoils){
    const paid=won?NewVault.pay(voyageRun(state),{deckIds:(v.rivalBooks||[]).map(r=>r.id),keyCount:1+Number(!!v.firstClear)+Number(!!result?.badges.length)}):{decks:[],keys:0};
    if(paid){v.spoils=paid;save();}
  }
  if(won&&!v.spoils)controls.append(el('p','이 기기에 저장할 수 없어 덱과 열쇠를 받지 못했습니다. 저장 공간을 비운 뒤 이 결과를 다시 여세요.','voyage-spoils'));
  if(won&&v.spoils){
    const names=(v.rivalBooks||[]).filter(r=>v.spoils.decks.includes(r.id)).map(r=>'「'+r.name+'」');
    controls.append(el('p',(names.length?'덱 획득 · '+names.join(' ')+' · ':'상대 덱은 이미 보유 · ')+'열쇠 +'+v.spoils.keys+' (보유 '+NewVault.keys()+'개) · 원정 지도의 「다른 덱 찾기」에서 씁니다','voyage-spoils'));
  }
  if(!v.reward){
    const have=NewVault.owned(C.edition),seen=new Set(),pool=[];
    for(const p of state.players.slice(1))for(const id of p.template||[]){
      const c=C.cards[id];
      if(!c||seen.has(id)||c.unlisted||c.catalogOnly||c.generatedOnly||(have[id]||0)>=C.copyLimit(c))continue;
      seen.add(id);pool.push(id);
    }
    const picks=Math.min(pool.length,(won?2:1)+Number(!!v.claimed?.[0]));
    const order=id=>NewVault.hash((v.seed??0)+':'+id);
    // Bias the offer toward the tactic that decided the game, keeping the number of picks fixed.
    const favorite=won&&result?.feats[2]?'item':won&&result?.feats[4]?'spell':won&&result?.feats[0]?'creature':null;
    pool.sort((a,b)=>Number(C.cards[b].kind===favorite)-Number(C.cards[a].kind===favorite)||order(a)-order(b)||a-b);
    v.reward={offers:pool.slice(0,picks?picks+2:0),picks,taken:[]};save();
  }
  const r=v.reward;r.taken=NewVault.payment(voyageRun(state))?.taken?.slice()||r.taken;if(!r.offers.length)return;
  const box=el('section',null,'voyage-reward'),title=el('h3'),row=el('div',null,'reward-cards');
  box.append(title,row);
  const kind=c=>c.kind==='creature'?'ST '+c.st+' · HP '+c.hp:c.kind==='item'?'아이템':'주문';
  function paint(){
    const left=r.picks-r.taken.length,have=NewVault.owned(C.edition);
    title.textContent=left>0?'전리품 · '+left+'장을 고르세요':'전리품 '+r.taken.length+'장 획득 · 내 북 편집에서 넣을 수 있습니다';
    row.replaceChildren(...r.offers.map(id=>{
      const c=C.cards[id],taken=r.taken.includes(id),card=btn('',()=>{
        if(r.taken.length>=r.picks||r.taken.includes(id))return;
        const now=NewVault.take(voyageRun(state),C.edition,id,r.picks);
        if(!now){title.textContent='이 기기에 저장할 수 없어 전리품을 보관하지 못했습니다.';return;}
        r.taken=now.slice();save();paint();
      },'reward-card'+(taken?' taken':''));
      const face=cardSeal(id);face.alt='';
      card.append(face,el('b',c.name),el('small',c.cost+'G · '+kind(c)),el('em',taken?'획득':'보유 '+(have[id]||0)+'장'));
      card.disabled=taken||left<=0;card.setAttribute('aria-label',c.name+' · '+kind(c)+(taken?' · 획득함':''));
      return card;
    }));
  }
  paint();controls.append(box);
}
// The cepter's own book, built from owned cards only: the starter book's cards and the cards won since. A card is
// taken out or put in with one touch; the book is kept when it is whole and valid.
async function editOwnBook(done){
  $('ownBookEdit')?.remove();
  const edition=C.edition;
  // The sample decks collected lend their cards too, so the list of books is read every time.
  let books=[];
  try{const response=await fetch('cept-new-books.json');books=response.ok?await response.json():[];}catch{/* Won cards only. */}
  if(!NewVault.book(edition))NewVault.open(edition,books.find(b=>b.versions[edition])?.versions[edition].deck);
  const start=NewVault.book(edition);
  if(!start){$('notice').textContent='북을 불러오지 못했습니다. 연결을 확인하고 다시 여세요.';done?.();return;}
  const have=NewVault.collection(edition,books),draft=start.filter(id=>C.cards[id]);
  const lent=books.filter(b=>b.versions?.[edition]&&NewVault.hasDeck(b.id)).length;
  const dialog=el('dialog');dialog.id='ownBookEdit';dialog.setAttribute('aria-label','내 북 편집');
  const status=el('p',null,'book-status'),tabs=el('div',null,'book-tabs'),inBook=el('div',null,'book-list'),spare=el('div',null,'book-list');
  status.setAttribute('aria-live','polite');
  let filter='all';
  const count=id=>draft.reduce((n,x)=>n+(x===id),0),of=kind=>draft.reduce((n,id)=>n+(C.cards[id].kind===kind),0);
  const byName=(a,b)=>C.cards[a].kind.localeCompare(C.cards[b].kind)||C.cards[a].cost-C.cards[b].cost||C.cards[a].name.localeCompare(C.cards[b].name,'ko');
  const line=c=>c.cost+'G · '+(c.kind==='creature'?'ST '+c.st+' · HP '+c.hp:c.kind==='item'?'아이템':'주문');
  const keep=btn('이 북으로 저장',()=>{
    const ok=NewVault.setBook(edition,draft,{counts:[of('creature'),of('item'),of('spell')],size:draft.length});
    status.textContent=ok?'저장했습니다 · 원정 지도에서 내 북으로 출전할 수 있습니다':'이 기기에 저장할 수 없습니다.';
  },'primary');
  function entry(id,n,label,fn,off){
    const c=C.cards[id],b=btn('',fn,'book-row'),face=cardSeal(id);face.alt='';
    b.append(face,el('b',c.name),el('small',line(c)),el('em','×'+n),el('i',label));
    b.disabled=!!off;b.dataset.card=id;b.setAttribute('aria-label',c.name+' '+n+'장 '+label);return b;
  }
  function paint(){
    const shown=id=>filter==='all'||C.cards[id].kind===filter;
    const ids=[...new Set(draft)].filter(shown).sort(byName);
    inBook.replaceChildren(...ids.map(id=>entry(id,count(id),'빼기',()=>{draft.splice(draft.lastIndexOf(id),1);paint();})));
    const rest=Object.keys(have).map(Number).filter(id=>C.cards[id]&&have[id]-count(id)>0&&shown(id)).sort(byName),full=draft.length>=C.bookSize;
    spare.replaceChildren(...rest.map(id=>entry(id,have[id]-count(id),'넣기',()=>{draft.push(id);paint();},full||count(id)>=C.copyLimit(C.cards[id]))));
    if(!rest.length)spare.append(el('p',filter==='all'?'보관함에 남은 카드가 없습니다. 대국을 마치면 전리품을 얻습니다.':'이 종류는 보관함에 남은 카드가 없습니다.'));
    const whole=draft.length===C.bookSize,valid=whole&&C.validBook(draft);
    status.textContent='북 '+draft.length+' / '+C.bookSize+'장 · 크리처 '+of('creature')+' · 아이템 '+of('item')+' · 주문 '+of('spell')+(whole?valid?(rest.length?' · 넣으려면 먼저 한 장을 빼세요':''):' · 같은 카드가 너무 많습니다':' · '+C.bookSize+'장이 되어야 저장됩니다');
    keep.disabled=!valid;
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.kind===filter));
  }
  for(const [kind,label] of [['all','전체'],['creature','크리처'],['item','아이템'],['spell','주문']]){
    const tab=btn(label,()=>{filter=kind;paint();},'book-tab');tab.dataset.kind=kind;tabs.append(tab);
  }
  // The spare list's heading also says where its cards come from; the dialog's grid keeps one row for it.
  const source=el('h3','보관함 · 누르면 넣습니다');
  source.append(el('small',' · 전리품'+(lent?'과 모은 덱 '+lent+'종':'')+'의 카드','book-source'));
  const head=el('div',null,'book-head');head.append(el('h2','내 북 편집'),btn('닫기',()=>dialog.close(),'book-close'));
  dialog.append(head,status,tabs,el('h3','북에 든 카드 · 누르면 뺍니다'),inBook,source,spare,keep);
  dialog.onclose=()=>{dialog.remove();done?.();};
  document.body.append(dialog);paint();dialog.showModal();
}
