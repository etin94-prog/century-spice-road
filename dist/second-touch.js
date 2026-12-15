import { secondArt } from './second-component-art.js?v=art-1';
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
 pop.className='pick-pop'+(wall?' wall-directions':'')+(tokens.length>4?' wide':'');
 pop.setAttribute('role','group');pop.setAttribute('aria-label','선택');
 const sides={'위쪽 벽':'n','아래쪽 벽':'s','왼쪽 벽':'w','오른쪽 벽':'e'};
 for(const t of tokens){
  const b=c.controls.querySelector('[data-token="'+CSS.escape(t)+'"]');if(!b)continue;
  b.classList.add('pop-key');if(wall){b.dataset.side=sides[t];b.textContent=({n:'↑',s:'↓',e:'→',w:'←'})[sides[t]];b.setAttribute('aria-label',t);}
  pop.append(b);
 }
 if(!pop.childElementCount)return;
 if(wall){
  // Keep all directions clear of the occupied cells, including on a rotated board.
  c.controls.prepend(pop);
  return;
 }
 tray.append(pop);
 const tr=tray.getBoundingClientRect(),r=cell.getBoundingClientRect();
 const w=pop.offsetWidth,h=pop.offsetHeight;
 let x=r.left-tr.left+r.width/2-w/2,y=r.top-tr.top-h-6;
 if(y<2)y=r.bottom-tr.top+6;
 x=Math.max(2,Math.min(tr.width-w-2,x));y=Math.max(2,Math.min(tray.scrollHeight-h-2,y));
 pop.style.left=x+tray.scrollLeft+'px';pop.style.top=y+tray.scrollTop+'px';
 if(!reduced())pop.animate([{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1)'}],{duration:140,easing:'ease-out'});
}

// Lift, then play: a tap lifts, a second tap or a flick up commits.
function liftPlay(keys,hint,suffix){
 let lifted=null;
 keys.forEach(b=>{
  if(suffix)b.setAttribute('aria-label',(b.getAttribute('aria-label')||b.textContent)+suffix);
  const run=b.onclick;b.onclick=null;b._run=run;
  let y0=null;
  b.addEventListener('pointerdown',e=>{y0=e.clientY;try{b.setPointerCapture(e.pointerId);}catch{}});
  b.addEventListener('pointerup',e=>{if(y0!=null&&y0-e.clientY>28){swallow=performance.now();lifted=b;run();}y0=null;});
  b.addEventListener('click',()=>{
   if(performance.now()-swallow<350)return;
   if(lifted===b){run();return;}
   keys.forEach(k=>k.classList.toggle('lifted',k===b));lifted=b;picked();say(hint);
  });
 });
}
// Bids as a hand of cards.
function hand(c){
 const keys=[...c.controls.querySelectorAll('button[data-token]')];
 if(!keys.length)return;
 c.controls.classList.add('hand');c.controls.classList.remove('bar');
 keys.forEach((b,i)=>{b.classList.add('hand-card');if(c.id!==9){secondArt(b,'shared/bid-card');secondArt(b,'shared/bid-card-lifted','--component-lifted','component-lifted');}b.style.setProperty('--tilt',((i-(keys.length-1)/2)*2.2)+'deg');});
 liftPlay(keys,'한 번 더 누르거나 위로 밀면 냅니다',' 내기');
}

// A vertical swipe on one element: up or down past 30 px.
function swipe(el,up,down){
 let y0=null;el.style.touchAction='none';
 el.onpointerdown=e=>{y0=e.clientY;try{el.setPointerCapture(e.pointerId);}catch{}};
 el.onpointerup=e=>{if(y0==null)return;const d=e.clientY-y0;y0=null;
  if(d<-30&&up){swallow=performance.now();up();}else if(d>30&&down){swallow=performance.now();down();}};
}
const key=(c,t)=>{const q='[data-token="'+CSS.escape(t)+'"]';return c.controls.querySelector(q)||c.area.parentElement.querySelector(q);};
const tap=(c,t)=>{const b=key(c,t);if(!b)return false;b._run?b._run():b.click();return true;};
// Psychological card tables (3-8): chips, cards and the felt take the input.
function cardTable(c){
 const {id,s,area,controls}=c,tiles=[...area.children],tray=area.parentElement;
 const has=t=>!!key(c,t);
 // Between rounds the felt itself turns to the next round.
 if(has('next')){
  tray.classList.add('tap-next');say(s.end?'':'판을 누르면 '+key(c,'next').textContent);
  tray.onclick=e=>{if(e.target.closest('button,.pick-pop'))return;if(performance.now()-swallow<350)return;cueOf('flick');tap(c,'next');};
  return;
 }
 tray.classList.remove('tap-next');tray.onclick=null;
 // Betting: a fold mat, a call chip and a raise stack lie on the felt.
 if(has('1')&&['포기','콜'].includes(key(c,'0')?.textContent)&&key(c,'1').textContent==='콜'){
  const rail=document.createElement('div');rail.className='bet-rail';
  const keys=['0','1','2'].map(t=>key(c,t)).filter(Boolean);
  keys.forEach(b=>{b.classList.add('bet-chip','legal','bet-'+b.dataset.token);rail.append(b);secondArt(b,'shared/'+(['fold-plaque','chip-call','chip-raise'][Number(b.dataset.token)]||'chip-call'));});
  area.append(rail);
  liftPlay(keys,'한 번 더 누르거나 위로 밀면 확정합니다');
  const mine=tiles[0];if(mine)swipe(mine,null,()=>{cueOf('slide');tap(c,'0');});
  say('칩을 누르거나 위로 미세요 · 내 카드를 아래로 밀면 포기');
  return;
 }
 // Two-faced poker: touch a face to bet it; sweep across both faces for both.
 if(id===4&&has('2')){
  const [front,back]=tiles;if(!front||!back)return;
  [front,back].forEach(t=>t.classList.add('legal'));
  let from=null;
  const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.playing');return el===front?0:el===back?1:null;};
  for(const t of [front,back]){
   t.addEventListener('table-preview',({detail})=>{
     detail.message=t===front?'앞면 · 상대도 이 숫자를 봅니다':'뒷면 · 승부 전까지 상대에게 숨겨집니다';
     detail.marks=[t]
   });
   t.style.touchAction='none';
   t.addEventListener('pointerdown',e=>{from=at(e);try{t.releasePointerCapture(e.pointerId);}catch{}});
   t.addEventListener('pointermove',e=>{const to=at(e);if(from!=null&&to!=null&&to!==from){from=null;swallow=performance.now();picked();tap(c,'2');}});}
  controls.classList.add('folded');say('승부할 면을 누르세요 · 두 장을 가로질러 밀면 양면');
  return;
 }
 // High-low: my card answers a swipe up or down, or a tap on its upper or lower half.
 if(id===7&&has('0')){
  const mine=tiles[0];if(!mine)return;
  const b=document.createElement('button');b.type='button';b.className=mine.className+' legal call-card';b.append(...mine.childNodes);
  b.setAttribute('aria-label','내 숫자 · 위쪽은 높다, 아래쪽은 낮다');mine.replaceWith(b);
  for(const [cls,text] of [['hi','▲ 높다'],['lo','▼ 낮다']]){const m=document.createElement('i');m.className='call-mark '+cls;m.textContent=text;m.setAttribute('aria-hidden','true');b.append(m);}
  b.addEventListener('table-preview',({detail})=>{
    const total=[b,tiles[1]].reduce((sum,el)=>sum+Number(el.querySelector('strong')?.textContent),0);
    if(Number.isFinite(total))detail.message='내 합 '+total+' · 상대와 같은 합은 무승부';
    detail.marks=[tiles[1]];
  });
  swipe(b,()=>tap(c,'0'),()=>tap(c,'1'));
  b.onclick=e=>{if(performance.now()-swallow<350)return;const r=b.getBoundingClientRect();tap(c,e.clientY<r.top+r.height/2?'0':'1');};
  controls.classList.add('folded');say('내 카드의 위·아래를 누르거나 밀어 선언하세요');
  return;
 }
 // Pair draw: lift the card to change, then play it; keeping stays a button.
 if(id===8&&has('1')){
  const keys=[];
  tiles.slice(0,2).forEach((t,i)=>{const k=key(c,String(i+1));if(!k)return;
   const b=document.createElement('button');b.type='button';b.className=t.className+' legal';b.append(...t.childNodes);b.setAttribute('aria-label',k.textContent);
   b.addEventListener('table-preview',({detail})=>{
     detail.marks=[keys[1-i]];detail.message=(i?'B':'A')+' 교체 · '+(i?'A':'B')+' 유지';
   });
   b.onclick=()=>tap(c,String(i+1));t.replaceWith(b);keys.push(b);k.hidden=true;});
  liftPlay(keys,'한 번 더 누르거나 위로 밀면 그 카드를 바꿉니다');
  say('바꿀 카드를 누르세요 · 그대로 두려면 유지');
  return;
 }
 // Memory poker: sweep down over the spread to cover it.
 if(id===5&&has('hide')){swipe(area,null,()=>{cueOf('riffle');tap(c,'hide');});say('카드 위를 아래로 쓸면 덮습니다');return;}
 // Equation poker: operators open beside my cards.
 if(id===6){const ops=['+','−','÷'].filter(has);
  if(ops.length){const row=tiles.filter(t=>t.matches('button,.playing')).slice(0,4);const anchor=row[Math.min(1,row.length-1)];
   if(anchor){popover(c,anchor,ops);const pop=tray.querySelector('.pick-pop');if(pop){const a=row[0].getBoundingClientRect(),z=row.at(-1).getBoundingClientRect(),tr=tray.getBoundingClientRect();pop.style.left=Math.max(2,(a.left+z.right)/2-tr.left-pop.offsetWidth/2)+'px';}}}}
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
  pile.addEventListener('pointerdown',e=>{drag={kind:'heap',pile:i,start:count(e),moved:false,x:e.clientX,y:e.clientY,owner:e.pointerId};});
  pile.addEventListener('click',e=>{
   const n=count(e)??(c.heap.choice===i?c.heap.quantity:1);
   if(c.heap.choice===i&&n===c.heap.quantity&&count(e)!=null){c.heap.take();return;}
   c.heap.pick(i,n);
  });
 });
}

function glasses(c){
 const tags=(c.s.jug||[3,5]).map(v=>v+'L');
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
 keys.forEach(b=>{const k=Number(b.dataset.token);b.classList.add('lamp','lamp'+k);secondArt(b,'g44/lamp-'+k);secondArt(b,'g44/lamp-glow','--component-glow','component-glow');
  const run=b.onclick;b.onclick=()=>{pitched('beep',(k-1)*2);if(!reduced())b.animate([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{duration:220});run();};
  pad.append(b);});
 c.area.append(pad);
}

export function touch(c){
 ctx=c;const {id,s,area,controls,prefix,choices,cpu}=c;
 area.parentElement.querySelectorAll('.pick-pop,.bet-rail').forEach(el=>el.remove());area.parentElement.classList.remove('tap-next');area.parentElement.onclick=null;area.onpointerdown=area.onpointerup=null;area.style.touchAction='';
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
 if(c.isCard&&id<=8)cardTable(c);
 if(c.isCard&&id>=9&&buttons.includes('next'))cardTable(c);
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
document.addEventListener('board-pan-start',()=>{if(drag?.kind==='cells'){drag=null;swallow=performance.now();}});
function cellAt(x,y){const el=document.elementFromPoint(x,y)?.closest('#surface .cell');if(!el)return null;return [...el.parentElement.children].indexOf(el);}
document.addEventListener('pointerdown',e=>{
 if(drag?.kind)return;const c=ctx;if(!c||c.cpu||c.s.end)return;
 const i=cellAt(e.clientX,e.clientY);if(i==null||!c.area.classList.contains('draw-path'))return;
 drag={kind:'cells',owner:e.pointerId,start:i,last:i,moved:false,x:e.clientX,y:e.clientY};
},true);
document.addEventListener('pointermove',e=>{
 const d=drag,c=ctx;if(!d||!c)return;
 if(d.kind==='heap'){
  // A slight tremor while tapping must not rebuild the pile and swallow the release.
  if(e.pointerId!==d.owner||(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8))return;
  const pile=c.area.querySelectorAll('.heap-choice')[d.pile],all=pile?[...pile.querySelectorAll('.heap-token')]:[],j=nearest(all,e.clientX,e.clientY);
  if(j>=0){const n=all.length-j;if(c.heap.choice!==d.pile||c.heap.quantity!==n){d.moved=true;c.heap.pick(d.pile,n,true);}}return;}
 if(d.kind!=='cells'||d.owner!==e.pointerId)return;
 if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<12)return;
 const i=cellAt(e.clientX,e.clientY);if(i==null||i===d.last)return;
 const start='c'+d.start,next='c'+i;
 if(!d.moved){if(!c.prefix.length||c.prefix.at(-1)!==start){if(!c.choices.has(start)){drag=null;return;}c.choose(start);
   if(e.isTrusted)window.dispatchEvent(new CustomEvent('table-path-step',{detail:{pointer:e.pointerId,index:d.start}}));
  }d.moved=true;}
 if(ctx.choices.has(next)){
   d.last=i;ctx.choose(next);
   // Only an accepted cell can become the landing point after paint replaces the grid.
   if(e.isTrusted)window.dispatchEvent(new CustomEvent('table-path-step',{detail:{pointer:e.pointerId,index:i}}));
 }
},{passive:true});
document.addEventListener('pointerup',e=>{
 const d=drag;if(d?.owner!=null&&d.owner!==e.pointerId)return;
 drag=null;const c=ctx;if(!d||!c)return;
 if(d.kind==='pour'){const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.glass-hit');const all=[...c.area.querySelectorAll('.glass-hit')],to=all.indexOf(t);
  if(to>=0&&to!==d.from){swallow=performance.now();const key=[...c.controls.querySelectorAll('[data-token]')].find(b=>b.textContent===(([A,B])=>d.from?B+'L → '+A+'L':A+'L → '+B+'L')(c.s.jug||[3,5]));key?key.click():refuse(t,'부을 수 없습니다');}return;}
 if(d.moved){swallow=performance.now();}
},true);
document.addEventListener('click',e=>{if(performance.now()-swallow<350&&e.target.closest?.('#surface .cell, #surface .heap-choice')){e.stopPropagation();e.preventDefault();}},true);
document.addEventListener('pointercancel',e=>{if(drag?.owner==null||drag.owner===e.pointerId)drag=null;},true);
// A tap away from an open choice closes it.
document.addEventListener('click',e=>{const c=ctx;if(!c||!c.prefix.length||c.isCard)return;if(e.target.closest('#surface,.pick-pop,#moves,header,footer,dialog'))return;c.cancel();},true);
