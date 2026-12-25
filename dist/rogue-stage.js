// Optional presentation only. No game imports, game RNG, round timers or save writes.
;(()=>{
 const id=document.currentScript.dataset.stage
 // Pitch, accent, enamel and original line art for each game's seal.
 const themes={
  gamblers:[146.83,'#ffdc8a','#156255','M13 19L31 12L40 38L22 45ZM30 17L49 20L45 48L26 45Z M39 25L44 33L37 40L32 32Z'],
  inscryption:[110,'#ffc878','#762e1a','M10 32Q32 5 54 32Q32 59 10 32ZM32 21A11 11 0 1 0 32.1 21M32 26L35 32L32 38L29 32ZM32 9V15M15 14L20 20M49 14L44 20'],
  passant:[164.81,'#a9ecff','#2c4675','M17 49H48L45 43H23Q37 35 33 27L18 33L14 27L24 17L23 11L33 16Q48 16 45 43M28 22H29M35 19Q43 27 40 36'],
  guseulbi:[196,'#ffecbc','#146f72','M32 10Q28 19 19 29A16 16 0 1 0 45 29Q36 19 32 10ZM24 32Q20 40 29 44M43 14V24M38 19H48'],
  landlord:[220,'#ffe299','#862c46','M12 30L32 13L52 30H46V47H18V30ZM26 47V33H38V47M29 25H35'],
  cloverpit:[98,'#c5ff91','#3c4920','M32 32C8 30 11 10 24 18C32 6 42 22 32 32C33 9 57 17 47 27C60 37 41 45 32 32C52 43 34 59 29 46C12 55 13 34 32 32Q30 45 43 51'],
  gambonanza:[174.61,'#ffe4a6','#793b58','M14 14H22V21H29V14H35V21H42V14H50V27L43 31L46 43H49V49H15V43H18L21 31L14 27ZM21 31H43M18 43H46M30 37H34'],
  balatro:[233.08,'#fff2ab','#aa3152','M14 26L24 38L32 17L40 38L50 26L45 44H19ZM21 49H43M32 9V12M11 20L13 21M53 20L51 21'],
  roguehanafuda:[207.65,'#fff1cc','#983532','M32 25C14 6 50 6 32 25C53 5 61 37 39 32C65 43 35 60 35 39C31 64 5 43 25 35C1 36 12 5 32 25ZM32 27A5 5 0 1 0 32.1 27']
 }
 if(!themes[id])return
 const [root,gold,ink,path]=themes[id],key='stage-v1-'+id
 const opts={motion:1,light:0,shake:0,effects:55,music:0,room:0}
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  for(const k in opts)if(Number.isFinite(saved?.[k]))opts[k]=Math.min(k==='motion'?2:k==='shake'||k==='light'?1:100,Math.max(0,saved[k]))
 }catch{}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const still=()=>!opts.motion||reduce.matches||document.body.matches('.quiet,.quietMotion')
 const seal='<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="'+ink+'" stroke="'+gold+'" stroke-width="2"/><circle cx="32" cy="32" r="26" fill="none" stroke="'+gold+'" stroke-dasharray="1 3"/><path fill="none" stroke="'+gold+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" d="'+path+'"/></svg>'
 const mark='url("data:image/svg+xml,'+encodeURIComponent(seal)+'")'
 document.documentElement.style.setProperty('--stage-seal',mark)
 // Small landscape illustrations inlined in both web and offline receipts.
 function illustration(win){
  const sky=win?ink:'#392637',hue=win?gold:'#ecaa8e'
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const buildings=repeat(10,i=>{
   const h=24+i*13%30,x=i*25
   return '<path d="M'+x+' 85v-'+h+'l11 -8 11 8v'+h+'Z"/><path stroke="'+hue+'" opacity=".78" stroke-width="4" stroke-dasharray="3 4" d="M'+(x+5)+' '+(92-h)+'h12"/>'
  })
  const forest=repeat(16,i=>{
   const h=12+i*19%40
   return '<path transform="translate('+i*16+' 84)" d="M-9 0L0 -'+h+'L9 0Z"/>'
  })
  const city=['landlord','cloverpit','gamblers'].includes(id)
  const trees=['inscryption','roguehanafuda'].includes(id)
  const landscape=city?buildings:trees?forest:repeat(8,i=>'<path d="M'+i*32+' 82v-31h6v6h5v-6h6v6h5v-6h6v31Z"/>')
  const detail={
   gamblers:'M40 25l19 -7 9 26 -19 7zM60 22l21 4 -4 28 -21 -4zM65 36l5 -6 4 8 -6 6z',
   inscryption:'M63 8Q53 22 63 24Q73 22 63 8ZM56 28h14v24H56ZM48 52h30M52 56h22',
   passant:'M38 52h48M44 47h36l-5 -8 5 -17 -12 7 -6 -14 -7 14 -13 -7 6 17z',
   guseulbi:'M65 12a20 20 0 1 0 .1 0M65 19a13 13 0 1 0 .1 0M65 9v46M42 32h46M49 16l32 32M49 48l32 -32',
   landlord:'M58 33a11 11 0 1 0 -6 5L72 56l6 -5 -6 -6 4 -4 -6 -6 -4 4zM46 26a4 4 0 1 0 .1 0',
   cloverpit:'M42 20h45v26H42ZM57 20v26M72 20v26M46 27h7l-5 12M61 27h7l-5 12M76 27h7l-5 12',
   gambonanza:'M50 51h30l-5 -7 -5 -2 -2 -10a10 10 0 1 0 -7 0l-2 10 -5 2zM55 37h19',
   balatro:'M39 38L34 17l19 12 11 -19 11 19 19 -12 -5 21zM44 44h40M49 50h30',
   roguehanafuda:'M31 47Q50 45 72 13Q72 30 62 39L91 29Q81 46 53 48ZM44 48l-15 9M50 48l-11 11'
  }[id]
  const side='<path d="M0 58Q58 9 124 49T242 39V84H0Z" fill="#fff" opacity=".09"/><g fill="#0b101e" opacity=".76">'+landscape+'</g><path fill="'+sky+'" stroke="'+hue+'" stroke-width="1.7" stroke-linejoin="round" d="'+detail+'"/>'
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 86"><defs><radialGradient id="halo"><stop stop-color="'+hue+'"/><stop offset="1" stop-color="'+sky+'"/></radialGradient></defs><rect width="480" height="86" rx="12" fill="'+sky+'"/><ellipse cx="240" cy="48" rx="164" ry="72" fill="url(#halo)" opacity=".65"/>'+
   repeat(34,i=>'<circle fill="'+hue+'" opacity=".65" cx="'+(7+i*71%460)+'" cy="'+(6+i*17%39)+'" r="'+(i%4===0?1.5:.7)+'"/>')+
   side+'<g transform="translate(480 0) scale(-1 1)">'+
   (id==='cloverpit'?side.replace('<path fill="'+sky+'"','<path transform="translate(129 0) scale(-1 1)" fill="'+sky+'"'):side)+'</g>'+
   '<g stroke="'+hue+'" fill="none"><rect x="2" y="2" width="476" height="82" rx="10"/><path d="M103 41h89l7 4 -7 4h-65M377 41h-89l-7 4 7 4h65"/></g>'+
   '<g transform="translate(208 11)">'+seal+'</g></svg>'
  return '<img alt="" width="480" height="86" style="display:block;width:100%;height:auto;max-height:72px;object-fit:contain;margin:6px auto" src="data:image/svg+xml,'+encodeURIComponent(svg)+'">'
 }
 const ribbons=[illustration(false),illustration(true)]
 // One 5×5 sheet per game. The first two rows are paired expressions.
 const sheet='folio-'+id+'.webp'
 const css=document.documentElement.style
 css.setProperty('--folio','url("'+sheet+'")')
 const tile=n=>'var(--folio) '+(n%5*25)+'% '+(Math.floor(n/5)*25)+'% / 500% 500% no-repeat'
 const extra=id==='gamblers'?9:id==='gambonanza'?3:0
 if(extra)css.setProperty('--rivals','url("'+('rivals-'+id+'.webp')+'")')
 function expression(index,hurt){
  if(index<5||index>=5+extra)return tile(index%5+(hurt?5:0))
  const i=index-5,rows=extra/3*2,y=Math.floor(i/3)*2+(hurt?1:0)
  return 'var(--rivals) '+(i%3*50)+'% '+(y*100/(rows-1))+'% / 300% '+(rows*100)+'% no-repeat'
 }
 function portrait(i,hurt,cls){
  if(opts.light||i<0||i>=5+extra)return ''
  return '<span class="'+cls+'" aria-hidden="true" data-stamp="face-'+i+'" style="background:'+expression(i,hurt)+'"></span>'
 }
 let zone=0,role=0,urgent=false,ending=0,variant=0
 function scene(area=0,warning=false,major=false,end=0,actor=area,chapter=0){
  const index=n=>Number.isInteger(n)?((n%5)+5)%5:0
  const next=index(area),cast=Number.isInteger(actor)&&actor>=0&&actor<5+extra?actor:index(actor)
  if(zone!==next||boss!==!!major||ending!==end||role!==cast||variant!==chapter)beat=0
  zone=next;role=cast;urgent=!!warning;boss=!!major;ending=end;variant=chapter
  css.setProperty('--folio-land',tile(20+zone))
  css.setProperty('--folio-face',expression(role,urgent))
 }
 function stamp(n,cls='',size=32){
  if(opts.light||!Number.isInteger(n)||n<0||n>24)return ''
  return '<i aria-hidden="true" class="'+cls+'" data-stamp="'+n+'" style="display:inline-block;vertical-align:middle;border-radius:22%;box-shadow:inset 0 0 0 1px #ffd87999;'+(size?'width:'+size+'px;height:'+size+'px;':'')+'background:'+tile(n)+'"></i>'
 }
 function album(box){
  const shelf=document.createElement('details')
  shelf.innerHTML='<summary>그림 모음 · 표정과 소품, 배경</summary>'
  const grid=document.createElement('div')
  grid.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:3px;padding:8px 0'
  for(let i=0;i<25;i++){
   const item=document.createElement('span')
   item.style.cssText='aspect-ratio:1;border-radius:6px;background:'+tile(i)
   grid.append(item)
  }
  for(let j=0;j<extra*2;j++){
   const item=document.createElement('span')
   item.style.cssText='aspect-ratio:1;border-radius:6px;background:'+expression(5+Math.floor(j/2),j%2)
   grid.append(item)
  }
  shelf.append(grid);box.append(shelf)
 }
 // Each game has independent boss, victory and defeat melodies.
 const scores={
  gamblers:[[0,3,6,7,12,10,6,3],[0,4,7,11,14,12,7,12],[7,6,3,0,-2,-5,-9,-12]],
  inscryption:[[0,1,7,1,0,-5,-1,6],[0,7,14,15,19,14,12,7],[12,7,3,1,0,-5,-8,-12]],
  passant:[[0,7,12,3,5,10,6,7],[7,12,16,19,24,19,16,12],[12,10,8,7,3,5,2,0]],
  guseulbi:[[0,9,7,14,12,7,4,2],[0,4,9,14,16,21,19,12],[9,7,4,2,0,2,-3,-5]],
  landlord:[[0,3,7,10,9,7,3,-2],[0,7,4,12,9,16,14,12],[4,3,0,-5,-2,-3,-7,-12]],
  cloverpit:[[0,0,1,-6,0,6,1,-1],[0,3,7,12,15,19,14,12],[0,1,-1,-6,-5,-8,-11,-12]],
  gambonanza:[[0,5,6,10,12,6,5,3],[0,12,7,16,12,19,21,24],[10,7,5,3,5,0,-2,-5]],
  balatro:[[0,4,7,10,13,12,6,7],[4,7,10,14,16,12,19,24],[10,9,5,4,0,-2,-5,-8]],
  roguehanafuda:[[0,2,5,9,7,2,0,-3],[0,7,9,14,12,16,19,12],[12,9,7,2,5,2,0,-5]]
 }[id]
 const guardian='guardian-'+id+'.webp',vista='vista-'+id+'.webp'
 document.documentElement.style.setProperty('--rogue-vista','url("'+vista+'")')
 // Caption, focal point of the prop (%), musical pulse, timbre, room resonance.
 const [place,xProp,yProp,pulse,wave,band]={
  gamblers:['지하 주점',52,76,550,'triangle',330],
  inscryption:['달빛 오두막',50,74,780,'sine',220],
  passant:['설산의 성채',51,74,600,'triangle',890],
  guseulbi:['물안개 정원',51,70,510,'sine',1600],
  landlord:['황혼의 거리',70,69,470,'triangle',540],
  cloverpit:['폐쇄된 오락실',46,69,660,'square',130],
  gambonanza:['황금 축제',52,74,430,'triangle',770],
  balatro:['별빛 극장',50,75,490,'sine',410],
  roguehanafuda:['매화 정자',55,78,710,'triangle',1080]
 }[id]
 function art(win){
  if(opts.light)return ribbons[win?1:0]
  const intro=win===undefined
  const tint=intro||win?'none':'grayscale(.78) brightness(.68)'
  const rim=intro||win?gold:'#ce957e'
  return `<span data-panorama style="position:relative;isolation:isolate;overflow:hidden;display:block;width:100%;max-width:480px;height:clamp(58px,10svh,82px);margin:6px auto;border-radius:12px;background:${ink};box-shadow:inset 0 0 0 1px ${rim};pointer-events:none">
   <img alt="" src="${vista}" style="position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);border-radius:11px;object-fit:cover;object-position:center ${({gamblers:68,inscryption:70,passant:38,gambonanza:65,balatro:64})[id]||55}%;filter:${tint}">
   <img alt="" src="${guardian}" style="position:absolute;inset:5% auto auto 3%;width:auto;height:90%;aspect-ratio:1;border:2px solid ${rim};box-sizing:border-box;border-radius:50%;box-shadow:0 2px 7px #0009;filter:${tint}">
   <span style="position:absolute;right:3%;bottom:10%;font:700 13px/1.5 system-ui;letter-spacing:0;padding:2px 9px;border-radius:8px;color:${rim};background:#100f19e6">${place}</span></span>`
 }

 const voices=new Set(),flights=new Set()
 let ctx,out,noise,beat=0,timer,boss=false,last=-Infinity
 const volume=()=>document.hidden?0:Math.max(0,Math.min(1,Number(window.deskVolume?.()||0)))
 function open(){
  if(!volume()||!window.AudioContext)return false
  if(!ctx){
   ctx=window.sharedAudio??=new AudioContext()
   out=ctx.createDynamicsCompressor()
   out.connect(ctx.destination)
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   let n=73
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++){n=n*16807%2147483647;samples[i]=n/1073741824-1}
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  return true
 }
 function note(freq,end,delay,duration,type,level,pan=0){
  if(!level||voices.size>=12)return
  const time=ctx.currentTime+delay,gain=ctx.createGain()
  const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator()
  let node=source
  if(type==='noise'){
   source.buffer=noise
   node=ctx.createBiquadFilter();node.type='bandpass';node.frequency.value=freq
   source.connect(node)
  }else{
   source.type=type;source.frequency.setValueAtTime(freq,time)
   source.frequency.exponentialRampToValueAtTime(end,time+duration)
  }
  node.connect(gain)
  gain.gain.setValueAtTime(.00001,time)
  gain.gain.exponentialRampToValueAtTime(level,time+Math.min(duration*.18,.08))
  gain.gain.exponentialRampToValueAtTime(.00001,time+duration)
  if(ctx.createStereoPanner&&pan){
   const stereo=ctx.createStereoPanner();stereo.pan.value=pan;gain.connect(stereo);stereo.connect(out)
  }else gain.connect(out)
  voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect()}
  source.start(time);source.stop(time+duration+.01)
 }
 function hush(){
  clearTimeout(timer);timer=null
  for(const v of voices){try{v.stop()}catch{}}
  voices.clear()
 }
 function loop(){
  clearTimeout(timer);timer=null
  if(!(opts.music||opts.room)||!volume()||!open())return
  const v=volume()/100
  const bar=Math.floor(beat/8)%4,step=beat++%8,minor=['inscryption','cloverpit','gamblers'].includes(id)
  const epilogue=id==='cloverpit'&&ending&&({2:[7,0,3,10,6,7,1,0],4:[1,0,6,1,-5,-6,-11,-12]})[variant]
  const seq=epilogue|| (ending?scores[ending>0?1:2]:boss?scores[0]:({
   gamblers:[0,3,7,10,12,10,5,7],inscryption:[0,7,12,10,3,7,5,7],
   passant:[0,7,4,11,12,7,4,2],guseulbi:[0,4,9,12,16,12,9,7],
   landlord:[0,4,7,12,9,7,2,4],cloverpit:[0,0,7,1,0,-5,3,1],
   gambonanza:[0,7,10,12,14,10,7,5],balatro:[0,4,10,7,9,12,16,10],
   roguehanafuda:[0,2,7,9,12,9,7,2]
  })[id])
  const ms=Math.round(pulse*(ending?(ending>0?1.08:1.28):boss ? .74:1))
  const progression=ending?(ending>0?[0,5,7,0]:[0,-5,-2,0]):boss?[0,-1,3,-5]:minor?[0,-2,-4,-5]:[0,5,-3,7]
  const shift=ending?variant%5:boss?role:zone
  const base=root*2**((progression[bar]+shift)/12)
  const f=base*2**(seq[((bar===2?7-step:step)+(boss||ending?shift:0))%8]/12)
  const music=v*opts.music
  if(step!==7||bar%2===0)note(f,f,0,ms*.0016,wave,music*(wave==='square' ? .011 : .036),step%2 ? .14 : -.14)
  if(step%4===0)note(base/2,base/2,0,ms*.003,'triangle',music*.029)
  if(step===3||step===6)note(f*1.5,f*1.5,ms*.00045,ms*.001,'sine',music*.016)
  if(boss&&!ending&&step%2===0)note(root,50,0,.16,'triangle',music*.052)
  if(step%2===0)note(band*(1+bar*.08),0,0,ms*.003,'noise',v*opts.room*.062,step<4?-.45:.45)
  timer=setTimeout(safeLoop,ms)
 }
 function safeLoop(){try{loop()}catch{hush()}}
 function sync(){
  if(!volume())hush()
  else if(!timer&&(opts.music||opts.room))safeLoop()
 }
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pagehide',hush)
 window.addEventListener('pageshow',sync)
 for(const event of ['pointerup','keyup','click','change'])document.addEventListener(event,()=>queueMicrotask(sync))
 function play(kind,pan){
  if(!opts.effects||!volume()||!open())return
  const v=opts.effects*volume()/100
  // Short material transients, independent of the musical loop.
  if(['deal','move','place','stand','hit','coin','combo','win'].includes(kind)){
   const [hz,tail]={
    gamblers:[3500,.12],inscryption:[470,.19],passant:[810,.085],
    guseulbi:[2150,.29],landlord:[1480,.17],cloverpit:[240,.07],
    gambonanza:[1120,.14],balatro:[4500,.075],roguehanafuda:[1850,.055]
   }[id]
   const paper=['gamblers','balatro','roguehanafuda'].includes(id)
   note(hz,hz*.98,.012,tail,paper?'noise':'sine',v*(paper ? .16 : .065),pan)
   if(kind==='coin'||kind==='win')note(hz*.75,hz*.75,.085,tail,'sine',v*.038,-pan)
  }
  const impact={hit:[720,1.4,68],break:[3400,2.2,136],loss:[400,1,43],bust:[1630,1.8,45],danger:[840,2,98],collapse:[290,1.1,36],sacrifice:[2350,.9,51],pierce:[5100,3.5,125]}[kind]
  if(impact){
   const [band,mult,end]=impact
   note(band,0,0,.18,'noise',v*.22,pan)
   note(root*mult,end,0,.27,'triangle',v*.18,pan)
   if(kind!=='hit')note(root,45,.105,.37,'sine',v*.11,pan)
  }else if(['deal','move','place','undo','stand'].includes(kind)){
   note(kind==='deal'?3200:1200,0,0,.09,'noise',v*.23,pan)
   note(kind==='undo'?root:root*2,kind==='undo'?root*3:root,.025,.11,'triangle',v*.09,pan)
  }else{
   const offsets=({intro:[0,7,12],shield:[12,19],coin:[19,24],combo:[7,12,16],win:[0,7,12,16,19],rare:[12,16,24],heal:[4,12],boss:[0,3,-5],check:[12,11]})[kind]||[7,12]
   offsets.forEach((n,i)=>{const hz=root*2**(n/12);note(hz,hz,i*.065,.36,'sine',v*.085,pan)})
  }
 }
 function clear(){
  for(const a of flights)a.cancel()
  flights.clear()
  document.querySelectorAll('[data-stage-pop]').forEach(el=>el.remove())
 }
 function animate(el,frames,ms,done){
  const a=el.animate(frames,{duration:ms/(opts.motion===2?1.8:1),easing:'cubic-bezier(.16,.72,.26,1)'})
  flights.add(a)
  a.onfinish=a.oncancel=()=>{flights.delete(a);done?.()}
 }
 function accent(target,frames,ms){
  if(still()||opts.light||document.hidden||flights.size>=12)return
  const el=document.querySelector(target)
  if(el?.animate)animate(el,frames,ms)
 }
 function cue(kind,label,target,position=0){
  try{
   if(document.hidden)return
   const now=performance.now(),major=['win','loss','boss','rare','bust'].includes(kind)
   if(now-last<65&&!major)return
   last=now
   const el=typeof target==='string'?document.querySelector(target):target
   const rect=el?.getBoundingClientRect()
   const x=rect?rect.left+rect.width/2:innerWidth/2
   const pan=Math.max(-.85,Math.min(.85,position||x/innerWidth*2-1))
   try{play(kind,pan)}catch{}
   if(still()||flights.size>12||!document.body.animate)return
   const bad=['loss','bust','break','danger','sacrifice','collapse','hit','pierce'].includes(kind)
   const color=bad?'#ff8968':kind==='shield'||kind==='heal'?'#8cecff':gold
   if(rect&&el.isConnected&&!opts.light){
    const frames=[{filter:'brightness(1)',translate:'0 0'},{filter:'brightness(1.32) drop-shadow(0 0 5px '+color+')',translate:bad&&opts.shake?'3px 0':'0 -2px'},{filter:'brightness(1)',translate:'0 0'}]
    if(kind==='deal'||kind==='place')frames[0]={opacity:.42,translate:'0 -12px',scale:'.82'}
    if(kind==='deal')frames[0].transform='perspective(280px) rotateY(78deg)'
    if(kind==='bust')frames[1].rotate='-6deg'
    if(kind==='move'||kind==='undo')frames[0].translate=(kind==='undo'?-1:1)*pan*12+'px 0'
    if(['coin','combo','rare','win'].includes(kind))frames[1].scale='1.035'
    if(kind==='sacrifice'||kind==='collapse')frames[1].filter='grayscale(1) brightness(.72)'
    if(kind==='shield'||kind==='heal')frames[1].filter='drop-shadow(0 0 9px '+color+')'
    if(kind==='rare')frames.splice(1,1,{filter:'drop-shadow(0 0 9px '+gold+') brightness(1.16)',scale:'1.045',offset:.42})
    animate(el,frames,kind==='rare'?460:310)
   }
   if(!label&&kind==='rare')label='희귀'
   if(!label)return
   const pop=document.createElement('span')
   pop.dataset.stagePop=kind;pop.setAttribute('aria-hidden','true')
   const y=rect?rect.top+Math.min(rect.height*.32,48):innerHeight*.27
   pop.style.cssText='position:fixed;pointer-events:none;user-select:none;z-index:2147483000;display:flex;align-items:center;gap:7px;max-width:88vw;white-space:nowrap;border:1px solid '+color+';border-radius:24px;background:#10151bf5;color:'+color+';padding:4px 13px 4px 6px;box-shadow:0 5px 18px #0007;font:800 14px/1.2 system-ui;letter-spacing:0;left:'+Math.max(0,Math.min(innerWidth-224,x-112))+'px;top:'+Math.min(innerHeight-65,Math.max(45,y))+'px'
   if(!opts.light){
    const icon=document.createElement('i')
    const size=major?36:26
    const face=bad||kind==='boss'
    const zoom=face?158:214
    const px=face?50:xProp,py=face?34:yProp
    icon.style.cssText='display:block;flex:none;border-radius:50%;width:'+size+'px;height:'+size+'px;box-shadow:0 0 0 1px '+color
    icon.style.background='url("'+guardian+'") '+(50-px*zoom/100)*size/100+'px '+(50-py*zoom/100)*size/100+'px/'+zoom+'% no-repeat,'+mark+' center/cover'
    if(kind==='boss'||bad||kind==='rare'||kind==='combo'||kind==='win'){
     const n=kind==='rare'?10+zone:kind==='combo'?15+zone:role+((bad||urgent)&&kind!=='win'?5:0)
     icon.style.background=kind==='rare'||kind==='combo'?tile(n):expression(role,(bad||urgent)&&kind!=='win')
    }
    pop.append(icon)
    if(major)animate(icon,[{rotate:bad?'14deg':'-24deg',scale:.6},{scale:1.12,offset:.65},{rotate:'0deg',scale:1}],360)
   }
   pop.append(document.createTextNode(label))
   const host=document.querySelector('dialog[open]')||document.fullscreenElement||document.body
   host.append(pop)
   pop.style.left=Math.max(4,Math.min(innerWidth-pop.offsetWidth-4,x-pop.offsetWidth/2))+'px'
   if(id==='guseulbi'&&host===document.body&&document.documentElement.dataset.layout==='landscape'&&matchMedia('(orientation:portrait)').matches){
    pop.style.rotate='90deg'
    pop.style.top='calc(50% - 16px)'
   }
   if(major&&!opts.light){
    for(let j=0;j<8;j++){
     const ray=document.createElement('i'),a=j*Math.PI/4
     ray.style.cssText='position:absolute;pointer-events:none;top:50%;left:50%;width:7px;height:7px;background:'+color+';clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)'
     pop.append(ray)
     if(kind==='rare'){
      const motif={gamblers:'♦',inscryption:'✧',passant:'♞',guseulbi:'◉',landlord:'●',cloverpit:'♣',gambonanza:'♜',balatro:'♠',roguehanafuda:'✿'}[id]
      ray.textContent=motif
      ray.style.cssText='position:absolute;top:46%;left:48%;color:'+gold+';text-shadow:0 1px 3px #100912;font:700 12px/1 system-ui'
     }
     const dx=Math.cos(a)*(pop.offsetWidth/2+24),dy=Math.sin(a)*40
     animate(ray,[{opacity:0},{opacity:1,offset:.25},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(1.8)'}],550,()=>ray.remove())
    }
   }
   animate(pop,[{opacity:0,translate:'0 8px',scale:.85},{opacity:1,translate:'0 0',scale:1,offset:.19},{opacity:1,translate:'0 -6px',offset:.72},{opacity:0,translate:'0 -22px'}],major?1080:730,()=>pop.remove())
  }catch{/* Presentation must not interrupt an action. */}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')clear()})
 document.addEventListener('pointerdown',()=>{if(flights.size)clear()},{capture:true,passive:true})
 reduce.addEventListener?.('change',clear)
 // The game finishes rendering synchronously before this noninteractive title appears.
 function intro(){
  queueMicrotask(()=>{
   if(document.hidden||still()||opts.light||!document.body.animate)return
   const host=document.fullscreenElement||document.body
   const banner=document.createElement('div')
   banner.setAttribute('aria-hidden','true')
   banner.dataset.stagePop='intro'
   banner.style.cssText='position:fixed;pointer-events:none;z-index:2147482999;top:12%;left:50%;translate:-50% 0;width:min(78vw,360px);filter:drop-shadow(0 4px 10px #0008)'
   if(id==='guseulbi'&&document.documentElement.dataset.layout==='landscape'&&matchMedia('(orientation:portrait)').matches){
    banner.style.rotate='90deg'
    banner.style.top='42%'
   }
   banner.innerHTML=art()
   host.append(banner)
   animate(banner,[{opacity:0,clipPath:'inset(0 44% round 12px)'},{opacity:1,clipPath:'inset(0 0 round 12px)',offset:.23},{opacity:1,offset:.74},{opacity:0}],1150,()=>banner.remove())
   try{play('intro',0)}catch{}
  })
 }
 function settings(host){
  const box=document.createElement('details')
  box.innerHTML='<summary>추가 연출과 소리</summary><p>이 게임의 추가 효과에 적용됩니다. 기본 소리가 꺼지면 함께 음소거됩니다.</p>'
  for(const [k,label] of Object.entries({motion:'연출 속도',light:'경량 효과',shake:'피격 흔들림',effects:'추가 효과음',music:'테마 선율',room:'공간 소리'})){
   const row=document.createElement('label'),select=document.createElement('select')
   row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px;margin:4px 0'
   select.style.cssText='min-height:44px;color:#fff;background:#223946;border:1px solid #80a5b4;border-radius:8px;font:inherit;padding:4px'
   select.dataset.channel=k
   const choices=k==='motion'?['끄기','보통','빠르게']:k==='shake'||k==='light'?['끄기','켜기']:[0,20,35,55,75,100]
   choices.forEach((name,i)=>{
    const value=typeof name==='number'?name:i
    select.add(new Option(typeof name==='number'?name+'%':name,value,false,opts[k]===value))
   })
   select.onchange=()=>{
    opts[k]=Number(select.value)
    try{localStorage.setItem(key,JSON.stringify(opts))}catch{}
    clear();hush();sync()
   }
   row.append(label,select);box.append(row)
  }
  const question=host.querySelector('details > summary')
  if(question)question.insertAdjacentHTML('afterend',art())
  box.insertAdjacentHTML('beforeend','<img alt="" src="'+guardian+'" style="display:block;width:min(100%,182px);margin:10px auto;border-radius:16px">')
  const demo=document.createElement('button')
  demo.type='button';demo.textContent='미리 듣기 · 보기'
  demo.onclick=()=>cue('rare','연출 미리보기',demo)
  box.append(demo);host.append(box);album(host)
 }
 window.RogueStage={scene,stamp,portrait,intro,cue,accent,clear,settings,art,theme:danger=>{if(boss!==!!danger){boss=!!danger;beat=0}},still}
})()
