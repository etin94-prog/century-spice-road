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
 case 'ring-stack':
   for(let j=0;j<3;j++)lathe([[.85,j*.17],[.94,j*.17+.035],[.94,j*.17+.15],[.87,j*.17+.175]],j===1?brass:base,circle(28));
   break;
 // Silhouettes use the same dimensions in the tray, in play and in flight.
 case 'camp':
   lathe([[1,0],[1,.13],[.92,.23],[.74,.28]],base,circle(22));
   slab(block(.084,.085,.02),1.73,.1,'#724322',.21,-.38,0);
   for(let i=0;i<7;i++)slab(block(.61-i*.065,.05,.02),.1,.08,base,1.82-i*.095,.27-i*.065,0);
   break;
 case 'shell-small':case 'shell-medium':case 'shell-large':{
   const height={'shell-small':1.04,'shell-medium':1.42,'shell-large':1.86}[type];
   lathe([[.96,0],[1,.08],[1,.18],[.92,.23],[.78,height-.19],[.67,height-.04],[.48,height+.04],[.28,height+.06]],base);
   lip(.98,.13);lip(.69,height-.1);
   for(const x of [-.29,.29]){
     lathe([[.15,height-.05],[.15,height+.094]],cream,circle(14),x,.22);
     lathe([[.069,height+.094],[.06,height+.104]],'#302338',circle(12),x,.25)
   }
   for(let i=0;i<['shell-small','shell-medium','shell-large'].indexOf(type)+1;i++)lip(.94-.011*i,.25+i*.081);
   break
 }
 case 'token-stack1':case 'token-stack2':case 'token-stack3':case 'token-stack4':case 'token-stack5':{
   const layers=+type.at(-1);
   for(let j=0;j<layers;j++){
     const z=j*.23,x=.038*Math.sin(j*4);
     lathe([[.92,z],[1,z+.045],[1,z+.176],[.96,z+.216],[.84,z+.23]],base,circle(32),x);
     lathe([[1.002,z+.082],[1.004,z+.115]],brass,circle(32),x)
   }
   const z=layers*.23;
   lathe([[.79,z],[.77,z+.03],[.72,z+.03],[.70,z+.01]],cream);
   lathe([[.71,z+.01],[.7,z+.027]],base);
   for(let j=0;j<8;j++)lathe([[.07,z],[.058,z+.046]],brass,circle(8),.865*Math.cos(j*PI/4),.865*Math.sin(j*PI/4));
   break
 }
 case 'quarry':
   lathe([[.73,0],[1,.16],[.98,.45],[.73,.65],[.5,.73]],base,[[1,.1],[.56,.84],[-.18,.96],[-.9,.4],[-.95,-.37],[-.21,-.79],[.78,-.66]]);
   break;
 case 'timber':
   slab(block(1,1,.13),.3,.07,'#462114');
   for(const x of [-.48,.48])for(const y of [-.48,.48])slab(block(.45,.45,.09),.22,.23,base,.29,x,y);
   break;
 case 'house':
   slab(block(.75,.57,.05),.84,.08,base);
   for(let i=0;i<11;i++)slab(block(.9,.68-i*.059,.028),.058,.05,i%3===0?'#88371b':'#bf552f',.82+i*.055);
   slab(block(.15,.05,.03),.45,.06,'#482615',0,0,.57);
   for(const x of [-.46,.46])slab(block(.12,.05,.015),.23,.07,cream,.39,x,.57);
   break;
 case 'banknote':
   slab(block(1.48,.63,.047),.045,.028,'#b59163');
   slab(block(1.48,.63,.047),.039,.016,base,.046);break;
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
 case 'ship':{
   const outline=[[-1.25,0],[-.8,-.48],[.86,-.4],[1.26,.06],[.6,.47],[-.85,.46]];
   lathe([[.8,0],[1,.31],[.89,.43]],'#92492a',outline);
   slab(block(.042,.042,.01),1.6,.03,brass,.31);
   for(let j=0;j<12;j++){
     const area=(12-j)/12;
     slab(block(.49*area,.055,.015),.106,.03,cream,.56+j*.105,-.54*area,.04);
     slab(block(.37*area,.05,.02),.082,.04,base,.56+j*.08,.43*area,-.03)
   }break
 }
 case 'temple1':case 'temple2':case 'temple3':case 'temple4':{
   const count=Number(type.slice(-1));
   for(let j=0;j<Math.min(count,3);j++){
     const size=1-j*.17,z=j*.63;
     slab(block(size,size,.08),.56,.08,j===0?'#efc993':'#fae7c9',z);
     slab(block(size+.025,size+.025,.07),.10,.05,'#fffaec',z+.54);
     for(const x of [-.32,.32])slab(block(.082,.035,.016),.26,.09,'#245779',z+.16,x,size);
     slab(block(.035,.12,.03),.31,.06,'#274463',z+.06,size,0)
   }
   if(count===4)sphere(.65,.74,1.98,'#157ec6');
   break
 }
 case 'envelope':
   slab(block(1.2,.78,.09),.19,.06,cream);
   lathe([[1,.2],[1,.28]],'#d3b07e',[[-1.1,-.73],[1.1,-.73],[0,.22]]);
   lathe([[.23,.27],[.24,.36],[.21,.4]],'#bd4035',circle(14));break;
 case 'tea':
   lathe([[.29,0],[.46,.16],[.63,.82],[.65,.87]],'#bad785');
   lathe([[.56,.86],[.57,.91]],'#764014');lip(.64,.88);
   for(let j=0;j<9;j++)sphere(.09,.085,.56+.28*Math.sin((j/8-.5)*PI),cream,.56+.29*Math.cos((j/8-.5)*PI),0);
   break;
 case 'stamp':
   slab(block(.85,.97,.04),.18,.04,cream);
   slab(block(.72,.83,.04),.1,.06,base,.17,0,0,'seal');break;
 case 'comet':
   sphere(.61,.61,.66,'#e88f49',-.49,0);
   for(const y of [-.35,0,.35])slab(block(.68,.085,.05),.28,.1,brass,.16,.49,y);
   break;
 case 'volcano':
   lathe([[1,0],[.9,.28],[.41,1.15],[.32,1.22]],'#673328',circle(10));
   lathe([[.32,1.21],[.3,1.24]],'#ff7d1f',circle(10));break;
 case 'boat':{
   const hull=[[-1.42,0],[-.8,-.49],[.54,-.53],[1.38,0],[.54,.53],[-.8,.49]];
   lathe([[.6,0],[.87,.13],[1,.54],[.87,.59],[.73,.28]],'#a25229',hull);
   for(const x of [-.54,.04,.57])slab(block(.105,.42,.05),.08,.06,cream,.48,x);
   break
 }
 case 'frog':
   sphere(.78,.51,.53);sphere(.55,.35,.84,base,0,-.47);
   for(const x of [-1,1]){
     sphere(.29,.19,.22,base,x*.65,.47);
     sphere(.17,.19,1.09,cream,x*.31,-.63);
     sphere(.098,.08,1.24,'#152321',x*.31,-.66)
   }break;
 case 'glove':
   sphere(.86,.74,.84);sphere(.42,.5,.61,base,.63,.38);
   slab(block(.54,.35,.14),.73,.14,base,0,0,.89);
   slab(block(.56,.12,.07),.76,.1,cream,0,0,1);break;
 case 'column':
   slab(block(.81,.82,.08),.21,.05,base);
   lathe([[.74,.21],[.74,.37],[.59,.43],[.5,1.81],[.74,1.88],[.74,2]],cream,circle(12));
   slab(block(.83,.83,.06),.2,.08,base,2,0,0,'seal');break;
 case 'weight':
   lathe([[.92,0],[1,.13],[.81,.88],[.62,.96],[.32,.96],[.25,1.09],[.41,1.18],[.41,1.37],[.32,1.46]],base,circle(24),0,0,'seal');break;
 case 'pottery':case 'cup':case 'bowl':case 'jug':case 'lantern':{
   const pots={
     pottery:[[.48,0],[.5,.12],[.84,.41],[.93,.84],[.77,1.19],[.4,1.47],[.48,1.64]],
     cup:[[.49,0],[.53,.14],[.78,.87],[.84,1.2]],
     bowl:[[.33,0],[.44,.12],[.88,.44],[1,.8]],
     jug:[[.51,0],[.84,.31],[.91,.88],[.78,1.3],[.34,1.58],[.32,1.87],[.41,2.02]],
     lantern:[[.44,0],[.48,.21],[.88,.41],[.93,1.2],[.46,1.56],[.48,1.7]]
   };
   const rings=pots[type], [r,z]=rings.at(-1);
   lathe(rings,base,circle(type==='lantern'?8:40));
   if(type==='lantern'){
     lathe([[.67,z],[.77,z+.09],[.4,z+.4],[.13,z+.48]],brass,circle(8));
     for(let j=0;j<8;j++)lathe([[.044,.4],[.044,1.2]],brass,circle(8),.89*Math.cos(j*PI/4),.89*Math.sin(j*PI/4))
   }else{
     lip(r,z);
     lathe([[r*.88,z+.056],[r*.8,z+.06]],'#3a211b');
     if(type==='cup'||type==='jug')for(let j=0;j<=15;j++)sphere(.102,.1,z*.47+.39*Math.sin((j/15-.5)*PI),base,.69+.48*Math.cos((j/15-.5)*PI),0)
   }break
 }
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
 const light=['#edb327','#edcf9a','#f9e5b8'].includes(tone)?'#2a1821':'#fff7d8';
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
   const cap=rings.at(-1).slice();
   // Orient the normal on the outer crest of a scalloped tile.
   if(cap.length===96)cap.push(...cap.splice(0,9));
   if(part.rings.at(-1)[0]>.01)face(cap,part.tone,true,part.face&&seal&&!die?part.rings.at(-1)[1]:0)
 }
 const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const zoom=size*.94/Math.max(right-left,bottom-top);
 ctx.translate((size-(left+right)*zoom)/2,(size-(top+bottom)*zoom)/2);ctx.scale(zoom,zoom);
 ctx.lineJoin='round';ctx.lineWidth=1.02/zoom;
 const gpu=window.tableMesh?.pieces(ctx,parts,[c,s,v,u],[(left+right)/2,(top+bottom)/2,2*zoom/size,-2*zoom/size],p.gloss,die);
 if(gpu){
   root.dataset.mesh='3d';
   for(const f of faces)if(f.stamp){
     ctx.save();ctx.beginPath();for(const pt of f.points)ctx.lineTo(pt[0],pt[1]);ctx.clip();
     ctx.translate(0,-f.stamp*u);ctx.scale(1,v);ctx.rotate(yaw*rad);
     ctx.drawImage(seal,-.68,-.68,1.36,1.36);ctx.restore()
   }
 }else{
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
 }
 if(sport)surfaceMarks(ctx,rot,sport,v,u,zoom,1);
 if(parts===models)surfaceMarks(ctx,rot,shape,v,u,zoom,profileScale);
 if(die&&!gpu)dieFaces(ctx,rot,parts[0].rings.at(-1)[1],die,parts[0].tone);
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
   if(sprites.get(key).dataset.meshKind&&g.canvas?.dataset)g.canvas.dataset.playMesh=type;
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
// Scaled height field for embossed prints. Input alpha defines the outline;
// only the visible bevel is shaded, leaving printed ranks and suit pips intact.
function stampFace(source,material,view,limit=240){
 const iw=source.naturalWidth||source.width,ih=source.naturalHeight||source.height;
 const factor=Math.min(1,limit/Math.max(iw,ih));
 const c=document.createElement('canvas'),w=c.width=Math.max(8,Math.round(iw*factor)),h=c.height=Math.max(8,Math.round(ih*factor));
 const g=c.getContext('2d',{willReadFrequently:true});
 const paper=material==='paper',thick=material==='cube',radius=Math.min(w,h);
 const pitch=Math.cos(view*rad);
 const dz=Math.max(0,Math.round(radius*(paper?.046:thick?.22:.105)*pitch));
 const top=h-dz;
 if(window.tableMesh){
   g.drawImage(source,0,0,w,h);
   if(window.tableMesh.print(g,source,material,view,p.gloss))return c;
   g.clearRect(0,0,w,h)
 }
 g.drawImage(source,0,0,w,top);
 const pixels=g.getImageData(0,0,w,h),src=pixels.data.slice(),dst=pixels.data;
 const step=Math.max(1,Math.round(radius*(paper?.008:.017))),soft=Math.min(1,.5+p.gloss);
 const alpha=(x,y)=>x<0||y<0||x>=w||y>=top?0:src[(y*w+x)*4+3]/255;
 // Walk columns down from the top so interior cutouts also get an inside wall.
 for(let x=0;x<w;x++){
   let edge=-dz-1;
   for(let y=0;y<h;y++){
     const offset=(y*w+x)*4,opacity=src[offset+3];
     if(opacity>=128)edge=y;
     if(y>edge&&y-edge<=dz){
       const row=(edge*w+x)*4,depth=(y-edge)/dz;
       const gleam=.55+.13*Math.cos(x*.075)+.10*Math.cos(depth*8);
       for(let ch=0;ch<3;ch++){
         const tone=src[row+ch]*gleam+(paper?66:9);
         dst[offset+ch]=tone+(src[offset+ch]-tone)*opacity/255
       }
       dst[offset+3]=Math.max(opacity,src[row+3]);continue
     }
     if(!opacity)continue;
     const nx=alpha(x+step,y)-alpha(x-step,y),ny=alpha(x,y+step)-alpha(x,y-step);
     const spec=(nx*.64+ny*.86)*soft;
     if(spec===0)continue;
     for(let ch=0;ch<3;ch++){
       const f=src[offset+ch];
       dst[offset+ch]=spec>0?f+(255-f)*Math.min(.72,spec*.62):f*Math.max(.5,1+spec*.44)
     }
   }
 }
 g.putImageData(pixels,0,0);
 const sheen=g.createLinearGradient(0,0,w,h*.78);
 sheen.addColorStop(0,'#fff6cf30');sheen.addColorStop(.3,'#fff7ef08');
 sheen.addColorStop(.67,'#ffffff00');sheen.addColorStop(1,'#17090622');
 g.globalCompositeOperation='source-atop';g.fillStyle=sheen;g.fillRect(0,0,w,h);
 return c
}
function projectPrint(img,material,view){
 const id=img.src+'|'+material+'|'+view;
 if(printed.has(id))return printed.get(id);
 const result=url(stampFace(img,material,view));
 if(printed.size>=96)printed.delete(printed.keys().next().value);
 printed.set(id,result);return result
}
function miniatureSpec(path){
 let m;
 if((m=path.match(/^gobble\/gobbler-p([01])-([sml])$/)))return ['shell-'+({s:'small',m:'medium',l:'large'})[m[2]],m[1]==='1'?'#d94e35':'#16839a',30];
 if((m=path.match(/^inca\/gem-(gold|turquoise|obsidian)$/)))return ['gem',({gold:'#edb334',turquoise:'#179793',obsidian:'#4c4152'})[m[1]],16];
 if((m=path.match(/^(sale\/coin|thanks\/chip|lama\/chip)(?:-(?:stack|pile)-(\d)|-(white|black))?$/))){
   const tone=m[3]?(m[3]==='black'?'#2b2736':'#e6d9bc'):m[1]==='sale/coin'?'#ba7c30':'#b73232';
   return ['token-stack'+(m[2]||1),tone,25]
 }
 if((m=path.match(/^stop\/camp-p(\d)/)))return ['camp',['#1589a2','#c64c2e','#d5a326','#76549e'][+m[1]]||'#56783e',38];
 if(path==='stop/runner-white')return ['climber','#fff2ca',36];
 if(path==='stop/summit-flag')return ['camp','#ecb13a',38];
 if(path.startsWith('schotten/stone'))return ['quarry',path.endsWith('mine')?'#188697':path.endsWith('rival')?'#b73a36':'#938472',20];
 return null
}
function applyPrint(el,record){
 const {img,path,prop}=record;
 try{
   let image;
   const spec=miniatureSpec(path);
   if(spec){
     image=board(spec[0],spec[1],Math.max(23,angle-spec[2]));
     el.dataset.formMesh=spec[0]
   }else if(el.classList.contains('pawnModel')&&el.dataset.shade&&el.dataset.height){
     const shade=el.dataset.shade==='흑'?'#553321':'#f0c78c',tall=el.dataset.height==='높';
     const contour=el.dataset.shape==='원'?circle():block(1,1,.09);
     const hollow=el.dataset.hole==='홈';
     const key='quarto:'+path+':'+angle;
     if(!printed.has(key)){
       const h=tall?2.75:1.04;
       const parts=[{tone:shade,x:0,y:0,outline:contour,rings:[[.92,0],[1,.06],[1,h-.09],[.92,h]]}];
       if(hollow){
         // Recess the centre below the top rim. The inner wall occludes the
         // floor when the camera is lowered.
         parts[0].rings.push([.44,h],[.37,h-.08],[.37,h-.56]);
         parts.push({tone:'#251609',x:0,y:0,outline:contour,rings:[[.37,h-.56],[.36,h-.55]]})
       }
       printed.set(key,url(render(parts,-12,Math.min(68,angle-17),144,null)))
     }
     image=printed.get(key);
   }else if(p.id===88&&path.includes('frog-')){
     const left=path.includes('amber'),key=path+'/'+angle;
     if(!cache.has(key))cache.set(key,url(render(solid('frog',left?'#dc8b2d':'#3d9b4e'),90,Math.max(40,angle-15),144,null)));
     image=cache.get(key)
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
 if(!el.matches('.piece,.move,.model,.pawnModel,.lineSlot,.worker,.garden-token,.salon-step,.hand-card,.playing,.cell.legal,.cell.inked-square,.cell.inlaid-letter,.cell.domino-half,.atelier-relief,.sculpt,.cut-gem,.routeCard,.bet-chip,.towerModel,.salon-accessory,.sim-vertex,.ivory-piece,.component-wall,.tower,.weight,.spindle,.ring,.bulb,.boat-art,.marker,.coin-relief')||
    /(?:slot-well|empty|board-|floor|grass|hole|blank-cell)/.test(path)||el.closest('.heap-choice')||el.matches('.heap-token,.stone'))return;
 const material=/die-|cube-|gobbler|tower-|worker-|weight-|v?wall-/.test(path)?'cube':
   /azul\/tile|\/tile-|quarto|\/station|rail-|domino|inked|letter-/.test(path)?'enamel':
   /gem-|goods-|clover|runner-|chip|coin|tent|relic/.test(path)?'token':
   p.form==='card'||/card-|cheque|contract|bid-|clan-|face-bulls/.test(path)?'paper':'tile';
 const record={img,path,prop,material};
 castRecords.set(el,record);
 applyPrint(el,record)
};
// Reproject only visible, public models. Never use the hidden value of a card.
const lifted=new Map();
window.tableLiftMesh=(cell,turn)=>{
 if(!root.dataset.mesh||cell.closest('.back,.card-back,.curtain,[data-hidden=true]'))return;
 const cube=cell.querySelector('[data-cube]')||cell.closest('[data-cube]');
 const man=cell.closest('.chess .cell:is(.ivory,.ebony)');
 let type,tone,die=0;
 if(cube&&cube.getClientRects().length){
   const [seat,value]=cube.dataset.cube.split('/').map(Number);
   type='dice';tone=['#bd233a','#1759ae','#edb327','#693e9e','#24202b'][seat];die=value;
 }else if(man){
   type='chess-'+[...man.classList].find(k=>k.startsWith('man-'))?.slice(-1);
   tone=man.classList.contains('ivory')?'#f6e0ad':'#39303b'
 }else if(p.id===106&&cell.matches('.garden-token:not(.garden-hole)')){
   type='clover';tone=+cell.dataset.tint<2?'#f4c561':'#a4d06b'
 }else if(cell.matches('.heap-choice')&&p.id>=66&&p.id<=68){
   type=['glass','gem','ring-stack'][p.id-66];tone=color
 }else return;
 if(!tone)return;
 const step=Math.max(-3,Math.min(3,Math.round(turn/16)));
 const key=[type,tone,die,step,angle].join('/');
 if(!lifted.has(key)){
   const pitch=man?26:Math.min(67,angle-10);
   const c=render(solid(type,tone,false),step*9,pitch,104,null,die);
   if(lifted.size>=24)lifted.delete(lifted.keys().next().value);
   lifted.set(key,url(c))
 }
 return lifted.get(key)
};
// Project printed figures with their original alpha silhouettes and colour codes.
const dieSkin=new Map();
function worldSet(){
 const picture=(file,k,material)=>{
   const apply=img=>root.style.setProperty('--mesh-'+k,projectPrint(img,material,angle));
   if(!dieSkin.has(file)){
     const img=new Image();dieSkin.set(file,img);
     img.onload=()=>apply(img);
     img.src=file==='clover-bag'?'art/clover-bag.webp':file.endsWith('.svg')?'art/editions/'+file:'art/worldwide/table/'+file+'.webp'
   }else if(dieSkin.get(file).naturalWidth)apply(dieSkin.get(file))
 };
 if(p.id===106)picture('clover-bag','bag','cube');
 if(p.id===89)for(const side of ['short','tall'])picture('second-38-glass-'+side+'.svg',side,'enamel');
 if(p.id===28)picture('back','ringback','paper');
 if(p.id===9)for(const k of ['hound','hare'])picture(k,k,'token');
 if(p.id===21)for(let i=0;i<4;i++)picture('season-'+i,'season-'+i,'paper');
 if([20,47].includes(p.id)){
   const c=document.createElement('canvas');c.width=108;c.height=142;
   const g=c.getContext('2d');g.fillStyle='#fff4d9';g.beginPath();g.roundRect(0,0,108,142,11);g.fill();
   g.strokeStyle='#ffe9b9';g.lineWidth=3;g.stroke();
   root.style.setProperty('--porcelain',url(stampFace(c,'enamel',angle)))
 }
}
const worldFaces=new Map();
window.tableWorldFace=(id,img)=>{
 if(!/^(card-back|casino-back|domino-body(-v)?|hex-red|hex-blue|die-[1-6]|ludo-pawn-\w+|checker-(dark|light)|disc-(black|white)|safe-star)$/.test(id))return;
 worldFaces.set(id,img);
 try{
   let face;
   if(id.startsWith('die-')){
     const key=id+':ww:'+angle;
     if(!printed.has(key))printed.set(key,url(render(solid('dice','#f9e5b8'),-9,angle,144,null,+id.at(-1))));
     face=printed.get(key)
   }else if(id.startsWith('ludo-pawn-')){
     const tint={jade:'#00815c',gold:'#edbc43',red:'#ad2821',blue:'#166acf'}[id.slice(10)];
     face=board('pawn',tint,Math.max(29,angle-34))
   }else if(/^(checker-|disc-)/.test(id)){
     face=board(id.startsWith('disc')?'flip':'draught',/white|light/.test(id)?'#f0dfbd':'#312733',angle)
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
 frameTable();
 liveSet();
 if(p.id<=51||p.id===89||p.id===106)worldSet();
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
 if(p.id<29||p.id>46||!face.width||!face.height)return false;
 const key=name+'/'+angle;
 if(!sceneCache.has(key)){
   let c;try{c=stampFace(face,'cube',angle,256)}catch{return false}
   if(sceneCache.size>=48)sceneCache.delete(sceneCache.keys().next().value);
   sceneCache.set(key,c)
 }
 if(sceneCache.get(key).dataset.meshKind&&g.canvas?.dataset)g.canvas.dataset.playMesh=name;
 g.drawImage(sceneCache.get(key),x-w/2,y-h/2,w,h);
 return true
};

function liveSet(){
 const make=(key,kind,tone,view=angle)=>root.style.setProperty('--live-'+key,board(kind,tone,view));
 if(p.id>=124){
   const type=['leaf','lantern','pottery','coral','rail','stamp','peak','bridge','leaf','cog','bowl','envelope','comet','tea','pearl','volcano','jug','flag','ship'][p.id-124];
   const light=['#15806a','#b53430','#944017','#ea5035','#674024','#9d553b','#469acb','#875744','#4c8539','#cb8d30','#488cc2','#efdeae','#d9672b','#bb8750','#edddd1','#794537','#4e7688','#bd2917','#125d9e'][p.id-124];
   make('bid',type,light,Math.max(34,angle-24))
 }
 if(p.id===108){
   for(let i=1;i<=4;i++)make('tower-'+i,'temple'+i,cream,Math.max(30,angle-32));
   make('worker-a','worker','#006aa6',Math.max(30,angle-30));
   make('worker-b','worker','#df4723',Math.max(30,angle-30))
 }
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
   make('paper','card','#ffeac5');make('foil','card',paint);
   const sheet=document.createElement('canvas');sheet.width=108;sheet.height=156;
   const g=sheet.getContext('2d',{willReadFrequently:true});
   const fibre=g.createLinearGradient(0,0,103,156);
   fibre.addColorStop(0,'#fffdf2');fibre.addColorStop(.63,'#faf5e7');fibre.addColorStop(1,'#ead8bc');
   g.fillStyle=fibre;g.beginPath();g.roundRect(0,0,108,156,8);g.fill();
   g.strokeStyle='#bc965a77';g.lineWidth=1.2;g.beginPath();g.roundRect(4,4,100,148,6);g.stroke();
   root.style.setProperty('--paper-face',url(stampFace(sheet,'paper',angle)))
 }
 if(p.id===52||p.id===53){
   make('fort-a','block','#0c918e');make('fort-b','block','#d74842')
 }
 if(p.id===66||p.id===67||p.id===68)make('nim',p.id===66?'glass':p.id===67?'gem':'ring-stack',color,Math.max(40,angle-14));
 if(p.id===69)make('cocoa','timber','#79371e');
 if(p.id===70||p.id===71)make('pin','pin',p.id===70?'#f7dfab':'#7eb4bf',Math.max(31,angle-39));
 if(p.id>=74&&p.id<=79||p.id===82){
   make('a',p.id===82?'soldier':'draught','#168985');
   make('b',p.id===82?'soldier':'block','#cb4337')
 }
 if(p.id===81)make('stud','coin','#f7d282');
 if(p.id===83||p.id===84){
   for(const [key,col] of [['a','#f1d49f'],['b','#343044']])make(key,p.id===83?'queen':'knight',col,Math.max(30,angle-38))
 }
 if(p.id===85)make('post','pin','#eeb95d',Math.max(30,angle-35));
 if(p.id===90)make('boat','boat','#795131',Math.max(30,angle-35));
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
        {outline,tone,rings:[[.94,.31],[.91,.37],[.85,.39]],x:0,y:0},
        {outline,tone:tone==='#a4d06b'?'#47793c':'#ab6728',rings:[[.815,.391],[.79,.4]],x:0,y:0},
        {outline,tone,rings:[[.755,.4],[.72,.416]],x:0,y:0}
       ];
       cache.set(key,url(render(parts,0,angle,160,null)))
     }
     return cache.get(key)
   };
   root.style.setProperty('--live-leaf',ticket('#a4d06b'));
   root.style.setProperty('--live-honey',ticket('#f4c561'));
 }
 if(p.id===110){
   root.style.setProperty('--bank-paper',board('banknote','#ffedc7',angle));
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


// One material recipe for each game in shelf order. Keep generated play surfaces
// independent of event regions and game state; only redraw on camera changes.
const toolsByGame=(`seed rivet die disc bead mill hex check hare go bone marble pawn point flip chess wedge wedge
flower bamboo season court suit race memory war tray ring
green pool lane dart carrom tennis pitch ice boxing diamond hockey track water dune field fair well mosaic ivory waste stock goban keys
wall fort poker flipcard memory maths high pair black bid bingo carry weights auction
heap heap heap cocoa pins twins link link disc disc cross order cross cross letter network soldier queen horse peg slide pole frog jug boat light flood gems set lamps sudoku ink scales towers square cage formula
glaze expedition summit clover herd temple property casino chips flags row quarto cheque llama rainbow cubes sequence slide cup cavern set
pond lantern pottery reef rail stamp peak bridge herb clock bowl letter comet tea pearl volcano bids signal sail`).split(/\s+/);
const kit=toolsByGame[p.id-1];
root.dataset.studio=kit;
const fabric=['poker','bingo','race','court','suit','casino','memory','cards','bid','bids','waste','stock','pair','herd','cheque','flipcard','auction','chips','black','row','high','war','season','ring','property','llama','rainbow','sequence','expedition','flags'].includes(kit);
const groove=['pins','twins','seed','heap','bead','peg','marble','pole','juk','jug','keys','weights','light','lamps'].includes(kit);
const edgeCache=new Map();
function frameTable(){
 if(!millBoard.naturalWidth)return;
 if(!edgeCache.has(angle)){
   const c=document.createElement('canvas');c.width=960;c.height=600;
   const g=c.getContext('2d'),h=2+Math.round((90-angle)*.16);
   g.drawImage(millBoard,0,0,960,600);
   const metal=g.createLinearGradient(0,0,960,600);
   ['#7c5236','#ffdaa0','#6c3d24','#ecbf79','#62311c'].forEach((k,i)=>metal.addColorStop(i*.25,k));
   const box=(d,col,w,off=0)=>{
     g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.roundRect(d,d+off,960-2*d,600-2*d-h,Math.min(42,groove?34:fabric?24:14));g.stroke()
   };
   box(9,'#180f0cc4',10,h);
   box(8,metal,3);box(12,'#170c09ab',4);
   if(fabric){g.setLineDash([7,6]);box(20,'#f5dda790',1.8);g.setLineDash([])}
   if(groove){
     for(const x of [26,934])for(const y of [105,490]){
       const radial=g.createRadialGradient(x-1,y-1,.2,x,y,5);
       radial.addColorStop(0,'#fff5c7');radial.addColorStop(.6,'#c08038');radial.addColorStop(1,'#231209');
       g.fillStyle=radial;g.beginPath();g.arc(x,y,5,0,2*Math.PI);g.fill()
     }
   }
   const shadow=g.createLinearGradient(0,0,0,600);
   shadow.addColorStop(0,'#08040a8a');shadow.addColorStop(.08,'#0000000a');shadow.addColorStop(.8,'#00000000');shadow.addColorStop(1,'#09030052');
   g.fillStyle=shadow;g.fillRect(0,0,960,600);
   // Fine engraved edge marks echo the number and type of components in this set.
   const count=({die:6,quarto:4,clover:4,cubes:6,wall:7,fort:7,chess:8,goban:9,order:6,herd:5,pins:13,twins:13,casino:6,glaze:5})[kit]||3+p.id%7;
   g.strokeStyle='#f5d49c85';g.lineWidth=1.8;
   for(let i=0;i<count;i++){
     const x=480+14*(i-(count-1)/2);
     for(const y of [11,589-h]){
       g.beginPath();g.moveTo(x-3,y);g.lineTo(x,y-3);g.lineTo(x+3,y);g.lineTo(x,y+3);g.closePath();g.stroke()
     }
   }
   if(window.tableMesh?.board(g,c,angle,p.depth,fabric,groove))root.dataset.meshBoard=String(angle);
   const pitch=angle;
   edgeCache.set(pitch,'url("'+millBoard.src+'")');
   // Decode once. Asynchronous encoding avoids stalling the first touch or camera change.
   try{
     c.toBlob(blob=>{
       if(!blob)return;
       const value='url("'+URL.createObjectURL(blob)+'")';
       edgeCache.set(pitch,value);
       if(pitch===angle)root.style.setProperty('--mill-board',value)
     },'image/webp',.89)
   }catch{}
 }
 root.style.setProperty('--mill-board',edgeCache.get(angle));
 root.style.setProperty('--studio-z',Math.max(1,Math.round(p.depth*Math.cos(angle*rad)*.85))+'px');
}

// Per-title training notes stay separate from the game's own save.
const notebook='studio-practice-v1-'+p.id;
let record={solo:0,assisted:0,streak:0,best:0,revisit:-1,lastDay:''};
try{const saved=JSON.parse(localStorage.getItem(notebook));if(saved&&typeof saved==='object')Object.assign(record,saved)}catch{}
const drawer=document.createElement('details');drawer.className='studio-practice';
drawer.innerHTML='<summary>손맛과 연습 기록</summary><label>조작 반응<select><option value="soft">가볍게</option><option value="normal">기본</option><option value="heavy">묵직하게</option></select></label><p class="mission"></p><output></output><p class="strategy"></p>';
const preference=drawer.querySelector('select');
const strengthKey='studio-pressure-v1';
try{preference.value=localStorage.getItem(strengthKey)||'normal'}catch{}
function applyStrength(){
 root.dataset.pressure=preference.value||'normal';
 window.dispatchEvent(new Event('studio-pressure'))
}
preference.onchange=()=>{applyStrength();try{localStorage.setItem(strengthKey,preference.value)}catch{}};
applyStrength();
function saveNote(){
 try{localStorage.setItem(notebook,JSON.stringify(record))}catch{}
}
const today=()=>new Date().toLocaleDateString('sv-SE');
function refreshNote(){
 drawer.querySelector('.strategy').textContent=p.tip;
 drawer.querySelector('output').textContent='도움 없이 성공 '+record.solo+'회 · 연속 '+record.streak+'회 · 최고 '+record.best+'회';
 drawer.querySelector('.mission').textContent=record.revisit>=0?'다시 볼 수 · '+(record.revisit+1)+'번째 동작':
   record.lastDay===today()?'오늘의 복습 완료 · 내일 같은 수를 기억해 보세요.':'오늘의 목표 · 시범을 보고 한 번 혼자 풀어 보세요.'
}
drawer.ontoggle=refreshNote;
menu?.insertBefore(drawer,menu.lastElementChild);
window.studioSession=Object.freeze({
 snapshot:()=>({...record}),
 flag(index){record.revisit=index;saveNote();refreshNote()},
 complete(clean){
   if(clean){record.solo++;record.streak++;record.best=Math.max(record.streak,record.best);record.lastDay=today();record.revisit=-1}
   else {record.streak=0;record.assisted++}
   saveNote();refreshNote();return record.streak
 }
});
refreshNote();

tracks();
const millBoard=new Image();
millBoard.onload=frameTable;
millBoard.src='art/table-mill/board-'+p.id+'.webp';
root.style.setProperty('--mill-piece','url("art/table-mill/piece-'+p.id+'.webp")');
seal.onload=seal.onerror=()=>{milling();refresh()};seal.src='data:image/svg+xml,'+encodeURIComponent(svg);
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-camera']});
})();
