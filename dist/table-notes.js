// Strategy hints stay local. Only public counts and own results go to match history.
(() => {
  const labels={win:'승',draw:'무',loss:'패'};
  const date=()=>new Date().toLocaleDateString('sv-SE');
  let now,history=[],key,stats;
  function load(){
    try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}
  }
  function update(id,mode,summary,hint,result,level,ctx){
    const next='table-notes.v1.'+id+'.'+mode;
    if(key!==next){
      key=next;now=null;history=[];stats=load();
    }
    if(now?.result&&!result)history=[];
    if(history[0]!==summary)history=[summary,...history].slice(0,6);
    // Reloading a finished match or repainting during an animation isn't a new finish.
    if(ctx&&window.MatchHistory){
      MatchHistory.capture(id,mode,summary,result,level,ctx);
      now={summary,hint,result,level,id,mode};
      return;
    }
    if(result&&now&&!now.result){
      const s=load();
      s[result]=(s[result]||0)+1;
      s.run=result==='win'?(s.run||0)+1:0;
      s.record=Math.max(s.record||0,s.run);
      s.today=s.date===date()?s.today+1:1;s.date=date();
      s.last=[{result,summary,level},...(s.last||[])].slice(0,20);
      stats=s;
      try{localStorage.setItem(key,JSON.stringify(s));}catch{}
    }
    now={summary,hint,result,level};
  }
  function show(host){
    if(!host||!now)return;
    host.querySelector('.tableNotes')?.remove();
    const panel=document.createElement('details');
    panel.className='tableNotes';
    function line(tag,text){
      const item=document.createElement(tag);item.textContent=text;panel.append(item);return item;
    }
    if(now.id)stats=MatchHistory.stats(now.id,now.mode);
    const today=(stats.day||stats.date)===date()?stats.today:0;
    line('summary','전략 노트  ·  '+(now.result?'결과 복기':'지금 한 수')+'  ›');
    line('strong',now.summary);
    line('div',now.result?'이번 결과  ·  '+labels[now.result]+'  ·  '+now.level:now.hint);
    if(history.length>1){
      line('strong','최근 흐름');
      history.slice(1,4).forEach(t=>line('div',t));
    }
    if(now.id){
      const link=line('button','내 전적 · 상세 보기');
      link.type='button';link.onclick=()=>MatchHistory.open(now.id);
    }
    line('strong',(now.id&&typeof Wallet!=='undefined'&&Wallet.name?'계정 기록':'이 기기 기록')+'  ·  '+(stats.win||0)+'승 '+(stats.draw||0)+'무 '+(stats.loss||0)+'패');
    line('div','오늘 완주 '+Math.min(3,today)+'/3  ·  현재 '+(stats.run||0)+'연승  ·  최고 '+(stats.record||0)+'연승');
    if(today>=3||stats.record>=3)line('div',[today>=3?'✦ 오늘의 완주자':'',stats.record>=3?'✦ 연승 달인':''].filter(Boolean).join('  '));
    if(navigator.vibrate){
      const button=line('button','');
      button.type='button';
      const paint=()=>{button.textContent='터치 진동 · '+(buzz?'켬':'끔');button.setAttribute('aria-pressed',String(buzz));};
      button.onclick=()=>{buzz=!buzz;paint();if(buzz)navigator.vibrate(12);try{localStorage.setItem('table-touch.v1',String(buzz));}catch{}};
      paint();
    }
    const recent=stats.last||[];
    for(const level of new Set(recent.map(r=>r.level))){
      const group=recent.filter(r=>r.level===level);
      line('div',level+'  ·  최근 '+group.length+'회 중 '+group.filter(r=>r.result==='win').length+'승');
    }
    for(const r of recent.slice(0,3))line('small',labels[r.result]+' · '+r.summary);
    if(host.id==='help')host.querySelector('h2').after(panel);
    else host.prepend(panel);
  }
  document.addEventListener('click',e=>{
    if(!e.target.closest('#guide,#rules,button#help'))return;
    setTimeout(()=>show(document.querySelector('dialog[open] #body,dialog#help[open],dialog#info[open] article')));
  },true);
  document.addEventListener('toggle',e=>{
    if(e.target.open&&e.target.querySelector?.('#variant'))show(e.target.querySelector('.notesMount'));
  },true);
  let buzz=false;
  try{buzz=localStorage.getItem('table-touch.v1')==='true';}catch{}
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('click',event=>{
    const button=event.target.closest('button:enabled');
    if(!event.isTrusted||!button||button.closest('.tableNotes')||event.detail===0)return;
    if(buzz&&navigator.vibrate)navigator.vibrate(9);
    if(!motion.matches&&button.closest('#controls, #actions, #setupForm, #config')&&!button.querySelector('img,svg')){
      button.animate?.([{filter:'brightness(1.22)'},{filter:'brightness(1)'}],{duration:160,easing:'ease-out'});
    }
  },true);
  window.TableNotes={update,level:(g,i)=>Array.from(new Set(g.players.filter((p,j)=>j!==i).map(p=>p.level||'친구'))).join(' · ')};
})();