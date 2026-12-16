import {hwatuPreference} from './hwatu-theme.mjs'

// Time-domain contact model. A tile bends, its far edge snaps down,
// then the loose stack rebounds. The felt damps the high modes first.
const specs={
 hit:[1,1,1],pair:[1.12,1.05,2],big:[1.22,.91,3],bright:[1.15,1.12,3],
 flip:[1.06,1.09,2],miss:[.61,.9,0],fall:[.38,.81,0],clear:[1.19,.94,4],
 four:[1.18,.86,4],bomb:[1.3,.79,5],kiss:[1.06,1.25,2],doubleTap:[1.15,1.02,3],
 bust:[1.05,.7,3],sweep:[.5,1,0],lift:[.29,1,0],dealTile:[.42,1.2,0]
}
export function strike(kind='hit',tone=1,random=Math.random,rate=48000,style='classic'){
 const [weight,pitch,stack]=specs[kind]||specs.hit
 const out=new Float32Array(Math.ceil(rate*.38)),f=tone*pitch*(.955+random()*.09)
 const tau=2*Math.PI,noise=()=>2*random()-1
 function rub(start,len,amp,rough){
  let lo=0,hi=0,grain=0
  for(let i=0;i<len*rate;i++){
   const t=i/rate,n=noise();lo+=.075*(n-lo);hi+=.51*(n-hi)
   grain=grain*.91+(random()<rough?noise():0)
   const env=Math.sin(Math.PI*t/len)**1.3
   out[Math.round(start*rate)+i]+=amp*env*((hi-lo)*(.36+Math.abs(grain))+grain*.22)
  }
 }
 // Damped bands excited by irregular surface contact. Cloth absorbs the
 // upper bands. Plastic on plastic keeps a longer, brighter tail.
 function contact(start,amp,pitch,body,hard){
  const off=Math.round(start*rate),freq=f*pitch,bright=kind==='flip'
  const bands=[[260,145,.14*body],[950,360,bright ? .16 : .32],[1780,540,.36*hard],
   [2760,790,.52*hard],[4070,1150,.58*hard],[5850,1490,.42*hard],[9390,2100,.24*hard]]
  const modes=bands.map(([hz,bw,g])=>{
   const w=tau*Math.min(rate*.43,hz*freq*(1+noise()*.045))/rate,k=Math.exp(-Math.PI*bw/rate)
   return [2*Math.cos(w)*k,-k*k,Math.sqrt(1-k*k)*Math.sin(w)*g,0,0]
  })
  const crisp=style==='classic'
  let env=amp,decay=Math.exp(-(crisp?(stack?72:96):(stack?26:46))/rate),last=0,low=0
  let slow=0,fast=0
  const cut=1-Math.exp(-tau*(stack?(bright?1620:730):160)/rate)
  for(let i=0;i<rate*.19&&i+off<out.length;i++){
   const n=noise(),drive=n+last*.26
   last=n
   let y=0
   for(const m of modes){
    const v=m[0]*m[3]+m[1]*m[4]+drive*m[2]
    m[4]=m[3];m[3]=v;y+=v
   }
   low+=cut*(y-low)
   slow+=.064*(n-slow);fast+=.38*(n-fast)
   const surface=crisp?(fast-slow)*1.75*Math.exp(-i/rate*135)+slow*body*.51:0
   out[off+i]+=env*((y-(stack ? .91 : .46)*low)*(bright?1.45:1.13)+surface)
   env*=decay
  }
 }
 if(kind==='lift'||kind==='sweep'){
  const sweep=kind==='sweep'
  rub(0,sweep ? .158 : .069,.73,.09)
  if(sweep){
   rub(.069,.132,.46,.045)
   for(let i=0;i<4;i++)contact(.094+i*.016+random()*.005,.17+i*.035,1.3-i*.1,.2,.85)
  }
 }else{
  const crisp=style==='classic'
  const gap=(crisp?.0032:.0017)+random()*.002,hard=stack?1:.45
  contact(0,.54,1.18,.12,hard)
  contact(gap,1,1,1,hard)
  contact(gap+.007+random()*.004,crisp?.28:.40,1.09,.52,hard)
  for(let i=0;i<stack;i++)contact(.018+i*.013+random()*.004,(crisp?.11:.22)/(1+i*.5),1.12-i*.054,.33,1)
  if(kind==='doubleTap'||kind==='bomb')contact(.068,.83,.96,.78,1.16)
  if(kind==='bust')contact(.105,.51,.69,.9,.42)
  if(kind==='kiss'||kind==='clear')rub(.012,.068,.31,.07)
 }
 const a=Math.round(rate*.013),b=Math.round(rate*.029)
 for(let i=out.length-1;i>=0;i--){
  const v=out[i]+(out[i-a]||0)*.14-(out[i-b]||0)*.072
  out[i]=.97*Math.tanh(v*1.04*weight)*Math.min(1,(out.length-i)/96)
 }
 return out
}
let ctx,master,lastVariant=0,cache=new Map()
// E8: when a bomb, a bright and a finished set (or Go) land together, the most important cue keeps
// full volume for a moment; lesser chords are skipped and lesser tile strikes are played quietly.
export const priority={go5:7,go3:6,win:6,lose:6,combo:5,go:5,bomb:4,bust:4,bright:3,four:3,clear:3,big:2,kiss:2,doubleTap:2,sweep:2}
let hold={until:0,rank:0}
export function yieldTo(kind,now){
 const rank=priority[kind]||1,quiet=now<hold.until&&rank<hold.rank
 if(!quiet&&rank>=2)hold={until:now+.45,rank}
 return quiet
}
export function unlock(volume){
 if(!globalThis.AudioContext)return
 if(!ctx){
  ctx=new AudioContext({latencyHint:'interactive'})
  master=ctx.createGain()
  const limit=ctx.createDynamicsCompressor();limit.threshold.value=-4;limit.ratio.value=4;limit.attack.value=.012;limit.release.value=.09
  master.connect(limit).connect(ctx.destination)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 master.gain.value=volume/100
}
export function sound(kind,tone=1,pan=0,delay=0){
 if(!ctx||!master.gain.value)return
 if(kind==='heart'){
  for(const [offset,hz,volume] of [[0,80,.24],[.155,63,.16],[.75,80,.18],[.905,63,.12]]){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+offset
   o.frequency.setValueAtTime(hz*1.5,t);o.frequency.exponentialRampToValueAtTime(hz*.62,t+.11)
   g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(volume,t+.007);g.gain.exponentialRampToValueAtTime(.001,t+.14)
   o.connect(g).connect(master);o.start(t);o.stop(t+.15)
  }
  return
 }
 const notes={near:[988,1318],go3:[330,494,659,988],go5:[392,587,784,988,1175,1568],go:[330,494,659],win:[392,494,587,784,988],lose:[294,247,196],coin:[1175,1568],combo:[587,880,1175],deal:[440,554]}
 if(notes[kind]&&yieldTo(kind,ctx.currentTime+delay))return
 if(notes[kind])return notes[kind].forEach((hz,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.074
  o.frequency.value=hz;o.type='sine';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.19,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+.46)
  o.connect(g).connect(master);o.start(t);o.stop(t+.48)
 })
 prepareStrike(kind,tone,pan)(delay)
}
// Build the buffer before starting the visual clock, especially on the first throw.
export function prepareStrike(kind,tone=1,pan=0){
 if(!ctx||!master.gain.value)return ()=>{}
 const variant=(lastVariant+1+Math.floor(Math.random()*5))%6
 lastVariant=variant
 const style=hwatuPreference('sound'),key=style+kind+tone+variant
 if(!cache.has(key)){
  const a=strike(kind,tone,Math.random,ctx.sampleRate,style),b=ctx.createBuffer(1,a.length,ctx.sampleRate)
  b.copyToChannel(a,0);if(cache.size>=96)cache.delete(cache.keys().next().value);cache.set(key,b)
 }
 const src=ctx.createBufferSource();src.buffer=cache.get(key);const stereo=ctx.createStereoPanner()
 stereo.pan.value=Math.max(-.6,Math.min(.6,pan))
 const trim=ctx.createGain()
 src.connect(trim).connect(stereo).connect(master)
 return delay=>{
  const at=ctx.currentTime+Math.max(0,delay-(ctx.baseLatency||0)-(ctx.outputLatency||0))
  trim.gain.value=yieldTo(kind,at)?.35:1
  src.start(at)
 }
}
