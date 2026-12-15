import { secondArt } from './second-component-art.js?v=art-1';
import { wallSides } from './second-board.js?v=p4d';
// Supplemental views keep all input on the same native buttons as the board.
const make=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;};
function miniature(index, className=''){
 const el=make('i','sculpt '+className);
 const relief=({4:0,5:2,6:8,7:7,8:4,9:5,11:6,12:1,14:11,15:14,16:15})[index];
 if(relief!==undefined)setRelief(el,relief);el.setAttribute('aria-hidden','true');if(index<4)el.classList.add('lacquer-'+index);
 el.style.setProperty('--sx',(index%6)*20+'%');el.style.setProperty('--sy',Math.floor(index/6)*50+'%');return el;
}
function setRelief(el,index){
 el.classList.add('atelier-relief');el.style.setProperty('--relief-x',(index%4)*100/3+'%');el.style.setProperty('--relief-y',Math.floor(index/4)*100/3+'%');
}
function sculptedCell(el,index,extra=''){
 el.replaceChildren(miniature(index,extra));el.classList.add('sculpt-cell');
}
export function decorate(s,area){
 const cells=Array.from(area.querySelectorAll('.cell'));
 if([35,43,45,46,47,48,49,50,51].includes(s.id)){
 cells.forEach((el,i)=>{if(s.id===35&&!s.b[i])el.classList.add('empty-slot');else el.classList.add('ivory-piece');});
 }
 if(s.id===41||s.id===42){const icons=['●','▲','◆','✦'],inks=['#b66022','#387449','#36749a','#80528d'];cells.forEach((el,i)=>{const v=s.b[i];if(v>=0){el.dataset.gem=icons[v];el.style.setProperty('--gem',inks[v]);}});}
 if(s.id<=2)cells.forEach((el,i)=>{
  // Each edge is drawn once, by the cell on its left/top, centred on the shared boundary.
  for(const {side,owner} of wallSides(s,i)){
   if(side!=='right'&&side!=='bottom')continue;
   const wall=make('i','component-wall '+side);wall.setAttribute('aria-hidden','true');
   // Seats 2 and 3 (3-4 players) recolour the teal and red art with CSS filters (second.css .tint-2/.tint-3).
   wall.dataset.finish=[0,1,1,0][owner]?'red':'teal';
   if(owner>1)wall.classList.add('tint-'+owner);
   secondArt(wall,'shared/'+(side==='right'?'vwall-':'wall-')+([0,1,1,0][owner]?'red':'teal'));el.append(wall);
  }
 });
 if(s.id<=2){cells.forEach((el,i)=>{if(el.textContent){const square=el.textContent==='■';el.firstChild?.remove();const seat=[1,2,3].find(q=>el.classList.contains('side'+q))||0;el.append(miniature((square?2:0)+[0,1,1,0][seat],'stone'+(square?' square':'')+(seat>1?' tint-'+seat:'')));}el.title=String.fromCharCode(65+i%7)+(1+(i/7|0));});}
 if([18,19,20,23,24,25,26,27,28,31,32,33,34,37,40].includes(s.id)){
 cells.forEach((el,i)=>{const v=s.b[i];let piece;
 if(s.id===18&&v)piece=6;
 if([19,20].includes(s.id)&&v)piece=7;
 if(s.id>=23&&s.id<=28&&v)piece=v==='◆'?1:0;
 if(s.id===31&&v)piece=v==='◆'?9:8;
 if(s.id===32&&v)piece=v==='▧'?17:10;
 if(s.id===33&&i===s.pos)piece=11;
 if(s.id===33&&v&&i!==s.pos){
   const stamp=make('i','visited-stud');stamp.setAttribute('aria-hidden','true');
   el.replaceChildren(stamp);el.setAttribute('aria-label',(el.getAttribute('aria-label')||el.title||String(i+1))+' 방문 완료');
 }
 if(s.id===34&&v===1)piece=12;
 if(s.id===37&&v)piece=13;
 if(s.id===40)piece=v?15:16;
 if(piece===undefined){
  if([19,20].includes(s.id)){
   const fallen=miniature(7,'fallen');el.append(fallen);secondArt(fallen,'shared/pin-fallen');
  }
  return;
 }
 sculptedCell(el,piece,v==='◀'?'face-left':'');
 const art=el.querySelector('.sculpt');
 if(s.id===32&&v==='▧')art.dataset.lathe='barrier';
 if([18,19,20,23,24,25,26,27,28,31,32,33,40].includes(s.id)&&!(s.id===18&&i===0)&&!(s.id===32&&v==='▧')){
   art.dataset.lathe=({18:'cocoa',19:'pin',20:'pin',40:v?'lit':'off'})[s.id]||(v==='◆'?'b':'a');
 }
 if([19,20].includes(s.id))secondArt(art,'shared/pin-standing');
 if(s.id===37)secondArt(art,'g37/frog-'+(v==='◀'?'amber':'jade'));
 if(s.id===32&&v!=='▧')secondArt(art,'g32/queen-'+(v==='◆'?'ebony':'ivory'));
 if(s.id===18&&i===0){
  const mark=make('span','piece-mark','☠');el.append(mark);
  el.setAttribute('aria-label',el.getAttribute('aria-label')+' · 독 조각');
  secondArt(art,'g18/chocolate-poison');
 }
 if((s.id===32&&v!=='▧')||([23,24,25,26].includes(s.id)&&v==='◆'))el.append(make('span','piece-mark',v));
 });}
 if(s.id===21||s.id===22){
 for(const [a,b,p] of s.dominoes||[]){const vertical=Math.abs(a-b)===s.n;for(const i of [a,b]){
 const el=cells[i],first=i===Math.min(a,b),open=vertical?(first?'b':'t'):(first?'r':'l');
 // Each half's art leaves the joined side open (no bevel), so the pair reads as one tile.
 secondArt(el,'shared/domino-half-'+(p?'dark':'light')+'-'+open,'--component-domino','component-domino');el.classList.add('domino-half',p?'dark-pair':'light-pair',vertical?(first?'join-down':'join-up'):(first?'join-right':'join-left'));
 } }}
 if(s.id===41||s.id===42){
  cells.forEach((el,i)=>{const v=s.b[i];if(v<0)return;
   const gem=make('i','cut-gem','');gem.setAttribute('aria-hidden','true');setRelief(gem,[0,1,1,2][v]);gem.dataset.lathe='gem'+v;gem.style.setProperty('--shift',[0,-75,0,-58][v]+'deg');el.prepend(gem);
  });
 }
 if(s.id===47){cells.forEach(el=>{const coin=make('i','coin-relief','');coin.setAttribute('aria-hidden','true');setRelief(coin,12);el.prepend(coin);});}
 if(s.id===29||s.id===28){
  cells.forEach((el,i)=>{if(s.b[i])el.classList.add('inlaid-letter');});
 }
 if(s.id===46)cells.forEach((el,i)=>{if(s.b[i])el.classList.add('inked-square');});
 cells.forEach((el,i)=>{
  if(el.classList.contains('empty-slot'))secondArt(el,'shared/tile-slot');
  else if(el.classList.contains('ivory-piece')&&!el.classList.contains('inked-square'))secondArt(el,'shared/tile-ivory'+(el.classList.contains('fixed')?'-clue':''));
  if(el.classList.contains('inked-square'))secondArt(el,'g46/tile-inked');
  if(s.id===29&&/^[SO]$/.test(s.b[i])){
   el.dataset.engraved='';secondArt(el,'g29/letter-'+s.b[i].toLowerCase());
  }
  if(s.id===34&&s.b[i]===0){el.classList.add('peg-hole');secondArt(el,'g34/peg-hole');}
  if(s.id===43){
   const value=s.b[i], group=make('span','inlay-shapes');
   group.setAttribute('aria-hidden','true');
   const shape=['circle','tri','square'][value%3], hue=['red','green','violet'][Math.floor(value/9)];
   for(let j=0;j<1+Math.floor(value/3)%3;j++)group.append(make('i',''));
   el.append(group);secondArt(group,'g43/shape-'+shape+'-'+hue,'--component-symbol','component-symbols');
  }
 });
 if(s.id===44){
 const display=area.querySelector('strong');if(display){display.replaceChildren();display.className='sequence';
 const values=s.phase==='show'?s.pattern:[...s.entered,'?'];for(const value of values){
  const bulb=make('i','bulb',String(value));display.append(bulb);
  if(/^[1-6]$/.test(String(value))){
   secondArt(bulb,'g44/lamp-'+value);
   if(s.phase==='show')secondArt(bulb,'g44/lamp-glow','--component-glow','component-glow');
  }
 }}
 }
 if(s.id===47){
 const scale=make('div','balance-model');scale.setAttribute('aria-label',s.last||'천칭');
 const beam=make('div','beam');
 const angle=s.last.includes('왼쪽')?-5:s.last.includes('오른쪽')?5:0;
 beam.style.transform='rotate('+angle+'deg)';
 for(const [sign,name] of [['L','왼팔'],['R','오른팔']]){
  const count=s.b.filter(v=>v===sign).length;
  const pan=make('span','pan');pan.style.setProperty('--upright',-angle+'deg');
  const coins=make('span','pan-coins');coins.setAttribute('aria-hidden','true');
  for(let i=0;i<count;i++){
   const coin=make('i','coin-relief');setRelief(coin,12);coins.append(coin);
  }
  pan.append(coins,make('span','pan-count',name+' '+count));beam.append(pan);
  secondArt(pan,'g47/scale-pan');
 }
 scale.append(beam);area.before(scale);secondArt(scale,'g47/scale-stand');secondArt(beam,'g47/scale-beam');
 }
 if(s.id===48){cells.forEach((el,i)=>{if(s.b[i]){const tower=make('i','tower');tower.style.setProperty('--height',(14+s.b[i]*14)+'%');setRelief(tower,13);el.append(tower);el.dataset.height=s.b[i];secondArt(tower,'g48/tower-'+s.b[i]);}});}
 if(s.id===27){for(let board=0;board<3;board++){const start=board*9;
 const closed=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(row=>row.every(k=>s.b[start+k]));
 if(closed)for(const el of cells.slice(start,start+9)){el.classList.add('spent-board');el.setAttribute('aria-label',el.getAttribute('aria-label')+' · 닫힌 판');}
 }}
 if(s.id===9){for(const el of area.querySelectorAll('.playing')){
 const value=el.querySelector('strong').textContent;
 if(value==='흑'||value==='백'||/^\d$/.test(value))el.classList.add((value==='흑'||(/^\d$/.test(value)&&Number(value)%2===0))?'black-tile':'white-tile');
 }}
 if(s.id===13){Array.from(area.querySelectorAll('.playing')).forEach((el,i)=>{
 el.dataset.stand=['brass','silver','iron'][i%3];
 // The pedestal sits under the weights; the card keeps its own ivory face for the label.
 const stand=make('div','rock-stand');for(const v of s.stacks[i]){const weight=miniature(14,'weight');weight.append(make('b','',String(v)));stand.append(weight);secondArt(weight,'g13/rock-weight');}el.append(stand);secondArt(stand,'g13/pedestal-'+el.dataset.stand);
 });}
 if(s.id===11){const field=make('div','bingo-board');s.fields.forEach((owner,i)=>{
  const marker=make('span','marker side'+owner+(i===s.prize-1?' current':''),owner===-1?String(i+1):owner?'◆':'●');
  field.append(marker);
  if(owner>=0){marker.dataset.claimed='';marker.setAttribute('aria-label',(i+1)+'번 '+(owner?'상대':'나'));}
  secondArt(marker,'g11/'+(owner===-1?'bingo-slot':owner?'claim-red':'claim-teal'));
 });area.append(field);}
 if(s.id===30)drawSim(s,area);
 if(s.id===29&&s.scoringLines?.length){
  const drawing=svg('svg',{viewBox:'0 0 '+s.n+' '+s.n,preserveAspectRatio:'none','aria-hidden':'true',class:'sos-lines'});
  for(const [i,cells] of s.scoringLines.entries()){
   const first=cells[0],last=cells.at(-1);
   const line=svg('line',{class:'sos-rail',x1:first%s.n+.5,y1:(first/s.n|0)+.5,x2:last%s.n+.5,y2:(last/s.n|0)+.5});
   line.style.animationDelay=i*140+'ms';drawing.append(line);
  }
  area.append(drawing);
 }
 if(s.id===36){cells.forEach((el,i)=>{el.replaceChildren();const peg=make('span','spindle');secondArt(peg,'g36/rod');for(const v of s.rods[i].slice().reverse()){const ring=make('i','ring r'+v,String(v));ring.style.width=(20+v*Math.min(17,68/s.rods.flat().length))+'%';peg.append(ring);secondArt(ring,'g36/disc-'+v);}el.append(peg,make('small','',String.fromCharCode(65+i)));});}
 if(s.id===38){area.replaceChildren();for(const [i,capacity] of (s.jug||[3,5]).entries()){const glass=make('div','glass');glass.classList.add(i?'tall':'short');glass.style.setProperty('--fill',s.water[i]/capacity*100+'%');if(s.water[i]>0)glass.append(make('i','water-rim'));
 glass.append(make('strong','',s.water[i]+' L'),make('small','',capacity+' L'));area.append(glass);}}
 if(s.id===39){area.replaceChildren();area.classList.add('river-table');const river=make('i','river-art');const boat=make('i','boat-art '+(s.bank[0]?'arrival':'departure'));area.append(river,boat);secondArt(river,'g39/river');secondArt(boat,'g39/boat');for(const bank of [0,1]){const shore=make('div','shore');shore.append(make('small','',bank?'맞은편':'출발지'));['farmer','wolf','goat','cabbage'].forEach((v,i)=>{if(s.bank[i]===bank){const img=document.createElement('img');img.src='art/second/'+v+'.webp';img.alt=['농부','늑대','염소','양배추'][i];shore.append(img);}});area.append(shore);}}
 if(s.id===15||s.id===16||s.id===17){area.querySelectorAll('strong').forEach((el,i)=>{el.replaceChildren();for(let j=0;j<s.heaps[i];j++)el.append(miniature(s.id===16?5:4,'heap-token'));});}
 if(s.id===46||s.id===48){const n=s.n,clues=[];const f=v=>s.id===46?v.join('').split('0').filter(Boolean).map(a=>a.length).join('·')||'0':v.filter((a,j)=>a>Math.max(0,...v.slice(0,j))).length;
 for(let i=0;i<n;i++){clues.push([f(s.answer.slice(i*n,(i+1)*n)),f(Array.from({length:n},(_,j)=>s.answer[j*n+i]))]);}
 area.style.gridTemplateColumns='auto repeat('+n+',1fr)';area.prepend(make('small','clue','↘'));
 for(let i=0;i<n;i++){const top=make('small','clue',clues[i][1]);top.style.gridColumn=i+2;top.style.gridRow=1;area.append(top);const left=make('small','clue',clues[i][0]);left.style.gridColumn=1;left.style.gridRow=i+2;area.append(left);}
 cells.forEach((el,i)=>{el.style.gridColumn=i%n+2;el.style.gridRow=(i/n|0)+2;});}
}
function svg(tag,attributes){
 const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
 return el;
}
function drawSim(s,area){
 const actions=[...area.querySelectorAll('.cell')];
 area.className='sim-table';
 const drawing=svg('svg',{viewBox:'0 0 300 176','aria-hidden':'true'});
 const points=[[30,88],[90,26],[210,26],[270,88],[210,150],[90,150]];
 let start=null;
 const nodes=[];
 function play(i){if(i>=0&&!actions[i].disabled)actions[i].click();}
 s.b.forEach((pair,i)=>{
  const [p,q]=pair.split('—').map(c=>points[c.charCodeAt(0)-65]);
  const pos={x1:p[0],y1:p[1],x2:q[0],y2:q[1]};
  const owner=s.owners[i];
 const ink=svg('line',{...pos,class:'ink owner'+owner});
 if(owner===0||owner===1){
   drawing.append(svg('line',{...pos,class:'cord-shadow',transform:'translate(0 1.8)'}),ink,
    svg('line',{...pos,class:'cord-glint',transform:'translate(0 -.75)'}));
 }else drawing.append(ink);
 });
 s.b.forEach((pair,i)=>{
  if(actions[i].disabled)return;
  const [p,q]=pair.split('—').map(c=>points[c.charCodeAt(0)-65]);
  const hit=svg('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],class:'hit-line'});
  hit.addEventListener('click',e=>{
   const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(drawing.getScreenCTM().inverse());
   const near=s.b.filter((label,j)=>{
    if(actions[j].disabled)return false;
    const [a,b]=label.split('—').map(c=>points[c.charCodeAt(0)-65]),dx=b[0]-a[0],dy=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((pos.x-a[0])*dx+(pos.y-a[1])*dy)/(dx*dx+dy*dy)));
    return Math.hypot(pos.x-a[0]-t*dx,pos.y-a[1]-t*dy)<5;
   });
   if(near.length>1){document.querySelector('#stage').textContent='겹치는 선은 양 끝 꼭짓점을 차례로 누르세요';return;}
   play(i);
  });drawing.append(hit);
 });
 area.replaceChildren(drawing);
 points.forEach(([x,y],i)=>{
  const name='ABCDEF'[i],b=make('button','sim-vertex',name);nodes.push(b);secondArt(b,'g30/vertex-peg');
  b.type='button';b.style.left=x/3+'%';b.style.top=y/176*100+'%';
  b.classList.toggle('legal',actions.some((v,j)=>!v.disabled&&s.b[j].includes(name)));
  b.disabled=!b.classList.contains('legal');b.setAttribute('aria-label',name+' 꼭짓점');
  b.onclick=()=>{
   if(start!==null&&start!==name){play(s.b.indexOf([start,name].sort().join('—')));return;}
   start=start===name?null:name;
   nodes.forEach((v,k)=>{const c='ABCDEF'[k];v.setAttribute('aria-pressed',String(c===start));v.disabled=start&&c!==start?actions[s.b.indexOf([start,c].sort().join('—'))].disabled:!v.classList.contains('legal');});
  };
  area.append(b);
 });
}
