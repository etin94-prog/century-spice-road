const keys=document.querySelector('.keys'),notes=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시','도'], held=new Map();let audio,pianoBus,white=0;
for(const [i,name] of notes.entries()){const el=document.createElement('button');el.textContent=name;el.dataset.note=i;if(name.includes('♯')){el.className='black';el.style.left=(white*12.5-4)+'%';}else white++;keys.append(el);}
function stop(key){const v=held.get(key);if(!v)return;if(v.clip){v.clip.pause();URL.revokeObjectURL(v.clip.src);}else{const level=v.g.gain,at=audio.currentTime;
if(level.cancelAndHoldAtTime)level.cancelAndHoldAtTime(at);
else {const now=Math.min(.13,level.value);level.cancelScheduledValues(at);level.setValueAtTime(now,at)}
v.g.gain.setTargetAtTime(.001,audio.currentTime,.05);v.o.stop(audio.currentTime+.3);}held.delete(key);if(![...held.values()].some(x=>x.el===v.el))v.el.classList.remove('on');}
function play(key,el){if(!el?.dataset.note||held.get(key)?.el===el)return;stop(key);
 if(key!=='lesson'&&phraseActive)checkNote(Number(el.dataset.note),performance.now());
 const midi=(Number(document.querySelector('#oct').value)+1)*12+Number(el.dataset.note);
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context){const clip=new Audio(wave(midi,document.querySelector('#tone').value));clip.volume=.56;clip.play().catch(()=>{});el.classList.add('on');held.set(key,{clip,el});return;}
 if(!audio){
   audio=new Context();
   pianoBus=audio.createDynamicsCompressor();
   pianoBus.threshold.value=-10;pianoBus.knee.value=7;pianoBus.ratio.value=6;
   pianoBus.attack.value=.003;pianoBus.release.value=.14;
   // Leave room for chords and the contact layer.
   const output=audio.createGain();output.gain.value=.56;
   pianoBus.connect(output).connect(audio.destination);
 }
 audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain();o.type=document.querySelector('#tone').value;o.frequency.value=440*2**((midi-69)/12);g.gain.setValueAtTime(.001,audio.currentTime);g.gain.linearRampToValueAtTime(.13,audio.currentTime+.015);g.gain.setTargetAtTime(.055,audio.currentTime+.02,.45);o.connect(g).connect(pianoBus);
 if(o.type==='triangle'){
   // Short hammer attack, inharmonic string partial, then the held fundamental.
   for(const [ratio,level,decay] of [[2.006,.032,.16],[3.018,.019,.07]]){
     const h=audio.createOscillator(),env=audio.createGain(),now=audio.currentTime;
     h.frequency.value=o.frequency.value*ratio;
     env.gain.setValueAtTime(level,now);env.gain.exponentialRampToValueAtTime(.0001,now+decay);
     h.connect(env).connect(pianoBus);h.start();h.stop(now+decay+.01)
   }
 }
 o.start();el.classList.add('on');held.set(key,{o,g,el});}
keys.onpointerdown=e=>{keys.setPointerCapture(e.pointerId);play(e.pointerId,e.target);};keys.onpointermove=e=>{if(held.has(e.pointerId))play(e.pointerId,document.elementFromPoint(e.clientX,e.clientY));};keys.onpointerup=keys.onpointercancel=e=>stop(e.pointerId);
keys.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)play('key',e.target);}};keys.onkeyup=()=>stop('key');window.addEventListener('blur',()=>[...held.keys()].forEach(stop));
function wave(midi,tone){
 const rate=22050,size=rate*2,bytes=new ArrayBuffer(44+size*2),v=new DataView(bytes);
 const text=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));text(0,'RIFF');v.setUint32(4,36+size*2,true);text(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,size*2,true);
 const f=440*2**((midi-69)/12);for(let i=0;i<size;i++){const x=i/rate*f%1,w=tone==='sine'?Math.sin(x*Math.PI*2):tone==='sawtooth'?2*x-1:1-4*Math.abs(x-.5);v.setInt16(44+i*2,Math.round(w*5500*Math.min(i/120,1)*Math.exp(-i/rate)),true);}
 return URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
}

let phraseActive=false,phraseIndex=0,phraseTime=0;
let solo=false,accurate=0,mistakes=0;
const recall=document.createElement('button');
recall.textContent='혼자 연주';recall.hidden=true;recall.id='recallPhrase';
const phrase=[0,4,7,12,7,4,0];
const follow=document.createElement('button'),timing=document.createElement('output');
follow.id='phrase';follow.textContent='박자 따라 치기';timing.id='timing';timing.setAttribute('aria-live','polite');
function endPhrase(){
 phraseActive=false;phraseIndex=0;phraseTime=0;markScore(-1);
 follow.textContent='박자 따라 치기';
 for(const k of keys.children)delete k.dataset.guide;
}
function checkNote(value,now){
 const target=phrase[phraseIndex],error=phraseIndex?Math.round(now-phraseTime-620):0;
 if(target!==value){
   mistakes++;
   if(!solo)keys.children[target].dataset.guide='';
   timing.textContent=(phraseIndex+1)+' / '+phrase.length+' · '+(solo?'같은 박자를 다시 시도하세요':notes[target]+' 건반을 눌러 보세요');
   return
 }
 delete keys.children[target].dataset.guide;
 phraseTime=now;phraseIndex++;markScore(phraseIndex);
 const feedback=phraseIndex===1?'시작':Math.abs(error)<90?'정박':Math.abs(error)+'ms '+(error>0?'늦음':'빠름');
 if(phraseIndex>1&&Math.abs(error)<90)accurate++;
 if(phraseIndex===phrase.length){
   if(solo)window.studioSession?.complete(mistakes===0);
   timing.textContent=(solo?'혼자 완주':'완주')+' · 정박 '+accurate+'/6 · 틀린 음 '+mistakes;
   endPhrase();recall.hidden=false;return
 }
 if(!solo)keys.children[phrase[phraseIndex]].dataset.guide='';
 timing.textContent=phraseIndex+' / 7 · '+feedback+ (solo?'':' · 다음 '+notes[phrase[phraseIndex]]);
}
follow.onclick=()=>{
 if(phraseActive){endPhrase();timing.textContent='';return}
 stopDemo();solo=false;accurate=mistakes=0;phraseActive=true;follow.textContent='연습 종료';
 markScore(0);keys.children[0].dataset.guide='';timing.textContent='낮은 도부터 · 한 박자 0.62초';
};
window.addEventListener('blur',()=>{endPhrase();timing.textContent=''});
const demoNotes=document.querySelector('#demoNotes');
demoNotes.after(follow,recall,timing);
const staff=document.createElement('div');
staff.className='phrase-staff';
staff.setAttribute('role','img');
staff.setAttribute('aria-label','도 미 솔 높은 도 솔 미 도');
for(const pitch of phrase){
 const dot=document.createElement('i');
 dot.className='score-note';
 dot.style.top=({0:30,4:24,7:18,12:9})[pitch]+'px';
 if(!pitch)dot.classList.add('ledger');
 staff.append(dot);
}
keys.before(staff);
function markScore(index){
 staff.hidden=solo&&phraseActive;
 Array.from(staff.children).forEach((dot,i)=>dot.classList.toggle('now',index===i));
}
recall.onclick=()=>{
 stopDemo();endPhrase();solo=true;accurate=mistakes=0;
 phraseActive=true;markScore(-1);follow.textContent='연습 종료';timing.textContent='혼자 연주 · 같은 일곱 음을 기억해 보세요';
};
let beat;
function stopDemo(){
  clearTimeout(beat);
  stop('lesson');
  demoNotes.textContent='도·미·솔 시범';
  beat=null;markScore(-1);
}
demoNotes.onclick=()=>{
  endPhrase();timing.textContent="";if(beat)return stopDemo();
  const scale=phrase.slice();
  function step(){
    stop('lesson');
    if(!scale.length)return stopDemo();
    markScore(phrase.length-scale.length);const i=scale.shift();
    demoNotes.textContent=notes[i]+' · 시범 중지';
    play('lesson',keys.children[i]);
    beat=setTimeout(step,620);
  }
  step();
};
window.addEventListener('blur',stopDemo);
