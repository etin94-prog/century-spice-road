import inlineStage from './inline-stage.cjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url))
const uri=(type,b)=>'data:'+type+';base64,'+Buffer.from(b).toString('base64')
const source=f=>String(read(f)).replaceAll("from './landlord-","from 'landlord-").replaceAll("import './landlord-","import 'landlord-")
const imports=Object.fromEntries(['data','items','effects','spin','run','show','links'].map(k=>{
 const f='landlord-'+k+'.mjs'
 return [f,uri('text/javascript',source(f))]
}))
const back=process.argv.includes('--beside-index')?'index.html#roguelike':'dist/index.html#roguelike'
const html=String(read('landlord.html')).replace('<script defer src="spire/desk.js"></script>','')
 .replace('<script defer data-stage="landlord" src="rogue-stage.js"></script>',()=>'<script data-stage="landlord">'+inlineStage('landlord')+'</script>')
 .replace('<script defer src="rogue-lesson.js"></script>',()=>'<script>'+read('rogue-lesson.js')+'</script>')
 .replace(/<script data-local>.*?<\/script>/,'')
 .replace('<link rel="stylesheet" href="landlord.css">',()=>'<style>'+read('landlord.css')+'</style>')
 .replace('<link rel="stylesheet" href="landlord-stage.css">',()=>'<style>'+read('landlord-stage.css')+'</style>')
 .replace('<link rel="stylesheet" href="landlord-touch.css">',()=>'<style>'+read('landlord-touch.css')+'</style>')
 .replace(/<script src="(?:wallet|account-sync|game-speed|account-panel)\.js[^"]*"><\/script>/g,'')
 .replace('<script type="module" src="landlord.mjs"></script>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">'+source('landlord.mjs').replace('href="index.html#roguelike"','href="'+back+'"')+'</script>')
 .replace(/landlord-(cover|icons)\.webp/g,f=>uri('image/webp',read(f)))
writeFileSync(resolve(process.argv[2]||'landlord-local.html'),html)
