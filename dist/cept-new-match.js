document.documentElement.classList.add('new-voyage');
let voyageOfficial=null;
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
async function rematchVoyage(state,adjust){
  const v=state.newVoyage;
  try{
    const response=await fetch('cept-new-books.json');if(!response.ok)throw Error('덱 목록을 불러오지 못했습니다.');
    const books=await response.json(),row=books.find(b=>b.id===v.book);
    const source=v.startDeck||row.versions[C.edition].deck;
    const start=deck=>{
      if(!C.validBook(deck)||NewWorld.changedCopies(source,deck)>3)throw Error('교체한 카드 구성을 확인하세요.');
      const run=NewWorld.runId(),query=new URLSearchParams({mode:'new',edition:C.edition,stage:v.stage,level:v.level,book:v.book,run});
      beginVoyage(books,row,deck,v.stage,v.level,run,query);
    };
    if(adjust)editVoyageBook(source,v.review?.moves||0,start);else start(source.slice());
  }catch(error){$('notice').textContent=error.message;}
}
function editVoyageBook(source,used,start){
  $('voyageEdit')?.remove();
  const dialog=el('dialog');dialog.id='voyageEdit';dialog.setAttribute('aria-label','카드 3장 교체');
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
      return C.validBook(trial)&&NewWorld.changedCopies(source,trial)<=3?[new Option(c.name+' · '+c.cost+'G',id)]:[];
    });
    add.replaceChildren(...matches);apply.disabled=!matches.length;describe();
  }
  function describe(){
    const c=add.selectedOptions.length?C.cards[+add.value]:null;
    detail.textContent=c?[c.kind==='creature'?'크리처 · ST '+c.st+' / HP '+c.hp:c.kind==='item'?'장비':'주문',c.catalog?.ability].filter(Boolean).join(' · '):'조건에 맞는 교체 카드가 없습니다.';
  }
  function refresh(){
    const prior=remove.value,ids=[...new Set(draft)].sort((a,b)=>name(a).localeCompare(name(b),'ko'));
    remove.replaceChildren(...ids.map(id=>new Option(name(id)+' ×'+draft.filter(i=>i===id).length,id)));
    if(prior&&ids.includes(+prior))remove.value=prior;
    const changed=NewWorld.changedCopies(source,draft);status.textContent='교체 '+changed+' / 3장 · 전체 '+draft.length+'장';
    launch.disabled=!changed;undo.disabled=!history.length;options();
  }
  search.type='search';search.oninput=options;remove.onchange=options;add.onchange=describe;status.setAttribute('aria-live','polite');
  dialog.append(el('h2','카드 3장 교체'),el('p','직전 출전 덱의 이동 주문 '+movement+'장 · 지난 대국 사용 '+used+'회'),status,label('뺄 카드',remove),label('넣을 카드 검색',search),label('넣을 카드',add),detail,apply,undo,launch,btn('닫기',()=>dialog.close()));
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);refresh();dialog.showModal();
}
function newVoyageResult(controls,state){
  const {stage,level}=state.newVoyage,key='cept-new-clear-'+level;
  const won=C.outcome(state).winners.length===1&&C.outcome(state).winners[0]===0;
  let message=won?(stage===13?'등대 군도 원정 완료':'항로 확보 · 다음 장 해금'):'원정 종료 · 덱을 바꾸어 재도전할 수 있습니다';
  if(won)try{const sealsKey='cept-new-seals-'+level+'-'+stage;
    const seals=JSON.parse(localStorage.getItem(sealsKey)||'{}');seals[state.newVoyage.book]=!!(seals[state.newVoyage.book]||state.newVoyage.claimed?.[0]);
    localStorage.setItem(sealsKey,JSON.stringify(seals));
    const stampKey='cept-new-stamps-'+level+'-'+stage;
    const earned=NewWorld.stamps(state.newVoyage),stamps=Array.from(new Set([...JSON.parse(localStorage.getItem(stampKey)||'[]'),...earned]));localStorage.setItem(stampKey,JSON.stringify(stamps));
    if(earned.length)message+=' · 이번 대국 인장 '+earned.join('·');
    message+=' · '+(state.newVoyage.claimed?.[0]?'의뢰 달성 승리 · ':'')+'승리 덱 '+Object.keys(seals).length+'종'+(Object.keys(seals).length>=3?' · 삼색 항해장':'');
    const record='cept-new-best-'+level+'-'+stage,best=Number(localStorage.getItem(record));if(!best||state.round<best)localStorage.setItem(record,String(state.round));const progress=Number(localStorage.getItem(key))||0;if(progress===stage)localStorage.setItem(key,String(stage+1));}catch{message+=' · 진행 저장 실패';}
  const review=el('details'),summary=el('summary','대국 복기 · 승부처'),list=el('ul');
  NewWorld.reviewLines(state).forEach(line=>list.append(el('li',line)));review.append(summary,list);controls.append(review);
  const expedition='cept-new.html?level='+level;
  if(state.newVoyage.bestPoint){
    const p=state.newVoyage.bestPoint;
    controls.append(el('small',p.label+' · 원래 행동 '+p.original+' · 이후 난수는 새로 결정'),btn('승부처에서 다시 두기',()=>playVoyagePoint(state)));
  }
  controls.append(el('p',message),btn('같은 덱으로 재도전',()=>rematchVoyage(state,false)),btn('카드 3장 교체 후 재도전',()=>rematchVoyage(state,true)),btn('다른 전략으로 재도전',()=>location.assign(expedition+'&stage='+stage+'&origin='+state.edition+'&alternatives='+state.newVoyage.book)),
  btn('원정 지도로',()=>location.assign(expedition)));
}
(async()=>{
  const q=new URLSearchParams(location.search);
  const back=()=>location.assign('cept-new.html?level='+(s?.newVoyage?.level??1));
  $('siteHeader').querySelector('a').href='cept-new.html';
  $('setup').onclick=back;$('setup').textContent='원정 지도';$('setup').setAttribute('aria-label','원정 지도');document.title='NEW 컬드셉트 · 등대 군도';
  $('lobby').hidden=true;
  try{
    if(s?.newVoyage&&(q.has('resume')||s.newVoyage.run===q.get('run'))){enter();return;}
    const stage=Number(q.get('stage')),level=Number(q.get('level'));
    if(!q.has('stage')||!q.has('level')||!NewWorld.titles[stage]||!NewWorld.difficulties[level]||stage>(Number(localStorage.getItem('cept-new-clear-'+level))||0))throw Error('아직 열리지 않은 항로입니다.');
    const response=await fetch('cept-new-books.json');if(!response.ok)throw Error('덱 목록을 읽을 수 없습니다.');
    const books=await response.json(),row=books.find(b=>b.id===q.get('book')),player=row?.versions[C.edition];
    if(!player||!C.validBook(player.deck))throw Error('출전 덱을 다시 선택하세요.');
    beginVoyage(books,row,player.deck,stage,level,q.get('run'));
  }catch(error){$('notice').replaceChildren(el('p',error.message),btn('원정 지도로',back));}
})();
function beginVoyage(books,row,deck,stage,level,run,query){
    const pool=books.filter(b=>b.versions[C.edition]||b.compatible?.[C.edition]).map(b=>({id:b.id,...(b.versions[C.edition]||b.compatible[C.edition])}));
    const mapId='new-'+(stage+1),rivals=NewWorld.rivals(pool,row,C.maps[mapId],stage,level,1+Number(stage>=4)+Number(stage>=9));
    s=C.start(rivals.length+1,1,0,mapId,deck,rivals[0].deck,level,'duel',stage<4?30:40);
    rivals.forEach((r,i)=>{if(!C.setOpeningBook(s,i+1,r.deck,true))throw Error('상대 덱 설정 실패');s.players[i+1].name=['항로지기','봉화 수호자','군도 제독'][i]+' · '+r.style;});
    NewWorld.provision(C,s,level);s.newVoyage={stage,level,book:row.id,roles:[null,...rivals.map(NewWorld.intent)],run,startDeck:deck.slice()};C.configureMatch(s);if(query)history.replaceState(null,'','cept.html?'+query);save();
    localStorage.setItem('cept-new-last',C.edition);enter();
}
