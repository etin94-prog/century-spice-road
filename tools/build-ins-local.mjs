import inlineStage from './inline-stage.cjs'
// Bundle native modules with an import map. No network or bundler is required.
import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url))
const uri=(type,data)=>'data:'+type+';base64,'+Buffer.from(data).toString('base64')
const inline=text=>text.replace(/ins-[a-z]+\.webp/g,name=>uri('image/webp',read(name)))
const source=name=>String(read(name)).replaceAll("from './ins-","from 'ins-")
const imports=Object.fromEntries(['cards','encounters','battle','explore','game'].map(k=>{
 const name='ins-'+k+'.mjs'
 return [name,uri('text/javascript',source(name))]
}))
const ui=inline(source('ins-ui.mjs')).replace('href="index.html#roguelike"','href="dist/index.html#roguelike"')
const html=String(read('inscryption.html')).replace('<script defer src="spire/desk.js"></script>','')
 .replace('<script defer data-stage="inscryption" src="rogue-stage.js"></script>',()=>'<script data-stage="inscryption">'+inlineStage('inscryption')+'</script>')
 .replace('<script defer src="rogue-lesson.js"></script>',()=>'<script>'+read('rogue-lesson.js')+'</script>')
 .replace(/<script src="(?:wallet|account-sync|game-speed|account-panel)\.js[^"]*"><\/script>/g,'')
 .replace(/<link rel="stylesheet" href="ins\.css(?:\?[^"]*)?">/,()=>'<style>'+inline(String(read('ins.css')))+'</style>')
 .replace(/<script type="module" src="ins-ui\.mjs(?:\?[^"]*)?"><\/script>/,()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">'+ui+'</script>')
writeFileSync(process.argv[2]||'inscryption-local.html',html.replaceAll('\r\n','\n'))
