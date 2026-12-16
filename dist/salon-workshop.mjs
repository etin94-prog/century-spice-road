// Original tabletop engravings. All marks are decorative; the engine owns every label and action.
const editions={
 azul:['#163969','#3f9baa','rosette'],lucky:['#143e2c','#6d9b48','clover'],vegas:['#491f33','#984733','diamond'],
 thanks:['#183940','#b04a30','chip'],schotten:['#2b3829','#8c6339','shield'],coloretto:['#174143','#508c70','gecko'],
 quarto:['#322019','#906043','ring'],society:['#402039','#805369','crown'],lama:['#442358','#bf6660','llama'],
 red:['#392339','#9e3339','prism'],worms:['#452719','#a06130','worm'],thegame:['#172337','#35606b','arrow'],
 quixo:['#3a2217','#836544','cube'],gobble:['#133654','#356477','cup'],inca:['#41251d','#96723b','idol'],set:['#213b42','#478691','trio'],
 'tidal-garden':['#103f42','#388a79','lotus'],'lantern-blocks':['#501f1b','#ac4831','lantern'],
 'ceramic-echo':['#183657','#648897','urn'],'coral-terraces':['#173552','#247487','coral'],
 'copper-lines':['#312723','#96603c','train'],'postal-loop':['#31203e','#94605a','letter'],
 'glacier-link':['#203e61','#5a9aaf','peak'],'tidal-bridges':['#103e4e','#388689','bridge'],
 'herb-consortium':['#1b4231','#638950','leaf'],'clockwork-bazaar':['#302422','#996340','gear'],
 'cloud-kitchen':['#2c3755','#64829f','bowl'],'paper-embassy':['#4f2422','#b05a43','scroll'],
 'comet-vault':['#171e48','#514589','comet'],'tea-train':['#243b34','#856c41','tea'],
 'wind-pearl':['#193853','#347e91','shell'],'volcano-post':['#3e1b26','#a64932','volcano'],
 'museum-auction':['#39233e','#84524e','amphora'],'signal-court':['#262c51','#78537b','flag'],
 'monsoon-regatta':['#113d55','#2b7a82','sail']
};
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const line=(d,s='#ffebb5',w=3)=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const shape=(d,fill='url(#gold)',edge='#40261e',w=1.5)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const dot=(x,y,r,fill='url(#gold)')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const spin=(n,body)=>repeat(n,i=>'<g transform="rotate('+360*i/n+' 50 50)">'+body+'</g>');
const defs='<defs><linearGradient id="gold" x2=".32" y2="1"><stop stop-color="#fffbd9"/><stop offset=".36" stop-color="#ffd784"/><stop offset=".69" stop-color="#be7727"/><stop offset="1" stop-color="#f6c873"/></linearGradient><radialGradient id="pearl" cx=".35" cy=".22" r=".82"><stop stop-color="white"/><stop offset=".45" stop-color="#f2dfcf"/><stop offset=".8" stop-color="#8b93b0"/><stop offset="1" stop-color="#414362"/></radialGradient></defs>';
const waves=line('M10 76q10-7 20 0t20 0t20 0t20 0M21 86q10-6 20 0t20 0t20 0','#a6e5e0',4);
const ink='#31201c',white='#ffefd0',jade='#8bd2ac',red='#d75a3b',blue='#74b6df';
const marks={
 rosette:spin(8,shape('M50 45Q28 22 50 6Q72 22 50 45','#eff7ff','#47759a'))+dot(50,50,13),
 clover:spin(4,shape('M50 48C1 26 30 1 50 16C73 0 97 29 50 48','#9fda70','#285721'))+dot(50,50,7),
 diamond:shape('M9 36L27 14H73L91 36L50 87Z')+line('M11 36H89M29 15L39 36L50 85L63 36L73 15M39 36L50 15L63 36',ink),
 chip:dot(50,50,44,red)+spin(8,shape('M43 8H57L55 23H45Z',white))+dot(50,50,27,white)+dot(50,50,24,red)+shape('M50 29L56 44L72 45L59 56L63 71L50 62L37 71L41 56L28 45L44 44Z'),
 shield:shape('M14 23L50 8L86 23Q82 75 50 91Q18 75 14 23')+shape('M22 27L50 16L78 27Q75 67 50 82Q25 67 22 27','#26625c')+line('M32 32L65 63M68 32L36 63',white,7),
 gecko:shape('M12 58Q5 23 27 17L58 13Q87 17 90 45L64 42Q47 71 26 51Q15 46 20 65Q31 84 48 65Q52 57 39 57L49 47Q77 60 55 81Q20 100 12 58',jade)+dot(67,28,10,white)+dot(67,29,5,ink)+line('M33 41L45 54L42 65M24 26L29 33M36 21L39 30','#26776a',5),
 ring:dot(50,50,39)+dot(50,50,29,'#512e20')+dot(50,50,23,'#170f11')+line('M30 58L54 32L70 48','#de9e59',5),
 crown:shape('M12 27L35 48L50 15L65 48L88 27L79 72H21Z')+line('M24 79H76','#fbd47a',7)+dot(50,55,7,red)+[12,50,88].map((x,i)=>dot(x,i===1?14:26,6)).join(''),
 llama:shape('M17 19L33 29L45 24L55 7L61 29L79 34L87 48L76 60H58L65 82Q43 95 22 80L32 48Z',white)+shape('M58 38Q85 35 86 48L75 58H59Z','#d9a778')+dot(48,35,4,ink)+line('M30 59L58 70M29 68L59 79',red,6)+dot(76,44,3,ink),
 prism:['#d4544e','#ec9146','#fbd355','#68b883','#5396cf','#9467b3'].map((c,i)=>line('M'+(10+i*10)+' 78l30-56',c,8)).join(''),
 worm:line('M15 72C9 12 58 90 60 32Q62 12 80 27','#522522',25)+line('M15 72C9 12 58 90 60 32Q62 12 80 27','#fa9378',18)+dot(76,26,14,'#fa9378')+dot(71,22,6,white)+dot(72,21,3,ink)+line('M19 47L24 61M38 52L36 65M52 46L61 53','#b64c42',3),
 arrow:shape('M12 48L50 9L88 48H68V82H32V48Z')+line('M33 46L50 28L67 46',ink,4),
 cube:shape('M10 30L50 10L90 30V70L50 91L10 70Z')+shape('M10 30L50 50L90 30L50 10Z',white)+line('M50 50V89',ink),
 cup:shape('M15 73L27 24Q50 9 73 24L85 73Q50 94 15 73',blue)+line('M20 61Q50 78 80 61',white,7)+dot(50,39,10),
 idol:shape('M8 13H92L86 67L66 87H34L14 67Z')+shape('M19 28L45 39V52H25ZM81 28L55 39V52H75Z','#335347')+line('M34 68H66M44 65V73M56 65V73',ink,5),
 trio:shape('M5 50L17 24L29 50L17 76Z',red)+shape('M40 36Q50 14 60 36V64Q50 86 40 64Z',jade)+shape('M69 72Q85 46 68 26Q80 16 93 28Q82 44 95 70Q86 81 69 72',blue),
 lotus:shape('M50 82Q12 81 7 42Q33 42 50 69Q68 40 93 42Q88 82 50 82',jade)+shape('M50 78Q16 49 50 9Q84 49 50 78','#ffb6a4')+shape('M50 72Q36 49 50 29Q64 49 50 72',white),
 lantern:line('M50 7V92','#eab450',6)+shape('M31 19Q2 50 31 75H69Q98 50 69 19Z',red)+line('M32 18H68M32 76H68','#ffd888',8)+line('M43 26Q28 50 43 67M57 26Q72 50 57 67',white,4)+dot(50,47,6),
 urn:shape('M25 15H75L66 32C100 57 73 83 64 86H36C27 83 0 57 34 32Z','#f9ebd6')+line('M26 44H74M27 65H73M31 55L43 49L57 60L69 54','#35699c',5),
 coral:line('M49 86V37M48 69Q18 63 19 36M49 52Q80 48 82 25M56 80Q84 76 82 58M33 62V24M63 46V12','#f48d71',10)+dot(63,10,6,white)+dot(19,32,5,white)+dot(81,56,6,white),
 train:shape('M26 8H74L84 73H16Z')+shape('M30 22H70L73 45H27Z','#1e434b')+line('M50 22V46M34 74L23 90M65 74L77 90',ink,5)+dot(34,60,7,white)+dot(66,60,7,white),
 letter:shape('M8 24H92V78H8Z',white)+line('M9 25L50 55L91 25M10 77L37 49M90 77L63 49','#976340',4)+dot(50,53,12,red)+dot(47,49,4,'#ffc1a4'),
 peak:shape('M4 79L34 30L46 46L62 9L96 79Z',blue)+shape('M44 51L62 9L82 52L65 41L59 50L55 40Z',white)+shape('M19 56L34 30L41 42L32 40Z',white),
 bridge:shape('M5 29H95V66H80Q49 15 20 66H5Z')+line('M9 28V17M27 28V17M73 28V17M91 28V17M8 19H92','#fac89b',4)+waves,
 leaf:shape('M21 78Q-2 12 88 11Q87 91 21 78',jade)+line('M10 89L74 26M41 59V33M57 43H74M33 66H60','#285b3d',5),
 gear:spin(10,shape('M42 8H58V22H42Z'))+dot(50,50,33)+dot(50,50,21,'#623b24')+spin(5,line('M50 48V26','#f4cf8f',6))+dot(50,50,10),
 bowl:shape('M8 44H92Q83 81 50 83Q19 81 8 44',white)+line('M13 52H87M34 85H66',blue,6)+[28,48,68].map(x=>line('M'+x+' 36q-9-8 0-13t0-12','#ffe8b7',5)).join(''),
 scroll:shape('M21 19Q18 10 26 10H81Q94 12 90 27H75V79H21Z',white)+shape('M10 70H65Q62 87 76 87H22Q7 85 10 70')+line('M34 29H64M34 40H59M34 51H51','#8a5b42',4)+dot(63,59,10,red),
 comet:shape('M6 12L74 36L84 71L50 82Z','#eda452')+dot(65,61,27,'url(#pearl)')+line('M36 11L80 27M9 46L32 79',white,4),
 tea:shape('M16 34H73V52Q73 81 44 81Q16 81 16 52',white)+line('M73 42Q99 34 86 58L70 65M15 84H77','#ffda95',5)+shape('M30 70Q25 44 60 43Q58 73 30 70',jade),
 shell:shape('M30 84Q-19 33 25 28Q50-8 75 28Q119 33 70 84Z',blue)+line('M25 28L41 67M75 28L59 67M50 20V56',white,4)+dot(50,65,24,'url(#pearl)'),
 volcano:shape('M6 82L37 35H61L94 82Z','#7d5448')+shape('M31 44L37 34H62L79 62L59 50L54 67L47 44L31 63Z','#ff903b')+line('M48 25L41 11M57 22L68 13M30 25L20 17',red,6),
 amphora:line('M31 32Q-4 12 26 57M69 32Q104 12 74 57',white,7)+shape('M28 9H72L64 28Q89 52 57 79L65 90H35L43 79Q11 52 36 28Z','#dc9554')+line('M28 43H72M30 55H70','#612c30',6),
 flag:line('M21 12V88',white,6)+shape('M25 16Q42 5 58 17T92 17L78 37L92 56Q73 66 57 54T25 54Z',red)+shape('M35 36L47 24L59 36L47 48Z',white),
 sail:shape('M17 55L49 8V55Z',white)+shape('M55 19L83 55H55Z',red)+shape('M8 61H92L76 73H24Z')+waves
};
const library=new Map();
function svg(key,make,box='0 0 100 100',stretch=false){
 if(!library.has(key)){
   const url='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'"'+(stretch?' preserveAspectRatio="none"':'')+'>'+defs+make()+'</svg>');
   library.set(key,'url("'+url+'")');
   if(document.documentElement.hasAttribute('data-preparing')){const img=new Image();img.src=url;window.tableDecode?.(img)}
 }
 return library.get(key)
}
const image=mark=>svg(mark,()=>marks[mark]);
const tartan=()=>repeat(8,i=>line('M'+(i*15)+' 0v100M0 '+(i*15)+'h100',i%3?'#fff6cb':'#442514',i%3?1:5));
const grain=()=>repeat(13,i=>line('M-1 '+(i*8)+'q25 '+(3*Math.sin(i))+' 50 0t52 0',i%3?'#eed5a4':'#331b19',i%3?1:2));
const sea=()=>repeat(6,i=>line('M-1 '+(i*18+3)+'q13 -7 26 0t26 0t26 0t26 0','#c7e9e6',2));
const lattice=()=>line('M0 50L50 0L100 50L50 100ZM0 0L100 100M0 100L100 0','#ffdd95',2)+dot(50,50,6);
function cloth(mark){
 const pattern=({shield:tartan,ring:grain,cube:grain,train:grain,lantern:lattice,rosette:lattice,chip:lattice,
   crown:lattice,diamond:lattice,letter:lattice,gear:grain,tea:grain,bridge:sea,coral:sea,lotus:sea,sail:sea,shell:sea,
   volcano:grain,flag:tartan,arrow:lattice,comet:()=>repeat(12,i=>dot(7+i*37%90,6+i*29%91,1+i%3))})[mark]||(()=>spin(6,line('M50 50Q10 40 50 6Q90 40 50 50','#fff2ce',2)));
 return svg('cloth-'+mark,()=>'<g opacity=".115">'+pattern()+'</g><g opacity=".13" transform="translate(32 32) scale(.36)">'+marks[mark]+'</g>')
}
const swatches=['#255aa0','#b34a3a','#138465','#864394','#ad691f','#245c65','#ad3b6c','#55505d'];
function setup(id){
 if(document.body.dataset.workshop===id)return;
 const [dark,tint,motif]=editions[id],root=document.body;
 root.dataset.workshop=id;
 for(const [k,v] of Object.entries({wood:dark,tint,crest:image(motif),cloth:cloth(motif)}))root.style.setProperty('--ws-'+k,v);
}
function enamel(el,kind,insignia,tone){
 el.dataset.inlay=kind;
 if(insignia)el.style.setProperty('--stamp',image(insignia));
 if(tone)el.style.setProperty('--enamel-color',tone)
}
const colors=['#14785b','#147da2','#b24d33','#855f9b'];
const decks={
 thanks:['chip','#8b2f28'],schotten:['shield','#305748'],coloretto:['gecko','#226453'],
 society:['crown','#612341'],lama:['llama','#882d54'],red:['prism','#8c3653'],thegame:['arrow','#1d4b55']
};
function cardFace(el,id,label,tone){
 const [symbol,ground]=decks[id];
 const suit='◆☀✿✦❖✣◈'.indexOf(label[0]);
 const n=label.match(/\d+/)?.[0];
 const isNote=id==='society'&&/^\+/.test(label);
 const isArrow=id==='thegame'&&/^[↑↓]/.test(label);
 const isAnimal=id==='lama'&&label.startsWith('라마');
 const isColor=id==='coloretto'&&!/\+2|조커/.test(label);
 const isRule=id==='red'&&/카드|색|규칙/.test(label);
 const dye=isNote?'#296752':isArrow?(label.startsWith('↓')?'#922d26':'#2b7356'):
   suit>=0?['#20569c','#ae7713','#bc4b43','#362d32','#92846d','#148367','#7a4592'][suit]:isColor?swatches[tone]||ground:isAnimal?'#8a3062':
   id==='lama'&&n?swatches[(+n-1)%6]:id==='red'?['#71408d','#343971','#19688d','#347650','#986810','#cb5a24','#bb3945'][tone]||ground:ground;
 const type=isNote?'note':isArrow?'rise':isAnimal?'llama':isRule?'rule':'card';
 enamel(el,type,id==='thegame'&&!isArrow?'diamond':symbol,dye);
 const print=document.createElement('i');
 print.className='ws-print';print.setAttribute('aria-hidden','true');
 print.dataset.badge=isArrow?label[0]:suit>=0?label[0]:'';
 el.append(print)
}
function pieces(root,id,mark){
 for(const el of root.querySelectorAll('.piece,.move')){
   const label=el.dataset.printLabel||el.dataset.value||el.getAttribute('aria-label')||el.textContent.trim();
   const tone=Number([...el.classList].find(k=>/^t\d+$/.test(k))?.slice(1));
   const part=el.dataset.part,object=el.dataset.object;
   if(part){
     const code=el.dataset.pieceKey||'',model=el.querySelector('.model');
     const kind=el.dataset.axis?'rail':part==='contract'&&code==='lot'?'lot':part;
     enamel(el,kind,mark,colors[tone]);
     if(model&&['glaze','goods','station','well','contract','lot','card-back','card-face'].includes(kind)){
       const crest=document.createElement('i');crest.className='ws-crest';crest.setAttribute('aria-hidden','true');
       model.prepend(crest)
     }
     continue
   }
   if(el.matches('.salon-deck')){enamel(el,'deck',mark);continue}
   if(el.matches('.card-rack')){
     enamel(el,'rack',mark);
     for(const card of el.querySelectorAll('.rack-card'))enamel(card,'banner',mark);
     continue
   }
   if(decks[id]&&object==='printed-card'&&el.querySelector('.card-rank')){
     cardFace(el,id,label,tone);continue
   }
   if(object==='ceramic')enamel(el,'azulejo',mark);
   else if(object==='chips')enamel(el,'counters',mark);
   else if(object==='clover'||el.matches('.garden-token'))enamel(el,'clover',mark);
   else if(object==='worm-tile')enamel(el,'domino',mark);
   else if(object==='worm-die'||el.dataset.pips)enamel(el,'ivory',mark);
   else if(object==='pattern-card')enamel(el,'pattern',mark);
   else if(id==='quarto'&&el.querySelector('.pawnModel'))enamel(el,'pawn',mark);
   else if(id==='quixo'&&el.closest('.grid'))enamel(el,'block',mark);
   else if(id==='gobble'&&el.closest('.grid'))enamel(el,el.dataset.cup?'cup':'nest',mark);
   else if(id==='inca'&&el.closest('[data-surface="path"]'))enamel(el,'relic',mark);
   else if(id==='inca'&&el.closest('[data-surface="score"]'))enamel(el,'treasure',mark);
   else if(id==='coloretto'&&el.closest('[data-surface="rack"]'))enamel(el,'colour',mark);
   else if(el.matches('.move')&&/제출$/.test(label))enamel(el,'bid',mark);
   else if(el.matches('.move'))enamel(el,'choice',mark);
   else enamel(el,'token',mark)
 }
}
export function workshop(root,id){
 if(!Object.hasOwn(editions,id))return;
 setup(id);
 pieces(root,id,editions[id][2]);
 addTableProps(root,id);
}
if(document.documentElement.dataset.shelf==='vegas')setup('vegas');
// Six original city silhouettes. The die and payout labels stay real controls.
function skyline(n){
 const accents=['#f69972','#7bdcdf','#e5abf4','#efc55f','#fc818e','#8be5a9'],a=accents[n];
 return svg('strip'+n,()=>{
 const front=repeat(13,i=>{
   const x=16*i,y=19+((i*13+n*31)%27);
   return shape('M'+x+' 65V'+y+'h14V65Z','#151b37',a,.5)+
    repeat(3,j=>repeat(4,k=>((i+j+k+n)%4===0?'':line('M'+(x+3+j*4)+' '+(y+4+k*4)+'h1',k%2?a:'#ffeaaa',1.5))))
 });
 const feature=[
   shape('M117 59L143 7L171 59Z','#efb973')+shape('M143 7L171 59L152 59Z','#965348'),
   dot(139,34,28,a)+dot(139,34,25,'#152743')+repeat(10,i=>'<path d="M139 34V9" transform="rotate('+36*i+' 139 34)" stroke="'+a+'"/>')+line('M128 63L139 34L150 63',white,2),
   shape('M112 59Q107 23 142 9Q177 23 172 59Z',a)+line('M113 36H171M126 21H158M116 49H169','#392b52',3),
   shape('M119 63L133 31L140 3L147 31L162 63L145 48H136Z',a)+line('M132 31H149M126 45H154',ink,2),
   shape('M120 59V24H133V11H143V6H149V23H164V59Z','#651e37',a)+repeat(5,i=>line('M'+(124+i*9)+' 26v30',a,2)),
   shape('M109 57Q139 50 139 8Q143 47 171 57Z',a)+line('M120 49H161M128 37H153M135 22H145',white,2)
 ][n];
 return '<rect width="200" height="70" fill="#151730"/>'+dot(138,33,30,a)+dot(138,33,29,'#302743')+
   repeat(22,i=>dot((i*37+n*53)%197,3+(i*17)%24,.9,'#fff6dd'))+front+feature+line('M0 62H200',a,3)+line('M0 67H200','#ffcd85',1);
 },'0 0 200 70',true)
}
if(document.documentElement.dataset.shelf==='vegas'){
 for(let n=0;n<6;n++)document.body.style.setProperty('--strip-'+n,skyline(n))
}

function addTableProps(root,id){
 if(id==='lucky'){
   for(const el of root.querySelectorAll('.garden-bag,.garden-token,.garden-hole')){
     if(el.matches('.garden-bag'))enamel(el,'pouch','clover');
     else if(el.matches('.garden-hole'))enamel(el,'garden','clover');
     else if(!el.dataset.inlay)enamel(el,'clover','clover')
   }
 }
 if(id==='azul'){
   for(const dish of root.querySelectorAll('.boardgroup[data-label^="공방"]>.row')){
     const rim=svg('dish',()=>dot(50,50,49,'#bea767')+dot(50,50,47,'#f2ede0')+dot(50,50,44,'#164371')+
       spin(24,shape('M50 7L53 13L50 18L47 13Z','#e4eef8','#194366',.5))+
       dot(50,50,32,'#f8e6bd')+dot(50,50,30,'#1d5994')+'<g transform="translate(22 22) scale(.56)">'+marks.rosette+'</g>');
     dish.dataset.inlay='dish';dish.style.setProperty('--china',rim)
   }
 }
 if(id==='society'){
   for(const button of root.querySelectorAll('button.move')){
     if(!/^\+\d+$/.test(button.textContent.trim()))continue;
     enamel(button,'currency','crown')
   }
 }
}
