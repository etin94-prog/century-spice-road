// Paint only transient feedback here. Game rules, legal moves and commits stay in their engines.
(() => {
 const p=window.tableRelief;
 if(!p)return;
 const {form,depth,hz}=p;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const scope='main :is(#surface,#board,#actions,#moves,#action,#table,#dice,#casinos,.keys,.felt,#controls,#hands,.play-area,#tray)';
 const targets='button:not(:disabled),[role=button],.hand-card,.playing,.legal,.movable,canvas';
 const paper=form==='card'||form==='ink', round=form==='orb'||form==='disc';
 const bus=typeof cardAudio==='undefined'?null:cardAudio;
 const contact='contact-'+p.id, drag='travel-'+p.id;
 if(bus){
   const decay=p.tail/1000;
   const body=[
    {src:'noise',cut:paper?5450:hz*2.8,cutTo:paper?1560:hz,dur:paper?.068:.023,a:.002,gain:.16,q:.8},
    {f:hz,to:hz*(form==='pad'?.6:.97),dur:decay,gain:paper?.042:.088},
    {f:hz*p.partial,at:.003,dur:decay*.7,gain:.037}
   ];
   if(form==='cube'||round)body.push({f:hz*.86,at:.031,dur:.029,gain:.043,rep:form==='cube'?3:1,gap:.026,fall:.44});
   if(form==='wedge')body.push({f:hz*1.35,to:hz*1.04,at:.011,dur:.062,gain:.054});
   if(form==='cube')body.push({src:'noise',cut:2600,cutTo:720,dur:.019,at:.024,gain:.081,rep:3,fall:.58,gap:.037,gapMul:.74});
   if(p.finish==='p')body.push({src:'noise',cut:3600,cutTo:900,at:.018,dur:.054,gain:.094,a:.006});
   if(p.finish==='g'||p.finish==='m')body.push({f:hz*1.43,at:.007,dur:decay*1.12,gain:.028});
   if(p.finish==='w'||p.finish==='h')body.push({f:hz*.49,to:hz*.4,dur:.052,gain:.074});
   bus.define(contact,body);
   bus.define(drag,[{src:'noise',cut:paper?4800:hz*1.9,cutTo:paper?2400:hz*.7,dur:.068,gain:.15,a:.012,q:.76},
    {f:hz*.72,to:hz*.64,dur:.051,gain:.019}]);
 }
 let current,travelAt=0;
 // Select on the same hit plane throughout a press. Rebound only the artwork.
 function settle(s,valid){
   if(calm.matches||!s.art?.isConnected)return;
   const dx=s.dx||0,dy=s.dy||0;
   const hop=valid?Math.min(3,depth*.32):0;
   s.art.animate([
     {translate:dx+'px '+dy+'px',rotate:(s.tilt||0)+'deg'},
     {translate:'0px '+hop+'px',rotate:'0deg',offset:.5},
     {translate:'0px '+(-hop*.4)+'px',rotate:'0deg',offset:.74},
     {translate:'0px 0px',rotate:'0deg'}],
     {composite:'add',duration:valid?115+depth*9:125,easing:'ease-out'});
 }
 function drift(s,e){
   if(calm.matches||!s.art||!s.el.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   const x=Math.min(1,Math.max(-1,(e.clientX-s.startX)/30));
   const y=Math.min(1,Math.max(-1,(e.clientY-s.startY)/30));
   s.dx=x*(paper?6:3);s.dy=y*3;s.tilt=x*p.flex*.55;
   const frame={translate:s.dx+'px '+s.dy+'px',rotate:s.tilt+'deg'};
   s.follow?.cancel();
   s.follow=s.art.animate([s.previous||{translate:'0px 0px',rotate:'0deg'},frame],
     {duration:52,composite:'add',fill:'forwards',easing:'ease-out'});
   s.previous=frame;
 }
 const pan=x=>Math.max(-.65,Math.min(.65,(x/innerWidth-.5)*1.3));
 function done(e){
   if(e.type==='blur'&&e.target!==window)return;
   const s=current;
   if(!s||e.pointerId!=null&&s.pointer!==e.pointerId)return;
   current=null;
   s.el.removeAttribute('data-grip');
   s.bead?.remove();
   s.follow?.cancel();
   if(s.follow)settle(s,e.type==='pointerup'&&s.el.contains(document.elementFromPoint(e.clientX,e.clientY)));
   if(e.type!=='pointerup'||!s.el.isConnected||!s.el.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   const speed=performance.now()-s.last<95?s.velocity:0;
   if(e.pointerType==='touch'&&e.isTrusted&&s.distance>12)bus?.buzz?.(depth>=7?'heavy':'commit');
   bus?.cue(contact,{gain:.40+.28*speed,pan:pan(e.clientX),rate:.98+.12*speed,delay:calm.matches?0:(135+depth*10)*.0004});
   if(calm.matches)return;
   const pos=s.el.getBoundingClientRect();
   // Detached translucent edge catches the contact even if the engine replaces the tile.
   const edge=document.createElement('i');
   edge.className='piece-contact';edge.ariaHidden='true';
   const plane=s.el.matches('canvas')||pos.width>200||pos.height>180;
   const w=plane?34:pos.width,h=plane?34:pos.height;
   Object.assign(edge.style,{width:w+'px',height:h+'px',left:(plane?e.clientX-w/2:pos.left)+'px',top:(plane?e.clientY-h/2:pos.top)+'px',borderRadius:round||plane?'50%':getComputedStyle(s.el).borderRadius});
   edge.style.setProperty('--hotspot',Math.max(0,Math.min(100,100*(e.clientX-pos.left)/Math.max(1,pos.width)))+'%');
   (document.fullscreenElement||document.body).append(edge);
   const anim=edge.animate([{opacity:.68,transform:'translateY(-'+depth+'px) scale(1.04)'},{opacity:.82,transform:'translateY(1px) scale(.97)',offset:.4},{opacity:0,transform:'scale(1.07)'}],{duration:135+depth*10,easing:'ease-out'});
   anim.oncancel=anim.onfinish=()=>edge.remove();
   setTimeout(()=>edge.remove(),300);
 }
 window.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('dialog'))return;
   done({type:'cancel'});
   const el=e.target.closest(targets);
   if(!el||!el.closest(scope)||el.closest('[disabled],[aria-disabled=true],[inert],[data-why]'))return;
   const r=el.getBoundingClientRect();
   el.style.setProperty('--shine',Math.round(100*(e.clientX-r.left)/Math.max(1,r.width))+'%');
   el.dataset.grip='';
   const s=current={pointer:e.pointerId,el,x:e.clientX,y:e.clientY,distance:0,last:performance.now(),velocity:0};
   s.startX=e.clientX;s.startY=e.clientY;
   if(!el.matches('[draggable=true],canvas'))s.art=el.querySelector('.stone,.card-rank,.piece-art,.sculpt,.garden-token,.worker,.pawnModel,.cut-gem,.salon-accessory,.koma-face,.heap-token,.model');
   if(el.matches('canvas')&&!calm.matches){
     const bead=document.createElement('i');bead.className='contact-point';bead.ariaHidden='true';
     bead.style.left=e.clientX+'px';bead.style.top=e.clientY+'px';document.body.append(bead);s.bead=bead
   }
 },{capture:true,passive:true});
 window.addEventListener('pointermove',e=>{
   const s=current;if(!s||e.pointerId!==s.pointer)return;
   const d=Math.hypot(e.clientX-s.x,e.clientY-s.y);
   if(d<4)return;
   const now=performance.now();
   s.velocity=Math.min(1,d/Math.max(8,now-s.last));
   drift(s,e);
   s.last=now;s.x=e.clientX;s.y=e.clientY;s.distance+=d;
   if(s.bead){s.bead.style.left=e.clientX+'px';s.bead.style.top=e.clientY+'px'}
   if(performance.now()-travelAt>105&&s.distance>12&&(s.bead||s.follow||s.el.hasPointerCapture(e.pointerId)||s.el.draggable)){
     bus?.cue(drag,{gain:Math.min(.45,.14+d/80),rate:.9+Math.min(.28,d/150),pan:pan(e.clientX)});
     travelAt=performance.now()
   }
 },{passive:true});
 for(const type of ['pointerup','pointercancel','blur','resize','scroll','visibilitychange'])window.addEventListener(type,done,{capture:true,passive:true});
 // A sample of the actual top face, without duplicating listeners or focusable controls.
 document.addEventListener('table-preview',e=>{
   const el=e.target,detail=e.detail;
   if(el.dataset.flips){
     const cells=el.parentElement.children;
     detail.marks=el.dataset.flips.trim().split(/\s+/).map(i=>cells[+i]).filter(Boolean);
     detail.message='뒤집기 '+detail.marks.length+'개';
   }
   if(!detail.message)detail.message=p.tip;
 },true);
})();
