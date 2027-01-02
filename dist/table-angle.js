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
  const direct=document.createElement('button');direct.type='button';direct.className='direct-touch';
  menu.append(direct);
  precision.id='confirmSmall';
    direct.onclick=()=>{
      preference=preference==='0'?null:'0';armed=false;
      try{if(preference===null)localStorage.removeItem(precisionKey);else localStorage.setItem(precisionKey,'0')}catch{}
      setConfirmation();clear();menu.close()
    };
  const panel=document.createElement('aside');
  panel.id='finePick';
  panel.hidden=true;
  panel.innerHTML='<output aria-live="polite"></output><div><button aria-label="이전 선택">‹</button><button aria-label="다음 선택">›</button><button>취소</button><button>확정</button></div>';
  document.body.append(panel);
  const [prev,next,cancel,commit]=panel.querySelectorAll('button');
  const output=panel.querySelector('output');
  panel.setAttribute('role','group');panel.setAttribute('aria-label','확대 선택');
  panel.lastElementChild.className='fine-actions';
  const vicinity=document.createElement('div');
  vicinity.className='fine-neighbors';
  panel.insertBefore(vicinity,output.nextSibling);
  const selector=':is(#surface,#board,#actions,#controls,#moves,footer) button:not(:disabled)';
  const precisionKey='table-confirm:'+location.pathname+':'+(new URLSearchParams(location.search).get('game')||'');
  let armed=false, selected=null, preference=null,stamp='';
  const identity=el=>[el.className,el.title,el.getAttribute('aria-label'),el.dataset.value,el.textContent].join('|');
  const available=el=>el?.isConnected&&el.matches(selector)&&el.getClientRects().length&&
    !el.closest('[hidden],[inert],[aria-hidden=true],[aria-disabled=true],.ai-tray')&&getComputedStyle(el).visibility!=='hidden';
  try{preference=localStorage.getItem(precisionKey);armed=preference==='1'}catch{}
  function setConfirmation(){
    precision.textContent=armed?'모든 작은 칸 확인 중 · 끄기':'작은 칸 확대 · 선택 후 확정';
    direct.textContent=preference==='0'?'작은 칸 자동 확대 켜기':'한 번에 두기 · 자동 확대 끄기';
    direct.setAttribute('aria-pressed',String(preference==='0'));
    precision.setAttribute('aria-pressed',String(armed));
  }
  setConfirmation();

  const small=b=>{
    const r=b.getBoundingClientRect();
    return r.width>0&&r.height>0&&Math.min(r.width,r.height)<44 && !b.closest('[hidden],.ai-tray,[aria-hidden=true]');
  };
  // Keep the actual board and its existing hit geometry. The shield consumes
  // taps until the player explicitly confirms the highlighted move.
  const shield=document.createElement('div');
  shield.className='fine-shield';
  let plane=null;
  function unzoom(){
    if(!plane)return;
    const key=vicinity.children[4];
    if(key?.tagName==='BUTTON'){key.textContent='확대';key.setAttribute('aria-label','실제 판 확대')}
    plane.classList.remove('fine-plane');
    for(const k of ['--fine-scale','--fine-x','--fine-y'])plane.style.removeProperty(k);
    shield.remove();panel.classList.remove('fine-zoom');
    root.classList.remove('fine-focus');
    plane=null;
  }
  function zoom(){
    if(!available(selected)||identity(selected)!==stamp)return clear();
    const board=selected.closest('main');
    if(!board||board.contains(panel))return;
    const box=selected.getBoundingClientRect();
    const factor=Math.min(12,Math.max(1.35,54/Math.min(box.width,box.height)));
    const vw=innerWidth;
    root.classList.add('fine-focus');
    plane=board;
    vicinity.children[4].textContent='축소';
    vicinity.children[4].setAttribute('aria-label','판 확대 종료');
    panel.classList.add('fine-zoom');
    panel.parentElement.insertBefore(shield,panel);
    plane.style.setProperty('--fine-scale',factor);
    plane.classList.add('fine-plane');
    const bounds=panel.getBoundingClientRect(),now=selected.getBoundingClientRect();
    plane.style.setProperty('--fine-x',Math.round((vw-now.width)/2-now.left)+'px');
    plane.style.setProperty('--fine-y',Math.round((bounds.top-now.height)/2-now.top)+'px');
  }
  const touchBoard=/\/(world-table|salon|second)\.html$/.test(location.pathname);
  // Pan the actual grid without sending a move to the game underneath.
  let pan=null, dragged=false;
  shield.onpointerdown=e=>{
    if(!plane||!e.isPrimary)return;
    dragged=false;
    pan={id:e.pointerId,x:e.clientX,y:e.clientY,dx:parseFloat(plane.style.getPropertyValue('--fine-x')),dy:parseFloat(plane.style.getPropertyValue('--fine-y'))};
    shield.setPointerCapture(e.pointerId);
  };
  shield.onpointermove=e=>{
    if(!plane||pan?.id!==e.pointerId)return;
    const x=e.clientX-pan.x,y=e.clientY-pan.y;
    if(!dragged&&Math.hypot(x,y)<7)return;
    dragged=true;
    const r=plane.getBoundingClientRect(),bottom=panel.getBoundingClientRect().top;
    const shift=(axis,wanted,lo,hi)=>{
      const k='--fine-'+axis,now=parseFloat(plane.style.getPropertyValue(k));
      plane.style.setProperty(k,(now+Math.max(lo,Math.min(hi,wanted-now)))+'px');
    };
    shift('x',pan.dx+x,52-r.right,innerWidth-52-r.left);
    shift('y',pan.dy+y,52-r.bottom,bottom-52-r.top);
  };
  shield.onpointercancel=shield.onpointerup=()=>{pan=null};
  shield.onclick=e=>{
    if(dragged){dragged=false;return}
    if(!plane)return;
    const hit=document.elementsFromPoint(e.clientX,e.clientY).find(el=>plane.contains(el));
    const cell=hit?.closest(selector);
    if(!available(cell)||cell===selected)return;
    const previous=selected;
    unzoom();
    if(!small(cell)){if(available(previous))zoom();return}
    choose(cell);zoom();
  };
  function clear(){
    unzoom();
    selected?.classList.remove('fine-target');
    selected=null;
    panel.hidden=true;
  }
  function choose(b){
    const enlarged=!!plane;
    clear();
    selected=b;
    b.classList.add('fine-target');
    stamp=identity(b);
    const r=b.getBoundingClientRect();
    panel.classList.toggle('above',r.top>innerHeight/2);
    panel.classList.toggle('to-left',r.left>innerWidth/2);
    // Use screen coordinates: hex, rotated grids, edges and wrapped hands do
    // not share a row-major DOM order. Never copy a card's hidden content.
    const parent=b.closest('.board-grid,.grid,.lineMap,.hand,.ring-cards,#surface,#board,#moves,#actions')||b.parentElement;
    const cx=r.left+r.width/2,cy=r.top+r.height/2;
    const group=[...parent.querySelectorAll('button:enabled')].filter(el=>small(el)&&!el.closest('[inert],[aria-disabled=true]'));
    const slots=Array(9).fill(null);
    const caption=(cell,i)=>cell.matches('.back,.card-back,[data-hidden=true]')?'뒷면 '+(i+1):cell.getAttribute('aria-label')||cell.title||
      (cell.matches('.back,.card-back,[data-hidden=true]')?'뒷면':cell.innerText.trim())||'선택 '+(i+1);
    for(const [i,cell] of group.entries()){
      const box=cell.getBoundingClientRect();
      const dx=box.x+box.width/2-cx,dy=box.y+box.height/2-cy;
      const x=Math.abs(dx)<Math.min(10,r.width*.34)?0:Math.sign(dx);
      const y=Math.abs(dy)<Math.min(10,r.height*.34)?0:Math.sign(dy);
      const idx=cell===b?4:4+x+y*3,dist=dx*dx+dy*dy;
      if(cell!==b&&(idx===4||dist>Math.max(95,Math.max(r.width,r.height)*2.2)**2))continue;
      if(!slots[idx]||slots[idx].dist>dist)slots[idx]={cell,dist,i};
    }
    const index=group.indexOf(b);
    slots[4]={cell:b,dist:0,i:index};
    const label=caption(b,index);
    output.textContent=label;
    vicinity.replaceChildren();
    for(const [i,entry] of slots.entries()){
      if(!entry){const blank=document.createElement('span');blank.setAttribute('aria-hidden','true');vicinity.append(blank);continue}
      const {cell,i:n}=entry,key=document.createElement('button'),text=caption(cell,n);
      key.type='button';key.title=text;
      key.setAttribute('aria-label',text);
      key.setAttribute('aria-pressed',String(cell===b));
      const pos=text.match(/(?:[A-Z]\d+|\d+행\s*\d+열)/)?.[0];
      key.textContent=pos?pos.replace(/행\s*/,'·').replace('열',''):i===4?'●':['↖','↑','↗','←','','→','↙','↓','↘'][i];
      key.onclick=()=>{if(cell.isConnected&&!cell.disabled&&cell.getClientRects().length)choose(cell);else clear()};
      if(i===4&&b.closest('main')){
        key.textContent='확대';key.title='실제 판 확대';
        key.setAttribute('aria-label','실제 판 확대 · '+text);
        key.onclick=()=>{if(plane)unzoom();else zoom()};
      }
      vicinity.append(key)
    }
    const host=document.fullscreenElement||document.body;
    if(panel.parentElement!==host)host.append(panel);
    panel.hidden=false;
    if(innerWidth>innerHeight){const box=panel.getBoundingClientRect();if(box.left<r.right&&box.right>r.left&&box.top<r.bottom&&box.bottom>r.top)panel.classList.toggle('to-left',cx>innerWidth/2)}
    if(enlarged)zoom();
    else if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)b.scrollIntoView({block:'nearest',inline:'nearest'});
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
  window.addEventListener('pagehide',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
  document.addEventListener('fullscreenchange',clear);
  window.visualViewport?.addEventListener('resize',()=>{if(selected&&!panel.hidden)clear()});
  panel.addEventListener('keydown',e=>{
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
    if(!step)return;
    const item=vicinity.children[4+step];
    if(item?.matches('button')){e.preventDefault();item.click();vicinity.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
  });
  document.addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape')clear()});
  commit.onclick=()=>{
    const target=selected;
    if(plane&&available(target)){
      const b=target.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
      if(x<0||y<0||x>=innerWidth||y>=panel.getBoundingClientRect().top){
        unzoom();zoom();return;
      }
    }
    const canCommit=available(target)&&stamp===identity(target)&&!document.querySelector('dialog[open]')&&!document.body.hasAttribute('data-lesson');
    clear();
    if(canCommit){
      target.dispatchEvent(new CustomEvent('table-precision-place',{bubbles:true}));
      target.click();
    }
  };
  document.addEventListener('click',e=>{
    if(document.documentElement.hasAttribute('data-own-touch'))return; // TV mode asks by itself before it plays
    // A lesson handles incorrect taps itself and expects exactly one tap per step.
    if(document.body.hasAttribute('data-lesson')||document.querySelector('.lesson-card:not([hidden])')){
      if(selected)clear();
      return;
    }
    if(panel.contains(e.target)||e.target===shield||e.target.closest('dialog'))return;
    let b=e.target.closest(selector);
    // Gaps around thin edges are valid entry points, but never commit a guessed move.
    if(touchBoard&&!b&&preference!=='0'&&e.isTrusted&&e.pointerType==='touch'&&!e.target.closest('a,button,input,select,canvas,[role=button]')){
      const board=e.target.closest('#surface,#board');
      let nearest=22;
      if(board)for(const cell of board.querySelectorAll('button:enabled')){
        if(!small(cell)||!available(cell)||cell.closest('[data-why],.disabled'))continue;
        const r=cell.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        const d=Math.hypot(e.clientX-x,e.clientY-y);
        if(d<nearest&&cell.contains(document.elementFromPoint(x,y))){nearest=d;b=cell}
      }
    }
    // Auto assist is touch-only. Timed controls, drag gestures and explicit
    // opt-outs retain direct input. Do not arm future unrelated clicks.
    const auto=preference===null&&e.pointerType==='touch'&&b?.closest(touchBoard?'#surface,#board,#actions,#moves,#controls':'#surface,#board')&&
      (!b.closest('[draggable=true]')||touchBoard&&b.matches('.playing-card,.cell'))&&
      !b.closest('.speed-table,.speed-hand,.arena,.sixball-aim,button.drop,button.roll,button.primary')&&
      ![24,45].includes(window.tableRelief?.id)&&small(b);
    if(!armed&&!auto){if(selected)clear();return}
    if(e.isTrusted&&b&&small(b)){
      e.preventDefault();e.stopImmediatePropagation();choose(b);
      if(touchBoard&&auto&&!plane)zoom();
    }else clear();
  },true);
  new MutationObserver(()=>{if(selected&&(document.body.hasAttribute("data-lesson")||!selected.isConnected||selected.disabled||!selected.getClientRects().length))clear()})
    .observe(document.body,{childList:true,subtree:true});
  const close=document.createElement('button');
  close.textContent='닫기';close.onclick=()=>menu.close();menu.append(close);
  document.body.append(menu);
  trigger.onclick=()=>{clear();menu.showModal()};
  document.querySelector('header .controls,header .tools,header .card-screen-controls')?.prepend(trigger);
  if (!trigger.isConnected) document.querySelector('header')?.append(trigger);
  let saved;
  try{saved=localStorage.getItem(storage)}catch{}
  apply(saved);
})();
