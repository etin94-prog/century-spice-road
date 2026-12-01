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
  controls.append(el('p',message),btn('같은 덱으로 재도전',()=>{
    const query=new URLSearchParams({mode:'new',edition:state.edition,stage,level,book:state.newVoyage.book,run:NewWorld.runId()});
    location.assign('cept.html?'+query);
  }),btn('다른 전략으로 재도전',()=>location.assign(expedition+'&stage='+stage+'&origin='+state.edition+'&alternatives='+state.newVoyage.book)),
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
    const pool=books.filter(b=>b.versions[C.edition]||b.compatible?.[C.edition]).map(b=>({id:b.id,...(b.versions[C.edition]||b.compatible[C.edition])}));
    const mapId='new-'+(stage+1),rivals=NewWorld.rivals(pool,row,C.maps[mapId],stage,level,1+Number(stage>=4)+Number(stage>=9));
    s=C.start(rivals.length+1,1,0,mapId,player.deck,rivals[0].deck,level,'duel',stage<4?30:40);
    rivals.forEach((r,i)=>{if(!C.setOpeningBook(s,i+1,r.deck,true))throw Error('상대 덱 설정 실패');s.players[i+1].name=['항로지기','봉화 수호자','군도 제독'][i]+' · '+r.style;});
    NewWorld.provision(C,s,level);s.newVoyage={stage,level,book:row.id,roles:[null,...rivals.map(NewWorld.intent)],run:q.get('run')};C.configureMatch(s);save();
    localStorage.setItem('cept-new-last',C.edition);enter();
  }catch(error){$('notice').replaceChildren(el('p',error.message),btn('원정 지도로',back));}
})();