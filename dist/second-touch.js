// Direct touch for the Second 51 tables: the board itself takes the input.
// - a choice that follows a picked cell opens beside that cell (digits, S/O, walls on the cell's edges)
// - a finger dragged across cells picks them in order (dominoes, pawns, amazons, tile triples)
// - bid numbers lie in a hand: a tap lifts a card, a second tap or a flick up plays it
// - stones, jugs, passengers, colours and lamps are tapped where they are drawn
// - a tap on a cell that cannot be played answers with a shake, a low note and a reason
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const cueOf=kind=>{if(typeof cardAudio!=='undefined')cardAudio.cue(kind);};
const buzz=name=>{if(typeof cardAudio!=='undefined'&&cardAudio.buzz)cardAudio.buzz(name);};
const isCell=t=>/^c\d+$/.test(t||'');
const pitched=(kind,pitch,gain=1)=>{if(typeof cardAudio!=='undefined')cardAudio.cue(kind,{pitch,gain});};
let ctx=null,drag=null,swallow=-1e9;
// Games whose one move is a path of cells, so a finger can draw it.
const paths=new Set([1,2,21,22,31,32,34,36,43]);

// The table's own sound plays from second-feedback.js; my move adds the commit haptic.
export function commitBuzz(actor){if(!actor)buzz('commit');}

function shake(el){if(!el||reduced())return;el.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:200,easing:'ease-out'});}
function say(text){const hint=document.querySelector('#hint');if(hint)hint.textContent=text;}
export function refuse(el,text){shake(el);cueOf('deny');buzz('refuse');if(text)say(text);}
function picked(){cueOf('tick');buzz('tap');}

// A small tray of choices that floats beside the picked cell.
function popover(c,cell,tokens){
 const tray=c.area.parentElement,pop=document.createElement('div');
 const wall=tokens.every(t=>/벽$/.test(t));
 pop.className='pick-pop'+(wall?' wall-pop':'')+(tokens.length>4?' wide':'');
 pop.setAttribute('role','group');pop.setAttribute('aria-label','선택');
 const sides={'위쪽 벽':'n','아래쪽 벽':'s','왼쪽 벽':'w','오른쪽 벽':'e'};
 for(const t of tokens){
  const b=c.controls.querySelector('[data-token="'+CSS.escape(t)+'"]');if(!b)continue;
  b.classList.add('pop-key');if(wall){b.dataset.side=sides[t];b.setAttribute('aria-label',t);}
  pop.append(b);
 }
 if(!pop.childElementCount)return;
 tray.append(pop);
 const tr=tray.getBoundingClientRect(),r=cell.getBoundingClientRect();
 if(wall){
  // Edge handles sit on the four sides of the landing cell.
  Object.assign(pop.style,{left:(r.left-tr.left+tray.scrollLeft)+'px',top:(r.top-tr.top+tray.scrollTop)+'px',width:r.width+'px',height:r.height+'px'});
  return;
 }
 const w=pop.offsetWidth,h=pop.offsetHeight;
 let x=r.left-tr.left+r.width/2-w/2,y=r.top-tr.top-h-6;
 if(y<2)y=r.bottom-tr.top+6;
 x=Math.max(2,Math.min(tr.width-w-2,x));y=Math.max(2,Math.min(tray.scrollHeight-h-2,y));
 pop.style.left=x+tray.scrollLeft+'px';pop.style.top=y+tray.scrollTop+'px';
 if(!reduced())pop.animate([{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1)'}],{duration:140,easing:'ease-out'});
}

// Bids as a hand of cards: lift, then play.
function hand(c){
 const keys=[...c.controls.querySelectorAll('button[data-token]')];
 if(!keys.length)return;
 c.controls.classList.add('hand');c.controls.classList.remove('bar');let lifted=null;
 keys.forEach((b,i)=>{
  b.classList.add('hand-card');b.style.setProperty('--tilt',((i-(keys.length-1)/2)*2.2)+'deg');
  const label=b.textContent;b.setAttribute('aria-label',(b.getAttribute('aria-label')||label)+' 내기');
  const run=b.onclick;b.onclick=null;
  let y0=null;
  b.addEventListener('pointerdown',e=>{y0=e.clientY;try{b.setPointerCapture(e.pointerId);}catch{}});
  b.addEventListener('pointerup',e=>{if(y0!=null&&y0-e.clientY>28){swallow=performance.now();lifted=b;run();}y0=null;});
  b.addEventListener('click',()=>{
   if(performance.now()-swallow<350)return;
   if(lifted===b){run();return;}
   keys.forEach(k=>k.classList.toggle('lifted',k===b));lifted=b;picked();
   say('한 번 더 누르거나 위로 밀면 냅니다');
  });
 });
}

// The stone under a finger, by geometry, since the stone art ignores pointers.
function nearest(list,x,y){let best=-1,gap=30;list.forEach((t,j)=>{const r=t.getBoundingClientRect(),d=Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2));if(d<gap){gap=d;best=j;}});return best;}
// Stones in a heap: touch the stone where the take starts; everything to its right goes with it.
function heaps(c){
 const {s,area}=c;if(!s.heaps||c.cpu||s.end)return;
 area.querySelectorAll('.heap-choice').forEach((pile,i)=>{
  if(i>=s.heaps.length||pile.disabled)return;
  const tokens=[...pile.querySelectorAll('.heap-token')];
  const chosen=c.heap.choice===i?c.heap.quantity:0;
  tokens.forEach((t,j)=>{t.classList.toggle('taking',chosen&&j>=tokens.length-chosen);});
  const count=e=>{const j=nearest(tokens,e.clientX,e.clientY);return j<0?null:tokens.length-j;};
  pile.onclick=null;
  pile.addEventListener('pointerdown',e=>{drag={kind:'heap',pile:i,start:count(e),moved:false};});
  pile.addEventListener('click',e=>{
   const n=count(e)??(c.heap.choice===i?c.heap.quantity:1);
   if(c.heap.choice===i&&n===c.heap.quantity&&count(e)!=null){c.heap.take();return;}
   c.heap.pick(i,n);
  });
 });
}

function glasses(c){
 const tags=['3L','5L'];
 c.area.querySelectorAll('.glass').forEach((g,i)=>{
  const mine=[...c.controls.querySelectorAll('button[data-token]')].filter(b=>b.textContent.startsWith(tags[i]));
  const hit=document.createElement('button');hit.type='button';hit.className=g.className+' glass-hit'+(mine.length?' legal':'');
  hit.setAttribute('aria-label',tags[i]+' 통');hit.append(...g.childNodes);for(const p of ['--fill'])hit.style.setProperty(p,g.style.getPropertyValue(p));
  g.replaceWith(hit);
  hit.onclick=()=>{
   if(performance.now()-swallow<350)return;
   c.area.parentElement.querySelector('.pick-pop')?.remove();
   if(!mine.length){refuse(hit,'지금 할 수 있는 일이 없습니다');return;}
   picked();popover(c,hit,mine.map(b=>b.dataset.token));
  };
  hit.addEventListener('pointerdown',()=>{drag={kind:'pour',from:i};});
 });
 c.controls.classList.add('folded');
}

function river(c){
 const names=['농부','늑대','염소','양배추'];
 c.area.querySelectorAll('.shore img').forEach(img=>{
  const i=names.indexOf(img.alt),key=c.controls.querySelector('[data-token="'+i+'"]');
  const hit=document.createElement('button');hit.type='button';hit.className='rider'+(key?' legal':'');
  hit.setAttribute('aria-label',key?(i?img.alt+'와 건너기':'농부 혼자 건너기'):img.alt);
  img.replaceWith(hit);hit.append(img);
  hit.onclick=()=>key?c.choose(String(i)):refuse(hit,i?'농부와 같은 쪽에 있어야 탈 수 있습니다':'');
 });
 c.controls.classList.add('folded');
}

function flood(c){
 const {s,area}=c,tokens=new Set([...c.controls.querySelectorAll('[data-token]')].map(b=>b.dataset.token));
 const region=new Set([0]),n=s.n;
 for(const i of region)for(const j of [i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1])if(j>=0&&j<s.b.length&&s.b[j]===s.b[0])region.add(j);
 [...area.querySelectorAll('.cell')].forEach((el,i)=>{
  const t=String(s.b[i]),edge=!region.has(i)&&[i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].some(j=>region.has(j));
  el.disabled=false;el.classList.toggle('legal',tokens.has(t)&&!region.has(i));el.classList.toggle('frontier',edge);el.classList.toggle('flooded',region.has(i));
  el.onclick=()=>tokens.has(t)&&!region.has(i)?c.choose(t):refuse(el,'이미 물든 색입니다');
 });
 c.controls.classList.add('folded');
}

function lamps(c){
 const keys=[...c.controls.querySelectorAll('button[data-token]')].filter(b=>/^[1-6]$/.test(b.dataset.token));
 if(!keys.length)return;
 const pad=document.createElement('div');pad.className='lamp-pad';
 keys.forEach(b=>{const k=Number(b.dataset.token);b.classList.add('lamp','lamp'+k);
  const run=b.onclick;b.onclick=()=>{pitched('beep',(k-1)*2);if(!reduced())b.animate([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{duration:220});run();};
  pad.append(b);});
 c.area.append(pad);
}

export function touch(c){
 ctx=c;const {id,s,area,controls,prefix,choices,cpu}=c;
 area.parentElement.querySelectorAll('.pick-pop').forEach(el=>el.remove());
 controls.classList.remove('hand','folded');controls.classList.add('bar');
 if(s.end||cpu)return;
 const tokens=[...choices.keys()],buttons=tokens.filter(t=>!isCell(t));
 const board=!c.isCard&&!s.heaps;
 if(board&&!area.classList.contains('instrument'))area.classList.add('touch-board');
 if(board&&paths.has(id))area.classList.add('draw-path');
 // A choice that follows a picked cell floats beside it; a single option plays at once.
 const last=prefix.at(-1);
 if(board&&isCell(last)&&buttons.length){
  if(buttons.length===1&&!tokens.some(isCell)&&id!==47){queueMicrotask(()=>c.choose(buttons[0]));return;}
  const cell=area.children[Number(last.slice(1))];
  if(cell)popover(c,cell,buttons);
 }
 if(c.isCard&&buttons.length&&buttons.every(t=>/^\d+$/.test(t))&&id>=9)hand(c);
 if(id===13&&prefix.length===1)hand(c);
 if(s.heaps)heaps(c);
 if(id===38)glasses(c);
 if(id===39)river(c);
 if(id===41)flood(c);
 if(id===44)lamps(c);
 if(id===47)controls.querySelectorAll('button[data-token]').forEach(b=>{if(['왼팔','오른팔','지목'].includes(b.dataset.token))b.setAttribute('aria-pressed',String(s.mode===b.dataset.token));});
 // Cells that cannot be played still answer the finger.
 if(board&&id!==41)area.querySelectorAll('.cell:disabled').forEach((el,i)=>{
  el.disabled=false;el.setAttribute('aria-disabled','true');
  const idx=[...area.children].indexOf(el),own=el.onclick;
  el.onclick=e=>{
   if(own&&choices.has('c'+idx))return own(e);
   if(prefix.length&&'c'+idx===last){c.cancel();cueOf('untick');return;}
   if(prefix.length&&c.fresh('c'+idx))return;
   if(el.getAttribute('aria-disabled')==='true'&&!el.closest('.sim-board'))refuse(el,el.classList.contains('fixed')?'처음부터 놓인 숫자입니다':el.textContent.trim()?'이미 놓인 칸입니다':prefix.length?'그 칸으로는 갈 수 없습니다':'지금은 둘 수 없는 칸입니다');
  };
 });
}

// Dragging a finger across the board picks each cell it enters, in order.
function cellAt(x,y){const el=document.elementFromPoint(x,y)?.closest('#surface .cell');if(!el)return null;return [...el.parentElement.children].indexOf(el);}
document.addEventListener('pointerdown',e=>{
 if(drag?.kind)return;const c=ctx;if(!c||c.cpu||c.s.end)return;
 const i=cellAt(e.clientX,e.clientY);if(i==null||!c.area.classList.contains('draw-path'))return;
 drag={kind:'cells',start:i,last:i,moved:false,x:e.clientX,y:e.clientY};
},true);
document.addEventListener('pointermove',e=>{
 const d=drag,c=ctx;if(!d||!c)return;
 if(d.kind==='heap'){const pile=c.area.querySelectorAll('.heap-choice')[d.pile],all=pile?[...pile.querySelectorAll('.heap-token')]:[],j=nearest(all,e.clientX,e.clientY);
  if(j>=0){const n=all.length-j;if(c.heap.choice!==d.pile||c.heap.quantity!==n){d.moved=true;c.heap.pick(d.pile,n,true);}}return;}
 if(d.kind!=='cells')return;
 if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<12)return;
 const i=cellAt(e.clientX,e.clientY);if(i==null||i===d.last)return;
 const start='c'+d.start,next='c'+i;
 if(!d.moved){if(!c.prefix.length||c.prefix.at(-1)!==start){if(!c.choices.has(start)){drag=null;return;}c.choose(start);}d.moved=true;}
 if(ctx.choices.has(next)){d.last=i;ctx.choose(next);}
},{passive:true});
document.addEventListener('pointerup',e=>{
 const d=drag;drag=null;const c=ctx;if(!d||!c)return;
 if(d.kind==='pour'){const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.glass-hit');const all=[...c.area.querySelectorAll('.glass-hit')],to=all.indexOf(t);
  if(to>=0&&to!==d.from){swallow=performance.now();const key=[...c.controls.querySelectorAll('[data-token]')].find(b=>b.textContent===(d.from?'5L → 3L':'3L → 5L'));key?key.click():refuse(t,'부을 수 없습니다');}return;}
 if(d.moved){swallow=performance.now();}
},true);
document.addEventListener('click',e=>{if(performance.now()-swallow<350&&e.target.closest?.('#surface .cell, #surface .heap-choice')){e.stopPropagation();e.preventDefault();}},true);
document.addEventListener('pointercancel',()=>{drag=null;},true);
// A tap away from an open choice closes it.
document.addEventListener('click',e=>{const c=ctx;if(!c||!c.prefix.length||c.isCard)return;if(e.target.closest('#surface,.pick-pop,#moves,header,footer,dialog'))return;c.cancel();},true);
