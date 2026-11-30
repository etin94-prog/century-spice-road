const keys=document.querySelector('.keys'),notes=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시','도'], held=new Map();let audio,white=0;
for(const [i,name] of notes.entries()){const el=document.createElement('button');el.textContent=name;el.dataset.note=i;if(name.includes('♯')){el.className='black';el.style.left=(white*12.5-4)+'%';}else white++;keys.append(el);}
function stop(key){const v=held.get(key);if(!v)return;if(v.clip){v.clip.pause();URL.revokeObjectURL(v.clip.src);}else{v.g.gain.cancelScheduledValues(audio.currentTime);v.g.gain.setTargetAtTime(.001,audio.currentTime,.05);v.o.stop(audio.currentTime+.3);}held.delete(key);if(![...held.values()].some(x=>x.el===v.el))v.el.classList.remove('on');}
function play(key,el){if(!el?.dataset.note||held.get(key)?.el===el)return;stop(key);const midi=(Number(document.querySelector('#oct').value)+1)*12+Number(el.dataset.note);
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context){const clip=new Audio(wave(midi,document.querySelector('#tone').value));clip.play().catch(()=>{});el.classList.add('on');held.set(key,{clip,el});return;}
 audio??=new Context();audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain();o.type=document.querySelector('#tone').value;o.frequency.value=440*2**((midi-69)/12);g.gain.setValueAtTime(.001,audio.currentTime);g.gain.linearRampToValueAtTime(.13,audio.currentTime+.015);g.gain.setTargetAtTime(.055,audio.currentTime+.02,.45);o.connect(g).connect(audio.destination);o.start();el.classList.add('on');held.set(key,{o,g,el});}
keys.onpointerdown=e=>{keys.setPointerCapture(e.pointerId);play(e.pointerId,e.target);};keys.onpointermove=e=>{if(held.has(e.pointerId))play(e.pointerId,document.elementFromPoint(e.clientX,e.clientY));};keys.onpointerup=keys.onpointercancel=e=>stop(e.pointerId);
keys.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)play('key',e.target);}};keys.onkeyup=()=>stop('key');window.addEventListener('blur',()=>[...held.keys()].forEach(stop));
function wave(midi,tone){
 const rate=22050,size=rate*2,bytes=new ArrayBuffer(44+size*2),v=new DataView(bytes);
 const text=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));text(0,'RIFF');v.setUint32(4,36+size*2,true);text(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,size*2,true);
 const f=440*2**((midi-69)/12);for(let i=0;i<size;i++){const x=i/rate*f%1,w=tone==='sine'?Math.sin(x*Math.PI*2):tone==='sawtooth'?2*x-1:1-4*Math.abs(x-.5);v.setInt16(44+i*2,Math.round(w*5500*Math.min(i/120,1)*Math.exp(-i/rate)),true);}
 return URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
}
