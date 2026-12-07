import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url))
const uri=(mime,bytes)=>'data:'+mime+';base64,'+Buffer.from(bytes).toString('base64')
const moduleText=f=>String(read(f)).replaceAll("from './","from '")
const imports={'balatro-save.mjs?v=dng-2':uri('text/javascript','export function connect(){throw Error("offline")}')}
for(const part of ['data','odds','art','chess','run','progress','save']){
 const f='passant-'+part+'.mjs'
 imports[f]=uri('text/javascript',moduleText(f))
}
const css=String(read('passant.css')).replaceAll('passant-cover.webp',uri('image/webp',read('passant-cover.webp')))
const app=moduleText('passant.mjs').replace('href="index.html#roguelike"','href="dist/index.html#roguelike"')
const html=String(read('passant.html')).replace(/<script data-local>.*?<\/script>/,'')
 .replace(/<script src="(?:wallet|account-sync|game-speed|account-panel).*?<\/script>/g,'')
 .replace('<link rel="stylesheet" href="passant.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="passant.mjs"></script>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">'+app+'</script>')
writeFileSync(new URL('../passant-local.html',import.meta.url),html)
