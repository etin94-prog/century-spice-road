// Shared recorded instruments. Each page requests only its own ensemble.
function chamberSampler(voices){
  const bank={
    piano:[['C3',48],['G4',67],['C5',72]],harp:[['G3',55],['D4',62],['C5',72]],
    'guitar-nylon':[['D3',50],['A3',57],['E4',64]],cello:[['C3',48],['G3',55],['D4',62]]
  };
  let loading=null,player=null,retryAfter=0;
  async function prepare(ctx,out){
    const entries=await Promise.all([...new Set(voices)].map(async inst=>{
      const samples=await Promise.all(bank[inst].map(async ([file,midi])=>{
        const res=await fetch('audio/second-'+inst+'-'+file+'.mp3');
        if(!res.ok)throw Error('Missing instrument '+file);
        return {midi,buffer:await ctx.decodeAudioData(await res.arrayBuffer())};
      }));
      return [inst,samples];
    }));
    const instruments=Object.fromEntries(entries);
    // Short, quiet stereo reflections keep the attacks distinct on a phone speaker.
    const mix=ctx.createGain();mix.gain.value=1.12;mix.connect(out);
    for(const [delay,gain,pan] of [[.041,.13,-.55],[.078,.09,.55],[.126,.055,.2]]){
      const d=ctx.createDelay(),g=ctx.createGain(),p=ctx.createStereoPanner();
      d.delayTime.value=delay;g.gain.value=gain;p.pan.value=pan;
      mix.connect(d).connect(g).connect(p).connect(out);
    }
    return (inst,midi,at,duration,level)=>{
      const s=instruments[inst].reduce((a,b)=>Math.abs(a.midi-midi)<=Math.abs(b.midi-midi)?a:b);
      const src=ctx.createBufferSource(),env=ctx.createGain(),pan=ctx.createStereoPanner();
      src.buffer=s.buffer;src.playbackRate.value=2**((midi-s.midi)/12);
      const release=inst==='cello'?.22:.34;
      env.gain.setValueAtTime(.0001,at);env.gain.linearRampToValueAtTime(level,at+(inst==='cello'?.065:.012));
      env.gain.setTargetAtTime(.0001,at+duration,release/4);
      pan.pan.value=inst==='guitar-nylon'?-.22:inst==='harp'?.25:inst==='cello'?-.12:.1;
      src.connect(env).connect(pan).connect(mix);src.start(at);src.stop(at+duration+release+.05);
      src.onended=()=>{src.disconnect();env.disconnect();pan.disconnect();};
    };
  }
  function getPlayer(ctx,out){
    if(!player&&!loading&&Date.now()>=retryAfter){
      loading=prepare(ctx,out).then(p=>{player=p;}).catch(()=>{retryAfter=Date.now()+10000;}).finally(()=>{loading=null;});
    }
    return player;
  }
  return {getPlayer,prepare};
}
