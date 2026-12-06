// Rewind, Quick Save & Load and Bonus Pack, after the comfort features Culdcept The First (Steam, 2026) added.
// Rewind keeps the table as it stood each time a cepter passed a fort or the castle; Quick Save keeps two slots the
// player fills at any moment. Both are for matches on this device only: a room is shared, so it never goes back.
(function(){
  const rewindKey=storage+'-rewind',slotKey=n=>storage+'-quick-'+n,keep=6;
  let marks=[];
  try{marks=JSON.parse(sessionStorage.getItem(rewindKey)||'[]');if(!Array.isArray(marks))marks=[];}catch{marks=[];}
  let bonusPack=false;
  try{bonusPack=localStorage.getItem('cept-bonus-pack')==='1';}catch{}
  const bonusChoice=$('bonusPackChoice');
  if(bonusChoice){bonusChoice.checked=bonusPack;bonusChoice.onchange=e=>{bonusPack=e.target.checked;try{localStorage.setItem('cept-bonus-pack',bonusPack?'1':'0');}catch{}};}

  const local=()=>s&&!room&&!s.newVoyage?.practice;
  // What a cepter has passed: its laps and the forts it holds flags for.
  const passed=game=>game.players.map(p=>(p.lap||0)+':'+(p.flags?.length||0)).join(',');
  const label=game=>{
    const mover=game.players[game.turn],name=(mover?.name||'').split(' · ')[0];
    const tile=game.tiles[mover?.pos]?.type;
    return game.round+'라운드 · '+name+' '+(tile==='성'?'성':'요새')+' 통과';
  };
  function keepMarks(){try{sessionStorage.setItem(rewindKey,JSON.stringify(marks));}catch{marks=marks.slice(-2);try{sessionStorage.setItem(rewindKey,JSON.stringify(marks));}catch{}}}
  let lastPassed=null,lastGame=null;
  const baseSave=save;
  save=function(){
    if(local()){
      // The match is told once, when it is first kept, whether the Bonus Pack is on.
      if(!('bonusPack' in s))s.bonusPack=bonusPack;
      s.matchId??=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      const now=passed(s);
      if(lastGame!==s){
        // A new or reopened match starts its own list, opened by the table as it stands.
        if(!marks.length||marks[0].id!==s.matchId){marks=[];}
        lastGame=s;lastPassed=now;
        if(!marks.length&&s.phase!=='over'){marks.push({id:s.matchId,label:s.round+'라운드 · 대국 시작',at:Date.now(),game:JSON.stringify(s)});keepMarks();}
      }else if(now!==lastPassed&&!s.battle&&s.phase!=='over'){
        lastPassed=now;
        marks.push({id:s.matchId,label:label(s),at:Date.now(),game:JSON.stringify(s)});
        if(marks.length>keep)marks.splice(1,marks.length-keep);
        keepMarks();
      }
    }
    return baseSave.apply(this,arguments);
  };

  function restore(json,note){
    let game;try{game=JSON.parse(json);}catch{return false;}
    if(!game||!Array.isArray(game.players))return false;
    clearTimeout(timer);if(typeof clearReading==='function')clearReading();if(typeof cancelSpin==='function'&&cancelSpin)cancelSpin();
    document.querySelectorAll('.dice-spin,.chain-info,.story-bark,.turn-cue,.draw-show').forEach(n=>n.remove());
    s=game;lastGame=s;lastPassed=passed(s);
    baseSave();enter();
    $('notice').textContent=note;setTimeout(()=>{if($('notice').textContent===note)$('notice').textContent='';},3200);
    return true;
  }

  const dialog=el('dialog',null,'quick-dialog');dialog.id='quickDialog';dialog.setAttribute('aria-labelledby','quickTitle');
  document.body.append(dialog);
  const time=at=>new Date(at).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});
  function paint(){
    const head=el('div',null,'sound-heading'),title=el('h2','되감기 · 퀵 세이브');title.id='quickTitle';
    head.append(title,btn('닫기',()=>dialog.close()));
    const busy=!!s?.battle,parts=[head];
    const rewind=el('section',null,'quick-part');rewind.append(el('h3','되감기'),el('p','요새나 성을 지난 시점으로 돌아갑니다. 최근 '+(keep-1)+'곳과 대국 시작이 남습니다.','option-note'));
    const list=marks.filter(m=>m.id===s?.matchId);
    if(!list.length)rewind.append(el('p','아직 지난 요새가 없습니다.','option-note'));
    for(const m of list.slice().reverse()){
      const row=el('div',null,'quick-row');row.append(el('span',m.label+' · '+time(m.at)));
      const go=btn('이 시점으로',()=>{dialog.close();restore(m.game,'되감기 · '+m.label);});go.disabled=busy;row.append(go);rewind.append(row);
    }
    parts.push(rewind);
    const slots=el('section',null,'quick-part');slots.append(el('h3','퀵 세이브'),el('p','지금 대국을 칸에 저장하고 언제든 불러옵니다. 저장한 대국과는 따로 보관됩니다.','option-note'));
    for(const n of [1,2]){
      let kept=null;try{kept=JSON.parse(localStorage.getItem(slotKey(n))||'null');}catch{}
      const row=el('div',null,'quick-row');row.append(el('span',n+'번 칸 · '+(kept?kept.label+' · '+time(kept.at):'비어 있음')));
      const put=btn('저장',()=>{
        const entry={label:s.round+'라운드 · '+(s.players[C.actor(s)]?.name||'').split(' · ')[0]+' 차례',at:Date.now(),game:JSON.stringify(s)};
        try{localStorage.setItem(slotKey(n),JSON.stringify(entry));}
        catch{try{const {replay,...match}=s;entry.game=JSON.stringify(match);localStorage.setItem(slotKey(n),JSON.stringify(entry));}catch{$('notice').textContent='저장 공간이 부족해 퀵 세이브를 하지 못했습니다.';}}
        paint();
      });
      const get=btn('불러오기',()=>{dialog.close();restore(kept.game,'퀵 로드 · '+n+'번 칸');});
      put.disabled=busy;get.disabled=busy||!kept;row.append(put,get);slots.append(row);
    }
    parts.push(slots);
    if(busy)parts.push(el('p','전투 중에는 되감기와 퀵 세이브를 쓸 수 없습니다.','option-note'));
    dialog.replaceChildren(...parts);
  }
  const open=btn('',()=>{$('matchMenu').open=false;paint();dialog.showModal();});
  open.id='quickOpen';open.append(el('span','↺'),' 되감기 · 퀵 세이브');open.firstChild.setAttribute('aria-hidden','true');
  const items=document.querySelector('#matchMenu .match-menu-items');items?.insertBefore(open,items.firstChild);
  // Shown only for a match on this device.
  const sync=()=>{open.hidden=!local();};
  new MutationObserver(sync).observe($('game'),{attributes:true,attributeFilter:['hidden']});
  $('matchMenu').addEventListener('toggle',sync);sync();
  window.ceptQuick={marks:()=>marks.filter(m=>m.id===s?.matchId),restore};
})();
