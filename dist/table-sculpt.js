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
const forms=new WeakMap();
function solid(type,base,detail=true){
 const mesh=makeSolid(type,base,detail);
 // Shape the original playing mesh once, including aliases such as black/lens.
 if(!forms.has(mesh)&&p.stock){
   const {edge,family}=p.stock;
   for(const part of mesh){
     part.rings=part.rings.map(([radius,z])=>[radius,z*edge]);
     if(part.open||part.rings.length>12)continue;
     // Split the vertical wall into a shallow toe and a rolled shoulder.
     const next=[part.rings[0]];
     for(const [r,z] of part.rings.slice(1)){
       const [prev,bottom]=next.at(-1),h=z-bottom;
       if(h>.075&&Math.abs(prev-r)<.035&&r>.38){
         const cut=Math.min(.024,h*.085);
         next.push([prev-cut,bottom+.12*h],[prev,bottom+.24*h],[r+.004,z-.14*h]);
       }
       next.push([r,z]);
     }
     part.rings=next;
   }
 }
 forms.set(mesh,type);
 return mesh;
}
function makeSolid(type,base,detail=true){
 const jadeKing=p.id===17&&type==='shogi~1';
 const baseRank=type.startsWith('shogi~')?(p.id===18?'KRBGSP':'KKRBGSNLP')[Number(type.split('~')[1])]:null;
 if(type.includes('~'))type=type.split('~')[0];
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
 const shades={amber:'#da8220',emerald:'#299554',sapphire:'#2147b2',turquoise:'#20beb3',black:'#302e36',white:'#f8f3df',ruby:'#be2834',gold:'#ecc041',teal:'#239f96',redhex:'#bb3028',bluehex:'#1c6cca',sharp:'#2a2225',off:'#393943',amberfrog:'#dba131',promoted:'#b93e29',first:cream};
 const alias={amber:'seed',emerald:'seed',sapphire:'seed',turquoise:'seed',black:'lens',white:'lens',ruby:'draught',gold:'draught',teal:'draught',redhex:'hex',bluehex:'hex',square:'panel',sharp:'keycap',off:'light',amberfrog:'frog',promoted:'shogi',marker:'peg',first:'glaze',ink:'block',disc:'coin',talljug:'jug'};
 if(type==='promoted'){
   const bevel=[[-.86,1],[-.68,-.68],[0,-1],[.68,-.68],[.86,1]];
   lathe([[.90,0],[1,.055],[1,.22],[.93,.3]],'#bd7638',bevel);
   lathe([[.93,.30],[.89,.324],[.84,.324]],'#a93429',bevel);
   lathe([[.84,.324],[.81,.34]],'#ffe2a5',bevel);
   return parts
 }
 if(type==='sharp'){
   slab(block(.34,1.05,.063),.52,.09,'#201d24');
   slab(block(.30,1.01,.052),.065,.07,'#423e45',.52);
   return parts
 }
 if(['ruby','gold','teal'].includes(type)){
   const tint=shades[type];
   lathe([[.87,0],[.98,.045],[1,.09],[.97,.15],[.97,.21],[1,.25],[.96,.32],[.90,.36],[.81,.36],[.76,.30]],tint);
   lathe([[.97,.14],[.99,.17],[.97,.20]],brass);
   lathe([[.76,.30],[.73,.315],[.69,.315]],cream);
   lathe([[.69,.315],[.61,.34],[.32,.35]],tint);
   const dots=type==='ruby'?1:2;
   for(let i=0;i<dots;i++)sphere(.098,.024,.35,cream,(2*i+1-dots)*.19);
   return parts
 }
 if(alias[type]){
   const copy=solid(alias[type],shades[type]||base,detail);
   if(p.id===1&&alias[type]==='seed'){
     const [width,tip,height]={amber:[1,.12,.92],emerald:[.94,.22,1.05],sapphire:[1.06,.07,.89],turquoise:[.98,.16,1.1]}[type];
     copy[0].outline=circle(36).map(([x,y])=>[width*x*(1+y*tip),y*1.31]);
     copy[0].rings.forEach(point=>point[1]*=height);
   }
   if(type==='talljug')for(const m of copy)for(const point of m.rings)point[1]*=1.48;
   return copy
 }
 switch(type){
 case 'seal':{
   const outline=block(.98,.98,.18);
   lathe([[.9,0],[1,.05],[1,.16],[.95,.22],[.86,.23]],base,outline);
   lathe([[.84,.23],[.82,.255],[.77,.258]],brass,outline);
   slab(block(.77,.77,.16),.04,.04,cream,.25);
   break
 }
 case 'hana-pocket':{
   const rim=block(.66,1,.09);
   lathe([[1,0],[1,.084],[.97,.12],[.86,.12],[.81,.035]],base,rim);
   lathe([[.81,.03],[.81,.044]],'#132e28',rim);
   for(const y of [-.85,.85])slab(block(.16,.019,.014),.018,.03,brass,.125,0,y);
   break
 }
 case 'lamp-socket':{
   lathe([[.84,0],[1,.1],[.97,.26],[.88,.31],[.74,.32],[.68,.18]],brass);
   lathe([[.69,.16],[.65,.23],[.5,.31],[.2,.36]],base);
   break
 }
 case 'barricade':{
   slab(block(.97,.97,.16),.21,.067,'#342632');
   for(const x of [-.59,0,.59])slab(block(.282,.88,.055),.15,.043,x===0?'#925332':base,.19,x,0);
   for(const side of [-1,1]){
     const diagonal=block(1.06,.115,.04).map(([x,y])=>[(x-y)*.707,side*(x+y)*.707]);
     slab(diagonal,.085,.032,'#edb857',side===1?.34:.42)
   }
   for(const x of [-.61,.61])for(const y of [-.61,.61])lathe([[.085,.51],[.076,.56],[.046,.575]],'#57361e',circle(16),x,y);
   break
 }
 case 'carriage':{
   slab(block(1,.57,.12),.19,.06,'#41281a');
   slab(block(.98,.53,.09),.16,.05,'#28574a',.18);
   for(const y of [-.45,.32])slab(block(.97,.049,.026),.052,.04,brass,.34,0,y);
   for(const x of [-.56,0,.56]){
     slab(block(.255,.285,.046),.06,.05,brass,.345,x,-.055);
     slab(block(.214,.244,.035),.028,.05,'#173333',.41,x,-.055)
   }
   for(const x of [-.57,.57]){
     lathe([[.135,.1],[.15,.26],[.12,.39]],'#26232c',circle(28),x,.54);
     lathe([[.065,.4],[.06,.416]],brass,circle(24),x,.54)
   }
   break
 }
 case 'leaf-recess':{
   const contour=petal(4,.39);
   lathe([[.96,0],[1,.085],[.96,.16],[.9,.19],[.83,.175],[.78,.08],[.71,.048]],'#659857',contour);
   lathe([[.72,.043],[.71,.052]],'#143e2a',contour);break
 }
 case 'pit':case 'tray':case 'bull':{
   const rect=type==='tray',o=rect?block(1,.7,.16):circle(72);
   lathe([[.92,0],[1,.08],[1,.29],[.97,.34],[.86,.34],[.81,.28],[.78,.16],[.69,.09]],base,o);
   lathe([[.71,.09],[.7,.1]],type==='pit'?'#432618':type==='tray'?'#392621':ink,o);
   if(type==='bull')for(let j=4;j>0;j--)lathe([[j*.17,.15],[j*.17,.16]],j%2?cream:'#c53c26');
   break
 }
 case 'vrail':case 'hrail':slab(block(type==='vrail'?.13:1,type==='vrail'?1:.13,.075),.27,.07);break;
 case 'draught':case 'crown':{
   const king=type==='crown';
   for(const z of king?[0,.33]:[0]){
     lathe([[.89,z],[.99,z+.044],[1,z+.085],[.97,z+.14],[.97,z+.19],[1,z+.245],
       [.98,z+.30],[.92,z+.35],[.83,z+.36],[.77,z+.30],[.69,z+.30],[.64,z+.33]],base);
     if(king)lathe([[.97,z+.14],[.989,z+.16],[.97,z+.19]],brass);
     // A separate centre insert covers the cap of the turned edge.
     lathe([[.64,z+.33],[.58,z+.354],[.5,z+.36]],base);
   }
   if(king){
     const gold='#ffca56';
     slab([[-.51,.24],[-.39,-.19],[.39,-.19],[.51,.24],[.19,.045],[0,.39],[-.19,.045]],.072,.05,gold,.7);
     slab(block(.4,.047,.02),.065,.04,gold,.7,0,-.30);
     for(const x of [-.50,0,.50])sphere(.063,.045,.754,gold,x,x===0?.41:.26);
   }
   break
 }
 case 'triangle':slab([[0,-1],[.96,.77],[-.96,.77]],.32,.1);break;
 case 'letterS':case 'letterO':case 'cross':case 'diamond':case 'star':{
   if(type==='letterO')lathe([[1,0],[1,.2],[.94,.25],[.69,.25],[.63,.19],[.63,0]],base,circle(60).map(([x,y])=>[.72*x,y]));
   else if(type==='letterS')for(let j=0;j<2;j++)for(let i=0;i<=21;i++){const a=i*PI*1.45/21-PI*.95,k=j?-1:1;sphere(.15,.13,.13,base,k*.49*Math.cos(a),k*(.42+.42*Math.sin(a)))}
   else if(type==='cross')for(const s of [-1,1])slab([[-.88,-.15],[.88,-.15],[.88,.15],[-.88,.15]].map(([x,y])=>[(x-y)*.707,s*(x+y)*.707]),.26,.05);
   else slab(type==='diamond'?circle(4):circle(10).map(([x,y],i)=>i%2?[x*.46,y*.46]:[x,y]),.23,.06,base,0);
   break
 }
 case 'bore':lathe([[.9,0],[1,.08],[1,2],[.94,2.06],[.55,2.06],[.49,2],[.49,1.48]],base);lathe([[.5,1.48],[.49,1.49]],'#331709');break;
 case 'stack':return solid('deck',base,detail);
 case 'ring':lathe([[.96,0],[1,.05],[1,.22],[.94,.28],[.6,.28],[.55,.22],[.55,0]],base);parts[0].open=true;break;
 case 'deck':case 'paper':case 'bid':case 'back':case 'season':case 'court':case 'flower':{
   const n=type==='deck'?9:1;
   for(let i=0;i<n;i++)slab(block(type==='paper'?.8:.69,1,.07),.06,.024,i%2?cream:'#d7be90',i*.064,.014*Math.sin(i));
   slab(block(.61,.91,.05),.022,.03,type==='paper'?cream:base,n*.064,0,0,'seal');
   if(type==='back'||type==='deck'){
     const z=n*.064+.024;
     slab(block(.55,.84,.04),.009,.02,brass,z);
     slab(block(.525,.81,.04),.01,.02,base,z+.01);
     const mark=petal(p.id===21?4:6,.46);
     slab(mark.map(([x,y])=>[.38*x,.38*y]),.015,.02,brass,z+.021);
     slab(circle(8).map(([x,y])=>[.11*x,.11*y]),.01,.02,cream,z+.038)
   }
   if(type==='flower'||type==='season')slab(petal(type==='season'?4:6,.46).map(([x,y])=>[.49*x,.49*y]),.045,.02,brass,.09);
   if(type==='court'||type==='bid')slab(circle(type==='court'?6:36).map(([x,y])=>[x*.38,y*.38]),.043,.07,brass,.09);
   break
 }
 case 'hare':case 'hound':case 'goat':case 'wolf':case 'turtle':case 'fish':{
   const turtle=type==='turtle',fish=type==='fish',long=type==='hare';
   sphere(.8,turtle?.44:.61,.64);sphere(fish?.48:.42,.39,turtle?.48:fish?.65:1.14,base,0,-.62);
   for(const s of [-1,1]){
     sphere(.063,.065,turtle?.68:fish?.85:1.31,ink,.21*s,-.94);
     if(fish)slab([[0,.36],[.5*s,1.26],[0,1.03]],.2,.09,base,.57);
     else for(const y of [-.4,.43])sphere(.225,.2,.21,base,s*.54,y);
     if(!turtle&&!fish){
       if(type==='wolf'||type==='goat')lathe([[.17,1.27],[.135,1.53],[.012,type==='wolf'?1.79:1.98]],type==='goat'?cream:base,circle(),.24*s,-.6);
       else sphere(.145,long?.54:.32,long?1.78:1.06,base,s*(long?.2:.41),-.54)
     }
   }
   if(turtle)slab(petal(6,.14).map(([x,y])=>[x*.59,y*.59]),.11,.15,brass,.987);
   else if(!fish){
     sphere(.18,.135,1.06,cream,0,-.97);
     sphere(.072,.064,1.12,'#292126',0,-1.135);
     if(long)for(const s of [-1,1])sphere(.07,.375,1.79,'#dc8c86',s*.2,-.65);
   }
   break
 }
 case 'pouch':lathe([[.65,0],[.89,.23],[.93,.63],[.81,1],[.36,1.38],[.52,1.67]],base,petal(11,.12));lip(.37,1.37);break;
 case 'goal':case 'station':{
   const station=type==='station';
   for(const x of [-.89,.89])slab(block(.09,station?.52:.1,.04),1,.065,base,0,x);
   slab(block(1,station?.6:.1,.06),.17,.06,station?'#a34224':base,.99);
   if(station)slab(block(.97,.63,.06),.12,.06,brass);break
 }
 case 'mallet':{
   lathe([[.93,0],[1,.056],[1,.18],[.94,.235],[.75,.25],[.63,.27],[.44,.31],[.33,.45],[.35,.58],[.44,.71],[.46,.81],[.4,.91],[.18,.98]],base,circle(48));
   lathe([[1,.06],[1,.095],[.99,.11]],'#392127');
   lathe([[.79,.246],[.77,.263],[.75,.26]],cream);
   break
 }
 case 'bat':case 'racket':{
   slab(block(.09,.72,.075),.15,.06,'#65371e',0,0,.55);
   if(type==='racket'){
     lathe([[1,0],[1,.17],[.86,.17],[.86,0]],base,circle().map(([x,y])=>[x*.61,y*.73]),0,-.69);
     parts.at(-1).open=true;
     for(let i=-3;i<=3;i++){
       const length=Math.sqrt(1-i*i/16);
       slab(block(.014,.65*length,.005),.025,.04,cream,.083,.129*i,-.69);
       slab(block(.54*length,.014,.005),.025,.04,cream,.1,0,-.69+.155*i);
     }
   }
   else slab(type==='bat'?block(.18,.69,.14):block(.63,.18,.07),.33,.07,base,0,0,-.68);
   break
 }
 case 'vehicle':return solid('racer',base,detail);
 case 'fallen':
   for(const [y,r,col] of [[.58,.24,base],[.31,.29,base],[.08,.23,base],[-.14,.16,base],[-.31,.145,'#ab2529'],[-.46,.14,cream],[-.59,.155,'#ab2529'],[-.77,.2,base]])
     sphere(r,r,.3,col,0,y);
   break;

 case 'seed':sphere(.78,.56,.59);parts[0].outline=circle(36).map(([x,y])=>[x*(1+y*.18),y*1.31]);break;
 case 'lens':
   if(p.id===6){
     lathe([[.84,0],[.97,.06],[1,.14],[.99,.29],[.95,.37],[.85,.43],[.70,.44],[.64,.39]],base);
     lathe([[.65,.39],[.59,.417],[.54,.42]],brass);
     lathe([[.54,.42],[.47,.45],[.32,.49],[.16,.50]],base);
   }else if(p.id===10||p.id===50){
     lathe([[.41,0],[.68,.055],[.84,.13],[.96,.22],[1,.29],[.99,.35],[.91,.45],[.78,.53],[.58,.60],[.34,.65],[.12,.67]],base,circle(44));
   }else sphere(1,.37,.38);
   break;
 case 'glass':case 'pearl':case 'golf':case 'soccer':case 'baseball':case 'cue':case 'tennis':case 'bowling':case 'dot':
  sphere(1,1,1);if(type==='bowling'&&detail)for(const [x,y] of [[-.35,-.25],[.08,-.35],[-.05,.09]])sphere(.12,.035,1.93,'#161329',x,y);break;
 case 'flag':{
   lathe([[.54,0],[.57,.07],[.51,.14],[.15,.18],[.095,1.84]],brass,circle(20),-.45,0);
   sphere(.13,.13,1.88,cream,-.45,0);
   for(let n=0;n<9;n++){
     const x=-.34+n*.14;
     slab(block(.08,.055,.018),.86-n*.064,.02,base,.87+n*.032,x,.14*Math.sin(n*.74));
   }
   break
 }
 case 'bar':if(p.id===87){
   slab(block(.12,1.22,.10),.25,.13,base);
   slab(block(.64,.10,.06),.12,.10,'#6d3e21',0,0,1.17);
   break
 }
 // fall through for other wooden sticks
 case 'wall':case 'bridge':case 'rail':case 'key':case 'dart':{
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
 case 'bone':case 'ivory':{
   const contour=block(.68,1,.13),ivory=type==='ivory',h=ivory?.61:.38;
   slab(contour,h*.32,.085,ivory?'#175749':'#442719');
   slab(contour,.037,.038,'#c49950',h*.32);
   slab(contour,h*.68,.068,base,h*.32+.037,0,0,'seal');
   if(!ivory){
     slab(block(.56,.016,.01),.012,.04,'#432c21',h+.039);
     sphere(.062,.034,h+.06,brass)
   }
   break
 }
 case 'shogi':{
   const rank=baseRank||'K';
   const size=jadeKing?.984:({K:1,R:.97,B:.96,G:.935,S:.915,N:.89,L:.87,P:.82})[rank]||1;
   const neck=.65+(size-.9)*.32;
   const outline=[[-.86,1],[-neck,-.68],[0,-1],[neck,-.68],[.86,1]];
   lathe([[.93,0],[1,.041],[.994,.23*size],[.966,.29*size],[.925,.32*size]],base,outline,0,0,'seal');
   break;
 }
 case 'hex':
   if(p.id===7){
     const hex=circle(6);
     lathe([[.88,0],[1,.06],[1,.26],[.93,.36],[.8,.36],[.76,.32]],base,hex);
     lathe([[.76,.32],[.72,.345],[.68,.346]],brass,hex);
     lathe([[.68,.346],[.60,.385],[.45,.397]],base,hex);
   }else tile(circle(6),.38+mod);
   break;
 case 'clover':{
   const outline=petal(4,.42);
   lathe([[.94,0],[1,.06],[1,.22],[.97,.26]],'#b57d32',outline);
   lathe([[.98,.26],[.96,.31]],'#ffdf8f',outline);
   lathe([[.94,.31],[.91,.37],[.85,.39]],base,outline);
   lathe([[.815,.391],[.79,.4]],base==='#a4d06b'?'#47793c':'#ab6728',outline);
   lathe([[.755,.4],[.72,.416]],base,outline);
   for(const sign of [-1,1])for(const side of [-1,1])
     sphere(.045,.017,.421,'#fff0b0',.41*sign,.41*side);
   break
 }
 case 'chip':case 'coin':{
   const chip=type==='chip',h=chip?.24:.19;
   lathe([[.94,0],[1,.038],[1,h-.035],[.96,h],[.83,h],[.78,h-.03]],base);
   lathe([[.8,h-.025],[.77,h+.007],[.735,h+.01]],chip?cream:brass);
   lathe([[.74,h],[.70,h+.015]],base,circle(),0,0,'seal');
   const count=chip?8:24;
   for(let i=0;i<count;i++){
     const angle=i*2*PI/count,c=Math.cos(angle),s=Math.sin(angle);
     const edge=block(chip?.084:.045,chip?.12:.018,.012).map(([x,y])=>[(x+.9)*c-y*s,(x+.9)*s+y*c]);
     slab(edge,.025,.04,chip?cream:brass,h-.011)
   }
   break
 }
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
 if(type==='racket'||type==='letterO')parts.at(-1).open=true;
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
 guard();
 const canvas=document.createElement('canvas');
 const form=forms.get(parts);
 if(form)canvas.dataset.partForm=form;canvas.width=canvas.height=size;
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

// A short blob address instead of the picture itself: every piece on the table carries it in its style, and the browser
// would read tens of kilobytes again for each of them whenever the table is drawn. The image is kept, so that the
// address is always painted at once.
// On the TV (tv=1) a new table can ask for a dozen and more new surfaces in one go: each is drawn and encoded at once
// (10-25 ms apiece), and together they froze the shared screen for a third of a second. There a frame spends at most
// about 8 ms on new surfaces; a piece past that shows its own face for a frame or two and is printed in a later frame.
const spread=/[?&]tv=1(&|$)/.test(location.search)||/\/salon\.html$/.test(location.pathname)&&/[?&]pad(=|&|$)/.test(location.search),DEFER={}; // and on the phones of that table
let spent=0,deferring=false,resetting=false;const waiting=new Map();
const guard=()=>{if(deferring&&spent>8)throw DEFER};
const charge=t=>{if(!spread)return;spent+=performance.now()-t;if(!resetting){resetting=true;requestAnimationFrame(()=>{spent=0;resetting=false;drainWaiting()})}};
function drainWaiting(){
 for(const [el,record] of [...waiting]){
   if(spent>8)break;
   waiting.delete(el);
   if(el.isConnected&&castRecords.get(el)?.get(record.prop)===record)applyPrint(el,record)
 }
 if(waiting.size&&!resetting){resetting=true;requestAnimationFrame(()=>{spent=0;resetting=false;drainWaiting()})}
}
const kept=[];
const url=canvas=>{
 guard();return encode(canvas)
};
const encode=canvas=>{
 const data=canvas.toDataURL(),raw=atob(data.slice(data.indexOf(',')+1)),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const image=new Image();image.src=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));kept.push(image);if(kept.length>400)kept.shift();
 return 'url("'+image.src+'")'
};
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 32 32"><g fill="none" stroke="'+(palettes[shape]?'#462a1d':ink)+'" color="'+(palettes[shape]?'#462a1d':ink)+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+motif+'</g></svg>';

function board(type,base,angle){
 const key=[type,base,angle].join('/');
 if(!cache.has(key)){
   const mesh=solid(type,base,false);
   cache.set(key,url(render(mesh,type==='hare'?-117:type==='hound'?117:0,angle,type==='hare'||type==='hound'?144:112,null)))
 }
 return cache.get(key)
}
// Reuse a real play mesh while keeping the scripted lesson's colour and die value.
window.tableLessonFace=value=>{
 const tones={R:'#da4036',B:'#267bd6',G:'#339953',Y:'#edb72a',K:'#282431',W:'#f9efd5'};
 const n='⚀⚁⚂⚃⚄⚅'.indexOf(value)+1;
 if(n){
   const key='film-die/'+n;
   if(!cache.has(key))cache.set(key,url(render(solid('dice',cream),-8,72,112,null,n)));
   return cache.get(key)
 }
 if(p.id===83&&value==='×')return board('barricade','#78462a',76);
 if(value==='?')return board('back','#23586b',72);
 if(!Object.hasOwn(tones,value)){
   // Keep commands and mathematical operators as text, with raised printed stock.
   if(value==='개'||value==='토끼')return board(value==='개'?'hound':'hare',value==='개'?'#955128':cream,36);
   if(value==='◎')return board('ring','#ffd978',78);
   if(value==='━'||value==='┃')return board(value==='━'?'hrail':'vrail','#ffe38a',72);
   if(value==='핀')return board('pin',cream,33);
   if(value==='♙'||value==='♟'||value==='♞'||value==='♛')return board(value==='♞'?'chess-n':value==='♛'?'chess-q':'chess-p',value==='♙'?cream:'#312e3d',28);
   const stock=p.id===17||p.id===18?'shogi':p.id===20||p.id===47?'ivory':
     /[♥♣♠♦]/.test(value)||p.form==='card'?'card':p.id===69&&value==='■'?'timber':'panel';
   return board(stock,stock==='timber'?'#784322':stock==='shogi'?'#efba7b':'#fff1ce',76)
 }
 const form=({1:'seed',2:'peg',4:'draught',5:'glass',6:'lens',7:'hex',8:'draught',9:value==='W'?'hare':'hound',10:'lens',12:'glass',13:'pawn',15:'flip',16:'chess-p',17:'shogi',18:'shogi',33:'striker',36:'curl',39:'puck',45:'glass',50:'lens',52:'lens',53:'lens',66:'glass',67:'gem',68:'ring-stack',70:'pin',71:'pin',82:'soldier',85:'peg',88:'frog',91:'light',92:'hex',93:'gem'})[p.id]||'draught';
 return board(form,tones[value],['pin','soldier','chess-p','frog','hare','hound','pawn'].includes(form)?35:66)
};
// Retain world coordinates, the UI's printed ball numbers, and the collision radii.
if([29,30,31,33,34,35,36,37,38,39].includes(p.id)){
 const sprites=new Map();
 window.tableCast=(g,type,x,y,r,tone)=>{
   if(!/^#[\da-f]{6}$/i.test(tone)||!g?.drawImage||!(r>0))return false;
   if(type==='glass'&&p.id===30&&tone.toLowerCase()==='#fff0cc')type='cue';
   if(type==='glass'&&p.id===31)type='bowling';
   if(type==='carrom-coin'&&p.id===33)type=tone==='#ac2921'?'coin':'draught';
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
const kitParts=window.tableParts[p.id-1];
const chooser=document.createElement('select');
chooser.setAttribute('aria-label','구성품 선택');
chooser.add(new Option(kitParts.board+' · 대표 모형',''));
for(const {label,kind} of kitParts.parts)chooser.add(new Option(label,kind));
plate.querySelector('section').prepend(chooser);
let chosen=models,marking=null;
function insignia(type,label){
 const c=document.createElement('canvas');c.width=c.height=180;
 const g=c.getContext('2d');
 const glyph={왕장:'王將',옥장:'玉將',비차:'飛車',각행:'角行',금장:'金將',은장:'銀將',계마:'桂馬',향차:'香車',보병:'步兵',만수:'三萬',통수:'◉',삭수:'竹',자패:'東',도라:'發',적패:'五',꽃패:'梅',광패:'光',열끗:'鳥',띠패:'帶',피패:'葉',숫자패:'5',기능패:'↻',오름더미:'↑',내림더미:'↓'}[label];
 if(!glyph)return null;
 g.fillStyle=label==='적패'?'#b12618':type.startsWith('shogi')||type.startsWith('ivory')?'#352117':'#25100c';
 g.font='bold '+(glyph.length>1?76:102)+'px serif';g.textAlign='center';g.textBaseline='middle';
 Array.from(glyph).forEach((l,i)=>g.fillText(l,90,glyph.length===1?94:50+i*82));
 return c
}
chooser.onchange=()=>{
 const type=chooser.value,title=chooser.selectedOptions[0].textContent;
 const form=type.split('~')[0];
 chosen=type?solid(form,title==='눈금표식'?'#202735':palettes[form]||paint):models;
 marking=type.includes('~')?insignia(type,title):null;
 if(marking){chosen.forEach(m=>m.face='');chosen.at(-1).face='seal'}
 plate.querySelector('strong').textContent=type?title:p.label;
 view.setAttribute('aria-label',title+' 모형. 방향키로 회전');
 draw()
};
let angle=75,yaw=-24,tilt=40,drag,frame;
function draw(){
 frame=0;
 if(!plate.open)return;
 const dest=view.getContext('2d');
 dest.clearRect(0,0,400,400);
 const kind=chooser.value||shape;
 const image=render(chosen,yaw,tilt,400,chosen===models&&seal.naturalWidth?seal:marking,kind.split('~')[0]==='dice'?(kind.endsWith('~3')?3:dieValue||5):0,chosen===models?'':kind);
 view.dataset.model=kind;
 view.dataset.geometry=String(chosen.reduce((n,m)=>n+m.rings.length*m.outline.length,0));
 view.dataset.engine=image.dataset.meshKind||'fallback';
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
 guard();
 const iw=source.naturalWidth||source.width,ih=source.naturalHeight||source.height;
 const factor=Math.min(1,limit/Math.max(iw,ih));
 const c=document.createElement('canvas'),w=c.width=Math.max(8,Math.round(iw*factor)),h=c.height=Math.max(8,Math.round(ih*factor));
 const g=c.getContext('2d',{willReadFrequently:true});
 c.dataset.partForm=material+'~'+(source.getAttribute?.('src')||'').split('/').pop().split('?')[0].slice(0,70);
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
 if(path==='shared/chip-call'||path==='shared/chip-raise')return ['chip',path.endsWith('call')?'#176358':'#a33429',4];
 if((m=path.match(/^g43\/shape-(circle|tri|square)-(red|green|violet)$/))){
   return [{circle:'ring',tri:'triangle',square:'square'}[m[1]],{red:'#aa3632',green:'#167961',violet:'#58439d'}[m[2]],4]
 }
 if(path==='g13/rock-weight')return ['weight','#d0a35b',30];
 if(path==='g11/claim-red'||path==='g11/claim-teal')return ['marker',path.endsWith('red')?'#b32e28':'#14887c',12];
 if(path==='g46/tile-inked')return ['ink','#2b3447',6];
 if(/^g48\/tower-[1-6]$/.test(path))return ['tower','#faf0cb',36];
 if(path==='g36/rod')return ['bar','#a57538',0];
 if(/^g36\/disc-\d+$/.test(path))return ['ring',['#a0383a','#d88b32','#257b78','#5262a2','#8659a0','#2b6e49'][+path.split('-')[1]%6],18];
 if(path==='g18/chocolate-poison')return ['block','#632d22',12];
 if(p.id===80&&/^g29\/letter-[so]$/.test(path))return ['letter'+path.at(-1).toUpperCase(),path.endsWith('s')?'#164464':'#882a25',4];
 if((m=path.match(/^gobble\/gobbler-p([01])-([sml])$/)))return ['shell-'+({s:'small',m:'medium',l:'large'})[m[2]],m[1]==='1'?'#d94e35':'#16839a',30];
 if((m=path.match(/^inca\/gem-(gold|turquoise|obsidian)$/)))return ['gem',({gold:'#edb334',turquoise:'#179793',obsidian:'#4c4152'})[m[1]],16];
 if((m=path.match(/^(sale\/coin|thanks\/chip|lama\/chip)(?:-(?:stack|pile)-(\d)|-(white|black))?$/))){
   const tone=m[3]?(m[3]==='black'?'#2b2736':'#e6d9bc'):m[1]==='sale/coin'?'#ba7c30':'#b73232';
   return ['token-stack'+(m[2]||1),tone,25]
 }
 if((m=path.match(/^stop\/camp-p(\d)/)))return ['camp',['#1589a2','#c64c2e','#d5a326','#76549e'][+m[1]]||'#56783e',38];
 if(path==='stop/runner-white')return ['climber','#fff2ca',36];
 if(path==='stop/summit-flag')return ['flag','#ecb13a',38];
 if(path.startsWith('schotten/stone'))return ['quarry',path.endsWith('mine')?'#188697':path.endsWith('rival')?'#b73a36':'#938472',20];
 return null
}
// A glaze has two meshes: the fired, printed foundation and its raised emblem.
// Keep the original coloured rim, denomination and accessible name untouched.
function mountRelief(path,img,material){
 const id=p.id;
 let kind,side=.52,tone='#f6df9f';
 if(id>=124&&id<=127&&/\/tile-\d$/.test(path))kind=['hex','lantern','pottery','coral'][id-124];
 if(id>=128&&id<=131&&/\/station(-bonus)?$/.test(path)){
   kind=['station','stamp','peak','bridge'][id-128];side=.29;tone=path.endsWith('bonus')?'#ffc338':'#e6ca89';
 }
 if(id>=132&&id<=135&&/\/goods-[0-3]$/.test(path)){
   kind=['leaf','cog','bowl','envelope'][id-132];
   tone=['#fbe7bd','#d6ffd1','#fff6cb','#d8eaff'][Number(path.at(-1))];side=.54;
 }
 if(id>=136&&id<=139&&path.endsWith('/bank-slot')){kind=['comet','tea','pearl','volcano'][id-136];side=.32}
 if(id>=140&&id<=142&&path.endsWith('/lot-face')){kind=['jug','flag','ship'][id-140];side=.34}

 if(!kind)return;
 const ref='mount:'+path+':'+angle;
 if(!printed.has(ref)){
   const base=stampFace(img,material,angle),g=base.getContext('2d');
   const size=Math.min(base.width,base.height)*side;
   const a=render(solid(kind,tone,false),-12,Math.max(32,angle-21),112,null);
   const center=side>.4;
   const x=center?(base.width-size)/2:base.width*.06,y=center?(base.height-size)*.44:base.height*.08;
   g.save();g.shadowColor='#1e0b06c9';g.shadowOffsetY=size*.055;g.shadowBlur=size*.07;g.drawImage(a,x,y,size,size);g.restore();
   if(printed.size>=96)printed.delete(printed.keys().next().value);
   base.dataset.partForm=kind;
   printed.set(ref,url(base))
 }
 return printed.get(ref)
}
function applyPrint(el,record){
 const {img,path,prop}=record;
 const was=deferring,started=performance.now();deferring=spread;
 try{
   let image;
   delete el.dataset.meshTone;delete el.dataset.formMesh;
   const spec=miniatureSpec(path);
   if(record.material.startsWith('pack')){
     image=projectPrint(img,record.material,angle);
     el.dataset.formMesh='deck';el.dataset.meshTone=paint
   }else if(spec){
     image=board(spec[0],spec[1],Math.max(23,angle-spec[2]));
     el.dataset.formMesh=spec[0];el.dataset.meshTone=spec[1]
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
       forms.set(parts,(hollow?'bore-':'')+(el.dataset.shape==='원'?'column':'block'));
       printed.set(key,url(render(parts,-12,Math.min(68,angle-17),144,null)))
     }
     image=printed.get(key);
   }else if(p.id===88&&path.includes('frog-')){
     const left=path.includes('amber'),key=path+'/'+angle;
     if(!cache.has(key))cache.set(key,url(render(solid(left?'amberfrog':'frog',left?'#dc8b2d':'#3d9b4e'),90,Math.max(40,angle-15),144,null)));
     image=cache.get(key)
   }else if(/^shared\/die-ivory-[1-6]$/.test(path)){
     const key=path+':'+angle;
     if(!printed.has(key))printed.set(key,url(render(solid('dice','#edcf9a'),-10,angle,144,null,+path.at(-1))));
     image=printed.get(key)
   }else image=(p.id>=124&&mountRelief(path,img,record.material))||projectPrint(img,record.material,angle);
   el.style.setProperty(prop,image);
   el.dataset.castFace=record.material;
 }catch(e){
   // Local file URLs may prevent a canvas export. Restore the supplied face. On the TV the same face waits for a frame
   // with time to spare (see spread).
   el.style.setProperty(prop,'url("'+img.src+'")');
   delete el.dataset.castFace;
   if(e===DEFER){waiting.set(el,record);if(!resetting){resetting=true;requestAnimationFrame(()=>{spent=0;resetting=false;drainWaiting()})}}
 }finally{deferring=was;charge(started)}
}
window.tableSurface=(el,img,path,prop)=>{
 if(!img.naturalWidth||!['--salon-art','--component-art','--component-domino','--component-symbol','--component-lifted','--salon-linen'].includes(prop))return;
 if(!el.matches('.piece,body[data-game="azul"] .row,body[data-game="coloretto"] .row,body[data-game="quarto"] .grid,.rack-card,.move,.model,.pawnModel,.lineSlot,.worker,.garden-token,.salon-step,.hand-card,.playing,.cell.legal,.cell.inked-square,.cell.inlaid-letter,.cell.component-domino,.cell.domino-half,.atelier-relief,.sculpt,.cut-gem,.routeCard,.bet-chip,.towerModel,.salon-accessory,.sim-vertex,.ivory-piece,.component-wall,.tower,.weight,.spindle,.ring,.bulb,.boat-art,.marker,.coin-relief,.inlay-shapes,.beam,.pan,.rock-stand,.glass-hit')||
    (/(?:slot-well|empty|board-|floor|grass|hole|blank-cell)/.test(path)&&!el.matches('.model,.peg-hole,.empty-slot'))||el.closest('.heap-choice')||el.matches('.heap-token,.stone'))return;
 const source=img;
 const edition=(path.match(/^shared\/(rail-(?:empty|p[0-3]))$/)?.[1])||(el.matches('.salon-deck')?'back':'');
 if(edition&&root.dataset.kit?.startsWith('salon-')){
   const key='art/editions/'+root.dataset.kit+'-'+edition+'.svg';
   if(!dieSkin.has(key)){const asset=new Image();dieSkin.set(key,asset);asset.src=key}
   const face=dieSkin.get(key);
   if(face.naturalWidth)img=face;
   else if(!face.complete)face.addEventListener('load',()=>{
     if(el.isConnected&&castRecords.get(el)?.get(prop)?.img===source)window.tableSurface(el,source,path,prop)
   },{once:true})
 }
 const material=el.classList.contains('salon-deck')?'pack'+Math.max(1,Math.min(7,parseInt(el.style.getPropertyValue('--stack-depth'))||1)):
   /slot-well|peg-hole|tile-slot|bank-slot/.test(path)?'socket':
   /die-|cube-|gobbler|tower-|worker-|weight-|v?wall-/.test(path)?'cube':
   /factory-disc|azul\/tile|\/tile-|quarto|\/station|rail-|domino|inked|letter-/.test(path)?'enamel':
   /gem-|goods-|clover|runner-|chip|coin|tent|relic/.test(path)?'token':
   p.form==='card'||/card-|cheque|contract|bid-|clan-|face-bulls/.test(path)?'paper':'tile';
 const record={img,path,prop,material};
 if(!castRecords.has(el))castRecords.set(el,new Map());
 castRecords.get(el).set(prop,record);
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
 }else if(p.id===8&&cell.matches('.black-stone,.white-stone,.black-king,.white-king')){
   type=cell.matches('.white-king,.black-king')?'crown':'draught';
   tone=cell.matches('.white-king,.white-stone')?'#f3e4c2':'#302934';
 }else if(p.id===12&&cell.matches('.black-stone,.white-stone')){
   type='glass';tone=cell.matches('.black-stone')?'#215892':'#c44233';
 }else if([4,6,7,10,15,50].includes(p.id)&&cell.matches('.occupied:is(.tone1,.tone2)')){
   type=({4:'draught',7:'hex',15:'flip'})[p.id]||'lens';
   const pair=({4:['#c44233','#e1a224'],7:['#c9312c','#235ab6']})[p.id]||['#282535','#fbefd1'];
   const seat=cell.matches('.tone2')?1:0;
   tone=pair[seat];
   if(p.id!==15)type=(p.id===4?['ruby','gold']:p.id===7?['redhex','bluehex']:['black','white'])[seat];
 }else if((p.id===17||p.id===18)&&cell.matches('.engraved,.koma-hand')&&!cell.matches('.promoted')){
   const rank=[...cell.classList].find(k=>/^koma-[KRBGSLNP]$/.test(k))?.at(-1);
   if(!rank)return;
   const jade=p.id===17&&rank==='K'&&!cell.matches('.rotated');
   type='shogi~'+(jade?1:(p.id===18?'KRBGSP':'KKRBGSNLP').indexOf(rank));tone=jade?'#e8b575':rank==='K'?'#ffce85':'#efb66d'
 }else if(man){
   type='chess-'+[...man.classList].find(k=>k.startsWith('man-'))?.slice(-1);
   tone=man.classList.contains('ivory')?'#f6e0ad':'#39303b'
 }else if(p.id===106&&cell.matches('.garden-token:not(.garden-hole)')){
   type='clover';tone=+cell.dataset.tint<2?'#f4c561':'#a4d06b'
 }else if(cell.matches('.heap-choice')&&p.id>=66&&p.id<=68){
   type=['glass','gem','ring-stack'][p.id-66];tone=color
 }else{
   const item=cell.closest('[data-form-mesh]')||cell.querySelector('[data-form-mesh]');
   if(item?.dataset.meshTone){type=item.dataset.formMesh;tone=item.dataset.meshTone}
   else if(cell.matches('.heap-choice,.garden-hole,[data-hidden]'))return;
   else if(cell.matches('.chess .cell,.cell:empty'))return;
   else if(cell.matches('.playing,.hand-card,.card-face,.card-rank,.playing-card,.ww-card,.poker-card')){type='card';tone=cream}
   else return
 }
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
 if(p.id>=54&&p.id<=65)picture('second-'+(p.id-51)+'-back.svg','poker-back','paper');
 if(p.id===106)picture('clover-bag','bag','cube');
 if(p.id===89)for(const side of ['short','tall'])picture('second-38-glass-'+side+'.svg',side,'enamel');
 if(p.id===28)picture('back','ringback','paper');
 if(p.id===9)for(const k of ['hound','hare'])root.style.setProperty('--mesh-'+k,board(k,k==='hare'?cream:'#a44c27',Math.max(28,angle-34)));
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
   const records=castRecords.get(el);
   if(records)for(const record of records.values())applyPrint(el,record)
 }
}
function refresh(){
 angle=Number(root.dataset.camera)||75;
 const stamp=seal.naturalWidth?seal:null;
 root.style.setProperty('--sculpt',url(render(models,shape==='card'?0:-14,angle,190,stamp,dieValue)));
 if(p.id<=18||p.id===50||p.id===52||p.id===53||p.id>=66&&p.id<=68||p.id===85){
   const piece=({1:'seed',4:'draught',5:'glass',6:'lens',7:'hex',8:'draught',10:'lens',12:'glass',13:'pawn',14:'coin',15:'flip',50:'lens',66:'glass',67:'glass',68:'glass',85:'peg'})[p.id]||'coin';
   const colors=p.id===52||p.id===53?{teal:'#0c918e',red:'#d74842'}:p.id===1?{amber:'#d58624',emerald:'#27866a',sapphire:'#2462a4',turquoise:'#399eaa'}:
    p.id===13?{jade:'#00815c',gold:'#edbc43',ruby:'#ad2821',blue:'#166acf'}:
    p.id>=66?{glass:color}: {dark:'#32313a',light:'#efdfbd',red:'#c44233',blue:'#215892',gold:'#e1a224'};
   for(const [key,tone] of Object.entries(colors))root.style.setProperty('--cast-'+key,board(({1:{amber:'amber',emerald:'emerald',sapphire:'sapphire',turquoise:'turquoise'},4:{red:'ruby',gold:'gold'},6:{dark:'black',light:'white'},7:{red:'redhex',blue:'bluehex'},10:{dark:'black',light:'white'},50:{dark:'black',light:'white'},52:{teal:'teal',red:'ruby'},53:{teal:'teal',red:'ruby'}})[p.id]?.[key]||piece,tone,angle))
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
 if(p.id<=51||[56,57,59,89,106].includes(p.id))worldSet();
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
   const kind=({'red-mallet':'mallet','teal-mallet':'mallet','court-racket':'racket','pin':'pin','golf-ball':'golf','path-turtle':'turtle','path-jewel':'gem','trout':'fish','batter-bat':'bat','red-car':'racer','blue-car':'racer'})[name];
   const tone=({'red-mallet':'#c72130','teal-mallet':'#118e86','court-racket':'#247287','pin':'#fff1ce','golf-ball':'#f6f4e8','path-turtle':'#529e49','path-jewel':'#16c593','trout':'#438faf','batter-bat':'#dfae75','red-car':'#db3828','blue-car':'#275cb1'})[name];
   let c;try{c=kind?render(solid(kind,tone,false),0,kind==='pin'?28:Math.max(52,angle-12),160,null,0,kind==='golf'?'golf':''):stampFace(face,'cube',angle,256)}catch{return false}
   if(!kind)c.dataset.partForm='surface~'+name;
   if(sceneCache.size>=48)sceneCache.delete(sceneCache.keys().next().value);
   sceneCache.set(key,c)
 }
 if(sceneCache.get(key).dataset.meshKind&&g.canvas?.dataset)g.canvas.dataset.playMesh=name;
 g.drawImage(sceneCache.get(key),x-w/2,y-h/2,w,h);
 return true
};

// Project the supplied print from the visible face only. Never read hidden hands.
const faceRequests=new WeakMap(),flowerImages=new Map();
function flowerStock(){
 const board=document.getElementById('surface');
 if(!board)return;
 function project(el){
   const source=el.style.backgroundImage.match(/^url\(["']?([^"')]+\.webp[^"')]*)/i)?.[1];
   if(!source||!/(hwatu-classic|rh-hwatu-korean)\//.test(source))return;
   faceRequests.set(el,source);
   let img=flowerImages.get(source);
   if(!img){img=new Image();flowerImages.set(source,img);img.src=source}
   const mount=()=>{
     if(faceRequests.get(el)!==source||!el.isConnected||!img.naturalWidth||!el.style.backgroundImage.includes(source))return;
     try{
       el.style.setProperty('--hana-mesh',projectPrint(img,'lacquer',angle));
       el.classList.add('cast-flower')
     }catch{el.classList.remove('cast-flower')}
   };
   if(img.complete)mount();else img.addEventListener('load',mount,{once:true})
 }
 const scan=node=>{
   if(node.nodeType!==1)return;
   if(node.style.backgroundImage)project(node);
   node.querySelectorAll('[style*="hwatu-"]').forEach(project)
 };
 scan(board);
 if(!board.dataset.flowers){
   board.dataset.flowers='1';
   new MutationObserver(entries=>{for(const e of entries)for(const child of e.addedNodes)scan(child)}).observe(board,{childList:true,subtree:true})
 }
}
function liveSet(){
 const make=(key,kind,tone,view=angle)=>root.style.setProperty('--live-'+key,board(kind,tone,view));
 if(p.id===137)make('teacup','tea','#bad785',Math.max(46,angle-20));
 if(p.id===137)make('carriage','carriage','#366851',Math.max(55,angle-6));
 if(p.id===19)flowerStock();
 if(p.id===104||p.id===112)make('card-tray','tray','#663a25',angle);
 if(p.id===109)make('estate','card','#eac491');
 if(p.id===108||p.id===121)make('field','panel',p.id===108?'#76a767':'#a97149');
 if(p.id===117)make('rule','card','#f4e2bd');
 if(p.id===111||p.id===122)make('counter','tray',p.id===111?'#982c2a':'#ac7f3a');
 if(p.id===4)make('socket','pit','#203768',78);
 if(p.id===1)make('scoop','pit','#965625',Math.max(55,angle));
 if(p.id===2){make('link-h','hrail','#a46d3a');make('link-v','vrail','#a46d3a')}
 if(p.id===3){
   make('vacant-die','tray','#715236');
   const key='paper-strip/'+angle;
   if(!printed.has(key)){
     const sheet=document.createElement('canvas');sheet.width=224;sheet.height=68;
     const g=sheet.getContext('2d');
     g.fillStyle='#f1e1bc';g.fillRect(0,0,224,68);
     g.strokeStyle='#be955e';g.strokeRect(2,2,220,64);
     g.fillStyle='#6c493428';
     for(let i=0;i<410;i++)g.fillRect(i*17%224,i*43%68,1.5,.7);
     printed.set(key,url(stampFace(sheet,'paper',angle)))
   }
   root.style.setProperty('--live-sheet',printed.get(key))
 }
 if(p.id===2){
   make('seal-blue','seal','#285da7');make('seal-red','seal','#b23524');
   make('edge-blue','panel','#345cb6',86);
   make('edge-red','panel','#ce4e39',86)
 }
 if(p.id===8){
   make('king-ebony','crown','#302934');
   make('king-ivory','crown','#f3e4c2');
 }
 if(p.id===6){
   make('mill-black','black','#282535');
   make('mill-ivory','white','#fbefd1')
 }
 if(p.id===19)make('hana-deck','deck','#6e2227',61);
 if(p.id===19)make('pocket','hana-pocket','#674026',Math.max(65,angle));
 if(p.id===95)make('waiting','lamp-socket','#193839',Math.max(65,angle));
 if(p.id===13)make('vacant-die','tray','#715236');
 if(p.id===85||p.id===86||p.id===106||p.id===114||p.id===121)make('well',p.id===85||p.id===114?'pit':p.id===106?'leaf-recess':'tray',p.id===106?'#3c754c':'#804e2a');
 if(p.id===90)for(const [id,tone] of [['goat','#eee1b5'],['wolf','#747483'],['leaf','#68af54'],['worker','#bf6638']])make(id,id,tone,Math.max(35,angle-27));
 if(p.id===11)make('stop','ivory','#faf0dc');
 if(p.id===14)make('rail-bed','tray','#77402a');
 if(p.id>=21&&p.id<=28){
   const tone=['#962c3e','#29436e','#196958','#84394a','#423e8c','#356289','#852e2d','#1e606d'][p.id-21];
   make('fan-back','back',tone,76);make('draw-stack','deck',tone,Math.min(68,angle))
 }
 if(p.id===28)make('stock','deck','#9a3730');
 if(p.id===46)make('route','panel','#b68248');
 if(p.id===48||p.id===49)make('recess','tray','#21503c');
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
 if(p.id===60){make('white-bid','ivory','#ead9b5');make('black-bid','ivory','#292930')}
 if(p.id===2)make('rivet','peg','#e6bd7c');
 if(p.id===5||p.id===45){
   ['#eae4d8','#cf3231','#ebbe35','#2a9877','#2787be','#9457ba'].forEach((c,i)=>make('gem'+i,'glass',c))
 }
 if(p.id===7||p.id===50){
   make('a',p.id===7?'redhex':'black',p.id===7?'#c9312c':'#292634');
   make('b',p.id===7?'bluehex':'white',p.id===7?'#235ab6':'#f8efd8')
 }
 if(p.id===16){
   for(const [side,tone] of [['ivory','#f6e0ad'],['ebony','#39303b']]){
     for(const k of 'prnbqk')make(side+'-'+k,'chess-'+k,tone,12+(angle-55)*.43)
   }
 }
 if(p.id===17||p.id===18){
   make('wedge','shogi','#efa855');
   const ranks=p.id===18?'KRBGSP':'KKRBGSNLP';
   if(p.id===17)make('wedge-jade','shogi~1','#e8b575');
   for(const rank of new Set(ranks))make('wedge-'+rank,'shogi~'+ranks.indexOf(rank),rank==='K'?'#ffce85':'#efb66d');
   make('promoted','promoted','#ffa055');
 }
 if(p.id===51){
   make('white','keycap','#fff3dc');make('black','sharp','#343239')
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
   for(const [finish,color] of [['teal','#108680'],['red','#c34132']]){
     for(const kind of ['hrail','vrail'])make(kind+'-'+finish,kind,color,74);
   }
   make('fort-a','block','#0c918e');make('fort-b','block','#d74842')
 }
 if(p.id===66||p.id===67||p.id===68)make('nim',p.id===66?'glass':p.id===67?'gem':'ring-stack',color,Math.max(40,angle-14));
 if(p.id===69)make('cocoa','timber','#79371e');
 if(p.id===70||p.id===71)make('fallen','fallen',p.id===70?'#f7dfab':'#7eb4bf',65);
 if(p.id===70||p.id===71)make('pin','pin',p.id===70?'#f7dfab':'#7eb4bf',Math.max(31,angle-39));
 if(p.id>=74&&p.id<=79||p.id===82){
   make('a',({74:'teal',75:'teal',76:'cross',77:'ring',78:'cross',79:'cross',82:'soldier'})[p.id]||'draught','#168985');
   make('b',({74:'ruby',75:'ruby',76:'ring',77:'diamond',82:'soldier'})[p.id]||'block','#cb4337')
 }
 if(p.id===81)make('stud','coin','#f7d282');
 if(p.id===83)make('barrier','barricade','#78462a',angle);
 if(p.id===83||p.id===84){
   for(const [key,col] of [['a','#f1d49f'],['b','#343044']])make(key,p.id===83?'queen':'chess-n',col,Math.max(30,angle-38))
 }
 if(p.id===85)make('post','peg','#eeb95d',Math.max(30,angle-35));
 if(p.id===90)make('boat','boat','#795131',Math.max(30,angle-35));
 if(p.id===91){make('lit','light','#ffde49');make('off','off','#354051')}
 if(p.id===92||p.id===93)['#dc6736','#42a968','#3493cf','#9353b4'].forEach((tone,i)=>make('gem'+i,p.id===92?'hex':'gem',tone));
 if([17,18].includes(p.id))make('well-tray','tray','#ad733b',69);
 if([5,6,9,12,88].includes(p.id))make('socket','pit',p.id===88?'#206657':'#674833',69);
 if(p.id===87)['#ba323e','#ed8e24','#167b70','#4557a3','#885198','#447945'].forEach((tone,i)=>make('disc'+(i+1),'ring',tone,32));
 if(p.id===95)['#c0473d','#d98b2b','#c9b23a','#3c9a5f','#3a76b8','#7d55a8'].forEach((tone,i)=>make('pad'+(i+1),'lamp-socket',tone,70));
 if(p.id===22||p.id===24)make('play-base','deck','#482e22',67);
 if(p.id===47)make('plum','square','#f4e4bb',73);
 if(p.id===5)make('lid','square','#5d4632',68);
 if(p.id===7||p.id===82){make('north-edge','rail','#b94331',72);make('south-edge','rail','#1578a1',72)}
 if(p.id===11)make('ivory-back','square','#f7dfac',72);
 if(p.id===97)make('clue-strip','panel','#563921',72);
 if(p.id>=56&&p.id<=59){make('bank0','coin','#ffcb58',63);make('bank1','coin','#5dbfdc',63)}
 if(p.id===48||p.id===49)make('draw-stack','deck','#462949',69);
 if(p.id===20){make('riichi','bar','#ffeed1',74);make('wall-edge','wall','#d2a358',58)}
 if(p.id===103)make('step','tray','#8c553b',70);
 if(p.id===117||p.id===123)make('stock-card','card',p.id===117?'#7d221b':'#442777',72);
 if(p.id===59||p.id===63)make('stock-card','card',p.id===59?'#263f72':'#9e431e',67);
 if(p.id===84)make('visited','panel','#b57425',70);
 if(p.id===57||p.id===102)make('operator','square','#f3d499',70);
 if(p.id===45||p.id===50||p.id>=124&&p.id<=127||p.id>=132&&p.id<=135||p.id>=66&&p.id<=68||p.id===11)
   make('well-tray','tray',p.id===45?'#743f2c':'#784a32',72);
 if(p.id===78)make('spent','square','#734329',66);
 if(p.id>=128&&p.id<=131)make('depot',['station','stamp','peak','bridge'][p.id-128],'#e6ca89',53);
 if(p.id===128||p.id===131)make('fare','coin','#dda045',65);
 if(p.id===97)make('exclude','cross','#a23028',74);
 if(p.id===98)make('coin','coin','#edb761');
 if(p.id===106){
   const ticket=(tone)=>{
     const key='clover:'+tone+angle;
     if(!cache.has(key)){
       const parts=solid('clover',tone,false);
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
       // Foil city silhouettes. Leave the die and foreground bets clear.
       ctx.save();ctx.beginPath();ctx.roundRect(17,17,270,142,12);ctx.clip();
       const moon=ctx.createRadialGradient(80+n*22,56,2,80+n*22,56,62);
       moon.addColorStop(0,'#ffdda1b5');moon.addColorStop(1,'#c6804b00');
       ctx.fillStyle=moon;ctx.fillRect(0,0,304,160);
       const skyline=[[1,3,2,5,6,3,2,4,2],[2,5,3,2,4,5,6,3,1],[3,4,5,6,5,4,3,4,2],[2,2,6,3,3,6,3,5,2],[1,4,2,4,6,4,5,2,3],[4,2,4,5,2,4,3,6,2]][n-1];
       for(const [i,floors] of skyline.entries()){
         const x=17+i*30,y=135-14*floors;
         ctx.fillStyle='#0e1529d9';ctx.fillRect(x,y,29,159-y);
         ctx.fillStyle='#050919';ctx.fillRect(x+22,y+4,7,155-y);
         ctx.fillStyle='#edcb83';ctx.fillRect(x,y,22,2);
         if(floors===6){ctx.fillRect(x+10,y-17,2,17);ctx.fillRect(x+5,y-5,12,5)}
         for(let j=0;j<floors;j++)for(let k=0;k<3;k++){
           ctx.fillStyle=(j*5+k*3+i+n)%4===0?'#fbd993':'#68849278';
           ctx.fillRect(x+3+k*6,y+5+j*14,3,6)
         }
       }
       ctx.restore();
       cache.set(key,url(stampFace(c,'enamel',angle,304)))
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
 host.addEventListener('reset-piece-travel',()=>{last.clear();frame=''})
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
   // Recessed corner fittings use each kit's primary piece as the casting die.
   const stamp=kitParts.parts[0].form||kitParts.parts[0].kind,stone=render(solid(stamp,palettes[stamp]||paint,false),0,64,72,null,stamp==='dice'?5:0);
   for(const x of [34,926])for(const y of [34,566-h]){
     g.save();g.translate(x,y);g.fillStyle='#1a0e0ab0';g.strokeStyle=metal;g.lineWidth=2;
     g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill();g.stroke();
     g.drawImage(stone,-15,-15,30,30);g.restore()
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
const recent=document.createElement('p');
recent.className='practice-history';
recent.setAttribute('aria-live','polite');
drawer.append(recent);
if(!Array.isArray(record.history))record.history=[];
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
 const last=record.history.slice(-10),total=record.solo+record.assisted;
 const target=record.best>=3?5:3;
 const challenge=record.streak>=target?'연속 도전 성공!':'연속 도전 '+record.streak+' / '+target+'회';
 recent.textContent=total?'전체 '+total+'회 · 혼자 성공 '+Math.round(record.solo*100/total)+'%'+(last.length?' · 최근 '+last.length+'회 '+last.map(x=>x.clean?'●':'○').join(' ')+' (● 혼자 성공)':''):'첫 도전을 마치면 최근 10회 기록이 표시됩니다.';
 drawer.querySelector('.strategy').textContent=challenge+' · '+p.tip;
 drawer.querySelector('output').textContent='도움 없이 성공 '+record.solo+'회 · 연속 '+record.streak+'회 · 최고 '+record.best+'회';
 drawer.querySelector('.mission').textContent=record.revisit>=0?'다시 볼 수 · '+(record.revisit+1)+'번째 동작':
   record.lastDay===today()?'오늘의 복습 완료 · 내일 같은 수를 기억해 보세요.':'오늘의 목표 · 시범을 보고 한 번 혼자 풀어 보세요.'
}
drawer.ontoggle=refreshNote;
menu?.insertBefore(drawer,menu.lastElementChild);
window.studioSession=Object.freeze({
 snapshot:()=>({...record,history:record.history.map(x=>({...x}))}),
 flag(index){record.revisit=index;saveNote();refreshNote()},
 complete(clean){
   record.history=[...record.history.slice(-9),{clean:!!clean,at:Date.now(),step:record.revisit}];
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
window.tableDecode?.(millBoard);
root.style.setProperty('--mill-piece','url("art/table-mill/piece-'+p.id+'.webp")');
seal.onload=seal.onerror=()=>{milling();refresh()};seal.src='data:image/svg+xml,'+encodeURIComponent(svg);
window.tableDecode?.(seal);
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-camera']});
})();
