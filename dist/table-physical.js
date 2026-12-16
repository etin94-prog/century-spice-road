// Paint only transient feedback here. Game rules, legal moves and commits stay in their engines.
(() => {
 const p=window.tableRelief;
 if(!p)return;
 const {form,depth,hz}=p;
 const stock=p.stock||{heft:1,grip:1,family:'resin'};
 const loadFactor=Math.sqrt(stock.heft);
 const settleTime=Math.round(116+34*loadFactor);
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const scope='main :is(#surface,#board,#actions,#moves,#action,#table,#dice,#casinos,.keys,.felt,#controls,#hands,.play-area,#tray)';
 const targets='button:not(:disabled),[role=button],.hand-card,.playing,.legal,.movable,canvas';
 const paper=form==='card'||form==='ink', round=form==='orb'||form==='disc';
 const bus=typeof cardAudio==='undefined'?null:cardAudio;
 const contact='contact-'+p.id, drag='travel-'+p.id, lift='pickup-'+p.id;
 const hard=['m','c','g','s'].includes(p.finish);
 const weight=()=>({soft:.74,heavy:1.24})[document.documentElement.dataset.pressure]||1;
 const pickupGain=paper?.21:hard?.28:.26;
 // Same material response in the follow animation, friction and settling sound.
 const inertia=Math.max(.58,Math.min(1.55,(paper?.55:hard?1.18:round?.9:1)*(.7+depth*.05)*(.68+.32*loadFactor)));
 const glide=Math.round(46*inertia);
 const rebound=Math.round((108+depth*8)*Math.sqrt(inertia));
 const dynamics=window.tableResonance?.design(p);
 const elasticity=dynamics?.bounce??.22;
 function landingFrames(s,valid){
   const dx=s.dx||0,dy=s.dy||0,tilt=s.tilt||0;
   const momentum=valid?Math.min(1,s.velocity||0):0;
   const give=({paper:.52,felt:.36,wood:.83,glass:1.18,stone:.73,dice:1.3,metal:.9,ceramic:.64})[s.material]||1;
   const hop=valid?Math.min(4,(depth*.27+momentum*2.1)*give):0;
   const count=valid?14:8,frames=[];
   for(let i=0;i<=count;i++){
     const u=i/count;
     // A damped spring returns to the exact original pose. Heavier pieces
     // overshoot later; paper loses its energy in the first bend.
     const damping=({paper:8.5,felt:10,wood:5.4,glass:4.1,stone:6.8,dice:4.5,metal:5,ceramic:5.9})[s.material]||5.3;
     const loss=Math.exp(-damping*u)*(1-u*u);
     const cycle=u*Math.PI*(2.2+elasticity*3)*Math.sqrt(give);
     const q=Math.cos(cycle)*loss;
     const h=-hop*Math.abs(Math.sin(cycle))*loss;
     const skew=(s.vx||0)*momentum*loss*Math.sin(cycle)*2;
     frames.push({translate:(dx*q+skew)+'px '+(dy*q+h)+'px',
       rotate:(tilt*q+(round?skew*2:skew))+'deg',offset:u})
   }
   return frames
 }
 // Acceleration, decay and sliding response follow the material and profile.
 const kit=document.documentElement.dataset.studio;
 const glass=/^(marble|gems|bead|go|goban|well|pool|peg|light|flood|lamps)$/.test(kit);
 const felt=/^(casino|poker|bid|bids|chips|auction|waste|herd|ring|stock|property|weights)$/.test(kit);
 const tumbler=/^(casino|die|cubes|pins|twins)$/.test(kit);
 const ceramic=/^(glaze|bamboo|ivory|bone|pottery|mosaic|clover|cocoa)$/.test(kit);
 const wood=/^(seed|mill|wall|fort|link|wedge|chess|quarto|temple|horse|queen|pole|column|towers)$/.test(kit);
 const stiffness=glass?1.36:ceramic?1.22:wood?.94:felt?.71:1;
 const skid='skid-'+p.id,echo='settle-'+p.id;
 if(bus)bus.define(echo,[{src:'noise',cut:paper?2980:hard?3250:1250,cutTo:480,dur:paper?.052:.021,gain:.067,a:.002},
 {f:hz*(round?1.23:.84),to:hz*.79,dur:Math.max(.026,p.tail*.00054),gain:paper?.011:.065}]);
 const swish='return-'+p.id;
 function addGrain(body){
   const tail=p.tail*.001;
   if(glass||ceramic)body.push({f:hz*1.56,to:hz*1.54,at:.008,dur:tail*1.16,a:.001,gain:.033});
   if(wood)body.push({src:'noise',cut:hz*2.4,cutTo:hz*.67,q:1.1,dur:.039,a:.001,gain:.055,at:.004});
   if(tumbler)body.push({f:hz*.77,to:hz*.62,dur:.024,a:.001,gain:.027,rep:2,at:.048,gap:.033,fall:.5});
   if(felt)body.push({src:'noise',cut:2100,cutTo:450,dur:.078,a:.011,gain:.036});
   bus.define(skid,[{src:'noise',cut:Math.min(6200,hz*(paper?4.6:2.4)),cutTo:hz*.62,a:.009,dur:.067,gain:.082},
     {f:hz*.55,to:hz*.48,a:.002,dur:.023,gain:round?.033:.009,rep:round?3:1,fall:.63,gap:.02}]);
   bus.define(swish,[{src:'noise',cut:paper?4100:1520,cutTo:390,a:.018,dur:.091,gain:.049}])
 }
 function faceFor(s){
   const cell=s.el,face=s.art?.isConnected?s.art:cell;
   if(cell.closest('.back,.card-back,[aria-hidden=true],.curtain,[data-hidden=true]'))return;
   for(const candidate of [face,cell]){
     for(const pseudo of [null,'::before','::after']){
       const css=getComputedStyle(candidate,pseudo);
       if(css.opacity==='0'||pseudo&&css.content==='none')continue;
       if(!css.backgroundImage.includes('url(')||css.visibility==='hidden')continue;
       const r=candidate.getBoundingClientRect();
       if(!r.width||!r.height||r.width/r.height>2.2||r.height/r.width>3)continue;
       const sprite=css.backgroundSize.includes('%')&&parseFloat(css.backgroundSize)>110;
       Object.assign(s.trace.style,{backgroundImage:css.backgroundImage,backgroundRepeat:'no-repeat',
         backgroundPosition:sprite?css.backgroundPosition:'center',backgroundSize:sprite?css.backgroundSize:'contain',
         borderRadius:css.borderRadius});
       const rank=cell.querySelector('.card-rank');
       if(rank&&getComputedStyle(rank).visibility==='visible'&&rank.getClientRects().length&&rank.innerText.length<=3){
         s.trace.textContent=rank.innerText;s.trace.classList.add('ranked')
       }
       return
     }
   }
 }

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
   // Separate short pickup, rolling contact and longer board resonance.
   if(round)body.push({f:hz*.57,to:hz*.52,dur:.042,gain:.047,at:.045,rep:2,fall:.48,gap:.04});
   if(paper)body.push({src:'noise',cut:3900,cutTo:850,at:.032,dur:.059,gain:.071});
   if(hard)body.push({f:hz*1.8,to:hz*1.77,dur:.112,a:.002,gain:.025});
   bus.define(lift,[{src:'noise',cut:paper?3600:hard?2200:1350,cutTo:paper?7100:850,dur:paper?.067:.024,a:.003,gain:.15},
     {f:hz*.85,to:hz*(paper?1.25:1),dur:.042,gain:paper?.02:.054}]);
   // The striking object and the board resonate at different pitches.
   const boardPitch=hz/(1.5+p.partial*.45);
   // High-frequency edge contact is short on felt, double on a rigid die.
   if(tumbler||wood||ceramic||glass)body.push({
     src:'noise',cut:Math.min(7900,hz*(glass?5.3:ceramic?4:2.4)),cutTo:hz*.68,
     dur:wood?.038:.015,a:.001,gain:felt?.023:.043,at:.012,
     rep:tumbler?2:1,gap:.025,fall:.41
   });
   const resonance=Math.min(.15,decay*.8+.02);
   body.push({f:boardPitch,to:boardPitch*.93,at:.009,dur:resonance,gain:paper?.018:round?.036:.043});
   if(p.id===1||p.id===45||[66,67,68].includes(p.id))
     body.push({f:hz*1.21,to:hz*.83,at:.055,dur:.034,gain:.032,rep:2,fall:.62,gap:.032});
   if(p.id===13||p.id===110||p.id===118)
     body.push({src:'noise',cut:hz*2.1,cutTo:490,dur:.02,gain:.075,at:.06,rep:3,gap:.043,fall:.52});
   if(p.id===49)bus.define('spider-edges',[
     {src:'noise',cut:3850,cutTo:980,dur:.046,a:.004,gain:.18,q:.7,rep:2,gap:.024,fall:.56},
     {f:370,to:195,a:.002,dur:.049,gain:.093}
   ]);
   addGrain(body);bus.define(contact,body);
   if(p.id!==51)window.tableResonance?.install(bus,p,contact);
   bus.define(drag,[{src:'noise',cut:paper?4800:hz*1.9,cutTo:paper?2400:hz*.7,dur:.068,gain:.15,a:.012,q:.76},
    {f:hz*.72,to:hz*.64,dur:.051,gain:.019}]);
 }
 // Precision confirmation dispatches a click without a second board pointerup.
 // Anchor the sound and transient ring at the restored cell, even on redraw.
 document.addEventListener('table-precision-place',e=>{
   const cell=e.target;
   if(!cell.closest(scope)||cell.disabled||cell.closest('[inert],[aria-disabled=true]'))return;
   const r=cell.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   if(p.id!==106)impact(material(cell),x,.24,.014);
   bus?.cue(contact,{gain:Math.min(.52,weight()*.39),rate:Math.pow(stiffness/inertia,.12),pan:pan(x)});
   if(calm.matches||x<0||y<0||x>innerWidth||y>innerHeight)return;
   const mark=document.createElement('i');
   mark.setAttribute('aria-hidden','true');
   const size=Math.max(16,Math.min(48,r.width,r.height));
   Object.assign(mark.style,{pointerEvents:'none',position:'fixed',zIndex:99993,
     left:x-size/2+'px',top:y-size/2+'px',width:size+'px',height:size+'px',
     boxSizing:'border-box',borderRadius:round?'50%':'24%',border:'2px solid #ffe1a0',
     boxShadow:'0 1px 4px #48240488,inset 0 1px 2px #fff8'});
   (document.fullscreenElement||document.body).append(mark);
   const flash=mark.animate([{scale:'.82',opacity:.9},{scale:'1.06',opacity:1,offset:.25},{scale:'1.42',opacity:0}],
     {duration:Math.round(215*inertia+60),easing:'ease-out'});
   flash.onfinish=flash.oncancel=()=>mark.remove();
   setTimeout(()=>mark.remove(),520);
 });
 // A press on a banknote and a die on the same table should sound different.
 // Voices are created on first use, never while painting the board.
 const surfaces={
   paper:[.54,4100,.062,.035,.026],felt:[.39,1200,.072,.03,.036],
   wood:[.79,2100,.032,.078,.031],stone:[1.2,4300,.016,.103,.024],
   ceramic:[1.47,5500,.013,.148,.042],metal:[1.76,6800,.011,.21,.04],
   dice:[1.04,3500,.018,.061,.038],glass:[1.6,6100,.012,.165,.047]
 };
 const finishSound={w:'wood',i:'paper',d:'dice',s:'stone',g:'glass',c:'ceramic',b:'felt',r:'wood',p:'paper',u:'felt',l:'metal',m:'metal',h:'wood',f:'felt',k:'wood'};
 const arenaKind=({29:'felt',30:'stone',31:'wood',32:'felt',33:'wood',34:'felt',
   35:'metal',36:'stone',37:'felt',38:'wood',39:'ceramic',40:'metal',41:'glass',42:'metal',43:'metal',44:'metal'})[p.id];
 const material=el=>{
   if(p.id===51)return;
   if(el.matches('canvas'))return arenaKind;
   if(p.id===95&&el.matches('.lamp'))return 'wood';
   if(el.matches('.roll-pick,.vegas-die,.die,.roll,[data-roll],[data-cube]')||el.querySelector('[data-cube]')&&!el.matches('.casino'))return 'dice';
   if(el.matches('.casino,.garden-bag'))return 'felt';
   if(el.matches('.heap-choice'))return p.id===66?'glass':p.id===67?'stone':'metal';
   if(el.matches('.garden-token,.garden-hole,.koma-face,.black-king,.white-king'))return 'wood';
   if(el.matches('.playing,.playing-card,.card-back,.hand-card,.ww-card,.hana-card,.vegas-bill'))return 'paper';
   if(el.matches('.mah-tile,.ivory-piece,.domino,.glaze,[data-part="tile"]')||el.querySelector('.mah-tile,.ivory-piece,.domino'))return 'ceramic';
   if(el.matches('.chip,.coin,.coin-relief,.vegas-chip,.bet-chip')||el.querySelector('.chip,.coin,.bet-chip'))return 'metal';
   if(el.matches('.gem,.glass-hit,.cut-gem'))return 'glass';
   if(!el.matches('.piece,.move,.cell,.sculpt-cell,.legal,.movable'))return;
   return [10,15,50].includes(p.id)?'stone':[6,8,16,17,18,52,53,106].includes(p.id)?'wood':
     paper?'paper':glass?'glass':ceramic?'ceramic':wood?'wood':felt?'felt':round?'stone':finishSound[p.finish]
 };
 let strikes=0;
 function impact(kind,x,power=.28,delay=0){
   if(!bus||!Object.hasOwn(surfaces,kind)||document.hidden)return;
   const name='seat-'+kind+'-'+p.id;
   if(!bus.voices[name]){
     const [pitch,cut,friction,ring,gap]=surfaces[kind];
     const tone=Math.max(120,Math.min(2800,hz*pitch/Math.pow(stock.heft,.17)));
     const soft=kind==='paper'||kind==='felt';
     const recipe=[
       {src:'noise',cut,cutTo:cut*.21,dur:friction,a:soft?.009:.001,gain:.15},
       {f:tone,to:tone*.96,dur:ring,gain:soft?.019:.094,a:.002},
       {f:tone*(kind==='metal'?2.69:1.52),to:tone*1.49,dur:ring*.66,at:.003,gain:soft?.008:.032},
       {src:'noise',cut:cut*.61,cutTo:540,at:gap,dur:friction*.8,a:.002,gain:soft?.075:.042}
     ];
     if(kind==='dice'||kind==='metal')recipe.push({f:tone*.87,to:tone*.72,at:gap,dur:.03,gain:.053,rep:2,gap:gap*.67,fall:.48});
     if(stock.family==='wood'||stock.family==='stone'){
       recipe.push({f:tone*.53,to:tone*.47,dur:.044*loadFactor,at:.009,gain:.035,a:.003});
     }else if(stock.family==='chime'){
       recipe.push({f:Math.min(6800,tone*2.34),dur:.09*loadFactor,at:.005,gain:.022,a:.002});
     }else if(stock.family==='sheet'){
       recipe.push({src:'noise',cut:2600,cutTo:700,at:.023,dur:.041,gain:.034,a:.007});
     }
     bus.define(name,recipe)
   }
   // Deterministic micro-variation, independent of the game's random stream.
   const rate=[1,.978,1.027,.989,1.013][strikes++%5]*(.975+Math.min(.055,power*.11));
   bus.cue(name,{gain:Math.min(.5,power*weight()),delay,rate,pan:pan(x)})
 }
 window.tableArrival=impact;
 let current,travelAt=0;
 // Select on the same hit plane throughout a press. Rebound only the artwork.
 function settle(s,valid){
   if(calm.matches||!s.art?.isConnected)return;
   s.art.animate(landingFrames(s,valid),{
     composite:'add',duration:valid?rebound*weight()*(1+elasticity+.2*s.velocity):Math.round(96+32*inertia),
     easing:'linear'
   });
 }
 function drift(s,e){
   if(calm.matches||!s.art||!s.el.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   const x=Math.min(1,Math.max(-1,(e.clientX-s.startX)/30));
   const y=Math.min(1,Math.max(-1,(e.clientY-s.startY)/30));
   const grip=({felt:.63,paper:1.12,stone:.72,glass:1.18,metal:.8,dice:1.06})[s.material]||1;
   s.dx=x*(paper?5:3)*grip/inertia;s.dy=y*3*grip/inertia;s.tilt=x*p.flex*.52*grip/inertia;
   const frame={translate:s.dx+'px '+s.dy+'px',rotate:s.tilt+'deg'};
   s.follow?.cancel();
   s.follow=s.art.animate([s.previous||{translate:'0px 0px',rotate:'0deg'},frame],
     {duration:glide*weight(),composite:'add',fill:'forwards',easing:'ease-out'});
   s.previous=frame;
 }
 const pan=x=>Math.max(-.65,Math.min(.65,(x/innerWidth-.5)*1.3));
 // A quantity preview may replace the heap before release.
 function followHeap(s){
   if(s.el.isConnected)return;
   if(s.heap==null&&s.pile==null)return;
   const replacement=s.pile!=null?document.querySelectorAll('#surface .speed-pile .pile-top')[s.pile]:document.querySelectorAll('#surface .heap-choice')[s.heap];
   if(!replacement||replacement.disabled)return;
   s.el.removeAttribute('data-grip');
   s.follow?.cancel();s.follow=null;
   s.el=replacement;s.el.dataset.grip='';
   s.art=replacement.querySelector('.heap-token.taking,.heap-token,.card-rank')
 }
 window.addEventListener('table-path-step',({detail})=>{
   if(current&&current.pointer===detail?.pointer&&current.el.matches('.cell')&&Number.isInteger(detail.index))current.path=detail.index;
 });
 function done(e){
   if(e.type==='blur'&&e.target!==window)return;
   const s=current;
   if(!s||e.pointerId!=null&&s.pointer!==e.pointerId)return;
   current=null;
   s.watch?.disconnect();
   if(s.flap){
     const flap=s.flap;
     if(e.type==='pointerup'&&!calm.matches){
       const drawn=s.el.isConnected&&s.el.contains(document.elementFromPoint(e.clientX,e.clientY));
       const flip=flap.animate([{opacity:.88,transform:'perspective(220px) rotateX(15deg) rotate(-4deg) translateY(-5px)'},
         {opacity:0,transform:drawn?'perspective(220px) translate(6px,-9px) rotateY(72deg)':'none'}],
         {duration:drawn?165:95,easing:'ease-out'});
       flip.onfinish=flip.oncancel=()=>flap.remove();
       setTimeout(()=>flap.remove(),210)
     }else flap.remove()
   }
   if(e.type==='pointerup')followHeap(s);
   s.el.removeAttribute('data-grip');
   if(e.type==='pointerup'&&s.path!=null){
     const cell=document.querySelector('#surface')?.children[s.path];
     // The direction chooser can cover the selected cell before release.
     if(cell?.matches('.cell')){
       const b=cell.getBoundingClientRect();
       if(b.width&&b.height&&e.clientX>=b.left&&e.clientX<b.right&&e.clientY>=b.top&&e.clientY<b.bottom){
         s.el=cell;s.landed=true;
       }
     }
   }
   if(s.bead){
     const bead=s.bead;
     if(s.material&&e.type==='pointerup'&&!calm.matches){
       const ring=bead.animate([{opacity:.9,scale:1},{opacity:0,scale:1.25+s.velocity*.7}],
         {duration:145+depth*6,easing:'ease-out'});
       ring.onfinish=ring.oncancel=()=>bead.remove();
       setTimeout(()=>bead.remove(),320)
     }else bead.remove()
   }
   if(s.trace){
     const el=s.trace;
     if(e.type==='pointerup'&&!calm.matches){
       const rect=s.el.getBoundingClientRect();
       const back=!s.landed&&!s.el.contains(document.elementFromPoint(e.clientX,e.clientY));
       const stop=back&&s.el.isConnected?[rect.x+rect.width/2,rect.y+rect.height/2]:[e.clientX,e.clientY];
       if(back&&e.isTrusted){
         // A returning piece slides home rather than sounding like a committed move.
         bus?.cue(swish,{gain:.19+.12*s.velocity,rate:1/Math.sqrt(inertia),pan:pan(e.clientX)});
         if(s.el.isConnected)bus?.cue(drag,{gain:paper?.13:.095,rate:.81,pan:pan(stop[0]),delay:.15})
       }
       const box=el.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
       const h=Math.min(22,(4+Math.hypot(stop[0]-x,stop[1]-y)*.09+7*s.velocity)/Math.sqrt(inertia));
       const frames=Array.from({length:13},(_,i)=>{
         const u=i/12,flight=Math.min(1,u/.75),t=flight*flight*(3-2*flight);
         const bounceHeight=back||paper?0:Math.min(3,h*.16*elasticity);
         const lift=u<=.75?4*h*flight*(1-flight):bounceHeight*Math.sin((u-.75)*Math.PI*4);
         const compression=paper?0:Math.max(0,1-Math.abs(u-.75)*12)*.06;
         return {opacity:.95*(1-u**4),left:(x+(stop[0]-x)*t-22)+'px',top:(y+(stop[1]-y)*t-lift-22)+'px',
          scale:String(1+lift*.009-compression-.16*u**5),rotate:((s.tilt||0)*(1-u)+Math.sin(Math.PI*u)*(round?16:4)*Math.sign(stop[0]-x))+'deg'}
       });
       const bounce=el.animate(frames,{duration:back?settleTime+25:settleTime,easing:'linear'});
       bounce.onfinish=bounce.oncancel=()=>el.remove();
       setTimeout(()=>el.remove(),settleTime+90)
     }else el.remove()
   }
   s.follow?.cancel();
   if(s.art&&s.piece)settle(s,e.type==='pointerup'&&s.el.contains(document.elementFromPoint(e.clientX,e.clientY)));
   if(e.type!=='pointerup'||!s.el.isConnected||!s.landed&&!s.el.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   const speed=s.velocity*Math.exp(-Math.max(0,performance.now()-s.last-28)/65);
   const held=Math.min(1,(performance.now()-s.began)/420);
   const strength=Math.min(.72,(.35+.22*speed+.08*held)*weight()*(felt?.88:1));
   if(e.pointerType==='touch'&&e.isTrusted&&s.distance>12)bus?.buzz?.(depth>=7?'heavy':'commit');
   bus?.cue(contact,{gain:strength,pan:pan(e.clientX),rate:(.98+.12*speed-.025*held)*Math.pow(stiffness,.16)/Math.pow(inertia*weight(),.17),delay:calm.matches?0:(135+depth*10)*.0004});
   if(p.id===49&&s.el.matches('.playing-card,.sol-stock')){
     const pile=s.el.closest('.stack');
     const count=pile?Math.min(6,pile.querySelectorAll('.playing-card').length):1;
     // A short flutter of card edges, bounded even in a long column.
     bus?.cue('spider-edges',{gain:.19+.025*count,rate:1.10-count*.038,pan:pan(e.clientX),delay:.038})
   }
   // Tray animations and explicit confirmations have their own arrival time.
   if(e.isTrusted&&s.material&&!s.el.matches('.roll-pick,.garden-hole,.garden-token'))impact(s.material,e.clientX,.15+speed*.12,calm.matches?0:.047);
   if(speed>.18||held>.52)bus?.cue(echo,{gain:Math.min(.32,strength*(paper?.33:.4+elasticity)),pan:pan(e.clientX),
     delay:.062+.042*inertia+.02*speed,rate:1+.13*speed-.055*held});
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
   if(el.matches('.speed-pile .pile-top')){
     // The real-time opponent can rebuild the centre while a pointer is down.
     // Follow the same pile for feedback only. Never replay the move.
     s.pile=[...document.querySelectorAll('#surface .speed-pile .pile-top')].indexOf(el);
     s.watch=new MutationObserver(()=>followHeap(s));
     s.watch.observe(document.getElementById('surface'),{childList:true,subtree:true})
   }
   if(el.matches('.heap-choice'))s.heap=[...document.querySelectorAll('#surface .heap-choice')].indexOf(el);
   s.began=performance.now();s.startX=e.clientX;s.startY=e.clientY;
   s.piece=el.matches('.cell,.piece,.move,.playing,.hand-card,.heap-choice,.movable,.glass-hit,.animal-tile,.sim-vertex,.rider,.roll,.vegas-die,.casino,.mah-tile,.garden-token,.last-face,.ivory-piece,.gem,[data-roll]')&&!el.matches('.opt-key,.primary:not(.roll),.empty:not(.legal),.card-back,.back,[draggable=true]');
   s.material=material(el);
   // A die, light or dial stays in its socket. Let the cap rock under drag
   // without lifting a second piece or changing the action's hit area.
   if((el.matches('.roll-pick,.lamp')||[13,26,45,46].includes(p.id)&&el.matches('.piece.primary,.sixball-tool'))&&e.isTrusted){
     s.pad=true;
     if(p.id===13)s.material='dice';
     if(p.id===46)s.material='wood';
   }
   if(e.isTrusted&&el.matches('.playing.back,.card-back,.sol-stock,.hana-card.back')){
     // Lift the public back only. Never clone the hand or use its text.
     bus?.cue(lift,{gain:.19,rate:1.1,pan:pan(e.clientX)});
     if(!calm.matches){
       const flap=document.createElement('i');
       flap.ariaHidden='true';flap.className='deck-lift';
       Object.assign(flap.style,{position:'fixed',left:r.left+'px',top:r.top+'px',
         width:r.width+'px',height:r.height+'px',pointerEvents:'none',zIndex:9992,
         borderRadius:'8%',boxSizing:'border-box',border:'2px solid #eed6a2',
         background:'repeating-linear-gradient(45deg,#254668 0 2px,#335a79 2px 4px)',
         boxShadow:'inset 0 0 0 2px #173758, inset 0 0 0 3px #cba66c,0 4px 6px #100a0670',
         transformOrigin:'20% 88%'});
       const back=rootBack();
       if(back)flap.style.background=back+' center/contain no-repeat';
       function rootBack(){
         const vars=getComputedStyle(document.documentElement);
         return ['--mesh-ringback','--mesh-poker-back','--ww-component-card-back'].map(name=>vars.getPropertyValue(name).trim()).find(v=>v.startsWith('url('))
       }
       (document.fullscreenElement||document.body).append(flap);
       flap.animate([{opacity:0,transform:'none'},{opacity:.88,transform:'perspective(220px) rotateX(15deg) rotate(-4deg) translateY(-5px)'}],{duration:115,fill:'forwards'});
       s.flap=flap
     }
   }else if(s.piece&&e.isTrusted)bus?.cue(lift,{gain:pickupGain,rate:1.05,pan:pan(e.clientX)});
   if(!el.matches('[draggable=true],canvas'))s.art=el.querySelector('.stone,.card-rank,.piece-art,.sculpt,.garden-token,.worker,.pawnModel,.cut-gem,.salon-accessory,.koma-face,.heap-token,.model');
   if(el.matches('canvas')&&!calm.matches){
     const bead=document.createElement('i');bead.className='contact-point';bead.ariaHidden='true';
     bead.style.left=e.clientX+'px';bead.style.top=e.clientY+'px';(document.fullscreenElement||document.body).append(bead);s.bead=bead
   }
 },{capture:true,passive:true});
 window.addEventListener('pointermove',e=>{
   const s=current;if(!s||e.pointerId!==s.pointer)return;
   const d=Math.hypot(e.clientX-s.x,e.clientY-s.y);
   if(d<4)return;
   followHeap(s);
   const now=performance.now();
   const dt=Math.max(4,now-s.last),alpha=1-Math.exp(-dt/(25*stock.grip+6*loadFactor));
   s.velocity+=(Math.min(1,d/dt)-s.velocity)*alpha;
   s.vx=(e.clientX-s.x)/Math.max(1,d);
   drift(s,e);
   s.last=now;s.x=e.clientX;s.y=e.clientY;s.distance+=d;
   const touchFace=e.pointerType==='touch'&&s.el.matches('.cell,.piece,.playing')&&
     !s.el.closest('.speed-table,.speed-hand,.heap-choice,[draggable=true],.curtain,.back,.card-back,[data-hidden=true]')&&
     (s.art||s.el.matches('[data-cast-face],.black-stone,.white-stone,.black-king,.white-king,.occupied,.garden-token,.man,.sculpt-cell'));
   if(s.piece&&!calm.matches&&s.distance>=Math.max(7,8*stock.grip*weight())&&s.el.isConnected&&(touchFace||!s.el.hasPointerCapture(e.pointerId))&&!document.querySelector('.finger-preview')){
     if(!s.trace){
       s.trace=document.createElement('i');s.trace.className='sculpt-trace';s.trace.ariaHidden='true';
       // Keep the actual face and colour when available, never reveal hidden data.
       faceFor(s);
       (document.fullscreenElement||document.body).append(s.trace)
     }
     // Offset the held face away from the fingertip. Limit inertial drag to 7px.
     const lag=Math.min(7,s.velocity*5*loadFactor);
     const offset=e.pointerType==='touch'?43:25;
     const above=s.y<offset+24?offset:-offset;
     s.trace.style.left=Math.max(0,Math.min(innerWidth-44,s.x-22-s.vx*lag))+'px';
     s.trace.style.top=Math.min(innerHeight-44,Math.max(0,s.y+above-22))+'px';
     const turn=round?(s.x-s.startX)*1.15:Math.max(-14,Math.min(14,(s.x-s.startX)*.18/inertia));
     const projected=window.tableLiftMesh?.(s.el,s.x-s.startX);
     if(projected){
       Object.assign(s.trace.style,{backgroundImage:projected,backgroundSize:'contain',backgroundRepeat:'no-repeat',backgroundPosition:'center'});
       if(s.el.matches('.garden-token')){s.trace.textContent=s.el.textContent;s.trace.classList.add('ranked')}
     }
     s.trace.style.rotate=(projected?0:turn)+'deg';
     const rise=Math.min(12,3+(s.velocity*6+1)/loadFactor);
     s.trace.style.transform='perspective(230px) rotateX('+(paper?-10:4)+'deg) rotateY('+Math.max(-13,Math.min(13,(s.x-s.startX)*.22))+'deg)';
     s.trace.style.filter='drop-shadow(1px '+rise+'px '+Math.round(rise*.68)+'px #190d086e)'
   }
   if(s.pad&&!calm.matches&&s.el.isConnected){
     const tilt=Math.max(-8,Math.min(8,(e.clientX-s.startX)*.35));
     s.rock?.cancel();
     s.rock=s.el.animate([{rotate:tilt+'deg',scale:.96},{rotate:'0deg',scale:1}],{duration:175,easing:'ease-out'});
   }
   if(s.flap){
     const dx=e.clientX-s.startX,dy=e.clientY-s.startY;
     const pull=Math.min(.42,14/Math.max(1,Math.hypot(dx,dy)));
     s.flap.style.translate=(dx*pull)+'px '+(dy*pull)+'px';
     s.flap.style.rotate=Math.max(-7,Math.min(7,dx*.18))+'deg';
   }
   if(s.bead){
     s.bead.style.left=e.clientX+'px';s.bead.style.top=e.clientY+'px';
     if(s.material){
       const length=Math.min(1,Math.hypot(s.x-s.startX,s.y-s.startY)/110);
       s.bead.style.transform='rotate('+Math.atan2(s.y-s.startY,s.x-s.startX)+'rad) scale('+(1+.28*length)+')';
       s.bead.style.borderRightColor='transparent';
       s.bead.style.boxShadow='0 0 0 1px #15222b99, inset '+(-Math.round(3+length*6))+'px 0 7px #ffd88477'
     }
   }
   if(performance.now()-travelAt>132-44*s.velocity&&s.distance>12&&(s.pad||s.flap||s.bead||s.follow||s.trace||s.el.hasPointerCapture(e.pointerId)||s.el.draggable)){
     const grain=surfaces[s.material];
     const rough=grain?Math.min(1.25,Math.max(.75,grain[1]/3600)):1;
     bus?.cue(s.velocity>.28?skid:drag,{gain:(.12+.28*s.velocity)*(s.material==='felt'?.72:1),rate:(.86+.36*s.velocity)*rough/Math.pow(inertia*stock.grip,.23),pan:pan(e.clientX)});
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
