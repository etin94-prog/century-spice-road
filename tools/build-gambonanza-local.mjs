import inlineStage from './inline-stage.cjs'
import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url))
const uri=(mime,data)=>'data:'+mime+';base64,'+Buffer.from(data).toString('base64')
const source=name=>String(read(name)).replaceAll("from './","from '").replace(/(from 'balatro-save\.mjs)\?[^']+/g,'$1')
const imports={}
for(const name of ['gambonanza-signatures.mjs','gambonanza-performance.mjs','gambonanza-art.mjs','gambonanza-fx.mjs','gambonanza-save.mjs','balatro-save.mjs','gambonanza-data.mjs','gambonanza-balance.mjs','gambonanza-progress.mjs','gambonanza-engine.mjs']){
 imports[name]=uri('text/javascript',source(name))
}
const css=String(read('gambonanza.css'))
.replaceAll('gambonanza-bosses.webp',uri('image/webp',read('gambonanza-bosses.webp')))
const app=source('gambonanza.mjs').replace('href="index.html#roguelike"','href="dist/index.html#roguelike"')
const html=String(read('gambonanza.html')).replace('<script defer src="spire/desk.js"></script>','')
 .replace('<script defer data-stage="gambonanza" src="rogue-stage.js"></script>',()=>'<script data-stage="gambonanza">'+inlineStage('gambonanza')+'</script>')
 .replace('<script defer src="rogue-lesson.js"></script>',()=>'<script>'+read('rogue-lesson.js')+'</script>').replace(/<script data-local>.*?<\/script>/,'')
 .replace(/<script src="(?:wallet|account-sync|game-speed|account-panel).*?<\/script>/g,'')
 .replace('<link rel="stylesheet" href="gambonanza.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="gambonanza.mjs"></script>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">'+app+'</script>')
writeFileSync(new URL('../gambonanza-local.html',import.meta.url),html)
