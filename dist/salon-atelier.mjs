// Original miniature prints. Only values already exposed by the engine are used.
const memo=new Map();
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,c,stroke='none',a=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" opacity="'+a+'"/>';
const disk=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function print(key,w,h,make){
 if(!memo.has(key)){
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">'+make()+'</svg>';
   const url='data:image/svg+xml,'+encodeURIComponent(svg);
   memo.set(key,'url("'+url+'")');
   if(document.documentElement.hasAttribute('data-preparing')){
     const img=new Image();img.src=url;window.tableDecode?.(img)
   }
 }
 return memo.get(key)
}
const palettes=[
 ['#632822','#bd442a','#ed9051','#ffdb89'],['#1b4384','#207ca7','#68c6de','#d6f9fa'],
 ['#103d39','#137054','#7fb053','#f9e9a6'],['#6c4314','#ce7d1e','#faa441','#ffe5a3'],['#54295c','#8a5098','#c18aba','#f5c9bf']
];
function expedition(tone,investment){
 const [dark,mid,light,sky]=palettes[tone];
 return print('trail'+tone+investment,80,106,()=>'<rect width="80" height="106" fill="'+sky+'"/>'+
   disk(56,32,16,'#fff9ce')+disk(56,32,12,'#fff3ab')+
   range(5,i=>path('M0 '+(12+i*6)+' q26 6 50 0t35 -2','none','#fff9cf',.63))+
   path('M0 59L20 28 29 41 42 18 71 55 80 35V106H0Z',light)+
   path('M10 45L20 28 29 41 42 18 62 43 47 33 43 38 39 31 29 48 20 37Z','#fff2cc')+
   path('M0 49L9 45 31 72 70 37 80 44V106H0Z',mid)+
   [path('M7 66V45H15V40H22V44H27V51H32V65H7M35 68V49H46V65Z',dark),
    path('M0 65L80 56V85H0Z','#d4f3ee')+path('M4 61L31 52 23 64 42 71 67 59 79 74V84H0Z',light),
    range(8,i=>path('M'+(i*13-6)+' '+(65-i%3*5)+'l7 -24 7 24Z',dark)),
    path('M1 66L27 36 52 66ZM40 68L58 45 77 67Z',mid)+path('M27 36L35 66H52ZM58 45L64 67H77Z',dark),
    path('M10 74V39H14V34H18V39H22V52H28V46H38V60H44V37H48V30H52V37H56V74Z',dark)][tone]+
   path('M0 62 Q18 60 40 69 T80 62V106H0Z',dark)+
   path('M48 66 Q13 74 41 80 T12 106H42Q71 90 46 82 T48 66',light)+
   range(7,i=>path('M'+(i*13)+' 106l-6 -'+(15+i%3*6)+' 6 6 5 -16 1 18 7 -5 -4 16Z',mid))+
   (investment?disk(40,66,24,'#793b14')+disk(40,65,22,'#ffdb77')+disk(40,65,19,'#ab6619')+
     path('M40 45L44 61 58 65 44 69 40 85 36 69 22 65 36 61Z','#fff7c0')+disk(40,65,4,'#ffe095'):'')+
   '<rect x="3" y="3" width="74" height="100" fill="none" stroke="#fff0ac" stroke-width="2" rx="4"/>')
}
const bull='M30 39C13 38 8 28 6 13Q17 28 33 24Q48 15 63 24Q81 27 90 13Q87 35 67 39L78 43 64 49 59 68Q48 77 37 68L32 49 18 43Z';
function ranch(cost){
 const ink={1:'#22504d',2:'#254d7a',3:'#995017',5:'#62295f',7:'#a32228'}[cost];
 return print('herd'+cost,96,116,()=>'<rect width="96" height="116" fill="#fff3d7"/>'+
  range(11,i=>disk(48,51,41-i*3,'none').replace('/>',' stroke="#e3cda5" stroke-width=".65"/>'))+
  path('M0 77L13 69 25 74 44 57 69 76 80 63 96 69V116H0Z','#ceb383')+
  path('M0 80Q30 70 54 80T96 77V116H0Z',ink)+
  '<g transform="translate(17 32) scale(.65)">'+path(bull,ink,'#fff1cd')+
  path('M34 39L45 43 41 48ZM62 39L51 43 55 48Z','#fffdd5')+
  '<ellipse cx="48" cy="61" rx="13" ry="8" fill="#f5c478"/>'+disk(42,61,2.6,ink)+disk(54,61,2.6,ink)+'</g>'+
  range(cost,i=>'<g transform="translate('+(48+(i-(cost-1)/2)*12-6)+',87) scale(.13)">'+path(bull,'#ffe6a7')+'</g>')+
  '<rect x="3" y="3" width="90" height="110" rx="6" stroke="'+ink+'" stroke-width="2.5" fill="none"/>')
}
function terrain(i){
 return print('isle'+i,72,72,()=>{
 const clay=['#cdb88d','#d8c297','#c3b38e','#d6bf99'][i%4];
 return path('M1 3H71V71H1Z','#73553e')+path('M2 1H70V64H2Z','#f0ddac')+
 path('M4 3H68V61H4Z',clay)+
 range(4,j=>path('M'+(6+j%2*31)+' '+(5+Math.floor(j/2)*28)+'l25 -1 2 23 -28 2Z',j%2?'#e4ceac':'#ecdbb7','#f8e8c6'))+
 range(15,j=>disk(7+(j*43+i*19)%56,5+(j*29+i*9)%52,.45+j%3*.33,'#bc9d73'))+
 path('M4 61L13 57 20 59 28 55 29 61Z','#799151')+
 range(3,j=>disk(8+j*6,56+j%2*3,3,'#638953'))+disk(11,56,1.7,'#ed6890')+disk(18,57,1.7,'#fff0a2')
 })
}
function mark(node,type){
 node.dataset.atelier=type;
 const stamp=document.createElement('span');
 stamp.className='atelier-print';
 stamp.setAttribute('aria-hidden','true');
 node.append(stamp);
 return stamp
}

export function decorateTable(root,id,s){
 if(!['six','stop','sale','lost','santorini'].includes(id))return;
 let index=0;
 for(const node of root.querySelectorAll('[data-print-label]:not([data-atelier])')){
   const label=node.dataset.printLabel;
   if(id==='six'&&/^\d+( 내기)?$/.test(label)&&node.querySelector('.penalty-seal')){
     const value=parseInt(label,10),cost=+node.querySelector('.penalty-seal').textContent;
     const face=mark(node,'ranch');
     face.style.backgroundImage=ranch(cost);
     face.dataset.rank=value;face.dataset.points=cost;
   }
   if(id==='lost'){
     const suit='◆☀✿✦❖'.indexOf(label[0]);
     if(suit>=0)for(const card of node.querySelectorAll('.rack-card')){
       card.style.setProperty('--route-view',expedition(suit,card.textContent==='★'));
       card.dataset.paintedRoute='';
     }
     const route=label.match(/^([◆☀✿✦❖]) (?:[◆☀✿✦❖] )?(투자|\d+|—)$/);
     if(!route)continue;
     const tone='◆☀✿✦❖'.indexOf(route[1]);
     const blank=route[2]==='—';
     if(node.matches('.card-rack')&&!blank)continue;
     const face=mark(node,blank?'basecamp':'expedition');
     face.style.backgroundImage=expedition(tone,route[2]==='투자');
     face.dataset.rank=blank?route[1]:route[2];
     face.dataset.suit=route[1];face.style.setProperty('--dye',palettes[tone][0]);
     if(!node.getAttribute('aria-label'))node.setAttribute('aria-label',label);
   }
   if(id==='sale'){
     if(node.dataset.estate){
       const face=mark(node,'villa');
       face.dataset.rank=node.dataset.estate;
       face.style.setProperty('--hue',String(168+(+node.dataset.estate*19)%69))
     }else if(/^\d+ 입찰$/.test(label)){
       const coin=mark(node,'tender');coin.dataset.rank=parseInt(label,10);
       node.setAttribute('aria-label',label);
     }
   }
   if(id==='santorini'&&node.closest('.grid')&&label.includes('층')){
     node.dataset.atelier='limestone';
     node.style.setProperty('--rock',terrain(index++%8));
   }
   if(id==='stop'&&/주사위 굴리기/.test(label))mark(node,'roll');
 }
}
// Combine all eleven lanes without losing the textual breakdown or changing legal moves.
export function mountain(fragment,s,present=x=>x){
 const groups=Array.from(fragment.querySelectorAll('[data-surface="trail"]'));
 if(groups.length!==11||!s.tracks)return;
 const div=(cls,text='')=>{const el=document.createElement('div');el.className=cls;el.textContent=text;return el};
 const panel=div('ridge-board'),climb=div('ridge-climb');
 const roster=div('ridge-roster');
 const colours=['#168bb6','#ce4939','#f4ac32','#8557c9'];
 const pawn=(slot,i,live=false)=>{
   const flag=div('ridge-peg');flag.style.setProperty('--camp',live?'#fff8d3':colours[i]);flag.dataset.runner=String(live);slot.append(flag)
 };
 for(const [i] of s.tracks.entries()){
   const item=div('ridge-team',present(i===0?'나':'AI '+i));
   pawn(item,i);roster.append(item)
 }
 const temporary=div('ridge-team','이번 턴');pawn(temporary,0,true);roster.append(temporary);
 for(let n=2;n<=12;n++){
   const lane=div('ridge-lane'),height=13-2*Math.abs(7-n);
   const owner=s.closed[n];
   const cap=div('ridge-top',String(n));lane.append(cap);
   if(owner!=null){cap.style.background=colours[owner];cap.style.color='#fff';lane.classList.add('claimed')}
   if(s.temp[n]!=null)lane.classList.add('active');
   for(let h=height;h>=1;h--){
     const step=div('ridge-step');
     for(const [i,track] of s.tracks.entries())if(track[n]===h)pawn(step,i);
     if(s.temp[n]===h)pawn(step,s.p,true);
     lane.append(step)
   }
   climb.append(lane)
 }
 const more=document.createElement('details'),title=document.createElement('summary');
 title.textContent='봉우리별 진행 기록';more.append(title);
 groups[0].before(panel);
 more.append(...groups);climb.setAttribute('aria-hidden','true');
 panel.append(roster,climb,more)
}
