// A small first-person cell. World coordinates are metres, Y is up.
const PitRoom=(()=>{
 const stations=[
  ['seat','슬롯머신',0,-2.85,1.65,.95],['atm','ATM',-2.15,-2.92,1,.8],
  ['phone','전화',2.18,-3.19,.55,.36],['shop','부적 상점',0,2.9,2.6,.85],
  ['drawer','서랍',-2.9,1.45,.75,1.5],['door','철문',3.18,.1,.34,1.55],
  ['surgery','수술대',1.65,2.94,.61,.8],['journal','기록 단말기',-2.96,-.55,.7,1],['toilet','변기',2.92,-1.7,.76,.62],['collection','수집 기록',2.54,2.92,1,.75]
 ]
 const atlas=new Image(),cabinet=new Image()
 atlas.src='cloverpit-atlas.webp';cabinet.src='cloverpit-cabinet.webp'
 const lift=[['lift','승강기',0,-18,1.8,.4]]
 let savedPose
 const pos={x:0,z:-.35,yaw:0,pitch:0},keys=new Set()
 let overlay,canvas,gl,frame,last,forward=0,side=0,target,callback,info,drag,stick,dirty=true
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 function build(){
  gl=canvas.getContext('webgl',{alpha:false,antialias:false})
  if(!gl)throw Error('WebGL을 사용할 수 없습니다. 아래 바로가기로 감방 시설을 이용하세요.')
  const pr=gl.createProgram()
  function shader(type,source){
   const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(pr,sh)
  }
  shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec2 uv;attribute float shade;
   uniform vec3 eye;uniform vec2 angle;uniform float aspect;
   varying vec2 t;varying vec3 light;varying vec3 world;
   void main(){
    vec3 q=p-eye;float c=cos(angle.x),s=sin(angle.x),b=cos(angle.y),a=sin(angle.y);
    float x=c*q.x+s*q.z,z=s*q.x-c*q.z,y=b*q.y-a*z,d=b*z+a*q.y;
    gl_Position=vec4(1.35*x/aspect,1.35*y,1.001*d-.081,d);
         world=p;t=uv;vec3 l=vec3(.39,.36,.32);
    l+=vec3(.8,1.,.58)/(1.+.21*dot(p-vec3(0.,2.8,-2.),p-vec3(0.,2.8,-2.)));
    l+=vec3(1.4,.38,.08)/(1.+dot(p-vec3(2.7,2.,0.),p-vec3(2.7,2.,0.)));
    l+=vec3(.8,.48,.13)/(1.+.35*dot(p-vec3(0.,2.4,2.5),p-vec3(0.,2.4,2.5)));
    light=shade>2.?vec3(1.):l*shade;
   }`)
  shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D tex;varying vec2 t;varying vec3 light;varying vec3 world;uniform vec2 viewport;
    void main(){
     vec2 uv=gl_FragCoord.xy/viewport-.5;
     vec3 color=texture2D(tex,t).rgb*light;
     float vignette=1.-.95*dot(uv,uv);
     float pool=.68+.44/(1.+.65*dot(world.xz-vec2(0.,-2.),world.xz-vec2(0.,-2.)));
     float grate=1.-.66*exp(-2.*dot(world.xz,world.xz))*step(world.y,.09);
     gl_FragColor=vec4(color*vignette*pool*grate,1.);
    }`)
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))
  gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);gl.clearColor(.03,.02,.015,1)
  const batches=new Map()
  function material(id){
   if(batches.has(id))return batches.get(id)
   const c=document.createElement('canvas');c.width=c.height=256
   const g=c.getContext('2d'),colors={wall:'#625447',steel:'#524c40',rust:'#854c2e',black:'#221e18',red:'#ad291b',gold:'#d89035',floor:'#1b1410',lamp:'#f9ffa3',ivory:'#cabf89',green:'#87ec6e'}
   const label=id.startsWith('@'),lit=label||id==='beacon'||id==='lamp'||id==='green'
   g.fillStyle=colors[id]||'#0c190e';g.fillRect(0,0,256,256)
   let seed=2026
   const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   if(!lit){
    for(let i=0;i<9500;i++){
     g.fillStyle=['#08030035','#ffc99814','#37150744','#b841141a'][i%4]
     g.fillRect(rnd()*256,rnd()*256,rnd()*4+1,rnd()*(i%25?5:70))
    }
    g.strokeStyle='#130e09';g.lineWidth=4;g.strokeRect(0,0,256,256)
    for(const x of [10,246])for(const y of [10,246]){g.fillStyle='#171412';g.fillRect(x-4,y-4,8,9);g.fillStyle='#90806b';g.fillRect(x-3,y-3,6,2)}
   }
   if(id==='beacon'){g.fillStyle='#ffb445';g.fillRect(0,0,256,256)}
   if(id==='concrete'){
    g.fillStyle='#a99e8c';g.fillRect(0,0,256,256)
    for(let n=0;n<4500;n++){g.fillStyle=n%2?'#17130618':'#fff2ca14';g.fillRect(rnd()*256,rnd()*256,2+rnd()*6,1+rnd()*15)}
    g.strokeStyle='#473f36';g.strokeRect(0,0,256,256)
   }
   if(id==='floor')for(let i=0;i<256;i+=32){
    g.fillStyle='#87260d';g.fillRect(i+4,0,3,256);g.fillStyle='#4e4438';g.fillRect(i,0,6,256);g.fillRect(0,i,256,7)
   }
   if(label){
    const lines=id.slice(1).split('|')
    g.textAlign='center';g.textBaseline='middle'
    lines.forEach((t,i)=>{g.fillStyle=/SPIN|CLOVER PIT/.test(t)?'#ffab36':i?'#ffe184':'#a6ff78';g.font='bold '+(lines.length===1?115:70)+'px monospace';g.fillText(t,128,(i+.5)*256/lines.length,228)})
    if(id==='@'+info.reels){
     g.fillStyle='#090604';g.fillRect(0,0,256,256)
     g.strokeStyle='#ff9a31';g.lineWidth=4;g.strokeRect(3,3,250,250)
     info.grid.forEach((symbol,i)=>{
      const [palette,map]=info.faces[symbol],colors=palette.split(' ')
      const x=10+(i%5)*49,y=14+Math.floor(i/5)*82
      g.fillStyle='#532810';g.fillRect(x-4,y-9,1,82)
      map.split('/').forEach((row,j)=>[...row].forEach((v,k)=>{
       if(+v){g.fillStyle='#'+colors[v-1];g.fillRect(x+k*3,y+j*6,3,6)}
      }))
     })
    }
    for(let y=0;y<256;y+=4){g.fillStyle='#0004';g.fillRect(0,y,256,1)}
   }
   const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)
   for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.NEAREST)
   const art={wall:[atlas,0,0,2],atmFace:[atlas,1,0,2],drawers:[atlas,0,1,2],cabinet:[cabinet,0,0,1]}[id]
   if(art){
    const [img,u,v,n]=art,context=gl
    const upload=()=>{
     if(gl!==context||!img.naturalWidth)return
     const size=img.naturalWidth/n
     c.width=c.height=512;g.imageSmoothingEnabled=false
     g.drawImage(img,u*size,v*size,size,size,0,0,512,512)
     gl.bindTexture(gl.TEXTURE_2D,texture)
     // Browsers can deny image textures on file URLs. Keep the procedural surface there.
     try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);dirty=true}catch(e){if(e.name!=='SecurityError')throw e}
    }
    if(img.complete)upload();else img.addEventListener('load',upload,{once:true})
   }
   const m={texture,lit,v:[]};batches.set(id,m);return m
  }
  function box(x,y,z,w,h,d,id,repeat=1){
   const m=material(id),a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,n=z-d/2,f=z+d/2
   const q=(A,B,C,D,k)=>{for(const [p,i,j] of [[A,0,0],[B,1,0],[C,1,1],[A,0,0],[C,1,1],[D,0,1]])m.v.push(...p,i*repeat,j*repeat,m.lit?3:k)}
   q([a,u,f],[b,u,f],[b,l,f],[a,l,f],1);q([b,u,n],[a,u,n],[a,l,n],[b,l,n],1)
   q([b,u,f],[b,u,n],[b,l,n],[b,l,f],.83);q([a,u,n],[a,u,f],[a,l,f],[a,l,n],.81)
   q([a,u,n],[b,u,n],[b,u,f],[a,u,f],1.15);q([a,l,f],[b,l,f],[b,l,n],[a,l,n],.52)
  }
  if(info.bridge){
   // Narrow maintenance bridge over a shaft, with tiers of occupied cells.
   box(0,-.14,-8.4,2.4,.27,20.8,'steel',9)
   for(let z=1;z>=-17;z--){
    box(0,.006,z,2.32,.01,.95,'floor')
    for(const side of [-1,1]){
     box(side*1.16,.55,z,.055,1.1,.055,'gold')
     for(const y of [.49,1.08])box(side*1.16,y,z,.065,.055,1.04,'gold')
     if(z%3===0)box(side*1.12,.12,z,.08,.04,.14,'beacon')
    }
   }
   for(const side of [-1,1])for(let k=0;k<6;k++){
    const z=2-k*4.4
    box(side*4.8,0,z,1.5,48,1.1,'concrete',7)
    box(side*4.8,4,z,1.64,.32,1.27,'steel')
    for(let level=-3;level<=2;level++){
     const y=level*4
     box(side*7,y,z-2.2,3,3.25,3.3,'wall')
     box(side*5.46,y,z-2.2,.1,2.65,2.76,'black')
     box(side*5.39,y+.83,z-2.2,.04,.18,1.32,(k+level)%3?'beacon':'red')
     for(let i=-3;i<=3;i++)box(side*5.33,y,z-2.2+i*.4,.07,2.7,.06,'steel')
    }
   }
   box(0,1.6,1.95,3.1,3.6,.15,'wall')
   box(0,1.4,-18.55,3.8,3.6,.15,'steel')
   box(0,-.15,-17,3.8,.28,3.2,'steel')
   box(0,3.15,-17,3.8,.18,3.2,'steel')
   box(0,3.03,-17,1.4,.05,.44,'lamp')
   for(const i of [-1,1]){
    box(i*1.85,1.55,-17,.15,3.1,3.1,'steel')
    box(i*1.56,1.55,-15.45,.52,3.1,.14,'concrete')
    box(i*1.25,1.55,-15.35,.04,3.1,.05,'beacon')
   }
   if(info.white){
    box(0,1.53,-18.39,.52,1.07,.12,'black')
    box(0,1.83,-18.31,.38,.22,.06,'@1 F')
    box(0,1.46,-18.29,.24,.24,.08,'@▲')
   }else{
    box(0,.97,-18,1.44,1.94,.61,'black')
    box(0,1.29,-17.68,1.44,1.44,.02,'cabinet')
    box(0,1.34,-17.66,1.08,.52,.02,'@6   6   6')
    box(.82,1.27,-17.7,.04,.6,.04,'ivory');box(.82,1.59,-17.7,.18,.18,.18,'red')
   }
  }else{
  box(0,-.06,0,6.9,.12,6.9,'floor',7);box(0,3.45,0,6.9,.1,6.9,'black',5)
  for(const i of [-1,1]){
   box(0,1.7,i*3.45,6.9,3.4,.1,'wall',4);box(i*3.45,1.7,0,.1,3.4,6.9,'wall',4)
   for(const y of [.25,2.85,3.03]){box(i*3.29,y,0,.13,.13,6.7,'rust');box(0,y,i*3.29,6.7,.13,.13,'rust')}
   for(const z of [-2.5,0,2.5])box(i*3.27,1.72,z,.19,3.4,.16,'steel')
   box(0,3.18,i*1.85,1.5,.12,.32,'black');box(0,3.1,i*1.85,1.36,.05,.22,'lamp')
  }
  // Cabinet, coin tray, reels, physical lever and illuminated red button.
  box(0,1.11,-2.85,1.64,2.22,.85,'black')
  box(0,1.42,-2.39,1.64,1.64,.08,'cabinet')
  box(0,2.07,-2.34,1.27,.13,.02,'@'+(info.spins?'SPIN!!!':'♣ CLOVER PIT ♣'))
  box(0,1.46,-2.34,1.27,.68,.02,'@'+info.reels)
  box(.61,.82,-2.31,.17,.12,.1,'red')
  box(0,.52,-2.37,1.64,.12,.27,'steel')
  box(-1.03,1.6,-2.64,.33,.47,.03,'@PAY|TABLE')
  box(1.55,2.35,-3.24,.62,.46,.02,'@'+String(info.wall).padStart(2,'0'))
  for(let k=0;k<30;k++){
   const t=k/29
   box(-2.6+5.2*t,2.94-.43*Math.sin(Math.PI*t),-3.14,.2,.036,.045,'black')
  }
  // A recessed grate and its rim sit below the player's feet.
  box(0,.012,0,2.55,.02,2.55,'black')
  for(let i=-6;i<=6;i++){
   box(i*.2,.034,0,.036,.036,2.51,'steel')
   box(0,.026,i*.2,2.51,.024,.032,'rust')
  }
  for(const i of [-1,1]){
   box(i*1.27,.043,0,.055,.05,2.6,'rust')
   box(0,.043,i*1.27,2.6,.05,.055,'rust')
  }
  for(let i=0;i<7;i++)box(-.57+i*.19,.17,-2.39,.12,.07,.055,'black')
  for(let i=0;i<8;i++)box(2.18+.092*Math.cos(i*.785),1.52+.092*Math.sin(i*.785),-2.93,.03,.03,.04,'ivory')
  box(.89,1.26,-2.29,.23,.13,.16,'steel')
  box(.96,1.54,-2.28,.055,.59,.055,'ivory')
  for(let i=-5;i<=5;i++){
   const size=.21*Math.sqrt(1-i*i/31)
   box(.96,1.87+i*.019,-2.28,size,.02,size,'red')
  }
  box(.93,1.92,-2.38,.04,.023,.015,'ivory')
  box(-2.15,1,-2.92,1,2,.8,'steel')
  box(-2.15,1.47,-2.5,1,1.1,.05,'atmFace')
  box(-2.24,1.53,-2.46,.39,.31,.04,'@ATM|'+info.bank)
  box(-2.15,.78,-2.48,.57,.07,.11,'black')
  box(3.17,.82,-1.7,.34,.84,.56,'ivory')
  box(2.88,.27,-1.7,.52,.52,.45,'ivory')
  box(2.82,.55,-1.7,.66,.1,.57,'ivory')
  box(2.82,.608,-1.7,.48,.02,.37,'black')
  box(3.15,1.26,-1.7,.08,.05,.14,'gold')
  box(3.32,1.58,-1.7,.04,.2,.4,'@WC')
  box(2.18,1.53,-3.16,.55,.77,.34,info.white?'ivory':'red');box(2.18,1.57,-2.97,.3,.25,.06,'@'+(info.call?'RING':'☎'))
  box(1.94,1.56,-2.93,.1,.42,.09,'black');for(const y of [1.35,1.77])box(1.94,y,-2.92,.16,.13,.16,'black')
  box(1.94,1,-3,.025,.68,.025,'black');box(2.05,.67,-3,.21,.025,.025,'black')
  // Brass uprights and a small shelf under each pair of shop windows.
  for(const x of [-.91,0,.91])box(x,1.27,2.5,.036,1.12,.07,'gold')
  for(const y of [.7,1.28,1.84])box(0,y,2.5,1.85,.04,.22,'rust')
  box(0,1.13,2.99,2.64,2.26,.66,'steel');box(0,2,2.63,2.4,.29,.05,'@부적 상점   /   ♣ '+info.tickets)
  for(let i=0;i<4;i++){
   const x=.41-(i%2)*.82,y=1.57-Math.floor(i/2)*.57
   box(x,y,2.62,.76,.54,.08,'black')
   box(x,y,2.55,.66,.44,.08,'@'+(info.shop[i]||'품절'))
  }
  box(-1.04,1.04,2.52,.25,.25,.16,'red')
  box(1.65,.91,2.94,.61,.12,.8,'ivory');box(1.65,.44,2.96,.53,.85,.63,'steel')
  box(1.65,1.19,2.97,.58,.24,.04,'@수술대')
  box(0,.47,2.56,1,.24,.14,'black')
  box(-2.91,.64,1.45,.76,1.28,1.51,'rust')
  box(-2.5,.64,1.45,.07,1.28,1.48,'drawers')
  for(let i=0;i<4;i++)box(-2.44,1.09-i*.3,1.45,.06,.04,.12,i<info.drawers?'green':'gold')
  box(-2.96,.96,-.55,.7,1.92,1,'steel');box(-2.57,1.52,-.55,.09,.54,.85,'@기록|D-'+info.day)
  box(3.18,1.22,.1,.32,2.44,1.54,'black');box(2.99,1.21,.1,.08,2.32,1.4,'steel')
  box(2.93,1.84,.1,.06,.25,.67,'@EXIT');box(2.9,1,.57,.13,.15,.14,'gold')
  box(2.93,2.6,.1,.14,.11,.36,info.door?'green':'red')
  box(2.54,1,2.92,1,2,.75,'rust');box(2.54,1.54,2.51,.83,.55,.08,'@수집 기록|DATABASE')
  }
  for(const m of batches.values()){
   m.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW)
  }
  const attrs=['p','uv','shade'].map(k=>gl.getAttribLocation(pr,k))
  return ()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const scale=Math.min(1,960/w,720/h)
   if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)}
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform2f(gl.getUniformLocation(pr,'viewport'),canvas.width,canvas.height)
   gl.uniform1f(gl.getUniformLocation(pr,'aspect'),w/h)
   gl.uniform2f(gl.getUniformLocation(pr,'angle'),pos.yaw,pos.pitch)
   gl.uniform3f(gl.getUniformLocation(pr,'eye'),pos.x,1.52,pos.z)
   for(const m of batches.values()){
    gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.bindTexture(gl.TEXTURE_2D,m.texture)
    attrs.forEach((id,i)=>{gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,[3,2,1][i],gl.FLOAT,false,24,[0,12,20][i])})
    gl.drawArrays(gl.TRIANGLES,0,m.v.length/6)
   }
  }
 }
 function free(x,z){
  if(info.bridge)return z<1.52&&z>(info.white?-17.76:-17.21)&&Math.abs(x)<(z< -15.9?1.45:.94)
  return Math.abs(x)<3.04&&Math.abs(z)<3.04&&!stations.some(([,,a,b,w,d])=>Math.abs(x-a)<w/2+.34&&Math.abs(z-b)<d/2+.34)
 }
 function reset(){keys.clear();forward=side=0;stick=drag=null}
 function close(){
  if(savedPose){Object.assign(pos,savedPose);savedPose=null}
  cancelAnimationFrame(frame);reset();overlay?.close();overlay?.remove();overlay=null
  gl?.getExtension('WEBGL_lose_context')?.loseContext();gl=null
 }
 function select(id){close();callback(id)}
 function open(data,cb){
  if(overlay)return
  const targets=data.bridge?lift:stations
  if(data.bridge){savedPose={...pos};Object.assign(pos,{x:0,z:1,yaw:0,pitch:-.04})}
  info=data;callback=cb;target=null;dirty=true
  overlay=document.createElement('dialog');overlay.className='cell3d';overlay.setAttribute('aria-label','감방 탐색')
  overlay.innerHTML='<canvas aria-label="드래그로 둘러보기"></canvas><div class="roomhud">감방 07　·　기한 '+data.day+'<button data-room="seat">기계에 앉기</button></div><span class="cross">+</span><div class="stick" aria-label="이동 패드"><i></i></div><button class="interact" disabled>시설에 다가가세요</button><small class="hint">WASD 이동 · 드래그 / 방향키 시점 · E 사용</small><div class="quick">'+stations.map(([id,t])=>'<button data-room="'+id+'">'+t+'</button>').join('')+'</div>'
  if(data.bridge){
   overlay.setAttribute('aria-label','승강기로 가는 통로')
   overlay.querySelector('.roomhud').innerHTML='승강기까지 건너세요<button data-room="lift">이동 건너뛰기</button>'
   overlay.querySelector('.quick').innerHTML='<button data-room="back">철문으로 돌아가기</button>'
  }
  document.body.append(overlay);overlay.showModal();canvas=overlay.querySelector('canvas')
  const pad=overlay.querySelector('.stick'),use=overlay.querySelector('.interact'),hint=overlay.querySelector('.hint')
  overlay.oncancel=e=>{e.preventDefault();close()}
  overlay.onclick=e=>{if(e.target.dataset.room)select(e.target.dataset.room)}
  use.onclick=()=>{if(target)select(target)}
  if(matchMedia('(pointer:coarse)').matches)hint.textContent='왼쪽 패드로 이동 · 화면을 밀어 둘러보기'
  let paint
  try{paint=build()}catch(e){hint.textContent=e.message;pad.hidden=true;return}
  let tap
  canvas.onpointerdown=e=>{tap=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY]}
  canvas.onpointermove=e=>{
   if(drag?.[0]!==e.pointerId)return
   pos.yaw+=(e.clientX-drag[1])*.006;pos.pitch=clamp(pos.pitch-(e.clientY-drag[2])*.005,-.98,.98)
   drag=[e.pointerId,e.clientX,e.clientY];dirty=true
  }
  canvas.onpointerup=e=>{
   if(!tap||Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>8)return
   // Project the facility centres using the same camera as the vertex shader.
   const rect=canvas.getBoundingClientRect(),c=Math.cos(pos.yaw),sn=Math.sin(pos.yaw),b=Math.cos(pos.pitch),a=Math.sin(pos.pitch)
   let best=Infinity,chosen
   for(const [id,,x,z,w,d] of targets){
    const dx=x-pos.x,dz=z-pos.z,h=({toilet:.65,drawer:.7,surgery:1.05}[id]||1.48)-1.52
    const depth=sn*dx-c*dz,dist=b*depth+a*h
    if(dist<.2||dist>3.8)continue
    const scale=.675*rect.height/dist
    const u=(e.clientX-rect.left-rect.width/2)/scale-c*dx-sn*dz
    const v=(e.clientY-rect.top-rect.height/2)/scale+b*h-a*depth
    if(Math.abs(u)<Math.max(w,d)/2+.12&&Math.abs(v)<.75&&dist<best){chosen=id;best=dist}
   }
   if(chosen)select(chosen)
  }
  canvas.onlostpointercapture=()=>{drag=null}
  const move=e=>{
   if(stick!==e.pointerId)return
   const r=pad.getBoundingClientRect();side=clamp((e.clientX-r.left-r.width/2)/36,-1,1);forward=clamp((r.top+r.height/2-e.clientY)/36,-1,1)
   pad.firstChild.style.transform='translate('+side*30+'px,'+(-forward*30)+'px)'
  }
  pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);move(e)}
  pad.onpointermove=move;pad.onlostpointercapture=()=>{stick=null;forward=side=0;pad.firstChild.style.transform=''}
  overlay.onkeydown=e=>{
   if(e.code==='KeyE'&&target&&!e.repeat){select(target);return}
   if(/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(e.code)){e.preventDefault();keys.add(e.code)}
  }
  overlay.onkeyup=e=>keys.delete(e.code)
  last=performance.now()
  function loop(t){
   if(!overlay)return
   const dt=clamp((t-last)/1000,0,.06);last=t
   if(keys.size||forward||side){
    pos.yaw+=dt*2*(keys.has('ArrowRight')-keys.has('ArrowLeft'))
    pos.pitch=clamp(pos.pitch+dt*(keys.has('ArrowUp')-keys.has('ArrowDown')),-.98,.98)
    const f=forward+keys.has('KeyW')-keys.has('KeyS'),r=side+keys.has('KeyD')-keys.has('KeyA'),v=dt*2.4/Math.max(1,Math.hypot(f,r))
    const c=Math.cos(pos.yaw),s=Math.sin(pos.yaw),x=pos.x+v*(f*s+r*c),z=pos.z+v*(-f*c+r*s)
    if(free(x,pos.z))pos.x=x;if(free(pos.x,z))pos.z=z;dirty=true
   }
   if(dirty){
    paint();dirty=false;target=null;let best=0,name=''
    for(const [id,t,x,z] of targets){
     const dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz),aim=(dx*Math.sin(pos.yaw)-dz*Math.cos(pos.yaw))/d
     if(d<2.7&&aim>.78&&aim/d>best){best=aim/d;target=id;name=t}
    }
    use.disabled=!target;use.textContent=target?name+' 사용 [E]':data.bridge?'승강기까지 '+Math.ceil(pos.z+18)+' m':'시설에 다가가세요'
   }
   frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop)
 }
 window.addEventListener('blur',reset);window.addEventListener('resize',()=>dirty=true)
 return {open,close,active:()=>!!overlay}
})()
