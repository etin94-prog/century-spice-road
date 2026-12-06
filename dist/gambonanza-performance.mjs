import {signatures} from './gambonanza-signatures.mjs'

// Impact glyph, motion path and material. Small coordinates keep the silhouette
// readable over one square. The card supplies the moving figure and score.
export const motions={}
function motif(keys,path,flight,voice){
 for(const key of keys.split(' '))motions[key]={path,flight,voice}
}
motif('bolt','M4 -46L-10 -5H0L-5 27L15 -14H4L12 -46Z','strike','electric')
motif('slash','M-37 26L8 -14L39 -24L0 7Z','strike','metal')
motif('lash','M-36 13Q-6 -42 23 -12T-6 12Q9 5 13 -5Q5 -23 -36 13','strike','metal')
motif('snare','M-28 -17L-16 -6L-13 -13L-8 3L0 11L8 3L13 -13L16 -6L28 -17L18 15L0 22L-18 15Z','clamp','wood')
motif('guard','M0 -26L23 -17L19 12L0 29L-19 12L-23 -17Z M0 -19L-16 -12L-13 9L0 20L13 9L16 -12Z','stamp','metal')
motif('halo','M-30 -18Q0 -37 30 -18Q0 -2 -30 -18M-21 -18Q0 -9 21 -18Q0 -28 -21 -18','lift','bell')
motif('sun','M0 -32L6 -13L23 -23L13 -6L32 0L13 6L23 23L6 13L0 32L-6 13L-23 23L-13 6L-32 0L-13 -6L-23 -23L-6 -13Z','lift','bell')
motif('bloom','M0 0C-43 -47 43 -47 0 0C47 -43 47 43 0 0C43 47 -43 47 0 0C-47 43 -47 -43 0 0','spin','soft')
motif('heart','M0 25L-24 0C-35 -22 -8 -34 0 -14C8 -34 35 -22 24 0Z','lift','soft')
motif('flame','M-20 19L-25 -8L-12 1L1 -35L6 -6L20 -18L18 15L0 27Z','lift','ember')
motif('frost','M-2 -30H2V-9L20 -21L23 -16L5 0L25 13L21 18L2 8V30H-2V8L-21 18L-25 13L-5 0L-23 -16L-20 -21L-2 -9Z','spin','glass')
motif('wave','M-35 3Q-18 -29 0 -4T35 -3Q19 29 0 5T-35 3','spread','soft')
motif('scan','M-30 -20H-16V-17H-27V17H-16V20H-30ZM30 -20H16V-17H27V17H16V20H30ZM-33 -2H33V2H-33Z','scan','electric')
motif('glitch','M-30 -18H12V-11H-30ZM-12 -5H33V0H-12ZM-27 7H18V11H-27ZM-8 16H25V20H-8Z','scan','electric')
motif('prism','M0 -29L29 22H-29ZM0 -16L-17 16H17Z','spin','glass')
motif('hex','M-25 -14L0 -28L25 -14V14L0 28L-25 14ZM-18 -10V10L0 20L18 10V-10L0 -20Z','spin','dark')
motif('stamp','M-25 -25H25V25H-25ZM-19 -19V19H19V-19Z','stamp','wood')
motif('drop','M0 -31Q-41 20 0 25Q41 20 0 -31','stamp','soft')
motif('crash','M0 -33L8 -11L29 -18L17 1L32 15L7 12L0 31L-8 10L-30 16L-16 0L-30 -19L-7 -10Z','stamp','wood')
motif('hatch','M-25 -4L-13 5L-6 -7L4 6L14 -8L25 0Q22 27 0 26Q-23 24 -25 -4','clamp','wood')
motif('split','M-5 -20L-25 0L-5 20L-13 0ZM5 -20L25 0L5 20L13 0Z','spread','glass')
motif('swap','M-30 -9L-14 -21V-12H25V-6H-14V3ZM30 9L14 21V12H-25V6H14V-3Z','spin','electric')
motif('shift dash','M-32 -18L-10 0L-32 18L-20 18L2 0L-20 -18ZM0 -18L22 0L0 18H12L34 0L12 -18Z','strike','wood')
motif('rewind','M0 -22L-28 0L0 22ZM27 -22L0 0L27 22Z','spin','electric')
motif('gate','M-23 25V-11Q0 -45 23 -11V25H17V-9Q0 -34 -17 -9V25Z','lift','dark')
motif('summon rise','M-25 1L0 -28L25 1L5 -8V26H-5V-8Z','lift','bell')
motif('banish veil','M-23 24L-22 -13L-11 9L0 -28L11 9L22 -13L23 24Z','sink','dark')
motif('drain','M0 0Q32 -6 10 -20Q-18 -32 -23 3Q-16 -22 7 -13Q19 -6 0 0Q-32 6 -10 20Q18 32 23 -3Q16 22 -7 13Q-19 6 0 0','sink','dark')
motif('helix','M-17 -26C39 0 -39 0 17 26H9C-47 0 31 0 -25 -26ZM17 -26C-39 0 39 0 -17 26H-9C47 0 -31 0 25 -26Z','spin','glass')
motif('arc comet','M-34 21Q0 -53 34 8Q0 -37 -34 21','arc','soft')
motif('coin gild','M0 -24A21 24 0 1 0 .1 -24M0 -18A15 18 0 1 1 -.1 -18M-2 -10H2V10H-2Z','flip','bell')
motif('reel flip','M-22 -25H22V25H-22ZM-16 -19V19H16V-19ZM-12 -8H11L0 12H-7L4 -3H-12Z','flip','wood')
motif('bubble','M0 -26A26 26 0 1 0 .1 -26M0 -23A23 23 0 1 1 -.1 -23M-18 -6L-14 -14L-6 -18L-10 -12Z','lift','glass')
motif('orbit','M-34 10Q-36 -8 32 -14Q38 7 -34 10M-27 6Q20 3 26 -10Q-13 -5 -27 6','spin','soft')
motif('scatter confetti','M0 -26L5 -5L26 0L5 5L0 26L-5 5L-26 0L-5 -5Z','arc','bell')

const voices={
 // Waveform, pitch bend, impact overtone ratio, decay fraction, noisy attack
 bell:['sine',1,2.71,.98,0],glass:['sine',1.04,3.51,.74,.012],
 soft:['triangle',1.19,2,.86,0],dark:['triangle',.54,.5,.94,.023],
 wood:['triangle',.31,1.47,.36,.07],metal:['square',.75,2.38,.52,.048],
 electric:['sawtooth',.45,1.5,.45,.06],ember:['triangle',.74,.51,.75,.052]
}
// The site-wide game speed (game-speed.js) multiplies on top of the replay tempo.
const pace=speed=>speed/(globalThis.GameSpeed?.factor||1)
export function score(ctx,id,speed=1,signal){
 if(!ctx||signal?.aborted)return
 speed=pace(speed)
 const {motion,travel,hold,notes}=signatures[id]
 const [wave,bend,ratio,decay,noise]=voices[motions[motion].voice]
 const start=ctx.currentTime+.006,impact=start+travel/1000/speed,tail=hold/1000/speed
 const sources=[],bus=ctx.createGain()
 bus.connect(ctx.destination)
 function play(source,t,len,level,body=0){
  const env=ctx.createGain(),g=env.gain
  g.setValueAtTime(0,t)
  g.linearRampToValueAtTime(level,t+Math.min(.006,len*.2))
  if(body)g.exponentialRampToValueAtTime(level*.38,t+len*body)
  g.exponentialRampToValueAtTime(.0001,t+len)
  source.connect(env).connect(bus)
  sources.push(source);source.start(t);source.stop(t+len+.002)
 }
 const hz=n=>440*2**((n-69)/12)
 function note(type,f,to,t,len,vol){
  const o=ctx.createOscillator();o.type=type
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
  play(o,t,len,vol)
 }
 notes.forEach((n,i)=>{
  const t=i===0?start:impact+(i-1)*tail*.48/Math.max(1,notes.length-2)
  const len=i===0?(impact-start)*.98:Math.min(impact+tail-t,tail*decay)
  note(wave,hz(n),hz(n)*bend,t,len,(['square','sawtooth'].includes(wave) ? .045 : .105)*(i?1:.58))
 })
 // Material accents sit at contact, independent of animation frame rate.
 if(id==='thunder')note('triangle',114,32,impact,tail,.16)
 if(id==='blade')note('sawtooth',1360,145,impact,tail*.35,.035)
 if(id==='jokey')for(const beat of [0,.17,.45,.6])note('triangle',185,52,impact+tail*beat,tail*.18,.13)
 if(id==='zen')note('sine',196,196,impact,tail,.09)
 if(id==='anna')note('sine',hz(notes[1])*1.006,hz(notes[1])*1.006,impact+tail*.22,tail*.74,.085)
 const f=hz(notes[1])
 note('sine',f*ratio,f*ratio*bend,impact,tail*.6,.052)
 if(noise){
  // Short broadband contact followed by a quieter pitched tail.
  const duration=Math.min(tail*.62,motion==='bolt' ? .15 : wave==='square' ? .095 : .064)
  const buf=ctx.createBuffer(1,Math.ceil(duration*ctx.sampleRate),ctx.sampleRate),samples=buf.getChannelData(0)
  let seed=travel*hold
  for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;samples[i]=seed/2147483648-1}
  const hit=ctx.createBufferSource();hit.buffer=buf;play(hit,impact,duration,noise,.46)
 }
 const stop=()=>{bus.disconnect();for(const s of sources)s.stop()}
 signal?.addEventListener('abort',stop,{once:true})
 let left=sources.length
 for(const s of sources)s.onended=()=>{if(!--left){signal?.removeEventListener('abort',stop);bus.disconnect()}}
}

const poses={
 strike:['translate(-42%,-36%) rotate(-24deg)','translate(17%,12%) rotate(9deg)'],
 clamp:['scale(1.7,.7)','scale(.82,1.2)'],stamp:['scale(1.8)','scale(1.12,.78)'],
 lift:['translateY(42%) scale(.55)','translateY(-13%) scale(1.12)'],
 sink:['scale(1.45) rotate(-80deg)','scale(.82) rotate(25deg)'],
 spin:['rotate(-130deg) scale(.55)','rotate(18deg) scale(1.15)'],
 flip:['rotateY(-160deg)','rotateY(22deg) scale(1.14)'],
 spread:['scaleX(.2)','scaleX(1.45)'],scan:['translateY(-44%)','translateY(17%)'],
 arc:['translate(-36%,-32%) rotate(-24deg)','rotate(12deg) scale(1.12)']
}
function part(parent,cls,html=''){
 const el=document.createElement('span')
 el.className=cls;el.innerHTML=html;parent.append(el);return el
}
export function duration(id,speed=1){const p=signatures[id];return (p.travel+p.hold)/speed}

// Coordinates are relative to the host (viewport in play, preview strip in the book).
export function perform(host,from,to,id,{audio,signal,speed=1,label='',quietMotion=false}={}){
 if(signal?.aborted)return
 const p=signatures[id],{flight,path}=motions[p.motion],a=p.travel/pace(speed),h=p.hold/pace(speed)
 score(audio,id,speed,signal)
 const fx=part(host,'signature sig-'+p.motion)
 const size=Math.max(34,Math.min(78,to.size||54))
 Object.assign(fx.style,{left:to.x+'px',top:to.y+'px',width:size+'px',height:size+'px',color:p.color})
 const icon=part(fx,'sigIcon',p.svg)
 const badge=label?part(fx,'proc sigName',label):null
 const animations=[]
 const animate=(el,frames,duration,delay=0,easing='ease-out')=>{
  animations.push(el.animate(frames,{duration,delay,easing,fill:'both'}))
 }
 function clear(){
  clearTimeout(timer);signal?.removeEventListener('abort',clear)
  for(const anim of animations)anim.cancel()
  fx.remove()
 }
 const timer=setTimeout(clear,quietMotion?600:a+h+24)
 signal?.addEventListener('abort',clear,{once:true})
 if(quietMotion)return
 const [wind,hit]=poses[flight],dx=from.x-to.x,dy=from.y-to.y
 const lift=flight==='arc'?size:Math.min(size*.45,Math.hypot(dx,dy)*.16)
 const pos=(x,y)=>'translate('+x+'px,'+y+'px) '
 animate(icon,[
  {transform:pos(dx,dy)+'scale(.7)',opacity:.85},
  {offset:a*.55/(a+h),transform:pos(dx*.43,dy*.43-lift)+'scale(.86)'},
  {offset:a/(a+h),transform:'scale(1.18)',opacity:1,filter:'brightness(1.55)'},
  {offset:(a+h*.42)/(a+h),transform:'translateY(-9%) scale(.94)',filter:'brightness(1)',opacity:1},
  {transform:'translateY(-34%) scale(.76)',opacity:0}
 ],a+h,0,'linear')
 const mark=part(fx,'sigMark','<svg viewBox="-48 -48 96 96" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" stroke="#21152a" stroke-width="1.4" d="'+path+'"/></svg>')
 animate(mark,[{transform:wind,opacity:0},{transform:hit,opacity:1,offset:.23},{transform:flight==='sink'?'scale(.08) rotate(170deg)':'scale(1.38)',opacity:0}],h,a)
 if(badge)animate(badge,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.79},{opacity:0}],h,a)
 const count=6+p.notes.length,angle=p.notes[0]*.27
 for(let i=0;i<count;i++){
  const bit=part(fx,'sigBit'),theta=angle+i*Math.PI*2/count
  const radius=size*(.48+(p.notes[i%p.notes.length]%9)/18)
  let x=Math.cos(theta)*radius,y=Math.sin(theta)*radius
  if(flight==='lift'||flight==='flip')y=-Math.abs(y)-size*.23
  if(flight==='strike')y-=x*.48
  if(flight==='spread')x*=1.5
  if(i%3===0)bit.style.color='#fff8ce'
  if(p.motion==='bubble'||p.motion==='coin'||p.motion==='gild')bit.style.borderRadius='50%'
  if(flight==='strike'||p.motion==='confetti')bit.style.height='16%'
  const ends=[{transform:'scale(.28)',opacity:.25},{transform:pos(x*.65,y*.65)+'scale(1.15)',opacity:1,offset:.33},{transform:pos(x,y+size*.16)+'rotate('+i*41+'deg) scale(.42)',opacity:0}]
  animate(bit,ends,h*.91,a+h*.025*(i%4))
  if(flight==='sink')animations.at(-1).effect.updateTiming({direction:'reverse'})
 }
 // Secondary gestures follow the concrete effect, including the eight
 // effects called out in the public 1.5.4b notes.
 const accent=(cls,frames,delay=0,span=1)=>animate(part(fx,'sigAccent '+cls),frames,h*span,a+h*delay)
 if(id==='thunder'){
  accent('sigFlash',[{opacity:0},{opacity:.87,offset:.1},{opacity:0}],0,.48)
  for(const side of [-1,1])accent('sigDust',[{opacity:0},{opacity:1,offset:.16},{opacity:0,transform:pos(side*size*.55,-size*.38)+'scale(1.65)'}],.12,.85)
 }
 if(id==='blade')accent('sigCut',[{transform:'rotate(45deg) scaleX(0)'},{transform:'rotate(45deg) scaleX(1.4)',opacity:1,offset:.32},{transform:'rotate(45deg) scaleY(.1)',opacity:0}],.18,.68)
 if(id==='xi'||id==='warlock')accent('sigSquare',[{transform:'rotateY(90deg)',opacity:0},{transform:'none',opacity:.94,offset:.35},{opacity:0}])
 if(id==='stone')animate(icon,[{filter:'grayscale(1)',opacity:.42},{filter:'none',opacity:1,offset:.66},{opacity:0}],h,a)
 if(id==='zen')for(const d of [0,.26])accent('sigRipple',[{transform:'scale(.25)',opacity:1},{transform:'scale(1.8)',opacity:0}],d,.74)
 if(id==='princess')for(let i=0;i<8;i++){
  const x=(i%3-1),y=Math.floor(i/3)-1
  const dx=i===4?1:x,dy=i===4?1:y
  accent('sigBless',[{opacity:0},{opacity:1,offset:.36},{transform:pos(dx*size,dy*size)+'scale(1.6)',opacity:0}])
 }
 if(id==='jokey')animate(icon,[{translate:'0 0'},{translate:'0 -38%',offset:.4},{translate:'0 0'}],h,a)
 if(id==='anna')accent('sigRipple',[{transform:'scale(.2)',opacity:1},{transform:'scale(1.5)',opacity:0}])
 if(['split','swap','helix','orbit','rewind','glitch'].includes(p.motion)){
  for(const side of [-1,1])animate(part(fx,'sigEcho',p.svg),[
   {opacity:0},{transform:pos(side*size*.62,-size*.16)+'rotate('+side*17+'deg)',opacity:.76,offset:.43},{opacity:0,transform:'scale(.32)'}
  ],h,a)
 }
}
