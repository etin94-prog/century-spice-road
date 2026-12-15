// Public deterministic boards only. The current save remains authoritative.
import {legal,move} from './second-engine.js?v=p4e';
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
export function player({archiveKey,getLog,getState,show,restore}){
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
 const library=document.createElement('details');
 library.className='replay-library';
 library.innerHTML='<summary>대국 보관함 · 재생 속도</summary><label>한 수 간격 <select aria-label="한 수 간격"><option value="2100">천천히</option><option selected value="1350">기본</option><option value="700">빠르게</option></select></label><button type="button" id="keepReplay">현재 수순 보관</button><small>이 기기에 직접 저장한 대국을 최대 3개까지 보관합니다.</small><section></section><output aria-live="polite"></output>';
 const keep=library.querySelector('button'),list=library.querySelector('section'),notice=library.querySelector('output'),pace=library.querySelector('select');
 function openLog(log,state){
   if(bar.open||state?.id!==getState().id)return;
   try{frames=positions(log,state)||[]}catch{frames=[]}
   if(!frames.length){library.open=true;notice.textContent='대국과 기록이 일치하지 않아 열 수 없어요.';return}
   trigger.closest('dialog')?.close();
   slider.max=frames.length-1;
   bar.showModal();seek(0)
 }
 trigger.onclick=()=>openLog(getLog(),getState());
 function read(){
   const items=JSON.parse(localStorage.getItem(archiveKey)||'[]');
   if(!Array.isArray(items)||items.length>3||items.some(item=>!item?.log?.turns?.length||item.state?.id!==getState().id))throw Error('invalid archive');
   return items;
 }
 function saveEntries(items){
   localStorage.setItem(archiveKey,JSON.stringify(items));
   renderLibrary()
 }
 function renderLibrary(){
   list.replaceChildren();notice.textContent='';
   try{
     const items=read();
     keep.disabled=!getLog()?.turns?.length||items.length>=3;
     if(items.length===3)notice.textContent='보관함이 가득 찼어요. 한 대국을 지우면 더 보관할 수 있어요.';
     for(const item of items){
       const row=document.createElement('div'),view=document.createElement('button'),remove=document.createElement('button');
       view.type=remove.type='button';
       view.textContent=new Date(item.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' · '+item.log.turns.length+'수';
       view.onclick=()=>openLog(item.log,item.state);
       remove.textContent='삭제';
       remove.onclick=()=>{
         if(!confirm('이 대국의 보관 기록을 삭제할까요?'))return;
         try{saveEntries(read().filter(v=>v.at!==item.at))}catch{notice.textContent='삭제하지 못했어요.'}
       };
       row.append(view,remove);list.append(row)
     }
   }catch{keep.disabled=true;notice.textContent='보관 기록을 읽을 수 없어요.'}
 }
 library.ontoggle=()=>{if(library.open)renderLibrary()};
 keep.onclick=()=>{
   try{
     const items=read(),log=getLog(),state=getState();
     if(items.length>=3)return renderLibrary();
     if(!log?.turns?.length||!positions(log,state)){notice.textContent='수순을 확인할 수 없어요.';return}
     if(items.some(v=>JSON.stringify(v.log)===JSON.stringify(log))){notice.textContent='이미 보관한 수순이에요.';return}
     saveEntries([{at:Date.now(),log,state},...items]);notice.textContent='이 기기에 보관했어요.'
   }catch{notice.textContent='저장 공간을 확인해 주세요.'}
 };
 slider.oninput=()=>{stop();seek(+slider.value)};
 prev.onclick=()=>{stop();seek(+slider.value-1)};
 next.onclick=()=>{stop();seek(+slider.value+1)};
 play.onclick=()=>{
   if(clock)return stop();
   if(next.disabled)seek(0);
   play.textContent='정지';clock=setInterval(()=>seek(+slider.value+1),Number(pace.value))
 };
 exit.onclick=()=>bar.close();
 bar.onclose=()=>{stop();frames=[];shown=-1;resetTravel();restore()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 function refresh(){
   const menu=document.querySelector('#cameraMenu');
   if(!trigger.isConnected&&menu)menu.insertBefore(trigger,menu.lastElementChild);
   if(trigger.isConnected&&!library.isConnected)trigger.after(library);
   if(library.open)renderLibrary();
   const count=getLog()?.turns.length||0;
   trigger.disabled=!count;
   trigger.textContent=count?'대국 수순 복기 · '+count+'수':'첫 수를 두면 복기할 수 있어요'
 }
 refresh();document.addEventListener('DOMContentLoaded',refresh,{once:true});
 return {refresh}
}
