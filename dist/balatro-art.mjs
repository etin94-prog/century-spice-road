// Small original pixel illustrations. Cache one bitmap per planet, independent
// of the run's random stream, including the texture and star positions.
const worlds=[
 ['#e7c59c','#985849',10],['#bab2a8','#665766',12],['#9ce6da','#388ea8',16],
 ['#ffc277','#ad592e',15],['#efce83','#b1845e',14],['#f6cfad','#bd6745',20],
 ['#4089d1','#75ae52',16],['#e87046','#872e32',14],['#579cff','#27399b',17],
 ['#b680de','#502975',18],['#b4b4bf','#586478',10],['#eedcec','#916494',12]
]
const cache=new Map()
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
export function planet(k){
 if(cache.has(k))return cache.get(k)
 const canvas=document.createElement('canvas');canvas.width=80;canvas.height=64
 const g=canvas.getContext('2d'),[light,dark,r]=worlds[k],a=rgb(light),b=rgb(dark)
 const noise=(x,y)=>{const n=Math.sin(x*37+y*79+k*173)*35791;return n-Math.floor(n)}
 const pixel=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 for(let i=0;i<95;i++){
  const x=Math.floor(noise(i,1)*80),y=Math.floor(noise(i,2)*64)
  pixel(x,y,i%3?'#8090bd':'#fff5cd')
  if(i%17===0){pixel(x-2,y,'#fff5cd',5);pixel(x,y-2,'#fff5cd',1,5)}
 }
 const ring=front=>{
  if(![2,4,9].includes(k))return
  const angle=k===2?1.18:-.32,C=Math.cos(angle),S=Math.sin(angle)
  for(let y=-32;y<32;y++)for(let x=-40;x<40;x++){
   const u=x*C+y*S,v=y*C-x*S,d=Math.hypot(u,v*4)/r
   if((v>0)===front&&d>1.24&&d<2.24&&!(d>1.83&&d<1.94))
    pixel(40+x,32+y,d<1.44||d>2.1?dark:noise(x,y)>.22?light:'#fff3ce')
  }
 }
 ring(false)
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
  const u=x/r,v=y/r,z2=1-u*u-v*v
  if(z2<0)continue
  const z=Math.sqrt(z2),n=noise(x,y),p=Math.atan2(u,z),q=Math.asin(v)
  const land=Math.sin(4*p+2*Math.cos(5*q))+Math.cos(7*q-p)+.5*Math.cos(9*p+11*q)+n*.4
  let t=land>0?.8:.12
  if([2,3,4,5,8,9].includes(k))t=.5+.42*Math.sin((q+.18*u+.035*Math.sin(7*p))*23)+.1*land
  if(k===5&&Math.hypot((u-.3)*.55,v-.32)<.14)t=1
  if(k===0&&Math.abs(u+.15)<.36-.42*v&&v>-.35&&v<.4)t=0
  let color=a.map((c,i)=>c+(b[i]-c)*t)
  if(k===6&&(Math.abs(v)>.87||Math.sin(q*31+4*p+land)> .93))color=[240,241,216]
  if(k===7&&v<-.83)color=[255,215,171]
  const shade=Math.max(.28,Math.round((.68+.52*z-.49*u-.4*v+n*.1)*5)/5)
  pixel(40+x,32+y,'rgb('+color.map(c=>Math.min(255,Math.round(c*shade+(z<.25?33:0)))).join(',')+')')
 }
 ring(true)
 const url=canvas.toDataURL();cache.set(k,url);return url
}
export const seals={club:'♣',goad:'♠',head:'♥',window:'♦',hook:'⚓',psychic:'Ⅴ',house:'⌂',wall:'▦',water:'≋',eye:'◉',mouth:'◒',needle:'Ⅰ',plant:'✿',manacle:'∞',pillar:'Ⅱ',tooth:'▼',flint:'◩',fish:'◀',wheel:'☸',mark:'✕',ox:'♉',arm:'↘',violet:'♜',verdant:'❧',crimson:'♥',cerulean:'♟',amber:'♠',serpent:'∿'}
export const tickets={stock:'▦',sale:'%',hand:'✋',discard:'↺',size:'↔',roll:'⚄',interest:'＄',blank:'◌',crystal:'◈',scope:'✧',tarot:'☾',planet:'♄',boss:'♛',card:'♠',down:'⇣',shine:'✦'}
export const wrappers={buffoon:['♛',3],arcana:['☾',266],celestial:['✴',211],standard:['♠',346],spectral:['◈',165]}
