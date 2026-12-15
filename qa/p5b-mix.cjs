// Copy only this local page's Web Audio graph. No microphone or system capture.
module.exports=function monitor(){
 const connect=AudioNode.prototype.connect;
 window.traceMix={on:false,frames:[],rate:0};
 AudioNode.prototype.connect=function(dest,...args){
   const result=connect.call(this,dest,...args),ctx=this.context;
   if(dest===ctx.destination&&ctx instanceof AudioContext&&!traceMix.sink){
     // A parallel, silent sink, independent of the unmodified destination.
     const sink=traceMix.sink=ctx.createScriptProcessor(1024,2,1);
     traceMix.rate=ctx.sampleRate;
     sink.onaudioprocess=({inputBuffer})=>{
       if(!traceMix.on||traceMix.frames.length>=(traceMix.limit||54))return;
       const a=inputBuffer.getChannelData(0),b=inputBuffer.getChannelData(1);
       traceMix.frames.push(a.map((v,i)=>(v+b[i])*.5))
     };
     connect.call(this,sink);connect.call(sink,dest)
   }
   return result
 };
 window.traceEnd=()=>{
   traceMix.on=false;
   const a=Float32Array.from(traceMix.frames.flatMap(v=>Array.from(v)));
   let peak=0,sum=0,clips=0;
   const pcm=new Int16Array(a.length);
   for(let i=0;i<a.length;i++){
     peak=Math.max(peak,Math.abs(a[i]));sum+=a[i]*a[i];clips+=Math.abs(a[i])>=1;
     pcm[i]=Math.round(Math.max(-1,Math.min(1,a[i]))*32767)
   }
   let s='';const bytes=new Uint8Array(pcm.buffer);
   for(let i=0;i<bytes.length;i+=4096)s+=String.fromCharCode(...bytes.subarray(i,i+4096));
   return {peak,clips,rms:Math.sqrt(sum/Math.max(1,a.length)),rate:traceMix.rate,count:a.length,pcm:btoa(s)}
 }
}