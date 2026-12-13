// Original vector dies. Run with Node to rebuild the individual web assets.
const fs=require('node:fs'),path=require('node:path'), assert=require('node:assert/strict');
const dist=path.resolve(__dirname,'../dist'), out=path.join(dist,'art/editions');
fs.mkdirSync(out,{recursive:true});
const designs = {
 salon:`
azul blue flower .row.salon-painted
lost jungle mountain .piece,.move
stop brick mountain .salon-step,.piece
lucky jade leaf .grid .piece.t5,.move
six ruby horn .piece,.move
santorini sea tower .grid .piece
sale copper home .piece,.move
thanks wine sun .piece,.move
schotten pine shield .piece,.move
coloretto iris leaf .piece,.move
quarto walnut square .grid .piece,.move:has(.pawnModel)
society ink crown .piece,.move
lama amber mountain .piece,.move
red ruby prism .piece,.move
worms amber sun .piece,.move
thegame ink arrow .piece,.move
quixo walnut cross .grid .piece
gobble plum cup .piece,.move
inca jungle prism .piece,.move
set iris prism .piece,.move
tidal-garden jade wave .piece
lantern-blocks ruby light .piece
ceramic-echo blue cup .piece
coral-terraces coral flower .piece
copper-lines copper rail .lineMap .piece,.row .piece
postal-loop wine mail .lineMap .piece,.row .piece
glacier-link ice mountain .lineMap .piece,.row .piece
tidal-bridges sea rail .lineMap .piece,.row .piece
herb-consortium pine leaf .piece
clockwork-bazaar walnut gear .piece
cloud-kitchen ice cup .piece
paper-embassy plum mail .piece
comet-vault ink comet .piece,.move
tea-train pine rail .piece,.move
wind-pearl sea shell .piece,.move
volcano-post brick mail .piece,.move
museum-auction plum tower .piece,.move
signal-court wine crown .piece,.move
monsoon-regatta blue sail .piece,.move
go amber grid .grid`,
 ww:`
1 walnut leaf .pit
2 blue square .box
3 sea sail .die,.score-cell
4 blue sun .board-grid
5 ink prism .gem,.peg
6 walnut grid .board-grid,.tray-stone
7 amber hex .board-grid
8 brick crown .cell
9 pine leaf .board-grid
10 amber grid .board-grid
11 ink square .domino,.domino-back
12 iris star .board-grid
13 jade star .ludo-cell
14 copper arrow .light-chip,.dark-chip,.backgammon
15 pine sun .board-grid
16 walnut tower .cell
17 amber shield .cell
18 wine shield .cell
19 coral leaf .hana-back,.hana-field .piece
20 jade shell .mah-tile
21 ruby arrow .last-face,.deck-pile
22 wine prism .chip,.card
23 ink crown .card
24 plum crown .card
25 jade grid .card
26 brick comet .card
27 iris star .card-back,.card
28 wine tower .card-back,.card
29 copper flower .card-back,.card
30 coral shell .ring-cards>.card-back::before,.card
31 pine flag .arena
32 jungle prism .arena
33 blue rail .arena
34 ruby ring .arena
35 walnut ring .arena
36 jade leaf .arena
37 pine hex .arena
38 ice ring .arena
39 wine star .arena
40 amber cross .arena
41 sea ring .arena
42 brick flag .arena
43 sea wave .arena
44 copper shield .arena
45 ink shield .arena
46 plum star .arena
47 iris sun .ball,.board-grid
48 amber leaf .animal-tile:not(.open)
49 pine shell .mah-tile
50 blue mountain .card,.card-back
51 ink web .card,.card-back`,
 second:`
1 pine grid .cell
2 brick grid .cell
3 wine prism .playing,.bet-chip
4 sea arrow .playing
5 plum flower .playing
6 ink cross .playing
7 copper arrow .playing
8 blue prism .playing
9 ink square .playing,.hand-card
10 wine star .playing,.hand-card
11 amber grid .playing,.hand-card
12 jade cup .playing,.hand-card
13 walnut mountain .playing,.hand-card
14 ruby shield .playing,.hand-card
15 amber prism .heap-choice
16 sea prism .heap-choice
17 iris prism .heap-choice
18 walnut square .cell
19 pine rail .cell
20 blue rail .cell
21 blue grid .cell
22 jade square .cell
23 ink hex .cell
24 sea flower .cell
25 brick cross .cell
26 blue cross .cell
27 wine cross .cell
28 copper cross .cell
29 iris sun .cell
30 wine hex .sim-vertex
31 pine hex .cell
32 plum arrow .cell
33 walnut shield .cell
34 jade ring .cell
35 amber square .ivory-piece
36 copper tower .ring
37 pine wave .cell
38 sea cup .glass
39 blue wave .boat-art,.rider
40 amber light .cell
41 sea hex .cell
42 coral prism .cell
43 iris square .cell
44 copper light .bulb
45 pine grid .cell
46 ink grid .cell
47 amber ring .cell
48 blue tower .cell
49 plum square .cell
50 ruby grid .cell
51 jungle ring .cell`
};
const inks={blue:'193e83',jungle:'144641',brick:'a63e21',jade:'057665',ruby:'a91c3c',sea:'146382',copper:'995228',wine:'681836',pine:'245134',iris:'554299',walnut:'633b26',ink:'1c2943',amber:'af641a',plum:'582c60',coral:'c74742',ice:'47899d'};
const motifs={
 flower:'M0 0Q-23 -32 0 -43Q23 -32 0 0Z',mountain:'M-45 22L-14 -32L14 22H-45M-26 -11L-14 -4L-3 -11M3 0L18 -22L44 22H14',
 leaf:'M-30 32Q-52 -20 34 -35Q35 35 -30 32L15 -15M-10 11V-12M-1 1H19',
 horn:'M-40 -28Q-39 0 -12 -9H12Q39 0 40 -28Q50 1 22 7L12 32H-12L-22 7Q-50 1 -40 -28Z',
 tower:'M-27 35H27L17 24L14 -7L28 -18V-35H12V-24H-12V-35H-28V-18L-14 -7L-17 24ZM-14 -7H14M-17 24H17',
 home:'M-40 0L0 -36L40 0M-28 -9V30H28V-9M-7 30V4H7V30',
 sun:'M-4 -19L0 -42L4 -19ZM0 -14A14 14 0 1 1 -1 -14',
 shield:'M0 -38L32 -24Q32 24 0 38Q-32 24 -32 -24ZM0 -38V38M-30 -6H30',
 square:'M-30 -30H30V30H-30ZM0 -23L23 0L0 23L-23 0Z',
 crown:'M-31 18L-41 -24L-18 -8L0 -34L18 -8L41 -24L31 18ZM-29 29H29',
 prism:'M-40 -10L-23 -29H23L40 -10L0 35ZM-40 -10H40M0 35L-15 -10L0 -29L15 -10Z',
 arrow:'M-34 0H34M3 -30L34 0L3 30M-26 -22L-4 0L-26 22',
 cross:'M-30 -30L30 30M30 -30L-30 30M0 -37V-18M0 18V37',
 cup:'M-28 -28H28Q26 8 0 12Q-26 8 -28 -28ZM0 12V30M-18 30H18M28 -23Q50 -20 21 -2',
 wave:'M-40 -9Q-23 -25 0 -9T40 -9M-40 5Q-23 -11 0 5T40 5M-40 19Q-23 3 0 19T40 19',
 light:'M-9 20Q-49 -30 0 -37Q49 -30 9 20ZM-9 31H9M0 20V-8',
 rail:'M-9 -35L-28 35M9 -35L28 35M-15 -22H15M-21 -5H21M-25 12H25M-31 29H31',
 mail:'M-37 -24H37V24H-37ZM-37 -24L0 6L37 -24',
 gear:'M-6 -24V-38H6V-24L12 -21M0 -15A15 15 0 1 1 -1 -15',
 comet:'M-34 17A17 17 0 1 1 0 17A17 17 0 1 1 -34 17M0 -11L27 -38M9 -1L38 -30M-12 -16L3 -31',
 shell:'M0 33Q-72 -17 -11 -34Q0 -41 11 -34Q72 -17 0 33L-11 -34M0 33L11 -34',
 sail:'M-38 17H38L23 32H-23ZM-4 6V-36L-32 6ZM6 -26V6H30Z',
 grid:'M-30 -30H30V30H-30ZM-10 -30V30M10 -30V30M-30 -10H30M-30 10H30',
 hex:'M0 -38L33 -19V19L0 38L-33 19V-19ZM0 0L33 -19M0 0V38M0 0L-33 -19',
 star:'M0 -40L10 -12L40 -12L16 6L25 34L0 17L-25 34L-16 6L-40 -12H-10Z',
 flag:'M-19 36V-34L31 -14L-19 2',
 ring:'M0 -37A37 37 0 1 1 -1 -37M0 -23A23 23 0 1 1 -1 -23M0 -7A7 7 0 1 1 -1 -7',
 web:'M0 0V-43M0 -14L10 -10M0 -26L18 -18M0 -38L27 -27'
};

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const output=(key,body,w=160,h=160)=>fs.writeFileSync(path.join(out,key+'.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>\n`);
const bevel=`<linearGradient id="rim" x2=".2" y2="1"><stop stop-color="#fffde8"/><stop offset=".2" stop-color="#daad66"/><stop offset=".58" stop-color="#724627"/><stop offset=".85" stop-color="#e4b975"/><stop offset="1" stop-color="#56301a"/></linearGradient>
<linearGradient id="sheen" x2=".42" y2="1"><stop stop-color="white" stop-opacity=".47"/><stop offset=".18" stop-color="white" stop-opacity=".04"/><stop offset=".42" stop-color="white" stop-opacity=".15"/><stop offset=".43" stop-color="white" stop-opacity="0"/><stop offset=".79" stop-color="#310d00" stop-opacity="0"/><stop offset="1" stop-color="#200807" stop-opacity=".37"/></linearGradient>`;
let css='/* Generated by qa/editions.cjs. Transparent dies leave the original rank and legal moves visible. */\n';
let count=0;
const report=[];
for(const [series,list] of Object.entries(designs)){
 for(const line of list.trim().split('\n')){
  const [id,palette,motif,...parts]=line.split(' '),key=series+'-'+id,ink='#'+inks[palette];
  let sel=parts.join(' ');
  if(series==='salon'){
    if(sel.includes('.lineMap'))sel='.lineMap';
    if(['tidal-garden','lantern-blocks','ceramic-echo','coral-terraces'].includes(id))sel='[data-part=glaze] .model';
    if(['comet-vault','tea-train','wind-pearl','volcano-post'].includes(id))sel='[data-part=die] .model';
  }
  assert(inks[palette]&&motifs[motif],line);
  const root='html[data-kit="'+key+'"]', turn={flower:6,gear:12,web:8,sun:10}[motif]||1;
  const mark=repeat(turn,i=>`<path transform="rotate(${360*i/turn})" d="${motifs[motif]}"/>`);
  const card=series==='salon'?('lost six sale thanks schotten coloretto society lama red thegame inca set museum-auction signal-court monsoon-regatta'.split(' ').includes(id)):
    series==='second'?+id>=3&&+id<=14:(+id>=19&&+id<=30&&+id!==20)||+id>49;
  const arena=series==='ww'&&+id>=31&&+id<=46;
  const round=series==='ww'&&[1,5,14,22,47].includes(+id)||series==='second'&&[30,44,47].includes(+id);
  const panel=arena||sel.includes('board-grid')||['go','quixo','santorini','quarto','gobble'].includes(id)||sel.includes('.cell')||sel.includes('.score-cell')||sel.includes('.lineMap')||sel.includes('ivory-piece');
  const rad=panel?4:round?79:card?9:14;
  const variant=++count;
  const lineWidth=panel?1.2:3.5;
  const pattern=repeat(4,i=>`<g transform="rotate(${90*i} 80 80)"><path d="M12 35V20Q12 12 20 12H35" fill="none" stroke="url(#rim)" stroke-width="2"/><path fill="${ink}" stroke="#ffecae" d="M13 13L24 16L17 24Z"/></g>`);
  const badge=`<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#ffedb0" stroke-width="5">${mark}</g>`;
  const accent=`<g transform="translate(80 ${panel?4:12}) scale(${panel?.08:.22})"><path fill="${ink}" stroke="url(#rim)" stroke-width="6" d="M-73 -45H73L51 21L0 52L-51 21Z"/>${badge}</g>`;
  const edge=`<rect x="2" y="2" width="156" height="156" rx="${rad}" fill="url(#sheen)" stroke="url(#rim)" stroke-width="${lineWidth}"/>`;
  const etch=`<rect x="6" y="6" width="148" height="148" rx="${rad}" fill="none" stroke="${ink}" stroke-width="${panel?.6:2}" stroke-opacity=".57" stroke-dasharray="${6+variant%17} 2"/>`;
  output(key,`<defs>${bevel}</defs><g opacity="${panel?.49:1}">${edge}${etch}${round?'':(panel?'':pattern)+accent}</g>`);
  const selector=sel.split(',').map(s=>root+' '+(series==='salon'?':is(#board,#actions) ':series==='second'?':is(#moves,#surface) ':id==='22'||id==='23'?'':'#surface ')+s).join(',\n');
  css+=selector+`{border-image:url(art/editions/${key}.svg) 0 fill / 0 !important}\n`;
  if(card){
   const n=7+variant%7;
   const lace=repeat(n*2,i=>`<ellipse rx="21" ry="58" transform="rotate(${180*i/(2*n)})"/>`);
   output(key+'-back',`<defs>${bevel}<pattern id="p" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0L16 16M0 16L16 0" stroke="#ffde99" opacity=".21"/></pattern></defs>
   <rect x="2" y="2" width="156" height="220" rx="11" fill="${ink}" stroke="#f6e6be" stroke-width="4"/>
   <rect x="9" y="9" width="142" height="206" rx="8" fill="url(#p)" stroke="url(#rim)" stroke-width="3"/>
   <g transform="translate(80 112)" fill="none" stroke="#ffda90" stroke-width=".95">${lace}<circle r="39" fill="${ink}" stroke-width="3"/><g transform="scale(.78)">${badge}</g></g>
   <rect x="3" y="3" width="154" height="218" rx="10" fill="url(#sheen)"/>`,160,224);
   const backs=series==='salon'?'#board .salon-deck':series==='second'?'#surface .playing.back':
     id==='30'?'#surface .ring-cards>.card-back::before':':is(.card.back,.card-back,.deck-pile:not(.is-empty),.mini-fan i,.war-stake i)';
   css+=root+' '+backs+`{background-image:url(art/editions/${key}-back.svg) !important;background-size:100% 100% !important}\n`;
  }
  report.push([key,sel,palette,motif,card,arena]);
 }
}
assert.equal(count,142);
fs.writeFileSync(path.join(dist,'editions.css'),css);
module.exports=report;

// Turned pieces, cut stones and porcelain blanks. Keep side colours and numeral layers separate.
let pieces='';
function piece(key,selectors,art,size='100% 100%',suffix){
 const name=key+'-'+(suffix||selectors.split(/[^a-z0-9]+/).filter(Boolean).join('-').slice(-44));
 output(name,'<defs>'+bevel+'</defs>'+art);
 pieces+=selectors.split(',').map(s=>'html[data-kit="'+key+'"] '+(s.startsWith('#')?'':'#surface ')+s).join(',\n')+
  '{background:transparent url(art/editions/'+name+'.svg) center/'+size+' no-repeat !important}\n';
}
function lathe(color,base,rings,gem=false){
 const facet=repeat(rings,i=>{
   const a=i*Math.PI*2/rings,b=(i+1)*Math.PI*2/rings,pt=(r,t)=>[80+r*Math.cos(t),75+r*Math.sin(t)].map(Math.round).join(' ');
   return `<path d="M${pt(70,a)}L${pt(70,b)}L${pt(40,b)}L${pt(40,a)}Z" fill="${i%2?'#fff':'#101428'}" opacity="${.13+.22*(1+Math.sin(a))/2}"/>`;
 });
 return `<defs><radialGradient id="body" cx=".35" cy=".23" r=".76"><stop stop-color="#fffada"/><stop offset=".32" stop-color="${color}"/><stop offset=".85" stop-color="${base}"/><stop offset="1" stop-color="${color}"/></radialGradient></defs>
 <circle cx="80" cy="84" r="71" fill="${base}"/><circle cx="80" cy="75" r="71" fill="url(#body)" stroke="${base}" stroke-width="2"/>
 ${gem?facet:repeat(rings,i=>`<circle cx="80" cy="75" r="${61-i*6}" fill="none" stroke="${i%2?base:'url(#rim)'}" stroke-width="3"/>`)}
 <ellipse cx="59" cy="32" rx="26" ry="8" transform="rotate(-22 59 32)" fill="white" opacity=".63"/>
 <path d="M26 110Q84 172 135 103" stroke="#fffbd9" stroke-width="3" fill="none" opacity=".48"/>`;
}
for(const [id,c,b,n] of [[15,'#ffa62f','#832808',8],[16,'#50dae4','#103965',10],[17,'#dc8afb','#4c226d',6]])
 piece('second-'+id,'.heap-choice .heap-token',lathe(c,b,n,true));
for(const i of [1,2,23,24,25,26,27,28]){
 const key='second-'+i, rings=2+i%3;
 piece(key,'.cell .sculpt.lacquer-0:not(.square)',lathe('#36bcb4','#053b47',rings),'82% 82%');
 piece(key,'.cell .sculpt.lacquer-1:not(.square)',lathe('#fb6655','#7f1731',rings),'82% 82%');
}
piece('second-34','.sculpt.atelier-relief',lathe('#72e7c9','#07534b',2),'78% 78%');
piece('second-47','.coin-relief',lathe('#ffe192','#ae6419',4));
for(const [id,base,c] of [[35,'#946233','#fff2c6'],[43,'#907899','#fff4ea'],[45,'#437064','#faf2da'],[46,'#6c7985','#f8f2de'],[49,'#826391','#fff1dc'],[50,'#ae4c41','#fff6e2'],[51,'#226d62','#f8edd1']]){
 const r=id===43?24:13;
 piece('second-'+id,'.cell.ivory-piece:not(.fixed):not(.inked-square):not(.selected):not(.picked)',
 `<rect x="2" y="5" width="156" height="154" rx="${r}" fill="${base}"/><rect x="3" y="2" width="154" height="146" rx="${r}" fill="${c}"/><rect x="5" y="3" width="150" height="145" rx="${r}" fill="url(#sheen)"/><path d="M14 125V20Q14 13 21 13H137" fill="none" stroke="white" stroke-width="4" opacity=".75"/>`);
}
for(const id of [19,20]){
 const stripe=id===19?'#c33b22':'#154781';
 piece('second-'+id,'.sculpt:not(.fallen)',`<defs><linearGradient id="pin"><stop stop-color="#684634"/><stop offset=".37" stop-color="#fffcdf"/><stop offset=".69" stop-color="#e9dcbd"/><stop offset="1" stop-color="#8b6c52"/></linearGradient></defs><path d="M60 149C34 112 71 78 66 48C63 31 54 4 80 4S97 31 94 48C89 78 126 112 100 149Q80 154 60 149" fill="url(#pin)" stroke="#533223" stroke-width="2"/><path d="M66 49H94M65 62H95" stroke="${stripe}" stroke-width="8"/><ellipse cx="74" cy="18" rx="5" ry="8" fill="#fff"/>`,'contain');
}
piece('ww-8','.checker .cell.black-stone::before',lathe('#805346','#241521',4),'contain');
piece('ww-8','.checker .cell.white-stone::before',lathe('#ffe5ab','#b57841',4),'contain');
for(const [i,c,b] of [['amber','#fcb438','#86380a'],['sapphire','#60adff','#173888'],['emerald','#6de5c8','#056549'],['turquoise','#77f1fd','#056178']])
 piece('ww-1','.pit .'+i,lathe(c,b,7,true));
fs.appendFileSync(path.join(dist,'editions.css'),pieces);


let salon='';
function enamel(key,version,selector,shape){
 const name='salon-'+key+'-'+version;
 output(name,'<defs>'+bevel+'</defs>'+shape);
 salon+='html[data-kit="salon-'+key+'"] #board '+selector+'{background:transparent url(art/editions/'+name+'.svg) center/'+(version.startsWith('rail-')?'100% 100%':'contain')+' no-repeat !important}\n';
}
for(const [id,m] of [['tidal-garden','wave'],['lantern-blocks','light'],['ceramic-echo','cup'],['coral-terraces','shell']]){
 for(const [i,ink] of ['#204c91','#b84735','#d1921f','#222739'].entries()){
  const signs=['M0 -58L58 0 0 58 -58 0Z','M0 -54A54 54 0 1 1 -.1 -54','M0 -56L58 45H-58Z','M0 -65Q9 -9 65 0Q9 9 0 65Q-9 9 -65 0Q-9 -9 0 -65Z'];
  enamel(id,'glaze-'+i,'.t'+i+'[data-part=glaze] .model',`<rect x="5" y="9" width="150" height="150" rx="22" fill="#4c2d18"/><rect x="5" y="3" width="150" height="148" rx="22" fill="${ink}" stroke="url(#rim)" stroke-width="5"/>
    <g transform="translate(80 77)" fill="none" stroke="#ffebae" stroke-width="4"><path d="${signs[i]}"/><path transform="scale(.6)" stroke-width="7" d="${motifs[m]}"/></g>
    <rect x="8" y="5" width="144" height="143" rx="20" fill="url(#sheen)"/>`);
 }
}
for(const [id,ink] of [['comet-vault','#243461'],['tea-train','#215543'],['wind-pearl','#165977'],['volcano-post','#903321']]){
 const layout=['','4','08','048','0268','02468','023568'];
 for(let n=1;n<=6;n++){
  const dots=[...layout[n]].map(k=>`<circle cx="${40+k%3*40}" cy="${36+Math.floor(k/3)*40}" r="14" fill="#fae2ad" stroke="#1c100c" stroke-width="3"/>`).join('');
  enamel(id,'die-'+n,'[data-part=die] .model[style*="coach-die-'+n+'.webp"]',`<rect x="3" y="9" width="154" height="149" rx="30" fill="#1e1311"/><rect x="3" y="2" width="154" height="147" rx="29" stroke="url(#rim)" stroke-width="4" fill="${ink}"/>${dots}<rect x="6" y="5" width="148" height="140" rx="26" fill="url(#sheen)"/>`);
 }
}
for(const [id,edge] of [['copper-lines','#da834b'],['postal-loop','#c3565c'],['glacier-link','#90cbe8'],['tidal-bridges','#369694']]){
 for(const [n,body] of ['#3f332b','#59bbce','#ffb34b','#df5563','#8e74c6'].entries()){
  const model=n?'p'+(n-1):'empty';
  const sleepers=repeat(6,i=>`<rect x="${10+i*25}" y="46" width="11" height="68" rx="4" fill="${edge}"/>`);
  enamel(id,'rail-'+model,'[data-part=rail] .model[style*="rail-'+model+'.webp"]',`${sleepers}<rect x="2" y="54" width="156" height="52" rx="6" fill="${body}" stroke="#291715" stroke-width="4"/><path d="M4 60H156M4 100H156" stroke="url(#rim)" stroke-width="7"/><path d="M12 80H148" stroke="${n?'#fff7cf':'#97775c'}" stroke-width="6" stroke-dasharray="12 8"/>`);
 }
}
for(const variant of ['blank','circle','cross']){
 const glyph=variant==='cross'?'M56 49L104 99M104 49L56 99':variant==='circle'?'M80 41A31 31 0 1 1 79 41':'';
 enamel('quixo',variant,'.grid .piece[style*="cube-'+variant+'.webp"]',`<rect x="6" y="14" width="148" height="144" rx="21" fill="#69401f"/><rect x="6" y="3" width="148" height="139" rx="21" fill="#ecc492" stroke="url(#rim)" stroke-width="6"/>${repeat(9,i=>`<path d="M15 ${22+i*12}q58 -11 130 0" stroke="#7b4a222d" fill="none" stroke-width="3"/>`)}<rect x="8" y="3" width="144" height="140" rx="19" fill="url(#sheen)"/><path d="${glyph}" stroke="#442615" stroke-width="14" stroke-linecap="round" fill="none"/>`);
}
fs.appendFileSync(path.join(dist,'editions.css'),salon);


pieces='';
for(const id of [17,18]){
 const grain=repeat(18,i=>`<path d="M${24+i*6} 45q${4*Math.sin(i)} 46 1 90" stroke="#6f38091b" stroke-width="2" fill="none"/>`);
 piece('ww-'+id,'.shogi .engraved::before',`<path d="M6 152L20 32 80 6 140 32 154 152Z" fill="#643617"/><path d="M7 141L21 28 80 4 139 28 153 141Z" fill="${id===17?'#ffda91':'#f6c68b'}" stroke="#ae722c" stroke-width="4"/>${grain}<path d="M10 140L24 30 80 6 136 30 150 140Z" fill="url(#sheen)"/><path d="M25 35L80 13 135 35" fill="none" stroke="#ffedc1" stroke-width="5"/>`,'contain');
}
for(const [side,c,b] of [['black','#525662','#141629'],['white','#fffbea','#b4906e']]){
 piece('ww-6','.stone-tray.'+side+' .tray-stone,.cell.'+side+'-stone::before',lathe(c,b,2),'contain');
}
for(const [side,c,b] of [['black','#438cfa','#0b206e'],['white','#ef5247','#7b142e']]){
 piece('ww-12','.star .cell.'+side+'-stone::before',lathe(c,b,12,true),'contain');
}
for(const [team,c] of [[1,'#bd322e'],[2,'#1f67b2']])
 piece('ww-7','.hex .cell.tone'+team+':not(.aim)::before',`<path d="M80 3L149 42V121L80 159L11 121V42Z" fill="#45251c"/><path d="M80 2L149 41V114L80 151L11 114V41Z" fill="${c}" stroke="url(#rim)" stroke-width="4"/><path d="M80 9L142 45V110L80 143L18 110V45Z" fill="url(#sheen)" stroke="#fff2cb" stroke-width="2"/>`);
fs.appendFileSync(path.join(dist,'editions.css'),pieces);


pieces='';salon='';
for(const [id,base] of [[3,'#f8ebcb'],[13,'#f5e4c2'],[14,'#ddae7d'],['stop','#fef8de'],['worms','#ebc789']]){
 for(let i=1;i<=6;i++){
  const dots=[...['','4','08','048','0268','02468','023568'][i]].map(k=>`<circle cx="${39+k%3*41}" cy="${36+Math.floor(k/3)*39}" r="14" stroke="#fffae0" stroke-width="2" fill="${i===1?'#a9281c':'#231f26'}"/>`).join('');
  const body=`<rect x="4" y="12" width="152" height="146" rx="29" fill="#775132"/><rect x="4" y="2" width="152" height="146" rx="29" fill="${base}" stroke="url(#rim)" stroke-width="4"/>${dots}<rect x="5" y="3" width="150" height="144" rx="29" fill="url(#sheen)"/>`;
  if(typeof id==='number')piece('ww-'+id,'.die.face-'+i+':not(.idle)',body);
  else enamel(id,'ivory-'+i,'[data-pips="'+i+'"].salon-painted',body);
 }
}
piece('ww-14','.light-chip',lathe('#ffefbf','#c28e54',3));
piece('ww-14','.dark-chip',lathe('#a35434','#401b1a',3));
piece('ww-2','.dots .dot',lathe('#f2cc7b','#794723',1),'75% 75%');
for(const [n,[c,b]] of [['#f8fafa','#899ca1'],['#ff7464','#9e1020'],['#ffe080','#b86a05'],['#45df98','#066847'],['#61afff','#122d9a'],['#c588f8','#692580']].entries()){
 piece('ww-5','.gem.gem'+n+'::before',lathe(c,b,8,true),'contain');
 piece('ww-47','.ball.gem'+n,lathe(c,b,2),'contain');
}
for(const [i,c] of ['#833632','#9b591d','#a88637','#226348','#315884','#673684'].entries()){
 piece('second-36','.spindle .ring.r'+(i+1),`<rect x="1" y="3" width="158" height="154" rx="30" fill="${c}"/><rect x="2" y="6" width="156" height="145" rx="29" fill="url(#sheen)" stroke="url(#rim)" stroke-width="5"/>`);
 piece('second-44','.bulb[style*="lamp-'+(i+1)+'.webp"],#moves .lamp'+(i+1),lathe(c,'#261b1a',2),'contain');
}
for(const [id,r] of [[41,6],[42,8]]){
 for(const [sym,c,b] of [['●','#ffbb63','#932f0d'],['▲','#55e0a1','#186a41'],['◆','#6fc2fd','#164a8f'],['✦','#df9cf7','#652886']]){
   const index=['●','▲','◆','✦'].indexOf(sym);
   piece('second-'+id,'.cell[data-gem="'+sym+'"] .cut-gem',lathe(c,b,r,true),'contain','cut-'+index);
 }
}
for(const id of [21,22])for(const side of [0,1]){
 const color=side?'#983924':'#165b74';
 piece('second-'+id,'.cell.side'+side,`<rect width="160" height="160" rx="11" fill="${color}"/><rect x="4" y="4" width="152" height="152" rx="10" fill="url(#sheen)" stroke="url(#rim)" stroke-width="4"/>`);
}
piece('second-18','.cell .sculpt.atelier-relief:not(.component-painted)','<rect x="7" y="9" width="146" height="148" rx="19" fill="#421b12"/><rect x="13" y="6" width="134" height="133" rx="18" fill="#7e3a1c" stroke="#ad613a" stroke-width="9"/><rect x="28" y="22" width="104" height="101" rx="12" fill="url(#sheen)"/><path d="M46 74L80 42L114 74L80 106Z" stroke="#53241b" stroke-width="7" fill="none"/>','85% 85%');
for(const shape of ['원','각'])for(const height of ['높','낮'])for(const shade of ['흑','백'])for(const hole of ['홈','민']){
 const tall=height==='높',dark=shade==='흑',round=shape==='원',y=tall?33:78;
 const top=round?`<ellipse cx="80" cy="${y}" rx="51" ry="22"`:`<path d="M22 ${y}l58 -25 58 25 -58 25Z"`;
 const body=round?`M29 ${y}V129C29 157 131 157 131 129V${y}Z`:`M22 ${y}V126L80 151L138 126V${y}Z`;
 const design=`<defs><linearGradient id="wood"><stop stop-color="${dark?'#221716':'#af7344'}"/><stop offset=".32" stop-color="${dark?'#825346':'#ffe4ac'}"/><stop offset=".64" stop-color="${dark?'#352021':'#d6a366'}"/><stop offset=".96" stop-color="${dark?'#170f13':'#93522b'}"/></linearGradient></defs><path d="${body}" fill="url(#wood)" stroke="#371f18" stroke-width="2"/>${top} fill="${dark?'#694137':'#f9d698'}" stroke="url(#rim)" stroke-width="3"/>${hole==='홈'?'<ellipse cx="80" cy="'+y+'" rx="24" ry="12" stroke="#e6b376" stroke-width="2" fill="#180d09"/>':''}`;
 enamel('quarto',[round,tall,dark,hole==='홈'].map(Number).join(''),'.pawnModel[data-shape="'+shape+'"][data-height="'+height+'"][data-shade="'+shade+'"][data-hole="'+hole+'"]',design);
}
fs.appendFileSync(path.join(dist,'editions.css'),pieces+salon.replaceAll('#board ',':is(#board,#actions) ')+
 'html[data-kit="second-41"] .cut-gem,html[data-kit="second-42"] .cut-gem{--shift:0deg!important}\n');


salon='';pieces='';
enamel('lucky','number','.grid .piece.t5:not([data-value="?"])',`<rect x="5" y="6" width="150" height="150" rx="25" fill="#956530"/><rect x="5" y="2" width="150" height="145" rx="25" fill="#fff4d2" stroke="url(#rim)" stroke-width="5"/>
${repeat(4,i=>`<g transform="rotate(${i*90} 80 78) translate(27 27) scale(.4)"><path d="${motifs.leaf}" fill="#257366"/></g>`)}
<rect x="5" y="2" width="150" height="145" rx="25" fill="url(#sheen)"/>`);
salon+='html[data-kit="salon-lucky"] #board .grid .piece.t5:not([data-value="?"]){font-size:clamp(17px,5vw,28px);font-weight:800;color:#123b30;text-shadow:0 1px white}\n';
for(const [id,theme] of [['herb-consortium','leaf'],['cloud-kitchen','cup'],['clockwork-bazaar','gear'],['paper-embassy','mail']]){
 // Keep the ingredient illustration in the centre, set it into an enamel tray.
 const key='salon-'+id;
 const motif=repeat(theme==='gear'?12:1,i=>`<path d="${motifs[theme]}" transform="rotate(${i*30})"/>`);
 const name=key+'-holder';
 output(name,`<defs>${bevel}</defs><rect x="3" y="4" width="154" height="154" rx="27" fill="#573327"/><rect x="3" y="2" width="154" height="145" rx="27" fill="url(#rim)"/><rect x="9" y="8" width="142" height="133" rx="22" fill="#173b39"/><g transform="translate(24 123) scale(.36)" fill="none" stroke-width="6" stroke="#ffdd94">${motif}</g>`);
 salon+='html[data-kit="'+key+'"] #board [data-part=goods] .model.salon-painted{background:var(--salon-art) center 32%/81% 81% no-repeat,url(art/editions/'+name+'.svg) center/100% 100% no-repeat!important}\n';
}
for(const [key,selector,ink] of [
 ['ww-16','.chess .cell[class*="man-"]::before','#5c3922'],
 ['ww-9','.hound .cell.black-stone::before,.hound .cell.hare::before','#7e5529'],
 ['second-31','.cell .sculpt.atelier-relief','#18645c'],
 ['second-32','.cell .sculpt.component-painted','#503b58'],
 ['second-33','.cell .sculpt.atelier-relief','#734b25'],
 ['second-37','.cell .sculpt.component-painted','#356747'],
 ['second-40','.cell .sculpt.atelier-relief','#794615'],
 ['second-48','.cell .tower','#115177'],
 ['salon-santorini','.grid .piece','#277395'],
 ['salon-gobble','.grid .piece','#713735']
]){
 const name=key+'-foot';
 output(name,`<defs>${bevel}</defs><ellipse cx="80" cy="136" rx="62" ry="19" fill="#24170999"/><ellipse cx="80" cy="130" rx="62" ry="18" fill="${ink}" stroke="url(#rim)" stroke-width="5"/><ellipse cx="80" cy="128" rx="50" ry="11" fill="#10090785"/>`);
 const sel=selector.split(',').map(x=>'html[data-kit="'+key+'"] '+(key.startsWith('salon')?'#board ':'#surface ')+x).join(',');
 // A border image is drawn above the background artwork. Use a recessed foot behind the DOM sculptures instead.
 if(key.startsWith('second'))pieces+='html[data-kit="'+key+'"] #surface .cell:has('+selector.slice(6)+'){border-image:url(art/editions/'+name+'.svg) 0 fill / 0 !important}\n';
 else if(key.startsWith('salon'))pieces+=sel+':has(.worker),'+sel+'[data-cup]{border-image:url(art/editions/'+name+'.svg) 0 fill / 0 !important}\n';
 else pieces+=sel.replaceAll('::before','')+'{border-image:url(art/editions/'+name+'.svg) 0 fill / 0 !important}\n';
}
piece('second-30','.sim-vertex',lathe('#8e5937','#36160c',3));
piece('second-39','.boat-art','<path d="M4 38H156L127 121Q80 151 33 121Z" fill="#754421" stroke="url(#rim)" stroke-width="6"/><path d="M9 55H150M22 87H140M34 113H126" stroke="#e5a864" stroke-width="5"/><ellipse cx="80" cy="35" rx="74" ry="20" fill="#342119" stroke="#d69747" stroke-width="7"/>');
for(const kind of ['short','tall']){
 piece('second-38','.glass.'+kind,`<path d="M112 41Q162 15 148 78T107 117" fill="none" stroke="#aad2e1" stroke-width="10"/><path d="M9 9H122L117 138Q114 153 101 153H29Q14 153 14 138Z" fill="#9ae9ff33" stroke="#c4dfed" stroke-width="4"/><path d="M24 21V128" stroke="white" opacity=".46" stroke-width="6"/><path d="M94 18H112V134H94" stroke="#fff0b9" stroke-width="2" fill="none"/><path d="M39 22H82" stroke="#ffffff55" stroke-width="${kind==="short"?5:3}"/>`);
}
for(const [id,c] of [[20,'#187e63'],[49,'#9a6041'],[11,'#4d3a2e'],[48,'#a57138'],['29','#683e76']]){
 const key=(typeof id==='string'?'second-':'ww-')+id;
 const name=key+'-edge';
 output(name,`<defs>${bevel}</defs><path d="M3 8V144Q3 158 18 158H143Q157 158 157 144V8" fill="none" stroke="${c}" stroke-width="6"/><path d="M7 6H153" stroke="white" stroke-width="5" opacity=".7"/><path d="M7 143Q7 152 18 152H142Q153 152 153 143" fill="none" stroke="url(#rim)" stroke-width="5"/>`);
 const sel=id===11?'.domino':id===48?'.animal-tile:not(.open)':id==='29'?'.cell[data-engraved]':'.mah-tile';
 pieces+='html[data-kit="'+key+'"] #surface '+sel+'{border-image:url(art/editions/'+name+'.svg) 0 fill / 0 !important}\n';
}
fs.appendFileSync(path.join(dist,'editions.css'),salon+pieces);
