// Supplemental views keep all input on the same native buttons as the board.
const make=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;};
export function decorate(s,area){
 const cells=Array.from(area.querySelectorAll('.cell'));
 if(s.id===41||s.id===42){const icons=['●','▲','◆','✦'],inks=['#b66022','#387449','#36749a','#80528d'];cells.forEach((el,i)=>{const v=s.b[i];if(v>=0){el.dataset.gem=icons[v];el.style.setProperty('--gem',inks[v]);}});}
 if(s.id<=2){cells.forEach((el,i)=>{if(el.textContent){const square=el.textContent==='■';el.textContent='';el.append(make('i','stone'+(square?' square':'')));}el.title=String.fromCharCode(65+i%7)+(1+(i/7|0));});}
 if(s.id===11){const field=make('div','bingo-board');s.fields.forEach((owner,i)=>field.append(make('span','marker side'+owner+(i===s.prize-1?' current':''),owner===-1?String(i+1):owner?'◆':'●')));area.append(field);}
 if(s.id===30){
 const diagram=make('canvas','sim-diagram');diagram.width=400;diagram.height=200;const ctx=diagram.getContext('2d');
 const points=Array.from({length:6},(_,i)=>[200+135*Math.cos(i*Math.PI/3),100+70*Math.sin(i*Math.PI/3)]);
 s.b.forEach((pair,i)=>{const [a,b]=pair.split('—').map(c=>points[c.charCodeAt(0)-65]);ctx.beginPath();ctx.strokeStyle=['#95aa95','#79d9e5','#ff9d82'][s.owners[i]+1];ctx.lineWidth=s.owners[i]<0?1:5;ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();});
 points.forEach(([x,y],i)=>{ctx.fillStyle='#ffebbd';ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#263d34';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('ABCDEF'[i],x,y+5);});area.before(diagram);
 }
 if(s.id===36){cells.forEach((el,i)=>{el.replaceChildren();const peg=make('span','spindle');for(const v of s.rods[i].slice().reverse()){const ring=make('i','ring r'+v,String(v));ring.style.width=(20+v*17)+'%';peg.append(ring);}el.append(peg,make('small','',String.fromCharCode(65+i)));});}
 if(s.id===38){area.replaceChildren();for(const [i,capacity] of [3,5].entries()){const glass=make('div','glass');glass.style.setProperty('--fill',s.water[i]/capacity*100+'%');glass.append(make('strong','',s.water[i]+' L'),make('small','',capacity+' L'));area.append(glass);}}
 if(s.id===39){area.replaceChildren();for(const bank of [0,1]){const shore=make('div','shore');shore.append(make('small','',bank?'맞은편':'출발지'));['🧑‍🌾','🐺','🐐','🥬'].forEach((v,i)=>{if(s.bank[i]===bank)shore.append(make('span','',v));});area.append(shore);}}
 if(s.id===15||s.id===16||s.id===17){area.querySelectorAll('strong').forEach((el,i)=>{el.replaceChildren();for(let j=0;j<s.heaps[i];j++)el.append(make('i','heap-stone'));});}
 if(s.id===46||s.id===48){const n=s.n,clues=[];const f=v=>s.id===46?v.join('').split('0').filter(Boolean).map(a=>a.length).join('·')||'0':v.filter((a,j)=>a>Math.max(0,...v.slice(0,j))).length;
 for(let i=0;i<n;i++){clues.push([f(s.answer.slice(i*n,(i+1)*n)),f(Array.from({length:n},(_,j)=>s.answer[j*n+i]))]);}
 area.style.gridTemplateColumns='auto repeat('+n+',1fr)';area.prepend(make('small','clue','↘'));
 for(let i=0;i<n;i++){const top=make('small','clue',clues[i][1]);top.style.gridColumn=i+2;top.style.gridRow=1;area.append(top);const left=make('small','clue',clues[i][0]);left.style.gridColumn=1;left.style.gridRow=i+2;area.append(left);}
 cells.forEach((el,i)=>{el.style.gridColumn=i%n+2;el.style.gridRow=(i/n|0)+2;});}
}