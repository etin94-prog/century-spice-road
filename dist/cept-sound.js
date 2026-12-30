const audio=$('soundtrack'),audioKey='cept-audio-v1';
const soundFields=['musicOn','effectsOn','musicVolume','effectVolume','stageMusic'];
let soundContext,effectBus,seenActionSound=0,retryMusic=false;
$('openSound').onclick=()=>$('musicPanel').showModal();
$('closeSound').onclick=()=>$('musicPanel').close();
try{
  const saved=JSON.parse(localStorage.getItem(audioKey)||'{}');
  for(const id of soundFields){
    const field=$(id),v=saved[id];
    if(field.type==='checkbox'&&typeof v==='boolean')field.checked=v;
    if(field.type==='range'&&Number.isFinite(v))field.value=v;
  }
}catch{}
function saveAudioSettings(){
  const values=Object.fromEntries(soundFields.map(id=>[id,$(id).type==='checkbox'?$(id).checked:Number($(id).value)]));
  try{localStorage.setItem(audioKey,JSON.stringify(values));}catch{}
}
let duckUntil=-Infinity,duckFrame=0,musicFade=1,fadeFrame=0,duckLevel=0,lastDuckFrame=0;
function updateMusicLevel(){
  const level=Number($('musicVolume').value)/100;
  const volume=Math.max(0,Math.min(1,level**1.18*(typeof NewWorld!=='undefined'?.85:1)*(1-duckLevel)*musicFade));
  // Asked for at every frame while a sound is heard; a step too small to hear is not passed on.
  if(Math.abs(audio.volume-volume)>.004||volume===0||volume===1)audio.volume=volume;
}
// Scene changes cross through silence: the old track fades out, the new one fades in.
function fadeMusic(target,ms,done){
  cancelAnimationFrame(fadeFrame);
  const from=musicFade,start=performance.now();
  function step(now){
    const t=Math.min(1,(now-start)/Math.max(1,ms));
    musicFade=from+(target-from)*t*t*(3-2*t);updateMusicLevel();
    if(t<1)fadeFrame=requestAnimationFrame(step);else{fadeFrame=0;done?.();}
  }
  fadeFrame=requestAnimationFrame(step);
}
function duckMusic(seconds){
  duckUntil=Math.max(duckUntil,performance.now()+seconds*1000);
  if(duckFrame)return;
  lastDuckFrame=performance.now();
  function refresh(now){
    const level=$('effectsOn').checked?Number($('effectVolume').value)/100:0;
    const target=now<duckUntil?(typeof NewWorld!=='undefined'?Math.min(.54,level*.78):Math.min(.66,level*.9)):0;
    const elapsed=now-lastDuckFrame;
    lastDuckFrame=now;
    duckLevel=target+(duckLevel-target)*Math.exp(-elapsed/(target>duckLevel?44:(typeof NewWorld!=='undefined'?300:150)));
    if(target===0&&duckLevel<.004)duckLevel=0;
    updateMusicLevel();
    duckFrame=(target||duckLevel)?requestAnimationFrame(refresh):0;
  }
  duckFrame=requestAnimationFrame(refresh);
}
function setLevels(){
  updateMusicLevel();
  audio.muted=!$('musicOn').checked;
  $('musicLevel').value=$('musicVolume').value+'%';
  $('effectLevel').value=$('effectVolume').value+'%';
  if(effectBus){
    const level=$('effectsOn').checked?Number($('effectVolume').value)/100:0;
    const now=soundContext.currentTime;
    const gain=effectBus.gain;
    if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
    else{
      const current=gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(current,now);
    }
    gain.linearRampToValueAtTime(level**1.4,now+.035);
  }
}
let hushedMusic=false;
function startMusic(){
  if(!$('musicOn').checked||!audio.src)return;
  if(document.hidden){hushedMusic=true;return;}
  const src=audio.src;
  audio.play().then(()=>{retryMusic=false;$('audioStatus').textContent='';}).catch(e=>{
    if(audio.src!==src||e.name==='AbortError')return;
    retryMusic=e.name==='NotAllowedError';
    if(!retryMusic)$('audioStatus').textContent='배경음악을 불러올 수 없습니다.';
  });
}
function unlockSound(){
  let resume;
  const Context=window.AudioContext||window.webkitAudioContext;
  if(Context&&$('effectsOn').checked){
    if(!soundContext){
      soundContext=new Context();
      effectBus=soundContext.createGain();
      const limiter=soundContext.createDynamicsCompressor();
      limiter.threshold.value=-14;
      limiter.knee.value=10;
      limiter.ratio.value=8;
      limiter.attack.value=.004;
      limiter.release.value=.14;
      effectBus.connect(limiter).connect(soundContext.destination);
      setLevels();
    }
    if(soundContext.state!=='running')resume=soundContext.resume().catch(()=>{});
  }
  if(retryMusic)startMusic();
  return resume;
}
// Whether the browser still holds the sound back until someone presses something on this screen.
function soundWaiting(){
  return !document.hidden&&($('effectsOn').checked&&soundContext?.state!=='running'||$('musicOn').checked&&retryMusic);
}
function previewEffect(){
  const resume=unlockSound();
  if(resume)resume.then(()=>playEffect('card'));
  else playEffect('card');
}
document.addEventListener('click',unlockSound,true);
document.addEventListener('touchend',unlockSound,{capture:true,passive:true});
document.addEventListener('keydown',unlockSound,true);
for(const id of ['musicVolume','effectVolume','musicOn','effectsOn']){
  $(id).addEventListener('input',()=>{
    setLevels();saveAudioSettings();
    if(id==='effectsOn'&&$('effectsOn').checked)previewEffect();
    if(id==='musicOn'){
      if(!$('musicOn').checked){audio.pause();retryMusic=false;}
      else{if(s)syncStageMusic();if(audio.paused)startMusic();}
    }
  });
}
$('effectVolume').addEventListener('change',previewEffect);
setLevels();
// Frequencies are swept from start to end, with each voice fading before it stops.
const cues={
  snap:['triangle',[[0,245,74,.072],[.058,330,85,.09],[.094,136,54,.16]]],
  parry:['sine',[[0,740,554,.095],[.048,1109,880,.12],[.092,1480,1109,.18]]],
  ricochet:['triangle',[[0,740,294,.09],[.085,294,1175,.16],[.16,1175,1480,.155]]],
  comeback:['sine',[[0,330,330,.2],[.1,494,494,.2],[.22,659,659,.27],[.35,784,784,.29],[.46,988,988,.38]]],
  roll:['triangle',[[0,830,320,.07],[.10,910,360,.07],[.20,1030,410,.07],[.30,920,390,.07],[.44,1110,510,.09],[.59,740,1110,.16]]],
  step:['sine',[[0,145,54,.085]]],
  warp:['sine',[[0,250,1200,.16],[.15,1100,430,.22]]],
  summon:['triangle',[[0,196,294,.18],[.09,294,392,.19],[.18,392,784,.3]]],
  cast:['sine',[[0,415,880,.21],[.085,620,1240,.24]]],
  heal:['sine',[[0,523,659,.18],[.12,784,1046,.26]]],
  bolt:['sawtooth',[[0,930,80,.18]]],shatter:['square',[[0,1250,420,.07],[.07,740,150,.11]]],
  invade:['triangle',[[0,196,147,.16],[.12,165,82,.23]]],
  slash:['sawtooth',[[0,540,85,.12]]],fang:['triangle',[[0,210,60,.11],[.07,150,44,.1]]],
  leap:['triangle',[[0,190,690,.18],[.19,450,120,.13]]],
  crush:['sine',[[0,136,34,.28],[.12,75,30,.24]]],
  volley:['triangle',[[0,930,465,.095],[.09,1050,525,.11]]],
  ember:['sawtooth',[[0,180,640,.15],[.12,600,110,.21]]],
  wave:['sine',[[0,390,980,.17],[.14,760,240,.22]]],
  battleStart:['sawtooth',[[0,98,196,.16],[.12,147,294,.16],[.24,196,392,.2],[.4,262,523,.34]]],
  battleWin:['triangle',[[0,392,494,.16],[.16,523,659,.16],[.32,784,784,.27]]],
  battleLoss:['triangle',[[0,440,350,.17],[.15,330,247,.18],[.31,220,165,.25]]],
  battleDraw:['sine',[[0,330,311,.23],[.21,349,330,.27]]],
  hit:['triangle',[[0,120,35,.14]]],block:['triangle',[[0,516,332,.13],[.025,1010,730,.13]]],
  revive:['sine',[[0,392,494,.19],[.095,587,784,.28],[.24,784,1046,.22]]],
  bite:['triangle',[[0,245,92,.085],[.045,140,63,.13]]],
  charge:['sine',[[0,160,520,.3]]],gale:['sine',[[0,620,1500,.14],[.08,1300,360,.2]]],
  critical:['sawtooth',[[0,90,28,.3],[.02,1400,220,.16],[.06,180,40,.26]]],death:['sawtooth',[[0,70,48,.5],[.1,330,82,.45],[.42,1100,60,.22]]],
  reflect:['sine',[[0,495,990,.12],[.07,740,1480,.15]]],
  coin:['sine',[[0,990,990,.08],[.07,1485,1485,.18]]],
  card:['triangle',[[0,460,690,.055]]],
  victory:['triangle',[[0,392,392,.14],[.14,494,494,.14],[.28,587,587,.14],[.42,784,784,.35]]]
};
// A soft tick under the finger for every control of the table, and a firmer one for the main action, so each tap is
// heard as taken. It follows the sound-effect switch and volume, and never ducks the music.
function tapTick(firm){
  if(document.hidden||!soundContext||soundContext.state!=='running'||!$('effectsOn').checked||!Number($('effectVolume').value))return;
  // Its own short voice straight to the speakers at the effect volume, so it never touches the effect bus.
  const ctx=soundContext,start=ctx.currentTime+.004,level=(Number($('effectVolume').value)/100)**1.4;
  for(const [wave,from,to,length,volume] of firm?[['triangle',520,780,.05,.12],['sine',260,390,.05,.06]]:[['sine',1180,860,.032,.07]]){
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=wave;osc.frequency.setValueAtTime(from,start);osc.frequency.exponentialRampToValueAtTime(to,start+length);
    gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume*level,start+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    osc.connect(gain).connect(ctx.destination);osc.start(start);osc.stop(start+length+.01);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
}
document.addEventListener('pointerdown',e=>{
  if(!e.isTrusted||!e.isPrimary||e.button>0)return;
  const target=e.target.closest?.('#game :is(button,summary,.rail-card),#game #map .tile.targetable,#turnPicker button,#quickDialog button,#matchInfo button');
  if(!target||target.closest(':disabled,[aria-disabled="true"],[inert]'))return;
  try{tapTick(target.matches('.primary,#mapRoll,.dice-spin,[data-action="roll"]'));}catch{}
},{capture:true,passive:true});
// A sound that cannot be made is left out; it never stops the game.
function playEffect(name){if(typeof tableWarming!=='undefined'&&tableWarming?.box)return;try{soundEffect(name);}catch(error){console.warn(error);}}
function soundEffect(name){
  if(document.hidden||!soundContext||soundContext.state!=='running'||!$('effectsOn').checked||!Number($('effectVolume').value))return;
  if(name==='tableRoll'){
    const ctx=soundContext,start=ctx.currentTime+.006;
    duckMusic(.55);
    for(const [at,pitch,gain] of [[.04,340,.13],[.24,460,.18],[.39,380,.12],[.51,540,.075]]){
      effectTone('triangle',start+at,pitch,pitch*.48,.055,gain);
      effectTone('sine',start+at,pitch*.49,pitch*.27,.085,gain*.55);
    }
    return;
  }
  if(typeof NewWorld!=='undefined'&&name==='bite')name='snap';
  if(typeof NewWorld!=='undefined'&&name==='block')name='parry';
  if(typeof NewWorld!=='undefined'&&name==='reflect')name='ricochet';
  const cue=cues[name]||cues[({word:'cast',fly:'warp',gain:'coin',magic:'cast'})[name]];
  if(!cue)return;
  duckMusic(Math.max(...cue[1].map(([delay,,,duration])=>delay+duration)));
  const start=soundContext.currentTime+.006;
  for(const [delay,from,to,duration] of cue[1]){
    effectTone(cue[0],start+delay,from,to,duration,.15);
    if(cue[0]!=='sine')effectTone('sine',start+delay,Math.max(44,from*.5),Math.max(32,to*.5),duration,.075);
  }
}
function effectTone(wave,start,from,to,duration,volume,ended){
  const osc=soundContext.createOscillator(),gain=soundContext.createGain();
  const filter=soundContext.createBiquadFilter();
  const bright=wave==='square'||wave==='sawtooth';
  // Keep a resonant upper layer without the brittle high harmonics of a raw oscillator.
  osc.type=bright?'triangle':wave;
  osc.frequency.setValueAtTime(from,start);
  osc.frequency.exponentialRampToValueAtTime(to,start+duration);
  filter.type='lowpass';
  filter.Q.value=bright?1.1:.55;
  filter.frequency.setValueAtTime(Math.min(4200,Math.max(640,from*2.9)),start);
  filter.frequency.exponentialRampToValueAtTime(Math.min(3400,Math.max(450,to*2.2)),start+duration);
  gain.gain.setValueAtTime(0,start);
  gain.gain.linearRampToValueAtTime(volume,start+Math.min(.014,duration*.2));
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration-.004);
  gain.gain.linearRampToValueAtTime(0,start+duration);
  osc.connect(filter).connect(gain).connect(effectBus);
  osc.start(start);
  osc.stop(start+duration+.006);
  if(ended)osc.fadeOut=()=>{
    const now=soundContext.currentTime;
    if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(now);
    else gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0,now,.008);
    osc.stop(now+.04);
  };
  osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect();ended?.(osc);};
  return osc;
}
// lost: the player watching this screen did not win, so the match end sounds as a loss.
function syncActionSound(state,lost=false){
  if(state.actionSound&&state.actionSound.sequence!==seenActionSound){seenActionSound=state.actionSound.sequence;const cue=state.actionSound.cue;
    playEffect(cue==='victory'?(lost?'battleLoss':state.newVoyage?.review?.comebacks?'comeback':cue):cue);}
}

// The numbered local clips were recorded for the original PS2 card index.
const creatureVoiceIds=new Map(Object.entries({
  giantrat:13,wolf:14,goblin:15,fighter:16,gascloud:17,kobold:18,dragonfly:19,
  pillarofflame:20,minotaur:21,woodfolk:22,wallofstone:23,tigerbeetle:24,dwarf:25,pan:26,
  skeleton:83,giantamoeba:147,kingtortoise:153,lizardman:157,marfolk:160,merfolk:160,pirate:165,wallofice:174,
  giantbat:224,harpy:229,hornet:231,hurricane:232,sprite:252
}));
const creatureClips=new Map();
function creatureVoice(id){
  if(C.edition==='ps2'&&id>=0&&id<=7)return id;
  return creatureVoiceIds.get(C.combo.key(C.cards[id]));
}
function loadCreatureVoice(id){
  if(id==null)return null;
  if(!creatureClips.has(id)){
    const load=fetch('art/cept-name-'+id+'.mp3').then(r=>{
      if(!r.ok)throw Error('Missing creature voice');
      return r.arrayBuffer();
    }).then(data=>soundContext.decodeAudioData(data)).catch(()=>null);
    creatureClips.set(id,load);
  }
  return creatureClips.get(id);
}
let voiceRequest=0,playingVoices=[];
const forgetVoice=source=>{playingVoices=playingVoices.filter(node=>node!==source);};
function creatureCue(card,start){
  const slug=C.combo.key(card)||card.name;
  let tone=0;
  for(const letter of slug)tone=(Math.imul(tone,31)+letter.codePointAt(0))>>>0;
  const element=card.elements?.[0]??card.element;
  const wave=['triangle','sine','triangle','square'][element]||'sine';
  const pitch=[170,208,110,248][element]||152;
  const register=card.hp>=60?.76:card.st>=50?.9:card.hp<=20?1.24:1;
  const first=(pitch+(tone%45))*register,last=first+34+(tone>>>7)%80;
  if(typeof NewWorld!=='undefined'){
    const lift=element===1?1.5:element===3?2:element===2?.5:1.25;
    playingVoices.push(effectTone('sine',start+.12,first*lift,last*lift,.23,.055,forgetVoice));
  }
  playingVoices.push(effectTone(wave,start,first,last,.12,.10,forgetVoice),
    effectTone(wave,start+.10,last,first*.75+(tone>>>15)%60,.18,.09,forgetVoice));
  return .4;
}
function cancelCreatureVoice(){
  voiceRequest++;
  for(const source of playingVoices)source.fadeOut?source.fadeOut():source.stop();
  playingVoices=[];
}
async function announceCreatures(ids){
  cancelCreatureVoice();
  const request=voiceRequest;
  if(document.hidden||!effectBus||soundContext.state!=='running'||!$('effectsOn').checked||!Number($('effectVolume').value))return;
  const creatures=ids.filter(id=>C.cards[id]?.kind==='creature');
  const clips=await Promise.all(creatures.map(async id=>{try{return await loadCreatureVoice(creatureVoice(id));}catch{return null;}}));
  if(request!==voiceRequest||$('game').hidden||!$('effectsOn').checked||!Number($('effectVolume').value))return;
  let start=soundContext.currentTime+.07;
  for(const [i,clip] of clips.entries()){
    if(!clip){start+=creatureCue(C.cards[creatures[i]],start);continue;}
    const source=soundContext.createBufferSource(),gain=soundContext.createGain();
    source.buffer=clip;
    const fade=Math.min(.025,clip.duration/4);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(.66,start+fade);
    gain.gain.setValueAtTime(.66,start+clip.duration-fade);
    gain.gain.linearRampToValueAtTime(0,start+clip.duration);
    source.connect(gain).connect(effectBus);
    source.fadeOut=()=>{
      const now=soundContext.currentTime;
      if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(now);
      else gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0,now,.008);
      source.stop(now+.04);
    };
    playingVoices.push(source);source.start(start);start+=clip.duration+.12;
    source.onended=()=>{source.disconnect();gain.disconnect();forgetVoice(source);};
  }
  if(playingVoices.length)duckMusic(start-soundContext.currentTime);
}
$('effectsOn').addEventListener('input',()=>{if(!$('effectsOn').checked)cancelCreatureVoice();});
$('setup').addEventListener('click',cancelCreatureVoice);
// A table put in the background falls silent, and takes its music up again when it comes back.
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)soundContext?.suspend?.().catch?.(()=>{});else soundContext?.resume?.().catch?.(()=>{});
  if(document.hidden){if(!audio.paused){audio.pause();hushedMusic=true;}}
  else if(hushedMusic){hushedMusic=false;if($('musicOn').checked)audio.play().catch(()=>{});}
});
