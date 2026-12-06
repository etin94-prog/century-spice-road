import {pieces,mods,machines,coins,openingTransforms,transforms,zombies,tileBadges} from './passant-data.mjs'
const gradients=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${[['w','#a6a9c0','#fffef1','#eee9dc','#747990'],['b','#171526','#636075','#302c39','#0a0911'],['y','#d08217','#fff78a','#ffca19','#e58a0c']].map(([id,a,b,c,d])=>`<linearGradient id="${id}"><stop stop-color="${a}"/><stop offset=".31" stop-color="${b}"/><stop offset=".64" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient><radialGradient id="${id}top" cx=".33" cy=".2" r=".8"><stop stop-color="${b}"/><stop offset=".65" stop-color="${c}"/><stop offset="1" stop-color="${a}"/></radialGradient>`).join('')}
</defs></svg>`
const shapes={
 A:'<path d="M17 34V19L32 4 47 19V34Z"/><path d="M23 21H41L37 29H27Z" fill="#242136"/><path d="M47 6Q67 25 47 44ZM36 25H62" fill="none" stroke="#e7aa49" stroke-width="3"/>',
 D:'<path d="M20 27A12 12 0 1 1 36 25Q43 34 55 20 61 53 30 52 8 50 13 33Z" fill="url(#y)"/><path d="M18 16 3 21 20 26Z" fill="#ff8225"/><circle cx="25" cy="14" r="2.5" fill="black"/><path d="M27 35Q39 40 47 32 42 49 27 41" fill="#ffb210"/>',
 X:'<path d="M4 41 10 17 32 7 50 15 60 43 44 56H16Z" fill="#555769"/><path d="M10 17 32 7 50 15 38 28 17 32Z" fill="#9592a1"/><path d="M38 28 50 15 60 43 44 56Z" fill="#333545"/>',
 g:'<path d="M18 55h28l-9-6V22H27v27Z" fill="#bc8b5d"/><circle cx="32" cy="22" r="19" fill="#ffebe2"/><circle cx="32" cy="22" r="13" fill="none" stroke="#bc3840" stroke-width="6"/><circle cx="32" cy="22" r="5" fill="#bc3840"/>',
 G:'<path d="M14 52V22A18 18 0 0 1 50 22V52Z" fill="#939aaa"/><path d="M32 15V39M22 24H42" stroke-width="6"/>',
 T:'<path d="M17 34 10 9 32 3 47 30Z"/><ellipse cx="21" cy="8" rx="12" ry="6" fill="#353546"/><circle cx="38" cy="35" r="12" fill="#b26939"/><circle cx="38" cy="35" r="5"/>'
}
// Orthographic projection of a turned chess piece. Rings are joined by
// flat-shaded faces, sorted from the back rim to the camera-facing edge.
function lathe(profile,black,sides=10){
 const project=([x,y,z])=>[32+x,51+y*.62-z*.785].map(v=>v.toFixed(2)).join(',')
 const rings=profile.map(([r,z])=>Array.from({length:sides},(_,i)=>{
  const a=2*Math.PI*(i+.5)/sides;return [r*Math.cos(a),r*Math.sin(a),z]
 }))
 let out=''
 for(let k=1;k<rings.length;k++){
  const [r,z]=profile[k],dr=profile[k-1][0]-r,dz=z-profile[k-1][1]
  const len=Math.hypot(dr,dz)||1
  for(let i=0;i<sides;i++){
   const j=(i+1)%sides,a=2*Math.PI*(i+1)/sides,x=Math.cos(a)*dz/len,y=Math.sin(a)*dz/len,h=dr/len
   if(y*.78+h*.62<-.001)continue
   const diffuse=Math.max(0,-.48*x+.27*y+.82*h),shine=Math.pow(Math.max(0,-.32*x+.62*y+.716*h),14)
   const v=black?9+23*diffuse+92*shine:114+153*diffuse+52*shine
   const fill='rgb('+[v+5,v,v+(black?4:-4)].map(Math.round)+')'
   out+='<polygon points="'+[rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i]].map(project).join(' ')+'" fill="'+fill+'" stroke="'+fill+'" stroke-width=".42"/>'
  }
 }
 return out
}
const body=[[18,0],[19,2],[18,6],[12,11],[8,23],[8,28],[11,29],[11,32],[7,34]]
const ball=(radius,z)=>Array.from({length:9},(_,i)=>[radius*Math.sin(i*Math.PI/8),z-radius*Math.cos(i*Math.PI/8)])
const heads={
 P:[[6,37],...ball(11.5,44)],K:[[10,38],[12,43],[12,48],[10,50],[0,50]],
 Q:[[10,39],[13,48],[12,51],[7,49],[0,49]],R:[[13,36],[13,43],[8,44],[7,40],[0,40]],
 B:[[6,37],[10,43],[9,49],[4,56],[0,59]],C:[[12,42],[10,49],[5,53],[0,53]]
}
const variants={H:'B',L:'R',V:'B',W:'R',Z:'N',F:'N',M:'P',J:'B',Y:'K',U:'N',E:'N',I:'Q',O:'B',S:'N',a:'A',b:'P',c:'P',d:'N',e:'R',f:'B'}
const wings='<path fill="#2b9bde" d="M24 40 10 34 1 2 17 14 27 30 37 30 47 14 63 2 54 34 40 40Z"/><path fill="#9eeafa" d="M2 4 20 30 10 25ZM62 4 44 30 54 25Z"/>'
// Side planes of the carved horse. The flat near cheek catches light above the muzzle.
function horse(black){
 const [light,face,neck,shade,edge]=black?['#716c69','#373233','#241f20','#100d10','#dad6c9']:['#fff','#f7f4ed','#e3ded5','#958f8b','#716964']
 return `<path fill="${neck}" d="M17 45 25 22 14 27 6 22 9 16 23 7 26 0 31 5 37 3 44 9 48 45 40 50 25 50Z"/>
 <g stroke="none"><path fill="${shade}" d="M37 3 44 9 48 45 40 50 38 22Z"/>
 <path fill="${face}" d="M9 16 24 8 37 6 38 22 40 45 25 48 30 17 14 26 7 22Z"/>
 <path fill="${light}" d="M9 16 24 8 27 2 30 7 37 5 27 12 8 20Z"/>
 <path fill="${shade}" d="M14 26 30 17 25 35 26 22Z"/>
 <path fill="${edge}" d="M40 12 43 15 45 40Z" opacity=".65"/>
 <circle cx="23" cy="13" r="1.25" fill="${black?'#ccc':'#242020'}"/><path d="m9 20 3-1-1 2Z"/></g>`
}
function model(t,c){
 const base=variants[t]||t,black=c==='b',color=black?'#4d4950':'#faf7eb',trim=black?'#c8c3b7':'#393639'
 let mesh=''
 if(base==='N'){
  mesh=lathe([[17,0],[18,2],[18,6],[14,10],[0,10]],black,8)+horse(black)
 }else if(heads[base]){
  const profile=body.concat(heads[base])
  mesh=lathe(profile,black,base==='P'?16:10)
  if(base!=='P')mesh+='<path d="M22 26Q32 33 42 26" stroke="'+(black?'#e9e5de':'#231e22')+'" stroke-width="2.6" fill="none"/>'
  if(base==='K'&&black)mesh+='<path d="M15 45 25 49 39 49 49 45" stroke="#eee9dc" stroke-width="2" fill="none"/>'
  if(base==='K')mesh+='<g transform="translate(9 3) scale(.72)" fill="#fff">'+'<path fill="#fffdf1" d="M29 13V6H23V0H29V-6H35V0H41V6H35V13Z"/><path fill="'+trim+'" d="M29 13H35L38 10V6H35V13Z"/></g>'
  if(base==='B')mesh+='<path stroke="'+trim+'" stroke-width="2" d="M39 10 32 19"/>'
  if(base==='R')mesh+=[[-9,15],[0,10],[9,15],[-5,21],[5,21]].map(([x,y])=>'<path fill="'+color+'" transform="translate('+(32+x)+' '+y+')" d="M-3 0V-4L0-6 3-4V0L0 1Z"/>').join('')
  if(base==='Q')mesh+=[[-10,13],[-6,7],[0,5],[6,7],[10,13]].map(([x,y])=>'<path fill="'+color+'" d="M'+(32+x)+' '+y+'l3 7-5 1-1-7Z"/>').join('')
  if(base==='C'){
   // The parasol sits behind the court piece, with a folded rim and eight ribs.
   const canopy=Array.from({length:8},(_,i)=>{
    const rim=k=>(19+18*Math.cos(k*Math.PI/4)).toFixed(1)+' '+(14+15*Math.sin(k*Math.PI/4)).toFixed(1)
    const shade=(black?['#353139','#49454b','#68636a','#242329']:['#eae7df','#fffdf3','#d7d3ce','#b9b5af'])[i%4]
    return '<path d="M17 10L'+rim(i)+' '+rim(i+1)+'Z" fill="'+shade+'" stroke-width=".75"/>'
   }).join('')
   mesh='<path d="M19 14 30 39" stroke="#50433a" stroke-width="3"/>'+canopy+mesh+'<path d="M25 18 32 23 39 18 35 31H29Z" fill="#df9aa9"/>'
  }
 }else if('DXGg'.includes(t))mesh=shapes[t]
 else mesh=lathe(body.concat([[0,37]]),black,8)+'<g transform="translate(7 -2) scale(.78 .9)" fill="url(#'+c+')">'+shapes[base].replaceAll('TOP','url(#'+c+'top)')+'</g>'
 if(t==='F')mesh=lathe([[17,0],[18,3],[15,9],[0,10]],black,8)+'<path d="M15 44 24 29 31 22 21 16 11 21 5 16 16 7 20 0 25 5 33 6 45 18 50 42 37 49Z" fill="url(#'+c+')"/><path d="M6 16 20 7 31 8 43 19 32 15 22 12 11 19Z" fill="'+color+'"/><path d="M32 22 40 24 49 42 37 49 39 31Z" fill="'+trim+'" opacity=".36" stroke="none"/><circle cx="20" cy="10" r="1.4"/>'
 if(t==='U')mesh+='<path d="M16 14Q0 17 5 0Q12 10 23 7L33 10Q51 12 54 1Q58 21 35 17Z" fill="#e6ce99"/>'
 if(t==='O')mesh+='<path d="M8 31 25 40 33 54 46 39 57 25 48 52 32 58 16 50Z" fill="#ad173b"/><path d="m10 23 4 10 3-9m3-1 2 8 4-10" fill="#fff"/>'
 if(t==='E')mesh+='<path d="m32 9 7 8-9 2m7 3 6 7-13-1m10 5 5 7-16-1" fill="'+trim+'"/>'
 if(t==='I')mesh+='<path d="M13 16 12 0 23 8 32-6 41 8 52 0 50 16Z" fill="#efbd45"/><path d="m32 1 4 7-4 5-4-5Z" fill="#c22143"/>'
 if(t==='b')mesh+='<path d="M31 10Q28 1 40-1" stroke="#411e10" stroke-width="4" fill="none"/><path d="m40-1-7-3 6-2 1-7 3 6 7 1-6 4 3 6Z" fill="#ffcd37"/>'
 if(t==='c')mesh+='<path d="M3 41 11 13 18 29 36 20 46 27 57 11 61 49 32 61Z" fill="#65eaff" opacity=".55" stroke="#eafaff"/>'
 // Carved ornaments replace the letter discs on composite pieces.
 if('HLJ'.includes(t))mesh+='<path d="M17 17 12 1 24 8 32 -5 40 8 52 1 47 17 32 21Z" fill="'+(t==='H'?'#a294ff':'#ffd575')+'"/><path d="M27 13 32 7 37 13 32 18Z" fill="#af1749"/>'
 if(t==='Z')mesh+='<path d="M19 7 16 -5 27 0 34 -9 40 0 48 -4 44 9Z" fill="#e6bc59"/>'
 if(t==='M')mesh+='<path d="M17 14Q32 -1 47 14L44 17 20 17Z" fill="url(#'+c+')"/><path d="M19 17H45L40 23H24Z" fill="#403844"/><path d="M27 19H37" stroke="#ffda68"/>'
 if('de'.includes(t))mesh+='<path d="M17 40 32 44 47 40 47 46 32 51 17 46Z" fill="#ddac44"/><circle cx="32" cy="43" r="6" fill="'+color+'"/>'
 if(t==='a')mesh+='<path d="M49 2Q78 22 49 48L55 26Z" stroke="#e9c864" fill="none" stroke-width="3"/>'
 if(t==='S')mesh+='<path d="M18 28 34 10 43 15 46 27 37 37 25 37Z" fill="#c93748"/><path d="M23 35 36 40 32 45 19 40Z" fill="#eee1c5"/>'
 const small='PMbc'.includes(t)
 return '<symbol id="piece-'+c+t+'" viewBox="0 0 64 64" overflow="visible"><g stroke="#121015" stroke-width="1.4" stroke-linejoin="round" transform="'+(small?'translate(7 13) scale(.78)':base==='K'?'translate(-2 -7) scale(1.06)':'translate(2 -2) scale(.94 1.03)')+'">'+
 ('VWYfZ'.includes(t)?wings:'')+mesh+
 '</g></symbol>'
}
export const defs=gradients+'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+'<linearGradient id="spectrum" x1="0" y1="0" x2=".86" y2="1"><stop stop-color="#ff6264"/><stop offset=".23" stop-color="#ffe551"/><stop offset=".44" stop-color="#42fc94"/><stop offset=".64" stop-color="#39caff"/><stop offset=".82" stop-color="#bc5dff"/><stop offset="1" stop-color="#ff7198"/></linearGradient>'+Object.keys(pieces).map(t=>model(t,'w')+model(t,'b')+'<mask id="sil-'+t+'" maskUnits="userSpaceOnUse" x="0" y="-12" width="64" height="80" style="mask-type:alpha"><use href="#piece-w'+t+'" width="64" height="64"/></mask>').join('')+'</defs></svg>'
export function figurine(p){
 const c=p.s===-1?'b':'w'
 return '<svg class="man '+(c==='b'?'black':'white')+' mod-'+(p.m||'plain')+(p.ice?' frozen':'')+'" viewBox="0 0 64 64" aria-hidden="true" style="--glow:'+(mods[p.m]?.[2]||'transparent')+'"><use href="#piece-'+c+p.t+'"/>'+(p.m==='rainbow'?'<rect x="0" y="-12" width="64" height="80" fill="url(#spectrum)" opacity=".51" mask="url(#sil-'+p.t+')"/>':'')+'</svg>'
}
// Hand-drawn motifs are shared by related effects. The rim and inset distinguish badges from coins.
const motifs={
 love:'<path d="M32 56 6 28Q3 2 25 11L32 19 39 11Q61 2 58 28Z" fill="#f45179"/><path d="M23 36h18M32 27v18" stroke="#fff" stroke-width="5"/>',
 plusTwo:'<path d="m32 4 6 21 20 7-20 6-6 22-7-22-20-6 20-7Z" fill="#ffe747"/><path d="m12 10 5 4-6 4zm40 1-4 5 6 2zM9 49l7-1-4 7zm44 5-6-5 6-1z" fill="white"/>',
 medic:'<path d="M24 9h16v15h15v16H40v15H24V40H9V24h15Z" fill="#2bd6c0" stroke="#0f8275" stroke-width="4"/>',
 firstRoll:'<path d="M10 29A22 22 0 0 1 50 17L56 9V30H37L44 23A14 14 0 0 0 17 29ZM54 35A22 22 0 0 1 14 47L8 55V34H27L20 41A14 14 0 0 0 47 35Z" fill="#7be6d3"/>',
 mint:'<g fill="#dfac35"><circle cx="21" cy="25" r="15"/><circle cx="43" cy="39" r="15"/></g><path d="M21 15v20m22-6v20" stroke="#86531e" stroke-width="5"/>',
 frost:'<g stroke="#86f3ff" stroke-width="4" fill="none">'+[0,60,120,180,240,300].map(a=>'<path transform="rotate('+a+' 32 32)" d="M32 32V6M23 12l9 8 9-8"/>').join('')+'</g>',
 specialStock:'<path d="m8 23 10-11h28l10 11-24 32Z" fill="#77ddef"/><path d="m18 12 6 11 8-11 8 11 6-11M8 23h48M24 23l8 32 8-32" fill="none"/>',
 treasure:'<path d="M9 28Q9 12 22 12h20q13 0 13 16v24H9Z" fill="#a45528"/><path d="M10 30h44M18 15v36m28-36v36" stroke="#ffcd58" stroke-width="5"/><rect x="26" y="26" width="12" height="14" fill="#ffe590"/>',
 target:'<circle cx="32" cy="32" r="24" fill="#bd2548"/><circle cx="32" cy="32" r="15" fill="#fff"/><circle cx="32" cy="32" r="7" fill="#ce2145"/><path d="M32 32 53 11m-8 8V8m0 11h11" stroke="#f5bb36" stroke-width="4"/>',
 butterfly:'<path fill="#628edb" d="M31 28Q8-6 8 19Q7 32 18 32Q9 53 26 48L32 38L38 48Q55 53 46 32Q57 32 56 19Q56-6 33 28Z"/><path d="M32 42V23L26 16M32 23L38 16M14 30L28 33M50 30L36 33" stroke-width="3" fill="none"/>',
 push:'<circle cx="32" cy="32" r="25" fill="#f8ede5"/><path d="M32 7a25 25 0 0 1 0 50 12.5 12.5 0 0 1 0-25 12.5 12.5 0 0 0 0-25" fill="#211f2c"/><circle cx="32" cy="19" r="4"/><circle cx="32" cy="45" r="4" fill="white"/>',
 slip:'<g fill="#ffd04b"><path d="M13 10q8 32 42 20Q25 54 11 17Z"/><path d="M16 9q13 22 40 11Q33 44 13 15Z"/><path d="M12 16Q13 43 45 45Q17 60 8 22Z"/></g>',
 cherry:'<path d="M17 42Q26 27 30 8Q45 17 48 42M30 8Q43 4 51 16" stroke="#76c93e" fill="none" stroke-width="4"/><g fill="#ef3e56"><circle cx="17" cy="43" r="10"/><circle cx="47" cy="43" r="10"/></g>',
 bank:'<path d="M8 47 23 31 33 38 53 13M39 13H53V26" stroke="#61f092" stroke-width="7" fill="none"/>',
 rainbow:'<path d="M9 48a23 23 0 0 1 46 0" fill="none" stroke="#ff566a" stroke-width="8"/><path d="M15 48a17 17 0 0 1 34 0" fill="none" stroke="#ffdc54" stroke-width="6"/><path d="M21 48a11 11 0 0 1 22 0" fill="none" stroke="#54dee5" stroke-width="6"/>',
 atomic:'<g fill="none" stroke="#72e5ef" stroke-width="3">'+[0,60,120].map(a=>'<ellipse cx="32" cy="32" rx="11" ry="26" transform="rotate('+a+' 32 32)"/>').join('')+'</g><circle cx="32" cy="32" r="6" fill="#ffcd43"/>',
 egg:'<path d="M32 6C15 6 3 56 32 56S49 6 32 6Z" fill="#ffcd39"/><path d="m18 32 9 4 6-8 8 7 6-4" fill="none"/><ellipse cx="27" cy="21" rx="4" ry="7" fill="white" stroke="none"/>',
 bet:'<circle cx="32" cy="32" r="22" fill="#321b3a" stroke="#e87feb" stroke-width="5"/><circle cx="32" cy="32" r="8" fill="#ef93ff"/><path d="M32 3V18M3 32H18M61 32H46M32 61V46" stroke="#f6c8ff" stroke-width="4"/>',
 takeTwo:'<g fill="#eee"><path d="M5 43h17l-5-16h-7Z"/><circle cx="13" cy="23" r="6"/><path d="M41 23h16l-5-11h-6ZM41 54h16l-5-11h-6Z"/><circle cx="49" cy="9" r="5"/><circle cx="49" cy="40" r="5"/></g><path d="M21 28 35 16h-6m6 0v6M21 35l14 12h-6m6 0v-6" fill="none" stroke="#75f5bc" stroke-width="3"/>'
}
// Flat profile drawings for the inventory. Board models remain three-dimensional.
const at=(s,x,y,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+') translate(-32 -32)">'+s+'</g>'
const path=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>'
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const gold='#f8c046',teal='#38ddbe',red='#e64255',white='#fdfcf0'
const arrow=path('M4 26H35V14L60 32 35 50V38H4Z',gold)
const up='<g transform="rotate(-90 32 32)">'+arrow+'</g>'
const plus=path('M25 5H39V25H59V39H39V59H25V39H5V25H25Z','#51f055')
const skull=path('M15 37C-10-3 74-3 49 37L44 41V56H20V41Z','#bab3ad')+dot(22,27,7,'#251e27')+dot(42,27,7,'#251e27')+path('M30 40l2-6 2 6ZM26 46v10m6-10v10m6-10v10','none')
const coinFace=dot(32,32,25,gold)+dot(32,32,18,'#c77c18')+path('M29 20h6v24h-6Z',gold)
const bomb=dot(30,39,19,'#53505e')+path('M23 21V14H32Q39 1 46 11L42 14Q36 8 34 20Z',gold)+at(motifs.plusTwo,49,11,.4)+dot(23,32,3,white)
const cross=path('M10 17 17 10 32 25 47 10 54 17 39 32 54 47 47 54 32 39 17 54 10 47 25 32Z',red)
const money=path('M29 4H36V10Q50 11 51 25H42Q40 16 30 18Q17 21 34 28Q57 34 49 46Q46 52 36 54V60H28V54Q13 52 12 38H22Q24 48 35 45Q48 42 28 35Q8 30 15 17Q19 11 29 10Z',gold)
const profiles={
 P:dot(32,16,11,white),M:dot(32,15,9,gold),
 K:path('M23 26 19 13H28V9H24V4H29V0H35V4H40V9H36V13H45L41 26Z',white),
 Q:path('M23 26 16 5 26 12 32 2 38 12 48 5 41 26Z',white),
 R:path('M22 26 18 20V6H25V12H29V6H35V12H39V6H46V20L42 26Z',white),
 B:path('M25 26Q15 19 32 2L37 9 30 19 40 13Q45 21 38 26Z',white)
}
function pawn(t){
 if(!profiles[t])return '<use href="#piece-w'+t+'" width="64" height="64"/>'
 return path('M22 25H42L38 31 42 46 46 50V58H18V50L22 46 26 31Z',white)+path('M22 46H42M25 31H39','none')+profiles[t]
}
const row=(t,n)=>Array.from({length:n},(_,i)=>at(pawn(t),32+(i-(n-1)/2)*14,34,.63)).join('')
const swap=(a,b)=>at(pawn(a),15,37,.52)+at(pawn(b),49,37,.52)+at(arrow,32,20,.44)
const skullPair=at(skull,13,33,.42)+at(skull,51,33,.42)
const present=path('M10 27H54V54H10ZM6 18H58V28H6Z',red)+path('M27 55V19Q4 5 20 6L32 15Q48-4 49 11L37 19V55Z',gold)
const swaps=at(arrow,32,20,.85)+'<g transform="rotate(180 32 32)">'+at(arrow,32,20,.85)+'</g>'
const clock=dot(32,33,24,white)+path('M29 13H35V31L46 39 43 44 29 35Z','#171720')
const book=path('M9 5H55V59H9Z','#744e98')
const currency=(art)=>at(art,25,26,.68)+at(coinFace,46,46,.52)
const rune=path('M5 5H59V59H5Z','#26bcac')
const eggs=[[20,26],[41,22],[34,43]].map(([x,y])=>dot(x,y,10,white)+dot(x,y,4,gold)).join('')
const flame=path('M32 2 39 24 48 14Q70 49 32 60Q-1 49 15 20L20 31Z',red)+path('M32 25Q54 53 32 55Q15 49 32 25Z',gold)
Object.assign(motifs,{
 egg:path('M7 28Q3 15 18 16Q28 1 38 12Q57 9 55 28Q65 42 46 46Q37 61 21 51Q3 54 7 28Z',white)+dot(32,32,12,gold),
 pan:path('M8 58 3 52 27 28 34 35Z','#ce7334')+dot(37,27,22,'#353036')+at(eggs,37,26,.8),
 love:motifs.love.split('/>')[0]+'/>'+at(pawn('P'),24,29,.32)+at(pawn('P'),40,29,.32),
 kingWind:skullPair+pawn('K'),four:row('K',4),twins:row('K',2),third:row('P',3),
 unstable:'<g opacity=".65">'+pawn('P')+'</g>',backlash:pawn('P')+at(bomb,34,12,.45),
 martyr:skullPair+pawn('P'),bomb,hiddenBomb:bomb,bombPawn:pawn('P')+at(bomb,45,34,.62),
 icePawn:pawn('P')+at(motifs.frost,46,36,.6),ice:motifs.frost,freeze:motifs.frost,
 reflect:at(pawn('B'),17,32,.78)+path('M54 11H60V53H54ZM28 51 45 32 28 18 24 23V9H39L34 14 52 32 32 56Z','#ff874f'),
 vip:motifs.firstRoll+at(up,21,18,.48)+at(up,43,43,.48),window:currency(motifs.firstRoll),
 exchange:currency(swaps),salesman:currency(pawn('M')),income:currency(money),money,penny:coinFace,
 gild:currency(pawn('P')),alchemy:coinFace+at(pawn('P'),32,32,.62),lostCoins:motifs.mint+at(plus,49,14,.4),
 bounty:currency(motifs.target),hunter:motifs.target+at(pawn('P'),43,43,.5),mark:motifs.target,
 sale:coinFace+at(cross,46,44,.6),turnover:currency(motifs.bank),unwanted:currency(cross),thrift:currency(up),
 gift:present,lazy:at(present,23,34,.7)+at(clock,46,24,.5),
 poison:skull,venom:skull+at(dot(32,32,20,'#55ee47'),47,48,.46),toxic:skull,dark:skullPair+skull,
 blade:skull+at(flame,47,44,.56),poisonBlade:skull+at(flame,47,44,.56),edges:rune+skull,
 mask:dot(32,32,22,'#65794a')+skull+at(plus,44,45,.43),necro:skull+at(plus,46,45,.45),
 debris:flame+at(pawn('P'),39,40,.6),blast:flame,gunGame:flame+at(up,32,40,.6),
 noMistakes:motifs.firstRoll+cross,mistakes:motifs.firstRoll+cross,noKing:pawn('K')+cross,remove:pawn('P')+cross,
 lock:path('M15 31V20A17 17 0 0 1 49 20V31H42V20A10 10 0 0 0 22 20V31Z',white)+path('M10 27H54V56H10Z',gold)+dot(32,39,5,'#29212b'),
 button:dot(32,34,22,'#888')+dot(32,30,16,red),again:motifs.firstRoll,refill:present+at(motifs.firstRoll,46,44,.6),
 squared:rune+at(rune,42,40,.63),positive:motifs.rainbow,field:path('M7 7H57V57H7Z','#22368b')+path('M10 39 32 13 54 39 46 46 32 28 18 46Z',teal),photocopy:row('P',2),
 revival:motifs.medic,revive:motifs.medic,helping:motifs.medic+at(pawn('P'),40,43,.55),iceTile:motifs.frost,
 blessed:motifs.plusTwo+at(pawn('K'),32,33,.66),undeserved:motifs.rainbow+at(pawn('P'),32,44,.58),
 presence:motifs.rainbow+pawn('K'),permanent:motifs.plusTwo+at(plus,46,45,.5),
 upgrade:at(pawn('P'),24,33,.86)+at(up,46,22,.55),upgradeTile:up,demote:pawn('P'),promote:pawn('Q'),
 jump:arrow,goLong:at(pawn('P'),15,35,.67)+at(arrow,40,32,.7),swap:swaps,fisher:swaps+at(pawn('N'),32,32,.55),
 copy:row('P',2),clone:row('N',2),mirror:row('Q',2),twoForOne:swap('P','N'),mineNow:at(pawn('N'),25,32,.9)+at(plus,46,43,.48),
 early:up,stride:at(up,22,32,.65)+at(up,42,32,.65),retreat:'<g transform="rotate(180 32 32)">'+up+'</g>',
 rightPlace:motifs.target+at(up,32,32,.75),score:motifs.bank+at(plus,16,20,.43),check:pawn('K')+at(motifs.target,45,41,.52),
 rewind:motifs.firstRoll+at(clock,32,32,.5),time:clock,pass:currency(clock),forge:currency(up),
 trap:book+at(pawn('Q'),32,32,.77),shield:book+row('P',2),spectral:at(pawn('G'),24,32,.87)+at(pawn('P'),45,40,.58),
 rocks:row('X',3),quake:row('X',3)+at(flame,32,17,.45),hire:currency(pawn('N')),puppet:path('M10 9H54V15H10ZM18 15V44M46 15V44','white')+at(pawn('P'),32,39,.7),
 arsenal:motifs.mint+at(plus,32,32,.43),estate:rune+at(plus,32,32,.74),sugnoma:coinFace+at(swaps,32,32,.68),
 rocktopus:Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+' 32 32)">'+path('M24 29Q3 42 12 50Q21 56 18 43L29 39Z','#bc7837')+'</g>').join('')+dot(32,29,17,'#d99045')+dot(25,29,3,white)+dot(39,29,3,white)
})
for(const [k,n] of Object.entries({rapid:12,blitz:8,bullet:4}))motifs[k]=clock+'<text x="32" y="44" fill="#191322" stroke="white" stroke-width="1" font-size="30" text-anchor="middle">'+n+'</text>'
for(const [k,[a,b]] of Object.entries({...transforms,...openingTransforms,boys:['P','M'],kingDragon:['K','Y'],dragonPawn:['P','Y'],queenAmazon:['Q','Z'],knightBuffalo:['N','U'],royal:['P','Z'],coronation:['P','Q'],long:['A','a']}))motifs[k]=swap(a,b)
for(const [k,t] of Object.entries(zombies))motifs[k]=pawn(t)+[[12,23],[51,29],[17,46]].map(([x,y])=>at(plus,x,y,.29)).join('')
for(const [k,id] of Object.entries(machines))motifs[k]=coinFace+at(motifs[id]||pawn(coins[id][3]),32,32,.63)+at(plus,49,13,.44)
for(const k of Object.keys(tileBadges))motifs[k]=(k==='hiddenBomb'?path('M5 5H59V59H5Z','#c772cd'):rune)+at(motifs[k],32,32,.78)
motifs.court=pawn('K')+path('M10 10Q28 -3 53 12L38 12 33 21 26 12Z','#bbb9bb')
motifs.cannon=path('M9 34 19 11 56 18 52 32 18 30Z',white)+dot(21,42,11,'#7f8182')+dot(48,45,6,'#313235')
motifs.dragon=pawn('K')+path('M19 10 15 0 26 5 32 0 38 5 49 0 45 10Z',red)
motifs.vampire=pawn('B')+path('M16 10 26 15 32 25 39 15 48 10 41 34 32 39 23 34Z','#221620')
motifs.buffalo=pawn('N')+path('M22 10Q7 15 10 2L34 9 51 2Q54 18 34 15Z',white)
const feather='<path d="M8 50 48 10M35 10H48V23" stroke="#92dcff" stroke-width="3"/><path d="M4 50 8 36 21 30 19 43Z" fill="#f1f9ff"/>'
motifs.rangedStock=at(feather,20,24,.7)+at(feather,32,34,.7)+at(feather,43,44,.7)
motifs.spectral='<g opacity=".62" stroke="#fff">'+pawn('P')+'</g>'
motifs.edges=[8,48].map(x=>[9,21,33,45].map(y=>'<rect x="'+x+'" y="'+y+'" width="9" height="10" fill="#eee"/>').join('')).join('')+at(skull,32,32,.65)
motifs.mistakes=motifs.noMistakes='<g>'+motifs.firstRoll+cross+'</g>'
motifs.fisher='<path fill="#7cdafa" d="M5 20 25 5V14H56V26H25V35ZM59 44 39 29V38H8V50H39V59Z"/>'
motifs.window=at(motifs.firstRoll,27,29,.8)+at(coinFace,44,45,.45)
motifs.turnover=motifs.firstRoll+at(money,32,32,.68)
motifs.promoter=at(coinFace,32,18,.51)+at(coinFace,18,42,.51)+at(coinFace,46,42,.51)+[[32,18],[18,42],[46,42]].map(([x,y])=>at(pawn('Q'),x,y,.29)).join('')
// Hand-painted enamel faces use the same silhouette language as the shop tokens.
motifs.handoff='<g transform="rotate(43 32 32)">'+path('M32 2Q58 28 32 62Q6 36 32 2Z','#94583c')+'<path d="M20 17H44M20 47H44M32 23V41M28 25H36M28 32H36M28 39H36" stroke="white" stroke-width="3"/></g>'
motifs.mercenary=at(pawn('K'),32,24,.76)+at(pawn('P'),15,41,.56)+at(pawn('N'),49,40,.59)
motifs.positivity=at(motifs.mercenary,21,36,.61)+'<text x="36" y="48" font-size="47" font-weight="900" fill="#31f2b1">?</text>'
motifs.dummy=path('M12 53H51V59H12ZM28 30H35V53H28Z','#99572f')+dot(32,25,17,white)+dot(32,25,11,red)+dot(32,25,5,white)+path('M33 25 48 8V2L53 6 60 6 54 14H49Z',gold)
motifs.long=pawn('B')+path('M45 4Q67 26 45 49ZM33 26H62','none')
motifs.bullet=path('M15 6H49V12H15ZM15 52H49V58H15Z',gold)+path('M20 12H44V20L35 31 44 43V52H20V43L29 31 20 20Z',white)+path('M24 18H40L32 29ZM23 50 32 40 41 50Z',gold)
motifs.twins=at(pawn('K'),17,29,.71)+at(pawn('K'),47,29,.71)+at(pawn('P'),32,44,.49)
const frames={
 '43':['rangedStock','window','mistakes','noMistakes','promoter','pan','egg','push','blessed','plusTwo','exchange','income','salesman','mint'],
 '114':['court','buffalo','duck','duke','longbow','cannon','wrestler'],
 '172':['vip','medic','reflect','rocktopus','zombie','zKnight','zQueen','zBishop','zRook'],
 '222':['butterfly','twins'], '269':['turnover','positive','field','again','photocopy','revival','upgradeTile','treasure','gift','hiddenBomb','iceTile','button','rookEmpress','knightPrincess'],
 '312':['bet','target'],'355':['fisher','vampire','dragon','bomb']
}
// A board mark uses the same drawing as its inventory badge, without the outer frame.
const tileArt={positive:motifs.rainbow,fairy:up,extra:motifs.firstRoll,copy:row('P',2),revive:motifs.medic,
 upgrade:up,treasure:coinFace,gift:present,blast:bomb,freeze:motifs.frost,button:motifs.button,toxic:skull,venom:skull}
export function squareIcon(key){
 return '<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#171321" stroke-width="2" stroke-linejoin="round">'+tileArt[key]+'</svg>'
}
export function emblem(mark,key,coin=false){
 const hue=Object.keys(frames).find(h=>frames[h].includes(key))||0
 const art=motifs[key]||(pieces[mark]?pawn(mark):'')
 const icon=art?'<svg class="motif" viewBox="0 0 64 64" stroke="#110d18" stroke-width="2" stroke-linejoin="round">'+art+'</svg>':'<b>'+mark+'</b>'
 return '<span class="token '+(coin?'coin':'')+'" data-icon="'+key+'" style="--h:'+hue+';--sat:'+(hue?65:4)+'%">'+icon+'</span>'
}
