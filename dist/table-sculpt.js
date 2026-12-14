// Orthographic ring meshes. The game keeps its own input plane and face values.
(()=>{
'use strict';
const p=window.tableRelief;
if(!p)return;
const root=document.documentElement,rad=Math.PI/180;
const shape=`seed bar dice coin glass ring hex draught pawn lens bone glass racer coin flip royal shogi shogi
card ivory card card card card card card card card
golf cue bowling dart striker tennis soccer curl glove baseball puck racer float flag flag bull glass panel ivory card card lens key
wall wall card card card card card card ivory card chip card weight card
glass glass glass chocolate pin pin bone bone coin coin block block block block block dot soldier queen knight peg ivory ring frog jug boat light hex glass gem light panel panel weight tower panel panel panel
glaze card climber clover card worker card dice chip card card column card card card dice card block cup gem card
hex lantern pottery coral rail rail peak bridge leaf cog bowl card dice dice pearl dice card card card`.split(/\s+/)[p.id-1];
const {paint,ink,motif}=window.tableInlayArt;
const brass='#e4b665',cream='#fff0cc';
const palettes={peg:'#278d88',lens:p.id===10?'#2e2932':'#d4c8b0',golf:'#ebeadf',cue:'#fff6de',bowling:'#343668',tennis:'#d6d749',soccer:'#f1eace',baseball:'#f3dfb6',pearl:'#efdfca',shogi:'#eab566',ivory:'#f3e2bd',bone:'#ecd7ae',chocolate:'#824229',leaf:'#379363',clover:'#369454',pottery:'#a4492d',rail:'#995330',cog:'#be792a'};
const color=palettes[shape]||paint, round=(x)=>Math.round(x*100)/100;
const PI=Math.PI;
const circle=(n=40)=>Array.from({length:n},(_,i)=>[Math.cos(i*2*PI/n),Math.sin(i*2*PI/n)]);
function block(w,h,r){
 return [[w-r,h-r],[-w+r,h-r],[-w+r,-h+r],[w-r,-h+r]].flatMap(([x,y],i)=>Array.from({length:6},(_,j)=>{
  const a=(i+j/5)*PI/2;return [x+Math.cos(a)*r,y+Math.sin(a)*r]
 }))
}
function petal(n,amount){return circle(96).map(([x,y],i)=>{const k=1-amount*(1+Math.cos(2*PI*n*i/96))/2;return [k*x,k*y]})}
function solid(type,base,detail=true){
 const parts=[];
 const lathe=(rings,tone=base,outline=circle(),x=0,y=0,face='')=>parts.push({rings,tone,outline,x,y,face});
 function slab(contour,height,bevel,material=base,start=0,x=0,y=0,face=''){
   lathe([[1-bevel,start],[1,start+height*.13],[1,start+height*.8],[1-bevel*.38,start+height*.94],[1-bevel,start+height]],material,contour,x,y,face)
 }
 function sphere(r,h,z,tone=base,x=0,y=0){
   lathe(Array.from({length:19},(_,i)=>[Math.max(.002,r*Math.sin(i*PI/18)),z-h*Math.cos(i*PI/18)]),tone,circle(36),x,y)
 }

 const tile=(outline,h)=>slab(outline,h,.065,base,0,0,0,'seal');
 const lip=(r,z)=>lathe([[r,z],[r+.03,z+.02],[r,z+.055]],brass);
 const mod=(p.id%5)*.015;
 switch(type){
 case 'seed':sphere(.78,.56,.59);parts[0].outline=circle(36).map(([x,y])=>[x*(1+y*.18),y*1.31]);break;
 case 'lens':sphere(1,.37,.38);break;
 case 'glass':case 'pearl':case 'golf':case 'soccer':case 'baseball':case 'cue':case 'tennis':case 'bowling':case 'dot':
  sphere(1,1,1);if(type==='bowling')for(const [x,y] of [[-.35,-.25],[.08,-.35],[-.05,.09]])sphere(.12,.035,1.93,'#161329',x,y);break;
 case 'flag':case 'wall':case 'bridge':case 'rail':case 'key':case 'bar':case 'dart':{
  const key=type==='key',wide=type==='bridge'||type==='rail';
  tile(block(wide?1.16:.54,key||type==='bar'?1.28:1,.085),key?.3:.44);
  if(wide)for(const y of [-.7,.7])slab(block(1.17,.075,.04),.14,.08,brass,.45,0,y);
  if(key)slab(block(.24,.67,.066),.38,.07,'#2b2a32',.31,.35,-.61);
  break
 }
 case 'chess-p':case 'chess-r':case 'chess-n':case 'chess-b':case 'chess-q':case 'chess-k':{
   const k=type.at(-1),z=({p:1.28,r:1.56,n:1.32,b:1.95,q:2.08,k:2.2})[k];
   lathe([[.8,0],[.89,.1],[.87,.26],[.72,.32],[.72,.43],[.53,.5],[.39,.67],[k==='r'?.46:.27,z-.21],[.48,z-.11],[.49,z],[.33,z+.06]]);
   lip(.78,.31);
   if(k==='p')sphere(.48,.48,z+.44);
   if(k==='k'){
     lathe([[.31,z],[.45,z+.16],[.47,z+.36],[.35,z+.43]]);
     slab(block(.09,.09,.02),.68,.06,brass,z+.4);
     slab(block(.34,.095,.025),.16,.05,brass,z+.71)
   }
   if(k==='r'){
     lathe([[.47,z],[.62,z+.05],[.62,z+.37],[.46,z+.38]]);
     for(let i=0;i<6;i++)slab(block(.135,.14,.02),.23,.06,base,z+.36,.5*Math.cos(i*PI/3),.5*Math.sin(i*PI/3))
   }
   if(k==='n'){
     for(let j=0;j<8;j++)sphere(.42-j*.018,.27,z+j*.135,base,.19-j*j*.009,0);
     sphere(.4,.36,z+.93,base,-.37,0);sphere(.31,.2,z+.74,base,-.75,0);
     for(const y of [-.15,.15])sphere(.085,.23,z+1.28,base,-.22,y);
     sphere(.075,.068,z+1,brass,-.5,.37)
   }
   if(k==='q'){
     lathe([[.25,z],[.39,z+.29],[.65,z+.69],[.55,z+.8]]);
     for(let i=0;i<7;i++)sphere(.105,.115,z+.85,brass,.55*Math.cos(i*2*PI/7),.55*Math.sin(i*2*PI/7));
     sphere(.21,.24,z+.9)
   }
   if(k==='b'){lathe([[.29,z],[.48,z+.19],[.43,z+.45],[.26,z+.74],[.09,z+.95]]);sphere(.125,.12,z+1,brass)}
   break
 }
 case 'keycap':tile(block(.45,1.3,.056),.45);break;
 case 'card':tile(block(.75,1.07,.09),.095+mod);break;
 case 'bone':case 'ivory':tile(block(.68,1,.13),type==='bone'?.38:.61);break;
 case 'shogi':tile([[-.86,1],[-.68,-.68],[0,-1],[.68,-.68],[.86,1]],.31);break;
 case 'hex':tile(circle(6),.38+mod);break;
 case 'clover':tile(petal(4,.39),.21);break;
 case 'coral':case 'leaf':tile(petal(type==='leaf'?3:6,.22),.38);break;
 case 'cog':tile(circle(48).map(([x,y],i)=>[x,y].map(t=>t*(i%4<2?1:.78))),.42);break;
 case 'gem':case 'peak':lathe([[.25,0],[1,.59],[1,.68],[.49,1.25]],base,circle(type==='peak'?5:8),0,0,'seal');break;
 case 'dice':case 'block':case 'tower':case 'panel':case 'light':case 'glaze':case 'chocolate':
  tile(block(1,1,type==='dice'?.26:.14),({dice:1.88,block:1.18,tower:2.4,light:.68,glaze:.36,chocolate:.52})[type]||.24);
  if(type==='tower')slab(block(.66,.66,.1),.46,.06,brass,2.4);
  break;
 case 'peg':sphere(.98,.77,.78);break;
 case 'pin':case 'pawn':case 'worker':case 'soldier':case 'queen':case 'royal':case 'knight':case 'climber':case 'racer':case 'float':{
   const tall=['queen','royal','pin'].includes(type),z=tall?1.9:1.4+mod;
   lathe([[.76,0],[.86,.1],[.87,.25],[.81,.32],[.66,.38],[.59,.49],[.4,.69],[.29,z-.25],[.42,z-.15],[.46,z-.05],[.37,z]],base);
   lip(.84,.17);lip(.44,z-.12);
   if(type==='queen'){lathe([[.28,z],[.55,z+.44],[.45,z+.57]],brass,circle(8));sphere(.19,.19,z+.7)}
   else if(type==='knight'){slab(block(.34,.56,.2),.87,.16,base,z,0,-.18)}
   else {sphere(type==='pin'?.32:.48,.49,z+.42);if(type==='royal')sphere(.15,.16,z+.99,brass)}
   break
 }
 case 'frog':case 'glove':case 'boat':
   sphere(.96,.6,.61);for(const x of [-.42,.42])sphere(.31,.27,1,cream,x,-.37);break;
 case 'pottery':case 'cup':case 'bowl':case 'jug':case 'lantern':case 'column':case 'weight':
   lathe([[.54,0],[.68,.11],[.72,.21],[type==='column'?.73:.96,.69],[.88,1.06],[type==='cup'?.54:.7,1.51],[.76,1.65]],base,circle(type==='lantern'?8:40),0,0,'seal');lip(.76,1.65);break;
 default:{
   const h=({flip:.24,puck:.47,striker:.32,chip:.22,curl:.67,draught:.42,ring:.31})[type]||.28+mod;
   lathe([[.94,0],[1,.055],[1,h-.07],[.975,h-.02],[.93,h],[.78,h],[.75,h-.045]],base,circle(),0,0,'seal');
   if(detail&&type!=='flip')parts[0].rings.splice(2,0,[1,h*.41],[1,h*.50]);
   if(type==='curl'){
     parts[0].tone='#827c73';
     lathe([[.68,h],[.68,h+.04],[.56,h+.14],[.43,h+.17]],base);
     slab(block(.12,.13,.04),.26,.12,base,h+.14,-.33,0);
     slab(block(.52,.12,.095),.15,.10,base,h+.36,.055,0)
   }
 }
 }
 return parts;
}
const cache=new Map();
function lit(col,light,spec=0){
 const n=parseInt(col.slice(1),16);
 return 'rgb('+[16,8,0].map(b=>Math.max(0,Math.min(255,Math.round(((n>>b)&255)*light+spec)))).join(',')+')'
}
function spots(ctx,n,light){
 for(const k of ['','4','08','048','0268','02468','023568'][n]){
   const x=(k%3-1)*.5,y=(Math.floor(k/3)-1)*.5;
   for(const [dy,r,col] of [[.02,.178,'#ffffff52'],[-.012,.167,'#20121ca8'],[0,.15,light]]){
     ctx.beginPath();ctx.arc(x,y+dy,r,0,2*PI);ctx.fillStyle=col;ctx.fill()
   }
 }
}
function dieFaces(ctx,rot,h,n,tone){
 const other=[2,3,4,5,6,1].find(v=>v!==n&&v!==7-n);
 const third=[1,2,3,4,5,6].find(v=>![other,7-other,n,7-n].includes(v));
 const light=tone==='#edb327'||tone==='#edcf9a'?'#2a1821':'#fff7d8';
 function stamp(at,a,b,num){
   const u=a[0]-at[0],v=a[1]-at[1],w=b[0]-at[0],z=b[1]-at[1];
   if(u*z-v*w<.001)return;
   ctx.save();ctx.transform(u,v,w,z,at[0],at[1]);spots(ctx,num,light);ctx.restore()
 }
 for(const sign of [1,-1]){
   const height=h*.46;
   stamp(rot(0,sign,height),rot(sign,sign,height),rot(0,sign,height-.63),sign===1?other:7-other);
   stamp(rot(sign,0,height),rot(sign,-sign,height),rot(sign,0,height-.63),sign===1?third:7-third)
 }
 stamp(rot(0,0,h),rot(1,0,h),rot(0,1,h),n)
}
// Surface markings follow the local normals, so they rotate with the sphere.
// Only the lit hemisphere is projected; the player color remains the base.
function surfaceMarks(ctx,rot,kind,v,u,zoom,stretch){
 const h=kind==='lens'?.37:1,center=kind==='lens'?.38:1;
 function project(x,y,z){
   const norm=Math.hypot(x,y,z);
   const unit=rot(x/norm,y/norm,z/(norm*h*stretch));
   if(unit[2]<.025)return null;
   return rot(x/norm,y/norm,(center+h*z/norm)*stretch)
 }
 function dot(a,b,r,col){
   const pt=project(Math.cos(a)*Math.sin(b),Math.sin(a)*Math.sin(b),Math.cos(b));
   if(!pt)return;
   ctx.beginPath();ctx.arc(pt[0],pt[1],r,0,2*PI);ctx.fillStyle=col;ctx.fill()
 }
 function stripe(fn,tone,width,dash=false){
   ctx.beginPath();let live=false;
   for(let i=0;i<=192;i++){
     const t=2*PI*i/192,a=project(...fn(t));
     if(!a||dash&&i%4===0){live=false;continue}
     if(!live)ctx.moveTo(...a);else ctx.lineTo(...a);live=true
   }
   ctx.strokeStyle=tone;ctx.lineWidth=width;ctx.stroke()
 }
 ctx.save();ctx.lineCap='round';
 if(kind==='dot'){
   for(let j=0;j<6;j++)dot(j*PI/3,1.18,.065,'#fde6af');
 }else if(kind==='golf'){
   for(let j=1;j<16;j++){
     const b=PI*j/16,n=Math.round(Math.sin(b)*31);
     for(let k=0;k<n;k++){
       const a=(k+j*.5)*PI*2/n;
       dot(a,b,.046,'#393d4e42');dot(a+.008,b+.016,.036,'#fffffe99')
     }
   }
 }else if(kind==='tennis'||kind==='baseball'){
   for(const k of [-1,1]){
     const path=t=>[k*(.58+.43*Math.cos(2*t)),Math.cos(t),Math.sin(t)];
     stripe(path,'#38221848',.075);
     stripe(path,kind==='tennis'?'#fff9da':'#ab2821',.045,kind==='baseball')
   }
 }else if(kind==='soccer'){
   for(const z of [-1,1])for(let a=0;a<5;a++){
     const b=2*PI*(a+(z>0?.5:0))/5;
     dot(b,PI/2-z*.46,.184,'#23303e')
   }
   dot(0,.01,.203,'#172838');
   for(let j=0;j<5;j++)stripe(t=>[Math.cos(j*2*PI/5)*Math.cos(t),Math.sin(j*2*PI/5)*Math.cos(t),Math.sin(t)],'#41372b66',.012)
 }else if(kind==='cue'){
   for(let j=0;j<4;j++)dot(j*PI/2,1,.078,'#a92123')
 }else if(kind==='glass'||kind==='peg'||kind==='pearl'||kind==='lens'){
   const stone=kind==='lens',shine=stone?'#ffffee29':'#fef5df80';
   for(let k=-2;k<=2;k++)stripe(t=>[Math.cos(t),Math.sin(t),.5*Math.sin(t*2+p.id)+k*(stone?.23:.065)],shine,stone?.008:.022);
   if(!stone)for(let j=1;j<9;j++)dot(j*1.73,j*.32,.013+j*.001,'#fffde4aa')
 }
 ctx.restore()
}
function render(parts,yaw,pitch,size,seal,die=0,sport=''){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d'),c=Math.cos(yaw*rad),s=Math.sin(yaw*rad),v=Math.sin(pitch*rad),u=Math.cos(pitch*rad);
 const rot=(x,y,z)=>[x*c-y*s,(x*s+y*c)*v-z*u,(x*s+y*c)*u+z*v];
 const pts=[],faces=[];
 function face(points,tone,top=false,stamp=false){
   const [a,b,d]=points,A=b.map((x,i)=>x-a[i]),B=d.map((x,i)=>x-a[i]);
   const x=A[1]*B[2]-A[2]*B[1],y=A[2]*B[0]-A[0]*B[2],z=A[0]*B[1]-A[1]*B[0],m=Math.hypot(x,y,z);
   if(z<=1e-9)return;
   const diff=Math.max(0,(-.43*x-.57*y+.69*z)/m),glint=Math.pow(Math.max(0,(-.25*x-.31*y+.915*z)/m),28);
   const fill=lit(tone,.52+diff*.65,glint*(52+160*p.gloss));
   faces.push({points,fill,top,stamp,z:points.reduce((a,b)=>a+b[2],0)/points.length})
 }
 for(const part of parts){
   const rings=part.rings.map(([radius,h])=>part.outline.map(([x,y])=>rot(x*radius+part.x,y*radius+part.y,h)));
   for(let j=0;j<rings.length;j++){
     const line=rings[j];pts.push(...line);
     if(!j)continue;
     const low=rings[j-1];
     line.forEach((point,i)=>{const k=(i+1)%line.length;face([low[i],low[k],line[k],point],part.tone)})
   }
   const cap=rings.at(-1);
   if(part.rings.at(-1)[0]>.01)face(cap,part.tone,true,part.face&&seal&&!die?part.rings.at(-1)[1]:0)
 }
 const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const zoom=size*.94/Math.max(right-left,bottom-top);
 ctx.translate((size-(left+right)*zoom)/2,(size-(top+bottom)*zoom)/2);ctx.scale(zoom,zoom);
 ctx.lineJoin='round';ctx.lineWidth=1.02/zoom;
 faces.sort((a,b)=>a.z-b.z);
 for(const f of faces){
   ctx.beginPath();for(const a of f.points)ctx.lineTo(a[0],a[1]);ctx.closePath();
   ctx.fillStyle=ctx.strokeStyle=f.fill;ctx.fill();ctx.stroke();
   if(f.top){
     ctx.save();ctx.clip();
     if(f.stamp){ctx.save();ctx.translate(0,-f.stamp*u);ctx.scale(1,v);ctx.rotate(yaw*rad);
       ctx.drawImage(seal,-.68,-.68,1.36,1.36);ctx.restore()}
     const shine=ctx.createLinearGradient(left,top,right,bottom);
     shine.addColorStop(0,'#fff9');shine.addColorStop(.36,'#fff1');shine.addColorStop(.7,'#0000');shine.addColorStop(1,'#29120250');
     ctx.fillStyle=shine;ctx.fill();ctx.restore()
   }
 }
 if(sport)surfaceMarks(ctx,rot,sport,v,u,zoom,1);
 if(parts===models)surfaceMarks(ctx,rot,shape,v,u,zoom,profileScale);
 if(die)dieFaces(ctx,rot,parts[0].rings.at(-1)[1],die,parts[0].tone);
 return canvas;
}
const models=solid(shape,color);
const dieValue=shape==='dice'?({3:5,110:6,118:4,136:2,137:5,139:3})[p.id]||1:0;
const profileScale=1+(p.depth-5)*.018;
for(const part of models)for(const r of part.rings)r[1]*=profileScale;
const seal=new Image();

const url=canvas=>'url("'+canvas.toDataURL()+'")';
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 32 32"><g fill="none" stroke="'+(palettes[shape]?'#462a1d':ink)+'" color="'+(palettes[shape]?'#462a1d':ink)+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+motif+'</g></svg>';

function board(type,base,angle){
 const key=[type,base,angle].join('/');
 if(!cache.has(key)){
   const mesh=solid(type,base,false);
   cache.set(key,url(render(mesh,0,angle,112,null)))
 }
 return cache.get(key)
}
// Retain world coordinates, the UI's printed ball numbers, and the collision radii.
if([29,30,31,33,34,35,36,38,39].includes(p.id)){
 const sprites=new Map();
 window.tableCast=(g,type,x,y,r,tone)=>{
   if(!/^#[\da-f]{6}$/i.test(tone)||!g?.drawImage||!(r>0))return false;
   const ball=['golf','tennis','baseball','soccer'].includes(type);
   const spin=ball?Math.round((x+y)/Math.max(2,r)*2)%12:0;
   const key=type+tone+angle+':'+spin;
   if(!sprites.has(key)){
     const mesh=solid(type,tone,false);
     sprites.set(key,render(mesh,spin*30,type==='glass'?75:Math.max(60,angle),96,null,0,ball?type:''));
   }
   const size=2.1*r;
   g.drawImage(sprites.get(key),x-size/2,y-size/2,size,size);
   return true
 }
}
const menu=document.getElementById('cameraMenu');
const sample=document.createElement('button');
sample.type='button';sample.className='inspect-kit';
sample.innerHTML='<span aria-hidden="true"></span><b></b>';
sample.querySelector('b').textContent=p.label+' 입체 보기';
menu?.insertBefore(sample,menu.lastElementChild);
const plate=document.createElement('dialog');plate.className='model-case';
plate.setAttribute('aria-label',p.label+' 입체 보기');
plate.innerHTML='<div><header><strong></strong><button type="button">닫기</button></header><canvas width="400" height="400" tabindex="0"></canvas><section><p></p><small>옆으로 돌리거나 위아래로 기울여 보세요.</small><footer><button>왼쪽 회전</button><button>원위치</button><button>오른쪽 회전</button></footer></section></div>';
document.body.append(plate);
const view=plate.querySelector('canvas'),buttons=plate.querySelectorAll('button');
view.setAttribute('aria-label',p.label+' 모형. 방향키로 회전');
plate.querySelector('strong').textContent=p.label;
plate.querySelector('p').textContent=p.tip;
let angle=75,yaw=-24,tilt=40,drag,frame;
function draw(){
 frame=0;
 if(!plate.open)return;
 const dest=view.getContext('2d');
 dest.clearRect(0,0,400,400);
 const image=render(models,yaw,tilt,400,seal.naturalWidth?seal:null,dieValue);
 dest.drawImage(image,0,0);
 view.dataset.rotation=round(yaw)+'/'+round(tilt)
}
function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
function move(dx,dy){
 yaw=(yaw+dx)%360;tilt=Math.max(10,Math.min(90,tilt+dy));redraw()
}
sample.onclick=()=>{menu.close();plate.showModal();yaw=-24;tilt=Math.min(55,angle-25);draw()};
buttons[0].onclick=()=>plate.close();
plate.onclose=()=>{drag=null;document.querySelector('#tableAngle')?.focus({preventScroll:true})};
buttons[1].onclick=()=>move(-30,0);buttons[3].onclick=()=>move(30,0);
buttons[2].onclick=()=>{tilt=40;yaw=-24;redraw()};
view.onpointerdown=e=>{if(!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 move((e.clientX-drag.x)*.87,(e.clientY-drag.y)*.49);
 drag.x=e.clientX;drag.y=e.clientY
};
view.onlostpointercapture=view.onpointercancel=()=>{drag=null};
view.onkeydown=e=>{
 const step={ArrowRight:[15,0],ArrowLeft:[-15,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];
 if(step){e.preventDefault();move(...step)}
};
// Retain the printed markings and transparent outline from each loaded component.
// Project the two faces at their actual aspect ratio. Connect silhouettes over the
// thickness, with a warm undercoat and a top bevel. Never modify text or hit areas.
const castRecords=new WeakMap();
const printed=new Map();
function projectPrint(img,material,view){
 const id=img.src+'|'+material+'|'+view;
 if(printed.has(id))return printed.get(id);
 const canvas=document.createElement('canvas');
 const s=Math.min(1,(devicePixelRatio>1?384:256)/Math.max(img.naturalWidth,img.naturalHeight));
 const w=canvas.width=Math.max(12,Math.round(img.naturalWidth*s));
 const h=canvas.height=Math.max(12,Math.round(img.naturalHeight*s));
 const ctx=canvas.getContext('2d');
 const thin=material==='paper';
 const thickness=Math.max(1,Math.round(Math.min(w,h)*(thin?.035:material==='cube'?.19:.105)*Math.cos(view*rad)));
 const height=h-thickness;
 const face=height*Math.sin((90-(90-view)*.55)*rad);
 const y=(height-face)*.5;
 for(let d=thickness;d>0;d--){
   ctx.drawImage(img,0,y+d,w,face)
 }
 ctx.globalCompositeOperation='source-atop';
 const side=ctx.createLinearGradient(0,0,w,0);
 side.addColorStop(0,'#160d09d9');side.addColorStop(.22,thin?'#b887508a':'#61351388');side.addColorStop(.86,'#261508a6');side.addColorStop(1,'#170d09cb');
 ctx.fillStyle=side;ctx.fillRect(0,0,w,h);
 ctx.globalCompositeOperation='source-over';
 ctx.drawImage(img,0,y,w,face);
 ctx.globalCompositeOperation='source-atop';
 const gloss=ctx.createLinearGradient(0,y,w*.5,y+face);
 gloss.addColorStop(0,'#fff5d54d');gloss.addColorStop(.25,'#ffffff0d');gloss.addColorStop(.56,'#ffffff00');gloss.addColorStop(1,'#230d0822');
 ctx.fillStyle=gloss;ctx.fillRect(0,0,w,h);
 const result=url(canvas);
 if(printed.size>180)printed.delete(printed.keys().next().value);
 printed.set(id,result);return result
}
function applyPrint(el,record){
 const {img,path,prop}=record;
 try{
   let image;
   if(el.classList.contains('pawnModel')&&el.dataset.shade&&el.dataset.height){
     const shade=el.dataset.shade==='흑'?'#553321':'#f0c78c',tall=el.dataset.height==='높';
     const contour=el.dataset.shape==='원'?circle():block(1,1,.09);
     const hollow=el.dataset.hole==='홈';
     const key='quarto:'+path+':'+angle;
     if(!printed.has(key)){
       const h=tall?2.75:1.04;
       const parts=[{tone:shade,x:0,y:0,outline:contour,rings:[[.92,0],[1,.06],[1,h-.09],[.92,h]]}];
       if(hollow)parts.push({tone:'#24170f',x:0,y:0,outline:circle(),rings:[[.4,h+.002],[.36,h+.03]]});
       printed.set(key,url(render(parts,-12,Math.min(68,angle-17),144,null)))
     }
     image=printed.get(key);
   }else if(/^shared\/die-ivory-[1-6]$/.test(path)){
     const key=path+':'+angle;
     if(!printed.has(key))printed.set(key,url(render(solid('dice','#edcf9a'),-10,angle,144,null,+path.at(-1))));
     image=printed.get(key)
   }else image=projectPrint(img,record.material,angle);
   el.style.setProperty(prop,image);
   el.dataset.castFace=record.material;
 }catch{
   // Local file URLs may prevent a canvas export. Restore the supplied face.
   el.style.setProperty(prop,'url("'+img.src+'")');
   delete el.dataset.castFace
 }
}
window.tableSurface=(el,img,path,prop)=>{
 if(!img.naturalWidth||!['--salon-art','--component-art','--component-domino'].includes(prop))return;
 if(!el.matches('.piece,.move,.model,.pawnModel,.lineSlot,.worker,.garden-token,.salon-step,.hand-card,.playing,.cell.legal,.cell.domino-half,.atelier-relief,.sculpt,.cut-gem,.routeCard,.bet-chip,.towerModel,.salon-accessory,.sim-vertex,.ivory-piece,.component-wall,.spindle,.ring,.bulb,.boat-art,.marker,.coin-relief')||
    /(?:slot-well|empty|board-|floor|grass|hole|blank-cell)/.test(path)||el.closest('.heap-choice')||el.matches('.heap-token,.stone'))return;
 const material=/die-|cube-|gobbler|tower-|worker-/.test(path)?'cube':p.form==='card'||/card-|cheque|contract/.test(path)?'paper':'tile';
 const record={img,path,prop,material};
 castRecords.set(el,record);
 applyPrint(el,record)
};
const worldFaces=new Map();
window.tableWorldFace=(id,img)=>{
 if(!/^(card-back|casino-back|domino-body(-v)?|hex-red|hex-blue|die-[1-6])$/.test(id))return;
 worldFaces.set(id,img);
 try{
   let face;
   if(id.startsWith('die-')){
     const key=id+':ww:'+angle;
     if(!printed.has(key))printed.set(key,url(render(solid('dice','#f9e5b8'),-9,angle,144,null,+id.at(-1))));
     face=printed.get(key)
   }else face=projectPrint(img,id.endsWith('back')?'paper':'tile',angle);
   root.style.setProperty('--ww-component-'+id,face)
 }catch{root.style.setProperty('--ww-component-'+id,'url("'+img.src+'")')}
};
window.WWComponentArt?.refreshFaces?.();
function refreshPrint(){
 for(const [id,img] of worldFaces)window.tableWorldFace(id,img);
 for(const el of document.querySelectorAll('[data-cast-face]')){
   const r=castRecords.get(el);if(r)applyPrint(el,r)
 }
}
function refresh(){
 angle=Number(root.dataset.camera)||75;
 const stamp=seal.naturalWidth?seal:null;
 root.style.setProperty('--sculpt',url(render(models,shape==='card'?0:-14,angle,190,stamp,dieValue)));
 if(p.id<=18||p.id===50||p.id===52||p.id===53||p.id>=66&&p.id<=68||p.id===85){
   const piece=({1:'seed',5:'glass',8:'draught',10:'lens',12:'glass',13:'pawn',14:'coin',15:'flip',50:'lens',66:'glass',67:'glass',68:'glass',85:'peg'})[p.id]||'coin';
   const colors=p.id===52||p.id===53?{teal:'#0c918e',red:'#d74842'}:p.id===1?{amber:'#d58624',emerald:'#27866a',sapphire:'#2462a4',turquoise:'#399eaa'}:
    p.id===13?{jade:'#00815c',gold:'#edbc43',ruby:'#ad2821',blue:'#166acf'}:
    p.id>=66?{glass:color}: {dark:'#32313a',light:'#efdfbd',red:'#c44233',blue:'#215892',gold:'#e1a224'};
   for(const [key,tone] of Object.entries(colors))root.style.setProperty('--cast-'+key,board(piece,tone,angle))
 }
 if(p.id===110){
   const palette=['#bd233a','#1759ae','#edb327','#693e9e','#24202b'];
   const cast=el=>{
     const [a,b]=el.dataset.cube.split('/').map(Number);
     if(!palette[a]||b<1||b>6)return;
     const id=[a,b,angle].join(':');
     if(!cache.has(id))cache.set(id,url(render(solid('dice',palette[a]),-12,angle,128,null,b)));
     el.style.setProperty('--cube-side',cache.get(id));el.classList.add('cast-cube')
   };
   document.querySelectorAll('[data-cube]').forEach(cast);
   if(!root.dataset.sculpt)new MutationObserver(list=>{
     for(const m of list)for(const el of m.addedNodes)if(el.nodeType===1){
       if(el.matches('[data-cube]'))cast(el);
       el.querySelectorAll('[data-cube]').forEach(cast)
     }
   }).observe(document.getElementById('table'),{childList:true,subtree:true})
 }
 root.dataset.sculpt=shape;
 liveSet();
 refreshPrint();
 if(plate.open)redraw()
}

// Game surface, rendered in the existing input coordinate system.
const decks=[
 ['walnut','#5d3522','#ae774b'],['baize','#163e36','#427465'],['slate','#233345','#526679'],
 ['cedar','#652c1c','#b86136'],['linen','#51402e','#977956'],['enamel','#193850','#287881'],
 ['leather','#3e2430','#7b3e3a'],['lacquer','#452129','#902e25'],['jade','#163f44','#327063']
];
// Shelf order. Keep layout and colour independent of the number of pieces on the board.
const stock=('041258320438101037'+
 '7111611166'+
 '812520582110522622'+
 '61100'+
 '85161661661161'+
 '0083002315816303253140583588065422512'+
 '320810461164871371330'+
 '2748032516438072613').split('');
const design=decks[Number(stock[p.id-1])||0];
const field=p.id===51?'.keys':p.id===110?'#table':p.id===50||p.id>=103?'#board':'#surface';
function milling(){
 const [material,dark,light]=design;
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 sheet.width=480;sheet.height=320;
 let seed=8323*p.id;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const stain=ctx.createRadialGradient(175,71,10,230,142,310);
 stain.addColorStop(0,light);stain.addColorStop(.72,dark);stain.addColorStop(1,'#151416');
 ctx.fillStyle=stain;ctx.fillRect(0,0,480,320);
 const timber=material==='walnut'||material==='cedar';
 if(timber){
   const knot=80+rand()*320,centre=90+rand()*140;
   for(let i=-5;i<350;i++){
     ctx.beginPath();const phase=rand()*2;
     for(let x=-6;x<=490;x+=4){
       const d=Math.hypot(x-knot,(i-centre)*3);
       ctx.lineTo(x,i+Math.sin(x*.021+i*.07+phase)*1.6+Math.cos(d/6)*6*Math.exp(-d/78))
     }
     ctx.lineWidth=.25+rand()*1.25;ctx.strokeStyle=i%3?'#230e0827':'#fff6cb22';ctx.stroke()
   }
 }
 const data=ctx.getImageData(0,0,480,320),buf=data.data;
 for(let i=0;i<buf.length;i+=4){
   const thread=material==='linen'?((i/4+Math.floor(i/1920))%2?4:-4):0;
   const shade=thread+(rand()-.5)*(material==='baize'?27:timber?12:17);
   for(let j=0;j<3;j++)buf[i+j]+=shade
 }
 ctx.putImageData(data,0,0);
 for(const [inset,line] of [[1,'#170f0cb0'],[3,'#ffd89777'],[5,'#16080688']]){
   ctx.strokeStyle=line;ctx.strokeRect(inset,inset,480-inset*2,320-inset*2)
 }
 if(seal.naturalWidth){
   ctx.globalAlpha=.19;ctx.drawImage(seal,167,87,146,146);
   ctx.globalAlpha=.58;
   for(const x of [7,451])for(const y of [7,291])ctx.drawImage(seal,x,y,22,22)
 }
 try{root.style.setProperty('--live-bed',url(sheet))}catch{return}
 root.dataset.stock=material;
}
const sceneCache=new Map();
window.tableMiniature=(g,name,face,x,y,w,h)=>{
 if(p.id<29||p.id>44||!face.width||!face.height)return false;
 const key=name+'/'+angle;
 if(!sceneCache.has(key)){
   const c=document.createElement('canvas');
   const width=c.width=Math.max(8,face.width),height=c.height=Math.max(8,face.height);
   const ctx=c.getContext('2d'),z=Math.ceil(Math.min(width,height)*Math.cos(angle*rad)*(.07+.012*p.depth));
   ctx.drawImage(face,0,z,width,height-z);
   ctx.globalCompositeOperation='source-in';
   const metal=ctx.createLinearGradient(0,0,width,0);
   metal.addColorStop(0,'#301d18');metal.addColorStop(.38,p.rim);metal.addColorStop(.46,'#cca777');metal.addColorStop(1,'#291a18');
   ctx.fillStyle=metal;ctx.fillRect(0,0,width,height);
   ctx.globalCompositeOperation='source-over';ctx.drawImage(face,0,0,width,height-z);
   if(sceneCache.size>=48)sceneCache.delete(sceneCache.keys().next().value);
   sceneCache.set(key,c)
 }
 g.drawImage(sceneCache.get(key),x-w/2,y-h/2,w,h);
 return true
};

function liveSet(){
 const make=(key,kind,tone,view=angle)=>root.style.setProperty('--live-'+key,board(kind,tone,view));
 if(p.id===2)make('rivet','peg','#e6bd7c');
 if(p.id===5||p.id===45){
   ['#eae4d8','#cf3231','#ebbe35','#2a9877','#2787be','#9457ba'].forEach((c,i)=>make('gem'+i,'glass',c))
 }
 if(p.id===7||p.id===50){
   const kind=p.id===7?'hex':'lens';
   make('a',kind,p.id===7?'#c9312c':'#292634');
   make('b',kind,p.id===7?'#235ab6':'#f8efd8')
 }
 if(p.id===16){
   for(const [side,tone] of [['ivory','#f6e0ad'],['ebony','#39303b']]){
     for(const k of 'prnbqk')make(side+'-'+k,'chess-'+k,tone,12+(angle-55)*.43)
   }
 }
 if(p.id===17||p.id===18)make('wedge','shogi','#efa855');
 if(p.id===51){
   make('white','keycap','#fff3dc');make('black','keycap','#343239')
 }
 if(p.id>=54&&p.id<=65||p.id>=19&&p.id<=28||p.id===48||p.id===49){
   make('paper','card','#ffeac5');make('foil','card',paint)
 }
 if(p.id===69)make('cocoa','chocolate','#79371e');
 if(p.id===70||p.id===71)make('pin','pin',p.id===70?'#f7dfab':'#7eb4bf',Math.max(31,angle-39));
 if(p.id>=74&&p.id<=79||p.id===82){
   make('a',p.id===82?'soldier':'draught','#168985');
   make('b',p.id===82?'soldier':'block','#cb4337')
 }
 if(p.id===81)make('stud','coin','#f7d282');
 if(p.id===83||p.id===84){
   for(const [key,col] of [['a','#f1d49f'],['b','#343044']])make(key,p.id===83?'queen':'knight',col,Math.max(30,angle-38))
 }
 if(p.id===91){make('lit','light','#ffde49');make('off','light','#354051')}
 if(p.id===92||p.id===93)['#dc6736','#42a968','#3493cf','#9353b4'].forEach((tone,i)=>make('gem'+i,p.id===92?'hex':'gem',tone));
 if(p.id===98)make('coin','coin','#edb761');
 if(p.id===106){
   const ticket=(tone)=>{
     const key='clover:'+tone+angle;
     if(!cache.has(key)){
       const outline=petal(4,.42);
       const parts=[
        {outline,tone:'#b57d32',rings:[[.94,0],[1,.06],[1,.22],[.97,.26]],x:0,y:0},
        {outline,tone:'#ffdf8f',rings:[[.98,.26],[.96,.31]],x:0,y:0},
        {outline,tone,rings:[[.87,.31],[.82,.37]],x:0,y:0}
       ];
       cache.set(key,url(render(parts,0,angle,160,null)))
     }
     return cache.get(key)
   };
   root.style.setProperty('--live-leaf',ticket('#a4d06b'));
   root.style.setProperty('--live-honey',ticket('#f4c561'));
 }
 if(p.id===110){
   for(let n=1;n<=6;n++){
     const key='venue:'+n+'/'+angle;
     if(!cache.has(key)){
       const tone=['#31577d','#246658','#81572e','#80404c','#533862','#334558'][n-1];
       const c=document.createElement('canvas');c.width=304;c.height=176;
       const ctx=c.getContext('2d');
       const stain=ctx.createLinearGradient(0,0,200,160);
       stain.addColorStop(0,tone);stain.addColorStop(.52,'#191828');stain.addColorStop(1,tone);
       ctx.fillStyle=stain;ctx.fillRect(0,0,304,176);
       ctx.lineWidth=1.5;
       for(const k of [4,8,15]){
         ctx.strokeStyle=k===15?'#f4d49661':'#f9cc81';
         ctx.beginPath();ctx.roundRect(k,k,304-2*k,176-2*k,14);ctx.stroke()
       }
       for(let i=0;i<14;i++){
         ctx.save();ctx.translate(152,88);ctx.rotate(i*Math.PI/14);
         ctx.beginPath();ctx.ellipse(0,0,49,16,0,0,Math.PI*2);ctx.strokeStyle='#efcc8024';ctx.stroke();ctx.restore()
       }
       cache.set(key,url(c))
     }
     root.style.setProperty('--venue-'+n,cache.get(key))
   }
 }
}
// Keep previous positions only for public, unambiguous pieces. Hidden hands never enter this map.
function tracks(){
 const host=document.querySelector(field);
 if(!host)return;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const selector=p.id===16?'.chess .cell:is(.ivory,.ebony)':p.id===13?'.ludo-men [class*="-pawn"]':
   p.id===106?'.garden-token':p.id===114?'.pawnModel':p.id===86?'.ivory-piece':
   [52,53,82,83,84,88].includes(p.id)?'.cell .sculpt':p.id===120?'.grid .piece':null;
 if(!selector)return;
 const keyOf=el=>{
   if(p.id===16)return (el.classList.contains('ivory')?'w':'b')+[...el.classList].find(k=>k.startsWith('man-'));
   if(p.id===114)return [el.dataset.height,el.dataset.shape,el.dataset.hole,el.dataset.shade].join('/');
   if(el.matches('.sculpt'))return el.className+el.style.getPropertyValue('--sx');
   return el.textContent.trim()||el.getAttribute('aria-label')
 };
 let last=new Map(),queued=false,frame='';
 function collect(){
   queued=false;const now=new Map(),view=innerWidth+'/'+innerHeight+'/'+root.dataset.camera+'/'+host.scrollTop;
   for(const el of host.querySelectorAll(selector)){
     const key=keyOf(el);if(!key)continue;
     const r=el.getBoundingClientRect();
     if(!r.width||!r.height)continue;
     const list=now.get(key)||[];list.push({el,x:r.x+r.width/2,y:r.y+r.height/2});now.set(key,list)
   }
   if(!calm.matches&&frame===view&&!document.body.hasAttribute('data-lesson'))for(const [k,list] of now){
     const old=last.get(k);if(!old||old.length!==list.length)continue;
     const moved=(a,b)=>a.filter(t=>!b.some(u=>Math.hypot(u.x-t.x,u.y-t.y)<2));
     const a=moved(old,list),b=moved(list,old);
     if(a.length!==1||b.length!==1)continue;
     const dx=a[0].x-b[0].x,dy=a[0].y-b[0].y,dist=Math.hypot(dx,dy);
     if(dist<8||dist>innerWidth*.8)continue;
     const piece=b[0].el;
     const duration=Math.round(115+p.depth*6+Math.min(120,dist*.6));
     const frames=[{translate:dx+'px '+dy+'px'},{translate:dx*.45+'px '+(dy*.45-p.depth)+'px',scale:1.09,offset:.48},{translate:'0 0'}];
     if(piece.matches('.cell,.piece,button')){
       // Animate the relief only where a separate painted face exists.
       if(getComputedStyle(piece,'::before').backgroundImage==='none'||!('pseudoElement' in KeyframeEffect.prototype))continue;
       new Animation(new KeyframeEffect(piece,frames,{duration,easing:'ease-out',pseudoElement:'::before',composite:'add'}),document.timeline).play()
     }else piece.animate(frames,{duration,easing:'ease-out',composite:'add'})
   }
   last=now;frame=view
 }
 new MutationObserver(records=>{
   if(queued||!records.length)return;
   queued=true;requestAnimationFrame(collect)
 }).observe(host,{subtree:true,childList:true});
 collect()
}

tracks();
const millBoard=new Image();
millBoard.onload=()=>root.style.setProperty('--mill-board','url("'+millBoard.src+'")');
millBoard.src='art/table-mill/board-'+p.id+'.webp';
root.style.setProperty('--mill-piece','url("art/table-mill/piece-'+p.id+'.webp")');
seal.onload=seal.onerror=()=>{milling();refresh()};seal.src='data:image/svg+xml,'+encodeURIComponent(svg);
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-camera']});
})();
