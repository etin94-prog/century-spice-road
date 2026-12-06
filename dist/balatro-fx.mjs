// Low-resolution marbling, drawn at a limited frame rate. No external media requests.
const canvas=document.querySelector('#felt'),ctx=canvas.getContext('2d'),w=canvas.width=216,h=canvas.height=128
const img=ctx.createImageData(w,h),motion=matchMedia('(prefers-reduced-motion: reduce)')
let last=-1000,mode='',reduce=false
const palettes={
 celestial:['141f45','182555','21366b','2e4782','47529c','544282','363461','182049'],
 arcana:['271b37','42294f','563566','714680','935980','70406b','45294b','271b37'],
 spectral:['102b37','173c50','21556b','287980','359486','286978','1d4350','132635'],
 buffoon:['452334','643041','83394a','a7484a','b96347','99413b','682e39','382033'],
 standard:['1c3439','284650','3e5365','525774','725767','62444c','43363f','24383e'],
 title:['142037','203554','267798','4bb9b4','f6c28a','ef5342','a82e40','192336'],
 play:['123539','164640','1a5048','20594e','246052','21584f','184e46','153e3c'],
 shop:['262438','393040','533440','633841','734345','593441','46303b','322b39'],
 boss:['24223b','362746','503354','633962','714367','583656','46304c','302741']
}
for(const k in palettes)palettes[k]=palettes[k].map(hex=>hex.match(/../g).map(n=>parseInt(n,16)))
export function background(k,quiet){if(k!==mode||quiet!==reduce){mode=k;reduce=quiet;paint(performance.now())}}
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
let ac,beat=0,settings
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
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
export function sound(k,n=0){
 if(!ac||!settings.sound)return
 const level=(settings.soundVolume??80)/80
 if(!level)return
 if(k==='pack'){sound('deal');[247,370,494,740].forEach((f,i)=>tone(f,.38,.065,'triangle',i*.05,f*1.025));return}
 if(k==='magic'){[523,659,784,1047].forEach((f,i)=>tone(f,.46,.06,'sine',i*.055));return}
 if(k==='glass'){for(let i=0;i<10;i++)tone(1450+i*173,.16+i*.023,.028,'sine',i*.013,600+i*207);return}
 if(k==='multiply'){const f=210*2**(Math.min(n,18)/18);tone(f,.24,.105,'triangle',0,f*1.5);tone(f*3,.29,.055,'sine');return}
 if(k==='mult'){tone(440*2**(Math.min(20,n)/16),.18,.085,'triangle');return}
 if(['deal','discard','tap'].includes(k)){
  const len=ac.sampleRate*(k==='tap'?.049:.16),b=ac.createBuffer(1,len,ac.sampleRate),data=b.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.12*level*(1-i/len)**2
  const src=ac.createBufferSource(),f=ac.createBiquadFilter();src.buffer=b;f.type='bandpass';f.frequency.value=k==='discard'?950:2400
  src.connect(f).connect(ac.destination);src.start();tone(k==='tap'?410:240,.08,.085,'triangle',0,115)
 }else if(k==='point'){tone(330*2**(Math.min(20,n)/12),.22,.105,'triangle');tone(112,.12,.08,'sine',0,55)}
 else if(k==='money'){[880,1320,1760].forEach((f,i)=>tone(f,.32,.045,'sine',i*.064))}
 else if(k==='lose'){[311,294,247,165].forEach((f,i)=>tone(f,.65,.1,'triangle',i*.16))}
 else [392,494,587,784,988].forEach((f,i)=>tone(f,.44,.09,'triangle',i*.07))
}
// Original syncopated electric-piano loop.
setInterval(()=>{
 if(!ac||!settings.music||document.hidden)return
 const chords=[[38,53,57,60,64],[43,53,59,62,64],[36,52,55,59,62],[41,52,57,60,64],[35,50,53,57,62],[40,50,56,59,65],[33,48,52,55,59],[45,49,55,58,64]]
 const offset=mode==='boss'?-3:mode==='celestial'?5:mode==='arcana'||mode==='spectral'?-2:0
 const chord=chords[Math.floor(beat/8)%8],step=beat++%8,hz=n=>440*2**((n+offset-69)/12)
 if(mode==='boss'&&step%2===0)tone(85,.23,.08,'sine',0,36,true)
 if(mode==='shop'&&step%2)tone(hz(chord[2]+12),.14,.024,'triangle',.04,undefined,true)
 if(['arcana','spectral','celestial'].includes(mode))tone(hz(chord[1+step%4]+24),1.2,.013,'sine',.08,undefined,true)
 if([0,3,6].includes(step))tone(hz(chord[0]+(step===6?7:0)),.7,.06,'sine',0,undefined,true)
 if([0,3,7].includes(step))chord.slice(1).forEach((n,i)=>tone(hz(n),step===7?.28:1.22,.017,'triangle',i*.014,undefined,true))
 if(step===2||step===5)tone(hz(chord[step===2?4:3]+12),.68,.018,'sine',0,undefined,true)
},310)
