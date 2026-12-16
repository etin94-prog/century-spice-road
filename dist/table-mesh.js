// One on-demand offscreen renderer per game. No animation loop or external assets.
(() => {
'use strict';
const canvas=document.createElement('canvas');
let gl,program,buffer,texture,failed=false;
const stats={pieces:0,prints:0,boards:0,triangles:0,errors:0};
const vertex=`#version 300 es
in vec3 pos;
in vec3 tint;
in vec2 uv;
uniform vec4 camera;
uniform vec4 frame;
out vec3 localPos;
out vec3 eye;
out vec3 base;
out vec2 tex;
void main(){
 localPos=pos;
 float y=dot(pos.xy,camera.yx);
 eye=vec3(pos.x*camera.x-pos.y*camera.y,y*camera.z-pos.z*camera.w,y*camera.w+pos.z*camera.z);
 gl_Position=vec4((eye.xy-frame.xy)*frame.zw,-eye.z/32.,1.);
 base=tint;tex=uv;
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 eye;
in vec3 base;
in vec2 tex;
uniform sampler2D artwork;
uniform float finish;
uniform vec3 material;
in vec3 localPos;
out vec4 outColor;
void main(){
 vec3 n=normalize(cross(dFdx(eye),dFdy(eye)));
 if(n.z<0.) n=-n;
 vec3 light=normalize(vec3(-.48,-.67,.82));
 float key=max(0.,dot(n,light));
 float gloss=pow(max(0.,dot(n,normalize(light+vec3(0,0,1)))),mix(14.,64.,finish));
 float rim=pow(1.-abs(n.z),3.)*.13;
 float soft=.49+.67*key+.08*max(n.x,0.);
 // A broad reflected window crosses the face as the camera turns.
 float windowLight=exp(-pow(abs(dot(n,vec3(.6,-.33,.66))-.67+eye.x*.16)*6.,2.));
 float grain=sin(localPos.x*54.+sin(localPos.y*4.+material.z)*2.9+localPos.z*3.);
 float satin=sin((localPos.x+localPos.y)*32.+material.z);
 soft+=grain*.036*material.x+satin*.013*material.y;
 vec3 spec=vec3(1.,.94,.82)*(gloss*(.12+.54*finish)+rim);
 spec+=vec3(1.,.92,.82)*windowLight*.085*finish;
 float fresnel=pow(1.-clamp(abs(n.z),0.,1.),2.);
 vec3 col=base*soft+spec+vec3(.15,.24,.29)*finish*fresnel;
 if(tex.x>=0.){
   vec4 printColor=texture(artwork,tex);
   if(printColor.a<.05)discard;
   float wall=1.-smoothstep(.12,.8,n.z);
   float linen=sin(tex.x*800.)*sin(tex.y*760.);
   col=printColor.rgb*base*(.78+.22*soft+.009*linen)+spec*(.19+.16*wall);
   col+=wall*vec3(.048,.029,.014)*(1.+grain*.18);
   outColor=vec4(col,printColor.a);
 }else outColor=vec4(col,1.);
}`;
function init(){
 if(failed)return false;
 if(gl)return !gl.isContextLost();
 gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});
 if(!gl){failed=true;return false}
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 canvas.addEventListener('webglcontextrestored',()=>{gl=null});
 program=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(const [attr,count,offset] of [['pos',3,0],['tint',3,12],['uv',2,24]]){
   const index=gl.getAttribLocation(program,attr);
   gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,count,gl.FLOAT,false,32,offset)
 }
 texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 return true
}
const safe=fn=>(...args)=>{
 try{if(init())return fn(...args)}
 catch(err){stats.errors++;failed=true;console.warn('Table mesh fallback',err)}
 return false
};
// Reuse staging memory for ordinary pieces. Never pin oversized board uploads.
let staging=new Float32Array(0);
const locations=new WeakMap();
function uniforms(p){
 if(!locations.has(p))locations.set(p,Object.fromEntries(['camera','frame','finish','material'].map(k=>[k,gl.getUniformLocation(p,k)])));
 return locations.get(p)
}
function draw(ctx,data,cam,frame,finish,kind,img){
 const {width:w,height:h}=ctx.canvas;
 if(canvas.width!==w)canvas.width=w;
 if(canvas.height!==h)canvas.height=h;
 if(img)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let payload=data;
 if(!(data instanceof Float32Array)){
   if(data.length>131072)payload=new Float32Array(data);
   else{
     if(staging.length<data.length)staging=new Float32Array(2**Math.ceil(Math.log2(data.length)));
     payload=staging.subarray(0,data.length);payload.set(data);
   }
 }
 gl.bufferData(gl.ARRAY_BUFFER,payload,gl.STREAM_DRAW);
 const loc=uniforms(program);
 gl.uniform4fv(loc.camera,cam);
 gl.uniform4fv(loc.frame,frame);
 gl.uniform1f(loc.finish,finish);
 const profile=window.tableRelief;
 gl.uniform3f(loc.material,profile?.stock?.family==='wood'||profile?.finish==='w'?1:0,profile?.stock?.family==='chime'||profile?.finish==='m'?1:0,(profile?.id||0)*.53);
 gl.drawArrays(gl.TRIANGLES,0,data.length/8);
 if(gl.isContextLost())return false;
 ctx.save();ctx.resetTransform();ctx.clearRect(0,0,w,h);ctx.drawImage(canvas,0,0);ctx.restore();
 ctx.canvas.dataset.meshKind=kind;
 stats[kind]++;stats.triangles+=data.length/24;
 return true
}
const rgb=hex=>[16,8,0].map(b=>(parseInt(hex.slice(1),16)>>b&255)/255);
function quad(data,a,b,c,d){data.push(...a,...b,...c,...a,...c,...d)}
// Six calibrated die faces. Each pip has a raised annular lip and a lower
// enamel centre. Project the far faces too, so the z-buffer owns occlusion.
function enamelDots(data,die,h,tone){
 const patterns=['','4','08','048','0268','02468','023568'];
 const second=[2,3,4,5,6,1].find(v=>v!==die&&v!==7-die);
 const third=[1,2,3,4,5,6].find(v=>![second,7-second,die,7-die].includes(v));
 const bright=rgb(tone).reduce((a,b)=>a+b,0)>1.61;
 const dark=rgb('#261925'),ivory=rgb('#fff6dc');
 const faces=[
   [die,(x,y,z)=>[x,y,h+z]],[7-die,(x,y,z)=>[x,-y,-z]],
   [second,(x,y,z)=>[x,1+z,h*.5-y]],[7-second,(x,y,z)=>[-x,-1-z,h*.5-y]],
   [third,(x,y,z)=>[1+z,-x,h*.5-y]],[7-third,(x,y,z)=>[-1-z,x,h*.5-y]]
 ];
 for(const [count,face] of faces)for(const n of patterns[count]){
   const x=(n%3-1)*.48,y=(Math.floor(n/3)-1)*.48;
   const ink=bright?(count===1?rgb('#a82719'):dark):ivory;
   let last;
   for(const [r,z,color] of [[.18,.004,bright?ivory:dark],[.158,.031,bright?dark:ivory],[.137,.012,ink],[0,.012,ink]]){
     const ring=Array.from({length:14},(_,i)=>{
       const a=i*Math.PI/7;
       return [...face(x+r*Math.cos(a),y+r*Math.sin(a),z),...color,-1,-1]
     });
     if(last)ring.forEach((pt,i)=>{const j=(i+1)%14;quad(data,last[i],last[j],ring[j],pt)});
     last=ring
   }
 }
}
function pieces(ctx,parts,cam,frame,finish,die){
 const data=[];
 for(const {rings,outline,x,y,tone,open} of parts){
   const color=rgb(tone);
   let prev;
   for(const [scale,z] of rings){
     const next=outline.map(([a,b])=>[a*scale+x,b*scale+y,z,...color,-1,-1]);
     const center=[x,y,z,...color,-1,-1];
     next.forEach((point,i)=>{
       const k=(i+1)%next.length;
       if(prev)quad(data,prev[i],prev[k],next[k],point);
       else if(!open)data.push(...center,...next[k],...point);
       if(!open&&z===rings.at(-1)[1]&&scale===rings.at(-1)[0])data.push(...center,...point,...next[k])
     });
     prev=next
   }
 }
 if(die)enamelDots(data,die,parts[0].rings.at(-1)[1],parts[0].tone);
 return draw(ctx,data,cam,frame,finish,'pieces')
}
// The printed face stays in the original hit plane. Extrude each outer and inner
// alpha boundary, including cutouts, and sample its ink on the vertical wall.
function print(ctx,img,kind,angle,finish){
 const {width:w,height:h}=ctx.canvas;
 const a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
 const profile=window.tableRelief;
 const pack=/^pack[1-7]$/.test(kind)?+kind.at(-1):0;
 const stock=profile?.stock;
 const depthScale=Math.min(1.32,(.85+(profile?.depth||5)*.03)*(stock?.edge||1));
 const unit=Math.max(w,h),thickness=Math.min(w,h)*depthScale*(pack?.04+.049*pack:kind==='lacquer'?.088:kind==='cube'?.26:kind==='paper'?.055:kind==='token'?.21:kind==='enamel'?.18:.14);
 const depth=thickness/unit,front=(h-cs*thickness)/unit/sn;
 const pixels=ctx.getImageData(0,0,w,h).data,data=[];
 const lum=(x,y)=>{
   const i=(Math.min(h-1,Math.max(0,Math.round(y)))*w+Math.min(w-1,Math.max(0,Math.round(x))))*4;
   return pixels[i+3]<100?0:(pixels[i]*.24+pixels[i+1]*.68+pixels[i+2]*.08)/255
 };
 // Crown tokens, soften fired edges and curl paper slightly. Shared boundary
 // positions keep the texture aligned with the side faces in all three views.
 function relief(x,y){
   const u=x/w*2-1,v=y/h*2-1;
   const edge=Math.min(1,Math.max(0,(1-Math.max(Math.abs(u),Math.abs(v)))*9));
   const imprint=(lum(x,y)-.5)*edge;
   const bevel=(stock?.family==='stone'?.17:.115)*(1-edge)**2;
   if(kind==='socket'){
     const q=Math.max(Math.abs(u),Math.abs(v));
     return .21+.79*Math.min(1,Math.max(0,(q-.59)*4.7))-.24*(1-edge)+.05*imprint
   }
   if(pack)return 1+.025*imprint-.032*(1-edge)**2;
   if(kind==='lacquer')return 1+.042*(1-u**8)*(1-v**8)+imprint*.04-bevel;
   if(kind==='paper'){
     const bend=stock?.material==='parchment'?.27:stock?.material==='satin'?.085:.15;
     return 1-bend*(1-u*u)+imprint*.037+.038*(1-v*v)*u*u-.09*(1-edge)**2;
   }
   if(kind==='token')return 1+.27*(1-u*u)*(1-v*v)+imprint*.13-bevel;
   if(kind==='enamel')return 1+.10*(1-u**8)*(1-v**8)+imprint*.085-bevel;
   if(kind==='cube')return 1+.035*imprint-bevel;
   return 1+imprint*.09-bevel
 }
 const corner=(x,y,z,k,u=x,v=y)=>[x/unit,y/h*front,z*relief(x,y),k,k,k,u/w,v/h];
 const edgeBands=kind==='paper'?[[0,.43],[.18,.91],[.51,.59],[.76,.89],[1,1]]:
   [[0,.31],[.09,.49],[.18,.43],[.72,.74],[.87,.9],[.95,1.04],[1,.94]];
 const layers=pack?Array.from({length:2*pack+1},(_,i)=>[i/(2*pack),i===2*pack?1:i%2?.92:.39]):null;
 const solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&pixels[(y*w+x)*4+3]>125;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(!solid(x,y))continue;
   const edge=(a,b,c,d)=>{
     const p=(i,j,z,k)=>corner(i,j,z,k,x+.5,y+.5);
     // Three bands on thick parts form a recessed foot, body and rolled rim.
     const bands=layers||edgeBands;
     for(let j=1;j<bands.length;j++){
       const [lo,l]=bands[j-1],[hi,k]=bands[j];
       quad(data,p(a,b,lo*depth,l),p(c,d,lo*depth,l),p(c,d,hi*depth,k),p(a,b,hi*depth,k))
     }
   };
   if(!solid(x,y+1))edge(x,y+1,x+1,y+1);
   if(!solid(x-1,y))edge(x,y,x,y+1);
   if(!solid(x+1,y))edge(x+1,y,x+1,y+1);
   if(!solid(x,y-1))edge(x,y,x+1,y)
 }
 for(const z of [0,depth]){
   const v=(x,y)=>corner(x,y,z,z?.99:.42);
   const n=!z?1:kind==='paper'?16:Math.max(16,Math.min(48,Math.ceil(unit/4)));
   for(let row=0;row<n;row++)for(let col=0;col<n;col++){
     const x=col*w/n,y=row*h/n,x1=(col+1)*w/n,y1=(row+1)*h/n;
     quad(data,v(x,y),v(x1,y),v(x1,y1),v(x,y1))
   }
 }
 return draw(ctx,data,[1,0,sn,cs],[w/unit/2,h/unit/2-depth*cs,2*unit/w,-2*unit/h],finish,'prints',img)
}
// Raised double rail and recessed bed, textured with the title's own board.
function board(ctx,img,angle,depth,fabric,groove){
 const kit=window.tableParts?.[window.tableRelief?.id-1];
 const pieces=new Set(kit?.parts.map(p=>p.kind));
 const pocket=pieces.has('pit')||pieces.has('tray'),rack=pieces.has('deck')||pieces.has('ivory');
 const track=pieces.has('rail')||pieces.has('station')||pieces.has('racer');
 const data=[],a=angle*Math.PI/180,s=Math.sin(a),c=Math.cos(a);
 const z=.025+.0015*depth;
 let prev;
 const profile=pocket?[[0,0,.38],[.004,z*.86,.64],[.009,z*1.14,1.12],[.019,z*1.14,.98],[.023,z*.96,.8],[.026,z*.51,.44],[.032,z*.35,.62],[.044,z*.35,1]]:
 rack?[[0,0,.48],[.006,z,.85],[.011,z,1.14],[.015,z*.62,.53],[.023,z*.62,.92],[.026,z*.91,1.15],[.03,z*.91,.82],[.038,z*.28,.67],[.044,z*.28,1]]:
 track?[[0,0,.34],[.005,z*.58,.82],[.009,z,1.17],[.013,z*.58,.58],[.02,z*.58,.88],[.024,z,1.13],[.028,z*.58,.66],[.04,z*.58,1]]:
 fabric?[[0,0,.46],[.006,z*.72,.6],[.014,z,1.1],[.021,z*.82,.94],[.03,z*.42,.66],[.04,z*.42,1]]:
   groove?[[0,0,.35],[.006,z,.93],[.012,z,1.1],[.016,z*.65,.43],[.021,z*.89,1.13],[.033,z*.52,.63],[.041,z*.52,1]]:
   [[0,0,.39],[.003,z*.7,.55],[.01,z,1.16],[.018,z,.96],[.024,z*.65,.51],[.03,z*.61,.9],[.04,z*.61,1]];
 for(const [d,t,k] of profile){
   const ring=[[d,d*1.6],[1-d,d*1.6],[1-d,1-d*1.6],[d,1-d*1.6]].map(([u,v])=>[u,v*.625/s,t,k,k,k,u,v]);
   if(prev)ring.forEach((p,i)=>{const j=(i+1)%4;quad(data,prev[i],prev[j],ring[j],p)});
   prev=ring
 }
 quad(data,...prev);
 return draw(ctx,data,[1,0,s,c],[.5,.3125,2,-3.2],fabric?.13:.48,'boards',img)
}
window.tableMesh=Object.freeze({pieces:safe(pieces),print:safe(print),board:safe(board),stats:()=>({...stats})});
})();
