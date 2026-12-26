// Low-resolution marbling, drawn at a limited frame rate.
const canvas=document.querySelector('#felt'),ctx=canvas.getContext('2d'),w=canvas.width=216,h=canvas.height=128
const img=ctx.createImageData(w,h),motion=matchMedia('(prefers-reduced-motion: reduce)')
let last=-1000,mode='',reduce=false,ante=1
const palettes={
 celestial:['141f45','182555','21366b','2e4782','47529c','544282','363461','182049'],
 arcana:['271b37','42294f','563566','714680','935980','70406b','45294b','271b37'],
 spectral:['102b37','173c50','21556b','287980','359486','286978','1d4350','132635'],
 buffoon:['301909','583009','994d08','c67009','f69f12','b65a06','753606','42230c'],
 standard:['1c3439','284650','3e5365','525774','725767','62444c','43363f','24383e'],
 title:['142037','203554','267798','4bb9b4','f6c28a','ef5342','a82e40','192336'],
 play:['123539','164640','1a5048','20594e','246052','21584f','184e46','153e3c'],
 shop:['123539','164640','1a5048','20594e','246052','21584f','184e46','153e3c'],
 boss:['241414','381714','592319','793024','90372a','62201c','411715','2d1616']
}
for(const k in palettes)palettes[k]=palettes[k].map(hex=>hex.match(/../g).map(n=>parseInt(n,16)))
export function background(k,quiet,a=1){ante=a;if(k!==mode||quiet!==reduce){mode=k;reduce=quiet;paint(performance.now())}music()}
function paint(time){
 last=time
 const t=time/9500,p=palettes[mode]||palettes.title
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const u=(x-w*.5)/h,v=y/h-.48,r=Math.hypot(u,v),a=Math.atan2(v,u)+r*5-t*.43
  const f=Math.sin(3*a+2*Math.sin(5*u+t)+Math.cos(7*v-t))+Math.sin(9*r-2*a+t)*.65
  const z=3.9+3.8*Math.sin(2*f+Math.sin(7*f+t)*.27+1.6*r),color=p[Math.floor(z)]
  const shade=(1-.38*r)*(1+((x*37+y*61+x*y*13)%19-9)*.004)
  for(let j=0;j<3;j++)img.data[i+j]=color[j]*shade
  img.data[i+3]=255
 }
 ctx.putImageData(img,0,0)
}
setInterval(()=>{if(!document.hidden&&!reduce&&!motion.matches&&performance.now()-last>95)paint(performance.now())},110)
const glyph={B:[30,17,17,30,17,17,30],A:[14,17,17,31,17,17,17],L:[16,16,16,16,16,16,31],T:[31,4,4,4,4,4,4],R:[30,17,17,30,20,18,17],O:[14,17,17,17,17,17,14]}
export function logo(){
 return '<svg viewBox="0 0 41 8" role="img" aria-label="BALATRO" shape-rendering="crispEdges">'+[1,0].map(d=>[...'BALATRO'].map((g,i)=>glyph[g].map((row,y)=>[0,1,2,3,4].map(x=>row&(16>>x)?'<rect x="'+(6*i+x)+'" y="'+(y+d)+'" width="1.02" height="1.02" fill="'+(d?'#772f41':y===6?'#f6bd83':'#fff4d5')+'"/>':'').join('')).join('')).join('')).join('')+'</svg>'
}
let ac,settings
function tone(hz,duration,volume,wave='sine',delay=0,end=hz,music=false){
 if(!ac||!(music?settings.music:settings.sound))return
 volume*=(settings[music?'musicVolume':'soundVolume']??80)/80
 if(!volume)return
 const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+duration+.01)
}
export function audio(opts){
 settings=opts
 if(!window.AudioContext)return
 // One audio device per page: opening a second one froze the page for 0.3-0.7s as the run began (E1-P4g).
 ac??=window.sharedAudio??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 music()
}
// Filtered paper and impact transients share a short noise buffer. Schedule
// against the audio clock so rapid dealing stays in time on mobile.
let paper
function noise(hz,duration,volume,delay=0){
 if(!paper){
  paper=ac.createBuffer(1,Math.ceil(ac.sampleRate*.32),ac.sampleRate)
  const data=paper.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const t=ac.currentTime+delay,b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
 b.buffer=paper;f.type='bandpass';f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(hz*.44,t+duration)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 b.connect(f).connect(g).connect(ac.destination);b.start(t);b.stop(t+duration)
}
export function sound(k,n=0){
 if(!ac||!settings.sound)return
 const level=(settings.soundVolume??80)/80
 if(!level)return
 if(k==='boss'){tone(145,.64,.12,'triangle',0,65);tone(97,.75,.095,'sine',.11,49);noise(470,.29,.13*level);return}
 if(k==='jimbo'){
  for(let i=0;i<4;i++){
   const f=[310,415,365,275,455][(i+n)%5],t=i*.066
   tone(f,.09,.046,'triangle',t,f*(i%2?.74:1.18));tone(f*2.8,.072,.016,'sine',t,f*2.1)
  }
  return
 }
 if(k==='slide'){noise(3600,.075,.09*level,n);tone(195,.055,.036,'triangle',n+.038,118);return}
 if(k==='coin'){tone(1610,.16,.04,'sine',n);tone(4160,.22,.022,'sine',n+.016);return}
 if(k==='tally'){tone(96,.3,.14,'sine',0,43);noise(1250,.16,.11*level);tone(485,.19,.065,'triangle',.055,580);return}
 if(k==='again'){tone(530,.11,.06,'triangle',0,690);tone(810,.12,.048,'sine',.045);return}
 if(k==='pack'){noise(6100,.25,.19*level);noise(2300,.2,.14*level,.095);tone(142,.32,.12,'sine',.08,42);sound('deal');[247,370,494,740].forEach((f,i)=>tone(f,.38,.065,'triangle',i*.05,f*1.025));return}
 if(k==='magic'){[523,659,784,1047].forEach((f,i)=>tone(f,.46,.06,'sine',i*.055));return}
 if(k==='glass'){for(let i=0;i<10;i++)tone(1450+i*173,.16+i*.023,.028,'sine',i*.013,600+i*207);return}
 if(k==='multiply'){const f=210*2**(Math.min(n,18)/18);tone(f,.24,.105,'triangle',0,f*1.5);tone(f*3,.29,.055,'sine');return}
 if(k==='mult'){tone(440*2**(Math.min(20,n)/16),.18,.085,'triangle');return}
 if(['deal','discard','tap'].includes(k)){
  const len=ac.sampleRate*(k==='tap'?.049:.16),b=ac.createBuffer(1,len,ac.sampleRate),data=b.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.12*level*(1-i/len)**2
  const src=ac.createBufferSource(),f=ac.createBiquadFilter();src.buffer=b;f.type='bandpass';f.frequency.value=k==='discard'?950:2400
  src.connect(f).connect(ac.destination);src.start();tone(k==='tap'?410:240,.08,.085,'triangle',0,115)
 }else if(k==='point'){const f=240*2**(Math.min(16,n)/11);tone(f,.18,.089,'triangle',0,f*1.02);tone(3860+n%8*65,.075,.022,'sine');tone(112,.12,.08,'sine',0,55);noise(1650,.056,.08*level)}
 else if(k==='money'){[880,1320,1760].forEach((f,i)=>tone(f,.32,.045,'sine',i*.064))}
 else if(k==='lose'){[311,294,247,165].forEach((f,i)=>tone(f,.65,.1,'triangle',i*.16))}
 else [392,494,587,784,988].forEach((f,i)=>tone(f,.44,.09,'triangle',i*.07))
}
// Loops: 1 main, 2 shop, 3 booster packs, 4 boss blind, 5 main from ante 4,
// 6 main from ante 7 and endless, 7 final boss, 8 ending (plays once). Stingers play once:
// 9 boss cleared, 10 final boss cleared, 11 game over; 12 loops in Celestial packs. A file that is not
// there yet falls back to the next choice, so slots can be filled later.
// Each plays through a gain node so the volume slider works on iOS too.
const packs=['arcana','celestial','spectral','buffoon','standard']
function choices(k){
 if(k==='shop')return [2]
 if(k==='celestial')return [12,3]
 if(packs.includes(k))return [3]
 if(k==='boss')return ante>=8?[7,4]:[4]
 if(k==='ending')return [8,1]
 if(k==='play')return ante>=7?[6,5,1]:ante>=4?[5,1]:[1]
 return [1]
}
// Slots whose mp3 is in dist/audio. Add a number here when its file lands;
// the others are never requested and fall back as described above.
const shipped=new Set(globalThis.__balatroBgm||[1,2,3,4,5,6,7,8,9,10,11,12]),once=new Set([8,9,10,11])
const tracks={},missing=new Set([5,6,7,8,9,10,11,12].filter(n=>!shipped.has(n)))
const trackFor=k=>choices(k).find(n=>!missing.has(n))||(missing.has(1)?0:1)
let playing=0,sting=null
function track(n){
 if(!tracks[n]){
  const el=new Audio(globalThis.__balatroLocalTracks?.[n]??'audio/bgm-balatro-'+String(n).padStart(2,'0')+'.mp3')
  el.loop=!once.has(n);el.preload=once.has(n)?'metadata':'auto'
  el.addEventListener('error',()=>{if(missing.has(n))return;missing.add(n);if(sting?.n===n)sting=null;music()})
  const gain=ac.createGain();gain.gain.value=0
  ac.createMediaElementSource(el).connect(gain).connect(ac.destination)
  tracks[n]={el,gain}
 }
 return tracks[n]
}
function fade(t,to,time=.8){
 const g=t.gain.gain,now=ac.currentTime
 g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(to,now+time)
}
export function music(){
 if(!ac)return
 const want=settings?.music&&!document.hidden&&(settings.musicVolume??80)>0&&!sting?.live?trackFor(mode):0
 const level=.55*(settings?.musicVolume??80)/80
 for(const [n,t] of Object.entries(tracks))if(+n!==want){if(sting?.n!==+n)t.finished=false;if(t.el.paused||sting?.n===+n)continue
  fade(t,0)
  clearTimeout(t.stop);t.stop=setTimeout(()=>{if(playing!==+n)t.el.pause()},850)
 }
 playing=want
 if(!want)return
 const t=track(want)
 if(missing.has(want))return
 if(t.finished)return
 if(once.has(want)&&!t.el.onended)t.el.onended=()=>{t.finished=true}
 clearTimeout(t.stop)
 fade(t,level)
 if(t.el.paused)t.el.play().catch(()=>{})
}
// Stingers duck the loop, play once, then the loop fades back in.
export function stinger(name){
 const n={boss:9,final:10,lose:11}[name]
 if(!ac||!n||missing.has(n)||!settings?.music||document.hidden||!((settings.musicVolume??80)>0))return
 const t=track(n),level=.62*(settings.musicVolume??80)/80
 if(sting&&sting.n!==n){sting.t.el.pause()}
 // Duck the loop only once the stinger really plays, so a slot without a
 // file never makes the music dip.
 const s={n,t,live:false};sting=s;clearTimeout(t.stop)
 t.el.currentTime=0;t.gain.gain.cancelScheduledValues(ac.currentTime);t.gain.gain.setValueAtTime(level,ac.currentTime)
 const done=()=>{if(sting!==s)return;sting=null;music()}
 t.el.onplaying=()=>{if(sting===s&&!s.live){s.live=true;music()}}
 t.el.onended=done
 t.el.play().catch(done)
 return true
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sting){sting.t.el.pause();sting=null}music()})
