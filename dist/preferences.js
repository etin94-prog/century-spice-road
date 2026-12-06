"use strict";
const speedOptions=[[.65,'느리게'],[1,'보통'],[1.6,'빠르게'],[2.3,'매우 빠르게']];
const preferences={speed:1,gemSpeed:1,music:25,sound:55};
const preferenceKey='century-presentation';
try{
  const saved=JSON.parse(localStorage.getItem(preferenceKey))||{};
  for(const key of ['speed','gemSpeed']){
    if(speedOptions.some(([value])=>value===saved[key]))preferences[key]=saved[key];
  }
  for(const key of ['music','sound'])if(Number.isFinite(saved[key]))preferences[key]=Math.max(0,Math.min(100,saved[key]));
}catch{}
// The shared game speed (game-speed.js) replaces this table's own card speed.
const pace=ms=>typeof GameSpeed!=='undefined'?GameSpeed.ms(ms):ms/preferences.speed;
const splendorSound=document.documentElement.dataset.table==='splendor';
let audioEngine,musicBus,soundBus,backgroundMusic;
let resultMusicActive=false;
function mixAudio(){
  if(!audioEngine)return;
  musicBus.gain.setTargetAtTime(preferences.music/100,audioEngine.currentTime,.025);
  soundBus.gain.setTargetAtTime(preferences.sound/100,audioEngine.currentTime,.025);
}
function note(bus,midi,start,duration,strength,wave='triangle'){
  const source=audioEngine.createOscillator(),env=audioEngine.createGain();
  source.type=wave;source.frequency.value=440*2**((midi-69)/12);
  env.gain.setValueAtTime(.0001,start);
  env.gain.exponentialRampToValueAtTime(strength,start+.013);
  env.gain.exponentialRampToValueAtTime(.0001,start+duration);
  source.connect(env);env.connect(bus);source.start(start);source.stop(start+duration+.02);
  source.onended=()=>{source.disconnect();env.disconnect();};
}
function unlockAudio(){
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine||document.hidden)return;
  if(!audioEngine){
    audioEngine=new Engine();musicBus=audioEngine.createGain();soundBus=audioEngine.createGain();
    musicBus.connect(audioEngine.destination);soundBus.connect(audioEngine.destination);
    backgroundMusic=gameBgm.connect(audioEngine,musicBus);
    mixAudio();
  }
  if(audioEngine.state!=='running')audioEngine.resume().catch(()=>{});
  backgroundMusic.setEnabled(preferences.music>0&&!resultMusicActive);
}
document.addEventListener('click',unlockAudio,true);
document.addEventListener('visibilitychange',()=>{
  if(!audioEngine)return;
  if(document.hidden)audioEngine.suspend().catch(()=>{});else unlockAudio();
});
let paperBuffer;
function paperHit(start,strength){
  if(!paperBuffer){
    paperBuffer=audioEngine.createBuffer(1,Math.ceil(audioEngine.sampleRate*.09),audioEngine.sampleRate);
    const samples=paperBuffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  const paper=audioEngine.createBufferSource(),filter=audioEngine.createBiquadFilter(),env=audioEngine.createGain();
  paper.buffer=paperBuffer;filter.type='bandpass';filter.frequency.setValueAtTime(2600,start);
  filter.frequency.exponentialRampToValueAtTime(900,start+.065);filter.Q.value=.72;
  env.gain.setValueAtTime(.0001,start);env.gain.exponentialRampToValueAtTime(strength,start+.002);
  env.gain.exponentialRampToValueAtTime(.0001,start+.078);
  paper.connect(filter);filter.connect(env);env.connect(soundBus);paper.start(start);
  paper.onended=()=>{paper.disconnect();filter.disconnect();env.disconnect();};
}
function actionSound(kind,{delay=0,gain=1}={}){
  if(!audioEngine||audioEngine.state!=='running'||!preferences.sound||document.hidden)return;
  synthesizeSound(kind,audioEngine.currentTime+.005+delay,gain);
}
function synthesizeSound(kind,t,gain=1){
  if(kind==='riffle'){
    for(let i=0;i<9;i++)paperHit(t+i*.027,gain*(.23-i*.015));
  }else if(kind==='deal'){
    paperHit(t,gain*.28);note(soundBus,53,t+.018,.056,gain*.07,'sine');
  }else if(kind==='play'){
    paperHit(t,.85);note(soundBus,50,t,.092,.32,'sine');
  }else if(kind==='rest'||kind==='buy'){
    paperHit(t,.28);if(kind==='rest')paperHit(t+.06,.21);
    if(kind==='buy'&&splendorSound){note(soundBus,86,t+.048,.09,.11,'sine');note(soundBus,93,t+.083,.12,.09,'sine');}
  }else if(kind==='move'){
    paperHit(t,.15);note(soundBus,55,t,.075,.18,'sine');note(soundBus,63,t+.036,.05,.09,'sine');
  }else if(kind==='order'||kind==='gem'){
    const pitches=kind==='order'?[79,86,91]:splendorSound?[88,95,100]:[76,83];
    pitches.forEach((pitch,i)=>note(soundBus,pitch,t+i*.064,.26,.17,'sine'));
  }else if(kind==='finish'){
    [62,69,74,78,81].forEach((pitch,i)=>note(soundBus,pitch,t+i*.135,i===4?.67:.3,.18));
    note(soundBus,62,t+.54,.68,.13,'sine');
  }
}
const endingCues=new WeakSet();
function soundAtResults(board){if(endingCues.delete(board))actionSound('finish');}
function openPreferences(){
  const sliders=[['music','배경음악'],['sound','효과음']].map(([key,label])=>
    '<label class="volume">'+label+' <output id="'+key+'Value">'+preferences[key]+'%</output><input id="'+key+'" type="range" min="0" max="100" value="'+preferences[key]+'"></label>').join('');
  const speeds=typeof GameSpeed!=='undefined'?[]:[['speed','카드 진행 속도']];
  if(document.documentElement.dataset.table==='splendor')speeds.push(['gemSpeed','보석 이동 속도']);
  const selectors=speeds.map(([key,label])=>'<label class="speedChoice">'+label+' <select id="'+key+'">'+
    speedOptions.map(([value,text])=>'<option value="'+value+'" '+(preferences[key]===value?'selected':'')+'>'+text+'</option>').join('')+'</select></label>').join('');
  modal('연출과 소리',selectors+sliders);
  if(typeof GameSpeed!=='undefined')GameSpeed.mount(el('body'),{note:'모든 게임에 함께 적용되고 아이디에 저장됩니다.'});
  for(const key of [...speeds.map(([key])=>key),'music','sound'])el(key).oninput=e=>{
    preferences[key]=Number(e.target.value);
    try{localStorage.setItem(preferenceKey,JSON.stringify(preferences));}catch{}
    if(key==='music'||key==='sound'){el(key+'Value').value=preferences[key]+'%';mixAudio();}
    if(key==='music')backgroundMusic?.setEnabled(preferences.music>0&&!resultMusicActive);
  };
  el('sound').onchange=()=>actionSound('play');
  if(document.documentElement.dataset.table==='spice'&&window.boardPrivateThemeUnlocked){
    const themeButton=document.createElement('button');
    themeButton.textContent='개인 테마';
    themeButton.onclick=()=>{
      el('modal').close();
      window.dispatchEvent(new Event('board-private-theme-open'));
    };
    el('body').append(themeButton);
  }
  const preview=document.createElement('div');preview.className='choices';
  for(const [kind,label] of [['play','카드 착지'],['order','주문 달성'],['finish','대국 종료']]){
    const button=document.createElement('button');button.textContent=label+' 듣기';
    button.onclick=()=>actionSound(kind);preview.append(button);
  }
  const credits=document.createElement('a');credits.href='audio/bgm-sources.txt';credits.textContent='배경음악 출처';credits.target='_blank';credits.rel='noopener';el('body').append(preview,credits);
}
document.getElementById('options').onclick=openPreferences;
