/* Original bevels for the in-game component viewer. Logical units are 32 x 32. */
(()=>{
 const profile=window.tableRelief;
 if(!profile)return;
 const specs=`seed 6 0
square 4 1
dice 5 2
disc 4 3
bead 4 4
mill 3 1
hex 2 5
disc 2 6
hare 2 1
disc 5 7
domino 6 8
star 6 4
pawn 4 3
disc 2 0
disc 1 7
crown 5 1
wedge 1 0
wedge 2 2
flower 4 3
bamboo 3 5
arrows 2 6
fan 3 2
fan 7 5
flash 2 3
pair 2 4
crown 3 6
ladder 4 0
flower 5 4
bead 7 8
bead 8 7
bead 3 4
target 3 3
disc 3 3
bead 2 5
bead 5 1
disc 3 6
pair 1 3
bead 2 8
disc 1 1
wheel 6 3
float 2 6
flag 1 5
flag 2 6
target 4 0
bead 6 3
bend 2 5
bamboo 2 7
fan 1 3
web 8 4
disc 3 7
piano 3 8
wall 1 5
wall 2 6
chip 4 3
pair 2 1
flower 4 7
calc 4 6
arrows 2 5
pair 2 2
disc 2 7
chip 5 0
square 9 6
chip 3 4
weight 3 0
arrows 2 3
bead 3 5
bead 1 3
bead 2 4
square 4 0
pawn 1 8
pawn 2 5
domino 2 6
domino 4 5
hex 3 3
hex 4 6
cross 3 3
cross 5 2
cross 4 7
cross 1 4
disc 3 5
triangle 3 6
pawn 1 1
crown 7 4
horse 1 0
pawn 1 5
square 8 0
rings 3 2
frog 2 5
jug 3 6
sail 1 0
flash 4 5
hex 6 4
bead 5 3
triangle 3 4
flash 3 6
square 9 1
square 5 7
weight 2 1
tower 4 6
square 5 2
square 6 5
calc 3 0
flower 8 6
peak 3 0
peak 2 3
clover 4 5
horn 2 3
tower 3 8
house 1 2
dice 6 3
chip 1 3
flag 3 0
fan 3 5
square 4 7
chip 5 5
llama 1 0
fan 7 3
dice 1 8
arrows 4 1
cross 1 0
cup 3 6
gem 5 5
triangle 3 3
leaf 2 5
lamp 3 3
jug 2 4
branch 4 3
rail 2 0
mail 1 4
peak 3 6
bridge 2 5
leaf 3 0
wheel 8 2
cup 1 3
mail 2 0
wheel 5 6
rail 3 5
bead 1 8
mail 3 3
jug 1 0
flag 2 4
sail 2 6`.split('\n');
 const [kind,num,tint]=specs[profile.id-1].split(' '),n=+num;
 const paint=['#aa5422','#37444d','#dc9625','#bd3429','#6952a7','#168269','#2066ac','#242036','#f0e0bc'][+tint];
 const symbol={
 seed:'M8 22Q4 10 24 7Q26 26 8 22M9 21L19 12',
 square:'M8 8H24V24H8ZM13 8V24M19 8V24M8 13H24M8 19H24',
 mill:'M7 7H25V25H7ZM11 11H21V21H11ZM16 7V25M7 16H25',
 hex:'M16 6L25 11V21L16 26L7 21V11ZM12 16L15 19L21 12',
 hare:'M11 16C1 2 11 1 15 14C15 1 25 2 19 14Q30 18 20 24H10Q5 19 11 16ZM19 18H20',
 star:'M16 5L19 11H26L22 17L26 22H19L16 28L13 22H6L10 17L6 11H13Z',
 pawn:'M13 13A4 4 0 1 1 19 13L21 15H19Q19 20 23 22V24H9V22Q13 20 13 15H11Z',
 crown:'M8 20L6 10L12 15L16 7L20 15L26 10L24 20ZM9 23H23',
 wedge:'M10 10L16 6L22 10L24 25H8ZM13 13H19M12 17H20M16 13V21M12 21H20',
 bamboo:'M10 11V23M8 17H12M15 8V20M13 14H17M21 12V24M19 18H23',
 arrows:'M7 12H24L20 8M24 20H7L11 24',
 fan:'M7 21L5 10L12 8M12 22L10 7H18M17 8L25 10L22 25L14 23Z',
 flash:'M17 6L8 18H15L13 26L24 13H17Z',
 pair:'M12 21H6V8H16V11M13 12H24V25H13ZM16 18H21',
 ladder:'M11 7V25M21 7V25M11 11H21M11 16H21M11 21H21',
 float:'M16 5V12M16 22V27M16 12A5 5 0 1 0 16 22A5 5 0 1 0 16 12ZM11 17H21M6 24H11M21 24H26',
 flag:'M10 26V7L23 10L10 15M7 26H16',
 bend:'M6 11Q21 11 21 26M6 18Q14 18 14 26M21 6L26 11',
 web:'M16 5V27M5 16H27M9 9L23 23M9 23L23 9M16 9L23 16L16 23L9 16Z',
 piano:'M6 8H26V24H6ZM11 8V24M16 8V24M21 8V24M10 8V16M15 8V16M20 8V16',
 wall:'M6 10H26V22H6ZM6 16H26M16 10V16M11 16V22M21 16V22',
 calc:'M8 11H14M11 8V14M18 11H24M9 19L13 23M13 19L9 23M18 21H24M21 18V18.3M21 24V24.3',
 weight:'M13 13A4 4 0 1 1 19 13H22L25 24H7L10 13ZM12 18H20',
 cross:'M10 10L22 22M10 22L22 10',
 triangle:'M16 7L25 23H7ZM16 13V17M16 20V20.1',
 horse:'M9 25Q10 19 17 15L9 17L7 14L14 9V6Q24 9 23 25ZM14 12H15',
 rings:'M13 10H19M10 15H22M7 20H25M16 7V24',
 frog:'M9 13A3 3 0 1 1 14 11H18A3 3 0 1 1 23 13Q29 24 16 24Q3 24 9 13M11 18Q16 22 21 18',
 jug:'M12 7H20Q17 11 21 15Q25 19 20 25H12Q7 19 11 15Q15 11 12 7M10 18H22',
 sail:'M15 6V18H7ZM18 10V18H24ZM6 21H26L22 25H10Z',
 tower:'M10 21L12 14L9 12V7H12V10H15V7H17V10H20V7H23V12L20 14L22 21ZM9 24H23',
 peak:'M5 23L14 7L19 16L22 12L27 23ZM11 14L14 16L17 14',
 horn:'M11 12L6 8Q5 15 11 16L13 23H19L21 16Q27 15 26 8L21 12ZM14 19H18',
 house:'M6 15L16 6L26 15M9 14V24H23V14M14 24V18H18V24',
 llama:'M10 24L8 16H17V7L20 10L24 11V15L21 16V24M11 21H18M19 12H20',
 cup:'M7 11H22V17Q22 23 15 23Q7 23 7 17ZM22 12Q29 12 22 18M9 26H22',
 gem:'M6 13L11 8H21L26 13L16 25ZM6 13H26M11 8L16 25L21 8',
 leaf:'M8 23Q3 9 24 7Q26 24 8 23M8 23L20 12M15 16V12M15 16H20',
 lamp:'M13 7H19M12 10C5 11 5 21 12 22H20C27 21 27 11 20 10ZM16 10V22M13 25H19',
 branch:'M16 25V8M16 17L10 14V10M16 21L22 16V12M22 16L26 14',
 rail:'M9 24L13 7M23 24L19 7M10 10H22M9 15H23M7 21H25',
 mail:'M6 9H26V23H6ZM6 9L16 17L26 9M6 23L13 16M26 23L19 16',
 bridge:'M6 22V10M26 22V10M6 12Q16 26 26 12M6 21H26M11 17V21M21 17V21'
 };
 const {depth,form,gloss,rim}=profile;
 const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const path=d=>'<path d="'+d+'"/>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+' 16 16)">'+fn(i)+'</g>').join('');
 const pips=(k,r=1.55)=>[[16,16],[10,10],[22,22],[10,22],[22,10],[10,16],[22,16]].slice(k%2?0:1,k%2?k:k+1).map(([x,y])=>circle(x,y,r)).join('');
 const rect=(x,y,w,h,r)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
 const outline=kind==='wedge'?path('M3 30L5 7L16 2L27 7L29 30Z'):form==='hex'?path('M16 1L30 9V23L16 31L2 23V9Z'):
   ['orb','disc','pawn'].includes(form)?circle(16,16,14.9):form==='card'?rect(4,1,24,30,2):rect(1,1,30,30,kind==='dice'?6:3);
 let motif=symbol[kind]?path(symbol[kind]):'';
 if(kind==='dice')motif='<g fill="currentColor" stroke="none">'+pips(n)+'</g>';
 if(kind==='domino')motif=path('M16 4V28')+'<g transform="translate(1 8) scale(.5)" fill="currentColor">'+pips(n)+'</g><g transform="translate(15 8) scale(.5)" fill="currentColor">'+pips(3)+'</g>';
 if(kind==='bead'||kind==='disc'||kind==='chip'||kind==='target')motif=circle(16,16,10)+repeat(n,()=>path('M16 4V7'))+(kind==='target'?circle(16,16,6):'')+circle(16,16,2);
 if(['flower','clover','wheel'].includes(kind))motif=repeat(n,()=>kind==='wheel'?path('M16 4V13'):path('M16 15Q9 7 16 5Q23 7 16 15Z'))+circle(16,16,2.4)+(kind==='wheel'?circle(16,16,9):'');
 window.tableInlayArt=Object.freeze({motif,paint,ink:+tint===8?'#502d1c':'#ffe7a6'});
 const inset=form==='card'?.84:1;
 function model(view){
   const pitch=Math.sin(view*Math.PI/180),lift=1+Math.cos(view*Math.PI/180)*depth*.72;
   const ink=+tint===8?'#502d1c':'#ffe7a6';
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -1 36 40">'+
   '<defs><linearGradient id="face" x2=".25" y2="1"><stop stop-color="'+paint+'"/><stop offset="1" stop-color="'+rim+'"/></linearGradient>'+
   '<radialGradient id="shine" cx=".29" cy=".16" r=".97"><stop stop-color="#fff" stop-opacity="'+gloss+'"/><stop offset=".35" stop-color="#fff" stop-opacity=".06"/><stop offset=".78" stop-opacity="0"/><stop offset="1" stop-opacity=".33"/></radialGradient></defs>'+
   '<g transform="translate(0 '+(16*(1-pitch))+') scale(1 '+pitch+')">'+
   Array.from({length:Math.ceil(lift)},(_,i)=>'<g transform="translate(0 '+((lift-i)/pitch)+')" fill="'+(i?rim:'#251812')+'">'+outline+'</g>').join('')+
   '<g fill="url(#face)" stroke="'+ink+'" stroke-width=".55">'+outline+'</g>'+
   '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.42" transform="translate(16 16) scale('+inset+') translate(-16 -16)">'+
   '<g transform="translate(0 .62)" color="#331808" stroke="currentColor">'+motif+'</g>'+
   '<g color="'+ink+'" stroke="currentColor">'+motif+'</g></g><g fill="url(#shine)">'+outline+'</g></g></svg>';
   return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
 }
 const root=document.documentElement;
 function light(){root.style.setProperty('--kit-model',model(Number(root.dataset.camera)||75))}
 light();
 new MutationObserver(light).observe(root,{attributes:true,attributeFilter:['data-camera']});
 root.dataset.model=kind;
})();
