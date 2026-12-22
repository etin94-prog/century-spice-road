const inlineStage=require('./inline-stage.cjs')
const fs=require('node:fs'),path=require('node:path')
process.chdir(path.join(__dirname,'../dist'))
const read=f=>fs.readFileSync(f,'utf8'),uri=(type,b)=>'data:'+type+';base64,'+Buffer.from(b).toString('base64')
const cards=Array.from({length:48},(_,i)=>uri('image/svg+xml',read('art/worldwide/hana-'+i+'.svg')))
const korean=Array.from({length:48},(_,i)=>uri('image/webp',fs.readFileSync('rh-hwatu-korean/'+i+'.webp')))
const classic=Array.from({length:58},(_,i)=>uri('image/webp',fs.readFileSync('art/worldwide/hwatu-classic/'+i+'.webp')))
async function cover(){
 const sharp=require('sharp')
 const bg=Buffer.from(`<svg width="1440" height="800" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="g" x2="1" y2="1"><stop stop-color="#091f25"/><stop offset="1" stop-color="#137763"/></linearGradient>
 <pattern id="p" patternUnits="userSpaceOnUse" width="76" height="38">${[0,76,38].map((x,i)=>[36,29,22,15,8].map(r=>`<circle cx="${x}" cy="${i===2?38:19}" r="${r}" fill="none" stroke="#ffd68a" opacity=".15"/>`).join('')).join('')}</pattern></defs>
 <rect width="100%" height="100%" fill="url(#g)"/><circle cx="1000" cy="350" r="305" fill="#e9bb64"/><circle cx="1000" cy="350" r="320" stroke="#e9bb64" fill="none" stroke-width="2"/>
 <path d="M0 420 Q320 180 720 490 T1440 390V800H0" fill="#092d30"/><rect width="100%" height="100%" fill="url(#p)"/>
 ${Array.from({length:57},(_,i)=>`<ellipse cx="${i*541%1440}" cy="${i*317%800}" rx="${4+i%9}" ry="4" fill="${i%2?'#ffaca0':'#ffda94'}" transform="rotate(${i*41%150} ${i*541%1440} ${i*317%800})"/>`).join('')}</svg>`)
 const layers=[]
 for(const [i,x,y,a] of [[8,650,392,-24],[28,1160,386,23],[0,910,342,-7]]){
  const tile=await sharp(Buffer.from(cards[i].split(',')[1],'base64')).resize(316,518).extend({top:3,bottom:8,left:3,right:3,background:'#a92a20'}).modulate({saturation:1.45}).png().toBuffer()
  const {data,info}=await sharp(tile).rotate(a,{background:'#0000'}).png().toBuffer({resolveWithObject:true})
  layers.push({input:data,left:x-Math.floor(info.width/2),top:y-Math.floor(info.height/2)})
 }
 await sharp(bg).composite(layers).webp({quality:93}).toFile('rh-cover.webp')
}
async function build(){
 if(process.argv.includes('--cover'))await cover()
 const imports={}
 for(const name of ['rh-data','rh-game','hwatu-theme','rh-sound']){
  imports[name]=uri('text/javascript',read(name+'.mjs').replaceAll(/from '\.\/((?:rh-|hwatu-)[\w-]+)\.mjs'/g,"from '$1'"))
 }
 const css=read('rh.css').replaceAll('rh-cover.webp',uri('image/webp',fs.readFileSync('rh-cover.webp')))
 const embeddedFaces='const themes='+JSON.stringify({korean,classic})+";const art=n=>n<48&&artMode()==='korean'?themes.korean[n]:themes.classic[n]"
 const app=read('rh-ui.mjs').replaceAll(/from '\.\/((?:rh-|hwatu-)[\w-]+)\.mjs'/g,"from '$1'").replace(/^const art=n=>.+$/m,()=>embeddedFaces).replaceAll('index.html#roguelike','dist/index.html#roguelike')
 const html=read('roguehanafuda.html').replace('<script defer src="spire/desk.js"></script>','')
 .replace('<script defer data-stage="roguehanafuda" src="rogue-stage.js"></script>',()=>'<script data-stage="roguehanafuda">'+inlineStage('roguehanafuda')+'</script>')
 .replace('<script defer src="rogue-lesson.js"></script>',()=>'<script>'+read('rogue-lesson.js')+'</script>').replace(/<script data-local>.*?<\/script>/g,'').replace(/<script src="(?:wallet|account-sync|account-settings|game-speed|account-panel).*?<\/script>/g,'').replace(/<link rel="stylesheet" href="rh\.css(?:\?[^"]*)?">/,()=>'<style>'+css+'</style>').replace(/<script type="module" src="rh-ui\.mjs(?:\?[^"]*)?"><\/script>/,()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">'+app+'</script>')
 fs.writeFileSync('../roguehanafuda-local.html',html)
}
build()
