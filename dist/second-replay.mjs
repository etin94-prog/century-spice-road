// Public deterministic boards only. The current save remains authoritative.
import {legal,move} from './second-engine.js?v=p4d';
export const supported=id=>id===1||id===2||(id>=15&&id<=32);
export const freshLog=s=>({initial:structuredClone(s),turns:[]});
export function record(log,m,s){
 if(!log)return;
 log.turns.push({key:m.key,lastMove:structuredClone(s.lastMove)})
}
function signature(s){
 // Ignore presentation and the undo counter. The engine position must still match.
 const {lastMove,level,usedUndo,...rest}=s;
 return JSON.stringify(rest)
}
export function positions(log,current,rewind=false){
 if(!supported(current.id)||current.id!==log?.initial?.id||!Array.isArray(log.turns)||log.turns.length>512)return null;
 const state=structuredClone(log.initial),frames=[structuredClone(state)];
 const match=signature(current);
 const same=()=>signature(state)===match;
 if(rewind&&same())return frames;
 for(const t of log.turns){
   if(state.end)return null;
   const m=legal(state).find(m=>m.key===t.key);
   if(!m)return null;
   move(state,m);
   state.lastMove=t.lastMove;
   frames.push(structuredClone(state));
   if(rewind&&same())return frames
 }
 return same()?frames:null
}
export function rewind(log,s){
 if(!log)return null;
 try{
   const a=positions(log,s,true);
   if(a){log.turns.length=a.length-1;return log}
 }catch{}
 return freshLog(s)
}
export function player({getLog,getState,show,restore}){
 const trigger=document.createElement('button');
 trigger.type='button';trigger.id='matchReplay';trigger.textContent='대국 수순 복기';
 const bar=document.createElement('dialog');
 bar.className='match-replay';bar.setAttribute('aria-label','대국 수순 복기');
 bar.innerHTML='<output aria-live="polite"></output><input type="range" aria-label="복기할 수" min="0" step="1"><div><button>이전</button><button>재생</button><button>다음</button><button>복귀</button></div>';
 const [prev,play,next,exit]=bar.querySelectorAll('button'),slider=bar.querySelector('input'),note=bar.querySelector('output');
 document.body.append(bar);
 let frames=[],clock=null,shown=-1;
 function resetTravel(){
   // A seek across multiple turns has no continuous path between the two positions.
   document.getElementById('surface')?.dispatchEvent(new Event('reset-piece-travel'))
 }
 const stop=()=>{clearInterval(clock);clock=null;play.textContent='재생'};
 function seek(n){
   if(!bar.open||!frames.length)return;
   n=Math.max(0,Math.min(frames.length-1,n));
   const s=frames[n],last=s.lastMove;
   slider.value=n;prev.disabled=n===0;next.disabled=n===frames.length-1;
   if(next.disabled)stop();
   note.textContent=n+' / '+(frames.length-1)+'수 · '+(n&&last?((last.actor+1)+'번 '+last.label):'기록 시작');
   if(shown<0||Math.abs(shown-n)>1)resetTravel();
   shown=n;show(structuredClone(s))
 }
 trigger.onclick=()=>{
   const log=getLog();
   try{frames=positions(log,getState())||[]}catch{frames=[]}
   if(!frames.length){trigger.textContent='현재 대국과 기록이 달라요';return}
   trigger.closest('dialog')?.close();
   slider.max=frames.length-1;
   bar.showModal();seek(0)
 };
 slider.oninput=()=>{stop();seek(+slider.value)};
 prev.onclick=()=>{stop();seek(+slider.value-1)};
 next.onclick=()=>{stop();seek(+slider.value+1)};
 play.onclick=()=>{
   if(clock)return stop();
   if(next.disabled)seek(0);
   play.textContent='정지';clock=setInterval(()=>seek(+slider.value+1),1350)
 };
 exit.onclick=()=>bar.close();
 bar.onclose=()=>{stop();frames=[];shown=-1;resetTravel();restore()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 function refresh(){
   const menu=document.querySelector('#cameraMenu');
   if(!trigger.isConnected&&menu)menu.insertBefore(trigger,menu.lastElementChild);
   const count=getLog()?.turns.length||0;
   trigger.disabled=!count;
   trigger.textContent=count?'대국 수순 복기 · '+count+'수':'첫 수를 두면 복기할 수 있어요'
 }
 refresh();document.addEventListener('DOMContentLoaded',refresh,{once:true});
 return {refresh}
}
