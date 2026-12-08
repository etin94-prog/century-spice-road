// Original drawings based on traditional Hwatu motifs. No source card images are used.
const fs = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')
const out = path.resolve(__dirname, '../dist/rh-hwatu-korean')
const ink='#141414', paper='#fffdf6', red='#d41621', blue='#127cc1', gold='#edab29', green='#05874c'
const p=(d,fill=ink,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`
const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
const branch=(d,w=1.8)=>p(d,'none',`stroke="${ink}" stroke-width="${w}" stroke-linecap="round"`)
const at=(x,y,s,body,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`
const text=(x,y,s,words,color=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Malgun Gothic, Noto Sans CJK KR, sans-serif" font-weight="800" font-size="${s}" fill="${color}">${words}</text>`
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const petal=p('M0 0 Q-12 -15 -5 -20 Q0 -24 5 -20 Q12 -15 0 0Z', 'currentColor')
const flower=(x,y,s,color,cores=gold,n=5)=>at(x,y,s,`<g color="${color}" stroke="${ink}" stroke-width=".8">`+series(n,i=>at(0,0,1,petal,360*i/n))+'</g>'+dot(0,0,5,cores)+dot(0,0,1.8,ink))
const sprays=(x,y,s,a,accent)=>at(x,y,s,branch('M0 0 Q-4 -39 2 -84')+series(9,i=>{
 const z=-8-8*i, c=accent&&i%3!==1?red:ink
 return p(`M0 ${z} Q-19 ${z-1} -14 ${z-10} Q-8 ${z-13} 0 ${z} M0 ${z-3} Q17 ${z-15} 16 ${z-5} Q14 ${z+1} 0 ${z-3}`,c)
}),a)
const pine=(x,y,s)=>at(x,y,s,p('M-33 26 Q-26 -6 -12 -17 Q0 -27 7 -16 Q13 -30 18 -12 Q31 -9 33 12 L16 25Z')+
 series(13,i=>p(`M${i*4.7-28} ${8+(i%3)} l${6-i*.7} -17 l-1 17Z`,i%3?ink:green)))
const blades=(x,y,s)=>at(x,y,s,p('M0 0 Q-30 -12 -35 -67 Q-14 -44 -7 -10 Q-8 -50 4 -85 Q9 -41 4 -18 Q18 -46 35 -57 Q25 -23 10 0Z'))
const maple=(x,y,s,a=0)=>at(x,y,s,p('M0 20 L-5 1 -24 3 -14 -6 -25 -20 -8 -14 -3 -27 3 -16 16 -24 12 -12 24 -14 17 -4 24 3 7 2Z',red,`stroke="${ink}" stroke-width="1.1"`)+branch('M0 20 L1 -8 M1 0 L-13 -10 M1 0 L13 -12',.9),a)
const blackHill=p('M0 120 Q43 88 100 126 V164 H0Z')
const bird=(x,y,s,a,c)=>at(x,y,s,p('M-28 4 Q-35 -12 -22 -9 L-6 -6 Q-19 -10 -26 -28 Q-11 -24 3 -10 Q19 -16 25 -3 L35 1 23 5 Q18 15 3 10 L-17 18 -11 7Z',c,`stroke="${ink}" stroke-width="1.2"`)+p('M-7 -3 Q4 -6 18 -1 Q11 8 -3 5Z')+dot(22,-1,1.7,ink),a)
const animal=(deer)=>p(deer?'M21 116 L17 153 H23 L29 128 L46 128 51 153 H57 L56 121 Q67 114 62 98 L72 87 83 87 82 82 71 79 68 70 63 70 65 81 56 93 Q34 91 22 101Z':'M9 126 Q13 102 30 105 Q50 94 67 111 L88 114 91 124 76 127 75 144 69 145 65 131 37 133 32 145 26 145 26 132 15 131Z',gold,`stroke="${ink}" stroke-width="1.8"`)+(deer?series(5,i=>dot(26+i*5,105+i%2*5,1.45,paper)):p('M18 114 Q28 101 42 103 L53 106 62 109 49 108 41 113 37 109 28 115Z'))+dot(deer?72:76,deer?83:115,1.6,ink)
const ribbon=(color,caption)=>at(46,85,1,p('M-10 -52 L12 -51 Q8 -21 15 32 L-6 39 Q-14 -7 -10 -52Z',color,`stroke="${ink}" stroke-width="1.4"`)+(caption?series(2,i=>text(1,-22+i*19,15,caption[i])):''),-11)
const mark=at(79,136,1,dot(0,0,11,red)+text(0,4,12,'光',paper))
const iris=(x,y,s)=>at(x,y,s,blades(0,59,.73)+p('M0 46 L1 -6 4 -6 3 46Z',green)+p('M0 0 Q-22 -18 -9 -24 L2 -13 Q14 -24 18 -18 Q20 -7 6 2 Q15 14 5 16 Q-5 12 -5 3 Q-17 13 -17 3Z',blue,`stroke="${ink}" stroke-width="1.2"`)+p('M0 -4 L5 -10 8 -4 4 4Z',gold))
const frame=(n,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="312" height="512" viewBox="0 0 100 164"><defs><clipPath id="face"><rect x="4" y="4" width="92" height="156" rx="1.2"/></clipPath></defs><rect width="100" height="164" rx="4" fill="#67191b"/><rect x="1.5" y="1.5" width="97" height="161" rx="2.5" fill="${red}"/><rect x="4" y="4" width="92" height="156" rx="1.2" fill="${paper}"/><g clip-path="url(#face)">${body}</g></svg>`
function face(n){
 const m=n>>2,v=n%4,flip=v===3
 let b=''
 switch(m){
 case 0:
  b=p('M0 164 V151 Q6 108 22 76 L36 124 48 151 Q67 107 83 85 L100 149 V164Z')+pine(25,143,1.05)+pine(74,136,.71)
  if(v===0)b+=dot(85,13,31,red)+p('M21 135 Q20 104 37 98 Q44 91 42 74 Q29 43 43 37 Q50 33 59 37 L67 41 50 43 Q40 51 50 70 Q61 92 43 112 L52 126 36 125 28 139Z',paper,`stroke="${ink}" stroke-width="2"`)+p('M27 126 Q38 119 43 110 L49 125 37 132Z')+dot(46,37,3,red)+branch('M28 131 L30 155 M38 130 L43 155')+mark
  if(v===1)b+=ribbon(red,'홍단')
  if(v===3)b=at(100,0,1,`<g transform="scale(-1 1)">${b}</g>`)
  break
 case 1:
 case 2:{
  const cherry=m===2
  b=branch(flip?'M-8 153 Q50 93 77 8 M38 92 Q70 102 101 63':'M104 146 Q67 101 24 21 M73 116 Q42 97 -5 108 M60 93 Q83 69 90 15',4.4)
  const points=cherry?[[9,24],[30,42],[70,22],[86,49],[44,68],[15,91],[77,89],[31,119],[69,131]]:[[14,30],[29,55],[81,38],[56,103],[21,112],[77,126]]
  b+=points.map(([x,y],i)=>flower(flip?100-x:x,y,cherry?.56+(i%3)*.14:.4+(i%3)*.13,i%4===2?'#eb5a45':red)).join('')
  if(v===0)b+=cherry?p('M0 108 Q49 133 100 107 V161 H0Z')+branch('M0 107 Q50 129 100 106',3)+p('M4 113 L20 119 20 148 4 145Z M42 124 L57 123 57 152 42 152Z M76 117 L94 110 94 143 76 148Z',red)+mark:bird(52,77,.91,-22,green)
  if(v===1)b+=ribbon(red,'홍단')
  break
 }
 case 3:b=sprays(51,149,1.2,flip?20:-16,false)+sprays(20,154,.88,-17,false)+sprays(79,143,.94,19,false); if(v===0)b+=bird(49,53,1.05,-20,gold);if(v===1)b+=ribbon(red);break
 case 4:b=iris(flip?65:38,84,1)+iris(flip?26:65,105,.74);if(v===0)b+=p('M0 127 L39 127 62 143 100 143 V154 H60 L37 138 H0Z',gold,`stroke="${ink}" stroke-width="2"`);if(v===1)b+=ribbon(red);break
 case 5:
 case 8:{
  b=p('M1 149 Q18 111 10 91 Q34 93 44 111 Q45 63 22 41 Q53 44 55 72 Q78 44 99 51 Q93 81 65 107 Q91 92 101 102 Q95 125 70 143 Q46 167 14 158Z')
  const peony=m===5; b+=flower(flip?40:57,111,1.22,peony?red:gold,peony?gold:red,peony?9:12)+flower(flip?68:25,49,v===0?.53:.74,peony?red:gold,red,9)
  if(v===0)b+=peony?at(62,41,.85,p('M0 6 Q-34 6 -24 -16 Q-15 -23 0 -4 Q10 -23 28 -13 Q33 5 3 6Z',gold,`stroke="${ink}" stroke-width="2"`)+branch('M0 -8 L0 12',2)):p('M54 56 Q87 56 92 67 L86 83 Q75 94 59 83Z',red,`stroke="${ink}" stroke-width="2"`)+p('M54 56 Q75 47 92 57 L92 65 Q75 73 54 63Z',gold)
  if(v===1)b+=ribbon(blue,'청단');break
 }
 case 6:b=sprays(flip?54:43,158,1.25,flip?21:-15,true)+sprays(73,148,.97,18,true)+sprays(18,130,.76,-22,true);if(v===0)b+=animal(false);if(v===1)b+=ribbon(red);break
 case 7:b=(v===0?p('M0 0H100V132H0Z',red)+dot(42,62,29,paper):'')+(flip?at(100,0,1,`<g transform="scale(-1 1)">${blackHill}</g>`):blackHill);if(v===0)b+=mark;if(v===1)b+=bird(30,51,.67,-19,gold)+bird(66,33,.54,-14,gold)+bird(78,69,.49,-18,gold);break
 case 9:b=[[10,26],[69,23],[44,58],[86,89],[21,94],[63,128],[12,149],[94,146]].map(([x,y],i)=>maple(flip?100-x:x,y,.69+i%3*.26,i*32)).join('');if(v===0)b+=animal(true);if(v===1)b+=ribbon(blue,'청단');break
 case 10:b=branch('M8 4 Q47 26 89 19 M43 12 Q37 48 15 78 M67 16 Q81 44 78 73',4)+sprays(20,84,.77,181,false)+sprays(81,87,.75,166,false)+p('M0 146 Q65 132 100 145 V164H0Z',red);if(v===0)b+=p('M38 106 L55 68 72 102 63 128 37 145 29 132Z',red,`stroke="${ink}" stroke-width="2"`)+p('M12 70 Q48 21 87 63 L49 71Z',red,`stroke="${ink}" stroke-width="2"`)+dot(53,76,6,paper)+mark;if(v===1)b+=bird(53,93,1.04,-16,ink);if(v===2)b+=ribbon(red);if(v===3)b=p('M0 0H100V164H0Z')+p('M95 9 L36 40 54 55 11 84 78 61 62 44Z M69 158 L69 95 82 84 84 158Z',red);break
 case 11:b=p('M13 130 Q-1 98 23 95 Q28 75 46 98 Q64 77 71 101 Q91 91 99 124 Q91 153 53 149 Q25 158 13 130Z')+sprays(flip?42:57,107,.91,-9,false)+flower(42,43,.39,blue)+flower(59,61,.37,blue)+flower(64,32,.28,blue);if(v===0)b+=bird(46,73,1.14,-35,red)+p('M43 85 Q34 118 11 130 Q52 140 77 105 Q52 120 57 92Z',gold)+mark;if(v===1)b=p('M0 164H100V132 Q51 111 0 132Z',red)+b;break
 }
 return frame(n,b)
}
async function build(){
 await fs.mkdir(out,{recursive:true})
 const cards=[]
 for(let n=0;n<48;n++){
  cards.push(await sharp(Buffer.from(face(n))).webp({quality:93}).toBuffer())
  await fs.writeFile(path.join(out,n+'.webp'),cards[n])
 }
 if(process.argv[2]){
  const thumbs=await Promise.all(cards.map(input=>sharp(input).resize(70,115).png().toBuffer()))
  await sharp({create:{width:976,height:504,channels:3,background:'#234a37'}}).composite(thumbs.map((input,i)=>({input,left:10+(i>>2)*80,top:9+i%4*124}))).png().toFile(process.argv[2])
 }
}
build().catch(error=>{console.error(error);process.exitCode=1})
