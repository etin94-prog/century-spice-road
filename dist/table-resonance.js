// Damped contact modes and short impacts, generated once per title and strike.
// No network or AudioContext creation here. The existing effects bus owns volume.
(() => {
'use strict';
function design(p){
 const paper=p.form==='card'||p.finish==='p',ring='cgm'.includes(p.finish);
 const dice=p.form==='cube'||[3,110,118].includes(p.id);
 const stack=[1,13,14,52,53,66,67,68,109,111,116].includes(p.id);
 const modes=paper?[.56,1.48,3.36]:ring?[1,1.571,2.404,3.081]:[.63,1,1.927,2.641];
 const stock=p.stock||{family:'resin',heft:1};
 const tail=Math.min(.34,(.065+p.tail*.00116)*(.85+.15*stock.heft));
 if(stock.family==='wood')modes.push(2.87);
 if(stock.family==='chime')modes.push(4.53);
 if(stock.family==='stone')modes[0]*=.92;
 const thickness=Math.min(1,p.depth/4);
 const impact=paper?.009+.016*thickness:ring?.0035:.007;
 const gap=dice?.049:stack?.024:paper?.018+thickness*.026:.016;
 const bounce=dice?.54:stack?.43:paper?.19+thickness*.23:ring?.24:.15;
 return {modes,tail,impact,gap,bounce,impacts:dice?4:stack?3:2,paper,ring};
}
function synth(p,rate=44100,variant=0){
 const m=design(p),out=new Float32Array(Math.ceil((m.tail+.115)*rate));
 let seed=(p.id*7919+variant*19937)>>>0;
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1);
 const base=p.hz*(1+.014*(variant-1))/Math.pow(p.stock?.heft||1,.14),h=2*Math.PI/rate;
 let at=0;
 for(let j=0;j<m.impacts;j++){
   const offset=Math.round(at*rate),amp=m.bounce**j;
   const pitch=base*(1+.028*noise());
   const duration=Math.min(out.length-offset,Math.ceil(rate*m.tail));
   let slow=0,fast=0;
   const damp=m.paper?Math.min(.36,.09+base/2300):m.ring?.07:.13;
   for(let i=0;i<duration;i++){
     const t=i/rate,n=noise();
     slow+=damp*(n-slow);fast+=.63*(n-fast);
     const tick=(fast-slow)*Math.exp(-t/m.impact)*(m.paper?.9:.52);
     // Paper bends before the trailing edge brushes the cloth.
     const bend=m.paper?Math.max(0,t-.012-p.depth*.003):0;
     const brush=bend>0?slow*Math.min(1,bend*140)*Math.exp(-bend/(.016+.006*p.depth))*.45:0;
     out[i+offset]+=amp*(tick*Math.min(1,t*(m.paper?920:6500))+brush);
   }
   for(const [k,r] of m.modes.entries()){
     const freq=Math.min(rate*.41,pitch*r);
     const decay=Math.exp(-(5.8+k*.8)/(m.tail*rate));
     const c=2*Math.cos(h*freq)*decay,d=decay*decay;
     let a=0,b=-Math.sin(h*freq)*(m.paper?.065:.23)*amp/(1+k*.71);
     for(let i=0;i<duration;i++){
       const s=c*a-d*b;b=a;a=s;
       out[offset+i]+=s*Math.min(1,i/(rate*.00065))
     }
   }
   at+=m.gap*.68**j
 }
 let peak=0;
 for(const v of out)peak=Math.max(peak,Math.abs(v));
 const gain=(m.paper?.17:.224)/Math.max(.001,peak);
 for(let i=0;i<out.length;i++)out[i]*=gain*Math.min(1,(out.length-i)/128);
 return out
}
function install(bus,p,name){
 if(!bus?.voices?.[name])return;
 const old=bus.voices[name],cache=new WeakMap(),m=design(p);
 let number=0;
 function play(ctx,out,time,options){
   const variant=number++%3;
   let bank=cache.get(ctx);
   if(!bank){bank=[];cache.set(ctx,bank)}
   if(!bank[variant]){
     const samples=synth(p,ctx.sampleRate,variant);
     const buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);
     buffer.copyToChannel(samples,0);bank[variant]=buffer
   }
   const strike=ctx.createBufferSource();
   strike.buffer=bank[variant];
   strike.playbackRate.value=options.rate*2**(options.pitch/12);
   strike.connect(out);strike.start(time);
   old(ctx,out,time,{gain:.56,rate:options.rate,pitch:options.pitch})
 }
 play.len=Math.max(old.len,m.tail+.115);
 bus.define(name,play)
}
window.tableResonance=Object.freeze({synth,design,install});
})();
