// Local, opt-in action film. No serialised engine state, HTML or storage.
(()=>{
 'use strict';
 const drawer=document.querySelector('#cameraMenu .studio-practice');
 if(!drawer||!window.tableRelief)return;
 const menu=drawer.closest('dialog'),session=[];
 const controls=document.createElement('div');
 controls.className='review-tools';
 controls.innerHTML='<button type="button" aria-pressed="false">조작 기록 켜기</button><button type="button" disabled>다시 보기</button><button type="button" disabled>지우기</button>';
 const note=document.createElement('p');
 note.textContent='기록을 켜면 이 탭에서 최근 16번의 조작 위치와 보이는 판의 배치를 간략히 보관합니다. 상대에게 기기를 넘기기 전에 지워 주세요.';
 drawer.append(controls,note);
 const [toggle,show,clear]=controls.children;
 const dialog=document.createElement('dialog');
 dialog.className='review-film';
 dialog.setAttribute('aria-label','내 조작 다시 보기');
 dialog.innerHTML='<header><strong></strong><button type="button">닫기</button></header><div class="film-board"></div><output aria-live="polite"></output><footer><button type="button">이전</button><button type="button">재생</button><button type="button">다음</button></footer>';
 document.body.append(dialog);
 const [close,prev,play,next]=dialog.querySelectorAll('button'),stage=dialog.querySelector('.film-board');
 const title=dialog.querySelector('strong'),caption=dialog.querySelector('output');
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const surface='main :is(#board,#surface,#moves,#actions,#table,.keys,#hands,#controls,#dice,#tray,#action)';
 const privateZone='[hidden],[inert],dialog,.back,.card-back,.curtain,[data-hidden=true],[aria-hidden=true],.ai-tray,.playing.back';
 let enabled=false,hold=null,index=0,timer=0,version=0;
 function buttons(){
   show.disabled=clear.disabled=!session.length;
   show.textContent=session.length?'다시 보기 '+session.length:'다시 보기';
   toggle.setAttribute('aria-pressed',String(enabled));
   toggle.textContent=enabled?'기록 중지':'조작 기록 켜기'
 }
 function stop(){clearTimeout(timer);timer=0;play.textContent='재생'}
 function erase(){version++;hold=null;session.length=0;stop();stage.replaceChildren();if(dialog.open)dialog.close();buttons()}
 clear.onclick=erase;
 toggle.onclick=()=>{enabled=!enabled;hold=null;buttons()};
 const blocked=()=>document.body.hasAttribute('data-lesson')||document.querySelector('dialog[open],.curtain:not([hidden]),.lesson-card:not([hidden])');
 function frame(){
   const list=[],w=innerWidth,h=innerHeight;
   const items=document.querySelectorAll('main :is(#board,#surface,#moves,#actions,#table,.keys,#hands,#dice,#tray) :is(.piece,.playing,.hand-card,.cell,.move,.casino,.die,.sculpt,.model,.garden-token,.heap-token,.heap-choice,.glass-hit,.rider,.boat-art,.sim-vertex,.bulb,.sequence,.mah-tile,.animal-tile,.keys button,.arena,.vegas-die,.vegas-held,.vegas-bill)');
   for(const el of items){
     if(list.length>=145||el.closest(privateZone))continue;
     const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
     const hit=document.elementFromPoint(x,y),owner=el.closest("button,.sequence,.river-table");
     if(b.width<3||b.height<3||x<0||y<0||x>w||y>h||!(el.contains(hit)||(owner&&owner.contains(hit))))continue;
     const style=getComputedStyle(el);
     if(style.opacity==='0'||style.visibility==='hidden')continue;
     const item={x:b.x/w,y:b.y/h,w:b.width/w,h:b.height/h,round:style.borderRadius,color:style.backgroundColor};
     if(el.matches('canvas.arena')){
       const c=document.createElement('canvas');c.width=360;c.height=Math.max(1,Math.round(360*b.height/b.width));
       c.getContext('2d').drawImage(el,0,0,c.width,c.height);item.canvas=c
     }else{
       for(const pseudo of [null,'::before','::after']){
         const css=pseudo?getComputedStyle(el,pseudo):style;
         if(pseudo&&css.content==='none')continue;
         const image=css.backgroundImage.match(/url\("data:image\/png;base64,[a-zA-Z0-9+/=]+"\)/);
         if(image){item.image=image[0];break}
       }
       if(!el.querySelector(privateZone)&&el.children.length===0&&style.color!=='transparent'&&style.color!=='rgba(0, 0, 0, 0)'){
         const str=el.innerText?.trim();
         if(str&&/^[0-9A-Z♠♥♦♣+×-]{1,4}$/.test(str))item.face=str
       }
     }
     list.push(item)
   }
   return {ratio:w/h,list}
 }
 function point(e){return [Math.max(0,Math.min(1,e.clientX/innerWidth)),Math.max(0,Math.min(1,e.clientY/innerHeight))]}
 document.addEventListener('pointerdown',e=>{
   if(!enabled||!e.isPrimary||e.button!==0||!e.target.closest(surface)||blocked())return;
   const at=performance.now(),start=point(e);
   // A rapid second action starts with the board left by the first one.
   const before=frame(),last=session.at(-1);
   if(last&&!last.after)last.after=before;
   hold={id:e.pointerId,start,before,at,path:[]}
 },true);
 document.addEventListener('pointermove',e=>{
   if(!hold||hold.id!==e.pointerId)return;
   const p=point(e),prior=hold.path.at(-1)?.p||hold.start;
   if(Math.hypot(p[0]-prior[0],p[1]-prior[1])<.004)return;
   if(hold.path.length>=64)hold.path=hold.path.filter((_,i)=>i%2===0);
   hold.path.push({p,ms:performance.now()-hold.at})
 },{capture:true,passive:true});
 document.addEventListener('pointercancel',e=>{if(hold?.id===e.pointerId)hold=null},true);
 document.addEventListener('pointerup',e=>{
   if(!enabled||!hold||hold.id!==e.pointerId)return;
   const step=hold;hold=null;
   step.end=point(e);step.ms=Math.round(performance.now()-step.at);
   session.push(step);if(session.length>16)session.shift();buttons();
   const seq=++version;
   setTimeout(()=>{if(seq===version&&!step.after&&!blocked())step.after=frame()},420)
 },true);
 function draw(after=false){
   const s=session[index];if(!s)return;
   const data=(after&&s.after)||s.before;
   stage.style.aspectRatio=String(data.ratio);
   stage.style.width='min(100%, '+(data.ratio*55)+'dvh)';
   stage.replaceChildren();
   for(const p of data.list){
     const tile=document.createElement('i');
     Object.assign(tile.style,{left:100*p.x+'%',top:100*p.y+'%',width:p.w*100+'%',height:p.h*100+'%',borderRadius:p.round,backgroundColor:p.color});
     if(p.canvas)tile.append(p.canvas);
     else if(p.image)tile.style.backgroundImage=p.image;
     if(p.face)tile.textContent=p.face;
     stage.append(tile)
   }
   const dot=document.createElement('b');stage.append(dot);
   const from={left:s.start[0]*100+'%',top:s.start[1]*100+'%'},to={left:s.end[0]*100+'%',top:s.end[1]*100+'%'};
   Object.assign(dot.style,to);
   const track=s.path.map(({p,ms})=>({left:p[0]*100+'%',top:p[1]*100+'%',offset:Math.min(1,ms/Math.max(1,s.ms))}));
   if(!calm.matches&&!after)dot.animate([{...from,offset:0},...track,{...to,offset:1}],{duration:Math.min(850,Math.max(300,s.ms)),easing:track.length?'linear':'ease-out'});
   title.textContent='내 조작 '+(index+1)+' / '+session.length;
   caption.textContent=(track.length>1||Math.hypot(s.start[0]-s.end[0],s.start[1]-s.end[1])>.02?'이동':'누르기')+' · '+s.ms+'ms · '+(after&&s.after?'입력 뒤':'입력 전');
   prev.disabled=index===0;next.disabled=index===session.length-1
 }
 function run(){
   draw();play.textContent='정지';
   timer=setTimeout(()=>{draw(true);timer=setTimeout(()=>{if(index+1<session.length){index++;run()}else stop()},750)},950)
 }
 show.onclick=()=>{if(!session.length)return;menu.close();index=0;dialog.showModal();draw()};
 prev.onclick=()=>{stop();index=Math.max(0,index-1);draw()};
 next.onclick=()=>{stop();index=Math.min(session.length-1,index+1);draw()};
 play.onclick=()=>{if(timer)return stop();if(index===session.length-1)index=0;run()};
 close.onclick=()=>dialog.close();
 dialog.onclose=()=>{stop();stage.replaceChildren();document.getElementById('tableAngle')?.focus({preventScroll:true})};
 window.addEventListener('pagehide',erase);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){hold=null;stop()}});
})();

(()=>{
 const menu=document.getElementById('cameraMenu');
 if(!menu)return;
 const trigger=document.createElement('button');trigger.type='button';trigger.id='largeActions';
 trigger.textContent='판 확대 · 작은 칸 선택';
 menu.insertBefore(trigger,menu.lastElementChild);
 const panel=document.createElement('dialog');panel.className='large-actions';
 panel.setAttribute('aria-label','작은 조작 확대');
 panel.innerHTML='<header><strong>작은 조작</strong><button type="button">닫기</button></header><p aria-live="polite"></p><section></section><button type="button" disabled>선택 확정</button>';
 const [close,confirm]=panel.querySelectorAll('button'),list=panel.querySelector('section'),note=panel.querySelector('p');
 document.body.append(panel);
 let anchor=null,selected=null;
 const selector='main :is(#surface,#board,#actions,#moves,#table,.keys,#controls) button:enabled';
 const allowed=el=>getComputedStyle(el).visibility!=='hidden'&&el.isConnected&&el.matches(selector)&&!el.closest('[hidden],[inert],dialog,[aria-hidden=true],.ai-tray,.speed-table,.sixball-aim,[aria-disabled=true]')&&el.getClientRects().length;
 const caption=(el,i)=>{
   if(el.closest('.back,.card-back,[data-hidden=true]')||el.querySelector('.back,.card-back,[data-hidden=true]'))return '뒷면 '+(i+1);
   const value=(el.getAttribute('aria-label')||el.title||el.innerText.trim()).trim();
   return (!value||/^[·.⋅]+$/.test(value)?'빈칸 '+(i+1):value).slice(0,70)
 };
 const view=document.createElement('button');
 view.type='button';view.className='switch-plan';
 close.before(view);
 let spatial=true;
 // Project original button centres. Chebyshev spacing keeps 48px squares disjoint
 // on staggered hexes, rows under perspective, and fan-shaped card hands.
 function project(items){
   if(items.length<2||items.length>320)return null;
   const centers=items.map(({r})=>[r.left+r.width/2,r.top+r.height/2]);
   let gap=Infinity;
   for(let i=1;i<centers.length;i++)for(let j=0;j<i;j++){
     const [x,y]=centers[i],[u,v]=centers[j];
     gap=Math.min(gap,Math.max(Math.abs(x-u),Math.abs(y-v)))
   }
   if(gap<3)return null;
   const left=Math.min(...centers.map(p=>p[0])),top=Math.min(...centers.map(p=>p[1]));
   const factor=54/gap;
   const coords=centers.map(([x,y])=>[Math.round((x-left)*factor),Math.round((y-top)*factor)]);
   if(coords.some(([x,y])=>x>2600||y>2600))return null;
   return coords
 }
 function preview(button,el,label,i){
   const hidden='.back,.card-back,[data-hidden=true],.curtain,.playing.back,[aria-hidden=true].card';
   const safe=!el.closest(hidden)&&!el.querySelector(hidden);
   const pos=label.match(/(?:[A-Z]\d+|\d+행\s*\d+열)/)?.[0];
   button.title=label;button.setAttribute('aria-label',label);
   button.textContent=pos?pos.replace(/행\s*/,'·').replace('열',''):label.length<=4?label:String(i+1);
   if(!safe)return;
   for(const source of [el.querySelector('.sculpt,.model,.pawnModel,.cut-gem,.stone,.garden-token'),el]){
     if(!source||source.closest('[hidden]'))continue;
     for(const pseudo of [null,'::before','::after']){
       const css=getComputedStyle(source,pseudo);
       if(css.opacity==='0'||css.visibility==='hidden'||pseudo&&css.content==='none')continue;
       const image=css.backgroundImage.match(/url\("data:image\/png;base64,[A-Za-z0-9+/=]+"\)/);
       if(!image)continue;
       button.style.setProperty('--token',image[0]);
       button.classList.add('with-token');return
     }
   }
 }
 // Public stationary pieces help locate small legal targets.
 function landmarks(items){
   const root=items[0]?.el.closest('.grid,.board-grid,#surface');
   if(!root||!items.every(i=>root.contains(i.el)))return [];
   const candidates=root.querySelectorAll('.cell:not(button:enabled),.piece:is(.t3,.t4):not(button:enabled)');
   const pieces=[];
   for(const el of candidates){
     if(!el.matches('.black-stone,.white-stone,.man,.occupied,.sculpt-cell,.side0,.side1,.side2,.side3,.tone1,.tone2,.hare,body[data-game="go"] .piece'))continue;
     if(el.closest('[hidden],.curtain,.back,.card-back,[data-hidden=true],.ai-tray'))continue;
     const r=el.getBoundingClientRect();
     if(r.width>0&&r.height>0)pieces.push({el,r})
   }
   return pieces
 }
 list.addEventListener('keydown',e=>{
   const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!delta||!list.classList.contains('plan')||!e.target.matches('button'))return;
   const origin=e.target.getBoundingClientRect();
   let closest=null,cost=Infinity;
   for(const candidate of list.querySelectorAll('button')){
     const box=candidate.getBoundingClientRect(),dx=box.x-origin.x,dy=box.y-origin.y;
     const along=dx*delta[0]+dy*delta[1],across=Math.abs(dx*delta[1]-dy*delta[0]);
     if(along<4||across>along*1.4)continue;
     const next=along+across*1.6;
     if(next<cost){cost=next;closest=candidate}
   }
   if(closest){e.preventDefault();closest.focus({preventScroll:true});closest.scrollIntoView({block:'nearest',inline:'nearest'})}
 });
 view.onclick=()=>{spatial=!spatial;populate()};
 function populate(){
   selected=null;confirm.disabled=true;list.replaceChildren();
   const items=Array.from(document.querySelectorAll(selector)).filter(allowed).map(el=>({el,r:el.getBoundingClientRect()}))
    .filter(({r})=>r.width>0&&r.height>0&&Math.min(r.width,r.height)<44);
   const occupied=landmarks(items);
   const coords=items.length?(project(items.concat(occupied))||project(items)):null,mapped=spatial&&!!coords;
   view.hidden=!coords;view.textContent=mapped?'목록으로':'판으로';
   list.classList.toggle('plan',mapped);
   const mat=mapped?document.createElement('div'):list;
   if(mapped){
     mat.style.width=(Math.max(...coords.map(p=>p[0]))+56)+'px';
     mat.style.height=(Math.max(...coords.map(p=>p[1]))+56)+'px';
     occupied.forEach(({el},i)=>{
       const xy=coords[items.length+i];if(!xy)return;
       const piece=document.createElement('i');
       preview(piece,el,'이미 놓인 말',i);
       piece.textContent='';piece.setAttribute('aria-hidden','true');
       if(!piece.classList.contains('with-token'))return;
       piece.style.left=xy[0]+4+'px';piece.style.top=xy[1]+4+'px';mat.append(piece)
     });
     list.append(mat)
   }
   note.textContent=mapped?'판을 밀어 이동하고 원하는 칸을 선택하세요.':items.length?'판 순서대로 '+items.length+'개 · 하나를 고른 뒤 확정하세요.':'현재 확대할 작은 조작이 없습니다.';
   items.forEach(({el},i)=>{
     const b=document.createElement('button'),label=caption(el,i);
     b.type='button';b.textContent=label;b.setAttribute('aria-pressed','false');
     if(mapped){
       const [x,y]=coords[i];b.style.left=x+4+'px';b.style.top=y+4+'px';
       preview(b,el,label,i)
     }
     b.onclick=()=>{
       if(!allowed(el)||label!==caption(el,i))return populate();
       list.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
       b.setAttribute('aria-pressed','true');selected={el,i,label};confirm.disabled=false;
       note.textContent=(i+1)+'번째 · '+label
     };
     mat.append(b)
   })
 }
 trigger.onclick=()=>{
   menu.close();anchor=document.activeElement;
   if(document.body.hasAttribute('data-lesson')||[24,45].includes(window.tableRelief?.id)){
     view.hidden=true;list.replaceChildren();note.textContent='시범과 시간제 조작은 판에서 직접 진행하세요.';confirm.disabled=true
   }else populate();
   panel.showModal()
 };
 close.onclick=()=>panel.close();
 confirm.onclick=()=>{
   if(!selected)return;
   const {el,i,label}=selected;
   if(!allowed(el)||caption(el,i)!==label){populate();note.textContent='판이 달라졌습니다. 다시 선택하세요.';return}
   panel.close();el.click()
 };
 panel.onclose=()=>{list.replaceChildren();selected=null;confirm.disabled=true;anchor?.focus?.({preventScroll:true});anchor=null};
 window.addEventListener('resize',()=>{if(panel.open)panel.close()})
})();
