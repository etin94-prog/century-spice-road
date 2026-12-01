// Match the sound and motion to what actually changed on the tabletop.
const pieces='#surface :is(.cell,.playing,.heap-choice,.glass,.shore,.sim-vertex,.sequence),.tray>.balance-model';
function signature(el){
 const walls=Array.from(el.classList).filter(c=>c.startsWith('wall-')||c.startsWith('territory-'));
 return walls.join(' ')+'|'+el.style.getPropertyValue('--fill')+'|'+el.innerHTML;
}
export function rememberTable(){
 return Array.from(document.querySelectorAll(pieces)).map(el=>({face:signature(el),fill:el.style.getPropertyValue('--fill')}));
}
export function tableSound(s,key,previousPhase){
 if(s.id>=3&&s.id<=14){
  if(key==='next')return 'riffle';
  if(s.id===13)return 'rock';
  if(s.id>=9)return 'coins';
  if(s.phase==='reveal'||previousPhase==='memorize')return 'flip';
  if(key==='undo'||key==='clear')return 'glide';
  return /^c\d+$/.test(key)?'slide':s.equation?'tink':'slap';
 }
 if(s.id<=2)return s.lastWall?'thock':'stone';
 if(s.id<=17)return 'bead';
 if(s.id===29&&s.scoringLines?.length)return 'line';
 if(s.id===38)return 'splash';
 if(s.id===39)return 'plop';
 if(s.id===47)return key==='지목'?'check':'tink';
 if([18,19,20,34,42].includes(s.id))return 'pop';
 if([21,22,35,36,37].includes(s.id))return 'glide';
 if([40,44].includes(s.id))return 'chime';
 if([41,43,48].includes(s.id))return 'tink';
 if([45,46,49,50,51].includes(s.id))return 'lock';
 if([23,24,25,26,27,28,31,32,33].includes(s.id))return 'stone';
 return 'snap';
}
export function settleTable(s,prior){
 const now=document.querySelectorAll(pieces);
 const changed=Array.from(now).filter((el,i)=>signature(el)!==prior[i]?.face);
 for(const [i,el] of changed.entries()){
  // Animate the face of a button; the input surface stays in place.
  const face=el.querySelector('.atelier-relief,.sculpt,strong,.tower,.ring')||el;
  const isGlass=el.classList.contains('glass'),isCard=el.classList.contains('playing');
  if(isGlass&&prior[Array.prototype.indexOf.call(now,el)]?.fill){
   el.animate([{'--fill':prior[Array.prototype.indexOf.call(now,el)].fill},{'--fill':el.style.getPropertyValue('--fill')}],{duration:380,easing:'ease-out'});
  }
  const start=isCard?'translateY(-6px) rotate(-3deg)':isGlass?'rotate(-4deg)':'translateY(-4px) scale(.94)';
  face.animate([{transform:start,opacity:.8},{transform:'translateY(1px) scale(1.012)',offset:.73},{transform:'none',opacity:1}],
   {duration:isCard?310:245,delay:Math.min(i,5)*16,easing:'cubic-bezier(.2,.75,.32,1)',composite:'add'});
 }
 if(s.id===30)document.querySelector('#surface .ink.owner'+s.lastMove?.actor+':nth-child('+((s.lastMove?.cells[0]??-1)+1)+')')?.animate([{opacity:.15},{opacity:1}],{duration:290});
}