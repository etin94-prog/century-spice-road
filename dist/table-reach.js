// Give the original game controls their own space. Never clone or replay a move.
(()=>{
 const html=document.documentElement;
 const supported=new Set([2,4,5,6,7,8,10,12,15,16,17,25,28,46,47,48,49,50,52,53,69,70,71,72,73,74,75,77,78,79,80,83,84,85,88,91,92,93,97,108,118,120,121,124,125,126,127,128,129,130,131]);
 const style=document.createElement('style');
 style.textContent=`
 html[data-camera] body[data-game="51"]:not([data-lesson]) main #surface .sol-tray.spider{width:100%!important;min-width:280px!important;justify-self:stretch!important}
 html[data-camera] .reach-window{display:contents}
 html[data-camera] .reach-window[data-scroll-board]{
   display:grid;grid-column:2;grid-row:1/span 2;width:var(--board);height:var(--board);align-self:center;
 }
 html[data-camera] main .reach-window>.board-grid{
   width:var(--board);padding:6px;border-width:4px;grid-column:2;grid-row:1/span 2;
   rotate:none!important;transform:var(--lens)
 }
 html[data-camera] main .reach-window[data-scroll-board]>.board-grid{grid-area:1/1}
 html[data-camera] main [data-scroll-board]{
  max-height:var(--reach-limit,100%)!important;box-sizing:border-box;overflow:auto!important;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#c3a37166 transparent;
  align-content:safe center!important;justify-items:safe center!important;align-items:safe center!important;justify-content:safe center!important;scroll-padding:6px;
 }
 html[data-camera] main #surface[data-scroll-board]>.ww-optrow{
   position:relative!important;inset:auto!important;margin:4px auto!important;flex-direction:row!important;flex:none!important;
   min-height:44px;align-self:center!important;
 }
 html[data-camera] main #surface[data-scroll-board]>.ww-optrow.spent{display:none!important}
 html[data-camera] main #surface[data-scroll-board]:has(>.ww-optrow){display:flex!important;flex-direction:column!important}
 html[data-camera] main [data-board-space]{
  flex:none!important;box-sizing:border-box!important;
  min-width:var(--reach-w)!important;min-height:var(--reach-h)!important;
  margin:var(--reach-y) var(--reach-x)!important;
  translate:var(--reach-dx,0px) var(--reach-dy,0px)!important;scale:var(--reach-scale)!important;transform-origin:center!important;
 }
 html[data-camera] main [data-board-space]:not(.draw-path):not(.solitaire),
 html[data-camera] main [data-board-space]:not(.draw-path):not(.solitaire) button{
  touch-action:pan-x pan-y pinch-zoom!important;
 }
 html[data-camera] body main article #board:has(.lineMap[data-reach-row]){
    display:flex!important;flex-wrap:wrap!important;align-items:flex-start!important;align-content:safe center!important;
    justify-content:safe center!important;overflow:auto!important;gap:10px!important
 }
 html[data-camera] body main article #board:has(.lineMap[data-reach-row])>.boardgroup{
    position:relative!important;inset:auto!important;flex:none!important;max-height:none!important;height:auto!important
 }
 html[data-camera] body main article #board .boardgroup:has(.lineMap[data-reach-row]){
    height:410px!important;min-height:410px!important;contain:none!important;
    width:clamp(364px,100%,392px)!important;max-width:none!important;min-width:364px!important
 }
 html[data-camera] body main article #board .lineMap[data-reach-row]{
    grid-template-rows:repeat(7,52px)!important;height:auto!important;overflow:visible!important
 }
 html[data-camera] main [data-reach-row]{grid-auto-rows:minmax(50px,auto)!important;overflow:auto!important;max-height:none!important}
 html[data-camera] main [data-reach-row] button.piece{min-height:50px!important;min-width:48px!important}
 html[data-camera] main .gridgroup:has(>[data-board-space]){overflow:visible!important}
 `;
 document.head.append(style);
 const FIT_FIRST=new Set([16,17]),FIT_MIN=30;
 let autoFit=false,syncFit=null;
 let deferred=false,pending=0,dragging=false,overview=false,previous='',fitButton=null,zoomedOnce=false;
 // Navigation never dispatches game actions. Render only the public grid.
 let navigatorBox, tracking, frame=0;
 function mapBoard(host,grid,id){
   if(![4,7,10].includes(id)||innerWidth<innerHeight)return;
   const b=rect(host),desk=host.closest('.desk');
   if(!desk||b.width>=host.scrollWidth-2&&b.height>=host.scrollHeight-2)return;
   const gap=rect(desk).right-b.right;
   if(gap<122)return;
   if(!navigatorBox){
     const el=navigatorBox=document.createElement('button');
     el.type='button';el.className='board-map';
     el.setAttribute('aria-label','판 위치 이동. 방향키로 이동하고 Enter로 중앙에 맞춥니다');
     el.innerHTML='<canvas width="288" height="220" aria-hidden="true"></canvas><span>판 위치 이동</span>';
     el.style.cssText='position:fixed;z-index:3;display:grid;gap:5px;background:#201b17ee;color:#ffedc3;border:1px solid #bf995b;border-radius:12px;padding:7px;font:600 13px system-ui;touch-action:none;align-items:center';
     el.firstChild.style.cssText='width:100%;height:auto;pointer-events:none';
     document.body.append(el);
     function move(e){
       const m=rect(el.firstChild),p=rect(grid),c=rect(host);
       host.scrollBy(p.left+(e.clientX-m.left)/m.width*p.width-c.left-c.width/2,p.top+(e.clientY-m.top)/m.height*p.height-c.top-c.height/2);
     }
     el.onpointerdown=e=>{if(e.isPrimary){el.setPointerCapture(e.pointerId);move(e)}};
     el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)};
     el.onclick=e=>{if(!e.detail)host.scrollTo((host.scrollWidth-host.clientWidth)/2,(host.scrollHeight-host.clientHeight)/2)};
     el.onkeydown=e=>{
       const vector={ArrowLeft:[-80,0],ArrowRight:[80,0],ArrowUp:[0,-80],ArrowDown:[0,80]}[e.key];
       if(vector){e.preventDefault();host.scrollBy(...vector)}
     };
   }
   const el=navigatorBox;
   el.style.width=Math.min(157,gap-19)+'px';
   el.style.right=Math.max(12,innerWidth-rect(desk).right+9)+'px';
   el.style.bottom=Math.max(14,innerHeight-rect(desk).bottom+12)+'px';
   el.hidden=false;el.style.display='grid';
   const m=rect(el);
   if(m.left<b.right||m.top<b.top||[...document.querySelectorAll('main button:enabled,main .dock,main #result')].some(v=>{
     if(host.contains(v))return false;
     const r=rect(v);return r.width&&r.left<m.right&&r.right>m.left&&r.top<m.bottom&&r.bottom>m.top
   })){el.style.display='none';return}
   const canvas=el.firstChild,g=canvas.getContext('2d'),shape=rect(grid);
   const points=[...grid.querySelectorAll('.cell:not(.void)')].map(cell=>{
     const v=rect(cell);
     return [(v.left+v.width/2-shape.left)/shape.width*288,(v.top+v.height/2-shape.top)/shape.height*220,cell.matches('.tone1,.black-stone')?(id===10?'#151417':'#d24727'):cell.matches('.tone2,.white-stone')?(id===7?'#305da6':'#fff4d6'):'#886044']
   });
   function paint(){
     frame=0;
     const v=rect(grid),c=rect(host);
     if(!v.width)return;
     g.fillStyle='#ceaa70';g.fillRect(0,0,288,220);
     for(const [x,y,color] of points){g.fillStyle=color;g.beginPath();g.arc(x,y,color==='#886044'?2.5:6,0,Math.PI*2);g.fill()}
     const x=(c.left-v.left)*288/v.width,y=(c.top-v.top)*220/v.height;
     const w=c.width*288/v.width,h=c.height*220/v.height;
     g.fillStyle='#15232092';g.beginPath();g.rect(0,0,288,220);g.rect(x,y,w,h);g.fill('evenodd');
     g.lineWidth=4;g.strokeStyle='#fff7dc';g.strokeRect(x,y,w,h);
   }
   function refresh(){if(!frame)frame=requestAnimationFrame(paint)}
   host.addEventListener('scroll',refresh,{passive:true});
   tracking=()=>{host.removeEventListener('scroll',refresh);cancelAnimationFrame(frame);frame=0};
   paint()
 }
 const attr=['data-board-space','data-scroll-board','data-reach-row'];
 const reset=()=>{for(const a of attr)for(const e of document.querySelectorAll('['+a+']'))e.removeAttribute(a)};
 const size=b=>Math.min(b.width,b.height);
 const rect=e=>e.getBoundingClientRect();
 function layout(){
   pending=0;
   if(dragging){deferred=true;return}
   deferred=false;
   if(html.classList.contains('fine-focus'))return;
   const id=window.tableRelief?.id;
   if(!supported.has(id))return;
   const salon=id===50||id>=103,second=id>51&&id<=102;
   let container=document.querySelector(salon?'#board':second?'.tray':'#surface');
   if(!container)return;
   if((id===16||id===17)&&getComputedStyle(container).display==='contents'){
     const board=container.querySelector('.board-grid:not(.enlarged)');
     if(board&&!board.closest('.zoom-frame')&&!overview&&!document.body.hasAttribute('data-lesson')){
       if(!board.parentElement.matches('.reach-window')){
         const frame=document.createElement('div');
         frame.className='reach-window';
         board.before(frame);frame.append(board);
       }
       container=board.parentElement;
     }
   }
   const last=container.hasAttribute('data-scroll-board')?[container.scrollLeft,container.scrollTop]:null;
   tracking?.();tracking=null;
   if(navigatorBox){navigatorBox.remove();navigatorBox=null}
   reset();
   for(const host of document.querySelectorAll('.reach-window')){
     if(host!==container)host.replaceWith(...host.childNodes);
   }
   if(autoFit)overview=false; // 자동 모드는 화면이 바뀔 때마다 원래 칸 크기로 다시 판단한다
   if(overview||document.body.hasAttribute('data-lesson')||container.classList.contains('enlarged')){showFit();return}
   if(id>=128&&id<=131){
     for(const row of container.querySelectorAll('.lineMap')){
       row.setAttribute('data-reach-row','');
       container.setAttribute('data-scroll-board','');
     }
   }
   if(!second&&!salon&&!container.matches(".reach-window")){
     const dock=document.querySelector('.dock'),b=rect(container);
     const edge=dock&&rect(dock);
     const limit=edge&&edge.top>b.top&&edge.left<b.right&&edge.right>b.left?edge.top:innerHeight;
     container.style.setProperty('--reach-limit',Math.max(60,Math.floor(limit-b.top-4))+'px');
   }
   const groups=new Map();let flat=99; // flat: 시점 기울기(rotateX)를 빼고 잰 칸 크기
   for(const el of container.querySelectorAll('button:enabled')){
     if(el.closest('[hidden],dialog,.ai-tray,[inert],.opt-key'))continue;
     const r=rect(el),n=size(r);
     if(n<3||n>=44)continue;
     const grid=el.closest(second?'#surface.board':salon?'.grid,.row,.lineMap':'.tiles');
     if(!grid||grid===container)continue;
     groups.set(grid,Math.max(groups.get(grid)||1,46/n));
     flat=Math.min(flat,el.offsetWidth&&el.offsetHeight?Math.min(r.width,el.offsetHeight*r.width/el.offsetWidth):n); // 폭은 화면 그대로, 높이만 기울기를 뺀다
   }
   // P7-3: 가로 화면에서 저장된 선택이 없고 판을 그대로 두어도 칸이 30px 이상이면 전체 판을 기본으로 보여 준다(화면 크기가 바뀌면 다시 정하고, 사용자가 버튼을 누르면 그 선택을 저장해 따른다).
   // P7-3b: 쿼터뷰(55°)는 칸이 납작하게 보여 화면상 높이로 재면 늘 확대 쪽으로 갔다. 전체 판 판단은 기울기를 뺀 칸 크기로 한다.
   if(autoFit){let m=flat;if(groups.size&&m>=FIT_MIN&&innerWidth>innerHeight){overview=true;syncFit?.();zoomedOnce=true;showFit(true);return}syncFit?.()}
   let first;
   for(const [grid,z] of groups){
     const w=grid.offsetWidth,h=grid.offsetHeight;
     if(!w||!h)continue;
     const set=(k,v)=>grid.style.setProperty('--reach-'+k,v);
     set('w',w+'px');set('h',h+'px');set('scale',z);
     set('x',Math.ceil(w*(z-1)/2+5)+'px');set('y',Math.ceil(h*(z-1)/2+5)+'px');
     grid.setAttribute('data-board-space','');
     container.setAttribute('data-scroll-board','');
     set('dx','0px');set('dy','0px');
     const b=rect(grid),c=rect(container);
     set('dx',Math.max(0,c.left+5-b.left-container.scrollLeft)+'px');
     set('dy',Math.max(0,c.top+5-b.top-container.scrollTop)+'px');
     first??=grid;
   }
   showFit(!!first);
   if(first){
     const key=[id,innerWidth,innerHeight,html.dataset.camera].join('/');
     if(container.matches('.reach-window')&&previous===key&&layout.pan){
       container.scrollLeft=layout.pan[0];container.scrollTop=layout.pan[1];
     }else if(last&&previous===key){
       container.scrollLeft=last[0];container.scrollTop=last[1];
     }else{
       const b=rect(first),c=rect(container);
       container.scrollLeft+=b.left+b.width/2-c.left-c.width/2;
       container.scrollTop+=b.top+b.height/2-c.top-c.height/2;
     }
     if(!last||previous!==key){
       const area=rect(container);
       const legal=[...first.querySelectorAll('button:enabled')].filter(el=>!el.closest('[hidden],[aria-disabled=true],[data-why]'));
       if(legal.length&&!legal.some(el=>{
         const r=rect(el),x=r.left+r.width/2,y=r.top+r.height/2;
         return el.contains(document.elementFromPoint(x,y));
       })){
         const b=rect(legal[Math.floor(legal.length/2)]);
         container.scrollLeft+=b.left+b.width/2-area.left-area.width/2;
         container.scrollTop+=b.top+b.height/2-area.top-area.height/2;
       }
     }
     if(container.matches('.reach-window')){
       layout.pan=[container.scrollLeft,container.scrollTop];
       container.onscroll=()=>{if(container.isConnected&&container.hasAttribute('data-scroll-board'))layout.pan=[container.scrollLeft,container.scrollTop]};
     }
     previous=key;
     mapBoard(container,first,id);
   }
 }
 // 전체 판 버튼: 큰 칸(확대) 배치가 실제로 걸렸거나, 전체 판 보기 중일 때만 보인다.
 function showFit(active){if(!fitButton)return;if(active)zoomedOnce=true;fitButton.hidden=document.body.hasAttribute('data-lesson')||!(overview?zoomedOnce||active!==false:active)}
 function schedule(){if(!pending)pending=requestAnimationFrame(layout)}
 const observer=new MutationObserver(changes=>{
   if(changes.some(c=>c.type==='attributes'||c.target.closest?.('#board,#surface,.tray')&&[...c.addedNodes,...c.removedNodes].some(n=>n.nodeType===1&&!n.matches('i,.piece-contact,.sculpt-trace'))))schedule();
 });
 observer.observe(html,{attributes:true,attributeFilter:['data-camera','data-profile']});
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-lesson']});
 addEventListener('resize',schedule);
 addEventListener('pointerdown',e=>{if(e.isPrimary)dragging=true},true);
 for(const type of ['pointerup','pointercancel','blur'])addEventListener(type,e=>{if(e.isPrimary!==false&&dragging){dragging=false;if(deferred)schedule()}},true);
 // A second finger pans grids which reserve one finger for drawing a move.
 let slide=null;
 document.addEventListener('touchstart',e=>{
   if(e.touches.length!==2)return;
   const host=e.target.closest('[data-scroll-board]');
   if(!host||!host.querySelector(".draw-path,.solitaire"))return;
   slide={host,x:e.touches[1].clientX,y:e.touches[1].clientY};
   host.dispatchEvent(new Event('board-pan-start',{bubbles:true}));
 },{passive:true,capture:true});
 document.addEventListener('touchmove',e=>{
   if(!slide||e.touches.length!==2)return;
   const b=e.touches[1];
   slide.host.scrollBy(slide.x-b.clientX,slide.y-b.clientY);
   slide.x=b.clientX;slide.y=b.clientY;
 },{passive:true,capture:true});
 for(const kind of ['touchend','touchcancel'])document.addEventListener(kind,()=>slide=null,true);
 function setup(){
   const id=window.tableRelief?.id,menu=document.getElementById('cameraMenu');
   if(!supported.has(id)||!menu)return;
   const key='table-overview:'+id;
   // P7-3: 체스(16)·쇼기(17)는 판 전체를 한눈에 보는 쪽을 기본으로 한다. 저장된 선택이 있으면 그것을 따른다.
   let v=null;try{v=localStorage.getItem(key)}catch{}overview=v==null?FIT_FIRST.has(id):v==='1';autoFit=v==null&&!overview
   const toggle=document.createElement('button');toggle.type='button';
   const label=()=>{toggle.textContent=overview?'큰 칸으로 전환':'판 전체 맞춤으로 전환';toggle.setAttribute('aria-pressed',String(overview))};
   toggle.className='board-size';label();
   // 플레이 중에도 바로 바꿀 수 있도록 머리글(전체화면 버튼 앞)에도 같은 전환 버튼을 둔다.
   const full=document.getElementById('cardFull');
   if(full&&!document.getElementById('boardFit')){
     fitButton=document.createElement('button');fitButton.type='button';fitButton.id='boardFit';fitButton.hidden=true;
     full.before(fitButton);
   }
   const sync=()=>{label();if(fitButton){fitButton.textContent=overview?'큰 칸':'전체 판';fitButton.setAttribute('aria-pressed',String(overview));fitButton.setAttribute('aria-label',overview?'칸을 크게 확대해서 보기':'판 전체를 한 화면에 보기')}};
   syncFit=sync;
   const flip=()=>{autoFit=false;overview=!overview;try{localStorage.setItem(key,overview?'1':'0')}catch{}sync();schedule()};
   toggle.onclick=()=>{flip();menu.close()};
   if(fitButton)fitButton.onclick=flip;
   sync();
   menu.insertBefore(toggle,menu.querySelector('#confirmSmall'));
   schedule();
 }
 if(document.readyState==='complete')setup();else addEventListener('load',setup,{once:true});
 schedule();
})();
