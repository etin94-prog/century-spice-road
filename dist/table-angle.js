(() => {
  if (new URLSearchParams(location.search).get('game') === 'hula') return;
  const root=document.documentElement;
  const storage='table-camera-v1';
  const views=[['75','하이 쿼터뷰'],['55','쿼터뷰'],['90','정면뷰']];
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.id='tableAngle';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML='<svg viewBox="0 0 28 26" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 15L14 9L26 15L14 21Z M2 18L14 24L26 18 M6 8Q14 1 22 8L22 3"/></svg>';
  const menu=document.createElement('dialog');
  menu.id='cameraMenu';
  menu.setAttribute('aria-label','게임판 시점');
  menu.innerHTML='<strong>게임판 시점</strong><p>선택한 각도는 다른 게임에서도 유지돼요.</p>';
  function apply(value){
    const view=views.find(a=>a[0]===value)||views[0];
    root.dataset.camera=view[0];
    trigger.title='시점 변경 · '+view[1];
    trigger.setAttribute('aria-label',trigger.title);
    for(const b of menu.querySelectorAll('[data-angle]'))b.setAttribute('aria-pressed',String(b.dataset.angle===view[0]));
  }
  for(const [angle,name] of views){
    const b=document.createElement('button');
    b.dataset.angle=angle;
    b.innerHTML='<i style="rotate:x '+(90-angle)+'deg"></i>'+name+'<small>'+angle+'°</small>';
    b.onclick=()=>{apply(angle);try{localStorage.setItem(storage,angle)}catch{}menu.close()};
    menu.append(b);
  }
  // Let the player step between adjacent legal targets without zooming or
  // translating the original board (which would change its hit testing).
  const precision=document.createElement('button');
  precision.type='button';
  precision.textContent='작은 칸 확대 · 선택 후 확정';
  menu.append(precision);
  const panel=document.createElement('aside');
  panel.id='finePick';
  panel.hidden=true;
  panel.innerHTML='<output aria-live="polite"></output><div><button aria-label="이전 선택">‹</button><button aria-label="다음 선택">›</button><button>취소</button><button>확정</button></div>';
  document.body.append(panel);
  const [prev,next,cancel,commit]=panel.querySelectorAll('button');
  const output=panel.querySelector('output');
  const vicinity=document.createElement('div');
  vicinity.className='fine-neighbors';
  panel.insertBefore(vicinity,output.nextSibling);
  const selector=':is(#surface,#board,#actions,#controls,#moves,footer) button:not(:disabled)';
  const precisionKey='table-confirm:'+location.pathname+':'+(new URLSearchParams(location.search).get('game')||'');
  let armed=false, selected=null, preference=null;
  try{preference=localStorage.getItem(precisionKey);armed=preference==='1'}catch{}
  function setConfirmation(){
    precision.textContent=armed?'선택 후 확정 끄기':'작은 칸 확대 · 선택 후 확정';
    precision.setAttribute('aria-pressed',String(armed));
  }
  setConfirmation();

  const small=b=>{
    const r=b.getBoundingClientRect();
    return r.width>0&&r.height>0&&Math.min(r.width,r.height)<44 && !b.closest('[hidden],.ai-tray,[aria-hidden=true]');
  };
  function clear(){
    selected?.classList.remove('fine-target');
    selected=null;
    panel.hidden=true;
  }
  function choose(b){
    clear();
    selected=b;
    b.classList.add('fine-target');
    const r=b.getBoundingClientRect();
    panel.classList.toggle('above',r.top>innerHeight/2);
    panel.classList.toggle('to-left',r.left>innerWidth/2);
    const siblings=Array.from(b.parentElement.children);
    const i=siblings.indexOf(b);
    const layout=getComputedStyle(b.parentElement);
    const cols=layout.display.includes('grid')?layout.gridTemplateColumns.split(' ').length:1;
    const location=cols>1?((Math.floor(i/cols)+1)+'행 '+(i%cols+1)+'열'):(i+1)+'번째';
    const label=b.getAttribute('aria-label')||b.title||b.innerText.trim()||b.querySelector('img')?.alt||'';
    output.textContent=label.startsWith(location)?label:location+'  '+label;
    // Project a local 3 by 3 area onto 44px buttons without cloning any
    // listeners, hidden card values or IDs from the game.
    vicinity.replaceChildren();
    if(cols<3||b.parentElement.children.length<9){
      const choices=siblings.filter(c=>c.matches('button:enabled')&&small(c));
      const offset=choices.indexOf(b);
      if(offset>=0&&choices.length>1)for(const cell of choices.slice(Math.max(0,offset-1),offset+2)){
        const key=document.createElement('button');
        key.type='button';
        const text=cell.getAttribute('aria-label')||cell.title||cell.innerText.trim()||String(siblings.indexOf(cell)+1);
        key.textContent=text.slice(0,3);key.setAttribute('aria-label',text);
        key.setAttribute('aria-pressed',String(b===cell));
        key.onclick=()=>{if(cell.isConnected&&!cell.disabled)choose(cell);else clear()};
        vicinity.append(key);
      }
    }else{
      const row=Math.floor(i/cols), col=i%cols;
      for(let y=row-1;y<=row+1;y++)for(let x=col-1;x<=col+1;x++){
        const cell=x>=0 && x<cols && y>=0?siblings[y*cols+x]:null;
        const key=document.createElement('button');
        key.type='button';
        key.disabled=!cell?.matches('button:not(:disabled)');
        const coord=(y+1)+'행 '+(x+1)+'열';
        const text=cell?.getAttribute('aria-label')||cell?.innerText?.trim()||'';
        const face=text.replace(coord,'').replace(/^착수\s*/,'').trim();
        key.textContent=cell?(!face||/^(빈칸|빈 칸|빈 교차점)$/.test(face)?(y+1)+'·'+(x+1):face.slice(0,3)):'';
        key.setAttribute('aria-label',text||coord);
        key.setAttribute('aria-pressed',String(cell===b));
        key.onclick=()=>{if(cell?.isConnected&&!cell.disabled)choose(cell);else clear()};
        vicinity.append(key);
      }
    }
    const host=document.fullscreenElement||document.body;
    if(panel.parentElement!==host)host.append(panel);
    panel.hidden=false;
    b.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  precision.onclick=()=>{
    armed=!armed;preference=armed?'1':'0';
    try{localStorage.setItem(precisionKey,armed?'1':'0')}catch{}
    setConfirmation();
    clear();
    menu.close();
    if(armed&&!document.body.hasAttribute('data-lesson')&&!document.querySelector('.lesson-card:not([hidden])')){
      const first=Array.from(document.querySelectorAll(selector)).find(small);
      if(first)choose(first);
    }
  };
  for(const [button,d] of [[prev,-1],[next,1]])button.onclick=()=>{
    if(!selected?.isConnected)return clear();
    const items=Array.from(document.querySelectorAll(selector)).filter(small);
    const pos=items.indexOf(selected);
    if(pos<0)return clear();
    choose(items[(pos+items.length+d)%items.length]);
  };
  cancel.onclick=clear;
  window.addEventListener('resize',clear);
  document.addEventListener('fullscreenchange',clear);
  document.addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape')clear()});
  commit.onclick=()=>{
    const target=selected;
    clear();
    if(target?.isConnected && !target.disabled && target.getClientRects().length)target.click();
  };
  document.addEventListener('click',e=>{
    // A lesson handles incorrect taps itself and expects exactly one tap per step.
    if(document.body.hasAttribute('data-lesson')||document.querySelector('.lesson-card:not([hidden])')){
      if(selected)clear();
      return;
    }
    if(panel.contains(e.target)||e.target.closest('dialog'))return;
    const b=e.target.closest(selector);
    // Only intercept touch on very dense boards, never keyboard, timed actions or a saved opt-out.
    if(!armed&&preference===null&&e.pointerType==='touch'&&b?.closest('#board,#surface')&&
       !b.closest('[draggable=true]')&&b.parentElement.children.length>=9&&small(b)){
      const rect=b.getBoundingClientRect();
      if(Math.min(rect.width,rect.height)<24&&getComputedStyle(b.parentElement).gridTemplateColumns.split(' ').length>=3){
        armed=true;setConfirmation();
      }
    }
    if(!armed)return;
    if(e.isTrusted&&b&&small(b)){
      e.preventDefault();e.stopImmediatePropagation();choose(b);
    }else clear();
  },true);
  new MutationObserver(()=>{if(selected&&(document.body.hasAttribute("data-lesson")||!selected.isConnected||selected.disabled||!selected.getClientRects().length))clear()})
    .observe(document.body,{childList:true,subtree:true});
  const close=document.createElement('button');
  close.textContent='닫기';close.onclick=()=>menu.close();menu.append(close);
  document.body.append(menu);
  trigger.onclick=()=>menu.showModal();
  document.querySelector('header .controls,header .tools,header .card-screen-controls')?.prepend(trigger);
  if (!trigger.isConnected) document.querySelector('header')?.append(trigger);
  let saved;
  try{saved=localStorage.getItem(storage)}catch{}
  apply(saved);
})();
